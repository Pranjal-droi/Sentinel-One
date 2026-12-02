import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { ShieldCheck, ChevronLeft, LogOut } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { navItems } from "./nav-items";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const { error } = await getSupabaseBrowserClient().auth.signOut();

    if (error) {
      console.error("Unable to sign out of Supabase Auth.", error);
      return;
    }

    await navigate({ to: "/" });
  };

  return (
    <aside
      className={cn(
        "sticky top-0 h-screen shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="relative h-9 w-9">
          <img
            src="Sentinel One.png"
            alt="Sentinel One"
            className="h-9 w-9 rounded-xl object-contain"
          />
          <ShieldCheck className="h-5 w-5 text-white" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-sidebar" />
        </div>
        {!collapsed && (
          <div className="min-w-0 animate-[float-up_.3s_ease-out]">
            <div className="truncate font-display text-[15px] font-semibold tracking-tight">
              Sentinel One
            </div>
            <div className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
              Secure Access · SOC
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto grid h-7 w-7 place-items-center rounded-md border border-sidebar-border text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          aria-label="Toggle sidebar"
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              collapsed && "rotate-180",
            )}
          />
        </button>
      </div>

      <nav className="flex flex-col gap-0.5 p-3">
        {navItems.map((item) => {
          const active =
            pathname === item.to ||
            (item.to !== "/dashboard" && pathname.startsWith(item.to));
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full gradient-brand" />
              )}
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active && "text-violet-400",
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="absolute inset-x-3 bottom-3">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
