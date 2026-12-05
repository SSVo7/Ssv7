Chatnow is a rounded, touch-first UI kit for settings sheets on iOS-sized screens. It uses the system font, one purple accent and soft pill shapes. The core values were measured from one source: a 1125 × 2436 screenshot of the Project Settings sheet at 3 px per point (375 pt wide). That screenshot is dark, so the **Dark** theme is the source of truth. **Light** and **High contrast** are added themes, derived to match, and every value in them is a choice, not a measurement.

## Content fundamentals

- Title Case for the sheet title and section headings (`Project Settings`, `General`, `Search Preview`).
- Field labels are plain nouns (`Project Title`, `Project Language`) and double as placeholders when empty.
- Helper text is one or two plain sentences that say what a value is used for: "The information you add here will be used for SEO and social sharing."
- The primary action is one word: `Save`. Dismiss is an icon.
- Status is always a word as well as a color: Success, Error, Warning. No emoji, no exclamation marks.

## Visual foundations

- **Surfaces.** Build every screen on `surface-sheet`. Put fields, rows, lists, toasts and dialogs on `surface-field`. Round buttons and avatars take `surface-control`. Do not stack three grey levels in one region.
- **Text.** Set text in `body` with `ink`. Helper text uses `helper` with `ink-muted`. Placeholder text uses `ink-placeholder`; in Dark the pair is 2.4:1 (a measured source pair), so never put information a user must read in a placeholder.
- **Accent.** `accent` is the one hue: the Save pill and nothing else decorative. A control that is switched on or filled (switch, slider) uses `control-on`, which is lighter in Dark so it holds 3:1 against `surface-field`.
- **Shape.** Rows are 52 px (`size-row`) with `radius-field` (26 px), so single-line rows are pills. The text area, list, toast and search card use the same radius. The sheet's top corners and the Dialog use `radius-sheet` (38 px). Buttons, the switch and badges use `radius-full`.
- **Spacing.** 16 px side gutter (`space-4`), 8 px between stacked rows (`space-2`), 18 px inside a row (`space-inset`), 40 px between sections (`space-10`).
- **Depth.** No shadows and no gradients. Depth comes from the three surface steps. A Dialog sits over an `overlay` scrim.
- **Knob.** The switch knob and slider thumb are a 37 × 24 pill in `knob`: white in Dark and Light, black in High contrast.
- **Search preview.** A white `serp-surface` card imitates a search result in a fixed light palette. It is the only surface that stays light in Dark.

## Themes

- **Dark** (source): ground `#1c1c1e`, rows `#2c2c2e`, accent `#5050ba`.
- **Light** (added): iOS-style grouped light surfaces, `#f2f2f7` sheet and white rows, same accent. Text meets 4.5:1 on its surface.
- **High contrast** (added): black ground, every surface set apart by a 1 px solid `border` (3:1 or better), all text at 7:1 or better, a lighter accent with black text, and a yellow focus ring. Set `data-theme="hc"` on a container to use it; `data-theme="light"` for Light.
- Status colors are color-blind-safe: success is a sky or deep blue and danger a vermillion, never green against red, and each carries a word or icon too.

## Typography

The source uses the iOS system font (SF Pro). No font file ships here; the `sans` family stacks `-apple-system` and `SF Pro` first, then system fallbacks. Sizes are 1:1 with CSS px: 17 body and nav title, 20 section headings, 13 helper text, 15 for preview meta lines. Semibold (600) for nav title, headings, button labels, badge text and the selected tab; regular elsewhere.

## Right-to-left

The source sheet has a right-to-left layout setting, so every component is built with logical properties. Set `dir="rtl"` on a container (or `<html>`) and the NavBar's close and Save swap sides, rows mirror, the switch knob and slider fill start at the right, and the list chevron flips. Translate copy through props (`saveLabel`, `closeLabel`, `label`). The previews for NavBar, SelectRow and ToggleRow show Arabic examples. Keep the same type sizes in Arabic; do not add letter-spacing.

## States

- **Hover.** Buttons, rows that are buttons and list items brighten 12%.
- **Pressed.** Buttons darken 12%.
- **Focus.** Keyboard focus draws a 2 px `focus-ring` with a 2 px gap on every interactive component. It is 3:1 or better on `surface-sheet` and `surface-field` in every theme.
- **Disabled.** 50% opacity; no hover or press.
- **Motion.** Only the switch knob slides (0.2 s). All motion stops under `prefers-reduced-motion`.

## Iconography

Forty line icons drawn with a 2 px round stroke on a 20 px grid (full list in the Icons group). They are close drawings of the glyphs seen in the source, not copies of system icons; the files are in the Icons group and `Chatnow.Icon` draws the same paths in `currentColor` so they follow the theme. No emoji. There is no logo in the source, so the name is set in plain type.

## Components

Actions: `Button`, `IconButton`. Navigation: `NavBar`, `Tabs`, `Menu`. Inputs: `TextField` (with `error`), `TextArea`, `SearchField`, `SelectRow`, `ToggleRow`, `Checkbox`, `RadioGroup`, `Stepper`, `Slider`, `SegmentedControl`. Content: `SectionHeading`, `HelperText`, `SearchPreview`, `List`, `Avatar`, `EmptyState`. Feedback: `Toast`, `Dialog`, `BottomSheet`, `Badge`, `ProgressBar`, `Tooltip`, `Skeleton`.

From the source screenshot: NavBar, Button, IconButton, SectionHeading, TextField, TextArea, SelectRow, ToggleRow, HelperText, SearchPreview. Added to complete the kit: all the others.

Load `components/bundle.css` and `components/bundle.js` after `tokens.css`; components read `window.Chatnow` and need React 18.

## Screens and patterns

Five screens are rebuilt from components in three variants each (Dark LTR, Light RTL in Arabic, High contrast): `ScreenProjectSettings` (the source screen), `ScreenProjectList`, `ScreenEmpty`, `ScreenConfirm`, `ScreenError`. Four live patterns show behavior: `PatternForm` (validate on Save), `PatternLoading` (skeleton then rows), `PatternSearchList` (filter with an empty state), `PatternTabs`.

## Copy and paste

```jsx
const { NavBar, SectionHeading, TextField, SelectRow, ToggleRow, HelperText, Toast } = window.Chatnow;

<div className="cn-sheet" data-theme="dark" dir="ltr">
  <NavBar title="Project Settings" onClose={close} onSave={save} />
  <div style={{ padding: '0 16px', display: 'grid', gap: 8 }}>
    <SectionHeading>General</SectionHeading>
    <TextField id="title" placeholder="Project Title" value={title} onChange={e => setTitle(e.target.value)}
               error={showErrors && !title ? 'Enter a project title.' : undefined} />
    <SelectRow label="Project Language" value="English" onClick={openPicker} />
    <ToggleRow label="Right-to-left layout" checked={rtl} onChange={setRtl} />
    <HelperText>Changes the layout for RTL languages like Arabic</HelperText>
  </div>
</div>
```

```jsx
<Dialog title="Delete project?" primaryLabel="Delete" secondaryLabel="Cancel" onPrimary={del} onSecondary={close} onClose={close}>
  This removes the project and its settings. You cannot undo this.
</Dialog>
<Toast status="success">Your changes are live.</Toast>
<SearchField value={q} onChange={e => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search projects" />
```

Wrap the app in an element with the `cn-sheet` class, or set `background: var(--surface-sheet)` and `color: var(--ink)` on it. Switch themes with `data-theme="light"` or `"hc"`; switch direction with `dir="rtl"`.

## Accessibility

- **Contrast.** Every text pair is checked in all three themes: 4.5:1 for text (7:1 in High contrast) and 3:1 for marks that carry meaning (outlines, focus rings, switch and slider fills, error edges). The only failing pair is the measured source placeholder in Dark.
- **Targets.** Interactive elements are at least 44 px tall (the 32 px round buttons inside Stepper, Toast and BottomSheet are secondary controls next to a larger row).
- **Focus.** Every interactive component shows a 2 px `focus-ring` with a 2 px gap. `Dialog`, `BottomSheet` and `Menu` close on Escape; `Menu` moves with the up and down arrows and takes focus on open; `RadioGroup` moves selection with the arrow keys and keeps one radio in the tab order; `Tooltip` appears on focus and hides on Escape.
- **Roles.** `role="switch"`, `checkbox`, `radiogroup`/`radio`, `tablist`/`tab`, `dialog` with `aria-modal`, `menu`/`menuitem`, `progressbar` with `aria-valuenow`, `tooltip`, `alert` for errors, `status` for other toasts. Icon-only buttons need a `label`.
- **Color is never alone.** Status is a word plus an icon; a selected tab has an underline; a checked box has a check; an error field has an alert icon and a sentence.
- **Motion.** Only the switch knob slides; it stops under `prefers-reduced-motion`. `Skeleton` and `ProgressBar` do not animate.

### Contrast results

| Pair | Kind and floor | Dark | Light | High contrast |
|---|---|---|---|---|
| `ink` on `surface-sheet` | text (4.5:1; 7:1 text in High contrast) | 17.0:1 pass | 18.8:1 pass | 21.0:1 pass |
| `ink` on `surface-field` | text (4.5:1; 7:1 text in High contrast) | 13.9:1 pass | 21.0:1 pass | 21.0:1 pass |
| `ink` on `surface-control` | text (4.5:1; 7:1 text in High contrast) | 11.3:1 pass | 16.7:1 pass | 17.0:1 pass |
| `ink-muted` on `surface-sheet` | text (4.5:1; 7:1 text in High contrast) | 5.9:1 pass | 5.7:1 pass | 13.8:1 pass |
| `ink-placeholder` on `surface-field` | placeholder (4.5:1; 7:1 text in High contrast) | 2.4:1 FAIL | 5.1:1 pass | 9.5:1 pass |
| `on-accent` on `accent` | text (4.5:1; 7:1 text in High contrast) | 6.6:1 pass | 6.6:1 pass | 8.4:1 pass |
| `on-ink` on `ink` | text (4.5:1; 7:1 text in High contrast) | 17.0:1 pass | 18.8:1 pass | 21.0:1 pass |
| `on-success` on `success` | text (4.5:1; 7:1 text in High contrast) | 9.1:1 pass | 5.2:1 pass | 12.9:1 pass |
| `on-danger` on `danger` | text (4.5:1; 7:1 text in High contrast) | 5.4:1 pass | 5.5:1 pass | 10.0:1 pass |
| `on-warning` on `warning` | text (4.5:1; 7:1 text in High contrast) | 9.3:1 pass | 5.8:1 pass | 14.6:1 pass |
| `control-on` on `surface-field` | mark (3:1; 7:1 text in High contrast) | 4.0:1 pass | 6.6:1 pass | 5.2:1 pass |
| `control-on` on `surface-sheet` | mark (3:1; 7:1 text in High contrast) | 4.9:1 pass | 5.9:1 pass | 5.2:1 pass |
| `ink-muted` on `surface-field` | mark (3:1; 7:1 text in High contrast) | 4.9:1 pass | 6.3:1 pass | 13.8:1 pass |
| `focus-ring` on `surface-sheet` | mark (3:1; 7:1 text in High contrast) | 17.0:1 pass | 18.8:1 pass | 14.9:1 pass |
| `focus-ring` on `surface-field` | mark (3:1; 7:1 text in High contrast) | 13.9:1 pass | 21.0:1 pass | 14.9:1 pass |
| `danger` on `surface-field` | mark (3:1; 7:1 text in High contrast) | 3.6:1 pass | 5.5:1 pass | 10.0:1 pass |
| `knob` on `control-on` | mark (3:1; 7:1 text in High contrast) | 3.5:1 pass | 6.6:1 pass | 5.2:1 pass |
| `serp-title` on `serp-surface` | text (4.5:1; 7:1 text in High contrast) | 12.8:1 pass | 12.8:1 pass | 12.8:1 pass |
| `serp-url` on `serp-surface` | text (4.5:1; 7:1 text in High contrast) | 7.1:1 pass | 7.1:1 pass | 7.1:1 pass |
| `serp-snippet` on `serp-surface` | text (4.5:1; 7:1 text in High contrast) | 7.6:1 pass | 7.6:1 pass | 7.6:1 pass |

## Do not

- Do not use `accent` for links, borders, tabs, icons or large fills; it marks one primary action and `control-on` marks an on state.
- Do not use `ink-placeholder` for text a user must read, and do not put instructions in a placeholder.
- Do not signal status with color alone, or use green against red.
- Do not add shadows, gradients, emoji or decorative borders. In High contrast the `border` token already sets surfaces apart.
- Do not use physical `left` and `right` in new CSS; use logical properties so RTL works.
- Do not put two primary buttons on one sheet, or more than two actions in a `Dialog`.
- Do not animate skeletons or progress for unknown durations.
- Do not edit the measured Dark values to match Light or High contrast; add to those themes instead.

## Icon names

`alert`, `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up`, `bell`, `calendar`, `check`, `chevron`, `chevron-down`, `chevron-left`, `chevron-up`, `clock`, `close`, `copy`, `download`, `edit`, `eye`, `filter`, `globe`, `heart`, `help`, `home`, `image`, `info`, `link`, `lock`, `menu`, `minus`, `more`, `plus`, `refresh`, `search`, `settings`, `share`, `star`, `trash`, `updown`, `upload`, `user`. Draw them with `Chatnow.Icon name="..."` (in `currentColor`) or use the SVG files in the Icons group.
