# Automated Test Suite

Run the entire suite locally or in CI with:

```bash
npm test
```

## Test Inventory (8 Automated Tests)

### `tests/costEngine.test.ts` (6 tests)
1. **Baseline Monthly Spend Calculation:** Verifies exact monthly USD spend from request count, average input/output tokens, and official per-1M token rates (`$1,000.00/mo` for 100k GPT-4o requests at 2k in / 500 out).
2. **Frontier Quality Guardrail (`must_stay_frontier`):** Confirms that lines marked `must_stay_frontier` are never downgraded to a smaller/cheaper model (`downgrade === 0`).
3. **Non-Double-Counting Waterfall Verification:** Proves that when downgrade, caching, batching, routing, and committed capacity all apply simultaneously, caching is computed on the target model rather than the replaced model, and the sum of all 5 levers equals `monthlySavings` without double-counting.
4. **High-Savings Meterline Banner (`>$1,000/mo`):** Verifies that workloads saving over `$1,000/mo` trigger `statusBanner === "high_savings_meterline"`.
5. **Low-Savings Honesty Mode (`<$50/mo`):** Verifies that already-lean workloads saving under `$50/mo` trigger `statusBanner === "low_savings_price_alerts"` instead of inflating savings.
6. **Annual Savings Consistency:** Confirms `totalAnnualSavings === totalMonthlySavings * 12`.

### `tests/intakeSchema.test.ts` (2 tests)
7. **Valid Structured Intake & Inferred Field Tagging:** Verifies `parseAndNormalizeIntake()` parses valid LLM JSON and maps `inferredFields` so guessed token counts are highlighted in the UI.
8. **Invalid LLM Output Rejection:** Verifies that negative request counts or malformed LLM outputs throw a Zod validation error so `/api/intake` cleanly falls back to the manual editor.
