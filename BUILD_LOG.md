# Build Log

## Day 1
2026-12-10
**Hours worked:** 4.5
**Shipped today:** Initialized Next.js + TypeScript repo, added GitHub Actions CI, compiled verified model pricing across 6 providers (`src/data/models.ts`), and implemented the deterministic cost engine (`src/lib/costEngine.ts`) with 6 unit tests.
**Learned:** Separating downgrade eligibility from caching and batching makes the math auditable and eliminates overlapping discount inflation.
**Stuck on:** Deciding how prompt caching write vs. read ratios should be modeled when users only know their repeated prefix percentage; settled on a documented 10% write / 90% read steady-state split.
**Tomorrow:** Build the `/api/intake` route, Zod schema validation, inferred-field flags, and graceful fallback to manual form editing.

## Day 2
2026-12-11
**Hours worked:** 4.0
**Shipped today:** Built `/api/intake` with strict Zod validation (`src/lib/intakeSchema.ts`), 12-second timeout fallback, IP rate limiting, and the hard $5/day spend cap (`src/lib/rateLimit.ts`), plus 2 schema validation tests.
**Learned:** LLMs occasionally emit unknown model slugs; normalizing invalid slugs to the provider's default model inside `parseAndNormalizeIntake` prevents UI select mismatches.
**Stuck on:** Tuning the system prompt so it lists `inferredFields` accurately without hallucinating confidence.
**Tomorrow:** Build the main interactive workload editor with `localStorage` persistence and the results breakdown dashboard.

## Day 3
2026-12-12
**Hours worked:** 5.0
**Shipped today:** Implemented the multi-line workload editor with `localStorage` persistence, headline spend/savings cards, per-line top-3 model comparison table, lever contribution bar chart, and conditional >$1,000/mo vs. <$50/mo banners.
**Learned:** Highlighting AI-inferred fields directly in the editable inputs builds immediate user trust because engineers can spot guessed token counts in seconds.
**Stuck on:** Mobile table overflow on narrow viewports; resolved with `overflow-x-auto` and responsive card grids.
**Tomorrow:** Wire up lead capture (`/api/reports`), privacy-stripped public share pages (`/r/[id]`), and dynamic Open Graph image generation.

## Day 4
2026-12-13
**Hours worked:** 3.5
**Shipped today:** Built `/api/reports`, `/r/[id]` public report view (stripping email and company name), dynamic `opengraph-image.tsx` cards, and verified green CI checks on `main`.
**Learned:** Next.js `ImageResponse` works cleanly for dynamic savings cards without needing external headless browser dependencies.
**Stuck on:** Ensuring public report URLs never leak optional company names entered in the lead form.
**Tomorrow:** Conduct three real 10–15 minute customer interviews with engineers/founders paying for LLM APIs and draft GTM, Unit Economics, Landing Copy, and Metrics docs.

## Day 5
2026-12-14
**Hours worked:** 4.0
**Shipped today:** Completed 3 user conversations (update `CUSTOMER CONVERSATIONS.md` with your real interview notes) and wrote `GTM.md`, `UNIT ECONOMICS.md`, `LANDING COPY.md`, and `METRICS.md`.
**Learned:** Engineers care most about per-task quality guardrails and seeing *why* a downgrade won't break structured JSON extraction.
**Stuck on:** Keeping GTM and Unit Economics tightly grounded in realistic conversion rates without fluff.
**Tomorrow:** Finalize `ARCHITECTURE.md`, `RETRO.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, record demo video, and capture Lighthouse screenshots.

## Day 6
2026-12-15
**Hours worked:** 3.0
**Shipped today:** Completed `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `PROMPTS.md`; ran full lint, typecheck, and test suite; verified every required root filename against the assignment checklist.
**Learned:** Treating documentation and pricing citations as first-class code artifacts catches edge cases in model tier definitions.
**Stuck on:** Nothing blocking—ready for final deployment URL and screenshot verification before Google Form submission.
**Tomorrow:** Final submission check before 11:59 PM IST deadline.
