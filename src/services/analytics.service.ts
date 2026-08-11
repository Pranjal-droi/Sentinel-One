import { useMemo } from "react";
import { useActivityStore } from "@/lib/activity-store";
import type { ActivityItem } from "@/lib/activity-store";
import {
  authPerf,
  departmentAccess,
  threatTrend,
  trendAccess,
  trendWeekly,
} from "@/lib/mock-data";

export function useAnalyticsService() {
  const activity = useActivityStore();

  return useMemo(() => {
    // Filter activity items to only authentication-related events
    const authActivity = activity.filter(
      (item) => item.eventType?.startsWith("authentication_") ?? false,
    );

    // Convert ActivityItem to AccessEvent format
    const accessEvents = authActivity.map((item) => ({
      id: item.id,
      timestamp: item.timestamp || new Date().toISOString(), // Fallback if timestamp missing
      uid: item.uid || "",
      user: item.user || "",
      device: item.device || "",
      result: item.result || "granted", // Default fallback
      reason: item.reason || "",
      location: item.location || "",
    }));

    return {
      trendAccess,
      trendWeekly,
      threatTrend,
      departmentAccess,
      authPerf,
      accessEvents,
    };
  }, [activity]);
}
