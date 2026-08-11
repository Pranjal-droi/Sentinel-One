import { useMemo } from "react";
import { useNotificationsStore } from "@/lib/notifications-store";

export function useNotificationsService() {
  const notifications = useNotificationsStore();

  return useMemo(
    () => ({
      notifications,
      unreadNotifications: notifications.filter(
        (notification) => !notification.read,
      ).length,
    }),
    [notifications],
  );
}
