// Handles loading, saving, and resetting user settings for the settings form.
// Settings are persisted to localStorage so they survive page reloads.

const STORAGE_KEY = "appSettings";

const DEFAULT_SETTINGS = {
  displayName: "",
  email: "",
  theme: "system",
  language: "en",
  emailNotifications: false,
};

const form = document.getElementById("settings-form");
const resetButton = document.getElementById("reset-settings");
const saveStatus = document.getElementById("save-status");

function loadSettings() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch (error) {
    console.error("Could not parse saved settings, using defaults.", error);
    return { ...DEFAULT_SETTINGS };
  }
}

function applySettingsToForm(settings) {
  form.elements.displayName.value = settings.displayName;
  form.elements.email.value = settings.email;
  form.elements.theme.value = settings.theme;
  form.elements.language.value = settings.language;
  form.elements.emailNotifications.checked = settings.emailNotifications;
}

function readSettingsFromForm() {
  return {
    displayName: form.elements.displayName.value.trim(),
    email: form.elements.email.value.trim(),
    theme: form.elements.theme.value,
    language: form.elements.language.value,
    emailNotifications: form.elements.emailNotifications.checked,
  };
}

function showStatus(message) {
  saveStatus.textContent = message;
  window.clearTimeout(showStatus.timeoutId);
  showStatus.timeoutId = window.setTimeout(() => {
    saveStatus.textContent = "";
  }, 3000);
}

function handleSubmit(event) {
  event.preventDefault();
  const settings = readSettingsFromForm();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  showStatus("Settings saved.");
}

function handleReset() {
  applySettingsToForm(DEFAULT_SETTINGS);
  localStorage.removeItem(STORAGE_KEY);
  showStatus("Settings reset to defaults.");
}

form.addEventListener("submit", handleSubmit);
resetButton.addEventListener("click", handleReset);

applySettingsToForm(loadSettings());
