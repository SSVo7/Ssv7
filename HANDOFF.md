# HANDOFF — project state for any agent or tool

This file is the single source of truth for where the project stands. Read it first, keep it true, and append to the changelog (section 10) every time you stop.

## 1. Stop protocol

When the owner says **"stop here"** (or you are about to hand over):

1. Run `bash tools/verify.sh`. If Playwright is missing, set `NODE_PATH` to where it is installed. Do not hand over a red build.
2. Update sections 3, 5, 7, 8 and 9 so they match reality. Never write "done" for something you did not test.
3. Append one entry to section 10: date, what changed, what was tested, what was not, next step.
4. Commit on the working branch and push. Never push to `main`. Open or update the pull request.
5. Tell the owner the branch, the commit, and the single next step.

When you **start**: read this file and `MANUS.md` (rules), run `bash tools/verify.sh`, and confirm the baseline in section 4 before changing anything.

## 2. Owner goals, as stated

- An Arabic-first, right-to-left assistant for iPhone with one main button, «افعلها». A helper named «ساعد» that adapts locally to how it is used.
- A dark design system (Chatnow), measured from one screenshot, then extended.
- Training packages as a business: SAR 15,000 for six people, SAR 60 per extra person, small services from SAR 500, aiming for SAR 500 to 30,000 income per month.
- A funding or claims application of about 200,000 (type, authority and currency not stated), with all letters prepared by one button.
- A technical budget ceiling of SAR 50,000 (later 70,000). Realistic first-year cost is SAR 4,000 to 6,000.
- Devices in play: iPhone 14 Pro Max, iPad Pro 2024, Galaxy A23, a Mac. Network idea: Starlink plus 5G with failover, five to seven screens.
- Seven "engines" the owner listed: ChatGPT, Manus (execution, first priority), Perplexity (research), Higgsfield or Runway (video), Canva or Slides (decks), Taskade (organising), SS VO7 Lawyer (legal protection; software cannot replace a licensed lawyer).
- Medical side (infection-prevention initiative): camera algorithms, night vision, flash, rhythm classification (shockable or not), and a program that reads lab results by patterns. **None of these files exist in this repo or were found in this session**; see sections 5 and 8.
- Not wasting credit: plan and estimate first, one task at a time, use free tiers before paying.
- The owner moves between tools. This file and `tools/verify.sh` exist so quality does not drop at each move.

## 3. What exists

| Item | Where | State | How it was verified |
|---|---|---|---|
| Chatnow design system: tokens (dark, light, high contrast), 28 component previews, 40 icons, RTL | `design-system/` | Built | JSON validity; previews rendered in Chromium; contrast computed for every pair |
| CORTEX PWA: RTL, offline shell, approval flow, six quick actions, status labels, sealed activity log | `cortex/pwa/` | Built | 19 browser checks, 11 unit tests (router 7, seal 4) |
| Cost router: validate, local rules, cache, low or high model tier, cost estimate | `cortex/pwa/router.js` | Built | 7 unit tests |
| Worker `/api/route`: only holder of the Claude key, re-validates, picks the tier | `cortex/worker/` | Built, **never run against the live API** | 7 tests with a fake model |
| Docs: architecture, privacy map, threat model, cost routing, test checklist, App Intent spec, deployment | `cortex/docs/` | Written | n/a |
| Chatnow teaser plus working Project Settings preview, Arabic and English | `artifacts/chatnow-teaser.html` | Built | 4 browser checks |
| Training-package sales demo (synthetic numbers) | `artifacts/sales-demo.html` | Built | 2 browser checks |
| Letters generator (funding, application cover, claim notice, authorization) plus task board | `artifacts/letters-generator.html` | Built | 4 browser checks |
| Idea lab: compiled spec, rhythm-classification simulation, dark-image enhancement | `artifacts/idea-lab.html` | Built | 8 browser checks |
| Four-view converter for a Pepper's-ghost pyramid: any image or video, or a built-in rotating demo, drawn as four copies on black; size and distance sliders; flip; fullscreen. Local only, no WebGL | `artifacts/four-view-hologram.html` | Built | 8 browser checks, including that the top of every copy points outward and that flip inverts it (marker image) |
| Fraud-awareness teaser: three escalating scenarios, answers unlock after the third, local video slot, CSS 3D (no WebGL, no AI calls) | `artifacts/fraud-guard-teaser.html` | Built | 9 browser checks, including answers hidden until the third and reduced-motion |
| Strategies, all in one place (Arabic) | `STRATEGIES.md` | Written | n/a |
| Expo shell: five small apps, seven tools each, five shared icons | `app/` | Dependencies install, `tsc` passes, iOS bundle builds; **never run in a simulator or on a device** | `npm install`; `tsc --noEmit` on 10 files with a negative control; `expo export --platform ios` (730 modules, 1.7 MB Hermes bundle) |
| Verifier | `tools/verify.sh`, `tools/check-artifacts.mjs` | Built | Runs green |
| Pull request | `SSVo7/Ssv7` #1 | Merged into `main` by the owner on 2026-12-05 | n/a |

The `artifacts/*.html` files are page fragments (a title, a style block and a body, no `<html>`), written for the claude.ai artifact viewer. To open one locally: `python3 tools/wrap.py artifacts/letters-generator.html > /tmp/page.html`. Published copies are private to the owner's account; the sources here are the portable copies.

## 4. Quality gate (baseline; do not let it go down)

Run `bash tools/verify.sh`. Baseline on 2026-12-05:

- 6 JSON and manifest files parse.
- 18 unit tests pass (router 7, worker 7, seal 4).
- 6 artifact pages compile, have a title, and use no `innerHTML`.
- 35 artifact behaviour checks pass.
- 19 CORTEX end-to-end checks pass with no console errors.
- `app/` type-checks: `cd app && npm install && npx tsc --noEmit` (verify.sh runs it when `app/node_modules` exists).

Standing rules for every change:

- No horizontal scroll at 390 px width, in Arabic and in English.
- Text contrast at least 4.5:1 (7:1 in the high-contrast theme); marks that carry meaning at least 3:1. The one known miss is the measured placeholder pair in the dark theme (2.4:1), documented in `design-system/tokens.json`.
- Status is never colour alone.
- User text goes in through `textContent` or DOM nodes, never `innerHTML`.
- Any AI call or data change waits for the user's approval.
- Report **implemented / tested / not tested / blocked** for every change.

## 5. Measured numbers (rhythm simulation, `artifacts/idea-lab.html`)

Synthetic signals from the page's own generator, rule-based classifier, evaluation on seeds different from the calibration seeds, 200 samples per rhythm. Noise is relative to R-wave amplitude 1.

| Noise | Sensitivity (shockable) | Specificity (non-shockable) |
|---|---|---|
| 0 | 91% | 100% |
| 0.03 | 92.5% | 100% |
| 0.05 | 92.8% | 99.9% |
| 0.10 | 92.8% | 75.4% (a flat line plus noise is mistaken for VF) |
| 0.30 | 94.8% | 71.1% |
| 0.50 | 94.8% | 59% |

VF alone is found in 82 to 86% of cases at low noise. These numbers are optimistic: the generator and the classifier were written together and never saw a real recording. The simulation is educational and is **not a medical device**; nothing here may guide a decision about a patient. A clinical product needs real annotated data, clinical validation and approval from the regulator (SFDA in Saudi Arabia). There is no such thing as 100% accuracy; a regression guard in `cortex/tests/artifacts.e2e.cjs` fails the build if the simulation ever claims perfect sensitivity.

The image tool is software brightening and denoising of an existing photo. It is not night vision and cannot recover detail the sensor did not capture. Camera and flash cannot be used from inside a claude.ai artifact.

## 6. Decisions and constraints

- Phase 1 is a PWA; Expo and TestFlight come after it is stable. Local rules before any model call.
- The Claude key lives only in a Worker secret. Default models: `claude-haiku-5-5` (low tier), `claude-sonnet-5-5` (high tier).
- Synthetic data only. No patient, employee, national-ID or financial-account data anywhere. Health data is sensitive under the Saudi PDPL, and none of the planned services stores data inside the Kingdom by default.
- The activity log is a SHA-256 hash chain: tamper-evident on the device, not tamper-proof. Proof to a third party needs a server-side signature (not built).
- Subscriptions: free tier first, annual billing (about 17% cheaper per third-party sources), real family plans only for real family. No shared accounts, no region switching to dodge pricing.
- **Will not be built, by anyone:** money laundering or hiding the source of funds; generated tax numbers or identity documents; exploiting vulnerabilities or limits; evading regulators or banking controls; any claim of 100% accuracy; use of an unapproved device on a real patient.
- Nobody can guarantee that a funding application is approved. The letters tool fills templates from the owner's real data and shows missing fields as `[اكتب: ...]`; it never invents names, numbers or references.

## 7. Not verified or not built

- Worker against the real Claude API; `wrangler dev`; any deployment.
- The PWA on a real iPhone: Home Screen install, notifications, VoiceOver.
- `app/`: a simulator or device run (layout, touch, RTL). `npx expo install --fix` was not run; versions were corrected by hand from the npm registry after a first install failed.
- Supabase, R2, PostHog, Telegram, push sending, the Expo port of CORTEX, the App Intent.
- No authentication on the Worker yet.
- Prices of Perplexity and Manus plans come from third-party pages and conflict with each other; check the official pages before paying.

## 8. Inputs missing from the owner

- The claims file («ملف المطالبات»).
- The camera algorithms, night-vision and flash work, the shockable-rhythm program and the lab-reading program the owner remembers. They may be in the owner's ChatGPT history; if pasted or uploaded, review them against section 5 before adding.
- What the 200,000 is (grant, financing, tender, claim), the authority, the currency and its conditions.
- The recipient names for the letters.

## 9. Next steps, in order

1. Run `bash tools/verify.sh` and confirm section 4.
2. Run the Worker with `wrangler dev` and a test key supplied by the owner; record the real response.
3. Run `app/` on the owner's iPhone with Expo Go (or a simulator) and record what breaks: layout, touch, Arabic.
4. Add Supabase auth behind the Worker. Plan and credit estimate first.
5. Port the PWA shell to Expo, reusing `cortex/pwa/router.js`.
6. Merge anything the owner brings from other tools, with tests, before widening the scope.

## 10. Changelog (append only, newest last)

- **2026-12-05, Claude (cloud session).** Created this handoff. Copied the four artifact sources into `artifacts/`, added `tools/verify.sh`, `tools/check-artifacts.mjs`, `tools/wrap.py` and `cortex/tests/artifacts.e2e.cjs`. Tested: full verifier green (see section 4). Not tested: items in section 7. Next: step 2.
- **2026-12-05 (later), Claude (cloud session).** The owner merged PR #1 into `main`. Continued on `main`: the first `npm install` in `app/` failed because two dependency versions in `package.json` were wrong (my earlier mistake: `expo-status-bar` and `@react-native-async-storage/async-storage` had swapped numbers). Fixed from the registry (`expo ~58.1.1`, `expo-status-bar ~58.0.5`, async-storage `^3.1.1`, `react-native-safe-area-context ^5.11.1`, `@types/react ^19.3.3`). Tested: install works (498 packages); `tsc --noEmit` is clean on 10 files and catches an injected error; `expo export --platform ios` bundles 730 modules. Added the type-check to `tools/verify.sh`. Not tested: any run on a device or simulator. Next: step 3.
- **2026-12-06, Claude (cloud session).** Added `artifacts/fraud-guard-teaser.html` (fraud-awareness simulation teaser) and `STRATEGIES.md`. The owner asked for a simulation of "loopholes"; declined to build tools to exploit vulnerabilities or limits and built the awareness simulation instead. `svguard.com` was opened: it is SOVEREIGN™, a Nigerian electoral platform belonging to someone else, so it is not copied. Tested: 9 new browser checks; full verifier below. Not tested: a real video in the slot (a placeholder blob was used), a real iPhone.
- **2026-12-07, Claude (cloud session).** PR #2 was merged by the owner. Added `artifacts/four-view-hologram.html`, the cheap route to a hologram-style demo (a Pepper's-ghost pyramid is an optical illusion, not a true hologram). Tested: 8 browser checks, including orientation of the four copies with a marker image. Not tested: a physical pyramid. Sources disagree on which end of the pyramid sits on the screen; the page's default (top of each picture pointing outward, narrow end on the screen) follows the optics, and the Flip button covers the opposite case. Next: the owner's first physical test decides the default; or the source checklist for NEO-GUARD.
