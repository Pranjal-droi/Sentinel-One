import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SeverityBadge } from "@/components/app/page-header";
import { CheckCheck } from "lucide-react";
import { useNotificationsService } from "@/services/notifications.service";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications · Sentinel One" },
      {
        name: "description",
        content: "Threat, system, and identity notifications from the SOC.",
      },
      { property: "og:title", content: "Notifications · Sentinel One" },
      {
        property: "og:description",
        content: "Threat, system, and identity notifications from the SOC.",
      },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { notifications } = useNotificationsService();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Real-time notifications from every subsystem."
        actions={
          <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm hover:border-violet-500/30">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        }
      />

      <div className="rounded-2xl border border-border bg-card">
        {notifications.map((n, i) => (
          <div
            key={n.id}
            className={`flex items-start gap-4 border-b border-border/60 p-5 last:border-0 ${!n.read ? "bg-violet-500/[0.03]" : ""}`}
          >
            <div className="mt-1">
              <SeverityBadge severity={n.severity} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="font-medium">{n.title}</div>
                {!n.read && (
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                )}
              </div>
              <div className="mt-0.5 text-sm text-muted-foreground">
                {n.detail}
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                {new Date(n.time).toLocaleString("en-US", { hour12: false })}
              </div>
            </div>
            <button className="text-xs text-violet-300 hover:text-violet-200">
              View
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
