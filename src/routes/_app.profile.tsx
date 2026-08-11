import { createFileRoute } from "@tanstack/react-router";
import {
  Mail,
  Shield,
  Building2,
  Activity,
  KeyRound,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "Profile · Sentinel One" },
      {
        name: "description",
        content: "Administrator profile, activity, and credentials.",
      },
      { property: "og:title", content: "Profile · Sentinel One" },
      {
        property: "og:description",
        content: "Administrator profile, activity, and credentials.",
      },
    ],
  }),
  component: Profile,
});

function Profile() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handlePasswordUpdate = () => {
    if (!currentPassword.trim() || !newPassword.trim()) {
      toast.error("Please fill both password fields.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    toast.success("Password updated successfully!");

    setCurrentPassword("");
    setNewPassword("");

    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Your administrator profile and recent activity."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="gradient-brand grid h-24 w-24 place-items-center rounded-3xl font-display text-3xl font-semibold text-white shadow-lg shadow-violet-500/30">
              AR
            </div>

            <div className="mt-4 font-display text-xl font-semibold">
              Alex Reyes
            </div>

            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              SOC Administrator
            </div>

            <div className="mt-4 grid w-full gap-2 text-xs">
              <Row icon={Mail} label="alex.reyes@sentinelone.corp" />
              <Row icon={Building2} label="Cybersecurity · HQ" />
              <Row icon={Shield} label="Roles: Admin, Auditor" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
          <div className="font-display font-semibold">Security</div>

          <p className="text-xs text-muted-foreground">
            Rotate credentials and MFA devices.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/40 p-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-violet-300" />
                <div className="text-sm font-medium">Change Password</div>
              </div>

              <div className="mt-3 space-y-2">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />

                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />

                <button
                  type="button"
                  onClick={handlePasswordUpdate}
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-violet-600 via-purple-500 to-violet-500 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  Update Password
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/40 p-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-300" />
                <div className="text-sm font-medium">MFA · Enabled</div>
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Authenticator app · added Mar 4, 2026
              </p>

              <button
                type="button"
                onClick={() => toast.success("MFA reconfigured")}
                className="mt-3 h-11 w-full rounded-xl border border-border bg-background text-sm font-medium transition hover:border-violet-500 hover:bg-violet-500/10"
              >
                Reconfigure MFA
              </button>

              <button
                type="button"
                onClick={() => toast.success("Hardware security key added")}
                className="mt-3 h-11 w-full rounded-xl border border-border bg-background text-sm font-medium transition hover:border-violet-500 hover:bg-violet-500/10"
              >
                Add Hardware Key
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="font-display font-semibold">Recent activity</div>

            <div className="mt-3 space-y-2">
              {[
                {
                  t: "Signed in from HQ · macOS · Chrome",
                  a: "2 min ago",
                },
                {
                  t: "Mitigated threat THR-9817",
                  a: "1 h ago",
                },
                {
                  t: "Blocked CARD-2019",
                  a: "3 h ago",
                },
                {
                  t: "Provisioned user Priya Sharma",
                  a: "Yesterday",
                },
              ].map((r) => (
                <div
                  key={r.t}
                  className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm"
                >
                  <span className="inline-flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-violet-300" />
                    {r.t}
                  </span>

                  <span className="text-xs text-muted-foreground">{r.a}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2 text-left">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span>{label}</span>
    </div>
  );
}
