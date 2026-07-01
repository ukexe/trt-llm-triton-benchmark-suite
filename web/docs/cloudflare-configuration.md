# Cloudflare Configuration

## Runtime

- Platform: Cloudflare Workers.
- Adapter: OpenNext for Cloudflare.
- Worker name: `benchplane`.
- Production domain target: `benchplane.dev` after manual availability confirmation.
- Runtime mode: `NEXT_PUBLIC_DEPLOYMENT_MODE=public`.

## Required Build Variables

Configure these in Cloudflare Workers Builds:

```text
NEXT_PUBLIC_SITE_URL=https://benchplane.dev
NEXT_PUBLIC_DEPLOYMENT_MODE=public
NEXT_PUBLIC_PRODUCT_NAME=Benchplane
NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN=<optional Cloudflare Web Analytics token>
```

## Commands

From `web/`:

```bash
npm run lint
npm run build
npm run preview:cf
npm run deploy:cf
```

`npm run build` runs `scripts/prepare-public-data.mjs` first, generating `data/public-snapshot.json`.

## Cloudflare Dashboard Checklist

- Connect the GitHub repository through Workers Builds.
- Use `web/` as the working directory.
- Production branch: `main`.
- Build command: `npm run deploy:cf` for deploy jobs, or `npm run preview:cf` for runtime validation.
- Add `benchplane.dev` as a custom domain after registration.
- Enable Cloudflare Web Analytics and set `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN`.
- Enable managed WAF rules.
- Add a rate limiting rule for `/api/*`.
- Keep Cloudflare Access disabled for public marketing/product pages; reserve Access for future private admin routes.

## Public Mode Behavior

The public deployment is intentionally read-only:

- `/api/project`, `/api/configs`, and `/api/results` return snapshot data.
- `/api/jobs` returns a disabled response because Workers cannot run the local Python benchmark runner.
- Local execution remains available with `NEXT_PUBLIC_DEPLOYMENT_MODE=local` on a developer machine.
