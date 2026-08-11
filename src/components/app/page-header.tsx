import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function SeverityBadge({
  severity,
}: {
  severity: "critical" | "high" | "medium" | "low" | "info";
}) {
  const map = {
    critical: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    high: "bg-orange-500/10 text-orange-300 border-orange-500/20",
    medium: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    low: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    info: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${map[severity]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}

export function ResultBadge({
  result,
}: {
  result: "granted" | "denied" | "blocked";
}) {
  const map = {
    granted: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    denied: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    blocked: "bg-rose-500/10 text-rose-300 border-rose-500/20",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${map[result]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {result}
    </span>
  );
}
