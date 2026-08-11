import { Bell, Search, Wifi, Command } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

export function TopBar() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const t = time.toLocaleTimeString("en-US", { hour12: false });
  const d = time.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl md:px-6">
      <div className="relative flex max-w-md flex-1 items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
        <input
          placeholder="Search users, cards, devices, threats…"
          className="h-10 w-full rounded-xl border border-border bg-card/60 pl-10 pr-16 text-sm placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-violet-500/50"
        />
        <kbd className="pointer-events-none absolute right-3 hidden items-center gap-1 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] text-muted-foreground md:inline-flex">
          <Command className="h-3 w-3" /> K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground md:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-[ping-slow_1.8s_ease-out_infinite] rounded-full bg-emerald-400/60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-foreground">All systems normal</span>
        </div>

        <div className="hidden items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-1.5 text-xs md:flex">
          <Wifi className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-muted-foreground">Secure · TLS 1.3</span>
        </div>

        <div className="hidden flex-col items-end px-2 leading-tight md:flex">
          <div className="font-mono text-sm tabular-nums text-foreground">
            {t}
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {d} · UTC
          </div>
        </div>

        <Link
          to="/notifications"
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card/60 text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-background" />
        </Link>

        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-xl border border-border bg-card/60 py-1 pl-1 pr-3"
        >
          <div className="grid h-8 w-8 place-items-center rounded-lg gradient-brand text-xs font-semibold text-white">
            AR
          </div>
          <div className="hidden text-left leading-tight md:block">
            <div className="text-xs font-semibold">Alex Reyes</div>
            <div className="text-[10px] text-muted-foreground">
              SOC Administrator
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
}
