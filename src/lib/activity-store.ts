import { useSyncExternalStore } from "react";

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  eventType?:
    | "authentication_granted"
    | "authentication_denied"
    | "authentication_unknown"
    | "authentication_repeated_failure"
    | "device_offline"
    | "device_online"
    | "threat_detected"
    | "threat_resolved";
  timestamp?: string;

  // Access-specific fields for unified event model
  uid?: string;
  user?: string;
  device?: string;
  result?: "granted" | "denied" | "blocked";
  reason?: string;
  location?: string;
}

let activityState: ActivityItem[] = [];
const listeners = new Set<() => void>();

export function getActivitySnapshot() {
  return activityState;
}

export function subscribeActivity(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setActivity(
  nextActivity:
    ActivityItem[] | ((prevActivity: ActivityItem[]) => ActivityItem[]),
) {
  activityState =
    typeof nextActivity === "function"
      ? nextActivity(activityState)
      : nextActivity;
  listeners.forEach((listener) => listener());
}

export function addActivity(item: ActivityItem) {
  setActivity((prev) => [item, ...prev]);
}

export function useActivityStore() {
  return useSyncExternalStore(
    subscribeActivity,
    getActivitySnapshot,
    getActivitySnapshot,
  );
}
