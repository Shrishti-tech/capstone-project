# WORKFLOW: Vague vs. Precise Prompting — Settings Form Drill

**Feature:** a user settings form with validation (display name, email, notification
frequency, theme), persisted to `localStorage`.
**Branches:** `round1-vague-prompt` (3 files, 248 lines) vs. `round2-precise-prompt`
(7 files, 794 lines, includes `test/validation.test.js`).

## Round 1 — one lazy sentence
Prompt: *"Add a settings form to my project."* No file references, no constraints,
output accepted as-is.

The result renders and looks fine, but has zero validation. `settings.html` sets
`novalidate` on the `<form>` — explicitly disabling the browser's native email
check — and `settings.js`'s `handleSubmit` reads the form and calls
`localStorage.setItem()` immediately with no checks in between. Submitting an
empty form, or `"notanemail"` in the email field, saves silently with no error
shown. There are no `aria-invalid` or `aria-describedby` attributes anywhere,
and no error-message elements exist in the markup at all — an assistive-tech
user gets no signal that anything is wrong. There's also no length/whitespace
handling on display name. None of this is surprising: the prompt never asked
for validation, so there was nothing to build.

## Round 2 — precise spec + plan + tests
Prompt referenced `CLAUDE.md`/`README.md`, gave field-by-field validation rules,
7 explicit edge cases (whitespace-only name, 2/50-char boundaries, 1/51-char
rejects, malformed emails, missing frequency, reload repopulation, corrupted
storage), accessibility contract, and a required explore→plan→code→test loop.

Result: validation logic lives in a DOM-free `js/validation.js`, dual-loaded
for the browser and for Node so it's testable; `test/validation.test.js` has
9 `node:test` cases, all passing (`node --test`, 9/9, verified independently,
not just taken on the agent's word). `app.js` wires `aria-invalid`,
`aria-describedby`, a `role="alert"` error summary, focus-to-first-invalid-field,
and clears only the fixed field's error on resubmit — all per spec.

**AI mistake I caught that its own tests missed:** `storage.js`'s
`parseStoredSettings` (lines 34-39) type-checks each stored field as a string
but never validates `theme`/`frequency` against their allowed enum values. If
`localStorage.userSettings` ever holds a well-formed JSON object with, say,
`theme: "banana"` (not malformed JSON — the one case the tests do cover —
just semantically invalid), `setCheckedThemeValue` in `app.js` finds no
matching radio and leaves the whole theme group unchecked. The user then hits
a "Theme is required" error on next submit for a field they never touched.
This only surfaced from manually tracing the prefill path, not from running
the test suite — a reminder that a written edge-case list is only as good as
what it enumerates, and someone still has to review beyond it.

## Review effort & time
Round 1 finished in ~76s / 11 tool calls but needed a full manual code read to
discover it silently does nothing on bad input — that gap wouldn't surface
until a real user hit it. Round 2 took ~3x longer (~216s / 19 tool calls) and
still needed one manual trace to find the enum-validation gap above, but
arrived with passing tests and no other defects found in review. Round 1's
speed is illusory: shipping it would require a second full prompting round to
add the validation it's missing, which erases the head start entirely.
