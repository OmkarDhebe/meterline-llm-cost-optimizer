# Model Quality Tiers by Task Type

Models are grouped into three capability tiers (`flagship`, `mid`, `small`) and mapped to supported task types using public benchmarks and provider documentation.

## Tier Placement & Evidence

| Tier | Models | Primary Evidence / Benchmark Reference | Supported Task Types |
| --- | --- | --- | --- |
| **Flagship (`qualityRank: 3`)** | GPT-4o, Claude Opus 4, Gemini 2.5 Pro, Mistral Large, DeepSeek R1 | LMSYS Chatbot Arena leaderboard (https://lmarena.ai/) and SWE-bench Verified (https://www.swebench.com/) top-decile reasoning & multi-step coding performance. | All 6 tasks, including `agentic_multi_step` and complex `code_generation`. |
| **Mid (`qualityRank: 2`)** | GPT-4.1, Claude Sonnet 4, Gemini 2.5 Flash, Mistral Medium, DeepSeek V3, Llama 3.3 70B, Qwen 2.5 32B | Artificial Analysis Intelligence & Price-Performance Index (https://artificialanalysis.ai/) showing near-frontier accuracy on summarization, RAG, and single-file code tasks at 3x–10x lower cost. | `chat`, `classification_extraction`, `summarisation`, `code_generation`, `rag_qa` (plus Sonnet 4 / GPT-4.1 / Llama 70B for agentic). |
| **Small (`qualityRank: 1`)** | GPT-4o mini, Claude 3.5 Haiku, Gemini 2.0 Flash-Lite, Mistral Small, DeepSeek Lite, Llama 3.1 8B | Provider task-routing guides (https://platform.openai.com/docs/guides/model-selection & https://docs.anthropic.com/en/docs/about-claude/models/overview) recommending small models for classification, extraction, and high-throughput chat. | `chat`, `classification_extraction`, `summarisation`, `rag_qa`. |

## Where Judgment Was Applied

1. **Excluding Small Models from `code_generation` and `agentic_multi_step`:** Even when a user selects `cheapest_that_works`, 8B/Lite-class models degrade sharply on multi-step tool calling and repository-level code edits. Restricting `supportedTasks` prevents recommending an unusable model just to maximize theoretical dollar savings.
2. **Treating `good_enough_is_fine` as Max 1 Tier Drop:** A flagship workload (`qualityRank: 3`) set to `good_enough_is_fine` can drop to `mid` (`qualityRank: 2`), whereas `cheapest_that_works` unlocks `small` (`qualityRank: 1`) for supported tasks.
3. **Routing Split Assumption (30%):** Automated semantic routers typically classify 25–40% of general user turns as simple greetings, FAQs, or formatting requests safe for a small model; we use a conservative 30% split and disable routing when `must_stay_frontier` is selected.
