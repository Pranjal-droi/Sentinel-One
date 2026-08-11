import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/app/page-header";
import { useAnalyticsService } from "@/services/analytics.service";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics · Sentinel One" },
      {
        name: "description",
        content:
          "Deep analytical view of authentication, threats, and performance.",
      },
      { property: "og:title", content: "Analytics · Sentinel One" },
      {
        property: "og:description",
        content:
          "Deep analytical view of authentication, threats, and performance.",
      },
    ],
  }),
  component: Analytics,
});

const tt = {
  background: "#0D1117",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 12,
  fontSize: 12,
};

function Analytics() {
  const { trendAccess, trendWeekly, threatTrend, departmentAccess, authPerf } =
    useAnalyticsService();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Behavioral, operational, and security analytics across the access mesh."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Peak Hours · Granted" subtitle="Rolling 24h">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart
              data={trendAccess}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="a1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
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
              <Tooltip contentStyle={tt} />
              <Area
                type="monotone"
                dataKey="granted"
                stroke="#8B5CF6"
                strokeWidth={2}
                fill="url(#a1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Granted vs Denied · Weekly">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={trendWeekly}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="granted" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="denied" fill="#EF4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Threat Trend · 14 days">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={threatTrend}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="low" stackId="a" fill="#06B6D4" />
              <Bar dataKey="medium" stackId="a" fill="#FACC15" />
              <Bar dataKey="high" stackId="a" fill="#F97316" />
              <Bar
                dataKey="critical"
                stackId="a"
                fill="#EF4444"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Department Access · 30 days">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={departmentAccess}
              layout="vertical"
              margin={{ top: 10, right: 10, left: 20, bottom: 0 }}
            >
              <CartesianGrid
                stroke="rgba(255,255,255,0.05)"
                horizontal={false}
              />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis
                type="category"
                dataKey="department"
                stroke="#64748b"
                fontSize={11}
                width={100}
              />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="access" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Authentication Performance"
          subtitle="Latency (ms)"
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart
              data={authPerf}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="t" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tt} />
              <Line
                type="monotone"
                dataKey="ms"
                stroke="#06B6D4"
                strokeWidth={2}
                dot={{ r: 3, fill: "#06B6D4" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

function Card({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-5 ${className}`}
    >
      <div className="mb-3">
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  );
}
