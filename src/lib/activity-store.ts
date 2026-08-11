import { useSyncExternalStore } from "react";

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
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
