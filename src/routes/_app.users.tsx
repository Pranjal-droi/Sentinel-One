import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, MoreHorizontal, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { AppUser } from "@/lib/domain";
import { PageHeader } from "@/components/app/page-header";
import { setUsers } from "@/lib/users-store";
import { useUsersService } from "@/services/users.service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { addActivity } from "@/lib/activity-store";
import { addNotification } from "@/lib/notifications-store";

type UserFormValues = {
  name: string;
  email: string;
  department: string;
  role: AppUser["role"] | "";
  rfid: string;
  status: AppUser["status"] | "";
};

const initialForm: UserFormValues = {
  name: "",
  email: "",
  department: "",
  role: "",
  rfid: "",
  status: "",
};

const departmentOptions = [
  "Cybersecurity",
  "Engineering",
  "R&D",
  "Executive",
  "Operations",
  "Data Center",
  "Facilities",
  "Compliance",
  "HR",
  "Finance",
];
const roleOptions: AppUser["role"][] = [
  "Administrator",
  "Security Analyst",
  "Operator",
  "Auditor",
  "Employee",
];
const statusOptions: AppUser["status"][] = ["active", "suspended"];

export const Route = createFileRoute("/_app/users")({
  head: () => ({
    meta: [
      { title: "Users · Sentinel One" },
      {
        name: "description",
        content:
          "Manage administrators, analysts, and personnel with RFID credentials.",
      },
      { property: "og:title", content: "Users · Sentinel One" },
      {
        property: "og:description",
        content:
          "Manage administrators, analysts, and personnel with RFID credentials.",
      },
    ],
  }),
  component: UsersPage,
});

function UsersPage() {
  const [q, setQ] = useState("");
  const { users: userList } = useUsersService();
  const [open, setOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormValues>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof UserFormValues, string>>
  >({});

  const resetForm = () => {
    setForm({ ...initialForm });
    setErrors({});
    setEditingUserId(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const openAddDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (user: AppUser) => {
    setEditingUserId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
      rfid: user.rfid ?? "",
      status: user.status,
    });
    setErrors({});
    setOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedDepartment = form.department.trim();
    const trimmedRfid = form.rfid.trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    const isEditing = editingUserId !== null;

    const nextErrors: Partial<Record<keyof UserFormValues, string>> = {};

    if (!trimmedName) {
      nextErrors.name = "Full name is required.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    } else if (
      userList.some(
        (u) =>
          u.id !== editingUserId && u.email.toLowerCase() === normalizedEmail,
      )
    ) {
      nextErrors.email = "Email already exists.";
    }

    if (!trimmedDepartment) {
      nextErrors.department = "Department is required.";
    }

    if (!form.role) {
      nextErrors.role = "Role is required.";
    }

    if (!trimmedRfid) {
      nextErrors.rfid = "RFID UID is required.";
    } else if (
      userList.some(
        (u) =>
          u.id !== editingUserId &&
          Boolean(u.rfid) &&
          u.rfid?.toLowerCase() === trimmedRfid.toLowerCase(),
      )
    ) {
      nextErrors.rfid = "RFID UID already exists.";
    }

    if (!form.status) {
      nextErrors.status = "Status is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const avatar =
      trimmedName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "U";

    if (isEditing) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === editingUserId
            ? {
                ...user,
                name: trimmedName,
                email: trimmedEmail,
                role: form.role as AppUser["role"],
                department: trimmedDepartment,
                rfid: trimmedRfid,
                status: form.status as AppUser["status"],
                avatar,
              }
            : user,
        ),
      );
      setOpen(false);
      resetForm();
      addActivity({
        id: `activity-${Date.now()}`,
        title: "User updated",
        detail: `${trimmedName} profile changed`,
        time: new Date().toISOString(),
        severity: "medium",
      });
      addNotification({
        id: `notification-${Date.now()}`,
        title: "User updated",
        detail: `${trimmedName} profile was updated`,
        time: new Date().toISOString(),
        severity: "medium",
        read: false,
      });
      toast.success("User updated successfully.");
      return;
    }

    const newUser: AppUser = {
      id: `USR-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: form.role as AppUser["role"],
      department: trimmedDepartment,
      rfid: trimmedRfid,
      lastLogin: new Date().toISOString(),
      status: form.status as AppUser["status"],
      avatar,
    };

    setUsers((prev) => [newUser, ...prev]);
    setOpen(false);
    resetForm();
    addActivity({
      id: `activity-${Date.now()}`,
      title: "User added",
      detail: `${trimmedName} joined the access network`,
      time: new Date().toISOString(),
      severity: "info",
    });
    addNotification({
      id: `notification-${Date.now()}`,
      title: "New user added",
      detail: `${trimmedName} was added to the system`,
      time: new Date().toISOString(),
      severity: "medium",
      read: false,
    });
    toast.success("User created successfully.", {
      description: `${trimmedName} was added to the list.`,
    });
  };

  const handleDeleteUser = (userId: string) => {
    const target = userList.find((user) => user.id === userId);
    setUsers((prev) => prev.filter((user) => user.id !== userId));
    if (target) {
      addActivity({
        id: `activity-${Date.now()}`,
        title: "User deleted",
        detail: `${target.name} was removed`,
        time: new Date().toISOString(),
        severity: "high",
      });
      addNotification({
        id: `notification-${Date.now()}`,
        title: "User removed",
        detail: `${target.name} was removed from the roster`,
        time: new Date().toISOString(),
        severity: "high",
        read: false,
      });
    }
    toast.success("User deleted successfully.");
  };

  const handleToggleStatus = (userId: string) => {
    const target = userList.find((user) => user.id === userId);
    if (!target) {
      return;
    }

    const nextStatus: AppUser["status"] =
      target.status === "active" ? "suspended" : "active";
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, status: nextStatus } : user,
      ),
    );
    addActivity({
      id: `activity-${Date.now()}`,
      title: "User status changed",
      detail: `${target.name} is now ${nextStatus}`,
      time: new Date().toISOString(),
      severity: "medium",
    });
    toast.success(
      nextStatus === "active"
        ? "User activated successfully."
        : "User suspended successfully.",
    );
  };

  const filtered = userList.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Identity"
        title="User Management"
        description="Provision, audit, and revoke access for every enrolled principal."
        actions={
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <button
                onClick={openAddDialog}
                className="inline-flex items-center gap-2 rounded-xl gradient-brand px-3 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" /> New user
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px]">
              <DialogHeader>
                <DialogTitle>
                  {editingUserId ? "Edit User" : "Add User"}
                </DialogTitle>
                <DialogDescription>
                  {editingUserId
                    ? "Update the selected user details below."
                    : "Provide the user details below to create a new entry."}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          name: event.target.value,
                        }))
                      }
                    />
                    {errors.name ? (
                      <p className="text-sm text-red-500">{errors.name}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          email: event.target.value,
                        }))
                      }
                    />
                    {errors.email ? (
                      <p className="text-sm text-red-500">{errors.email}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={form.department || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({ ...prev, department: value }))
                      }
                    >
                      <SelectTrigger id="department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departmentOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.department ? (
                      <p className="text-sm text-red-500">
                        {errors.department}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={form.role || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          role: value as AppUser["role"],
                        }))
                      }
                    >
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.role ? (
                      <p className="text-sm text-red-500">{errors.role}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rfid">RFID UID</Label>
                    <Input
                      id="rfid"
                      value={form.rfid}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          rfid: event.target.value,
                        }))
                      }
                    />
                    {errors.rfid ? (
                      <p className="text-sm text-red-500">{errors.rfid}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={form.status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          status: value as AppUser["status"],
                        }))
                      }
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.status ? (
                      <p className="text-sm text-red-500">{errors.status}</p>
                    ) : null}
                  </div>
                </div>
                <DialogFooter>
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    className="rounded-md border border-border px-3 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                  >
                    {editingUserId ? "Save changes" : "Save"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users…"
          className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm outline-none focus:border-violet-500/50"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-left font-medium">User</th>
                <th className="px-5 py-3 text-left font-medium">Role</th>
                <th className="px-5 py-3 text-left font-medium">Department</th>
                <th className="px-5 py-3 text-left font-medium">RFID</th>
                <th className="px-5 py-3 text-left font-medium">Last login</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-border/60 last:border-0 hover:bg-muted/30"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-lg gradient-brand text-xs font-semibold text-white">
                        {u.avatar}
                      </div>
                      <div>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded-md border border-border bg-background/60 px-2 py-0.5 text-[11px]">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {u.department}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs">
                    {u.rfid ?? (
                      <span className="text-muted-foreground">
                        — unassigned —
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {new Date(u.lastLogin).toLocaleString("en-US", {
                      hour12: false,
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(u.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] capitalize ${u.status === "active" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-300"}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {u.status}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditDialog(u)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            type="button"
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Are you sure you want to delete this user?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteUser(u.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
