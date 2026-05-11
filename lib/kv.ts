import { kv } from '@vercel/kv';
import { DEFAULT_CONFIG, REDIS_KEY, SiteConfig } from './config';

export async function getConfig(): Promise<SiteConfig> {
  try {
    const stored = await kv.get<SiteConfig>(REDIS_KEY);
    return stored ?? DEFAULT_CONFIG;
  } catch (err) {
    console.error('KV read failed, falling back to defaults:', err);
    return DEFAULT_CONFIG;
  }
}
