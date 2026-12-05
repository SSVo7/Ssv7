# App Intent specification — «افعلها» (Phase 2, not built)

Goal: run CORTEX's main action from Siri, Spotlight, Shortcuts, and the Action Button (iPhone 15 Pro and later), without opening the app first.

## Intent

| Field | Value |
|---|---|
| Type | `AppIntent` named `DoItIntent` |
| Title | «افعلها» / "Do it" |
| Parameter | `command: String` (optional; when empty, open the app on the command field) |
| Parameter | `project: ProjectEntity` (optional; defaults to the current project) |
| Result | Dialog with the status label and a short result |
| Opens app | Only when approval is needed or the command is empty |

## Behaviour

1. Run `validate` and `localRules` on the device (same logic as `pwa/router.js`, ported or shared).
2. `LOCAL` result → return it in the dialog. No network.
3. A cached answer → return it.
4. A data change or an AI call → do **not** run it from the intent. Open the app on the preview so the user approves there. A single button never runs a model call or a change blindly.

## App Shortcut

Provide one `AppShortcutsProvider` entry with Arabic and English phrases, for example «افعلها في CORTEX» and "Do it in CORTEX", so it shows in Shortcuts and can be assigned to the Action Button.

## Prerequisites

- Expo project with a native module or a config plugin for App Intents (Swift). Expo Go cannot run custom App Intents; this needs a development build through EAS.
- Apple Developer Program membership for device builds and TestFlight.
- Shared design tokens: the CORTEX palette in `pwa/styles.css` (`--bg`, `--accent`, `--on-accent`).

## Note on `app/`

`app/` in this repo is the earlier Chatnow Expo shell with a different palette. It is a starting point for the Expo setup, not the CORTEX port.
