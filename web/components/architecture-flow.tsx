"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Activity, BarChart3, Cpu, DollarSign, FileCode2, Gauge, Radio, Server } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/ui/status-badge";
import { architectureNodes } from "@/lib/product-data";

const icons = [FileCode2, Gauge, Radio, Server, Cpu, BarChart3, DollarSign, Activity];

export function ArchitectureFlow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const active = architectureNodes[activeIndex];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/80 p-4 shadow-2xl shadow-cyan-950/30 md:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(103,232,249,0.16),transparent_34rem)]" />
      <div className="relative grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-3 md:grid-cols-4">
        {architectureNodes.map((node, index) => {
          const Icon = icons[index];
          return (
            <motion.button
              type="button"
              key={node.title}
              onClick={() => setActiveIndex(index)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.06, type: "spring", stiffness: 120, damping: 18 }}
              className={`group relative min-h-36 rounded-3xl border p-4 text-left transition ${
                activeIndex === index
                  ? "border-cyan-200/60 bg-cyan-300/10"
                  : "border-white/10 bg-white/[0.045] hover:border-white/20 hover:bg-white/[0.075]"
              }`}
              aria-pressed={activeIndex === index}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10 text-cyan-100">
                <Icon size={18} />
              </div>
              <div className="mt-6 text-sm font-medium text-white">{node.title}</div>
              <div className="mt-2 font-mono text-[10px] text-slate-500">{node.path}</div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                {!reduceMotion ? (
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-300"
                    initial={{ x: "-100%" }}
                    whileInView={{ x: "100%" }}
                    viewport={{ once: false }}
                    transition={{
                      duration: 1.8,
                      delay: index * 0.15,
                      repeat: Infinity,
                      repeatDelay: 2.8,
                      ease: "easeInOut",
                    }}
                  />
                ) : (
                  <div className="h-full w-1/2 rounded-full bg-cyan-300" />
                )}
              </div>
              {index < architectureNodes.length - 1 ? (
                <div className="pointer-events-none absolute -right-4 top-1/2 hidden h-px w-8 bg-gradient-to-r from-cyan-300/70 to-transparent md:block" />
              ) : null}
            </motion.button>
          );
        })}
        </div>
        <motion.aside
          key={active.title}
          initial={reduceMotion ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-[1.5rem] border border-white/10 bg-black/30 p-5"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-200">Selected stage</div>
              <h3 className="mt-3 text-2xl font-semibold">{active.title}</h3>
            </div>
            <StatusBadge status={active.status} />
          </div>
          <p className="mt-5 leading-7 text-slate-300">{active.detail}</p>
          <div className="mt-6 space-y-3">
            {[
              ["Source", active.path],
              ["Input", active.input],
              ["Output", active.output],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                <div className="mt-2 font-mono text-sm text-cyan-100">{value}</div>
              </div>
            ))}
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
