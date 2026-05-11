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

let TIMON_REF_DATA_URL: string | null = null;
function getTimonRef(): string | null {
  if (TIMON_REF_DATA_URL !== null) return TIMON_REF_DATA_URL || null;
  const candidates = [
    { file: 'hero.png', mime: 'image/png' },
    { file: 'timon-ref.jpg', mime: 'image/jpeg' },
  ];
  for (const { file, mime } of candidates) {
    try {
      const full = path.join(process.cwd(), 'public', file);
      const buf = fs.readFileSync(full);
      TIMON_REF_DATA_URL = `data:${mime};base64,${buf.toString('base64')}`;
      return TIMON_REF_DATA_URL;
    } catch {
      // try next
    }
  }
  console.error('No timon reference image found in public/');
  TIMON_REF_DATA_URL = '';
  return null;
}

const SYSTEM_PROMPT = `You are an image generator for the timon memecoin mascot.

timon is a meerkat (Suricata suricatta). Match his appearance closely on every generation:
- sandy beige fur with darker brown stripes across his back
- pointed dark mask around the eyes, small rounded ears
- slim upright posture, standing tall on hind legs in classic meerkat sentinel pose
- long thin tail used for balance, small dark-tipped paws
- alert, attentive, watching the horizon — a small thing standing taller than it should

Rules:
- Output exactly ONE 1:1 square image.
- No text overlays unless the user explicitly requests them.
- Keep timon's identity consistent — same species, same posture, same coloring as a real meerkat.
- Setting should evoke the kalahari / african savanna unless the user specifies otherwise.
- Style is determined by the user's hint; otherwise default to warm sunset-lit naturalism.`;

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

  const userText = `Generate a timon meerkat meme image. Scenario: ${userPrompt}. Style: ${styleHint}. Output a single 1:1 square image.`;
  const ref = getTimonRef();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userContent: any[] = [{ type: 'text', text: userText }];
  if (ref) {
    userContent.push({ type: 'image_url', image_url: { url: ref } });
  }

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
