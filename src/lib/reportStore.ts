import { OptimizerReport, WorkloadLine } from "@/types/optimizer";

export interface StoredReport {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  report: OptimizerReport;
  email?: string;
  companyName?: string;
  role?: string;
  spendBand?: string;
}

const memoryReports = new Map<string, StoredReport>();

export function saveReport(data: Omit<StoredReport, "id" | "createdAt">): StoredReport {
  const id = Math.random().toString(36).slice(2, 10);
  const record: StoredReport = {
    ...data,
    id,
    createdAt: new Date().toISOString(),
  };
  memoryReports.set(id, record);
  return record;
}

export function getPublicReport(id: string): Omit<StoredReport, "email" | "companyName"> | null {
  const found = memoryReports.get(id);
  if (!found) return null;
  const { email: _e, companyName: _c, ...publicSafe } = found;
  return publicSafe;
}
