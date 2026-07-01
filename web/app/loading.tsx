import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-background p-6 text-white">
      <DashboardSkeleton />
    </main>
  );
}
