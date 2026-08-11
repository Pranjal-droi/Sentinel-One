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

function random(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function runSimulation(type: SimulationType): SimulationResult {
  const time = new Date().toLocaleTimeString();

  const id = Date.now().toString() + Math.random().toString(36).slice(2);

  switch (type) {
    case "valid":
      return {
        id,
        title: "Valid Authentication",
        severity: "Safe",
        riskScore: random(0, 10),
        status: "Completed",
        message: "RFID authenticated successfully.",
        timestamp: time,
      };

    case "unknown":
      return {
        id,
        title: "Unknown RFID",
        severity: "Medium",
        riskScore: random(35, 55),
        status: "Completed",
        message: "Unknown RFID detected.",
        timestamp: time,
      };

    case "inactive":
      return {
        id,
        title: "Inactive RFID",
        severity: "Medium",
        riskScore: random(45, 65),
        status: "Completed",
        message: "Inactive RFID attempted authentication.",
        timestamp: time,
      };

    case "failed":
      return {
        id,
        title: "Repeated Failed Authentication",
        severity: "High",
        riskScore: random(70, 85),
        status: "Completed",
        message: "Multiple failed scans detected.",
        timestamp: time,
      };

    case "flood":
      return {
        id,
        title: "Rapid Scan Flood",
        severity: "Critical",
        riskScore: random(90, 100),
        status: "Completed",
        message: "Possible brute-force attack detected.",
        timestamp: time,
      };

    case "offline":
      return {
        id,
        title: "ESP32 Offline",
        severity: "Medium",
        riskScore: random(40, 60),
        status: "Completed",
        message: "Device heartbeat lost.",
        timestamp: time,
      };

    case "tamper":
      return {
        id,
        title: "Device Tampering",
        severity: "Critical",
        riskScore: random(85, 100),
        status: "Completed",
        message: "Possible physical tampering detected.",
        timestamp: time,
      };
  }
}
