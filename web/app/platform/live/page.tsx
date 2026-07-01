import Link from "next/link";

import { LiveJobs } from "@/components/dashboard/live-jobs";
import { PageHeader } from "@/components/dashboard/page-header";

export default function LivePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Live Benchmark"
        title="Watch local benchmark jobs move from command to artifacts"
        action={
          <Link
            href="/platform/benchmarks"
            className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-medium text-slate-950"
          >
            Start a run
          </Link>
        }
      >
        This view tracks jobs started through the local Next API. It is intentionally scoped to
        developer-machine workflows and mirrors the Python CLI output.
      </PageHeader>
      <LiveJobs />
    </div>
  );
}
