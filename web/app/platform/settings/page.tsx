import { KeyRound, SlidersHorizontal, Users } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { isPublicDeployment, repoRoot } from "@/lib/repo-data";

const settings = [
  {
    title: "Data source",
    status: "implemented" as const,
    icon: SlidersHorizontal,
    body: isPublicDeployment
      ? "The public Cloudflare deployment reads a bundled snapshot and does not expose server filesystem paths."
      : "Local mode reads configs, pricing, and artifacts from the repository on this machine.",
    value: repoRoot,
  },
  {
    title: "API keys",
    status: "planned" as const,
    icon: KeyRound,
    body: "The benchmark config schema supports api_key for backends, but this UI does not persist secrets.",
    value: "Use YAML or environment-specific secret management.",
  },
  {
    title: "Projects and teams",
    status: "planned" as const,
    icon: Users,
    body: "Multi-user projects, RBAC, shared reports, and database-backed history are outside the current repo.",
    value: "Roadmap",
  },
];

export default function SettingsPage() {
  return (
    <div>
      <PageHeader eyebrow="Settings" title="Product settings and future platform boundaries">
        Public mode is read-only and Cloudflare-safe. Local mode can run the Python benchmark
        workflow on a developer machine. Production SaaS concerns are labeled roadmap until the backend exists.
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-3">
        {settings.map((setting) => {
          const Icon = setting.icon;
          return (
            <div key={setting.title} className="glass rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-cyan-200">
                  <Icon size={20} />
                </div>
                <StatusBadge status={setting.status} />
              </div>
              <h2 className="mt-6 text-xl font-semibold">{setting.title}</h2>
              <p className="mt-3 leading-7 text-slate-400">{setting.body}</p>
              <div className="mt-5 break-all rounded-2xl border border-white/10 bg-black/30 p-3 font-mono text-xs text-cyan-100">
                {setting.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
