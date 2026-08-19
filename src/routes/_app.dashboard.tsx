import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Users,
  CreditCard,
  ShieldAlert,
  Radio,
  Cpu,
  Activity,
  Zap,
  Gauge,
  CheckCircle2,
  XCircle,
  ChevronRight,
  MapPin,
  Clock,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/app/kpi-card";
import {
  PageHeader,
  ResultBadge,
  SeverityBadge,
} from "@/components/app/page-header";
import { useDashboardService } from "@/services/dashboard.service";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "SOC Dashboard · Sentinel One" },
      {
        name: "description",
        content:
          "Live overview of RFID authentication, device health, and active threats.",
      },
      { property: "og:title", content: "SOC Dashboard · Sentinel One" },
      {
        property: "og:description",
        content:
          "Live overview of RFID authentication, device health, and active threats.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const now = new Date();
  const {
    users,
    devices,
    threats,
    activity,
    notifications,
    activeUsers,
    suspendedUsers,
    devicesOnline,
    devicesOffline,
    totalDevices,
    criticalThreats,
    resolvedThreats,
    activeThreats,
    disabledCards,
    unreadNotifications,
    accessTrendData,
    weeklyTrendData,
    severityMix,
    kpi,
    accessEvents,
    securityHealthScore,
    systemStatus,
    threatLevel,
  } = useDashboardService();

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <div className="flex flex-col">
              <h1 className="font-display text-3xl font-semibold tracking-tight">
                Sentinel One
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Security Operations Center
              </p>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                FACILITY STATUS
              </div>
              <div
                className={`flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-medium ${systemStatus === "SECURE" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : systemStatus === "GUARDED" ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-300" : systemStatus === "DEGRADED" ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-300" : "border-rose-500/20 bg-rose-500/10 text-rose-300"}`}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-[ping-slow_1.8s_ease-out_infinite] rounded-full bg-[var(--bg-color,emerald-400)]/60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--bg-color,emerald-400)]" />
                </span>
                {systemStatus}
              </div>
            </div>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Real-time monitoring of authentication events, device telemetry,
              threat intelligence, and incident response across the Sentinel One
              edge network.
            </p>
          </div>
          <div className="flex-1">
            {/* Moved clock to top-right */}
            <div className="absolute top-4 right-4 text-xs text-muted-foreground">
              {now.toLocaleTimeString("en-US", { hour12: false })}
            </div>
            {/* Security-focused KPI row */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                label="Security Health"
                value={`${securityHealthScore}/100`}
                icon={Gauge}
                tint={
                  securityHealthScore >= 90
                    ? "emerald"
                    : securityHealthScore >= 75
                      ? "cyan"
                      : securityHealthScore >= 50
                        ? "amber"
                        : "rose"
                }
              />
              <KpiCard
                label="Threat Level"
                value={threatLevel}
                icon={Zap}
                tint={
                  threatLevel === "LOW"
                    ? "emerald"
                    : threatLevel === "MEDIUM"
                      ? "amber"
                      : threatLevel === "HIGH"
                        ? "orange"
                        : "rose"
                }
              />
              <KpiCard
                label="Active Incidents"
                value={activeThreats}
                icon={AlertTriangle}
                tint={
                  activeThreats === 0
                    ? "emerald"
                    : activeThreats <= 3
                      ? "amber"
                      : activeThreats <= 6
                        ? "orange"
                        : "rose"
                }
              />
              <KpiCard
                label="Readers Online"
                value={`${devicesOnline}/${totalDevices}`}
                icon={Radio}
                tint={
                  devicesOnline === totalDevices
                    ? "emerald"
                    : devicesOnline >= totalDevices * 0.5
                      ? "amber"
                      : devicesOnline > 0
                        ? "orange"
                        : "rose"
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="Registered Users"
          value={users.length}
          icon={Users}
          delta={+4.2}
          tint="violet"
          spark={[2, 3, 3, 4, 5, 6, 6, 7, 7, 8]}
        />
        <KpiCard
          label="RFID Cards"
          value={kpi.cards}
          icon={CreditCard}
          delta={+2.1}
          tint="cyan"
          spark={[10, 11, 12, 13, 14, 15, 15, 16, 17, 18]}
        />
        <KpiCard
          label="Access Attempts · 24h"
          value={kpi.todayAttempts.toLocaleString()}
          icon={Activity}
          delta={+8.6}
          tint="violet"
          spark={[80, 120, 150, 140, 220, 260, 300, 290, 340, 380]}
        />
        <KpiCard
          label="Granted"
          value={kpi.granted.toLocaleString()}
          icon={CheckCircle2}
          delta={+6.4}
          tint="emerald"
          spark={[60, 90, 120, 110, 180, 220, 260, 250, 300, 320]}
        />
        <KpiCard
          label="Denied"
          value={kpi.denied}
          icon={XCircle}
          delta={-3.1}
          tint="amber"
          spark={[8, 10, 7, 9, 12, 10, 9, 7, 11, 8]}
        />
        <KpiCard
          label="Threat Alerts"
          value={activeThreats}
          icon={ShieldAlert}
          delta={+1.4}
          tint="rose"
          spark={[1, 2, 1, 3, 2, 4, 3, 5, 4, 6]}
        />
        <KpiCard
          label="Critical Threats"
          value={criticalThreats}
          icon={ShieldAlert}
          delta={+1.1}
          tint="rose"
          spark={[0, 1, 1, 2, 2, 3, 3, 4, 4, 5]}
        />
        <KpiCard
          label="Resolved Threats"
          value={resolvedThreats}
          icon={CheckCircle2}
          delta={+2.3}
          tint="emerald"
          spark={[1, 2, 2, 3, 4, 4, 5, 5, 6, 6]}
        />
        <KpiCard
          label="Disabled Cards"
          value={disabledCards}
          icon={CreditCard}
          delta={+0.8}
          tint="amber"
          spark={[0, 1, 1, 2, 2, 3, 3, 4, 4, 5]}
        />
        <KpiCard
          label="Notifications"
          value={unreadNotifications}
          icon={ShieldAlert}
          delta={+1.2}
          tint="cyan"
          spark={[0, 1, 1, 2, 2, 3, 3, 4, 4, 5]}
        />
        <KpiCard
          label="Devices Online"
          value={devicesOnline}
          suffix={`/${totalDevices}`}
          icon={Radio}
          delta={0}
          tint="emerald"
          spark={[8, 8, 8, 7, 8, 8, 7, 8, 8, 7]}
        />
        <KpiCard
          label="Devices Offline"
          value={devicesOffline}
          icon={Cpu}
          delta={-12}
          tint="rose"
          spark={[3, 3, 2, 2, 1, 1, 1, 1, 1, 1]}
        />
        <KpiCard
          label="Avg Auth Time"
          value={`${kpi.avgAuthMs}`}
          suffix="ms"
          icon={Zap}
          delta={-4.2}
          tint="cyan"
          spark={[280, 260, 250, 240, 235, 230, 225, 220, 218, 214]}
        />
        <KpiCard
          label="Active Users"
          value={activeUsers}
          icon={Users}
          delta={+1.2}
          tint="emerald"
          spark={[2, 3, 3, 4, 4, 5, 5, 6, 6, 7]}
        />
        <KpiCard
          label="Suspended Users"
          value={suspendedUsers}
          icon={Users}
          delta={-0.8}
          tint="rose"
          spark={[1, 1, 1, 2, 2, 2, 2, 3, 3, 3]}
        />
        <KpiCard
          label="Security Score"
          value={kpi.securityScore}
          suffix="/100"
          icon={Gauge}
          delta={+1.8}
          tint="emerald"
          spark={[86, 87, 88, 89, 90, 90, 91, 91, 92, 92]}
        />
      </section>

      {/* Charts row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Access · Last 24 hours"
          subtitle="Granted vs denied per hour"
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart
              data={accessTrendData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gg" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gd" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="hour"
                stroke="#64748b"
                fontSize={11}
                interval={3}
              />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltip} />
              <Area
                type="monotone"
                dataKey="granted"
                stroke="#8B5CF6"
                strokeWidth={2}
                fill="url(#gg)"
              />
              <Area
                type="monotone"
                dataKey="denied"
                stroke="#EF4444"
                strokeWidth={2}
                fill="url(#gd)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Threat Severity Mix" subtitle="Last 30 days">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={severityMix}
                innerRadius={60}
                outerRadius={95}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {severityMix.map((s) => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltip} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 11, color: "#94A3B8" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Weekly Access Volume"
          subtitle="Rolling 7 days"
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={weeklyTrendData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltip} />
              <Bar
                dataKey="granted"
                stackId="a"
                fill="#8B5CF6"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="denied"
                stackId="a"
                fill="#EF4444"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Active Threats
              </h3>
              <p className="text-xs text-muted-foreground">
                Requires attention
              </p>
            </div>
            <Link
              to="/threats"
              className="text-xs text-violet-300 hover:text-violet-200"
            >
              View all <ChevronRight className="ml-0.5 inline h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {threats.slice(0, 5).map((t) => (
              <div
                key={t.id}
                className="group flex items-start gap-3 rounded-xl border border-border/60 bg-background/40 p-3 transition-colors hover:border-violet-500/30"
              >
                <div className="mt-0.5">
                  <SeverityBadge severity={t.severity} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm">{t.title}</div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span>{t.device}</span> · <span>{t.source}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live feed */}
      <section className="rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-[ping-slow_1.6s_ease-out_infinite] rounded-full bg-violet-400/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
              </span>
              <h3 className="font-display text-base font-semibold">
                Live Access Feed
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Real-time RFID authentication stream from ESP32 mesh
            </p>
          </div>
          <Link
            to="/logs"
            className="text-xs text-violet-300 hover:text-violet-200"
          >
            Open full log <ChevronRight className="ml-0.5 inline h-3 w-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <Th>Timestamp</Th>
                <Th>UID</Th>
                <Th>User</Th>
                <Th>Device</Th>
                <Th>Location</Th>
                <Th>Reason</Th>
                <Th>Result</Th>
              </tr>
            </thead>
            <tbody>
              {accessEvents.slice(0, 8).map((e) => (
                <tr
                  key={e.id}
                  className="border-b border-border/60 last:border-0 hover:bg-muted/30"
                >
                  <Td className="font-mono text-xs text-muted-foreground">
                    {new Date(e.timestamp || "").toLocaleTimeString("en-US", {
                      hour12: false,
                    })}
                  </Td>
                  <Td className="font-mono text-xs">{e.uid || ""}</Td>
                  <Td>{e.user || ""}</Td>
                  <Td className="text-muted-foreground">{e.device || ""}</Td>
                  <Td className="text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {e.location || ""}
                    </span>
                  </Td>
                  <Td className="text-muted-foreground">{e.reason || ""}</Td>
                  <Td>
                    <ResultBadge
                      result={
                        (e.result || "granted") as
                          "granted" | "denied" | "blocked"
                      }
                    />
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Recent Activity
              </h3>
              <p className="text-xs text-muted-foreground">
                Newest actions appear first
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {activity.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border/60 bg-background/40 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {new Date(item.time).toLocaleTimeString("en-US", {
                      hour12: true,
                    })}
                  </div>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">
                Live Notifications
              </h3>
              <p className="text-xs text-muted-foreground">
                Generated from the simulation state
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 6).map((notification) => (
              <div
                key={notification.id}
                className="rounded-xl border border-border/60 bg-background/40 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium">
                    {notification.title}
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {notification.severity}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {notification.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const tooltip = {
  background: "#0D1117",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 12,
  fontSize: 12,
  color: "#F8FAFC",
};

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-3 text-left font-medium">{children}</th>;
}
function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-5 py-3 ${className}`}>{children}</td>;
}

function MiniStat({
  icon: Icon,
  label,
  value,
  sub,
  tone = "violet",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub: string;
  tone?: "violet" | "emerald" | "cyan";
}) {
  const c =
    tone === "emerald"
      ? "text-emerald-300 bg-emerald-500/10"
      : tone === "cyan"
        ? "text-cyan-300 bg-cyan-500/10"
        : "text-violet-300 bg-violet-500/10";
  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4 backdrop-blur">
      <div className="flex items-center gap-2">
        <div className={`grid h-7 w-7 place-items-center rounded-lg ${c}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
          {label}
        </div>
      </div>
      <div className="mt-2 font-mono text-lg font-semibold tabular-nums">
        {value}
      </div>
      <div className="text-[11px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-5 ${className}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-semibold">{title}</h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
// PageHeader re-export not needed; kept import to satisfy tree.
export const _keep = PageHeader;
