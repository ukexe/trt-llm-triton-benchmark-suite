import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-200/80">{eyebrow}</div>
        <h1 className="mt-3 max-w-4xl text-balance text-3xl font-semibold tracking-[-0.045em] md:text-5xl">
          {title}
        </h1>
        {children ? <p className="mt-4 max-w-3xl leading-7 text-slate-400">{children}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
