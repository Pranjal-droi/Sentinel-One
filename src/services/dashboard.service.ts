import { useMemo } from "react";
import { useActivityStore } from "@/lib/activity-store";
import { useCardsStore } from "@/lib/cards-store";
import { useDevicesStore } from "@/lib/devices-store";
import { useNotificationsStore } from "@/lib/notifications-store";
import {
  accessEvents,
  kpi,
  severityMix,
  trendAccess,
  trendWeekly,
} from "@/lib/mock-data";
import { useThreatsStore } from "@/lib/threats-store";
import { useUsersStore } from "@/lib/users-store";

export function useDashboardService() {
  const users = useUsersStore();
  const devices = useDevicesStore();
  const threats = useThreatsStore();
  const cards = useCardsStore();
  const activity = useActivityStore();
  const notifications = useNotificationsStore();

  return useMemo(() => {
    const activeUsers = users.filter((user) => user.status === "active").length;
    const suspendedUsers = users.filter(
      (user) => user.status === "suspended",
    ).length;
    const devicesOnline = devices.filter(
      (device) => device.status === "online",
    ).length;
    const devicesOffline = devices.filter(
      (device) => device.status !== "online",
    ).length;
    const totalDevices = devices.length;
    const criticalThreats = threats.filter(
      (threat) => threat.severity === "critical",
    ).length;
    const resolvedThreats = threats.filter(
      (threat) => threat.status === "resolved",
    ).length;
    const activeThreats = threats.filter(
      (threat) => threat.status !== "resolved" && threat.status !== "ignored",
    ).length;
    const disabledCards = cards.filter(
      (card) => card.status === "inactive" || card.status === "blocked",
    ).length;
    const unreadNotifications = notifications.filter(
      (notification) => !notification.read,
    ).length;

    const accessTrendData = trendAccess.map((entry) => ({
      ...entry,
      granted: Math.max(0, entry.granted + users.length * 0.4),
      denied: Math.max(
        0,
        entry.denied +
          threats.filter(
            (threat) =>
              threat.status === "open" || threat.status === "investigating",
          ).length *
            0.2,
      ),
    }));

    const weeklyTrendData = trendWeekly.map((entry, index) => ({
      ...entry,
      granted: entry.granted + devicesOnline * 8 + index * 10,
      denied: entry.denied + Math.max(0, devicesOffline * 3 - index),
    }));

    return {
      users,
      devices,
      threats,
      cards,
      activity,
      notifications,
      activeUsers,
      suspendedUsers,
      devicesOnline,
      devicesOffline,
      totalDevices,
      criticalThreats,
      resolvedThreats,
      activeThreats,
      disabledCards,
      unreadNotifications,
      accessTrendData,
      weeklyTrendData,
      severityMix,
      kpi,
      accessEvents,
    };
  }, [users, devices, threats, cards, activity, notifications]);
}
