import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, Filter, MapPin, Search } from "lucide-react";
import { PageHeader, ResultBadge } from "@/components/app/page-header";
import { useAnalyticsService } from "@/services/analytics.service";

export const Route = createFileRoute("/_app/logs")({
  head: () => ({
    meta: [
      { title: "Access Logs · Sentinel One" },
      {
        name: "description",
        content: "Immutable audit trail of every RFID authentication attempt.",
      },
      { property: "og:title", content: "Access Logs · Sentinel One" },
      {
        property: "og:description",
        content: "Immutable audit trail of every RFID authentication attempt.",
      },
    ],
  }),
  component: Logs,
});

function Logs() {
  const { accessEvents } = useAnalyticsService();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<
    "all" | "granted" | "denied" | "blocked"
  >("all");
  const [page, setPage] = useState(1);
  const perPage = 12;

  const filtered = useMemo(() => {
    return accessEvents.filter((e) => {
      const okF = filter === "all" || e.result === filter;
      const okQ =
        !q ||
        [e.uid, e.user, e.device, e.location, e.reason].some((v) =>
          v.toLowerCase().includes(q.toLowerCase()),
        );
      return okF && okQ;
    });
  }, [q, filter, accessEvents]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Audit"
        title="Access Logs"
        description="Signed, immutable audit trail of every RFID authentication attempt across the mesh."
        actions={
          <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm hover:border-violet-500/30">
            <Download className="h-4 w-4" /> Export
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search UID, user, device, location…"
            className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm outline-none focus:border-violet-500/50"
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
          <Filter className="mx-2 h-4 w-4 text-muted-foreground" />
          {(["all", "granted", "denied", "blocked"] as const).map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs capitalize transition-colors ${filter === f ? "bg-violet-500/20 text-violet-200" : "text-muted-foreground hover:text-foreground"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-left font-medium">Event</th>
                <th className="px-5 py-3 text-left font-medium">Timestamp</th>
                <th className="px-5 py-3 text-left font-medium">UID</th>
                <th className="px-5 py-3 text-left font-medium">User</th>
                <th className="px-5 py-3 text-left font-medium">Device</th>
                <th className="px-5 py-3 text-left font-medium">Location</th>
                <th className="px-5 py-3 text-left font-medium">Reason</th>
                <th className="px-5 py-3 text-left font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr
                  key={e.id}
                  className="border-b border-border/60 last:border-0 hover:bg-muted/30"
                >
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {e.id}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {new Date(e.timestamp).toLocaleString("en-US", {
                      hour12: false,
                    })}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs">{e.uid}</td>
                  <td className="px-5 py-3">{e.user}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {e.device}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {e.location}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {e.reason}
                  </td>
                  <td className="px-5 py-3">
                    <ResultBadge result={e.result} />
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-sm text-muted-foreground"
                  >
                    No events match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
          <div>
            {filtered.length} events · page {page} of {totalPages}
          </div>
          <div className="flex gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-border px-3 py-1 hover:bg-muted disabled:opacity-40"
            >
              Prev
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-border px-3 py-1 hover:bg-muted disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
