import { useSyncExternalStore } from "react";
import type { Device } from "./mock-data";
import { devices as initialDevices } from "./mock-data";

let devicesState: Device[] = [...initialDevices];
const listeners = new Set<() => void>();

export function getDevicesSnapshot() {
  return devicesState;
}

export function subscribeDevices(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setDevices(
  nextDevices: Device[] | ((prevDevices: Device[]) => Device[]),
) {
  devicesState =
    typeof nextDevices === "function" ? nextDevices(devicesState) : nextDevices;
  listeners.forEach((listener) => listener());
}

export function useDevicesStore() {
  return useSyncExternalStore(
    subscribeDevices,
    getDevicesSnapshot,
    getDevicesSnapshot,
  );
}
