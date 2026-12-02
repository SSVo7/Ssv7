# Test checklist

## Automated (run in the cloud session, 2026-12-02)

| Suite | Command | Result |
|---|---|---|
| Router unit tests (7) | `node --test tests/router.test.mjs` | Pass |
| Worker tests with a fake model (7) | `node --test tests/worker.test.mjs` | Pass |
| Sealed log tests (4) | `node --test tests/seal.test.mjs` | Pass |
| Browser end-to-end, iPhone 13 profile (19 checks) | `python3 -m http.server 8765 -d pwa` then `node tests/e2e.cjs http://localhost:8765 <shots-dir>` | Pass, no console errors |

The end-to-end run covers: RTL default, no horizontal overflow, six quick actions, local arithmetic and VAT, national-ID block, task creation with approval, AI preview with model and cost, "no server" block, an approved AI call against a mocked Worker, cache hit with no second call, files sheet, activity log without command text, English/LTR switch, and an offline reload through the service worker, and the sealed log: verifies intact, then detects an edit made directly in storage.

## Not tested yet

- [ ] The Worker against the real Claude API (needs `ANTHROPIC_API_KEY`; `@anthropic-ai/sdk` not installed in the cloud session).
- [ ] `wrangler dev` / deploy.
- [ ] On a real iPhone: Add to Home Screen, standalone launch, safe areas, notification permission and a test notification (iOS 16.4+).
- [ ] VoiceOver reading order in Arabic.
- [ ] Safari's storage eviction after 7 days of no use (localStorage can be cleared).

## Manual pass on iPhone

1. Open the deployed URL in Safari → Share → Add to Home Screen. Launch from the icon: no Safari bars.
2. Type `احسب ٢٠٠×١٥٪` → «افعلها» → `LOCAL`, `= ٣٠`.
3. Type a 10-digit number starting with 1 → `BLOCKED`.
4. Settings → server URL → a question → approve → `DONE`; ask again → `CACHED`.
5. Airplane mode → relaunch → the app opens and local rules still work.
6. Settings → «تفعيل الإشعارات» → allow → a test notification appears.
