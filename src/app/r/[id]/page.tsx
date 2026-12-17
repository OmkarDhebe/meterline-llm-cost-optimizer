import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicReport } from "@/lib/reportStore";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const data = getPublicReport(params.id);
  const annual = data ? Math.round(data.report.totalAnnualSavings).toLocaleString() : "0";
  return {
    title: `LLM Cost Audit — $${annual}/yr Potential Savings | Meterline`,
    description: "Deterministic breakdown of model downgrade, prompt caching, batch, and routing savings.",
    twitter: { card: "summary_large_image" },
  };
}

export default function PublicReportPage({ params }: { params: { id: string } }) {
  const data = getPublicReport(params.id);
  if (!data) return notFound();

  const { report } = data;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <header className="border-b pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          Public Audit Report · Personal & Company Details Stripped
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          ${Math.round(report.totalAnnualSavings).toLocaleString()}/yr Potential Savings
        </h1>
        <p className="mt-1 text-slate-600">
          Current: ${report.totalCurrentMonthly.toFixed(2)}/mo → Optimised: $
          {report.totalOptimisedMonthly.toFixed(2)}/mo
        </p>
      </header>

      <section className="space-y-4">
        {report.lines.map((line) => (
          <div key={line.lineId} className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900">{line.lineName}</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                Save ${line.monthlySavings.toFixed(2)}/mo
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {line.currentModelLabel} (${line.currentMonthlyCost.toFixed(2)}/mo) →{" "}
              {line.recommendedModelLabel} (${line.optimisedMonthlyCost.toFixed(2)}/mo)
            </p>
            <p className="mt-2 text-sm text-slate-700">{line.oneLineReason}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
