import { useMemo } from "react";
import { useDevicesStore } from "@/lib/devices-store";

export function useDevicesService() {
  const devices = useDevicesStore();

  return useMemo(
    () => ({
      devices,
      devicesOnline: devices.filter((device) => device.status === "online")
        .length,
      devicesOffline: devices.filter((device) => device.status !== "online")
        .length,
      totalDevices: devices.length,
    }),
    [devices],
  );
}
