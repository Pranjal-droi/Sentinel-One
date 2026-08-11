import type { ActivityItem } from "@/lib/activity-store";
import type { NotificationItem } from "@/lib/notifications-store";
import {
  simulateSuccessfulAccess,
  simulateDeniedAccess,
  simulateUnknownCard,
  simulateRepeatedFailures,
  simulateDeviceOffline,
  simulateDeviceRecovery,
  simulateThreatDetected,
  simulateThreatResolved,
} from "@/lib/simulation-store";

export type SimulationType =
  "valid" | "unknown" | "inactive" | "failed" | "flood" | "offline" | "tamper";

export interface SimulationResult {
  id: string;
  title: string;
  severity: "Safe" | "Low" | "Medium" | "High" | "Critical";
  riskScore: number;
  status: "Completed";
  message: string;
  timestamp: string;
}

export function runSimulation(type: SimulationType): SimulationResult {
  const time = new Date().toLocaleTimeString();
  const timestamp = new Date().toISOString();

  // Call the appropriate simulation function
  switch (type) {
    case "valid":
      simulateSuccessfulAccess();
      return {
        id: `SIM-${Date.now()}`,
        title: "Valid Authentication",
        severity: "Safe",
        riskScore: 5, // Low risk for successful access
        status: "Completed",
        message: "RFID authenticated successfully.",
        timestamp,
      };

    case "unknown":
      simulateDeniedAccess(); // Treat inactive as denied access
      return {
        id: `SIM-${Date.now()}`,
        title: "Inactive RFID",
        severity: "Medium",
        riskScore: 55, // Medium-high risk for inactive card
        status: "Completed",
        message: "Inactive RFID attempted authorization.",
        timestamp,
      };

    case "inactive":
      simulateUnknownCard();
      return {
        id: `SIM-${Date.now()}`,
        title: "Unknown RFID",
        severity: "Medium",
        riskScore: 45, // Medium risk for unknown card
        status: "Completed",
        message: "Unknown RFID detected.",
        timestamp,
      };

    case "failed":
      simulateRepeatedFailures(5); // Exactly 5 failures as specified
      return {
        id: `SIM-${Date.now()}`,
        title: "Repeated Failed Authentication",
        severity: "High",
        riskScore: 75, // High risk for repeated failures
        status: "Completed",
        message: "Multiple failed scans detected.",
        timestamp,
      };

    case "flood":
      // Simulate many rapid failures - use a higher count for flood
      simulateRepeatedFailures(10);
      return {
        id: `SIM-${Date.now()}`,
        title: "Rapid Scan Flood",
        severity: "Critical",
        riskScore: 95, // Critical risk for flood attack
        status: "Completed",
        message: "Possible brute-force attack detected.",
        timestamp,
      };

    case "offline":
      simulateDeviceOffline();
      return {
        id: `SIM-${Date.now()}`,
        title: "ESP32 Offline",
        severity: "Medium",
        riskScore: 50, // Medium risk for device offline
        status: "Completed",
        message: "Device heartbeat lost.",
        timestamp,
      };

    case "tamper":
      simulateThreatDetected(); // Treat tampering as threat detection
      return {
        id: `SIM-${Date.now()}`,
        title: "Device Tampering",
        severity: "Critical",
        riskScore: 90, // Critical risk for tampering
        status: "Completed",
        message: "Possible physical tampering detected.",
        timestamp,
      };
  }
}
