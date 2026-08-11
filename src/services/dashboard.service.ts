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
import { aggregateAuthenticationStats } from "@/lib/authentication.aggregation";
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

    // Calculate dynamic authentication statistics from activity items
    const authStats = aggregateAuthenticationStats(activity);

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

    // Calculate security health score (0-100)
    const deviceAvailabilityRatio = devicesOffline / totalDevices;
    const deviceAvailabilityPenalty = deviceAvailabilityRatio * 25; // Max 25pts

    const activeThreatPenalty = Math.min(activeThreats * 4, 20); // Max 20pts
    const criticalThreatPenalty = Math.min(criticalThreats * 8, 20); // Max 20pts

    const authFailureRatio =
      authStats.totalAttempts > 0
        ? (authStats.denied + authStats.unknown + authStats.repeatedFailures) /
          authStats.totalAttempts
        : 0;
    const authFailurePenalty = authFailureRatio * 20; // Max 20pts

    const totalCards = kpi.cards || 1; // Avoid division by zero
    const disabledCardRatio = disabledCards / totalCards;
    const disabledCardPenalty = disabledCardRatio * 15; // Max 15pts

    let securityHealthScore =
      100 -
      deviceAvailabilityPenalty -
      activeThreatPenalty -
      criticalThreatPenalty -
      authFailurePenalty -
      disabledCardPenalty;

    // Clamp between 0 and 100
    securityHealthScore = Math.max(
      0,
      Math.min(100, Math.round(securityHealthScore)),
    );

    // Determine system status based on score
    let systemStatus = "SECURE";
    if (securityHealthScore >= 90) {
      systemStatus = "SECURE";
    } else if (securityHealthScore >= 75) {
      systemStatus = "GUARDED";
    } else if (securityHealthScore >= 50) {
      systemStatus = "DEGRADED";
    } else {
      systemStatus = "CRITICAL";
    }

    // Determine threat level based on existing threat state
    let threatLevel = "LOW";
    if (
      (activeThreats >= 1 && activeThreats <= 3 && criticalThreats === 0) ||
      (activeThreats === 0 && criticalThreats >= 1 && criticalThreats <= 1)
    ) {
      threatLevel = "MEDIUM";
    } else if (
      (activeThreats >= 4 && activeThreats <= 6) ||
      (criticalThreats >= 2 && criticalThreats <= 2) ||
      (activeThreats >= 1 &&
        activeThreats <= 3 &&
        criticalThreats >= 1 &&
        criticalThreats <= 1)
    ) {
      threatLevel = "HIGH";
    } else {
      threatLevel = "CRITICAL";
    }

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
      // Replace mock KPI with dynamic authentication stats
      kpi: {
        ...kpi,
        granted: authStats.granted,
        denied: authStats.denied,
      },
      accessEvents,
      // New security health metrics
      securityHealthScore,
      systemStatus,
      threatLevel,
    };
  }, [users, devices, threats, cards, activity, notifications]);
}
