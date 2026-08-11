import { useMemo } from "react";
import { useUsersStore } from "@/lib/users-store";

export function useUsersService() {
  const users = useUsersStore();

  return useMemo(
    () => ({
      users,
      activeUsers: users.filter((user) => user.status === "active").length,
      suspendedUsers: users.filter((user) => user.status === "suspended")
        .length,
    }),
    [users],
  );
}
