"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateDisplayName,
  validateEmail,
  validateFrequency,
  validateSettingsForm
} = require("../js/validation.js");

const { parseStoredSettings, DEFAULT_SETTINGS } = require("../js/storage.js");

// Edge case 1: whitespace-only name -> required error, not a length error.
test("display name: whitespace-only value is a required error, not a length error", () => {
  const result = validateDisplayName("   ");
  assert.equal(result.valid, false);
  assert.match(result.error, /required/i);
  assert.doesNotMatch(result.error, /between|length/i);
});

// Edge case 2: exactly 2 and exactly 50 chars are valid (boundary).
test("display name: exactly 2 and exactly 50 characters are valid (boundary)", () => {
  const twoChars = "ab";
  const fiftyChars = "a".repeat(50);

  const resultMin = validateDisplayName(twoChars);
  const resultMax = validateDisplayName(fiftyChars);

  assert.equal(resultMin.valid, true);
  assert.equal(resultMin.error, null);
  assert.equal(resultMax.valid, true);
  assert.equal(resultMax.error, null);
});

// Edge case 3: 1 char and 51 chars are both invalid.
test("display name: 1 character and 51 characters are both invalid", () => {
  const oneChar = "a";
  const fiftyOneChars = "a".repeat(51);

  const resultTooShort = validateDisplayName(oneChar);
  const resultTooLong = validateDisplayName(fiftyOneChars);

  assert.equal(resultTooShort.valid, false);
  assert.match(resultTooShort.error, /between|length/i);
  assert.equal(resultTooLong.valid, false);
  assert.match(resultTooLong.error, /between|length/i);
});

// Edge case 4: email missing "@", missing domain, or missing TLD -> each invalid.
test("email: missing @, missing domain, or missing TLD are each invalid", () => {
  const missingAt = validateEmail("useratexample.com");
  const missingDomain = validateEmail("user@");
  const missingTld = validateEmail("user@example");
  const valid = validateEmail("user@example.com");

  assert.equal(missingAt.valid, false);
  assert.equal(missingDomain.valid, false);
  assert.equal(missingTld.valid, false);
  assert.equal(valid.valid, true);
  assert.equal(valid.error, null);
});

// Edge case 5: no notification frequency selected -> required error.
test("frequency: empty value is a required error", () => {
  const resultEmpty = validateFrequency("");
  const resultUndefined = validateFrequency(undefined);

  assert.equal(resultEmpty.valid, false);
  assert.match(resultEmpty.error, /required/i);
  assert.equal(resultUndefined.valid, false);
});

// Full-form behavior backing "submit with all fields empty" contract.
test("validateSettingsForm: all fields empty produces an error for every field", () => {
  const result = validateSettingsForm({
    displayName: "",
    email: "",
    frequency: "",
    theme: ""
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.displayName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.frequency);
  assert.ok(result.errors.theme);
});

// Full-form behavior backing "fixing only Display Name clears only that error".
test("validateSettingsForm: fixing only display name clears only its error", () => {
  const before = validateSettingsForm({
    displayName: "",
    email: "",
    frequency: "",
    theme: "system"
  });
  assert.ok(before.errors.displayName);
  assert.ok(before.errors.email);
  assert.ok(before.errors.frequency);
  assert.equal(before.errors.theme, undefined);

  const after = validateSettingsForm({
    displayName: "Jane Doe",
    email: "",
    frequency: "",
    theme: "system"
  });

  assert.equal(after.errors.displayName, undefined);
  assert.ok(after.errors.email, "email error should remain");
  assert.ok(after.errors.frequency, "frequency error should remain");
  assert.equal(after.errors.theme, undefined);
  assert.equal(after.valid, false);
});

// Edge case 7: corrupted (non-JSON) stored value must not crash and must
// fall back to defaults.
test("storage: corrupted (non-JSON) stored value falls back to defaults without throwing", () => {
  assert.doesNotThrow(() => {
    const result = parseStoredSettings("{not valid json!!!");
    assert.deepEqual(result, DEFAULT_SETTINGS);
  });
});

test("storage: missing stored value falls back to defaults", () => {
  const result = parseStoredSettings(null);
  assert.deepEqual(result, DEFAULT_SETTINGS);
});
