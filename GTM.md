# Go-To-Market Plan

## Target User
**Staff / Lead AI Engineers and CTOs at Seed-to-Series B SaaS startups** spending **$3,000–$40,000/month** on OpenAI or Anthropic APIs who launched quickly on frontier models (`gpt-4o`, `claude-sonnet-4`, `claude-opus-4`) and now face board or CFO pressure to improve gross margins.

## Trigger Moment
Their monthly OpenAI/Anthropic invoice spikes 2x–3x after launching a background batch feature, RAG pipeline, or customer-facing copilot. They search Google, Reddit, or Hacker News for *"reduce OpenAI API bill"*, *"LLM prompt caching calculator"*, or *"GPT-4o vs Haiku cost comparison"*.

## Where They Spend Time Online
- **Hacker News (`Show HN` / `Ask HN` threads on LLM inference costs)**
- **r/LocalLLaMA and r/LLMDevs on Reddit**
- **Latent Space Discord & MLOps Community Slack**
- **Newsletters:** *Import AI*, *Ahead of AI*, and *TLDR AI*
- **X (Twitter):** AI engineering builders sharing latency/cost benchmarks

## First 100 Users in 30 Days ($0 Paid Budget)
1. **Show HN + X Tear-Down Thread (Days 1–7):** Publish a transparent post auditing three common real-world architectures (support bot, nightly ticket classifier, RAG assistant) with interactive public report links (`/r/...`) people can fork and edit. Target: 45 users.
2. **Community Benchmarking in MLOps Slack & Latent Space Discord (Days 8–18):** Share the open pricing & benchmark table (`PRICING_SOURCES.md` + `MODEL_TIERS.md`) and invite engineers to paste their anonymized `/r/[id]` savings card in thread discussions. Target: 30 users.
3. **Cold Outreach to Job-Posting Teams (Days 19–30):** Find 40 Series A startups actively hiring "AI Engineer" or "LLM Infrastructure" roles on Wellfound/YC Work at a Startup, run an estimated workload audit for their public product, and send a 3-sentence Loom + public report link. Target: 25 users.

## Unfair Distribution Channel Only Meterline Can Use
**Automated Invoice-to-Audit GitHub Action & SDK Wrapper:** Meterline already sits in the request path as a routing gateway. Offering an open-source `npx meterline-audit` CLI / GitHub Action that reads anonymized token telemetry from existing OpenAI/Anthropic SDK logs and opens a pre-filled public audit URL turns every developer's CI pipeline into a zero-friction Meterline lead funnel.

## Good Week-1 Numbers
- **250+** unique visitors
- **90+** completed workload calculations (≥35% visitor-to-calculation rate)
- **25+** saved reports with work emails
- **6+** qualified discovery calls booked from >$1,000/mo savings cohorts
