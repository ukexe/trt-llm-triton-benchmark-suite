import Link from "next/link";

import { CostChart } from "@/components/dashboard/charts";
import { PageHeader } from "@/components/dashboard/page-header";
import { MetricCard } from "@/components/ui/metric-card";
import { computeCosts, getPricing, getServerlessPricing, getSummaries } from "@/lib/repo-data";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default async function CostPage() {
  const [summaries, pricing, serverlessPricing] = await Promise.all([
    getSummaries(),
    getPricing(),
    getServerlessPricing(),
  ]);
  const latest = summaries[0];
  const costs = computeCosts(latest, pricing);
  const cheapest = costs[0];

  return (
    <div>
      <PageHeader eyebrow="Cost Analytics" title="Translate GPU runtime into cost per token">
        Uses the same identity as `cost/cost_analysis.py`: GPU-hours multiplied by provider
        price, normalized by output and total tokens.
      </PageHeader>

      {!latest ? (
        <div className="glass rounded-[2rem] p-10 text-center">
          <h2 className="text-2xl font-semibold">Cost analysis needs a run summary</h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-400">
            Generate a mock benchmark first. The app will then compare providers listed in
            `cost/gpu_pricing.yaml` for the run&apos;s hardware label.
          </p>
          <Link
            href="/platform/benchmarks"
            className="mt-6 inline-flex rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950"
          >
            Run mock benchmark
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <MetricCard label="Analyzed run" value={latest.meta.name ?? "run"} detail={latest.meta.hardware} />
            <MetricCard
              label="Cheapest provider"
              value={cheapest?.provider ?? "No price"}
              detail={cheapest ? `${formatCurrency(cheapest.price_per_gpu_hr, 2)} / GPU-hr` : "Hardware not found"}
            />
            <MetricCard
              label="Cost / 1M output"
              value={cheapest ? formatCurrency(cheapest.cost_per_million_output_tokens) : "No data"}
              detail="Primary decode economics"
            />
            <MetricCard
              label="Cost / request"
              value={cheapest ? formatCurrency(cheapest.cost_per_request, 6) : "No data"}
              detail={`${formatNumber(latest.counts.success)} successful requests`}
            />
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="glass rounded-[2rem] p-6">
              <h2 className="text-lg font-semibold">Provider comparison</h2>
              {costs.length ? (
                <CostChart costs={costs} />
              ) : (
                <div className="mt-5 rounded-3xl border border-dashed border-white/10 p-8 text-sm leading-6 text-slate-400">
                  No pricing rows match `{latest.meta.hardware}`. Add a row in `cost/gpu_pricing.yaml`
                  or run a config with A100_80GB, H100_80GB, or L40S_48GB hardware labels.
                </div>
              )}
            </div>
            <div className="glass rounded-[2rem] p-6">
              <h2 className="text-lg font-semibold">Cost ledger</h2>
              <div className="mt-5 space-y-3">
                {costs.map((cost) => (
                  <div key={`${cost.provider}-${cost.gpu_type}`} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium">{cost.provider}</div>
                        <div className="text-sm text-slate-500">{cost.gpu_type}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(cost.cost_per_million_output_tokens)}</div>
                        <div className="text-xs text-slate-500">per 1M output tokens</div>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-2 text-xs text-slate-400 sm:grid-cols-3">
                      <span>Total-token cost: {formatCurrency(cost.cost_per_million_total_tokens)}</span>
                      <span>1K requests: {formatCurrency(cost.cost_per_1k_requests, 4)}</span>
                      <span>Spend window: {formatCurrency(cost.spend_usd, 6)}</span>
                    </div>
                    {cost.notes ? <div className="mt-3 text-xs text-slate-500">{cost.notes}</div> : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="glass rounded-[2rem] p-6">
              <h2 className="text-lg font-semibold">Cost model assumptions</h2>
              <div className="mt-5 space-y-3 text-sm leading-6 text-slate-400">
                <p>GPU count: 1. The Python CLI supports `--num-gpus`; this local view uses the same default.</p>
                <p>Token accounting uses streamed chunks as an output-token proxy, matching the benchmark harness caveat.</p>
                <p>Pricing data is an approximate snapshot from `cost/gpu_pricing.yaml`, not live cloud billing.</p>
              </div>
            </div>
            <div className="glass rounded-[2rem] p-6">
              <h2 className="text-lg font-semibold">Serverless reference</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                A sanity-check comparison from `serverless_per_mtok`, shown as reference pricing rather than a measured run.
              </p>
              <div className="mt-5 space-y-3">
                {serverlessPricing.map((row) => (
                  <div key={row.model} className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="font-medium">{row.model}</div>
                    <div className="mt-2 grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
                      <span>Together input: {formatCurrency(row.together_input ?? 0, 4)}</span>
                      <span>Together output: {formatCurrency(row.together_output ?? 0, 4)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
