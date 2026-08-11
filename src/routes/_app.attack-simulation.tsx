import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { toast } from "sonner";
import { createFileRoute } from "@tanstack/react-router";
import {
  ShieldAlert,
  ShieldCheck,
  Server,
  Wifi,
  WifiOff,
  Activity,
  RadioTower,
  Play,
  AlertTriangle,
  Shield,
  Target,
  Clock3,
  Check,
} from "lucide-react";
import { KpiCard } from "@/components/app/kpi-card";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
  runSimulation,
  SimulationResult,
  SimulationType,
} from "@/services/simulation.service";
export const Route = createFileRoute("/_app/attack-simulation")({
  head: () => ({
    meta: [
      {
        title: "Attack Simulation · Sentinel One",
      },
    ],
  }),
  component: AttackSimulation,
});

const attacks = [
  {
    id: 1,
    title: "Valid Authentication",
    description:
      "Simulate a successful RFID authentication using a registered user.",
    severity: "Safe",
    color: "emerald",
    icon: ShieldCheck,
  },

  {
    id: 2,
    title: "Unknown RFID",
    description: "Simulate authentication using an unregistered RFID card.",
    severity: "Medium",
    color: "amber",
    icon: ShieldAlert,
  },

  {
    id: 3,
    title: "Inactive RFID",
    description: "Simulate an inactive or blocked RFID credential.",
    severity: "Medium",
    color: "orange",
    icon: ShieldAlert,
  },

  {
    id: 4,
    title: "Repeated Failed Scan",
    description: "Simulate multiple authentication failures.",
    severity: "High",
    color: "red",
    icon: Activity,
  },

  {
    id: 5,
    title: "Rapid Scan Flood",
    description: "Simulate continuous RFID scan requests.",
    severity: "Critical",
    color: "red",
    icon: Activity,
  },

  {
    id: 6,
    title: "ESP32 Offline",
    description: "Simulate loss of communication with an ESP32 node.",
    severity: "Medium",
    color: "amber",
    icon: WifiOff,
  },

  {
    id: 7,
    title: "Device Tampering",
    description: "Simulate abnormal hardware behaviour.",
    severity: "Critical",
    color: "red",
    icon: RadioTower,
  },
];

function AttackSimulation() {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [search, setSearch] = useState("");
  const [runningId, setRunningId] = useState<number | null>(null);
  const [completedId, setCompletedId] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString("en-IN"),
  );

  const [deviceStatus] = useState({
    connected: true,
    firmware: "v1.0.2",
    heartbeat: "2 sec ago",
    rssi: "-47 dBm",
    deviceId: "ESP32-01",
  });
  const risk = result?.riskScore ?? 0;
  const chartData = history
    .slice()
    .reverse()
    .map((item, index) => ({
      id: index + 1,
      risk: item.riskScore,
    }));

  const severity = result?.severity ?? "None";
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString("en-IN"));
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  const filteredHistory = history.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase()),
  );
  const stats = {
    safe: history.filter((h) => h.severity === "Safe").length,

    medium: history.filter((h) => h.severity === "Medium").length,

    high: history.filter((h) => h.severity === "High").length,

    critical: history.filter((h) => h.severity === "Critical").length,
  };
  const totalAttacks = history.length;

  const avgRisk =
    history.length === 0
      ? 0
      : Math.round(
          history.reduce((sum, item) => sum + item.riskScore, 0) /
            history.length,
        );

  const criticalRate =
    history.length === 0
      ? 0
      : Math.round((stats.critical / history.length) * 100);
  const clearHistory = () => {
    setHistory([]);
    setResult(null);
  };
  const exportCSV = () => {
    if (history.length === 0) return;

    const headers = [
      "Time",
      "Threat",
      "Severity",
      "Risk Score",
      "Status",
      "Message",
    ];

    const rows = history.map((item) => [
      item.timestamp,

      item.title,

      item.severity,

      item.riskScore,

      item.status,

      item.message,
    ]);

    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n",
    );

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `simulation-history-${Date.now()}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-8">
      {/* Hero */}

      <section className="relative overflow-hidden rounded-3xl border border-border bg-card">
        <div className="absolute inset-0 grid-bg opacity-30" />

        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-red-500/10 blur-3xl" />

        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs uppercase tracking-widest text-red-300">
            <ShieldAlert className="h-4 w-4" />
            SOC Simulation Lab
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold">
            Attack Simulation
          </h1>

          <p className="mt-3 max-w-3xl text-muted-foreground">
            Simulate RFID attacks, authentication failures, suspicious activity
            and device incidents to observe how Sentinel One detects, scores and
            logs security events.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="destructive" onClick={clearHistory}>
              Clear History
            </Button>

            <div className="rounded-lg border border-border bg-muted/30 px-5 py-2">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                System Time
              </p>

              <p className="font-mono text-lg font-semibold">{currentTime}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Current Risk Score"
          value={risk}
          suffix="/100"
          icon={Shield}
          tint="rose"
          delta={0}
          spark={[20, 25, 40, 50, 55, 65, 70, 80, 90, 95]}
        />

        <KpiCard
          label="Threat Severity"
          value={severity}
          icon={AlertTriangle}
          tint="amber"
          delta={0}
          spark={[2, 2, 3, 4, 5, 5, 5, 6, 6, 7]}
        />

        <KpiCard
          label="Simulation Status"
          value={result ? "Completed" : "Waiting"}
          icon={Target}
          tint="violet"
          delta={0}
          spark={[1, 2, 2, 2, 3, 4, 5, 5, 6, 7]}
        />

        <KpiCard
          label="Generated Events"
          value={history.length}
          icon={Clock3}
          tint="cyan"
          delta={0}
          spark={[0, 1, 1, 2, 2, 3, 3, 4, 5, 6]}
        />
      </section>

      {/* Simulation Cards */}

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {attacks.map((attack) => {
          const Icon = attack.icon;

          return (
            <div
              key={attack.id}
              className="rounded-2xl border border-border bg-card p-6 transition hover:border-violet-500/40 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-muted">
                  <Icon className="h-6 w-6" />
                </div>

                <span className="rounded-full border px-3 py-1 text-xs">
                  {attack.severity}
                </span>
              </div>

              <h2 className="mt-6 text-xl font-semibold">{attack.title}</h2>

              <p className="mt-3 text-sm text-muted-foreground">
                {attack.description}
              </p>

              <Button
                disabled={runningId === attack.id}
                className={`mt-6 w-full gap-2 ${
                  completedId === attack.id
                    ? "bg-green-600 hover:bg-green-700"
                    : ""
                }`}
                onClick={() => {
                  const map: Record<number, SimulationType> = {
                    1: "valid",
                    2: "unknown",
                    3: "inactive",
                    4: "failed",
                    5: "flood",
                    6: "offline",
                    7: "tamper",
                  };

                  setRunningId(attack.id);

                  setTimeout(() => {
                    const res = runSimulation(map[attack.id]);

                    setResult(res);

                    setHistory((prev) => [res, ...prev]);

                    if (res.severity === "Critical") {
                      toast.error("Critical Threat Detected", {
                        description: res.message,
                      });
                    } else if (res.severity === "High") {
                      toast.warning("High Risk Activity", {
                        description: res.message,
                      });
                    } else if (res.severity === "Medium") {
                      toast("Threat Detected", {
                        description: res.message,
                      });
                    } else {
                      toast.success("Authentication Successful", {
                        description: res.message,
                      });
                    }

                    setRunningId(null);

                    setCompletedId(attack.id);

                    setTimeout(() => {
                      setCompletedId(null);
                    }, 1000);
                  }, 2000);
                }}
              >
                {runningId === attack.id ? (
                  <>Running...</>
                ) : completedId === attack.id ? (
                  <>
                    <Check className="h-4 w-4" />
                    Completed
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Run Simulation
                  </>
                )}
              </Button>
            </div>
          );
        })}
      </section>

      {/* Placeholder */}

      <section className="rounded-2xl border border-border bg-card p-8">
        <h2 className="text-2xl font-semibold">Simulation Result</h2>
        {runningId !== null && (
          <div className="mb-6 rounded-xl border border-violet-500/30 bg-violet-500/10 p-5">
            <h3 className="font-semibold">Running Simulation...</h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Checking RFID...
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-full animate-pulse rounded-full bg-violet-500" />
            </div>
          </div>
        )}

        {!result ? (
          <p className="mt-4 text-muted-foreground">
            Click any simulation above to generate a security event.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-medium">Threat</span>

              <span>{result.title}</span>
            </div>

            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-medium">Severity</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold
          ${
            result.severity === "Critical"
              ? "bg-red-500/20 text-red-400"
              : result.severity === "High"
                ? "bg-orange-500/20 text-orange-400"
                : result.severity === "Medium"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-green-500/20 text-green-400"
          }`}
              >
                {result.severity}
              </span>
            </div>

            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-medium">Risk Score</span>

              <span className="font-mono text-xl font-bold">
                {result.riskScore}/100
              </span>
            </div>

            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-medium">Status</span>

              <span>{result.status}</span>
            </div>

            <div className="rounded-xl bg-muted p-5">
              <p className="font-medium">Threat Analysis</p>

              <p className="mt-2 text-sm text-muted-foreground">
                {result.message}
              </p>
            </div>

            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
              <p className="text-sm">Event Time</p>
              <p className="mt-1 font-mono text-lg">{result.timestamp}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Source</p>
                <p className="mt-1 font-medium">Simulation Engine</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Device</p>
                <p className="mt-1 font-medium">
                  {deviceStatus.deviceId} (Simulated)
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Simulation ID</p>
                <p className="mt-1 font-mono">
                  {`SIM-${history.length.toString().padStart(4, "0")}`}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
      <section className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border p-5">
          <h2 className="text-xl font-semibold">Live Attack Feed</h2>

          <p className="text-sm text-muted-foreground">
            Recent simulated security events.
          </p>
        </div>

        <div className="divide-y divide-border">
          {history.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">
              No simulations executed yet.
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-5 hover:bg-muted/30 transition"
              >
                <div>
                  <h3 className="font-semibold">{item.title}</h3>

                  <p className="text-sm text-muted-foreground">
                    {item.message}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-mono">{item.timestamp}</div>

                  <div className="mt-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs

                                ${
                                  item.severity === "Critical"
                                    ? "bg-red-500/20 text-red-400"
                                    : item.severity === "High"
                                      ? "bg-orange-500/20 text-orange-400"
                                      : item.severity === "Medium"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-green-500/20 text-green-400"
                                }

                                `}
                    >
                      {item.severity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Risk Trend</h2>

          <p className="text-sm text-muted-foreground">
            Risk score generated during simulations.
          </p>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.45} />

                <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} strokeDasharray="4 4" />

            <XAxis dataKey="id" />

            <YAxis domain={[0, 100]} />

            <Tooltip />

            <Area
              dataKey="risk"
              stroke="#ef4444"
              strokeWidth={3}
              fill="url(#riskFill)"
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">Severity Distribution</h2>

          <p className="text-sm text-muted-foreground">
            Distribution of simulated attack severity.
          </p>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={[
                {
                  name: "Safe",
                  value: stats.safe,
                },
                {
                  name: "Medium",
                  value: stats.medium,
                },
                {
                  name: "High",
                  value: stats.high,
                },
                {
                  name: "Critical",
                  value: stats.critical,
                },
              ]}
              dataKey="value"
              outerRadius={110}
              label
            >
              <Cell fill="#22c55e" />

              <Cell fill="#facc15" />

              <Cell fill="#fb923c" />

              <Cell fill="#ef4444" />
            </Pie>

            <Legend />

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Total Simulations</p>

          <h2 className="mt-3 text-4xl font-bold">{totalAttacks}</h2>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Average Risk</p>

          <h2 className="mt-3 text-4xl font-bold">{avgRisk}</h2>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Critical Attack %</p>

          <h2 className="mt-3 text-4xl font-bold text-red-500">
            {criticalRate}%
          </h2>
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Attack Timeline</h2>

          <p className="text-sm text-muted-foreground">
            Complete lifecycle of every simulated attack.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            Run a simulation to generate the timeline.
          </div>
        ) : (
          <div className="relative ml-4 border-l border-border">
            {history.map((item) => (
              <div key={item.id} className="relative mb-8 ml-8">
                <div
                  className={`absolute -left-[39px] top-1 h-4 w-4 rounded-full border-4
              ${
                item.severity === "Critical"
                  ? "border-red-500 bg-red-500"
                  : item.severity === "High"
                    ? "border-orange-500 bg-orange-500"
                    : item.severity === "Medium"
                      ? "border-yellow-500 bg-yellow-500"
                      : "border-green-500 bg-green-500"
              }
            `}
                />

                <div className="rounded-xl border border-border bg-muted/20 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{item.title}</h3>

                    <span className="font-mono text-xs">{item.timestamp}</span>
                  </div>

                  <p className="mt-3 text-sm text-muted-foreground">
                    {item.message}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs">
                      Risk {item.riskScore}
                    </span>

                    <span className="rounded-full bg-muted px-3 py-1 text-xs">
                      Notification Generated
                    </span>

                    <span className="rounded-full bg-muted px-3 py-1 text-xs">
                      Audit Log Created
                    </span>

                    <span className="rounded-full bg-muted px-3 py-1 text-xs">
                      Dashboard Updated
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border p-5">
          <h2 className="text-xl font-semibold">Simulation History</h2>
          <div className="mt-4 flex gap-3">
            <Button variant="outline" onClick={exportCSV}>
              Export CSV
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                document.title = "Sentinel One Attack Simulation Report";

                window.print();
              }}
            >
              Export PDF
            </Button>
          </div>
          <div className="mt-4">
            <input
              className="w-full rounded-lg border border-border bg-background p-3"
              placeholder="Search simulations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="p-4 text-left">Time</th>
                <th className="p-4 text-left">Threat</th>
                <th className="p-4 text-left">Severity</th>
                <th className="p-4 text-left">Risk</th>
                <th className="p-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border hover:bg-muted/20"
                >
                  <td className="p-4">{item.timestamp}</td>

                  <td className="p-4">{item.title}</td>

                  <td className="p-4">{item.severity}</td>

                  <td className="p-4 font-semibold">{item.riskScore}/100</td>

                  <td className="p-4">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
