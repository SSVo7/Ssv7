# Chatnow app (iOS, Expo)

One app with five small apps inside it. Each small app has seven tools, plus five shared icons that stay visible everywhere. That makes 5 + 5 × 7 = 40 icons, matching `design-system/assets/Icons`.

## The five apps

| App | Tools |
|---|---|
| Projects | home, edit, copy, trash, star, image, calendar |
| Discover | search, filter, link, share, globe, eye, download |
| Account | user, lock, settings, bell, heart, help, upload |
| Navigate | arrow-left, arrow-right, arrow-up, arrow-down, chevron, chevron-left, chevron-down |
| Control | chevron-up, minus, menu, more, updown, clock, refresh |
| Shared (always visible) | close, check, plus, alert, info |

## "افعلها" (do it) button

The Home screen has one large button. It opens the app that holds the tool you tap most. Counts are stored on the device only, in AsyncStorage (`src/assistant.ts`). Nothing is sent to a server. The button stays disabled until you have tapped at least one tool.

"ساعد" in this version is that counter, not an AI. A later version can connect it to Claude through a server function. That needs a backend and an API key, and neither exists yet.

## Run it on iPhone

Requirements: a current Node LTS release, a Mac with Xcode for simulator builds, or an Expo account for cloud builds.

```bash
cd app
npm install
npx expo install --fix      # aligns react, react-native and the Expo modules to SDK 58
npx tsc --noEmit            # type check
npx expo start              # scan the QR code with Expo Go, or press i for the simulator
```

Cloud build and TestFlight, once the Apple Developer account is ready:

```bash
npx eas build --platform ios
npx eas submit --platform ios
```

## Status of this version

**Checked in the cloud environment:**
- `package.json`, `app.json` and `tsconfig.json` parse as valid JSON.
- Every relative import resolves to a file.
- The icon paths come from the design system's own icon set (40 entries).

**Not checked (needs your machine):**
- `npm install`, `expo install --fix` and `tsc --noEmit` have not run. The scaffolder and dependency install were blocked in this session, so the dependency versions in `package.json` are not yet aligned with each other. `expo install --fix` is the first step.
- The app has not run in a simulator or on a device. Layout and touch behavior are unverified.
- The Project Settings screen matches the design tokens by hand. It has not been compared pixel by pixel with the source screenshot.

## What this version does not do

- No accounts, sign-in, or saving of projects. Nothing is persisted except the tool-tap counter.
- No Claude calls, no analytics, no push notifications.
- No payments or store listing. Those need your Apple Developer account, and I can't create or pay for it.

## Design source

Tokens and icons come from `design-system/` at the repo root. The colors in `src/theme.ts` are copied from `design-system/tokens.json` (dark theme). If the design system changes, update `theme.ts` and regenerate `src/icons.ts` from `design-system/assets/Icons`.
