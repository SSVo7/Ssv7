# Threat model (Phase 1)

Assets: the Claude API key, the API budget, and user trust that nothing is sent without approval.

| Threat | Control in this build | Status |
|---|---|---|
| API key leaks from the client | Key exists only as a Worker secret (`wrangler secret put`). The PWA has no key and no SDK. | Built |
| Other sites call the Worker and spend the budget | `ALLOWED_ORIGIN` allow-list; requests from other origins get 403. | Built, tested |
| Request flooding | Per-IP limit (default 20/min) and an 8 KB body cap. The limiter is per Worker isolate, so it is best-effort. | Built, tested. A strict limit needs a Durable Object or KV. |
| Client bypasses its own checks | The Worker re-validates, refuses work local rules can do, and picks the tier itself; a client asking for `low` cannot force it. | Built, tested |
| Personal or medical data sent to a model | Pattern blocks in both client and Worker; synthetic-data warning in the UI. | Built, tested. Pattern-based, not complete. |
| Code injection through calculations | Hand-written arithmetic parser; no `eval` or `Function`. | Built, tested |
| XSS through user text | All user text is set with `textContent` / DOM nodes, never `innerHTML`. | Built |
| Sending without consent | Every AI call and every data change waits for «موافقة وتنفيذ». | Built, tested |
| Someone edits or deletes past actions to hide them | Activity log is a SHA-256 hash chain (`pwa/seal.js`); «تحقق من الختم» reports the first broken entry. Tamper-evident on the device, not tamper-proof: whoever controls the device can rebuild the whole chain. Anchoring the chain head on the server with a signature is the next step. | Built, tested |
| Prompts leaking into logs or analytics | Activity log and Worker logs hold status, route, model and token counts only. Analytics is not wired. | Built, tested (activity log) |
| Model refuses or is overloaded | `refusal` maps to `BLOCKED`; Sonnet uses the server-side fallback; upstream errors map to 502 with nothing cached. | Built, tested with a fake model |
| Stale offline shell after an update | Versioned cache name (`cortex-shell-v1`); old caches deleted on activate. Bump the name on each release. | Built |

## Known gaps

- No authentication: anyone on an allowed origin can use the Worker within the rate limit. Add Supabase Auth before sharing the URL widely.
- No server-side audit store; Worker logs are the only record.
- The rate limiter resets when Cloudflare starts a new isolate.
