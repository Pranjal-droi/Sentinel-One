import { useSyncExternalStore } from "react";
import type { Severity } from "./mock-data";

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: Severity | "info";
  read: boolean;
}

let notificationsState: NotificationItem[] = [];
const listeners = new Set<() => void>();

export function getNotificationsSnapshot() {
  return notificationsState;
}

export function subscribeNotifications(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setNotifications(
  nextNotifications:
    | NotificationItem[]
    | ((prevNotifications: NotificationItem[]) => NotificationItem[]),
) {
  notificationsState =
    typeof nextNotifications === "function"
      ? nextNotifications(notificationsState)
      : nextNotifications;
  listeners.forEach((listener) => listener());
}

export function addNotification(item: NotificationItem) {
  setNotifications((prev) => [item, ...prev]);
}

export function useNotificationsStore() {
  return useSyncExternalStore(
    subscribeNotifications,
    getNotificationsSnapshot,
    getNotificationsSnapshot,
  );
}
