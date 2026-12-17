import { describe, expect, it } from "vitest";
import { MODEL_CATALOG } from "../src/data/models";
import { evaluateWorkload } from "../src/lib/costEngine";
import { WorkloadLine } from "../src/types/optimizer";

const sampleLine: WorkloadLine = {
  id: "l1",
  name: "Support Bot",
  provider: "openai",
  modelId: "openai-gpt-4o",
  monthlyRequests: 100_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough_is_fine",
  cachedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("Deterministic Cost Engine", () => {
  it("1. computes exact baseline monthly spend from per-1M token rates", () => {
    const report = evaluateWorkload(
      [{ ...sampleLine, qualityRequirement: "must_stay_frontier", cachedPrefixShare: 0, batchableShare: 0 }],
      MODEL_CATALOG
    );
    // 100k * 2000 = 200M input ($2.50/1M = $500) + 100k * 500 = 50M output ($10/1M = $500) => $1000
    expect(report.totalCurrentMonthly).toBeCloseTo(1000, 2);
  });

  it("2. enforces must_stay_frontier without downgrading the model", () => {
    const report = evaluateWorkload(
      [{ ...sampleLine, qualityRequirement: "must_stay_frontier" }],
      MODEL_CATALOG
    );
    expect(report.lines[0].recommendedModelId).toBe("openai-gpt-4o");
    expect(report.leverTotals.downgrade).toBe(0);
  });

  it("3. does not double-count caching on a replaced model and total levers equal total savings", () => {
    const report = evaluateWorkload([sampleLine], MODEL_CATALOG);
    const l = report.lines[0];
    const sumOfLevers =
      l.levers.downgrade +
      l.levers.caching +
      l.levers.batch +
      l.levers.routing +
      l.levers.committedCapacity;

    expect(l.recommendedModelId).not.toBe("openai-gpt-4o");
    expect(sumOfLevers).toBeCloseTo(l.monthlySavings, 4);
    expect(l.optimisedMonthlyCost).toBeGreaterThanOrEqual(0);
  });

  it("4. flags high_savings_meterline banner when monthly savings exceed $1,000", () => {
    const report = evaluateWorkload(
      [{ ...sampleLine, monthlyRequests: 500_000 }],
      MODEL_CATALOG
    );
    expect(report.totalMonthlySavings).toBeGreaterThan(1000);
    expect(report.statusBanner).toBe("high_savings_meterline");
  });

  it("5. flags low_savings_price_alerts honestly when savings are under $50/mo", () => {
    const report = evaluateWorkload(
      [
        {
          ...sampleLine,
          provider: "open_weight",
          modelId: "openweight-llama-3.1-8b",
          monthlyRequests: 5_000,
          cachedPrefixShare: 0,
          batchableShare: 0,
        },
      ],
      MODEL_CATALOG
    );
    expect(report.totalMonthlySavings).toBeLessThan(50);
    expect(report.statusBanner).toBe("low_savings_price_alerts");
  });

  it("6. multiplies monthly savings by 12 for annual savings", () => {
    const report = evaluateWorkload([sampleLine], MODEL_CATALOG);
    expect(report.totalAnnualSavings).toBeCloseTo(report.totalMonthlySavings * 12, 4);
  });
});
