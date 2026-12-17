import { NextRequest, NextResponse } from "next/server";
import { evaluateWorkload } from "@/lib/costEngine";
import { checkIpRateLimit } from "@/lib/rateLimit";
import { saveReport } from "@/lib/reportStore";
import { WorkloadLine } from "@/types/optimizer";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkIpRateLimit(`report:${ip}`, 30);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const body = await req.json();
  const lines = body?.lines as WorkloadLine[] | undefined;
  if (!Array.isArray(lines) || lines.length === 0) {
    return NextResponse.json({ error: "At least one workload line is required." }, { status: 400 });
  }

  const report = evaluateWorkload(lines);
  const saved = saveReport({
    lines,
    report,
    email: typeof body.email === "string" ? body.email.trim() : undefined,
    companyName: typeof body.companyName === "string" ? body.companyName.trim() : undefined,
    role: typeof body.role === "string" ? body.role.trim() : undefined,
    spendBand: typeof body.spendBand === "string" ? body.spendBand.trim() : undefined,
  });

  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/r/${saved.id}`;
  return NextResponse.json({ id: saved.id, shareUrl, report });
}
