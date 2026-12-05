# Architecture — SS.707 CORTEX (Phase 1)

Status of each part: **built** (code in this repo, tested locally), **stub** (code written, not run against a live service), **planned** (not written).

```mermaid
flowchart TD
    A["iPhone — PWA (built)<br/>Arabic RTL, offline shell"] --> B["زر «افعلها»"]
    B --> V["Validate (built)<br/>empty / length / personal data"]
    V --> L["Local rules (built)<br/>arithmetic • VAT 15% • % • date • search • task/project templates"]
    L --> C["Cache (built)<br/>localStorage, AI answers only"]
    C --> P["Preview + approval (built)<br/>model, tier, estimated cost"]
    P --> W["Cloudflare Worker /api/route (stub)<br/>re-validates, decides tier, holds the key"]
    W --> H["claude-haiku-5-5 — low tier"]
    W --> S["claude-sonnet-5-5 — high tier<br/>server-side refusal fallback"]
    W -. planned .-> DB["Supabase Postgres/Auth"]
    W -. planned .-> R2["Cloudflare R2 (non-sensitive files)"]
    W -. planned .-> PH["PostHog (non-personal events)"]
    W -. planned .-> TG["Telegram Bot (optional)"]
    A -. Phase 2 .-> X["Expo app → TestFlight → App Intent «افعلها»"]
```

## Request path

1. **Validate** (`pwa/router.js` `validate`). Blocks empty input, input over 2,000 characters, and anything that looks like a Saudi national ID, phone number, email, IBAN or medical-record reference. Eastern Arabic digits are normalised first, and separators between digits are removed for the check.
2. **Local rules** (`localRules`). Deterministic work never calls a model: safe arithmetic (a hand-written parser, no `eval`), 15% VAT, percentages, today's date in Gregorian and Umm al-Qura, search over local projects and tasks, and `مهمة:` / `مشروع:` templates.
3. **Approval for changes.** Creating a task or project shows a preview and waits for «موافقة وتنفيذ».
4. **Cache.** An AI answer is stored under a normalised key; asking the same thing again returns `CACHED` with no call.
5. **AI tier** (`classify`). `high` when the text is over 280 characters or asks to analyse, plan, design, compare, review or write code; otherwise `low`. The preview shows the model and an estimated cost before anything is sent.
6. **Worker** (`worker/src/index.js`). Checks the origin, rate-limits, re-validates, refuses work that local rules can do, decides the tier itself, then calls Claude. The client's checks are a convenience; the Worker's are the control.

## Status labels

`LOCAL` · `CACHED` · `AI LOW` · `AI HIGH` · `NEEDS APPROVAL` · `DONE` · `BLOCKED` — shown on the result and in the bottom status bar.

## Files

| Path | Role |
|---|---|
| `pwa/router.js` | The decision logic. Pure module, shared by the PWA, the Worker and the tests. |
| `pwa/app.js` | UI, approval flow, settings, notifications permission. |
| `pwa/store.js` | localStorage state with guarded reads/writes; synthetic seed data. |
| `pwa/i18n.js` | Arabic (default) and English strings. |
| `pwa/sw.js` | Offline shell cache; Web Push handler (push sending not set up). |
| `worker/src/index.js` | `/api/route`: CORS, rate limit, validation, tier, audit log. |
| `worker/src/providers.js` | Claude adapters via `@anthropic-ai/sdk`. |

## Not in Phase 1

Accounts, sync between devices, file upload, push sending, analytics, Telegram, the Expo port. The OpenAI adapter named in the plan is not implemented; `providers.js` documents the return shape a new adapter must follow.
