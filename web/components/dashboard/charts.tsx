"use client";

import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { BenchmarkSummary, CostReport } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

const palette = ["#67e8f9", "#a78bfa", "#34d399", "#f59e0b", "#fb7185"];

export function LatencyChart({ summaries }: { summaries: BenchmarkSummary[] }) {
  const data = summaries.map((summary) => ({
    name: summary.meta.name ?? "run",
    p50: Number((summary.latency_s.p50 * 1000).toFixed(1)),
    p95: Number((summary.latency_s.p95 * 1000).toFixed(1)),
    p99: Number((summary.latency_s.p99 * 1000).toFixed(1)),
  }));

  return (
    <ChartBlock
      title="Latency chart"
      description="Area chart comparing p50 and p95 latency in milliseconds across local run summaries."
      tableHeaders={["Run", "p50 ms", "p95 ms", "p99 ms"]}
      tableRows={data.map((row) => [row.name, row.p50, row.p95, row.p99])}
      legend={[
        ["p95 latency", "#67e8f9"],
        ["p50 latency", "#a78bfa"],
      ]}
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="p95" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#67e8f9" stopOpacity={0.5} />
              <stop offset="95%" stopColor="#67e8f9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
          <YAxis stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(v) => `${v}ms`} />
          <Tooltip
            contentStyle={{ background: "#020617", border: "1px solid rgba(148,163,184,0.2)" }}
            formatter={(value) => [`${value} ms`, "latency"]}
          />
          <Area type="monotone" dataKey="p95" stroke="#67e8f9" fill="url(#p95)" strokeWidth={2} />
          <Area type="monotone" dataKey="p50" stroke="#a78bfa" fill="transparent" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartBlock>
  );
}

export function ThroughputChart({ summaries }: { summaries: BenchmarkSummary[] }) {
  const data = summaries.map((summary) => ({
    name: summary.meta.name ?? "run",
    output_tps: Number(summary.throughput.output_tps.toFixed(1)),
    rps: Number(summary.throughput.rps.toFixed(2)),
  }));

  return (
    <ChartBlock
      title="Throughput chart"
      description="Bar chart comparing output tokens per second by run."
      tableHeaders={["Run", "Output TPS", "RPS"]}
      tableRows={data.map((row) => [row.name, row.output_tps, row.rps])}
      legend={[["output TPS", "#67e8f9"]]}
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
          <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#020617", border: "1px solid rgba(148,163,184,0.2)" }}
            formatter={(value, name) => [formatNumber(Number(value)), name]}
          />
          <Bar dataKey="output_tps" radius={[8, 8, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={index} fill={palette[index % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartBlock>
  );
}

export function CostChart({ costs }: { costs: CostReport[] }) {
  const data = costs.map((cost) => ({
    provider: cost.provider,
    cost: Number(cost.cost_per_million_output_tokens.toFixed(4)),
  }));

  return (
    <ChartBlock
      title="Provider cost chart"
      description="Horizontal bar chart comparing cost per million output tokens by provider."
      tableHeaders={["Provider", "$ / 1M output tokens"]}
      tableRows={data.map((row) => [row.provider, formatCurrency(row.cost)])}
      legend={[["cost per 1M output tokens", "#34d399"]]}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 18, right: 18, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" horizontal={false} />
          <XAxis type="number" stroke="#64748b" tickLine={false} axisLine={false} />
          <YAxis dataKey="provider" type="category" stroke="#94a3b8" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#020617", border: "1px solid rgba(148,163,184,0.2)" }}
            formatter={(value) => [formatCurrency(Number(value)), "$ / 1M output tokens"]}
          />
          <Bar dataKey="cost" radius={[0, 8, 8, 0]} fill="#34d399" />
        </BarChart>
      </ResponsiveContainer>
    </ChartBlock>
  );
}

function ChartBlock({
  title,
  description,
  legend,
  tableHeaders,
  tableRows,
  children,
}: {
  title: string;
  description: string;
  legend: [string, string][];
  tableHeaders: string[];
  tableRows: Array<Array<string | number>>;
  children: ReactNode;
}) {
  return (
    <figure aria-label={title}>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <span>{description}</span>
        <span className="flex flex-wrap gap-3">
          {legend.map(([label, color]) => (
            <span key={label} className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {label}
            </span>
          ))}
        </span>
      </figcaption>
      <div aria-hidden="true">{children}</div>
      <table className="sr-only">
        <thead>
          <tr>
            {tableHeaders.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableRows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
