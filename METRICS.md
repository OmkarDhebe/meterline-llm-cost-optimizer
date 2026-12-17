# Product Metrics

## North Star Metric
**Qualified Monthly Savings Discovered (QMSD):** Total monthly dollar savings across completed reports from unique teams with **≥$1,000/month** in identified savings.
- **Why:** Most teams audit their LLM stack once per quarter or after a billing spike, so DAU/MAU is a vanity metric. QMSD directly measures whether the tool uncovers real, actionable waste for the exact mid-to-high-spend teams Meterline can profitably serve.

## 3 Input Metrics That Drive It
1. **Plain-English-to-Calculation Completion Rate:** Percentage of visitors who paste a workload description (or edit a line) and reach a valid cost breakdown (measures intake reliability and zero-signup friction).
2. **Shareable Report Creation Rate:** Percentage of completed calculations saved as a public `/r/[id]` link (drives organic viral distribution in engineering Slack channels and social feeds).
3. **High-Savings Lead Capture Rate:** Percentage of `>$1,000/mo` savings reports where the user submits a work email to save or book a Meterline review (measures commercial intent).

## What We Would Instrument First
1. Funnel events: `intake_submitted` → `intake_parsed_or_fallback` → `report_calculated` → `report_saved` → `public_url_copied` → `meterline_cta_clicked`.
2. Bucketed savings distribution (`<$50/mo`, `$50–$1,000/mo`, `>$1,000/mo`) and fallback trigger rate on `/api/intake` so we immediately spot prompt regressions or budget cap hits.

## What Number Would Make Us Change Direction
If **fewer than 15%** of visitors who complete a calculation with `>$1,000/mo` in projected savings leave an email or click the Meterline review CTA after 300 completed high-savings reports, it signals that engineers trust the calculator but do not trust a third-party gateway—prompting a pivot from committed-capacity resale to a self-hosted SDK/routing proxy.
