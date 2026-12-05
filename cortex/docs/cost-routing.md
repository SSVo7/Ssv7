# Cost routing

Order: **local → cache → low-cost model → high-capability model**, and every model call waits for approval.

| Tier | When | Model (default) | Price per 1M tokens (in / out) | Effort | max_tokens |
|---|---|---|---|---|---|
| Local | calculations, VAT, %, date, search, templates | none | 0 | — | — |
| Cache | same question asked before | none | 0 | — | — |
| AI LOW | everything else | `claude-haiku-5-5` | $0.10 / $0.50 | low | 2,000 |
| AI HIGH | over 280 characters, or asks to analyse, plan, design, compare, review, code | `claude-sonnet-5-5` | $2.00 / $10.00 | medium | 16,000 |

Prices are Anthropic first-party rates for prompts up to 100K tokens, as cached in the Claude API reference on 2026-11-03. Haiku 5.5 costs $0.50 / $2.50 beyond 100K tokens. Check current prices before budgeting.

## Estimate shown in the app

`input tokens ≈ characters ÷ 3 + 300` (system prompt, Arabic-heavy text), `output tokens = 500` (low) or `1,500` (high), converted at SAR 3.75 per USD. The estimate is a guide, not a bill.

## Monthly scenarios

Assumes 2,000 input and 500 output tokens per call, 90% low tier, 10% high tier, no caching:

- Low call: 2,000 × $0.10/1M + 500 × $0.50/1M = $0.00045
- High call: 2,000 × $2/1M + 500 × $10/1M = $0.009
- Weighted: $0.001305 per call ≈ SAR 0.0049

| Calls per month | USD | SAR |
|---:|---:|---:|
| 1,000 | 1.31 | 4.89 |
| 30,000 | 39.15 | 146.81 |
| 250,000 | 326.25 | 1,223.44 |

These match the research plan's figures. Local rules and the cache lower them further, because those requests cost nothing.

## Levers not used yet

- **Prompt caching:** the system prompt is far shorter than the minimum cacheable prefix, so caching it would do nothing today. It becomes useful if a long shared context (policies, project brief) is added.
- **Batch API (50% off):** for non-urgent jobs such as overnight summaries.
- **Spend caps:** set a monthly limit in the Anthropic Console before sharing the app.
