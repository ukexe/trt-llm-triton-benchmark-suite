import { Boxes, Container, Network, Server } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/ui/status-badge";

const assets = [
  {
    name: "Docker Compose profiles",
    icon: Container,
    status: "template" as const,
    path: "infra/docker-compose.yml",
    detail: "Profiles exist for Triton, vLLM, TGI, LMDeploy, DCGM exporter, Prometheus, and Grafana. Images still need pinning before production use.",
    items: ["triton :8000/:8001/:8002", "vllm :8000", "tgi :8080", "lmdeploy :23333", "monitoring :9090/:3000"],
  },
  {
    name: "Kubernetes manifests",
    icon: Boxes,
    status: "template" as const,
    path: "infra/k8s/*.yaml",
    detail: "Deployment and service templates target GPU node pools with selectors and tolerations. Probes, autoscaling, namespaces, and DCGM wiring remain future hardening.",
    items: ["triton", "vllm", "tgi", "lmdeploy", "prometheus", "grafana"],
  },
  {
    name: "Triton model repository",
    icon: Server,
    status: "template" as const,
    path: "models/triton_model_repo/llama3-8b-trt/config.pbtxt",
    detail: "Core tokenized TensorRT-LLM config exists; a complete text ensemble and built engine artifacts are external requirements.",
    items: ["dynamic batching", "KIND_CPU driver", "paged KV cache", "streaming decoupled mode"],
  },
  {
    name: "Prometheus scrape plan",
    icon: Network,
    status: "template" as const,
    path: "infra/prometheus/prometheus.yml",
    detail: "Prometheus scrapes DCGM, Triton, vLLM, and TGI in Compose. Benchmark metrics.prom ingestion needs textfile collector or Pushgateway wiring.",
    items: ["dcgm-exporter:9400", "triton:8002", "vllm:8000", "tgi:80"],
  },
];

export default function InfrastructurePage() {
  return (
    <div>
      <PageHeader eyebrow="Infrastructure" title="Serving and observability assets, represented as they actually are">
        The repository contains practical deployment templates. This screen shows them as scaffolded
        infrastructure, not as a claimed production cluster.
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-2">
        {assets.map((asset) => {
          const Icon = asset.icon;
          return (
            <div key={asset.name} className="glass rounded-[2rem] p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200">
                    <Icon size={21} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{asset.name}</h2>
                    <div className="mt-1 font-mono text-xs text-cyan-200">{asset.path}</div>
                  </div>
                </div>
                <StatusBadge status={asset.status} />
              </div>
              <p className="mt-5 leading-7 text-slate-400">{asset.detail}</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {asset.items.map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
