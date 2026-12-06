#!/usr/bin/env bash
# One command to check the whole project. Run from the repo root:  bash tools/verify.sh
# Needs Node 20+ and Python 3. Browser checks need Playwright (set NODE_PATH if it is installed globally);
# without it they are reported as SKIPPED, never as passed.
set -u
cd "$(dirname "$0")/.."
fail=0; skipped=0
step() { printf '\n== %s ==\n' "$1"; }
ok()   { printf 'PASS %s\n' "$1"; }
bad()  { printf 'FAIL %s\n' "$1"; fail=$((fail+1)); }
skip() { printf 'SKIPPED %s\n' "$1"; skipped=$((skipped+1)); }

step "JSON and manifests"
for f in design-system/tokens.json design-system/design-system.json app/package.json app/app.json cortex/pwa/manifest.webmanifest cortex/worker/package.json; do
  python3 -c "import json,sys; json.load(open(sys.argv[1]))" "$f" 2>/dev/null && ok "$f" || bad "$f"
done

step "Unit tests (router, worker, seal): no key or network needed"
node --test cortex/tests/router.test.mjs cortex/tests/worker.test.mjs cortex/tests/seal.test.mjs >/tmp/verify-unit.log 2>&1 \
  && ok "$(grep -E '^# pass' /tmp/verify-unit.log) of $(grep -E '^# tests' /tmp/verify-unit.log | tr -dc 0-9) unit tests" || { bad "unit tests"; tail -20 /tmp/verify-unit.log; }

step "Static checks on artifact pages"
node tools/check-artifacts.mjs && ok "artifact pages" || bad "artifact pages"

step "Expo app type-check"
if [ -d app/node_modules ]; then
  (cd app && npx --no-install tsc --noEmit >/tmp/verify-app.log 2>&1) && ok "app/ type-checks" || { bad "app/ type-check"; head -20 /tmp/verify-app.log; }
else
  skip "app/ type-check (run: cd app && npm install)"
fi

if node -e "require('playwright')" 2>/dev/null; then
  step "Artifact behaviour (browser)"
  node cortex/tests/artifacts.e2e.cjs >/tmp/verify-art.log 2>&1 && ok "$(grep -c '^PASS' /tmp/verify-art.log) artifact checks" || { bad "artifact checks"; grep -E '^FAIL|errors' /tmp/verify-art.log; }

  step "CORTEX PWA end to end (browser)"
  python3 -m http.server 8765 --bind 127.0.0.1 -d cortex/pwa >/dev/null 2>&1 & srv=$!
  sleep 1; mkdir -p /tmp/cortex-shots
  node cortex/tests/e2e.cjs http://localhost:8765 /tmp/cortex-shots >/tmp/verify-e2e.log 2>&1 \
    && ok "$(grep -c '^PASS' /tmp/verify-e2e.log) CORTEX checks" || { bad "CORTEX end-to-end"; grep -E '^FAIL|errors' /tmp/verify-e2e.log; }
  kill "$srv" 2>/dev/null
else
  skip "browser checks (Playwright not found: set NODE_PATH or install it)"
fi

printf '\n'
if [ "$fail" -gt 0 ]; then echo "RESULT: $fail check group(s) FAILED"; exit 1; fi
[ "$skipped" -gt 0 ] && echo "RESULT: all run checks passed; $skipped group(s) SKIPPED" || echo "RESULT: all checks passed"
