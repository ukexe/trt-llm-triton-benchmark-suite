import type { MetadataRoute } from "next";

import { productName } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${productName} - LLM Benchmark Intelligence`,
    short_name: productName,
    description:
      "AI inference benchmarking intelligence for latency, throughput, observability, and cost analytics.",
    start_url: "/",
    display: "standalone",
    background_color: "#05070d",
    theme_color: "#67e8f9",
    icons: [
      {
        src: "/apple-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
