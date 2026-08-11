import { ActivityItem } from "./activity-store";

export interface AuthenticationStats {
  totalAttempts: number;
  granted: number;
  denied: number;
  unknown: number;
  repeatedFailures: number;
  successRate: number; // percentage
  failureRate: number; // percentage
}

/**
 * Pure function to aggregate authentication statistics from activity items.
 * Does not use React hooks or have side effects.
 */
export function aggregateAuthenticationStats(
  activityItems: ActivityItem[],
): AuthenticationStats {
  // Initialize counters
  let granted = 0;
  let denied = 0;
  let unknown = 0;
  let repeatedFailures = 0;

  // Process each activity item
  for (const item of activityItems) {
    // Only count items with defined eventType (skip legacy items or handle appropriately)
    switch (item.eventType) {
      case "authentication_granted":
        granted++;
        break;
      case "authentication_denied":
        denied++;
        break;
      case "authentication_unknown":
        unknown++;
        break;
      case "authentication_repeated_failure":
        repeatedFailures++;
        break;
      // Other event types don't affect authentication stats
    }
  }

  const totalAttempts = granted + denied + unknown + repeatedFailures;
  const successRate = totalAttempts > 0 ? (granted / totalAttempts) * 100 : 0;
  const failureRate =
    totalAttempts > 0
      ? ((denied + unknown + repeatedFailures) / totalAttempts) * 100
      : 0;

  return {
    totalAttempts,
    granted,
    denied,
    unknown,
    repeatedFailures,
    successRate,
    failureRate,
  };
}
