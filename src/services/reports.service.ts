import { useMemo } from "react";

export interface ReportItem {
  title: string;
  desc: string;
  cadence: string;
  rows: number;
}

const reports: ReportItem[] = [
  {
    title: "Daily Access Report",
    desc: "All authentication events for the last 24 hours.",
    cadence: "Daily",
    rows: 1284,
  },
  {
    title: "Weekly Threat Report",
    desc: "Correlated threats, mitigations, MTTR analysis.",
    cadence: "Weekly",
    rows: 46,
  },
  {
    title: "Monthly Compliance Report",
    desc: "SOC 2 / ISO 27001 evidence packet.",
    cadence: "Monthly",
    rows: 3812,
  },
  {
    title: "Access Report · By User",
    desc: "User-scoped access history for audit.",
    cadence: "On demand",
    rows: 246,
  },
  {
    title: "Device Uptime Report",
    desc: "Fleet-wide uptime, heartbeat, firmware.",
    cadence: "Weekly",
    rows: 8,
  },
  {
    title: "Blocked Cards Report",
    desc: "All blocked / auto-blocked credentials.",
    cadence: "Weekly",
    rows: 12,
  },
];

export function useReportsService() {
  return useMemo(() => ({ reports }), []);
}
