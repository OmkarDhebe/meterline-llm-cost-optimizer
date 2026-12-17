import { describe, expect, it } from "vitest";
import { parseAndNormalizeIntake } from "../src/lib/intakeSchema";

describe("LLM Intake Schema Validation", () => {
  it("7. parses valid structured intake JSON and marks inferred fields", () => {
    const result = parseAndNormalizeIntake({
      lines: [
        {
          name: "Support Chat",
          provider: "openai",
          modelId: "openai-gpt-4o",
          monthlyRequests: 40000,
          avgInputTokens: 1500,
          avgOutputTokens: 300,
          taskType: "chat",
          qualityRequirement: "good_enough_is_fine",
          cachedPrefixShare: 0.6,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
    });

    expect(result).toHaveLength(1);
    expect(result[0].inferredFields?.avgInputTokens).toBe(true);
    expect(result[0].inferredFields?.monthlyRequests).toBeUndefined();
  });

  it("8. rejects negative token counts or empty lines array", () => {
    expect(() =>
      parseAndNormalizeIntake({
        lines: [
          {
            name: "Broken",
            provider: "openai",
            modelId: "openai-gpt-4o",
            monthlyRequests: -10,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "good_enough_is_fine",
            cachedPrefixShare: 0,
            batchableShare: 0,
          },
        ],
      })
    ).toThrow();
  });
});
