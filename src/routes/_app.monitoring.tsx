import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader, ResultBadge } from "@/components/app/page-header";
import { Pause, Play, MapPin, Fingerprint } from "lucide-react";
import { useAnalyticsService } from "@/services/analytics.service";

export const Route = createFileRoute("/_app/monitoring")({
  head: () => ({
    meta: [
      { title: "Live Monitoring · Sentinel One" },
      {
        name: "description",
        content: "Real-time RFID access events streamed from ESP32 readers.",
      },
      { property: "og:title", content: "Live Monitoring · Sentinel One" },
      {
        property: "og:description",
        content: "Real-time RFID access events streamed from ESP32 readers.",
      },
    ],
  }),
  component: Monitoring,
});

function Monitoring() {
  const { accessEvents } = useAnalyticsService();
  const [paused, setPaused] = useState(false);
  const [feed, setFeed] = useState(accessEvents.slice(0, 12));

  useEffect(() => {
    if (paused) return;
    const i = setInterval(() => {
      setFeed((f) => {
        const next =
          accessEvents[Math.floor(Math.random() * accessEvents.length)];
        return [
          {
            ...next,
            id: `${next.id}-${Date.now()}`,
            timestamp: new Date().toISOString(),
          },
          ...f,
        ].slice(0, 14);
      });
    }, 2200);
    return () => clearInterval(i);
  }, [paused, accessEvents]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Live Telemetry"
        title="Live Monitoring"
        description="Real-time authentication events streamed from the ESP32 mesh across every enrolled reader."
        actions={
          <button
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm hover:border-violet-500/30"
          >
            {paused ? (
              <>
                <Play className="h-4 w-4" /> Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" /> Pause stream
              </>
            )}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          {feed.map((e, i) => (
            <div
              key={e.id}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all animate-[float-up_.35s_ease-out]"
              style={{ animationDelay: `${i * 20}ms` }}
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
                <Fingerprint className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{e.user}</span>
                  <span className="rounded-md border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {e.uid}
                  </span>
                  <ResultBadge result={e.result} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span>{e.device}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {e.location}
                  </span>
                  <span>{e.reason}</span>
                </div>
              </div>
              <div className="hidden font-mono text-xs text-muted-foreground md:block">
                {new Date(e.timestamp).toLocaleTimeString("en-US", {
                  hour12: false,
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Stream health
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-[ping-slow_1.8s_ease-out_infinite] rounded-full bg-emerald-400/60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="text-sm">Connected · MQTT/TLS</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Broker</dt>
                <dd className="font-mono">mqtt.sentinel.internal</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Topic</dt>
                <dd className="font-mono">soc/rfid/#</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Rate</dt>
                <dd>~ 22 evt/min</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Latency</dt>
                <dd>214 ms</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Zone activity
            </div>
            <div className="mt-3 space-y-2 text-sm">
              {[
                "Perimeter Gate",
                "Executive Wing",
                "Server Room 1",
                "Data Center A",
                "NOC",
              ].map((z, i) => (
                <div key={z} className="flex items-center gap-3">
                  <span className="w-32 truncate text-muted-foreground">
                    {z}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full gradient-brand"
                      style={{ width: `${20 + i * 15}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs">
                    {20 + i * 15}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
