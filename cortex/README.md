# SS.707 CORTEX — Phase 1 (PWA)

Arabic-first, right-to-left PWA for iPhone with one main button, «افعلها». Every command goes through a cost router: validate → local rules → cache → low-cost model → high-capability model, and nothing is sent or changed without approval. **Synthetic data only.**

## Run it locally

```bash
cd cortex
python3 -m http.server 8765 -d pwa     # open http://localhost:8765
```

It works without a server: local rules, tasks, projects and the offline shell all run in the browser. AI calls need the Worker (`docs/deployment.md`).

Try: `احسب ٢٠٠×١٥٪` · `ضريبة 1000` · `التاريخ` · `مهمة: جرد أجهزة التعقيم` · `بحث: IPC` · `حلل خطة التوريد`.

## Tests

```bash
cd cortex
node --test tests/router.test.mjs tests/worker.test.mjs tests/seal.test.mjs   # 18 tests, no key or network needed
node tests/e2e.cjs http://localhost:8765 /tmp/shots          # 19 browser checks (needs Playwright)
```

## Status

| Item | State |
|---|---|
| PWA: RTL, offline shell, manifest, install to Home Screen, approval flow, six quick actions, status labels, Arabic/English | Implemented, tested in headless Chromium |
| Router: validation, personal-data blocks, local rules, cache, tiering, cost estimate | Implemented, tested |
| Worker `/api/route`: CORS, rate limit, re-validation, tier, Claude call, audit log | Implemented, tested with a fake model; **not run against the real API** |
| Sealed activity log: SHA-256 hash chain, verify, copy | Implemented, tested. Tamper-evident on the device; server-side signing not built |
| Web Push | Permission flow and push handler only; sending needs VAPID keys and a server — not set up |
| Supabase, R2, PostHog, Telegram | Not built (planned) |
| Expo / App Intent | Specification only (`docs/app-intent-spec.md`) |
| OpenAI adapter | Not implemented |
| Deployment | Not done |

## Docs

`docs/architecture.md` · `docs/privacy-data-map.md` · `docs/threat-model.md` · `docs/cost-routing.md` · `docs/test-checklist.md` · `docs/app-intent-spec.md` · `docs/deployment.md` · `.env.example`
