import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const LAOZHANG_URL = 'https://api.laozhang.ai/v1/chat/completions';
const MODEL = 'gemini-3.1-flash-image-preview';
const MAX_PROMPT = 500;

const STYLE_HINTS: Record<string, string> = {
  classic:
    'warm natural lighting at golden hour, photorealistic, like a candid wildlife photograph from the kalahari',
  cyber: 'cyberpunk neon aesthetic, glowing accents, digital art with desert sunset palette',
  sunset:
    'long golden-hour shadows, saffron and terracotta tones, dreamy hazy african sunset light',
  pixel: '8-bit pixel art style, retro gaming aesthetic, bold warm-toned pixels',
};

type RefSource = 'fs' | 'http' | 'none';
let CACHED_REF: { url: string; source: RefSource } | null = null;

async function getTimonRef(req: NextRequest): Promise<{ url: string; source: RefSource } | null> {
  if (CACHED_REF) return CACHED_REF.source === 'none' ? null : CACHED_REF;

  const candidates = [
    { file: 'hero.png', mime: 'image/png' },
    { file: 'timon-ref.jpg', mime: 'image/jpeg' },
  ];

  // 1) try fs (works locally + on Vercel if outputFileTracingIncludes is set)
  for (const { file, mime } of candidates) {
    try {
      const full = path.join(process.cwd(), 'public', file);
      const buf = fs.readFileSync(full);
      CACHED_REF = {
        url: `data:${mime};base64,${buf.toString('base64')}`,
        source: 'fs',
      };
      console.log(`[generate] loaded ref via fs: ${file} (${buf.length} bytes)`);
      return CACHED_REF;
    } catch {
      // try next
    }
  }

  // 2) fallback: fetch from the deployed origin (the public/ asset is always
  // served at /<file> by Vercel even if it's not in the function bundle)
  const origin = req.headers.get('x-forwarded-host')
    ? `https://${req.headers.get('x-forwarded-host')}`
    : new URL(req.url).origin;

  for (const { file, mime } of candidates) {
    try {
      const res = await fetch(`${origin}/${file}`, { cache: 'force-cache' });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      CACHED_REF = {
        url: `data:${mime};base64,${buf.toString('base64')}`,
        source: 'http',
      };
      console.log(`[generate] loaded ref via http: ${origin}/${file} (${buf.length} bytes)`);
      return CACHED_REF;
    } catch {
      // try next
    }
  }

  console.error('[generate] NO REFERENCE IMAGE FOUND — generation will drift');
  CACHED_REF = { url: '', source: 'none' };
  return null;
}

const SYSTEM_PROMPT = `You are an image editor working with a fixed mascot called TIMON.

The user message includes a REFERENCE PHOTO of timon. You MUST treat that photo as a strict character lock. The new image you generate is a re-staging of that exact same individual meerkat into a new scene.

IDENTITY (preserve EXACTLY from the reference photo):
- the species, body type, fur color, fur pattern, face markings, eye shape and size, ear shape, paw/tail proportions of the meerkat in the reference photo
- the upright bipedal "sentinel" posture: standing tall on hind legs, body vertical, front paws held close to the chest, head up and alert
- the face direction: looking roughly toward the camera (chin slightly up)
- the overall silhouette of the meerkat in the reference

WHAT YOU MAY CHANGE:
- the environment / background / scene (per user's scenario)
- clothing, props, accessories the user asks for (must fit naturally on a small upright meerkat)
- lighting, color grading, art style (per the style hint)

WHAT YOU MUST NOT DO:
- do not put the meerkat on all fours
- do not change his species or proportions
- do not draw a different animal (no cats, dogs, otters, prairie dogs)
- do not add text overlays unless the user explicitly asks for them
- do not crop the meerkat tightly — keep the full upright body visible
- do not output more than one image, and the output MUST be a 1:1 square

If the user's scenario conflicts with the sentinel pose (e.g. "timon sleeping"), keep the identity but only adjust the pose minimally to fit. Default to the sentinel pose whenever possible.`;

function extractImage(data: unknown): string | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d: any = data;
  const choice = d?.choices?.[0]?.message;
  if (!choice) return null;

  if (Array.isArray(choice.images) && choice.images.length) {
    const img = choice.images[0];
    if (typeof img === 'string') return img;
    if (img?.image_url?.url) return img.image_url.url;
    if (img?.url) return img.url;
    if (img?.b64_json) return `data:image/png;base64,${img.b64_json}`;
  }

  const content = choice.content;
  if (typeof content === 'string') {
    const md = content.match(/!\[[^\]]*\]\(([^)]+)\)/);
    if (md) return md[1];
    const dataUrl = content.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/);
    if (dataUrl) return dataUrl[0];
    const url = content.match(/https?:\/\/\S+\.(?:png|jpg|jpeg|webp)/i);
    if (url) return url[0];
  }

  if (Array.isArray(content)) {
    for (const part of content) {
      if (part?.type === 'image_url' && part?.image_url?.url) return part.image_url.url;
      if (part?.type === 'image' && part?.source?.data) {
        const mt = part.source.media_type || 'image/png';
        return `data:${mt};base64,${part.source.data}`;
      }
      if (part?.image_url?.url) return part.image_url.url;
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.LAOZHANG_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Generator not configured (missing LAOZHANG_API_KEY)' },
      { status: 500 }
    );
  }

  let body: { prompt?: string; preset?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const userPrompt = (body.prompt || '').toString().trim().slice(0, MAX_PROMPT);
  if (!userPrompt) {
    return NextResponse.json({ error: 'Empty prompt' }, { status: 400 });
  }

  const styleHint = STYLE_HINTS[body.preset || ''] || STYLE_HINTS.classic;

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  try {
    const last = await kv.get<number>(`rate:gen:${ip}`);
    if (last) {
      return NextResponse.json(
        { error: 'Slow down — try again in a few seconds' },
        { status: 429 }
      );
    }
    await kv.set(`rate:gen:${ip}`, Date.now(), { ex: 8 });
  } catch {
    // KV unreachable — let through
  }

  const ref = await getTimonRef(req);

  const instruction = `Here is the reference photo of TIMON. Re-stage this exact same meerkat (same identity, same upright sentinel pose, same face, same fur) into the following scene:

SCENARIO: ${userPrompt}
STYLE: ${styleHint}

Output exactly ONE 1:1 square image. Preserve timon's identity strictly from the reference photo. Only the environment and any requested clothing/props should change.`;

  // IMPORTANT: put the reference image FIRST so the model anchors on it
  // before reading the textual instruction.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userContent: any[] = [];
  if (ref) {
    userContent.push({ type: 'image_url', image_url: { url: ref.url } });
  }
  userContent.push({ type: 'text', text: instruction });

  console.log(
    `[generate] req: prompt="${userPrompt.slice(0, 80)}" preset=${body.preset || 'classic'} ref=${ref?.source ?? 'none'}`
  );

  let upstream: Response;
  try {
    upstream = await fetch(LAOZHANG_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        modalities: ['image', 'text'],
      }),
    });
  } catch (err) {
    console.error('LaoZhang fetch failed:', err);
    return NextResponse.json({ error: 'Upstream unreachable' }, { status: 502 });
  }

  if (!upstream.ok) {
    const errText = await upstream.text().catch(() => '');
    console.error('LaoZhang error', upstream.status, errText.slice(0, 500));
    return NextResponse.json(
      { error: `Generator backend returned ${upstream.status}` },
      { status: 502 }
    );
  }

  const data = await upstream.json().catch(() => null);
  if (!data) {
    return NextResponse.json({ error: 'Bad response from generator' }, { status: 502 });
  }

  const image = extractImage(data);
  if (!image) {
    console.error('No image in response:', JSON.stringify(data).slice(0, 800));
    return NextResponse.json({ error: 'No image returned — try again' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, image });
}
