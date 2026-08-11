import { createFileRoute } from "@tanstack/react-router";
import {
  Cpu,
  MapPin,
  Wifi,
  Battery,
  Clock,
  Zap,
  Plus,
  Pencil,
  Trash2,
  Power,
  PowerOff,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/app/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import type { Device, DeviceStatus } from "@/lib/domain";
import { addActivity } from "@/lib/activity-store";
import { addNotification } from "@/lib/notifications-store";
import { setDevices, useDevicesStore } from "@/lib/devices-store";

export const Route = createFileRoute("/_app/devices")({
  head: () => ({
    meta: [
      { title: "Devices · Sentinel One" },
      {
        name: "description",
        content:
          "Real-time health, uptime, and firmware status for every ESP32 reader.",
      },
      { property: "og:title", content: "Devices · Sentinel One" },
      {
        property: "og:description",
        content:
          "Real-time health, uptime, and firmware status for every ESP32 reader.",
      },
    ],
  }),
  component: DevicesPage,
});

type DeviceFormValues = {
  name: string;
  deviceId: string;
  location: string;
  ip: string;
  mac: string;
  firmware: string;
  wifi: string;
  status: DeviceStatus | "";
};

const initialForm: DeviceFormValues = {
  name: "",
  deviceId: "",
  location: "",
  ip: "",
  mac: "",
  firmware: "",
  wifi: "",
  status: "online",
};

function DevicesPage() {
  const devices = useDevicesStore();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<DeviceFormValues>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof DeviceFormValues, string>>
  >({});
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DeviceStatus>("all");
  const [locationFilter, setLocationFilter] = useState("all");

  const locations = useMemo(
    () => Array.from(new Set(devices.map((device) => device.location))),
    [devices],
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

  const openEditDialog = (device: Device) => {
    setEditId(device.id);
    setForm({
      name: device.name,
      deviceId: device.id,
      location: device.location,
      ip: device.ip,
      mac: device.id.replace("DEV-", "AA:BB:CC:DD:EE:FF"),
      firmware: device.firmware,
      wifi: String(device.wifi),
      status: device.status,
    });
    setErrors({});
    setOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedDeviceId = form.deviceId.trim();
    const trimmedIp = form.ip.trim();
    const trimmedMac = form.mac.trim();
    const trimmedFirmware = form.firmware.trim();
    const trimmedLocation = form.location.trim();
    const trimmedWifi = form.wifi.trim();

    const nextErrors: Partial<Record<keyof DeviceFormValues, string>> = {};

    if (!trimmedName) nextErrors.name = "Device name is required.";
    if (!trimmedDeviceId) nextErrors.deviceId = "Device ID is required.";
    else if (
      devices.some(
        (device) =>
          device.id !== editId &&
          device.id.toLowerCase() === trimmedDeviceId.toLowerCase(),
      )
    )
      nextErrors.deviceId = "Device ID already exists.";
    if (!trimmedIp) nextErrors.ip = "IP address is required.";
    else if (
      devices.some(
        (device) =>
          device.id !== editId &&
          device.ip.toLowerCase() === trimmedIp.toLowerCase(),
      )
    )
      nextErrors.ip = "IP address already exists.";
    if (!trimmedMac) nextErrors.mac = "MAC address is required.";
    else if (
      devices.some(
        (device) =>
          device.id !== editId &&
          device.id.replace("DEV-", "AA:BB:CC:DD:EE:FF").toLowerCase() ===
            trimmedMac.toLowerCase(),
      )
    )
      nextErrors.mac = "MAC address already exists.";
    if (!trimmedLocation) nextErrors.location = "Location is required.";
    if (!trimmedFirmware) nextErrors.firmware = "Firmware version is required.";
    if (!trimmedWifi) nextErrors.wifi = "WiFi strength is required.";
    if (!form.status) nextErrors.status = "Status is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const nextStatus = (form.status || "online") as DeviceStatus;
    const numericWifi = Number(trimmedWifi);

    if (editId) {
      setDevices((prev) =>
        prev.map((device) =>
          device.id === editId
            ? {
                ...device,
                name: trimmedName,
                id: trimmedDeviceId,
                location: trimmedLocation,
                ip: trimmedIp,
                firmware: trimmedFirmware,
                wifi: numericWifi,
                status: nextStatus,
                lastHeartbeat: new Date().toISOString(),
              }
            : device,
        ),
      );
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Device updated",
        detail: `${trimmedName} settings changed`,
        time: new Date().toISOString(),
        severity: "medium",
      });
      toast.success("Device updated successfully.");
    } else {
      const newDevice: Device = {
        id: trimmedDeviceId,
        name: trimmedName,
        location: trimmedLocation,
        status: nextStatus,
        ip: trimmedIp,
        firmware: trimmedFirmware,
        lastHeartbeat: new Date().toISOString(),
        wifi: numericWifi,
        uptime: "1h",
        battery: 100,
        latency: 24,
      };
      setDevices((prev) => [newDevice, ...prev]);
      addActivity({
        id: `activity-${Date.now()}`,
        title: "Device added",
        detail: `${trimmedName} joined the fleet`,
        time: new Date().toISOString(),
        severity: "info",
      });
      toast.success("Device added successfully.");
    }

    setOpen(false);
    resetForm();
  };

  const handleToggleStatus = (device: Device) => {
    const nextStatus: DeviceStatus =
      device.status === "online" ? "offline" : "online";
    setDevices((prev) =>
      prev.map((item) =>
        item.id === device.id ? { ...item, status: nextStatus } : item,
      ),
    );
    addActivity({
      id: `activity-${Date.now()}`,
      title: "Device status changed",
      detail: `${device.name} is now ${nextStatus}`,
      time: new Date().toISOString(),
      severity: nextStatus === "online" ? "medium" : "high",
    });
    if (nextStatus === "offline") {
      addNotification({
        id: `notification-${Date.now()}`,
        title: "Device offline",
        detail: `${device.name} went offline`,
        time: new Date().toISOString(),
        severity: "high",
        read: false,
      });
    }
    toast.success(
      nextStatus === "online"
        ? "Device enabled successfully."
        : "Device disabled successfully.",
    );
  };

  const handleDeleteDevice = (device: Device) => {
    setDevices((prev) => prev.filter((item) => item.id !== device.id));
    addActivity({
      id: `activity-${Date.now()}`,
      title: "Device deleted",
      detail: `${device.name} was removed`,
      time: new Date().toISOString(),
      severity: "high",
    });
    toast.success("Device deleted successfully.");
  };

  const filteredDevices = useMemo(() => {
    const query = q.toLowerCase();
    return devices.filter((device) => {
      const matchesQuery =
        !query ||
        [device.name, device.location, device.id, device.ip].some((value) =>
          value.toLowerCase().includes(query),
        );
      const matchesStatus =
        statusFilter === "all" || device.status === statusFilter;
      const matchesLocation =
        locationFilter === "all" || device.location === locationFilter;
      return matchesQuery && matchesStatus && matchesLocation;
    });
  }, [devices, q, statusFilter, locationFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fleet"
        title="Device Health"
        description="ESP32 + MFRC522 reader mesh across every enrolled zone."
        actions={
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <button
                onClick={openNewDialog}
                className="inline-flex items-center gap-2 rounded-xl gradient-brand px-3 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" /> Add device
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[640px]">
              <DialogHeader>
                <DialogTitle>
                  {editId ? "Edit Device" : "Add Device"}
                </DialogTitle>
                <DialogDescription>
                  {editId
                    ? "Update the selected device below."
                    : "Create a new device entry and keep the fleet in sync."}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Device Name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          name: event.target.value,
                        }))
                      }
                    />
                    {errors.name ? (
                      <p className="text-sm text-red-500">{errors.name}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deviceId">Device ID</Label>
                    <Input
                      id="deviceId"
                      value={form.deviceId}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          deviceId: event.target.value,
                        }))
                      }
                    />
                    {errors.deviceId ? (
                      <p className="text-sm text-red-500">{errors.deviceId}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={form.location}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          location: event.target.value,
                        }))
                      }
                    />
                    {errors.location ? (
                      <p className="text-sm text-red-500">{errors.location}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ip">IP Address</Label>
                    <Input
                      id="ip"
                      value={form.ip}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, ip: event.target.value }))
                      }
                    />
                    {errors.ip ? (
                      <p className="text-sm text-red-500">{errors.ip}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mac">MAC Address</Label>
                    <Input
                      id="mac"
                      value={form.mac}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          mac: event.target.value,
                        }))
                      }
                    />
                    {errors.mac ? (
                      <p className="text-sm text-red-500">{errors.mac}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firmware">Firmware Version</Label>
                    <Input
                      id="firmware"
                      value={form.firmware}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          firmware: event.target.value,
                        }))
                      }
                    />
                    {errors.firmware ? (
                      <p className="text-sm text-red-500">{errors.firmware}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifi">WiFi Strength</Label>
                    <Input
                      id="wifi"
                      value={form.wifi}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          wifi: event.target.value,
                        }))
                      }
                    />
                    {errors.wifi ? (
                      <p className="text-sm text-red-500">{errors.wifi}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={form.status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          status: value as DeviceStatus,
                        }))
                      }
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="online">Online</SelectItem>
                        <SelectItem value="offline">Offline</SelectItem>
                        <SelectItem value="degraded">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.status ? (
                      <p className="text-sm text-red-500">{errors.status}</p>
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
            placeholder="Search devices…"
            className="h-10 w-full rounded-xl border border-border bg-card pl-3 pr-3 text-sm outline-none focus:border-violet-500/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as "all" | DeviceStatus)
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
              <SelectItem value="degraded">Maintenance</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={locationFilter}
            onValueChange={(value) => setLocationFilter(value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((location) => (
                <SelectItem key={location} value={location}>
                  {location}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredDevices.map((d) => {
          const online = d.status === "online";
          const degraded = d.status === "degraded";
          const dot = online
            ? "bg-emerald-400"
            : degraded
              ? "bg-amber-400"
              : "bg-rose-500";
          return (
            <div
              key={d.id}
              className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-violet-500/30"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display font-semibold">{d.name}</div>
                    <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {d.location}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/40 px-2 py-0.5 text-[10px] uppercase tracking-widest">
                  <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                  {d.status}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <Field icon={Wifi} label="WiFi" value={`${d.wifi}%`} />
                <Field icon={Zap} label="Latency" value={`${d.latency} ms`} />
                <Field icon={Clock} label="Uptime" value={d.uptime} />
                <Field icon={Battery} label="Battery" value={`${d.battery}%`} />
              </dl>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
                <div>
                  <div className="text-[10px] uppercase tracking-widest">
                    IP
                  </div>
                  <div className="font-mono text-foreground">{d.ip}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest">
                    Firmware
                  </div>
                  <div className="font-mono text-foreground">{d.firmware}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-[10px] uppercase tracking-widest">
                    Last heartbeat
                  </div>
                  <div className="font-mono text-foreground">
                    {new Date(d.lastHeartbeat).toLocaleString("en-US", {
                      hour12: false,
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => openEditDialog(d)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-violet-500/30"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => handleToggleStatus(d)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-emerald-500/30"
                >
                  {d.status === "online" ? (
                    <PowerOff className="h-3 w-3" />
                  ) : (
                    <Power className="h-3 w-3" />
                  )}
                  {d.status === "online" ? "Disable" : "Enable"}
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-rose-500/30"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this device?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action will remove the device from the current
                        fleet state.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteDevice(d)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          );
        })}
      </div>
      <Toaster />
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-2.5">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="mt-1 font-mono text-sm">{value}</div>
    </div>
  );
}
