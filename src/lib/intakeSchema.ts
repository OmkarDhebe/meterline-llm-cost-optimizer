import { z } from "zod";
import { MODEL_CATALOG } from "@/data/models";
import { WorkloadLine } from "@/types/optimizer";

const validModelIds = new Set(MODEL_CATALOG.map((m) => m.id));

export const ExtractedLineSchema = z.object({
  name: z.string().min(1).max(80),
  provider: z.enum([
    "openai",
    "anthropic",
    "google",
    "mistral",
    "deepseek",
    "open_weight",
  ]),
  modelId: z.string().min(1),
  monthlyRequests: z.number().int().positive().max(10_000_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().positive().max(200_000),
  taskType: z.enum([
    "chat",
    "classification_extraction",
    "summarisation",
    "code_generation",
    "rag_qa",
    "agentic_multi_step",
  ]),
  qualityRequirement: z.enum([
    "must_stay_frontier",
    "good_enough_is_fine",
    "cheapest_that_works",
  ]),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(ExtractedLineSchema).min(1).max(10),
});

export type ValidatedIntakeResponse = z.infer<typeof IntakeResponseSchema>;

export function parseAndNormalizeIntake(raw: unknown): WorkloadLine[] {
  const parsed = IntakeResponseSchema.parse(raw);

  return parsed.lines.map((item, idx) => {
    const safeModelId = validModelIds.has(item.modelId)
      ? item.modelId
      : MODEL_CATALOG.find((m) => m.provider === item.provider)?.id ??
        "openai-gpt-4o";

    const inferredMap: Partial<Record<keyof WorkloadLine, boolean>> = {};
    for (const field of item.inferredFields) {
      inferredMap[field as keyof WorkloadLine] = true;
    }

    return {
      id: `line-${idx + 1}`,
      name: item.name,
      provider: item.provider,
      modelId: safeModelId,
      monthlyRequests: item.monthlyRequests,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      cachedPrefixShare: item.cachedPrefixShare,
      batchableShare: item.batchableShare,
      inferredFields: inferredMap,
    };
  });
}
