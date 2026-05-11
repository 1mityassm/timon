import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { kv } from '@vercel/kv';
import { DEFAULT_CONFIG, REDIS_KEY, SiteConfig } from '@/lib/config';

export const dynamic = 'force-dynamic';

const PUBLIC_PATHS = ['/', '/memes', '/generator'];

export async function GET() {
  try {
    const stored = await kv.get<SiteConfig>(REDIS_KEY);
    return NextResponse.json(stored ?? DEFAULT_CONFIG);
  } catch (err) {
    console.error('GET /api/config kv read failed:', err);
    return NextResponse.json(DEFAULT_CONFIG);
  }
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const action = url.searchParams.get('action');
  const adminHash = process.env.ADMIN_HASH;

  if (!adminHash) {
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 });
  }

  if (action === 'verify') {
    let body: { hash?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    }
    if (body.hash !== adminHash) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    return NextResponse.json({ ok: true });
  }

  const providedHash = req.headers.get('x-admin-hash');
  if (providedHash !== adminHash) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: SiteConfig;
  try {
    body = (await req.json()) as SiteConfig;
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  if (!body.name || !body.ca) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  try {
    await kv.set(REDIS_KEY, body);
  } catch (err) {
    console.error('POST /api/config kv write failed:', err);
    return NextResponse.json({ error: 'Storage unavailable' }, { status: 503 });
  }

  for (const p of PUBLIC_PATHS) {
    try {
      revalidatePath(p);
    } catch (err) {
      console.error(`revalidatePath(${p}) failed:`, err);
    }
  }

  return NextResponse.json({ ok: true, config: body });
}

export async function PUT(req: NextRequest) {
  return POST(req);
}
