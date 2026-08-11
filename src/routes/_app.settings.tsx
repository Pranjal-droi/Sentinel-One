import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Sentinel One" },
      {
        name: "description",
        content: "Configure security, alerts, and system preferences.",
      },
      { property: "og:title", content: "Settings · Sentinel One" },
      {
        property: "og:description",
        content: "Configure security, alerts, and system preferences.",
      },
    ],
  }),
  component: SettingsPage,
});

const tabs = [
  "Security",
  "Alerts",
  "System",
  "Notifications",
  "Preferences",
] as const;

function SettingsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Security");
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Tune the SOC to match your organization's policies."
      />

      <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-sm ${tab === t ? "bg-violet-500/20 text-violet-200" : "text-muted-foreground hover:text-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {sections[tab].map((s) => (
          <div
            key={s.title}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="font-display font-semibold">{s.title}</div>
            <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
            <div className="mt-4 space-y-3">
              {s.rows.map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between rounded-xl border border-border/60 bg-background/40 p-3"
                >
                  <div>
                    <div className="text-sm">{r.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {r.hint}
                    </div>
                  </div>
                  <Toggle defaultOn={r.on} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);

  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
        on
          ? "bg-gradient-to-r from-violet-600 to-purple-500 shadow-lg shadow-violet-500/30"
          : "bg-muted border border-border"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
          on ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

type Section = {
  title: string;
  desc: string;
  rows: { label: string; hint: string; on?: boolean }[];
};

const sections: Record<(typeof tabs)[number], Section[]> = {
  Security: [
    {
      title: "Authentication",
      desc: "How administrators sign in to the SOC.",
      rows: [
        {
          label: "Enforce MFA",
          hint: "Require TOTP for every sign in.",
          on: true,
        },
        {
          label: "Device binding",
          hint: "Bind sessions to hardware fingerprint.",
          on: true,
        },
        {
          label: "Passwordless (WebAuthn)",
          hint: "Allow passkeys for administrators.",
          on: false,
        },
      ],
    },
    {
      title: "Policy",
      desc: "Global authorization policy.",
      rows: [
        {
          label: "Zero-trust mode",
          hint: "Deny by default across all zones.",
          on: true,
        },
        {
          label: "Auto-block on 5 failures",
          hint: "Rate-limit RFID attempts.",
          on: true,
        },
      ],
    },
  ],
  Alerts: [
    {
      title: "Threat routing",
      desc: "Where alerts are delivered.",
      rows: [
        {
          label: "Slack #soc-alerts",
          hint: "Critical and high severity.",
          on: true,
        },
        { label: "PagerDuty on-call", hint: "Critical only.", on: true },
        { label: "Email digests", hint: "Daily summary at 08:00.", on: false },
      ],
    },
  ],
  System: [
    {
      title: "Telemetry",
      desc: "Data pipelines and retention.",
      rows: [
        {
          label: "Full audit log retention · 400 days",
          hint: "Immutable, WORM-backed.",
          on: true,
        },
        {
          label: "Send metrics to Prometheus",
          hint: "Scrape endpoint on :9090.",
          on: true,
        },
      ],
    },
  ],
  Notifications: [
    {
      title: "Personal notifications",
      desc: "Applies only to your account.",
      rows: [
        {
          label: "Desktop notifications",
          hint: "Show critical alerts as OS notifications.",
          on: true,
        },
        {
          label: "Sound on critical",
          hint: "Audible ping on P1 threats.",
          on: false,
        },
      ],
    },
  ],
  Preferences: [
    {
      title: "Interface",
      desc: "Personal UI preferences.",
      rows: [
        {
          label: "Compact tables",
          hint: "Reduce row height in data grids.",
          on: false,
        },
        {
          label: "24-hour time",
          hint: "Use HH:mm across the console.",
          on: true,
        },
      ],
    },
  ],
};
