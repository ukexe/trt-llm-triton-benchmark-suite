import { Bell, FileDiff, FileText, KeyRound, Share2, ShieldCheck, Users, Webhook } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/ui/status-badge";

const enterpriseSurfaces = [
  {
    title: "Team workspaces",
    icon: Users,
    status: "planned" as const,
    detail: "Organizations, projects, role assignment, and shared run history require a persisted backend.",
  },
  {
    title: "Saved benchmark templates",
    icon: FileText,
    status: "prototype" as const,
    detail: "The UI can model reusable templates, while current execution still reads YAML files from the repository.",
  },
  {
    title: "Configuration diffing",
    icon: FileDiff,
    status: "prototype" as const,
    detail: "Diff views can compare YAML experiments before running; persisted version history remains roadmap.",
  },
  {
    title: "Report sharing",
    icon: Share2,
    status: "planned" as const,
    detail: "Shareable URLs and access controls require auth and storage that are not implemented in this repo.",
  },
  {
    title: "Webhooks",
    icon: Webhook,
    status: "planned" as const,
    detail: "Run-completed and threshold-crossed webhooks are a natural extension of the local job runner.",
  },
  {
    title: "Notifications",
    icon: Bell,
    status: "planned" as const,
    detail: "Alert delivery for cost regressions, latency drift, and infra status is a future platform layer.",
  },
  {
    title: "Audit logs",
    icon: ShieldCheck,
    status: "planned" as const,
    detail: "Enterprise auditability depends on authenticated actions and durable storage.",
  },
  {
    title: "API keys and RBAC",
    icon: KeyRound,
    status: "planned" as const,
    detail: "Benchmark configs support backend API keys; this UI intentionally does not persist secrets.",
  },
];

export default function EnterprisePage() {
  return (
    <div>
      <PageHeader eyebrow="Enterprise Readiness" title="A mature product surface with honest capability boundaries">
        This page shows the enterprise control-plane capabilities the product would need next. Every
        item is labeled as prototype or roadmap until the backend supports it.
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        {enterpriseSurfaces.map((surface) => {
          const Icon = surface.icon;
          return (
            <div key={surface.title} className="glass rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200">
                  <Icon size={20} />
                </div>
                <StatusBadge status={surface.status === "prototype" ? "experimental" : surface.status} />
              </div>
              <h2 className="mt-6 text-xl font-semibold">{surface.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">{surface.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-[2rem] p-6">
          <h2 className="text-xl font-semibold">Current production boundary</h2>
          <p className="mt-4 leading-7 text-slate-400">
            Today, the web app is a local control plane over repo files and Python subprocesses.
            It can read configs, run mock benchmarks, inspect artifacts, and model production
            workflows. It is not a hosted multi-tenant SaaS backend.
          </p>
        </div>
        <div className="glass rounded-[2rem] p-6">
          <h2 className="text-xl font-semibold">Next backend milestones</h2>
          <div className="mt-5 space-y-3">
            {["SQLite/Postgres run history", "SSE job logs", "Project and user model", "Secret storage", "Report export service"].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
