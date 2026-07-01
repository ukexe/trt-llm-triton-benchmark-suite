import Link from "next/link";
import { Activity, Boxes, DollarSign, FileCode2 } from "lucide-react";

import { LatencyChart, ThroughputChart } from "@/components/dashboard/charts";
import { PageHeader } from "@/components/dashboard/page-header";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getProjectSnapshot } from "@/lib/repo-data";
import { formatCurrency, formatNumber, ms, relativeTime } from "@/lib/utils";

export default async function PlatformOverview() {
  const snapshot = await getProjectSnapshot();
  const latest = snapshot.latest;
  const cheapest = snapshot.costs[0];

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="LLM inference benchmark control plane">
        This dashboard reads the repository directly: YAML configs, local result artifacts,
        GPU pricing, and the implementation status map.
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Experiment configs"
          value={snapshot.configs.length}
          detail="YAML files under benchmarks/configs"
          icon={<FileCode2 size={20} />}
        />
        <MetricCard
          label="Local result runs"
          value={snapshot.summaries.length}
          detail={`Last update: ${relativeTime(latest?.generated_at)}`}
          icon={<Activity size={20} />}
        />
        <MetricCard
          label="Latest p95 latency"
          value={latest ? ms(latest.latency_s.p95) : "No data"}
          detail={latest?.meta.name ?? "Run a mock benchmark to populate artifacts"}
          icon={<Boxes size={20} />}
        />
        <MetricCard
          label="Lowest cost / 1M output"
          value={cheapest ? formatCurrency(cheapest.cost_per_million_output_tokens) : "No data"}
          detail={cheapest ? `${cheapest.provider} on ${cheapest.gpu_type}` : "Requires a run summary"}
          icon={<DollarSign size={20} />}
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass rounded-[2rem] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latency envelope</h2>
            <span className="text-sm text-slate-500">p50 / p95 from summaries</span>
          </div>
          {snapshot.summaries.length ? (
            <LatencyChart summaries={snapshot.summaries.slice(0, 8).reverse()} />
          ) : (
            <EmptyState href="/platform/benchmarks" label="Run mock benchmark" />
          )}
        </div>
        <div className="glass rounded-[2rem] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Throughput</h2>
            <span className="text-sm text-slate-500">output TPS</span>
          </div>
          {snapshot.summaries.length ? (
            <ThroughputChart summaries={snapshot.summaries.slice(0, 8).reverse()} />
          ) : (
            <EmptyState href="/platform/benchmarks" label="Create first run" />
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {snapshot.capabilities.map((capability) => (
          <div key={capability.name} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-medium">{capability.name}</h3>
              <StatusBadge status={capability.status} />
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">{capability.detail}</p>
            {capability.path ? <div className="mt-4 font-mono text-xs text-cyan-200">{capability.path}</div> : null}
          </div>
        ))}
      </div>

      {latest ? (
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <MetricCard label="Output TPS" value={formatNumber(latest.throughput.output_tps)} />
          <MetricCard label="RPS" value={formatNumber(latest.throughput.rps)} />
          <MetricCard label="TTFT p50" value={ms(latest.ttft_s.p50)} />
          <MetricCard label="Error rate" value={`${formatNumber(latest.counts.error_rate * 100)}%`} />
        </div>
      ) : null}
    </div>
  );
}

function EmptyState({ href, label }: { href: string; label: string }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 text-center">
      <p className="max-w-sm text-sm leading-6 text-slate-400">
        No local summaries were found in `results/`. Generate a mock run to activate this chart.
      </p>
      <Link
        href={href}
        className="mt-5 rounded-full bg-cyan-300 px-4 py-2 text-sm font-medium text-slate-950"
      >
        {label}
      </Link>
    </div>
  );
}
