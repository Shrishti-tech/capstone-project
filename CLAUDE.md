# CLAUDE.md

## Tech Stack
- HTML
- CSS
- JavaScript

## Coding Conventions
- Use meaningful variable names.
- Keep code clean and readable.
- Write modular code.
- Follow Conventional Commits.

## Project Rules (learned from the round1-vague-prompt vs. round2-precise-prompt drill — see WORKFLOW.md)
- Any form must validate on submit: block the save, mark invalid fields with
  `aria-invalid="true"`, link an inline error via `aria-describedby`, and move
  focus to the first invalid field. A form with `novalidate` set and no JS
  validation behind it (as happened in `round1-vague-prompt`) is a bug, not a draft.
- Validation/business logic goes in its own DOM-free module (no `document`/`window`
  access in the function bodies) so it can run under `node:test` without a browser
  or extra dependencies. UI wiring code (DOM queries, event listeners) stays out
  of that module.
- When code reads back previously stored data (`localStorage`, etc.), validate it
  against the full contract — type *and* allowed values — not just "did `JSON.parse`
  succeed." A well-formed but semantically invalid stored value (e.g. an enum field
  holding a value outside its allowed set) must still fall back to a safe default;
  cover this with a test case distinct from the "malformed JSON" case.
- A short, one-line feature request ("add a settings form") does not waive the
  rules above — treat them as standing requirements to check against even when
  the prompt doesn't spell them out.