import { useSyncExternalStore } from "react";
import type { Threat } from "./mock-data";
import { threats as initialThreats } from "./mock-data";

let threatsState: Threat[] = [...initialThreats];
const listeners = new Set<() => void>();

export function getThreatsSnapshot() {
  return threatsState;
}

export function subscribeThreats(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setThreats(
  nextThreats: Threat[] | ((prevThreats: Threat[]) => Threat[]),
) {
  threatsState =
    typeof nextThreats === "function" ? nextThreats(threatsState) : nextThreats;
  listeners.forEach((listener) => listener());
}

export function useThreatsStore() {
  return useSyncExternalStore(
    subscribeThreats,
    getThreatsSnapshot,
    getThreatsSnapshot,
  );
}
