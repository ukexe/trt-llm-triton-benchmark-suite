# Deployment Verification

## Completed Local Checks

From `web/`:

- `npm run lint`: passed.
- `npm run build`: passed using `next build --webpack`.
- `npx opennextjs-cloudflare build`: passed and generated `.open-next/worker.js`.
- `npx wrangler deploy --dry-run --env=""`: passed.
- `npm run cf-typegen`: passed and generated `cloudflare-env.d.ts`.
- `npm run deploy:cf`: passed and deployed the Worker.

From the repository root:

- `python -m pytest`: passed with 11 tests.

## Worker Dry-Run Output

Wrangler dry-run confirmed:

- Worker name: `benchplane`.
- Assets read from `.open-next/assets`.
- Upload size: about 3.2 MiB, about 644 KiB gzip.
- Bindings:
  - `ASSETS`
  - `WORKER_SELF_REFERENCE`
  - `NEXT_PUBLIC_SITE_URL=https://benchplane.dev`
  - `NEXT_PUBLIC_DEPLOYMENT_MODE=public`
  - `NEXT_PUBLIC_PRODUCT_NAME=Benchplane`

## Preview Limitation

`opennextjs-cloudflare preview` starts on Windows but returns generic `500` responses locally. The OpenNext adapter itself warns that Windows is not fully compatible and recommends WSL/Linux for preview. The project has only Docker Desktop WSL available, not a normal Linux distro for reliable validation.

Recommended final preview path:

- Run `npm run preview:cf` in Cloudflare Workers Builds, GitHub Actions on Linux, or a real WSL/Linux environment.
- Then verify the routes below before mapping the custom domain.

## Live Deployment

Deployed free Cloudflare Workers URL:

- `https://benchplane.ukexe06.workers.dev`

Verified live:

- `/`: 200
- `/platform`: 200
- `/platform/benchmarks`: 200
- `/platform/results`: 200
- `/platform/cost`: 200
- `/platform/monitoring`: 200
- `/platform/enterprise`: 200
- `/api/project`: returns `deploymentMode: public`
- `/api/jobs`: 200 with public disabled state
- `POST /api/jobs`: 501, as expected in public mode
- `/robots.txt`: 200
- `/sitemap.xml`: 200
- `/manifest.webmanifest`: 200

Deployment version:

- `f49662e9-fdd8-4cec-93ff-0dd4b3bf5df0`

## Post-Deployment Verification Checklist

- `/`
- `/platform`
- `/platform/benchmarks`
- `/platform/live`
- `/platform/results`
- `/platform/cost`
- `/platform/infrastructure`
- `/platform/monitoring`
- `/platform/enterprise`
- `/platform/settings`
- `/api/project`
- `/api/configs`
- `/api/results`
- `/api/jobs` returns a public disabled response.
- `POST /api/jobs` returns `501`.
- `/robots.txt`
- `/sitemap.xml`
- `/manifest.webmanifest`

## Cloudflare Dashboard Checklist

- Register or attach final domain.
- Add the custom domain to the Worker.
- Confirm HTTPS is active.
- Enable Web Analytics and set `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN`.
- Enable WAF managed rules.
- Add rate limiting for `/api/*`.
- Confirm preview deployments for pull requests and production deploys for `main`.
