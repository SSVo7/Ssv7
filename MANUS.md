# Brief for Manus (and any other coding agent)

Read `HANDOFF.md` first for the current state and the stop protocol. This file holds the working rules.

## Project

SS.707 CORTEX: an Arabic-first, right-to-left assistant for iPhone with one main button, «افعلها». Phase 1 is an installable PWA. Phase 2 is an Expo iOS app.

## Rules (do not break)

1. **Synthetic data only.** No patient, employee, national-ID, medical or financial-account data in code, tests, logs or prompts.
2. **No action without approval.** Do not deploy, publish, purchase, send messages or call paid APIs unless the owner says so in that task.
3. **No secrets in the repo.** Keys live only in server-side secrets. Use `.env.example` placeholders.
4. **Work on a branch** and open a pull request. Never force-push, and never push to `main`.
5. **Report honestly.** For every change, state what was implemented, what was tested, and what was not tested.

## Save credits

- Make a short plan and estimate the credit cost before building. Wait for the owner's go-ahead.
- One task at a time. Read the files named below instead of exploring the whole repo.
- Reuse what exists. Do not rebuild working parts.

## What exists

| Path | What it is | State |
|---|---|---|
| `cortex/pwa/` | PWA: RTL, offline shell, approval flow, status labels, sealed activity log | Built and tested locally |
| `cortex/pwa/router.js` | validate → local rules → cache → low/high model tier, cost estimate | Built and tested |
| `cortex/worker/` | Cloudflare Worker `/api/route`, the only place that holds the Claude key | Built, tested with a fake model, never run against the live API |
| `cortex/docs/` | architecture, privacy data map, threat model, cost routing, test checklist, App Intent spec, deployment | Written |
| `design-system/` | Chatnow design system: tokens, 28 component previews, 40 icons | Built |
| `app/` | Expo shell (five small apps, seven tools each) | Installs, type-checks and bundles for iOS; never run on a device |

## Not built yet

Supabase (auth and database), R2 file storage, PostHog (non-personal events only), Telegram bot, push sending, Expo port of CORTEX, App Intent «افعلها».

## How to test

```bash
cd cortex
node --test tests/router.test.mjs tests/worker.test.mjs tests/seal.test.mjs   # 18 tests, no key needed
python3 -m http.server 8765 -d pwa                                              # open http://localhost:8765
node tests/e2e.cjs http://localhost:8765 /tmp/shots                             # 19 browser checks (needs Playwright)
```

## Budget

Ceiling: SAR 50,000. Realistic year one: about SAR 4,000 to 6,000. Do not recommend purchases before they are needed. Read `cortex/docs/cost-routing.md` before touching model routing.

## Suggested next tasks, in order

1. Run the three test suites and report the result. No code changes.
2. Run the Worker locally with `wrangler dev` and a test key supplied by the owner, and report the real response.
3. Add Supabase auth behind the Worker. Plan and credit estimate first.
4. Port the PWA shell to Expo, reusing `cortex/pwa/router.js`.

Out of scope for any agent: money movement, tax or identity documents, evading regulators, or bypassing service terms and limits.
