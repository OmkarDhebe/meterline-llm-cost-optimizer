# Architecture

## System Diagram

```mermaid
flowchart TD
    U[Visitor Browser] -->|Plain-English Text| API_IN[/api/intake]
    API_IN -->|IP Rate Limit + $5/day Cap| LLM[OpenAI gpt-4o-mini JSON Mode]
    LLM -->|Zod Schema Validation| U
    API_IN -.->|Timeout / Invalid JSON / Cap Hit| FALLBACK[Manual Form Fallback]
    U -->|Validated WorkloadLines + localStorage| ENGINE[Deterministic Cost Engine]
    ENGINE --> UI[Results Dashboard & Lever Chart]
    UI -->|Optional Lead Form| API_REP[/api/reports]
    API_REP --> DB[(Report & Lead Store)]
    API_REP --> SHARE[/r/:id Public Report + OG Image]
```

## Data Flow (Plain-English Input to Final Report)

1. **Intake:** The user types a free-form workload summary (capped at 1,500 chars) or edits the structured table directly.
2. **Validation & Review:** `/api/intake` calls the LLM with `response_format: { type: "json_object" }`, validates the output against `IntakeResponseSchema` (Zod), flags inferred fields, and renders them in editable inputs before computing costs.
3. **Deterministic Evaluation:** `evaluateWorkload()` runs in pure TypeScript against `MODEL_CATALOG`, computing baseline spend, model downgrade eligibility, prompt cache savings, batch discounts, 30% small-model routing, and Meterline's 20% committed discount.
4. **Persistence & Sharing:** Submitting the optional lead form posts to `/api/reports`, stores the full record, and returns `/r/[id]`, which strips `email` and `companyName` and renders a dynamic `next/og` summary card.

## Stack Justification

- **Next.js (App Router) + TypeScript:** Keeps UI, server-side LLM proxy routes, public SEO/OG report pages, and `next/og` image generation in one strongly typed repository with zero secret leakage to the client bundle.
- **Tailwind CSS:** Minimal runtime overhead to easily clear mobile Lighthouse targets (Performance >= 85, Accessibility >= 90).
- **Zod + Vitest:** Enforces runtime schema safety on LLM JSON responses and fast deterministic unit tests in CI.

## Bounding LLM Cost and Latency

- **Hard $5/day Spend Cap:** `checkAndRecordDailyBudget()` tracks daily usage and returns HTTP 503 with an automatic fallback message once `$5.00` is reached.
- **Per-IP Rate Limiting & Input Cap:** Maximum 15 intake calls/hour per IP and 1,500 characters per prompt.
- **12-Second AbortController Timeout:** Prevents hung upstream LLM requests from blocking the user; the UI immediately falls back to manual editing.

## Scaling to 10,000 Reports per Day

1. Replace in-memory rate-limit and report maps with **Upstash Redis** (atomic sliding-window rate limits + daily spend counter) and **Neon/Supabase Postgres** with indexed `report_id` lookups.
2. Cache `/r/[id]` pages and `/r/[id]/opengraph-image` responses at the CDN edge (`Cache-Control: public, s-maxage=86400`), since saved reports are immutable.
3. Offload transactional emails (Resend) and price-drop alert re-evaluations to a background queue (Inngest / Trigger.dev).
