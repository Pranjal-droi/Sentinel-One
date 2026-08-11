import { useSyncExternalStore } from "react";
import type { AppUser } from "./mock-data";
import { users as initialUsers } from "./mock-data";

let usersState: AppUser[] = [...initialUsers];
const listeners = new Set<() => void>();

export function getUsersSnapshot() {
  return usersState;
}

export function subscribeUsers(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setUsers(
  nextUsers: AppUser[] | ((prevUsers: AppUser[]) => AppUser[]),
) {
  usersState =
    typeof nextUsers === "function" ? nextUsers(usersState) : nextUsers;
  listeners.forEach((listener) => listener());
}

export function useUsersStore() {
  return useSyncExternalStore(
    subscribeUsers,
    getUsersSnapshot,
    getUsersSnapshot,
  );
}
