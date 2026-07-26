// validation.js
// Pure validation logic for the User Settings form.
// No DOM dependency so this module can be loaded both in the browser
// (attached to window.Validation) and in Node (via module.exports) for testing.

(function (root) {
  "use strict";

  var DISPLAY_NAME_MIN_LENGTH = 2;
  var DISPLAY_NAME_MAX_LENGTH = 50;

  // Reasonable "something@something.tld" pattern:
  // - local part: one or more non-whitespace, non-@ characters
  // - domain: one or more labels separated by dots, each alphanumeric/hyphen
  // - tld: at least 2 alphabetic characters
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  var FREQUENCY_OPTIONS = ["daily", "weekly", "never"];
  var THEME_OPTIONS = ["light", "dark", "system"];

  /**
   * validateDisplayName(rawValue) -> { valid, error, value }
   * Trims whitespace; a whitespace-only value is a "required" error, not a
   * length error. Valid trimmed length is 2-50 characters inclusive.
   */
  function validateDisplayName(rawValue) {
    var value = typeof rawValue === "string" ? rawValue : "";
    var trimmed = value.trim();

    if (trimmed.length === 0) {
      return { valid: false, error: "Display name is required.", value: trimmed };
    }

    if (trimmed.length < DISPLAY_NAME_MIN_LENGTH || trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
      return {
        valid: false,
        error: "Display name must be between " + DISPLAY_NAME_MIN_LENGTH + " and " + DISPLAY_NAME_MAX_LENGTH + " characters.",
        value: trimmed
      };
    }

    return { valid: true, error: null, value: trimmed };
  }

  /**
   * validateEmail(rawValue) -> { valid, error, value }
   * Required; must match a reasonable email pattern (something@something.tld).
   */
  function validateEmail(rawValue) {
    var value = typeof rawValue === "string" ? rawValue : "";
    var trimmed = value.trim();

    if (trimmed.length === 0) {
      return { valid: false, error: "Email is required.", value: trimmed };
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      return { valid: false, error: "Enter a valid email address (e.g. name@example.com).", value: trimmed };
    }

    return { valid: true, error: null, value: trimmed };
  }

  /**
   * validateFrequency(rawValue) -> { valid, error, value }
   * Required; must be one of daily/weekly/never.
   */
  function validateFrequency(rawValue) {
    var value = typeof rawValue === "string" ? rawValue : "";

    if (value.length === 0) {
      return { valid: false, error: "Notification frequency is required.", value: value };
    }

    if (FREQUENCY_OPTIONS.indexOf(value) === -1) {
      return { valid: false, error: "Select a valid notification frequency.", value: value };
    }

    return { valid: true, error: null, value: value };
  }

  /**
   * validateTheme(rawValue) -> { valid, error, value }
   * Required; must be one of light/dark/system. Defaults to "system" in the UI,
   * so this error should not normally trigger.
   */
  function validateTheme(rawValue) {
    var value = typeof rawValue === "string" ? rawValue : "";

    if (value.length === 0) {
      return { valid: false, error: "Theme is required.", value: value };
    }

    if (THEME_OPTIONS.indexOf(value) === -1) {
      return { valid: false, error: "Select a valid theme.", value: value };
    }

    return { valid: true, error: null, value: value };
  }

  /**
   * validateSettingsForm({ displayName, email, frequency, theme }) -> {
   *   valid: boolean,
   *   errors: { displayName?, email?, frequency?, theme? },
   *   values: { displayName, email, frequency, theme }
   * }
   * Aggregates all four field validators independently so callers can
   * update only the fields that changed (e.g. clearing a single field's
   * error on a partial resubmit) without resetting the whole form.
   */
  function validateSettingsForm(formValues) {
    formValues = formValues || {};

    var nameResult = validateDisplayName(formValues.displayName);
    var emailResult = validateEmail(formValues.email);
    var frequencyResult = validateFrequency(formValues.frequency);
    var themeResult = validateTheme(formValues.theme);

    var errors = {};
    if (!nameResult.valid) errors.displayName = nameResult.error;
    if (!emailResult.valid) errors.email = emailResult.error;
    if (!frequencyResult.valid) errors.frequency = frequencyResult.error;
    if (!themeResult.valid) errors.theme = themeResult.error;

    return {
      valid: nameResult.valid && emailResult.valid && frequencyResult.valid && themeResult.valid,
      errors: errors,
      values: {
        displayName: nameResult.value,
        email: emailResult.value,
        frequency: frequencyResult.value,
        theme: themeResult.value
      }
    };
  }

  var Validation = {
    DISPLAY_NAME_MIN_LENGTH: DISPLAY_NAME_MIN_LENGTH,
    DISPLAY_NAME_MAX_LENGTH: DISPLAY_NAME_MAX_LENGTH,
    FREQUENCY_OPTIONS: FREQUENCY_OPTIONS,
    THEME_OPTIONS: THEME_OPTIONS,
    validateDisplayName: validateDisplayName,
    validateEmail: validateEmail,
    validateFrequency: validateFrequency,
    validateTheme: validateTheme,
    validateSettingsForm: validateSettingsForm
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Validation;
  } else {
    root.Validation = Validation;
  }
})(typeof window !== "undefined" ? window : globalThis);
