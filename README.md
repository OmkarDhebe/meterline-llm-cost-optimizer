# Meterline — LLM Cost & Routing Optimizer

Meterline's LLM Cost Optimizer helps engineering leads and founders audit monthly LLM API spend across providers and uncover concrete savings from model downgrades, prompt caching, 24-hour batching, request routing, and committed capacity. No signup is required to run an audit, and every report generates a privacy-stripped public share link.

- **Live Deployed URL:** `<INSERT_VERCEL_OR_CLOUDFLARE_URL_HERE>`
- **Demo Video Link:** `<INSERT_LOOM_OR_YOUTUBE_DEMO_LINK_HERE>`

## Screenshots

1. `docs/screenshots/01-intake.png` — Plain-English workload parser with inferred-field highlights
2. `docs/screenshots/02-results.png` — Headline monthly/annual savings & lever breakdown chart
3. `docs/screenshots/03-share.png` — Public shareable report URL with dynamic Open Graph card

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | Optional (falls back to manual mode) | Server-only key for plain-English workload extraction |
| `LLM_INTAKE_MODEL` | Optional (`gpt-4o-mini` default) | Small fast model for JSON schema extraction |
| `DAILY_LLM_BUDGET_USD` | Optional (`5.00` default) | Hard daily spend ceiling across all visitors |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Optional | Persistent report and lead storage |
| `RESEND_API_KEY` | Optional | Transactional report link delivery |
| `NEXT_PUBLIC_APP_URL` | Required in prod | Canonical base URL for shareable reports & OG tags |

### Deploy

Push to `main` on GitHub and import into Vercel (or Cloudflare Pages / Render). Add the environment variables above in project settings.

## Decisions

1. **Deterministic Cost Math, LLM Only at Intake:** LLMs hallucinate arithmetic and invent savings. Keeping all pricing, lever ordering, and recommendations in pure TypeScript guarantees reproducible numbers while using an LLM strictly to translate messy English into validated JSON.
2. **Sequential Non-Overlapping Lever Order:** Applying downgrade → caching → batch → routing → committed capacity on the *remaining* cost prevents double-counting savings on tokens that were already eliminated or switched to a cheaper model.
3. **In-Memory Fallback Store + Pluggable Postgres/Supabase:** Allowing local runs and preview deployments to work out of the box without external credentials avoids broken demos while keeping a clean boundary for production persistence.
4. **Honest <$50/mo Low-Savings Mode:** Inventing tiny savings destroys engineering trust. When a team already uses small models efficiently, the UI states so plainly and pivots to price-drop alerts.
5. **Privacy-Stripped Public URLs:** Stripping email and company name from `/r/[id]` lets engineers share cost benchmarks in Slack or on X without leaking internal spend attribution.
