import { createFileRoute } from "@tanstack/react-router";
import {
  Ban,
  CheckCircle2,
  Pencil,
  Plus,
  ShieldOff,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/app/page-header";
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
import type { RfidCard } from "@/lib/domain";
import { addActivity } from "@/lib/activity-store";
import { addNotification } from "@/lib/notifications-store";
import { setUsers } from "@/lib/users-store";
import { useUsersService } from "@/services/users.service";
import { useCardsService } from "@/services/cards.service";
import { setCards } from "@/lib/cards-store";

export const Route = createFileRoute("/_app/cards")({
  head: () => ({
    meta: [
      { title: "RFID Cards · Sentinel One" },
      {
        name: "description",
        content: "Register, assign, block, and audit RFID credentials.",
      },
      { property: "og:title", content: "RFID Cards · Sentinel One" },
      {
        property: "og:description",
        content: "Register, assign, block, and audit RFID credentials.",
      },
    ],
  }),
  component: Cards,
});

type CardFormValues = {
  uid: string;
  assignedUserId: string;
  department: string;
  status: RfidCard["status"] | "";
  issued: string;
};

const initialForm: CardFormValues = {
  uid: "",
  assignedUserId: "",
  department: "",
  status: "active",
  issued: new Date().toISOString().slice(0, 10),
};

const generateUniqueUid = (existingCards: RfidCard[]) => {
  const makeUid = () =>
    Array.from({ length: 4 }, () =>
      Math.floor(Math.random() * 256)
        .toString(16)
        .padStart(2, "0"),
    )
      .join(":")
      .toUpperCase();

  let uid = makeUid();
  let attempts = 0;

  while (
    existingCards.some(
      (card) => card.uid.toLowerCase() === uid.toLowerCase(),
    ) &&
    attempts < 10
  ) {
    uid = makeUid();
    attempts += 1;
  }

  return uid;
};

function Cards() {
  const { cards } = useCardsService();
  const [open, setOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [form, setForm] = useState<CardFormValues>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof CardFormValues, string>>
  >({});
  const { users } = useUsersService();

  const resetForm = () => {
    setForm({ ...initialForm, issued: new Date().toISOString().slice(0, 10) });
    setErrors({});
    setEditingCardId(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const openNewDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (card: RfidCard) => {
    const matchedUser = users.find((user) => user.name === card.assignedTo);
    setEditingCardId(card.id);
    setForm({
      uid: card.uid,
      assignedUserId: matchedUser?.id ?? "",
      department: card.department,
      status: card.status,
      issued: card.issued.slice(0, 10),
    });
    setErrors({});
    setOpen(true);
  };

  const syncCardAssignment = (
    card: RfidCard,
    assignedUserId: string | undefined,
    nextUid: string,
  ) => {
    const assignedUser = users.find((user) => user.id === assignedUserId);
    const previousAssignedName = card.assignedTo;

    setUsers((prev) =>
      prev.map((user) => {
        const isNewAssignment =
          assignedUser != null && user.id === assignedUser.id;
        const isPreviousAssignment =
          Boolean(previousAssignedName) && user.name === previousAssignedName;

        if (isNewAssignment) {
          return { ...user, rfid: nextUid };
        }

        if (isPreviousAssignment && !isNewAssignment) {
          return { ...user, rfid: null };
        }

        return user;
      }),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUid = form.uid.trim();
    const trimmedDepartment = form.department.trim();
    const assignedUser = users.find((user) => user.id === form.assignedUserId);
    const nextErrors: Partial<Record<keyof CardFormValues, string>> = {};

    if (!trimmedUid) {
      nextErrors.uid = "RFID UID is required.";
    } else if (
      cards.some(
        (card) =>
          card.id !== editingCardId &&
          card.uid.toLowerCase() === trimmedUid.toLowerCase(),
      )
    ) {
      nextErrors.uid = "RFID UID already exists.";
    }

    if (!form.assignedUserId) {
      nextErrors.assignedUserId = "Assigned user is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const issuedValue = form.issued || new Date().toISOString().slice(0, 10);

    if (editingCardId) {
      const previousCard = cards.find((card) => card.id === editingCardId);
      setCards((prev) =>
        prev.map((card) =>
          card.id === editingCardId
            ? {
                ...card,
                uid: trimmedUid,
                assignedTo: assignedUser?.name ?? null,
                department: trimmedDepartment,
                status: (form.status || "active") as RfidCard["status"],
                issued: issuedValue,
              }
            : card,
        ),
      );
      syncCardAssignment(
        previousCard ?? {
          ...cards[0],
          assignedTo: null,
          id: "",
          uid: "",
          department: "",
          status: "active",
          issued: "",
          lastUsed: "",
        },
        form.assignedUserId,
        trimmedUid,
      );
      setOpen(false);
      resetForm();
      addActivity({
        id: `activity-${Date.now()}`,
        title: "RFID updated",
        detail: `${trimmedUid} card details changed`,
        time: new Date().toISOString(),
        severity: "medium",
      });
      toast.success("Card updated successfully.");
      return;
    }

    const newCard: RfidCard = {
      id: `CARD-${Date.now()}`,
      uid: trimmedUid,
      assignedTo: assignedUser?.name ?? null,
      department: trimmedDepartment,
      status: (form.status || "active") as RfidCard["status"],
      issued: issuedValue,
      lastUsed: new Date().toISOString(),
    };

    setCards((prev) => [newCard, ...prev]);
    if (assignedUser) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === assignedUser.id ? { ...user, rfid: trimmedUid } : user,
        ),
      );
    }
    setOpen(false);
    resetForm();
    addActivity({
      id: `activity-${Date.now()}`,
      title: "RFID registered",
      detail: `${trimmedUid} assigned to ${assignedUser?.name ?? "unassigned"}`,
      time: new Date().toISOString(),
      severity: "info",
    });
    addNotification({
      id: `notification-${Date.now()}`,
      title: "RFID assigned",
      detail: `${trimmedUid} was assigned`,
      time: new Date().toISOString(),
      severity: "medium",
      read: false,
    });
    toast.success("Card registered successfully.");
  };

  const handleToggleStatus = (
    card: RfidCard,
    nextStatus: RfidCard["status"],
  ) => {
    setCards((prev) =>
      prev.map((item) =>
        item.id === card.id ? { ...item, status: nextStatus } : item,
      ),
    );
    addActivity({
      id: `activity-${Date.now()}`,
      title: "RFID status changed",
      detail: `${card.uid} is now ${nextStatus}`,
      time: new Date().toISOString(),
      severity: nextStatus === "active" ? "medium" : "high",
    });
    addNotification({
      id: `notification-${Date.now()}`,
      title: "RFID disabled",
      detail: `${card.uid} was disabled`,
      time: new Date().toISOString(),
      severity: "high",
      read: false,
    });
    toast.success(
      nextStatus === "active"
        ? "Card enabled successfully."
        : "Card disabled successfully.",
    );
  };

  const handleReplaceCard = (card: RfidCard) => {
    const nextUid = generateUniqueUid(
      cards.filter((item) => item.id !== card.id),
    );
    setCards((prev) =>
      prev.map((item) =>
        item.id === card.id
          ? { ...item, uid: nextUid, lastUsed: new Date().toISOString() }
          : item,
      ),
    );

    const assignedUser = users.find((user) => user.name === card.assignedTo);
    if (assignedUser) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === assignedUser.id ? { ...user, rfid: nextUid } : user,
        ),
      );
    }

    addActivity({
      id: `activity-${Date.now()}`,
      title: "RFID replaced",
      detail: `${card.uid} was replaced with ${nextUid}`,
      time: new Date().toISOString(),
      severity: "high",
    });
    toast.success("Card replaced successfully.");
  };

  const handleDeleteCard = (card: RfidCard) => {
    const assignedUser = users.find((user) => user.name === card.assignedTo);
    setCards((prev) => prev.filter((item) => item.id !== card.id));

    if (assignedUser) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === assignedUser.id ? { ...user, rfid: null } : user,
        ),
      );
    }

    addActivity({
      id: `activity-${Date.now()}`,
      title: "RFID deleted",
      detail: `${card.uid} was removed`,
      time: new Date().toISOString(),
      severity: "high",
    });
    toast.success("Card deleted successfully.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Credentials"
        title="RFID Card Management"
        description="Lifecycle management for MFRC522-issued smart credentials."
        actions={
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <button
                onClick={openNewDialog}
                className="inline-flex items-center gap-2 rounded-xl gradient-brand px-3 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" /> Register card
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px]">
              <DialogHeader>
                <DialogTitle>
                  {editingCardId ? "Edit RFID Card" : "Register New RFID Card"}
                </DialogTitle>
                <DialogDescription>
                  {editingCardId
                    ? "Update the selected card details below."
                    : "Create a new RFID card entry and assign it to a user."}
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="uid">RFID UID</Label>
                  <Input
                    id="uid"
                    value={form.uid}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, uid: event.target.value }))
                    }
                  />
                  {errors.uid ? (
                    <p className="text-sm text-red-500">{errors.uid}</p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assigned-user">Assigned User</Label>
                  <Select
                    value={form.assignedUserId || undefined}
                    onValueChange={(value) =>
                      setForm((prev) => ({ ...prev, assignedUserId: value }))
                    }
                  >
                    <SelectTrigger id="assigned-user">
                      <SelectValue placeholder="Select a user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.assignedUserId ? (
                    <p className="text-sm text-red-500">
                      {errors.assignedUserId}
                    </p>
                  ) : null}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={form.department}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          department: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={form.status || undefined}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          status: value as RfidCard["status"],
                        }))
                      }
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Disabled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issued">Issue Date</Label>
                  <Input
                    id="issued"
                    type="date"
                    value={form.issued}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        issued: event.target.value,
                      }))
                    }
                  />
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
                    {editingCardId ? "Save changes" : "Save"}
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            l: "Total cards",
            v: cards.length,
            t: "text-violet-300 bg-violet-500/10",
          },
          {
            l: "Active",
            v: cards.filter((c) => c.status === "active").length,
            t: "text-emerald-300 bg-emerald-500/10",
          },
          {
            l: "Disabled",
            v: cards.filter((c) => c.status === "inactive").length,
            t: "text-amber-300 bg-amber-500/10",
          },
          {
            l: "Blocked",
            v: cards.filter((c) => c.status === "blocked").length,
            t: "text-rose-300 bg-rose-500/10",
          },
        ].map((s) => (
          <div
            key={s.l}
            className="rounded-2xl border border-border bg-card p-4"
          >
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              {s.l}
            </div>
            <div className="mt-2 font-display text-3xl font-semibold">
              {s.v}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.id}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-violet-500/30"
          >
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/5 blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="font-mono text-xs text-muted-foreground">
                  {c.id}
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] uppercase tracking-widest ${c.status === "active" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : c.status === "inactive" ? "border-amber-500/20 bg-amber-500/10 text-amber-300" : "border-rose-500/20 bg-rose-500/10 text-rose-300"}`}
                >
                  {c.status === "inactive" ? "Disabled" : c.status}
                </span>
              </div>
              <div className="mt-3 font-mono text-lg tracking-widest">
                {c.uid}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Assigned to
              </div>
              <div className="text-sm">
                {c.assignedTo ?? (
                  <span className="text-muted-foreground">— unassigned —</span>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{c.department}</span>
                <span>
                  Last used {new Date(c.lastUsed).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => openEditDialog(c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-violet-500/30"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => openEditDialog(c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-violet-500/30"
                >
                  <UserPlus className="h-3 w-3" /> Assign
                </button>
                <button
                  onClick={() => handleToggleStatus(c, "active")}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-emerald-500/30"
                >
                  <CheckCircle2 className="h-3 w-3" /> Enable
                </button>
                <button
                  onClick={() => handleToggleStatus(c, "inactive")}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-amber-500/30"
                >
                  <Ban className="h-3 w-3" /> Disable
                </button>
                <button
                  onClick={() => handleReplaceCard(c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-rose-500/30"
                >
                  <ShieldOff className="h-3 w-3" /> Replace
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:border-rose-500/30"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete this RFID card?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action will remove the card from the list and clear
                        its assigned user linkage.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteCard(c)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Toaster />
    </div>
  );
}
