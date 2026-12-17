import { MODEL_CATALOG } from "@/data/models";
import {
  LineReport,
  ModelPricing,
  OptimizerReport,
  WorkloadLine,
} from "@/types/optimizer";

export const COMMITTED_DISCOUNT = 0.2;
export const EASY_TRAFFIC_ROUTING_SHARE = 0.3;

export function calcBaseMonthlyCost(
  line: WorkloadLine,
  model: ModelPricing
): number {
  const inputCost =
    (line.monthlyRequests * line.avgInputTokens * model.inputPer1M) / 1_000_000;
  const outputCost =
    (line.monthlyRequests * line.avgOutputTokens * model.outputPer1M) /
    1_000_000;
  return inputCost + outputCost;
}

export function pickTargetModel(
  line: WorkloadLine,
  catalog: ModelPricing[]
): ModelPricing {
  const current = catalog.find((m) => m.id === line.modelId) ?? catalog[0];

  if (line.qualityRequirement === "must_stay_frontier") {
    return current;
  }

  const eligible = catalog.filter(
    (m) =>
      m.supportedTasks.includes(line.taskType) &&
      (line.qualityRequirement === "cheapest_that_works" ||
        m.qualityRank >= Math.max(1, current.qualityRank - 1))
  );

  if (eligible.length === 0) return current;

  const ranked = [...eligible].sort(
    (a, b) => calcBaseMonthlyCost(line, a) - calcBaseMonthlyCost(line, b)
  );
  return ranked[0];
}

export function evaluateWorkload(
  lines: WorkloadLine[],
  catalog: ModelPricing[] = MODEL_CATALOG
): OptimizerReport {
  const byId = new Map(catalog.map((m) => [m.id, m]));

  const lineReports: LineReport[] = lines.map((line) => {
    const currentModel = byId.get(line.modelId) ?? catalog[0];
    const targetModel = pickTargetModel(line, catalog);

    const currentMonthlyCost = calcBaseMonthlyCost(line, currentModel);
    const targetBaseCost = calcBaseMonthlyCost(line, targetModel);

    // Lever 1: Model downgrade (replaces current model; never claims old-model cache savings)
    const downgradeSavings = Math.max(0, currentMonthlyCost - targetBaseCost);
    let runningCost = currentMonthlyCost - downgradeSavings;

    // Lever 2: Prompt caching on the active/target model's repeated prefix share
    let cachingSavings = 0;
    const prefixShare = Math.min(Math.max(line.cachedPrefixShare, 0), 1);
    if (
      prefixShare > 0 &&
      targetModel.cacheReadPer1M !== undefined &&
      targetModel.cacheWritePer1M !== undefined
    ) {
      const cachedInputTokens =
        (line.monthlyRequests * line.avgInputTokens * prefixShare) / 1_000_000;
      const uncachedRateCost = cachedInputTokens * targetModel.inputPer1M;
      const cachedRateCost =
        cachedInputTokens *
        (0.1 * targetModel.cacheWritePer1M + 0.9 * targetModel.cacheReadPer1M);
      cachingSavings = Math.min(
        runningCost,
        Math.max(0, uncachedRateCost - cachedRateCost)
      );
      runningCost = Math.max(0, runningCost - cachingSavings);
    }

    // Lever 3: Batch discount on remaining post-cache spend
    let batchSavings = 0;
    const batchShare = Math.min(Math.max(line.batchableShare, 0), 1);
    const batchDiscount = targetModel.batchDiscountPct ?? 0;
    if (batchShare > 0 && batchDiscount > 0) {
      batchSavings = runningCost * batchShare * batchDiscount;
      runningCost = Math.max(0, runningCost - batchSavings);
    }

    // Lever 4: Routing split (30% easy traffic routed to provider's small model)
    let routingSavings = 0;
    const smallCandidate = catalog.find(
      (m) =>
        m.provider === targetModel.provider &&
        m.tierClass === "small" &&
        m.supportedTasks.includes(line.taskType)
    );
    if (
      line.qualityRequirement !== "must_stay_frontier" &&
      smallCandidate &&
      smallCandidate.id !== targetModel.id
    ) {
      const smallCost = calcBaseMonthlyCost(line, smallCandidate);
      const targetCost = calcBaseMonthlyCost(line, targetModel);
      if (smallCost < targetCost && targetCost > 0) {
        routingSavings =
          runningCost * EASY_TRAFFIC_ROUTING_SHARE * (1 - smallCost / targetCost);
        runningCost = Math.max(0, runningCost - routingSavings);
      }
    }

    // Lever 5: Meterline committed capacity (flat 20% off remaining spend)
    const committedCapacity = runningCost * COMMITTED_DISCOUNT;
    const optimisedMonthlyCost = Math.max(0, runningCost - committedCapacity);
    const monthlySavings = Math.max(
      0,
      currentMonthlyCost - optimisedMonthlyCost
    );

    const topThreeOptions = [...catalog]
      .filter((m) => m.supportedTasks.includes(line.taskType))
      .sort(
        (a, b) => calcBaseMonthlyCost(line, a) - calcBaseMonthlyCost(line, b)
      )
      .slice(0, 3)
      .map((m) => ({
        modelId: m.id,
        label: m.label,
        estimatedMonthlyCost: Number(calcBaseMonthlyCost(line, m).toFixed(2)),
        qualityTier: m.tierClass,
        tradeOff:
          m.id === targetModel.id
            ? "Recommended balance of price and task quality tier."
            : m.qualityRank < targetModel.qualityRank
              ? "Lower cost, but requires stricter prompt/eval guardrails."
              : "Higher reasoning headroom at a higher per-token rate.",
      }));

    const oneLineReason =
      targetModel.id !== currentModel.id
        ? `Switching from ${currentModel.label} to ${targetModel.label} fits ${line.taskType.replaceAll("_", "/")} under "${line.qualityRequirement.replaceAll("_", " ")}" and layers caching, batch, and commitment savings.`
        : `Keeping ${currentModel.label} preserves required frontier quality while capturing caching, batch, and committed-capacity discounts.`;

    return {
      lineId: line.id,
      lineName: line.name,
      currentModelId: currentModel.id,
      currentModelLabel: currentModel.label,
      recommendedModelId: targetModel.id,
      recommendedModelLabel: targetModel.label,
      currentMonthlyCost,
      optimisedMonthlyCost,
      monthlySavings,
      oneLineReason,
      levers: {
        downgrade: downgradeSavings,
        caching: cachingSavings,
        batch: batchSavings,
        routing: routingSavings,
        committedCapacity,
      },
      topThreeOptions,
    };
  });

  const totalCurrentMonthly = lineReports.reduce(
    (s, r) => s + r.currentMonthlyCost,
    0
  );
  const totalOptimisedMonthly = lineReports.reduce(
    (s, r) => s + r.optimisedMonthlyCost,
    0
  );
  const totalMonthlySavings = Math.max(
    0,
    totalCurrentMonthly - totalOptimisedMonthly
  );
  const totalAnnualSavings = totalMonthlySavings * 12;

  const leverTotals = lineReports.reduce(
    (acc, r) => ({
      downgrade: acc.downgrade + r.levers.downgrade,
      caching: acc.caching + r.levers.caching,
      batch: acc.batch + r.levers.batch,
      routing: acc.routing + r.levers.routing,
      committedCapacity: acc.committedCapacity + r.levers.committedCapacity,
    }),
    {
      downgrade: 0,
      caching: 0,
      batch: 0,
      routing: 0,
      committedCapacity: 0,
    }
  );

  const statusBanner: OptimizerReport["statusBanner"] =
    totalMonthlySavings > 1000
      ? "high_savings_meterline"
      : totalMonthlySavings < 50
        ? "low_savings_price_alerts"
        : "standard_savings";

  return {
    lines: lineReports,
    totalCurrentMonthly,
    totalOptimisedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    leverTotals,
    statusBanner,
  };
}
