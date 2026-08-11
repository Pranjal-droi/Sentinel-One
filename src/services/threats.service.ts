import { useMemo } from "react";
import { useThreatsStore } from "@/lib/threats-store";

export function useThreatsService() {
  const threats = useThreatsStore();

  return useMemo(
    () => ({
      threats,
      criticalThreats: threats.filter(
        (threat) => threat.severity === "critical",
      ).length,
      resolvedThreats: threats.filter((threat) => threat.status === "resolved")
        .length,
      activeThreats: threats.filter(
        (threat) => threat.status !== "resolved" && threat.status !== "ignored",
      ).length,
    }),
    [threats],
  );
}
