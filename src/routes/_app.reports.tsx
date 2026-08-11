import { createFileRoute } from "@tanstack/react-router";
import { FileText, Download, FileSpreadsheet, FileType2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { useReportsService } from "@/services/reports.service";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({
    meta: [
      { title: "Reports · Sentinel One" },
      {
        name: "description",
        content: "Generate and export compliance-grade security reports.",
      },
      { property: "og:title", content: "Reports · Sentinel One" },
      {
        property: "og:description",
        content: "Generate and export compliance-grade security reports.",
      },
    ],
  }),
  component: Reports,
});

function Reports() {
  const { reports } = useReportsService();
  const handleDownload = (type: string, report: string) => {
    alert(`${report} exported as ${type}`);
  };
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance"
        title="Reports"
        description="Signed, exportable evidence packets for audit and executive review."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <div
            key={r.title}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
                <FileText className="h-5 w-5" />
              </div>
              <span className="rounded-md border border-border bg-background/40 px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                {r.cadence}
              </span>
            </div>
            <div className="mt-3 font-display font-semibold">{r.title}</div>
            <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
            <div className="mt-3 text-[11px] text-muted-foreground">
              {r.rows.toLocaleString()} records
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => handleDownload("PDF", r.title)}
                className="inline-flex items-center gap-1.5 rounded-lg gradient-brand px-2.5 py-1.5 text-xs font-medium text-white hover:opacity-90 transition"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>

              <button
                type="button"
                onClick={() => handleDownload("CSV", r.title)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:bg-accent transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                CSV
              </button>

              <button
                type="button"
                onClick={() => handleDownload("XLSX", r.title)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/40 px-2.5 py-1.5 text-xs hover:bg-accent transition"
              >
                <FileType2 className="h-3.5 w-3.5" />
                XLSX
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
