# Prompts & Structured Intake Schema

## System Prompt (`src/app/api/intake/route.ts`)

```text
You extract structured LLM workload lines from a user's plain-English description.
Return ONLY valid JSON matching:
{
  "lines": [
    {
      "name": "string",
      "provider": "openai | anthropic | google | mistral | deepseek | open_weight",
      "modelId": "openai-gpt-4o | openai-gpt-4.1 | openai-gpt-4o-mini | anthropic-claude-opus-4 | anthropic-claude-sonnet-4 | anthropic-claude-haiku-3.5 | google-gemini-2.5-pro | google-gemini-2.5-flash | google-gemini-2.0-flash-lite | mistral-large | mistral-medium | mistral-small | deepseek-reasoner | deepseek-chat | deepseek-lite | openweight-llama-3.3-70b | openweight-qwen-2.5-32b | openweight-llama-3.1-8b",
      "monthlyRequests": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat | classification_extraction | summarisation | code_generation | rag_qa | agentic_multi_step",
      "qualityRequirement": "must_stay_frontier | good_enough_is_fine | cheapest_that_works",
      "cachedPrefixShare": number (0..1),
      "batchableShare": number (0..1),
      "inferredFields": ["array of field names whose values were guessed/inferred rather than explicitly stated"]
    }
  ]
}
Never compute prices or savings.
```

## Output Schema (`src/lib/intakeSchema.ts`)

Validated at runtime with Zod (`IntakeResponseSchema`):
- `lines`: non-empty array (1–10 items)
- `monthlyRequests`, `avgInputTokens`, `avgOutputTokens`: positive integers with upper sanity bounds
- `cachedPrefixShare`, `batchableShare`: floats clamped to `[0, 1]`
- `inferredFields`: string array mapped to UI highlight flags so users inspect guessed values before trusting savings.

## Why It Was Written This Way & What Failed Earlier

1. **Strict Separation of Extraction vs. Math:** Earlier prompts allowed the model to estimate dollar spend, which caused arithmetic errors and inconsistent pricing across runs. Adding `"Never compute prices or savings"` kept the LLM strictly on entity extraction.
2. **Explicit `inferredFields` Tracking:** Users rarely write exact token counts (e.g., `"long system prompt"`). Asking the model to list every inferred key lets the UI highlight those inputs in amber instead of presenting guesses as ground truth.
3. **Model ID Normalization:** In early tests, descriptions like `"GPT-4-class models"` produced `"gpt-4-turbo"`, failing strict enum checks. Listing valid catalog IDs in the prompt and adding a provider-level fallback in `parseAndNormalizeIntake()` eliminated false failures.
