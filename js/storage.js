// storage.js
// Persistence helpers for the User Settings form, backed by localStorage.
// No DOM dependency; dual-loadable in the browser (window.SettingsStorage)
// and in Node (module.exports) for testing.

(function (root) {
  "use strict";

  var STORAGE_KEY = "userSettings";

  var DEFAULT_SETTINGS = {
    displayName: "",
    email: "",
    frequency: "",
    theme: "system"
  };

  /**
   * parseStoredSettings(rawValue) -> object
   * Pure helper: given the raw string that was (or would be) read from
   * localStorage, parse it as JSON and return the settings object. Returns
   * defaults if the value is missing, empty, or not valid JSON. Never throws.
   */
  function parseStoredSettings(rawValue) {
    if (typeof rawValue !== "string" || rawValue.length === 0) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }

    try {
      var parsed = JSON.parse(rawValue);
      if (!parsed || typeof parsed !== "object") {
        return Object.assign({}, DEFAULT_SETTINGS);
      }
      return {
        displayName: typeof parsed.displayName === "string" ? parsed.displayName : DEFAULT_SETTINGS.displayName,
        email: typeof parsed.email === "string" ? parsed.email : DEFAULT_SETTINGS.email,
        frequency: typeof parsed.frequency === "string" ? parsed.frequency : DEFAULT_SETTINGS.frequency,
        theme: typeof parsed.theme === "string" ? parsed.theme : DEFAULT_SETTINGS.theme
      };
    } catch (err) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  /**
   * loadSettings(storage) -> object
   * Reads STORAGE_KEY from the given storage (defaults to window.localStorage
   * in the browser). Any thrown error (corrupted data, blocked storage
   * access, etc.) is caught and defaults are returned instead of crashing.
   */
  function loadSettings(storage) {
    try {
      var backingStore = storage || (typeof window !== "undefined" ? window.localStorage : undefined);
      if (!backingStore) {
        return Object.assign({}, DEFAULT_SETTINGS);
      }
      var rawValue = backingStore.getItem(STORAGE_KEY);
      return parseStoredSettings(rawValue);
    } catch (err) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  /**
   * saveSettings(settings, storage) -> boolean
   * Persists settings as JSON under STORAGE_KEY. Returns true on success,
   * false if storage threw (e.g. quota exceeded or access blocked).
   */
  function saveSettings(settings, storage) {
    try {
      var backingStore = storage || (typeof window !== "undefined" ? window.localStorage : undefined);
      if (!backingStore) {
        return false;
      }
      backingStore.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch (err) {
      return false;
    }
  }

  var SettingsStorage = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    parseStoredSettings: parseStoredSettings,
    loadSettings: loadSettings,
    saveSettings: saveSettings
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SettingsStorage;
  } else {
    root.SettingsStorage = SettingsStorage;
  }
})(typeof window !== "undefined" ? window : globalThis);
