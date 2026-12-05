# Deployment instructions

**Nothing has been deployed.** These steps are for when you decide to. Each one needs your Cloudflare and Anthropic accounts.

## 1. Worker (API)

```bash
cd cortex/worker
npm install
cp wrangler.toml.example wrangler.toml      # set ALLOWED_ORIGIN to the PWA's exact URL
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY   # paste the key when asked; it never goes in a file
npx wrangler deploy
```

For local development, put the same keys in `worker/.dev.vars` (never committed) and run `npx wrangler dev`.

Then set a monthly spend limit for the key in the Anthropic Console.

## 2. PWA (static files)

The `cortex/pwa/` folder is the whole site; no build step.

```bash
npx wrangler pages deploy cortex/pwa --project-name ss707-cortex
```

Open the PWA → «إعدادات» → set the server URL to the Worker URL (`https://…workers.dev`) → «حفظ».

## 3. Release checklist

- [ ] `ALLOWED_ORIGIN` equals the PWA URL exactly (scheme, host, no trailing slash).
- [ ] The key is a Worker secret, not a `[vars]` entry.
- [ ] Bump `CACHE` in `pwa/sw.js` (for example `cortex-shell-v2`) so phones pick up the new files.
- [ ] Run the three test suites in `docs/test-checklist.md`.
- [ ] Still synthetic data only.
