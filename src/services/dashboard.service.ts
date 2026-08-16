import { useMemo } from "react";
import { useActivityStore } from "@/lib/activity-store";
import { useCardsStore } from "@/lib/cards-store";
import { useDevicesStore } from "@/lib/devices-store";
import { useNotificationsStore } from "@/lib/notifications-store";
import { kpi, severityMix, trendAccess, trendWeekly } from "@/lib/mock-data";
import { aggregateAuthenticationStats } from "@/lib/authentication.aggregation";
import { useThreatsStore } from "@/lib/threats-store";
import { useUsersStore } from "@/lib/users-store";
import type { ActivityItem } from "@/lib/activity-store";
import type { AccessResult } from "@/lib/mock-data";

export function useDashboardService() {
  const users = useUsersStore();
  const devices = useDevicesStore();
  const threats = useThreatsStore();
  const cards = useCardsStore();
  const activity = useActivityStore();
  const notifications = useNotificationsStore();

  // Helper to get activity items from the last 24 hours
  const getRecentActivity = (activityItems: ActivityItem[]) => {
    const now = Date.now();
    const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;
    return activityItems.filter((item) => {
      if (!item.timestamp) return false;
      const itemTime = new Date(item.timestamp).getTime();
      // Avoid counting future-dated events
      return itemTime >= twentyFourHoursAgo && itemTime <= now;
    });
  };

  // Helper to filter authentication-related activity items for live feed
  const getAuthFeedItems = (activityItems: ActivityItem[]) => {
    return activityItems.filter((item) => {
      const eventType = item.eventType;
      return (
        eventType === "authentication_granted" ||
        eventType === "authentication_denied" ||
        eventType === "authentication_unknown" ||
        eventType === "authentication_repeated_failure"
      );
    });
  };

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

    // Calculate dynamic authentication statistics from ALL activity items (for security health)
    const authStats = aggregateAuthenticationStats(activity);

    // Calculate recent authentication statistics from the last 24 hours (for 24h KPIs)
    const recentActivity = getRecentActivity(activity);
    const recentAuthStats = aggregateAuthenticationStats(recentActivity);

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

    // Calculate security health score (0-100) using ALL-TIME auth stats (as established)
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

    // Get authentication feed items (most recent first)
    const authFeedItems = getAuthFeedItems(activity).slice(0, 8);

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
      // Replace mock KPI with dynamic authentication stats (24-hour window)
      kpi: {
        ...kpi,
        granted: recentAuthStats.granted,
        denied: recentAuthStats.denied,
        todayAttempts: recentAuthStats.totalAttempts,
      },
      // Replace mock accessEvents with reactive auth feed items
      accessEvents: authFeedItems,
      // New security health metrics (using all-time auth stats)
      securityHealthScore,
      systemStatus,
      threatLevel,
    };
  }, [users, devices, threats, cards, activity, notifications]);
}
