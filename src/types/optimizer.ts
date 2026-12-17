export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open_weight";

export type ModelTierClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic_multi_step";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough_is_fine"
  | "cheapest_that_works";

export interface ModelPricing {
  id: string;
  label: string;
  provider: ProviderId;
  providerLabel: string;
  tierClass: ModelTierClass;
  inputPer1M: number;
  outputPer1M: number;
  cacheWritePer1M?: number;
  cacheReadPer1M?: number;
  batchDiscountPct?: number;
  supportedTasks: TaskType[];
  qualityRank: number;
  sourceUrl: string;
  checkedDate: string;
}

export interface WorkloadLine {
  id: string;
  name: string;
  provider: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cachedPrefixShare: number;
  batchableShare: number;
  inferredFields?: Partial<Record<keyof WorkloadLine, boolean>>;
}

export interface LeverSavings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

export interface LineReport {
  lineId: string;
  lineName: string;
  currentModelId: string;
  currentModelLabel: string;
  recommendedModelId: string;
  recommendedModelLabel: string;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  oneLineReason: string;
  levers: LeverSavings;
  topThreeOptions: Array<{
    modelId: string;
    label: string;
    estimatedMonthlyCost: number;
    qualityTier: string;
    tradeOff: string;
  }>;
}

export interface OptimizerReport {
  id?: string;
  createdAt?: string;
  lines: LineReport[];
  totalCurrentMonthly: number;
  totalOptimisedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  leverTotals: LeverSavings;
  statusBanner:
    | "high_savings_meterline"
    | "standard_savings"
    | "low_savings_price_alerts";
}
