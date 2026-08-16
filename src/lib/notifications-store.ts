import { useSyncExternalStore } from "react";
import { subscribeActivity, getActivitySnapshot } from "./activity-store";
import type { ActivityItem } from "./activity-store";
import type { Severity } from "./mock-data";

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: Severity | "info";
  read: boolean;
}

let activityUnsubscribe: () => void = () => {};
const listeners = new Set<() => void>();
const readState = new Map<string, boolean>(); // notificationId -> read

function isNotificationWorthy(item: ActivityItem): boolean {
  // All event types in ActivityItem are considered significant enough for notifications
  return !!item.eventType;
}

function activityToNotificationBase(
  item: ActivityItem,
): Omit<NotificationItem, "read"> {
  return {
    id: item.id,
    title: item.title,
    detail: item.detail,
    time: item.time,
    severity: item.severity,
  };
}

function computeNotifications(): NotificationItem[] {
  const activity = getActivitySnapshot();
  const notifications: NotificationItem[] = [];
  for (const item of activity) {
    if (isNotificationWorthy(item)) {
      const existingRead = readState.get(item.id);
      const notification: NotificationItem = {
        ...activityToNotificationBase(item),
        read: existingRead ?? false,
      };
      notifications.push(notification);
    }
  }
  return notifications;
}

function handleActivityChange() {
  const snapshot = computeNotifications();
  listeners.forEach((listener) => listener());
}

export function useNotificationsStore() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      // Subscribe to activity store on first listener
      if (listeners.size === 1) {
        activityUnsubscribe = subscribeActivity(handleActivityChange);
        // Also compute initial state (though the first call to getSnapshot will happen anyway)
      }
      return () => {
        listeners.delete(listener);
        // Unsubscribe from activity store if no more listeners
        if (listeners.size === 0) {
          activityUnsubscribe();
        }
      };
    },
    computeNotifications,
    computeNotifications,
  );
}

export function markAsRead(notificationId: string): void {
  readState.set(notificationId, true);
  handleActivityChange(); // This will recompute and notify listeners
}

export function markAllAsRead(): void {
  const activity = getActivitySnapshot();
  for (const item of activity) {
    if (isNotificationWorthy(item)) {
      readState.set(item.id, true);
    }
  }
  handleActivityChange();
}

export function clearNotifications(): void {
  readState.clear();
  handleActivityChange();
}
