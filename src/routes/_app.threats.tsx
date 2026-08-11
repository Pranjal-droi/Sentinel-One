import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Plus,
  Pencil,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, SeverityBadge } from "@/components/app/page-header";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import type { Severity, Threat, ThreatStatus, ThreatType } from "@/lib/domain";
import { addActivity } from "@/lib/activity-store";
import { addNotification } from "@/lib/notifications-store";
import { setThreats, useThreatsStore } from "@/lib/threats-store";
import { useAnalyticsService } from "@/services/analytics.service";

export const Route = createFileRoute("/_app/threats")({
  head: () => ({
    meta: [
      { title: "Threat Center · Sentinel One" },
      {
        name: "description",
        content:
          "Prioritized view of active threats, correlations, and mitigations.",
      },
      { property: "og:title", content: "Threat Center · Sentinel One" },
      {
        property: "og:description",
        content:
          "Prioritized view of active threats, correlations, and mitigations.",
      },
    ],
  }),
  component: Threats,
});

type ThreatFormValues = {
  title: string;
  type: ThreatType | "";
  severity: Severity | "";
  source: string;
  device: string;
  status: ThreatStatus | "";
};

const threatTypes: ThreatType[] = [
  "Unauthorized RFID Scan",
  "Multiple Failed Authentication Attempts",
  "Device Offline",
  "WiFi Connection Lost",
  "Duplicate RFID Detection",
  "Suspicious Activity",
  "Unknown Device",
  "Firmware Outdated",
];

const initialForm: ThreatFormValues = {
  title: "",
  type: "Unauthorized RFID Scan",
  severity: "high",
  source: "",
  device: "",
  status: "open",
};

function Threats() {
  const threats = useThreatsStore();
  const { threatTrend } = useAnalyticsService();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ThreatFormValues>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ThreatFormValues, string>>
  >({});
  const [q, setQ] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ThreatStatus>("all");
  const [deviceFilter, setDeviceFilter] = useState("all");

  const counts = {
    critical: threats.filter((t) => t.severity === "critical").length,
    high: threats.filter((t) => t.severity === "high").length,
    medium: threats.filter((t) => t.severity === "medium").length,
    low: threats.filter((t) => t.severity === "low").length,
  };

  const devices = useMemo(
    () => Array.from(new Set(threats.map((threat) => threat.device))),
    [threats],
  );

  const resetForm = () => {
    setForm({ ...initialForm });
    setErrors({});
    setEditId(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const openNewDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (threat: Threat) => {
    setEditId(threat.id);
    setForm({
      title: threat.title,
      type: threat.type,
      severity: threat.severity,
      source: threat.source,
      device: threat.device,
      status: threat.status,
    });
    setErrors({});
    setOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof ThreatFormValues, string>> = {};
    const trimmedTitle = form.title.trim();
    const trimmedSource = form.source.trim();
    const trimmedDevice = form.device.trim();

    if (!trimmedTitle && !form.type)
      nextErrors.title = "Threat title is required.";
    if (!form.type) nextErrors.type = "Threat type is required.";
    if (!form.severity) nextErrors.severity = "Severity is required.";
    if (!trimmedSource) nextErrors.source = "Source is required.";
    if (!trimmedDevice) nextErrors.device = "Device is required.";
    if (!form.status) nextErrors.status = "Status is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: trimmedTitle || (form.type as ThreatType),
      type: form.type as ThreatType,
      severity: form.severity as Severity,
      source: trimmedSource,
      device: trimmedDevice,
      status: form.status as ThreatStatus,
    };

    if (editId) {
      setThreats((prev) =>
        prev.map((item) =>
          item.id === editId
            ? { ...item, ...payload, time: new Date().toISOString() }
            : item,
        ),
      );
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Threat updated",
        detail: `${payload.title} severity changed`,
        time: new Date().toISOString(),
        severity: "medium",
      });
      toast.success("Threat updated successfully.");
    } else {
      const newThreat: Threat = {
        id: `THR-${Date.now()}`,
        title: payload.title,
        type: payload.type,
        severity: payload.severity,
        source: payload.source,
        device: payload.device,
        time: new Date().toISOString(),
        status: payload.status,
      };
      setThreats((prev) => [newThreat, ...prev]);
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Threat detected",
        detail: `${newThreat.title} was raised`,
        time: new Date().toISOString(),
        severity: newThreat.severity,
      });
      addNotification({
        id: `notification-${Date.now()}`,
        title: "Critical threat detected",
        detail: `${newThreat.title} was added`,
        time: new Date().toISOString(),
        severity: newThreat.severity === "critical" ? "critical" : "high",
        read: false,
      });
      toast.success("Threat added successfully.");
    }

    setOpen(false);
    resetForm();
  };

  const updateThreatStatus = (id: string, nextStatus: ThreatStatus) => {
    setThreats((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    const target = threats.find((item) => item.id === id);
    if (target) {
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Threat updated",
        detail: `${target.title} moved to ${nextStatus}`,
        time: new Date().toISOString(),
        severity:
          nextStatus === "resolved"
            ? "info"
            : nextStatus === "ignored"
              ? "medium"
              : "high",
      });
      if (nextStatus === "resolved") {
        addNotification({
          id: `notification-${Date.now()}`,
          title: "Threat resolved",
          detail: `${target.title} was resolved`,
          time: new Date().toISOString(),
          severity: "medium",
          read: false,
        });
      }
    }
    toast.success(`Threat marked ${nextStatus}.`);
  };

  const handleDeleteThreat = (id: string) => {
    const target = threats.find((item) => item.id === id);
    setThreats((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Threat deleted",
        detail: `${target.title} was removed`,
        time: new Date().toISOString(),
        severity: "high",
      });
    }
    toast.success("Threat deleted successfully.");
  };

  const filteredThreats = useMemo(() => {
    const query = q.toLowerCase();
    return threats.filter((threat) => {
      const matchesQuery =
        !query ||
        [threat.title, threat.source, threat.device, threat.id].some((value) =>
          value.toLowerCase().includes(query),
        );
      const matchesSeverity =
        severityFilter === "all" || threat.severity === severityFilter;
      const matchesStatus =
        statusFilter === "all" || threat.status === statusFilter;
      const matchesDevice =
        deviceFilter === "all" || threat.device === deviceFilter;
      return matchesQuery && matchesSeverity && matchesStatus && matchesDevice;
    });
  }, [threats, q, severityFilter, statusFilter, deviceFilter]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Detection & Response"
        title="Threat Center"
        description="Correlated alerts across policy engine, behavior analytics, and device telemetry."
        actions={
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <button
                onClick={openNewDialog}
                className="inline-flex items-center gap-2 rounded-xl gradient-brand px-3 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" /> Add threat
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[560px]">
              <DialogHeader>
                <DialogTitle>
                  {editId ? "Edit Threat" : "Add Threat"}
                </DialogTitle>
                <DialogDescription>
                  {editId
                    ? "Update the selected threat record."
                    : "Create a new threat simulation entry."}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="title">Threat Title</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        title: event.target.value,
                      }))
                    }
                  />
                  {errors.title ? (
                    <p className="text-sm text-red-500">{errors.title}</p>
                  ) : null}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Threat Type</Label>
                    <Select
                      value={form.type || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          type: value as ThreatType,
                          title: prev.title.trim() ? prev.title : value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select threat type" />
                      </SelectTrigger>
                      <SelectContent>
                        {threatTypes.map((value) => (
                          <SelectItem key={value} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.type ? (
                      <p className="text-sm text-red-500">{errors.type}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label>Severity</Label>
                    <Select
                      value={form.severity || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          severity: value as Severity,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.severity ? (
                      <p className="text-sm text-red-500">{errors.severity}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={form.status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          status: value as ThreatStatus,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="investigating">
                          Investigating
                        </SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="ignored">Ignored</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.status ? (
                      <p className="text-sm text-red-500">{errors.status}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source">Source</Label>
                    <Input
                      id="source"
                      value={form.source}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          source: event.target.value,
                        }))
                      }
                    />
                    {errors.source ? (
                      <p className="text-sm text-red-500">{errors.source}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="device">Device</Label>
                    <Input
                      id="device"
                      value={form.device}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          device: event.target.value,
                        }))
                      }
                    />
                    {errors.device ? (
                      <p className="text-sm text-red-500">{errors.device}</p>
                    ) : null}
                  </div>
                </div>
                <DialogFooter>
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    className="rounded-md border border-border px-3 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                  >
                    {editId ? "Save changes" : "Save"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search threats…"
            className="h-10 w-full rounded-xl border border-border bg-card pl-3 pr-3 text-sm outline-none focus:border-violet-500/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={severityFilter}
            onValueChange={(value) =>
              setSeverityFilter(value as "all" | Severity)
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as "all" | ThreatStatus)
            }
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="ignored">Ignored</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={deviceFilter}
            onValueChange={(value) => setDeviceFilter(value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Device" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All devices</SelectItem>
              {devices.map((device) => (
                <SelectItem key={device} value={device}>
                  {device}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SeverityCard
          label="Critical"
          value={counts.critical}
          tone="rose"
          icon={ShieldOff}
        />
        <SeverityCard
          label="High"
          value={counts.high}
          tone="orange"
          icon={ShieldAlert}
        />
        <SeverityCard
          label="Medium"
          value={counts.medium}
          tone="amber"
          icon={AlertTriangle}
        />
        <SeverityCard
          label="Low"
          value={counts.low}
          tone="cyan"
          icon={ShieldCheck}
        />
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4">
          <h3 className="font-display text-base font-semibold">
            Threat Timeline · 14 days
          </h3>
          <p className="text-xs text-muted-foreground">
            Stacked severity distribution
          </p>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={threatTrend}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip
              contentStyle={{
                background: "#0D1117",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Bar dataKey="low" stackId="s" fill="#06B6D4" />
            <Bar dataKey="medium" stackId="s" fill="#FACC15" />
            <Bar dataKey="high" stackId="s" fill="#F97316" />
            <Bar
              dataKey="critical"
              stackId="s"
              fill="#EF4444"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredThreats.map((t) => (
          <div
            key={t.id}
            className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-violet-500/30"
          >
            <div className="flex items-center justify-between">
              <SeverityBadge severity={t.severity} />
              <span className="rounded-md border border-border px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                {t.status}
              </span>
            </div>
            <div className="mt-3 font-display text-base font-semibold">
              {t.title}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {t.type} · {t.source} · {t.device} ·{" "}
              {new Date(t.time).toLocaleString("en-US", { hour12: false })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => updateThreatStatus(t.id, "investigating")}
                className="rounded-lg gradient-brand px-3 py-1.5 text-xs font-medium text-white"
              >
                Investigate
              </button>
              <button
                onClick={() => updateThreatStatus(t.id, "resolved")}
                className="rounded-lg border border-border bg-background/40 px-3 py-1.5 text-xs"
              >
                Resolve
              </button>
              <button
                onClick={() => updateThreatStatus(t.id, "ignored")}
                className="rounded-lg border border-border bg-background/40 px-3 py-1.5 text-xs"
              >
                Ignore
              </button>
              <button
                onClick={() => openEditDialog(t)}
                className="rounded-lg border border-border bg-background/40 px-3 py-1.5 text-xs"
              >
                <Pencil className="mr-1 inline h-3 w-3" />
                Edit
              </button>
              <button
                onClick={() => handleDeleteThreat(t.id)}
                className="rounded-lg border border-border bg-background/40 px-3 py-1.5 text-xs"
              >
                <Trash2 className="mr-1 inline h-3 w-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      <Toaster />
    </div>
  );
}

function SeverityCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number;
  tone: "rose" | "orange" | "amber" | "cyan";
  icon: LucideIcon;
}) {
  const tones: Record<string, string> = {
    rose: "from-rose-500/20 to-rose-500/5 text-rose-300",
    orange: "from-orange-500/20 to-orange-500/5 text-orange-300",
    amber: "from-amber-500/20 to-amber-500/5 text-amber-300",
    cyan: "from-cyan-500/20 to-cyan-500/5 text-cyan-300",
  };
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${tones[tone]} p-5`}
    >
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-medium uppercase tracking-widest">
          {label}
        </div>
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 font-display text-4xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">Open alerts</div>
    </div>
  );
}
