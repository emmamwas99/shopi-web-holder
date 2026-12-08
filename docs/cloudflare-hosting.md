# Hosting the web app on Cloudflare Workers

The site runs on Cloudflare Workers through the OpenNext adapter
(`@opennextjs/cloudflare`). `next dev` is unchanged for local work.

## What's where

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Worker name (`shopi-web`), bindings, runtime vars |
| `open-next.config.ts` | ISR cache in R2, revalidation queue in a Durable Object |
| `.env.cloudflare` (gitignored) | Production `NEXT_PUBLIC_*` values baked into the build |
| `lib/sharp-unavailable.ts` | Replaces `sharp` in the Workers build (native addon); share cards fall back to PNG |
| `lib/publicAsset.ts` | Reads `public/` files for share images: disk on Node, HTTP fetch on Workers |

## Requirements

- **Workers Paid plan ($5/month).** The Worker is ~5 MB gzipped (free limit
  3 MB), and the free plan's 10 ms CPU per request is too little for SSR.
- R2 enabled on the account (the ISR cache bucket).

## First deploy

```bash
npx wrangler login                                      # opens the browser
npx wrangler r2 bucket create shopi-web-opennext-cache  # once
bun run cf:deploy                                       # build + deploy
```

The first deploy prints a `shopi-web.<account>.workers.dev` URL. Pages render
there, but browser GraphQL calls fail until the domain is moved, because the
API's CORS list only allows `https://www.shopi.co.ke`.

## Moving the domain from Vercel

1. Cloudflare dashboard → Workers & Pages → `shopi-web` → Settings → Domains &
   Routes → **Add Custom Domain** → `www.shopi.co.ke`. If DNS already has a
   `www` CNAME to Vercel, delete it first (Cloudflare will say so).
2. Do the same for the apex `shopi.co.ke`. The app 301s it to `www`
   (`next.config.ts` redirects).
3. Check `https://www.shopi.co.ke/en/for-you`, `/en/feed` (should 308 to
   `/en/for-you`), a listing page and `/sitemap.xml`.
4. Remove the domains from the Vercel project so it stops claiming them.

## Every later deploy

```bash
bun run cf:deploy
```

Or connect the GitHub repo under Workers → `shopi-web` → Settings → Builds
with build command `bun run cf:build` and deploy command
`npx opennextjs-cloudflare deploy`. The build needs the `.env.cloudflare`
values set as build variables there, since that file isn't committed.

## Test locally in the Workers runtime

```bash
bun run cf:preview   # build, then serve on http://localhost:8787
```

## Known differences from Vercel

- Share images are PNG instead of JPEG (no `sharp`). Previews still work.
- `proxy.ts` runs as Node middleware, which OpenNext marks experimental.
  It only redirects, and every route was checked in `cf:preview`.
- The first request to an uncached ISR page is slower (cold render, e.g. the
  sitemap ~60 s once); after that it is served from R2.
