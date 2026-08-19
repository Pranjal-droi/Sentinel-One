import { type LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  delta?: number;
  tint?: "violet" | "emerald" | "rose" | "cyan" | "amber" | "orange";
  spark?: number[];
  suffix?: string;
}

const tints: Record<
  NonNullable<Props["tint"]>,
  { chip: string; stroke: string; glow: string }
> = {
  violet: {
    chip: "bg-violet-500/10 text-violet-300",
    stroke: "#8B5CF6",
    glow: "shadow-violet-500/10",
  },
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-300",
    stroke: "#22C55E",
    glow: "shadow-emerald-500/10",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-300",
    stroke: "#EF4444",
    glow: "shadow-rose-500/10",
  },
  cyan: {
    chip: "bg-cyan-500/10 text-cyan-300",
    stroke: "#06B6D4",
    glow: "shadow-cyan-500/10",
  },
  amber: {
    chip: "bg-amber-500/10 text-amber-300",
    stroke: "#FACC15",
    glow: "shadow-amber-500/10",
  },
  orange: {
    chip: "bg-orange-500/10 text-orange-300",
    stroke: "#FB923C",
    glow: "shadow-orange-500/10",
  },
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  tint = "violet",
  spark,
  suffix,
}: Props) {
  const t = tints[tint];
  const data = (spark ?? [4, 6, 5, 8, 7, 9, 8, 11, 10, 13]).map((v, i) => ({
    i,
    v,
  }));
  const positive = (delta ?? 0) >= 0;
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-lg transition-all hover:-translate-y-0.5 hover:border-violet-500/30",
        t.glow,
      )}
    >
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/5 blur-2xl transition-opacity group-hover:bg-violet-500/10" />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            {label}
          </div>
          <div className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {value}
            {suffix && (
              <span className="ml-1 text-base text-muted-foreground">
                {suffix}
              </span>
            )}
          </div>
        </div>
        <div
          className={cn("grid h-10 w-10 place-items-center rounded-xl", t.chip)}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-4 flex items-end justify-between">
        {typeof delta === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
              positive
                ? "bg-emerald-500/10 text-emerald-300"
                : "bg-rose-500/10 text-rose-300",
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
        <div className="h-8 w-24">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={t.stroke}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
