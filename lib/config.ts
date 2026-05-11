export interface MemeItem {
  id: string;
  title: string;
  imageUrl: string;
  author: string;
  link?: string;
  createdAt: number;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  ca: string;
  heroImage: string;
  aboutText: string;

  twitter: string;
  twitterCommunity: string;
  dexscreener: string;

  memes: MemeItem[];

  generatorStatus: 'in_development' | 'beta' | 'live';
  generatorEta: string;
}

const SEED_TS = 1714521600000;
const SEED_MEMES: MemeItem[] = Array.from({ length: 11 }, (_, i) => {
  const n = i + 1;
  return {
    id: `seed-timon-${n}`,
    title: `timon #${n}`,
    imageUrl: `/memes/narrative-timon-content-${n}.png`,
    author: '@timon',
    createdAt: SEED_TS - i * 1000,
  };
});

export const DEFAULT_CONFIG: SiteConfig = {
  name: 'timon',
  tagline: 'standing tall under the kalahari sun',
  ca: 'CA_NOT_SET_YET_UPDATE_VIA_ADMIN',
  heroImage: '/timon-hero.png',
  aboutText:
    "the timeline burned through cats. it needed something with posture — a watcher, a sentinel, a small thing that stands taller than it should. timon was already going viral on his own dunes — no chart, no token, just a meerkat catching the sun. so we built him a home on solana.",
  twitter: 'https://x.com/',
  twitterCommunity: 'https://x.com/',
  dexscreener: 'https://dexscreener.com/',
  memes: SEED_MEMES,
  generatorStatus: 'beta',
  generatorEta: 'soon',
};

export const REDIS_KEY = 'timon-config';
