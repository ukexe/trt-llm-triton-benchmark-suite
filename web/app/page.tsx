import { HomePage } from "@/components/home/home-page";
import { getProjectSnapshot } from "@/lib/repo-data";
import { formatCurrency, formatNumber, ms } from "@/lib/utils";

export default async function Home() {
  const snapshot = await getProjectSnapshot();
  const latest = snapshot.latest;
  const cheapest = snapshot.costs[0];

  return (
    <HomePage
      heroMetrics={
        latest
          ? [
              ["TTFT p50", ms(latest.ttft_s.p50), latest.meta.name ?? "latest run"],
              ["Latency p95", ms(latest.latency_s.p95), "closed loop"],
              ["Output TPS", formatNumber(latest.throughput.output_tps), "local artifact"],
              [
                "Cost / 1M",
                cheapest ? formatCurrency(cheapest.cost_per_million_output_tokens) : "No price",
                cheapest ? `${cheapest.provider} ${cheapest.gpu_type}` : "pricing missing",
              ],
            ]
          : undefined
      }
      artifactLabel={latest?.meta.name ?? "backend_comparison.yaml"}
      artifactMode={latest ? "Local artifact" : "Illustrative mock values"}
    />
  );
}
