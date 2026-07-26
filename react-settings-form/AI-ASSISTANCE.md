# AI-Assisted Development: User Settings Form (React)

This app was built with an AI coding assistant (Claude Code) doing the initial
implementation from a single prompt, followed by manual review and correction
of the generated code. This document covers the required submission pieces:
the prompt used, how AI assisted, and what was manually fixed afterward.

## 1. Prompts used

**Scaffold** (tooling, not AI-generated): `npm create vite@latest react-settings-form -- --template react`, then `npm install`.

**Feature prompt** (given verbatim to the AI assistant in a single request):

> In this Vite React app (src/App.jsx is the entry component), build a
> UserSettingsForm component for a user profile settings page. Fields:
> display name, email, notification frequency (daily/weekly/never), and
> theme (light/dark/system). Validate on submit — required fields, a real
> email format check, and reasonable length limits on the name — and show
> accessible inline error messages. Persist the saved settings to
> localStorage and reload them when the form mounts. Render it from
> App.jsx. Add a few tests for the validation logic.

This is a normal, single-shot prompt of the kind a developer would type in a
real session — not a stripped-down "vague" prompt and not an exhaustively
spec'd one. It names the fields, the validation categories, the persistence
behavior, and asks for tests, but leaves implementation details (file
structure, exact regex, test framework choice, component API) to the AI.

## 2. How AI assisted

From that one prompt, the assistant:
- Chose a file structure (`src/components/UserSettingsForm/`) separating the
  React component, its CSS, and a DOM-free `validation.js` module.
- Wrote all four field validators plus an aggregator (`validateSettings`)
  and wired them into the component's submit handler.
- Implemented the accessibility pattern (`aria-invalid`, `aria-describedby`,
  `role="alert"` on error text, `role="status"` on the save confirmation)
  without being told the specific ARIA attributes to use — it inferred that
  from "accessible inline error messages."
- Picked and installed `vitest` as the only new dependency, added a `test`
  script, and wrote 27 unit tests against the validation module, all passing.
- Verified its own output: ran `npm run build` and `npm test` before
  reporting done, catching zero build errors on the first pass.

This removed essentially all of the boilerplate decision-making (React
project structure, form state wiring, ARIA attribute names, test runner
setup) and produced working, tested code from one message. The commit for
this first pass is `feat(settings-form): add user settings form with
validation and tests` on this branch.

## 3. Manual improvements after reviewing AI-generated code

Reviewing the generated code (not just running its tests) turned up one real
bug the AI's own test suite didn't catch, plus a smaller accessibility gap:

- **Bug: unvalidated enum values from localStorage.** The original
  `loadSavedSettings()` did `{ ...DEFAULT_SETTINGS, ...parsed }` to restore
  settings on mount. This accepts any well-formed JSON object, including one
  where `theme` or `notificationFrequency` holds a value outside the allowed
  set (e.g. `{"theme": "neon"}` — not corrupted JSON, just a bad enum value,
  which the AI's own 27 tests never checked for since they only tested the
  pure validators in isolation, never the load path). The effect: the radio
  group renders with nothing checked, and the user gets a confusing "Please
  select a valid theme" error on their *next* submit for a field they never
  touched. **Fix:** added a `sanitizeSettings(parsed, defaults)` function to
  `validation.js` that falls back to the default per-field when a value is
  the wrong type or fails its enum check, and swapped it into
  `loadSavedSettings`. Added 5 new tests for it, including the exact `"neon"`
  regression case. This is the same bug class I found in a previous,
  separate drill on a plain-JS version of this same feature — a sign it's a
  general blind spot in AI-generated persistence code, not a one-off.
- **Accessibility gap: fieldsets missing `aria-invalid`.** The text inputs
  (`displayName`, `email`) got `aria-invalid={Boolean(errors.field)}`, but the
  two `<fieldset>` radio groups (notification frequency, theme) only got
  `aria-describedby` — inconsistent error signaling between field types.
  **Fix:** added `aria-invalid` to both fieldsets to match.

After these fixes: 32/32 tests pass (`npm test`), and `npm run build`
completes cleanly with no new warnings.

## Verification

- `npm test` → 32 passed (32) — see `src/components/UserSettingsForm/validation.test.js`
- `npm run build` → builds cleanly
- `npm run dev` → server boots and serves the app shell correctly (verified
  via curl against the dev server). **Not independently verified**: a
  rendered-DOM screenshot in an actual browser — this environment has no
  headless-browser tooling installed (no `chromium-cli`, no Playwright
  browsers), and installing one just for a screenshot felt disproportionate
  to this task. The manual code review above traced the JSX render paths and
  label/id/`aria-describedby` wiring by hand instead. If a visual check
  matters for grading, run `npm run dev` and open the printed localhost URL.
