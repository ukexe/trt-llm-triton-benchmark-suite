import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-6 text-white">
      <div className="glass max-w-xl rounded-[2rem] p-8 text-center">
        <Compass className="mx-auto text-cyan-200" size={34} />
        <h1 className="mt-5 text-3xl font-semibold">This surface does not exist yet</h1>
        <p className="mt-3 leading-7 text-slate-400">
          The platform keeps roadmap items visible, but routes only exist once there is a product
          surface to inspect.
        </p>
        <Link
          href="/platform"
          className="mt-6 inline-flex rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950"
        >
          Return to dashboard
        </Link>
      </div>
    </main>
  );
}
