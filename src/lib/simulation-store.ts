import { useSyncExternalStore } from "react";
import type {
  AccessEvent,
  Device,
  Threat,
  RfidCard,
  AccessResult,
  DeviceStatus,
  ThreatType,
  Severity,
  ThreatStatus,
  CardStatus,
} from "./mock-data";
import type { ActivityItem } from "./activity-store";
import type { NotificationItem } from "./notifications-store";
import { addActivity } from "./activity-store";
import { setDevices } from "./devices-store";
import { setThreats } from "./threats-store";
import { setCards } from "./cards-store";
import { addNotification } from "./notifications-store";
import { users as initialUsers } from "./mock-data";
import { devices as initialDevices } from "./mock-data";
import { threats as initialThreats } from "./mock-data";
import { rfidCards as initialCards } from "./mock-data";

// Deterministic seed-based random generator for reproducible simulations
const simulationSeed: number = 12345;
let simSeed: number = simulationSeed;

const simRandom = (): number => {
  simSeed = (simSeed * 9301 + 49297) % 233280;
  return simSeed / 233280;
};

const simPick = <T>(arr: T[]): T => arr[Math.floor(simRandom() * arr.length)];

// Deterministic timestamp generator - NOW USING ACTUAL EXECUTION TIME
// Removed fixed baseTime, using Date.now() for real timestamps
const generateTimestamp = (offsetMinutes: number = 0): string => {
  // eventCounter ensures unique timestamps even within the same millisecond
  return new Date(Date.now() + offsetMinutes * 60_000).toISOString();
};

// Generate deterministic IDs (unchanged - still based on eventCounter for sequencing)
let eventCounter: number = 0;

const generateId = (prefix: string): string => {
  eventCounter++;
  return `${prefix}-${String(10000 + eventCounter).padStart(5, "0")}`;
};

// Helper to get current state from stores (we'll need to import store getters)
const activityState: ActivityItem[] = [];
const devicesState: Device[] = [...initialDevices];
const threatsState: Threat[] = [...initialThreats];
const cardsState: RfidCard[] = [...initialCards];
const notificationsState: NotificationItem[] = [];

// Initialize current state from stores
const initializeState = () => {
  // Note: In a real implementation, we'd subscribe to stores to get updates
  // For simulation purposes, we'll work with copies and update through setters
};

// Note: We removed the baseTime variable as it's no longer used

export const simulateSuccessfulAccess = () => {
  const timestamp = generateTimestamp(0);
  const uid = "A1:B2:C3:D4:E5";
  const user = "John Doe";
  const device = "ESP32-01";

  const activityItem: ActivityItem = {
    id: generateId("ACC"),
    title: "Successful RFID Access",
    detail: `User ${user} granted access via ${device}`,
    time: new Date().toLocaleTimeString(),
    severity: "info",
    eventType: "authentication_granted",
    timestamp: timestamp,
    // AccessEvent-specific fields
    uid,
    user,
    device,
    result: "granted",
    reason: "Valid credential",
    location: "HQ · Floor 3",
  };

  addActivity(activityItem);

  // Also create a notification
  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Access Granted",
    detail: `User ${user} successfully authenticated`,
    time: timestamp,
    severity: "info",
    read: false,
  };

  addNotification(notification);
};

export const simulateDeniedAccess = () => {
  const timestamp = generateTimestamp(1);
  const uid = "FF:EE:DD:CC:BB:AA";
  const user = "— Unknown —";
  const device = "ESP32-02";

  const activityItem: ActivityItem = {
    id: generateId("DENY"),
    title: "Denied RFID Access",
    detail: `Unknown card attempted access via ${device}`,
    time: new Date().toLocaleTimeString(),
    severity: "medium",
    eventType: "authentication_denied",
    timestamp: timestamp,
    // AccessEvent-specific fields
    uid,
    user,
    device,
    result: "denied",
    reason: "Unknown UID",
    location: "Perimeter Gate",
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Access Denied",
    detail: `Unknown card blocked at ${device}`,
    time: timestamp,
    severity: "medium",
    read: false,
  };

  addNotification(notification);
};

export const simulateUnknownCard = () => {
  const timestamp = generateTimestamp(2);
  const uid = "12:34:56:78:9A:BC";
  const user = "— Unknown —";
  const device = "ESP32-03";

  const activityItem: ActivityItem = {
    id: generateId("UNKN"),
    title: "Unknown RFID Detected",
    detail: `Unregistered card ${uid} detected by ${device}`,
    time: new Date().toLocaleTimeString(),
    severity: "high",
    eventType: "authentication_unknown",
    timestamp: timestamp,
    // AccessEvent-specific fields
    uid,
    user,
    device,
    result: "denied",
    reason: "Unknown UID",
    location: "HQ · Floor 5",
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Unknown Card",
    detail: `Unregistered RFID ${uid} detected`,
    time: timestamp,
    severity: "high",
    read: false,
  };

  addNotification(notification);
};

export const simulateRepeatedFailures = (count: number) => {
  const baseTimestamp = generateTimestamp(0);
  const uid = "AA:BB:CC:DD:EE:FF";
  const user = "— Unknown —";
  const device = "ESP32-04";

  for (let i = 0; i < count; i++) {
    const timestamp = generateTimestamp(i);

    const activityItem: ActivityItem = {
      id: generateId(`FAIL${i}`),
      title: "Repeated Failed Authentication",
      detail: `Failed attempt ${i + 1}/${count} from ${uid} via ${device}`,
      time: new Date().toLocaleTimeString(),
      severity: i < count - 1 ? "medium" : "high", // Last one is higher severity
      eventType: "authentication_repeated_failure",
      timestamp: timestamp,
      // AccessEvent-specific fields
      uid,
      user,
      device,
      result: "denied",
      reason: "Repeated failed attempts",
      location: "Server Room 1",
    };

    addActivity(activityItem);

    // Create notification for the final failure
    if (i === count - 1) {
      const notification: NotificationItem = {
        id: generateId("NOTIF"),
        title: "Repeated Failures Detected",
        detail: `${count} consecutive failed attempts from ${uid}`,
        time: timestamp,
        severity: "high",
        read: false,
      };

      addNotification(notification);
    }
  }
};

export const simulateDeviceOffline = () => {
  const timestamp = generateTimestamp(3);

  // Find an online device to take offline
  const onlineDevice = devicesState.find((d) => d.status === "online");
  if (!onlineDevice) return;

  const updatedDevices = devicesState.map((device) =>
    device.id === onlineDevice.id
      ? {
          ...device,
          status: "offline" as DeviceStatus,
          lastHeartbeat: timestamp,
          wifi: 0,
        }
      : device,
  );

  setDevices(updatedDevices);

  const activityItem: ActivityItem = {
    id: generateId("DEVOFF"),
    title: "Device Went Offline",
    detail: `${onlineDevice.name} at ${onlineDevice.location} lost connection`,
    time: new Date().toLocaleTimeString(),
    severity: "high",
    eventType: "device_offline",
    timestamp: timestamp,
    // Non-authentication event - no access-specific fields
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Device Offline",
    detail: `${onlineDevice.name} heartbeat lost`,
    time: timestamp,
    severity: "high",
    read: false,
  };

  addNotification(notification);
};

export const simulateDeviceRecovery = () => {
  const timestamp = generateTimestamp(4);

  // Find an offline device to bring back online
  const offlineDevice = devicesState.find((d) => d.status === "offline");
  if (!offlineDevice) return;

  const updatedDevices = devicesState.map((device) =>
    device.id === offlineDevice.id
      ? {
          ...device,
          status: "online" as DeviceStatus,
          lastHeartbeat: timestamp,
          wifi: 60 + Math.floor(simRandom() * 38), // Deterministic wifi %
          latency: 20 + Math.floor(simRandom() * 80), // Deterministic latency
        }
      : device,
  );

  setDevices(updatedDevices);

  const activityItem: ActivityItem = {
    id: generateId("DEVON"),
    title: "Device Recovered",
    detail: `${offlineDevice.name} at ${offlineDevice.location} restored connection`,
    time: new Date().toLocaleTimeString(),
    severity: "info",
    eventType: "device_online",
    timestamp: timestamp,
    // Non-authentication event - no access-specific fields
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Device Online",
    detail: `${offlineDevice.name} connection restored`,
    time: timestamp,
    severity: "info",
    read: false,
  };

  addNotification(notification);
};

export const simulateThreatDetected = () => {
  const timestamp = generateTimestamp(5);

  const threat: Threat = {
    id: generateId("THR"),
    title: "Suspicious Activity Detected",
    type: "Suspicious Activity" as ThreatType,
    severity: "medium" as Severity,
    source: "BehaviorAnalytics",
    device: "ESP32-05",
    time: timestamp,
    status: "open" as ThreatStatus,
  };

  const updatedThreats = [...threatsState, threat];
  setThreats(updatedThreats);

  const activityItem: ActivityItem = {
    id: generateId("THRACT"),
    title: "Security Threat Detected",
    detail: `Suspicious activity detected on ${threat.device}`,
    time: new Date().toLocaleTimeString(),
    severity: "high",
    eventType: "threat_detected",
    timestamp: timestamp,
    // Non-authentication event - no access-specific fields
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Threat Detected",
    detail: threat.title,
    time: timestamp,
    severity: "high",
    read: false,
  };

  addNotification(notification);
};

export const simulateThreatResolved = () => {
  const timestamp = generateTimestamp(6);

  // Find an open/investigating threat to resolve
  const openThreat = threatsState.find(
    (t) => t.status === "open" || t.status === "investigating",
  );
  if (!openThreat) return;

  const updatedThreats = threatsState.map((threat) =>
    threat.id === openThreat.id
      ? {
          ...threat,
          status: "resolved" as ThreatStatus,
          time: timestamp,
        }
      : threat,
  );

  setThreats(updatedThreats);

  const activityItem: ActivityItem = {
    id: generateId("THRRES"),
    title: "Security Threat Resolved",
    detail: `Threat "${openThreat.title}" has been resolved`,
    time: new Date().toLocaleTimeString(),
    severity: "info",
    eventType: "threat_resolved",
    timestamp: timestamp,
    // Non-authentication event - no access-specific fields
  };

  addActivity(activityItem);

  const notification: NotificationItem = {
    id: generateId("NOTIF"),
    title: "Threat Resolved",
    detail: `Threat "${openThreat.title}" marked as resolved`,
    time: timestamp,
    severity: "info",
    read: false,
  };

  addNotification(notification);
};

// Export all simulation functions for easy access
export const simulationActions = {
  simulateSuccessfulAccess,
  simulateDeniedAccess,
  simulateUnknownCard,
  simulateRepeatedFailures,
  simulateDeviceOffline,
  simulateDeviceRecovery,
  simulateThreatDetected,
  simulateThreatResolved,
};
