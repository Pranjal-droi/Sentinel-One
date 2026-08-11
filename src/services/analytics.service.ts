import { useMemo } from "react";
import {
  accessEvents,
  authPerf,
  departmentAccess,
  threatTrend,
  trendAccess,
  trendWeekly,
} from "@/lib/mock-data";

export function useAnalyticsService() {
  return useMemo(
    () => ({
      trendAccess,
      trendWeekly,
      threatTrend,
      departmentAccess,
      authPerf,
      accessEvents,
    }),
    [],
  );
}
