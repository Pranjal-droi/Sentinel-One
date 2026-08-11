// Realistic mock data for Sentinel One SOC.
export type AccessResult = "granted" | "denied" | "blocked";
export type Severity = "critical" | "high" | "medium" | "low";
export type DeviceStatus = "online" | "offline" | "degraded";
export type CardStatus = "active" | "inactive" | "blocked";
export type ThreatStatus = "open" | "investigating" | "resolved" | "ignored";
export type ThreatType =
  | "Unauthorized RFID Scan"
  | "Multiple Failed Authentication Attempts"
  | "Device Offline"
  | "WiFi Connection Lost"
  | "Duplicate RFID Detection"
  | "Suspicious Activity"
  | "Unknown Device"
  | "Firmware Outdated";

export interface AccessEvent {
  id: string;
  timestamp: string;
  uid: string;
  user: string;
  device: string;
  result: AccessResult;
  reason: string;
  location: string;
}

export interface Threat {
  id: string;
  title: string;
  type: ThreatType;
  severity: Severity;
  source: string;
  device: string;
  time: string;
  status: ThreatStatus;
}

export interface Device {
  id: string;
  name: string;
  location: string;
  status: DeviceStatus;
  ip: string;
  firmware: string;
  lastHeartbeat: string;
  wifi: number; // %
  uptime: string;
  latency: number; // ms
  battery: number;
}

export interface RfidCard {
  id: string;
  uid: string;
  assignedTo: string | null;
  department: string;
  status: CardStatus;
  issued: string;
  lastUsed: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role:
    "Administrator" | "Security Analyst" | "Operator" | "Auditor" | "Employee";
  department: string;
  rfid: string | null;
  lastLogin: string;
  status: "active" | "suspended";
  avatar: string;
}

export interface Notification {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: Severity | "info";
  read: boolean;
}

const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};
const r = rand(42);
const pick = <T>(arr: T[]) => arr[Math.floor(r() * arr.length)];

const firstNames = [
  "Aarav",
  "Priya",
  "Rohan",
  "Isha",
  "Kabir",
  "Anaya",
  "Vihaan",
  "Riya",
  "Arjun",
  "Meera",
  "Dev",
  "Sara",
  "Neel",
  "Tara",
  "Aditya",
  "Kavya",
  "Yash",
  "Nisha",
  "Rahul",
  "Simran",
];
const lastNames = [
  "Sharma",
  "Verma",
  "Iyer",
  "Khan",
  "Patel",
  "Reddy",
  "Malhotra",
  "Kapoor",
  "Menon",
  "Bose",
  "Chopra",
  "Nair",
  "Rao",
  "Sinha",
  "Ghosh",
  "Joshi",
  "Mehta",
];
const departments = [
  "Cybersecurity",
  "Engineering",
  "R&D",
  "Executive",
  "Operations",
  "Data Center",
  "Facilities",
  "Compliance",
  "HR",
  "Finance",
];
const locations = [
  "HQ · Floor 3",
  "HQ · Floor 5",
  "Data Center A",
  "Data Center B",
  "R&D Lab",
  "Server Room 1",
  "Executive Wing",
  "Perimeter Gate",
  "Loading Dock",
  "NOC",
];
const reasonsGranted = [
  "Valid credential",
  "Authorized role",
  "Whitelisted UID",
  "Scheduled access",
  "Biometric match",
];
const reasonsDenied = [
  "Unknown UID",
  "Expired credential",
  "Time-restricted zone",
  "Role not permitted",
  "Card deactivated",
];
const reasonsBlocked = [
  "Repeated failed attempts",
  "Card marked stolen",
  "Threat rule triggered",
  "Manual block",
  "Anomaly detected",
];

const genUid = () =>
  Array.from({ length: 4 }, () =>
    Math.floor(r() * 256)
      .toString(16)
      .padStart(2, "0"),
  )
    .join(":")
    .toUpperCase();
const genName = () => `${pick(firstNames)} ${pick(lastNames)}`;

const now = new Date("2026-07-22T14:32:00Z").getTime();
const ago = (mins: number) => new Date(now - mins * 60_000).toISOString();

export const accessEvents: AccessEvent[] = Array.from({ length: 42 }).map(
  (_, i) => {
    const roll = r();
    const result: AccessResult =
      roll > 0.82 ? "denied" : roll > 0.94 ? "blocked" : "granted";
    return {
      id: `EVT-${(10240 + i).toString()}`,
      timestamp: ago(i * 3 + Math.floor(r() * 4)),
      uid: genUid(),
      user: result === "denied" && r() > 0.5 ? "— Unknown —" : genName(),
      device: `ESP32-${String(1 + Math.floor(r() * 8)).padStart(2, "0")}`,
      result,
      reason:
        result === "granted"
          ? pick(reasonsGranted)
          : result === "denied"
            ? pick(reasonsDenied)
            : pick(reasonsBlocked),
      location: pick(locations),
    };
  },
);

export const threats: Threat[] = [
  {
    id: "THR-9821",
    title: "Repeated failed RFID attempts on Perimeter Gate",
    type: "Multiple Failed Authentication Attempts",
    severity: "high",
    source: "AccessGuard",
    device: "ESP32-04",
    time: ago(6),
    status: "investigating",
  },
  {
    id: "THR-9820",
    title: "Blocked card presented at Server Room 1",
    type: "Unauthorized RFID Scan",
    severity: "critical",
    source: "PolicyEngine",
    device: "ESP32-02",
    time: ago(18),
    status: "open",
  },
  {
    id: "THR-9819",
    title: "Unusual off-hours access — Executive Wing",
    type: "Suspicious Activity",
    severity: "medium",
    source: "BehaviorAnalytics",
    device: "ESP32-07",
    time: ago(41),
    status: "investigating",
  },
  {
    id: "THR-9818",
    title: "Device offline — Data Center B reader",
    type: "Device Offline",
    severity: "high",
    source: "DeviceMonitor",
    device: "ESP32-06",
    time: ago(63),
    status: "open",
  },
  {
    id: "THR-9817",
    title: "Firmware integrity check failed",
    type: "Firmware Outdated",
    severity: "critical",
    source: "IntegrityScanner",
    device: "ESP32-03",
    time: ago(112),
    status: "resolved",
  },
  {
    id: "THR-9816",
    title: "New RFID UID scanned 12 times in 60s",
    type: "Duplicate RFID Detection",
    severity: "medium",
    source: "RateLimiter",
    device: "ESP32-01",
    time: ago(154),
    status: "resolved",
  },
  {
    id: "THR-9815",
    title: "Anomalous latency spike on NOC reader",
    type: "WiFi Connection Lost",
    severity: "low",
    source: "TelemetryAI",
    device: "ESP32-08",
    time: ago(212),
    status: "ignored",
  },
  {
    id: "THR-9814",
    title: "Card cloning pattern suspected",
    type: "Unknown Device",
    severity: "high",
    source: "ForensicsAI",
    device: "ESP32-05",
    time: ago(310),
    status: "investigating",
  },
];

export const devices: Device[] = Array.from({ length: 8 }).map((_, i) => {
  const status: DeviceStatus =
    i === 5 ? "offline" : i === 2 ? "degraded" : "online";
  return {
    id: `DEV-${100 + i}`,
    name: `ESP32-${String(i + 1).padStart(2, "0")}`,
    location: locations[i % locations.length],
    status,
    ip: `10.42.${10 + i}.${20 + i * 3}`,
    firmware: `v2.${4 + (i % 3)}.${i}`,
    lastHeartbeat: status === "offline" ? ago(37) : ago(Math.floor(r() * 2)),
    wifi: status === "offline" ? 0 : 60 + Math.floor(r() * 38),
    uptime:
      status === "offline"
        ? "—"
        : `${1 + Math.floor(r() * 42)}d ${Math.floor(r() * 24)}h`,
    latency: status === "offline" ? 0 : 20 + Math.floor(r() * 80),
    battery: 70 + Math.floor(r() * 30),
  };
});

export const rfidCards: RfidCard[] = Array.from({ length: 24 }).map((_, i) => {
  const roll = r();
  const status: CardStatus =
    roll > 0.9 ? "blocked" : roll > 0.78 ? "inactive" : "active";
  return {
    id: `CARD-${2000 + i}`,
    uid: genUid(),
    assignedTo: status === "inactive" && r() > 0.5 ? null : genName(),
    department: pick(departments),
    status,
    issued: ago(1000 + i * 240),
    lastUsed: ago(i * 30),
  };
});

export const users: AppUser[] = Array.from({ length: 18 }).map((_, i) => {
  const name = genName();
  return {
    id: `USR-${500 + i}`,
    name,
    email: name.toLowerCase().replace(" ", ".") + "@sentinelone.corp",
    role:
      i === 0
        ? "Administrator"
        : (pick([
            "Security Analyst",
            "Operator",
            "Auditor",
            "Employee",
            "Employee",
          ]) as AppUser["role"]),
    department: pick(departments),
    rfid: r() > 0.15 ? genUid() : null,
    lastLogin: ago(i * 47),
    status: r() > 0.9 ? "suspended" : "active",
    avatar: name
      .split(" ")
      .map((n) => n[0])
      .join(""),
  };
});

export const notifications: Notification[] = [
  {
    id: "N-01",
    title: "Critical threat detected",
    detail: "Blocked card presented at Server Room 1",
    time: ago(3),
    severity: "critical",
    read: false,
  },
  {
    id: "N-02",
    title: "Device offline",
    detail: "ESP32-06 hasn't reported in 37 minutes",
    time: ago(37),
    severity: "high",
    read: false,
  },
  {
    id: "N-03",
    title: "New user provisioned",
    detail: "Priya Sharma added to Cybersecurity",
    time: ago(96),
    severity: "info",
    read: false,
  },
  {
    id: "N-04",
    title: "Firmware update available",
    detail: "v2.6.1 ready for 6 devices",
    time: ago(180),
    severity: "info",
    read: true,
  },
  {
    id: "N-05",
    title: "Card blocked",
    detail: "CARD-2019 auto-blocked (rate limit)",
    time: ago(240),
    severity: "medium",
    read: true,
  },
  {
    id: "N-06",
    title: "Weekly report ready",
    detail: "Access report · Week 29",
    time: ago(720),
    severity: "info",
    read: true,
  },
];

// KPI / chart data
export const kpi = {
  users: users.length,
  cards: rfidCards.length,
  todayAttempts: 1284,
  granted: 1097,
  denied: 168,
  threats: threats.filter(
    (t) => t.status !== "resolved" && t.status !== "ignored",
  ).length,
  devicesOnline: devices.filter((d) => d.status === "online").length,
  devicesOffline: devices.filter((d) => d.status !== "online").length,
  avgAuthMs: 214,
  securityScore: 92,
};

export const trendAccess = Array.from({ length: 24 }).map((_, h) => ({
  hour: `${String(h).padStart(2, "0")}:00`,
  granted: 20 + Math.round(60 * Math.sin((h / 24) * Math.PI) + r() * 15),
  denied: 3 + Math.round(12 * Math.sin((h / 24) * Math.PI) + r() * 4),
}));

export const trendWeekly = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
].map((d, i) => ({
  day: d,
  granted: 800 + Math.round(r() * 400) + i * 20,
  denied: 60 + Math.round(r() * 90),
}));

export const departmentAccess = departments.slice(0, 6).map((d) => ({
  department: d,
  access: 100 + Math.round(r() * 500),
}));

export const threatTrend = Array.from({ length: 14 }).map((_, i) => ({
  day: `D-${14 - i}`,
  critical: Math.round(r() * 3),
  high: Math.round(r() * 6),
  medium: Math.round(r() * 10),
  low: Math.round(r() * 14),
}));

export const authPerf = Array.from({ length: 12 }).map((_, i) => ({
  t: `${i * 5}m`,
  ms: 180 + Math.round(r() * 90),
}));

export const severityMix = [
  { name: "Critical", value: 4, color: "#EF4444" },
  { name: "High", value: 11, color: "#F97316" },
  { name: "Medium", value: 22, color: "#FACC15" },
  { name: "Low", value: 38, color: "#06B6D4" },
];
