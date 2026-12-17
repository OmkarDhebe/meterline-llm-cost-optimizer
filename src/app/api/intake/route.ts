import { NextRequest, NextResponse } from "next/server";
import { parseAndNormalizeIntake } from "@/lib/intakeSchema";
import { checkAndRecordDailyBudget, checkIpRateLimit } from "@/lib/rateLimit";

const MAX_INPUT_CHARS = 1500;
const ESTIMATED_CALL_COST_USD = 0.002;

const SYSTEM_PROMPT = `You extract structured LLM workload lines from a user's plain-English description.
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
Never compute prices or savings.`;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkIpRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please use the manual workload editor." },
      { status: 429 }
    );
  }

  let body: { description?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description || description.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: `Description must be between 1 and ${MAX_INPUT_CHARS} characters.` },
      { status: 400 }
    );
  }

  const budget = checkAndRecordDailyBudget(ESTIMATED_CALL_COST_USD);
  if (!budget.allowed) {
    return NextResponse.json(
      { error: "Daily AI intake cap reached ($5/day). Please fill out the manual form below." },
      { status: 503 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI intake key not configured. Switched to manual workload form." },
      { status: 503 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.LLM_INTAKE_MODEL || "gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: description },
        ],
      }),
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: "AI intake service returned an error. Please use the manual form." },
        { status: 502 }
      );
    }

    const completion = await res.json();
    const content = completion?.choices?.[0]?.message?.content;
    const rawJson = JSON.parse(content);
    const lines = parseAndNormalizeIntake(rawJson);

    return NextResponse.json({ lines });
  } catch {
    clearTimeout(timeout);
    return NextResponse.json(
      { error: "AI intake timed out or returned invalid data. Manual form is ready below." },
      { status: 502 }
    );
  }
}
