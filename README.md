# timon

landing for $TIMON — a viral meerkat memecoin on solana. standing tall under the kalahari sun.

## stack

- next.js 14 (app router) + typescript
- tailwind css 3 + css variables for the design system
- vercel kv (upstash redis) for persistence — graceful fallback to defaults
- sonner toasts
- openai-compatible client to laozhang for the meme generator (gemini-3.1-flash-image-preview)

## pages

- `/` — landing (hero → explore → about → memes → community → footer)
- `/memes` — full gallery + lightbox
- `/generator` — ai meme generator
- `/admin` — sha-256 gated config panel (site / socials / memes)

## env

```
KV_REST_API_URL=
KV_REST_API_TOKEN=
ADMIN_HASH=        # sha256(your password)
LAOZHANG_API_KEY=
```

without them the site still renders from `DEFAULT_CONFIG` — admin/persistence/generator just won't function.

## dev

```bash
npm install
npm run dev
```

## build

```bash
npm run build
npm start
```
