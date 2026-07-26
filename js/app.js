// app.js
// DOM wiring for the User Settings form: pre-fill on load, validation on
// submit, accessible error rendering, and persistence to localStorage.
// Depends on window.Validation (js/validation.js) and
// window.SettingsStorage (js/storage.js), which must be loaded first.

(function () {
  "use strict";

  var Validation = window.Validation;
  var SettingsStorage = window.SettingsStorage;

  var form = document.getElementById("settingsForm");
  var errorSummary = document.getElementById("errorSummary");
  var successMessage = document.getElementById("successMessage");

  var displayNameInput = document.getElementById("displayName");
  var emailInput = document.getElementById("email");
  var frequencySelect = document.getElementById("frequency");
  var themeRadios = form.querySelectorAll('input[name="theme"]');

  // Field order matters: it determines summary order and which field
  // receives focus first when multiple fields are invalid.
  var FIELDS = [
    {
      key: "displayName",
      input: displayNameInput,
      errorEl: document.getElementById("displayNameError"),
      label: "Display Name"
    },
    {
      key: "email",
      input: emailInput,
      errorEl: document.getElementById("emailError"),
      label: "Email"
    },
    {
      key: "frequency",
      input: frequencySelect,
      errorEl: document.getElementById("frequencyError"),
      label: "Notification frequency"
    },
    {
      key: "theme",
      input: null, // radio group handled separately (no single input)
      errorEl: document.getElementById("themeError"),
      label: "Theme"
    }
  ];

  function getCheckedThemeValue() {
    for (var i = 0; i < themeRadios.length; i++) {
      if (themeRadios[i].checked) {
        return themeRadios[i].value;
      }
    }
    return "";
  }

  function setCheckedThemeValue(value) {
    for (var i = 0; i < themeRadios.length; i++) {
      themeRadios[i].checked = themeRadios[i].value === value;
    }
  }

  function getFormValues() {
    return {
      displayName: displayNameInput.value,
      email: emailInput.value,
      frequency: frequencySelect.value,
      theme: getCheckedThemeValue()
    };
  }

  /**
   * Renders (or clears) the error state for a single field: inline message,
   * aria-invalid, and aria-describedby. Fields with no error have all of
   * these attributes/text removed so no stale error survives a re-render.
   */
  function renderFieldError(field, errorMessage) {
    field.errorEl.textContent = errorMessage || "";

    if (field.key === "theme") {
      // Radio group: mark each radio invalid/describedby, since there is no
      // single input element to attribute the error to.
      for (var i = 0; i < themeRadios.length; i++) {
        if (errorMessage) {
          themeRadios[i].setAttribute("aria-invalid", "true");
          themeRadios[i].setAttribute("aria-describedby", field.errorEl.id);
        } else {
          themeRadios[i].removeAttribute("aria-invalid");
          themeRadios[i].removeAttribute("aria-describedby");
        }
      }
      return;
    }

    if (errorMessage) {
      field.input.setAttribute("aria-invalid", "true");
      field.input.setAttribute("aria-describedby", field.errorEl.id);
    } else {
      field.input.removeAttribute("aria-invalid");
      field.input.removeAttribute("aria-describedby");
    }
  }

  function renderErrorSummary(errors) {
    var errorKeys = Object.keys(errors);

    if (errorKeys.length === 0) {
      errorSummary.hidden = true;
      errorSummary.innerHTML = "";
      return;
    }

    var listItems = FIELDS
      .filter(function (field) {
        return errors[field.key];
      })
      .map(function (field) {
        return "<li>" + field.label + ": " + errors[field.key] + "</li>";
      })
      .join("");

    errorSummary.innerHTML =
      "<h2>There " + (errorKeys.length === 1 ? "is" : "are") + " " + errorKeys.length +
      " problem" + (errorKeys.length === 1 ? "" : "s") + " with your submission:</h2>" +
      "<ul>" + listItems + "</ul>";
    errorSummary.hidden = false;
  }

  function focusFirstInvalidField(errors) {
    for (var i = 0; i < FIELDS.length; i++) {
      var field = FIELDS[i];
      if (errors[field.key]) {
        if (field.key === "theme") {
          themeRadios[0].focus();
        } else {
          field.input.focus();
        }
        return;
      }
    }
  }

  function clearSuccessMessage() {
    successMessage.textContent = "";
  }

  function showSuccessMessage() {
    successMessage.textContent = "Settings saved successfully.";
  }

  function handleSubmit(event) {
    event.preventDefault();
    clearSuccessMessage();

    var formValues = getFormValues();
    var result = Validation.validateSettingsForm(formValues);

    FIELDS.forEach(function (field) {
      renderFieldError(field, result.errors[field.key]);
    });
    renderErrorSummary(result.errors);

    if (!result.valid) {
      focusFirstInvalidField(result.errors);
      return;
    }

    SettingsStorage.saveSettings(result.values);
    showSuccessMessage();
  }

  function prefillForm() {
    var settings = SettingsStorage.loadSettings();
    displayNameInput.value = settings.displayName || "";
    emailInput.value = settings.email || "";
    frequencySelect.value = settings.frequency || "";
    setCheckedThemeValue(settings.theme || "system");
  }

  form.addEventListener("submit", handleSubmit);
  prefillForm();
})();
