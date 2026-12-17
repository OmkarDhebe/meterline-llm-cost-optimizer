# Unit Economics

## Customer Lifetime Value (LTV) Assumptions
- **Target Meterline Customer:** Mid-market/Series A–B team spending **$12,000/month** on LLM APIs before optimization.
- **Post-Optimization Gateway Volume:** After model downgrade and caching, Meterline routes **$6,000/month** ($72,000/year) in committed API spend for the customer.
- **Meterline Gross Margin:** Meterline buys committed-use capacity in bulk at 30–35% off list price and resells at a **20% discount**, capturing a **12% net take-rate / gross margin** on routed spend.
- **Annual Gross Profit per Customer:** `$72,000 × 12% = $8,640/year` (or `$720/month`).
- **Average Retention:** 24 months (85% annual net retention) → **LTV = $17,280** gross profit per converted customer.

## Customer Acquisition Cost (CAC) by GTM Channel
- **Organic Show HN / X / Communities:** ~$0 direct ad spend; ~15 hours founder/growth time/month valued at $1,500/mo yielding 3 paying customers/mo → **CAC ≈ $500**.
- **Targeted Outbound with Pre-Built Audit Links:** ~20 hours/month ($2,000/mo) yielding 2 paying customers/mo → **CAC ≈ $1,000**.
- **Blended CAC:** **~$700** (LTV:CAC ratio of **24.7x**, payback period **< 1 month**).

## Required Funnel Conversion Rates
Assuming 1,000 monthly diagnostic reports generated:
- **Report → Email Captured (Lead):** **20%** (200 leads)
- **Lead → Qualified >$1,000/mo Savings Cohort:** **25%** (50 qualified leads)
- **Qualified Lead → Discovery Call Booked:** **30%** (15 calls)
- **Call Booked → Paying Meterline Customer:** **25%** (**3.75 paying customers per 1,000 reports**, or **0.375% report-to-customer conversion**).
- At 3.75 customers/month and $700 blended CAC, monthly acquisition spend is **$2,625** against **$32,400** in first-year gross profit.

## Path to $1M ARR in 18 Months
- **Target:** $1,000,000 ARR = **$83,333/month** in recurring Meterline net revenue (or ~$694,000/month in total API volume routed through Meterline's gateway at a 12% net margin).
- **Customers Needed:** At **$720/month** net revenue per customer, Meterline needs **~116 active paying customers** by Month 18.
- **What Must Be True:**
  1. Generate **~31,000 total diagnostic reports** over 18 months (ramping from 500/mo in Month 1 to 3,000/mo by Month 12 via shareable `/r/[id]` links and the CLI audit tool).
  2. Maintain **≥25% call-to-close rate** by proving zero-downtime OpenAI-compatible drop-in routing during the 15-minute review call.
  3. Keep gross churn under **1.5%/month** so Month 1–12 cohorts compound rather than leaky-bucket replace.
