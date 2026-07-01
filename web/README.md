# Benchplane Web

Premium product interface for the Triton + TensorRT-LLM benchmark and cost-analysis suite.

The app supports two modes:

- `public`: Cloudflare-safe official website mode backed by `data/public-snapshot.json`.
- `local`: developer-machine control plane mode backed by parent-repo files and the local Python CLI.

In local mode, the app:

- Reads experiment YAML from `../benchmarks/configs`.
- Reads benchmark artifacts from `../results`.
- Reads GPU pricing from `../cost/gpu_pricing.yaml`.
- Runs local mock benchmarks through the existing Python CLI.
- Labels Docker, Kubernetes, Grafana, Triton, auth, teams, and persistence honestly as implemented, template, prototype, or roadmap.

To enable local runner mode, set `NEXT_PUBLIC_DEPLOYMENT_MODE=local` in `.env.local`.

## Getting Started

Install dependencies from this directory:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Public Cloudflare Deployment

The production site deploys to Cloudflare Workers with OpenNext:

```bash
npm run prepare:data
npm run build
npm run preview:cf
npm run deploy:cf
```

Required public build variables:

```text
NEXT_PUBLIC_SITE_URL=https://benchplane.dev
NEXT_PUBLIC_DEPLOYMENT_MODE=public
NEXT_PUBLIC_PRODUCT_NAME=Benchplane
NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN=<optional>
```

Public mode is read-only. `/api/jobs` returns a disabled response because Cloudflare Workers cannot run the local Python/GPU benchmark workflow.

## Local Benchmark Workflow

From the UI, choose a config on `/platform/benchmarks` and run a mock benchmark. The API calls:

```bash
python -m benchmarks.runner.client --config <config> --backend mock --out results --num-requests <n>
```

Generated artifacts are reflected in the dashboard:

- `../results/<experiment>/summary.json`
- `../results/<experiment>/results.jsonl`
- `../results/<experiment>/metrics.prom`
- `../results/summary_ledger.csv`

Real GPU backend runs still require the external serving stack to be running and configured.

## Quality Checks

```bash
npm run lint
npm run build
npx opennextjs-cloudflare build
npx wrangler deploy --dry-run
```

From the repo root:

```bash
python -m pytest
python -m benchmarks.runner.client --config benchmarks/configs/single_gpu_baseline.yaml --backend mock --num-requests 2 --out results
```

## Known Boundaries

- Job history is in-memory inside the Next.js process.
- The Cloudflare public site does not execute benchmark jobs.
- There is no auth, team model, database, billing system, or hosted API.
- Pricing data is a static snapshot, not live cloud billing.
- Token counts inherit the benchmark harness chunk-counting caveat.
- Prometheus/Grafana assets are templates; benchmark `metrics.prom` ingestion is not wired automatically.
