import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { BookOpen, LifeBuoy, MessageSquare, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/_app/help")({
  head: () => ({
    meta: [
      { title: "Help · Sentinel One" },
      {
        name: "description",
        content: "Documentation, FAQ, and support for the Sentinel One SOC.",
      },
      { property: "og:title", content: "Help · Sentinel One" },
      {
        property: "og:description",
        content: "Documentation, FAQ, and support for the Sentinel One SOC.",
      },
    ],
  }),
  component: Help,
});

const faqs = [
  {
    q: "How does Sentinel One authenticate an RFID scan?",
    a: "The ESP32 reads the MFRC522 UID and posts a signed request to the SOC backend, which resolves the policy graph, records the decision, and returns granted or denied. The reader then activates the green LED for grant or red LED + buzzer for deny.",
  },
  {
    q: "Does the system control a physical lock?",
    a: "No. Sentinel One performs authentication and authorization only. It does not drive servos or electronic locks — it produces auditable access decisions and LED/buzzer signals on the reader.",
  },
  {
    q: "How is a card blocked?",
    a: "Blocks may be manual (from RFID Cards) or automatic — for example, five failed attempts in 60 seconds. Blocked cards are denied at policy time even before hitting the device.",
  },
  {
    q: "What happens when a device goes offline?",
    a: "Missing heartbeats past the SLA threshold raise a DeviceMonitor threat and route it to your on-call channel. Cached policy remains available at the reader for a bounded time.",
  },
  {
    q: "Where is the audit log stored?",
    a: "In an append-only WORM-backed store with 400-day retention. Reports are signed at export.",
  },
];

function Help() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Support"
        title="Help & Documentation"
        description="Everything you need to operate Sentinel One."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: "Documentation",
            desc: "Deployment guides, API reference, hardware setup.",
            cta: "Read docs",
          },
          {
            icon: LifeBuoy,
            title: "Contact Support",
            desc: "24/7 for critical incidents. SLA: 15 min P1.",
            cta: "Open ticket",
          },
          {
            icon: MessageSquare,
            title: "Community",
            desc: "Talk to other SOC operators.",
            cta: "Join Slack",
          },
        ].map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
              <c.icon className="h-5 w-5" />
            </div>
            <div className="mt-3 font-display font-semibold">{c.title}</div>
            <p className="mt-1 text-xs text-muted-foreground">{c.desc}</p>
            <button className="mt-4 rounded-lg gradient-brand px-3 py-1.5 text-xs font-medium text-white">
              {c.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border p-5">
          <h3 className="font-display text-base font-semibold">
            Frequently asked questions
          </h3>
        </div>
        <div className="divide-y divide-border">
          {faqs.map((f, i) => (
            <Faq key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-5 text-sm text-muted-foreground">{a}</div>
      )}
    </div>
  );
}
