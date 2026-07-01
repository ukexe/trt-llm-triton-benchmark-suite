"use client";

import { useRouter } from "next/navigation";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Command, CornerDownLeft, Search, X } from "lucide-react";

const actions = [
  { id: "overview", label: "Overview", href: "/platform", group: "Navigate" },
  { id: "benchmark", label: "Create Benchmark", href: "/platform/benchmarks", group: "Run" },
  { id: "live", label: "Live Run", href: "/platform/live", group: "Run" },
  { id: "results", label: "Results", href: "/platform/results", group: "Analyze" },
  { id: "cost", label: "Cost Analytics", href: "/platform/cost", group: "Analyze" },
  { id: "infrastructure", label: "Infrastructure", href: "/platform/infrastructure", group: "Operate" },
  { id: "monitoring", label: "Monitoring", href: "/platform/monitoring", group: "Operate" },
  { id: "enterprise", label: "Enterprise Readiness", href: "/platform/enterprise", group: "Roadmap" },
  { id: "settings", label: "Settings", href: "/platform/settings", group: "Configure" },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem("inferenceops:recent-commands");
    return raw ? (JSON.parse(raw) as string[]) : [];
  });
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => previous?.focus?.();
  }, [open]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      const recent = recentIds
        .map((id) => actions.find((action) => action.id === id))
        .filter((action): action is (typeof actions)[number] => Boolean(action));
      const defaults = actions.filter((action) => !recent.some((item) => item.id === action.id));
      return [...recent, ...defaults].slice(0, 8);
    }
    return actions.filter((action) =>
      `${action.label} ${action.group}`.toLowerCase().includes(normalized),
    );
  }, [query, recentIds]);

  function close() {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }

  function execute(index = activeIndex) {
    const action = filtered[index];
    if (!action) return;
    const nextRecent = [action.id, ...recentIds.filter((id) => id !== action.id)].slice(0, 5);
    setRecentIds(nextRecent);
    window.localStorage.setItem("inferenceops:recent-commands", JSON.stringify(nextRecent));
    router.push(action.href);
    close();
  }

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      execute();
    }
    if (event.key === "Tab" && dialogRef.current) {
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((node) => !node.hasAttribute("disabled"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <>
      <button
        ref={openerRef}
        onClick={() => {
          setActiveIndex(0);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-200/30 hover:text-white"
      >
        <Search size={15} />
        <span className="hidden sm:inline">Command</span>
        <span className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 md:inline">
          Ctrl K
        </span>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-black/60 p-4 backdrop-blur-sm" onClick={close}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-palette-title"
            aria-describedby="command-palette-description"
            className="glass mx-auto mt-24 max-w-xl overflow-hidden rounded-3xl"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={handleDialogKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Command size={18} className="text-cyan-200" />
              <div className="sr-only">
                <h2 id="command-palette-title">Command palette</h2>
                <p id="command-palette-description">Search destinations and actions. Use arrow keys to move and Enter to open.</p>
              </div>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                aria-label="Search commands"
                aria-controls="command-results"
                aria-activedescendant={filtered[activeIndex]?.id ? `command-${filtered[activeIndex].id}` : undefined}
                placeholder="Search destinations, actions, and roadmap surfaces..."
                className="h-10 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button onClick={close} aria-label="Close command palette" className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div id="command-results" role="listbox" aria-label="Command results" className="p-2">
              {!query && recentIds.length ? (
                <div className="px-3 py-2 text-xs uppercase tracking-[0.18em] text-slate-500">Recent</div>
              ) : null}
              {filtered.map((action, index) => (
                <button
                  id={`command-${action.id}`}
                  key={action.href}
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => execute(index)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                    activeIndex === index ? "bg-white text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>
                    <span className="block font-medium">{action.label}</span>
                    <span className={activeIndex === index ? "text-slate-600" : "text-slate-500"}>{action.group}</span>
                  </span>
                  {activeIndex === index ? <CornerDownLeft size={16} /> : null}
                </button>
              ))}
              {!filtered.length ? (
                <div className="rounded-2xl px-4 py-8 text-center text-sm text-slate-500">
                  No commands matched. Try “cost”, “run”, or “enterprise”.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
