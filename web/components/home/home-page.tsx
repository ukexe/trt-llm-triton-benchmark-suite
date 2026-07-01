"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  DollarSign,
  Gauge,
  GitBranch,
  Layers3,
  Play,
  Server,
  Sparkles,
} from "lucide-react";

import { ArchitectureFlow } from "@/components/architecture-flow";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { capabilityMap, roadmap, runtimeCards } from "@/lib/product-data";

const problemCards = [
  {
    title: "Runtime claims drift",
    body: "Different clients, prompts, and concurrency models make TPS numbers hard to trust.",
    icon: GitBranch,
  },
  {
    title: "Latency hides in queues",
    body: "Closed-loop concurrency makes the cost of batching visible instead of masking it.",
    icon: BarChart3,
  },
  {
    title: "GPU spend is the metric",
    body: "Throughput only matters when it is converted into dollars per token and request.",
    icon: DollarSign,
  },
];

const fade = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55 },
};

const defaultHeroMetrics = [
  ["TTFT p50", "42 ms", "sample mock stream"],
  ["Latency p95", "2.7 s", "closed loop"],
  ["Output TPS", "1,420", "chunk proxy"],
  ["Cost / 1M", "$0.84", "sample A100"],
];

export function HomePage({
  heroMetrics = defaultHeroMetrics,
  artifactLabel = "backend_comparison.yaml",
  artifactMode = "Illustrative mock values",
}: {
  heroMetrics?: string[][];
  artifactLabel?: string;
  artifactMode?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen overflow-hidden bg-background text-white">
      <section className="grid-bg relative min-h-screen px-5 py-6 md:px-8">
        <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/10 bg-slate-950/50 px-4 py-3 backdrop-blur-2xl">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-300 text-slate-950">
              <Gauge size={18} />
            </div>
            <span className="font-semibold tracking-tight">InferenceOps</span>
          </Link>
          <div className="hidden items-center gap-6 text-sm text-slate-400 md:flex">
            <a href="#architecture" className="hover:text-white">Architecture</a>
            <a href="#runtimes" className="hover:text-white">Runtimes</a>
            <a href="#roadmap" className="hover:text-white">Roadmap</a>
          </div>
          <Link
            href="/platform"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-100"
          >
            Launch Platform
          </Link>
        </nav>

        <div className="mx-auto grid max-w-7xl items-center gap-12 pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:pt-28">
          <motion.div {...fade}>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3 py-1.5 text-sm text-cyan-100">
              <Sparkles size={15} />
              Local product layer for a real LLM benchmark suite
            </div>
            <h1 className="mt-7 max-w-5xl text-balance text-5xl font-semibold tracking-[-0.065em] md:text-7xl">
              Benchmark inference stacks like infrastructure economics depends on it.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">
              A launch-grade interface for the Python suite that compares Triton + TensorRT-LLM,
              vLLM, LMDeploy, and TGI, then turns latency and throughput into cost per million tokens.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/platform"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-6 py-3 font-medium text-slate-950 transition hover:bg-cyan-200"
              >
                Launch Platform <ArrowRight size={18} />
              </Link>
              <a
                href="#architecture"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 font-medium text-white transition hover:bg-white/10"
              >
                Watch the pipeline <Play size={18} />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="glass relative rounded-[2rem] p-4"
          >
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/90 p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-sm text-slate-400">Active experiment</div>
                  <div className="mt-1 font-mono text-sm text-cyan-100">{artifactLabel}</div>
                </div>
                <StatusBadge status="implemented" />
              </div>
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs uppercase tracking-[0.22em] text-slate-400">
                {artifactMode}
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {heroMetrics.map(([label, value, detail]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
                    <div className="mt-3 text-3xl font-semibold">{value}</div>
                    <div className="mt-1 text-xs text-slate-500">{detail}</div>
                  </div>
                ))}
              </div>
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-xs text-slate-300">
                <motion.div
                  animate={reduceMotion ? false : { y: [0, -78, -156, -234] }}
                  transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                  className="space-y-3"
                >
                  <div>load_experiments() → 4 backend runs</div>
                  <div>worker[16] streaming OpenAI-compatible chunks</div>
                  <div>GpuSampler: nvidia-smi available=false on local dev</div>
                  <div>write summary.json + metrics.prom + ledger.csv</div>
                  <div>cost_analysis: GPU-hours × provider price</div>
                  <div>dashboard refreshed from repository artifacts</div>
                  <div>real endpoint mode requires external serving stack</div>
                  <div>roadmap: tokenizer-verified token accounting</div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-5 py-24 md:px-8">
        <SectionHeading eyebrow="Why This Exists" title="LLM serving benchmarks are usually fast, unfair, or unpriced. Pick three.">
          This platform shows the actual workflow: fixed workloads, comparable streaming clients,
          percentile latency, GPU telemetry, and business cost from the same run artifacts.
        </SectionHeading>
        <div className="mx-auto mt-14 grid max-w-7xl gap-4 md:grid-cols-3">
          {problemCards.map(({ title, body, icon: Icon }) => (
            <motion.div key={title} {...fade} className="glass rounded-3xl p-6">
              <Icon className="text-cyan-200" size={24} />
              <h3 className="mt-6 text-xl font-semibold">{title}</h3>
              <p className="mt-3 leading-7 text-slate-400">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-5 py-24 md:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Product Journey" title="A guided path from benchmark question to infrastructure decision.">
            The experience is designed as a product tour first and an operator console second:
            understand the stakes, inspect the system, run the benchmark, and explain the economics.
          </SectionHeading>
          <div className="mt-14 grid gap-4 lg:grid-cols-4">
            {[
              ["1", "Define the question", "Which runtime hits the latency target for the lowest cost?"],
              ["2", "Run the same workload", "One config schema drives mock, OpenAI-compatible, and Triton-style streams."],
              ["3", "Read the signal", "TTFT, tail latency, throughput, errors, GPU telemetry, and artifacts stay linked."],
              ["4", "Decide with cost", "GPU-hours become cost per request and cost per million output tokens."],
            ].map(([step, title, body]) => (
              <motion.div key={step} {...fade} className="relative rounded-[2rem] border border-white/10 bg-white/[0.045] p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-950">
                  {step}
                </div>
                <h3 className="mt-6 text-xl font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-slate-400">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="architecture" className="px-5 py-24 md:px-8">
        <SectionHeading eyebrow="Interactive Architecture" title="From YAML to cost report, every stage is visible.">
          The animation maps directly to the current repository: configs, Python controller,
          backend streams, `nvidia-smi`, JSON/CSV/Prometheus artifacts, and cost math.
        </SectionHeading>
        <div className="mx-auto mt-14 max-w-7xl">
          <ArchitectureFlow />
        </div>
      </section>

      <section id="runtimes" className="px-5 py-24 md:px-8">
        <SectionHeading eyebrow="Runtime Matrix" title="Compare inference engines without changing the measurement system." />
        <div className="mx-auto mt-14 grid max-w-7xl gap-4 md:grid-cols-2 xl:grid-cols-4">
          {runtimeCards.map((runtime) => (
            <motion.div key={runtime.name} {...fade} className="glass rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <Server className="text-cyan-200" size={22} />
                <StatusBadge status={runtime.status} />
              </div>
              <h3 className="mt-6 text-xl font-semibold">{runtime.name}</h3>
              <p className="mt-3 min-h-24 leading-7 text-slate-400">{runtime.detail}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {runtime.metrics.map((metric) => (
                  <span key={metric} className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                    {metric}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="px-5 py-24 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="glass rounded-[2rem] p-8">
            <Cpu className="text-cyan-200" />
            <h2 className="mt-6 text-3xl font-semibold tracking-tight">Built for truth-in-status product storytelling.</h2>
            <p className="mt-5 leading-8 text-slate-400">
              Implemented capabilities are presented with confidence. Compose, Kubernetes,
              Grafana, and Triton engine assets are shown as templates until the underlying
              repo makes them turnkey.
            </p>
          </div>
          <div className="grid gap-3">
            {capabilityMap.slice(0, 6).map((capability) => (
              <div key={capability.name} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-emerald-300" />
                    <span className="font-medium">{capability.name}</span>
                  </div>
                  <StatusBadge status={capability.status} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{capability.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="roadmap" className="px-5 py-24 md:px-8">
        <SectionHeading eyebrow="Roadmap" title="Premium does not mean pretending unfinished systems are done." />
        <div className="mx-auto mt-14 max-w-4xl space-y-3">
          {roadmap.map((item, index) => (
            <div key={item} className="flex gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-950">
                {index + 1}
              </div>
              <p className="leading-7 text-slate-300">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-24 md:px-8">
        <div className="glass mx-auto max-w-6xl rounded-[2rem] p-8 text-center md:p-12">
          <Layers3 className="mx-auto text-cyan-200" size={32} />
          <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight">Move from product tour to working control plane.</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-8 text-slate-400">
            Launch the dashboard, inspect real configs, run the mock benchmark locally,
            and watch the UI fill from generated repository artifacts.
          </p>
          <Link
            href="/platform"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-cyan-300 px-6 py-3 font-medium text-slate-950 transition hover:bg-cyan-200"
          >
            Launch Platform <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
