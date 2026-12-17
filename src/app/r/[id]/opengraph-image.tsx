import { ImageResponse } from "next/og";
import { getPublicReport } from "@/lib/reportStore";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: { id: string } }) {
  const record = getPublicReport(params.id);
  const annual = record ? Math.round(record.report.totalAnnualSavings).toLocaleString() : "24,000";
  const current = record ? Math.round(record.report.totalCurrentMonthly).toLocaleString() : "4,200";
  const optimised = record ? Math.round(record.report.totalOptimisedMonthly).toLocaleString() : "2,200";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#0f172a",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, color: "#38bdf8", fontWeight: 700 }}>
          METERLINE · LLM COST AUDIT
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 34, color: "#cbd5e1" }}>Projected Annual Savings</div>
          <div style={{ fontSize: 96, fontWeight: 800, color: "#4ade80" }}>${annual}/yr</div>
        </div>
        <div style={{ fontSize: 28, color: "#94a3b8" }}>
          ${current}/mo current → ${optimised}/mo optimised
        </div>
      </div>
    ),
    { ...size }
  );
}
