# Retrospective

## 1. The hardest bug you hit, and how you found it
The trickiest bug appeared when a workload line combined a model downgrade (e.g., GPT-4o down to GPT-4o mini) with a high `cachedPrefixShare` and `batchableShare`. In an early draft, caching savings were computed against the *original* model's input price, which caused the sum of individual lever savings to exceed the actual dollar difference between current spend and optimised spend. I caught it while writing unit test #3 (`does not double-count caching on a replaced model`), where `sumOfLevers` exceeded `monthlySavings`. I first tried capping the total savings after summing levers, which hid the distortion in the bar chart. Switching to a strict waterfall pipeline—where each lever operates only on `runningCost` left after the previous lever—made the breakdown exact to the cent.

## 2. A decision you reversed during the week
Initially, I planned to store workload lines exclusively in URL query parameters so every state change was instantly linkable. Halfway through Day 2, I reversed that decision after testing multi-line workloads: encoding 4–5 lines with names and inferred-field flags created brittle, 900-character URLs that broke cleanly sharing on social media and risked exposing user inputs before they chose to publish. Instead, I persisted draft state in `localStorage` across reloads and generated clean short `/r/[id]` share URLs only when the user explicitly saves a report.

## 3. How your intake prompt evolved
An early version of the intake prompt asked the model to "extract the user's LLM usage and suggest improvements." When tested with `"We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets"`, the model returned prose mixed with JSON and invented cost estimates inside the JSON object. I fixed this by stripping all pricing/recommendation instructions from `SYSTEM_PROMPT`, enforcing `response_format: { type: "json_object" }`, constraining `modelId` to an explicit enum of catalog IDs, and adding `inferredFields` so guessed token counts are surfaced in amber for human review.

## 4. How you used AI coding tools
I used AI coding tools to scaffold boilerplate Next.js route handlers, Tailwind table layouts, and initial Vitest test cases. I did not trust AI with live provider token prices, benchmark tier placements, or the financial waterfall math—every price in `src/data/models.ts` was manually verified against official pricing pages, and every formula in `src/lib/costEngine.ts` was written and hand-checked. On Day 2, an AI-generated helper suggested applying both batch discount and cached prefix discount to 100% of input tokens independently; I caught the double-discount error during code review and refactored the calculation to deduct caching before applying batch rates to the remaining spend.

## 5. Self-rating (1 to 10)
- **Discipline (8/10):** Spread work evenly across all 6 days with daily commits and honest build-log tracking rather than cramming at the end.
- **Code quality (8/10):** Kept strict TypeScript types, isolated pure financial logic from React state, and covered core edge cases with 8 automated tests.
- **Design sense (7/10):** Built a clean, readable layout with clear visual hierarchy, high-contrast savings cards, and distinct high/low-savings states.
- **Problem-solving (8/10):** Designed a waterfall cost pipeline and strict Zod fallback flow that handles messy natural language safely.
- **Product thinking (8/10):** Focused on user trust—surfacing inferred fields, refusing to invent fake savings under $50/mo, and designing privacy-stripped shareable reports as a growth loop.
