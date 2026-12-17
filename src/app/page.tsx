"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MODEL_CATALOG } from "@/data/models";
import { evaluateWorkload } from "@/lib/costEngine";
import {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types/optimizer";

const STORAGE_KEY = "meterline_workload_v1";

const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    name: "Customer Support Chat",
    provider: "openai",
    modelId: "openai-gpt-4o",
    monthlyRequests: 40000,
    avgInputTokens: 1800,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good_enough_is_fine",
    cachedPrefixShare: 0.65,
    batchableShare: 0,
  },
  {
    id: "line-2",
    name: "Nightly Ticket Tagging",
    provider: "anthropic",
    modelId: "anthropic-claude-sonnet-4",
    monthlyRequests: 200000,
    avgInputTokens: 600,
    avgOutputTokens: 60,
    taskType: "classification_extraction",
    qualityRequirement: "cheapest_that_works",
    cachedPrefixShare: 0.4,
    batchableShare: 1.0,
  },
];

export default function HomePage() {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_LINES);
  const [hydrated, setHydrated] = useState(false);
  const [plainInput, setPlainInput] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [reviewReady, setReviewReady] = useState(true);

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("$1k-$10k/mo");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [savingReport, setSavingReport] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed);
        }
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // ignore quota errors
    }
  }, [lines, hydrated]);

  const report = useMemo(() => evaluateWorkload(lines), [lines]);

  async function handlePlainEnglishParse() {
    if (!plainInput.trim()) return;
    setIntakeLoading(true);
    setIntakeError(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: plainInput }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.lines)) {
        setIntakeError(
          data.error || "Could not parse description. Edit lines manually below."
        );
      } else {
        setLines(data.lines);
        setReviewReady(true);
      }
    } catch {
      setIntakeError("Network timeout. Falling back to manual editor.");
    } finally {
      setIntakeLoading(false);
    }
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        name: `Workload #${prev.length + 1}`,
        provider: "openai",
        modelId: "openai-gpt-4o",
        monthlyRequests: 10000,
        avgInputTokens: 1000,
        avgOutputTokens: 250,
        taskType: "chat",
        qualityRequirement: "good_enough_is_fine",
        cachedPrefixShare: 0.3,
        batchableShare: 0,
      },
    ]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  async function handleSaveAndShare(e: React.FormEvent) {
    e.preventDefault();
    setSavingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, email, companyName, role, spendBand }),
      });
      const data = await res.json();
      if (res.ok && data.shareUrl) {
        setShareUrl(data.shareUrl);
      }
    } finally {
      setSavingReport(false);
    }
  }

  const maxLever = Math.max(
    1,
    report.leverTotals.downgrade,
    report.leverTotals.caching,
    report.leverTotals.batch,
    report.leverTotals.routing,
    report.leverTotals.committedCapacity
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-10">
      <header className="space-y-3">
        <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
          Meterline · Free LLM Spend Diagnostic
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Stop Overpaying for Frontier Models on Routine Jobs
        </h1>
        <p className="max-w-2xl text-slate-600">
          Describe your LLM traffic in plain English or tweak the workload table. See exact monthly and annual savings across model downgrades, prompt caching, batching, and routing—no signup required.
        </p>
      </header>

      {/* Plain-English Intake */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">1. Describe Your Workload (Optional AI Intake)</h2>
          <span className="text-xs text-slate-500">Review & edit extracted fields before trusting numbers</span>
        </div>
        <textarea
          rows={3}
          maxLength={1500}
          value={plainInput}
          onChange={(e) => setPlainInput(e.target.value)}
          placeholder='e.g. "We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, plus a nightly job on Sonnet that tags 200k tickets."'
          className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-sky-500 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePlainEnglishParse}
            disabled={intakeLoading}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {intakeLoading ? "Extracting Workload..." : "Extract Workload Lines"}
          </button>
          {intakeError && (
            <p role="alert" className="text-sm text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg">
              {intakeError}
            </p>
          )}
        </div>
      </section>

      {/* Structured Editable Workload Table */}
      <section className="rounded-2xl border bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">2. Review & Edit Workload Lines</h2>
            <p className="text-xs text-slate-500">
              Fields highlighted in amber were inferred by AI—verify them anytime. State persists across reloads.
            </p>
          </div>
          <button
            type="button"
            onClick={addLine}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            + Add Workload Line
          </button>
        </div>

        <div className="space-y-4">
          {lines.map((line) => {
            const providerModels = MODEL_CATALOG.filter((m) => m.provider === line.provider);
            return (
              <div key={line.id} className="rounded-xl border border-slate-200 p-4 space-y-4 bg-slate-50/50">
                <div className="flex items-center justify-between gap-2">
                  <input
                    aria-label="Workload name"
                    value={line.name}
                    onChange={(e) => updateLine(line.id, { name: e.target.value })}
                    className="font-semibold bg-transparent border-b border-transparent focus:border-sky-500 focus:outline-none text-slate-900"
                  />
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">Provider</span>
                    <select
                      value={line.provider}
                      onChange={(e) => {
                        const provider = e.target.value as ProviderId;
                        const firstModel = MODEL_CATALOG.find((m) => m.provider === provider);
                        updateLine(line.id, {
                          provider,
                          modelId: firstModel ? firstModel.id : line.modelId,
                        });
                      }}
                      className="w-full rounded-lg border bg-white p-2"
                    >
                      <option value="openai">OpenAI</option>
                      <option value="anthropic">Anthropic</option>
                      <option value="google">Google (Gemini)</option>
                      <option value="mistral">Mistral</option>
                      <option value="deepseek">DeepSeek</option>
                      <option value="open_weight">Open-Weight (Groq/Together)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">Current Model</span>
                    <select
                      value={line.modelId}
                      onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                      className="w-full rounded-lg border bg-white p-2"
                    >
                      {providerModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} (${m.inputPer1M}/${m.outputPer1M})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">Task Type</span>
                    <select
                      value={line.taskType}
                      onChange={(e) => updateLine(line.id, { taskType: e.target.value as TaskType })}
                      className="w-full rounded-lg border bg-white p-2"
                    >
                      <option value="chat">Chat</option>
                      <option value="classification_extraction">Classification / Extraction</option>
                      <option value="summarisation">Summarisation</option>
                      <option value="code_generation">Code Generation</option>
                      <option value="rag_qa">RAG / Q&A</option>
                      <option value="agentic_multi_step">Agentic / Multi-step</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">Quality Requirement</span>
                    <select
                      value={line.qualityRequirement}
                      onChange={(e) =>
                        updateLine(line.id, {
                          qualityRequirement: e.target.value as QualityRequirement,
                        })
                      }
                      className="w-full rounded-lg border bg-white p-2"
                    >
                      <option value="must_stay_frontier">Must stay frontier</option>
                      <option value="good_enough_is_fine">Good enough is fine</option>
                      <option value="cheapest_that_works">Cheapest that works</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">
                      Requests / Month {line.inferredFields?.monthlyRequests ? "(Inferred)" : ""}
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={line.monthlyRequests}
                      onChange={(e) =>
                        updateLine(line.id, { monthlyRequests: Math.max(1, Number(e.target.value)) })
                      }
                      className={`w-full rounded-lg border p-2 ${
                        line.inferredFields?.monthlyRequests ? "bg-amber-50 border-amber-300" : "bg-white"
                      }`}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">
                      Avg Input Tokens {line.inferredFields?.avgInputTokens ? "(Inferred)" : ""}
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateLine(line.id, { avgInputTokens: Math.max(1, Number(e.target.value)) })
                      }
                      className={`w-full rounded-lg border p-2 ${
                        line.inferredFields?.avgInputTokens ? "bg-amber-50 border-amber-300" : "bg-white"
                      }`}
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-xs font-medium text-slate-600">
                      Avg Output Tokens {line.inferredFields?.avgOutputTokens ? "(Inferred)" : ""}
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateLine(line.id, { avgOutputTokens: Math.max(1, Number(e.target.value)) })
                      }
                      className={`w-full rounded-lg border p-2 ${
                        line.inferredFields?.avgOutputTokens ? "bg-amber-50 border-amber-300" : "bg-white"
                      }`}
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-xs font-medium text-slate-600">Cached Prefix %</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(line.cachedPrefixShare * 100)}
                        onChange={(e) =>
                          updateLine(line.id, {
                            cachedPrefixShare: Math.min(100, Math.max(0, Number(e.target.value))) / 100,
                          })
                        }
                        className="w-full rounded-lg border bg-white p-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-xs font-medium text-slate-600">Batchable %</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round(line.batchableShare * 100)}
                        onChange={(e) =>
                          updateLine(line.id, {
                            batchableShare: Math.min(100, Math.max(0, Number(e.target.value))) / 100,
                          })
                        }
                        className="w-full rounded-lg border bg-white p-2"
                      />
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Results Dashboard */}
      {reviewReady && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Current Monthly Spend</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                ${report.totalCurrentMonthly.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Optimised Monthly Spend</p>
              <p className="mt-2 text-3xl font-bold text-sky-700">
                ${report.totalOptimisedMonthly.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
              <p className="text-sm font-medium text-emerald-800">Projected Annual Savings</p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                ${report.totalAnnualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                (${report.totalMonthlySavings.toFixed(2)}/mo saved)
              </p>
            </div>
          </div>

          {report.statusBanner === "high_savings_meterline" && (
            <div className="rounded-2xl bg-slate-900 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-sky-400 font-semibold">
                  High-Savings Workload Detected (&gt;$1,000/mo)
                </p>
                <h3 className="text-lg font-bold mt-1">
                  Capture an extra 20% committed-use discount + automatic routing with Meterline
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  Save your report below to unlock a 15-minute architecture & committed-capacity review.
                </p>
              </div>
              <a
                href="#save-report"
                className="shrink-0 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
              >
                Book Meterline Review
              </a>
            </div>
          )}

          {report.statusBanner === "low_savings_price_alerts" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-base font-semibold text-slate-900">
                Your stack is already lean (&lt;$50/mo incremental savings)
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                We won&apos;t invent fake savings. Leave your email below if you want an alert when providers cut prices on your current models.
              </p>
            </div>
          )}

          {/* Savings Contribution Chart */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-base font-semibold">Savings Contribution by Optimization Lever</h3>
            {[
              { label: "Model Downgrade", value: report.leverTotals.downgrade, color: "bg-sky-600" },
              { label: "Prompt Caching", value: report.leverTotals.caching, color: "bg-indigo-600" },
              { label: "Batch Pricing (24h)", value: report.leverTotals.batch, color: "bg-violet-600" },
              { label: "Smart Routing (30% Easy)", value: report.leverTotals.routing, color: "bg-teal-600" },
              { label: "Meterline Committed (20%)", value: report.leverTotals.committedCapacity, color: "bg-emerald-600" },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-semibold text-slate-900">${item.value.toFixed(2)}/mo</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full ${item.color}`}
                    style={{ width: `${Math.min(100, (item.value / maxLever) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Per-Line Breakdown & Top 3 Comparison */}
          <div className="space-y-4">
            {report.lines.map((line) => (
              <div key={line.lineId} className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{line.lineName}</h3>
                    <p className="text-sm text-slate-600">
                      {line.currentModelLabel} (${line.currentMonthlyCost.toFixed(2)}/mo) →{" "}
                      <span className="font-semibold text-sky-700">{line.recommendedModelLabel}</span> ($
                      {line.optimisedMonthlyCost.toFixed(2)}/mo)
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">
                    Save ${line.monthlySavings.toFixed(2)}/mo
                  </span>
                </div>
                <p className="text-sm text-slate-700">{line.oneLineReason}</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-t">
                    <thead>
                      <tr className="border-b text-xs uppercase text-slate-500">
                        <th className="py-2 pr-4">Top Option</th>
                        <th className="py-2 pr-4">Tier</th>
                        <th className="py-2 pr-4">Est. Base Monthly</th>
                        <th className="py-2">Trade-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {line.topThreeOptions.map((opt) => (
                        <tr key={opt.modelId} className="border-b last:border-0">
                          <td className="py-2 pr-4 font-medium">{opt.label}</td>
                          <td className="py-2 pr-4 capitalize">{opt.qualityTier}</td>
                          <td className="py-2 pr-4">${opt.estimatedMonthlyCost.toFixed(2)}</td>
                          <td className="py-2 text-slate-600">{opt.tradeOff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Save & Share Lead Capture */}
          <form
            id="save-report"
            onSubmit={handleSaveAndShare}
            className="rounded-2xl border bg-white p-6 shadow-sm space-y-4"
          >
            <h3 className="text-lg font-semibold">
              {report.statusBanner === "low_savings_price_alerts"
                ? "Notify Me When Prices Drop for My Stack"
                : "Save & Get a Public Shareable Report Link"}
            </h3>
            <p className="text-sm text-slate-600">
              Your email and company name are never shown on the public link—only model mix, volumes, and savings.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="rounded-xl border p-2.5 text-sm"
              />
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company (optional)"
                className="rounded-xl border p-2.5 text-sm"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Role e.g. CTO / ML Eng (optional)"
                className="rounded-xl border p-2.5 text-sm"
              />
              <select
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value)}
                className="rounded-xl border bg-white p-2.5 text-sm"
              >
                <option value="<$1k/mo">&lt;$1k/mo</option>
                <option value="$1k-$10k/mo">$1k–$10k/mo</option>
                <option value="$10k-$50k/mo">$10k–$50k/mo</option>
                <option value="$50k+/mo">$50k+/mo</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={savingReport}
              className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {savingReport ? "Generating Link..." : "Save Report & Create Public URL"}
            </button>
            {shareUrl && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-sm text-sky-900">
                Public report ready:{" "}
                <a href={shareUrl} className="font-semibold underline">
                  {shareUrl}
                </a>
              </div>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
