import { useEffect, useRef, useState } from 'react'
import {
  NOTIFICATION_FREQUENCIES,
  THEMES,
  isValid,
  sanitizeSettings,
  validateSettings,
} from './validation'
import './UserSettingsForm.css'

const STORAGE_KEY = 'userSettingsForm:settings'

const DEFAULT_SETTINGS = {
  displayName: '',
  email: '',
  notificationFrequency: 'weekly',
  theme: 'system',
}

const FREQUENCY_LABELS = {
  daily: 'Daily',
  weekly: 'Weekly',
  never: 'Never',
}

const THEME_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'Match system',
}

function loadSavedSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS

    const parsed = JSON.parse(raw)
    return sanitizeSettings(parsed, DEFAULT_SETTINGS)
  } catch {
    // Corrupt/inaccessible storage shouldn't crash the form.
    return DEFAULT_SETTINGS
  }
}

export default function UserSettingsForm() {
  const [values, setValues] = useState(loadSavedSettings)
  const [errors, setErrors] = useState({})
  const [savedAt, setSavedAt] = useState(null)
  const savedMessageTimeout = useRef(null)

  useEffect(() => {
    return () => clearTimeout(savedMessageTimeout.current)
  }, [])

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    // Clear the error for a field as soon as the user edits it, rather than
    // making them resubmit to see it disappear.
    setErrors((current) => {
      if (!(field in current)) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validateSettings(values)
    setErrors(validationErrors)

    if (!isValid(validationErrors)) {
      setSavedAt(null)
      return
    }

    const toPersist = {
      ...values,
      displayName: values.displayName.trim(),
      email: values.email.trim(),
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist))
    setValues(toPersist)

    clearTimeout(savedMessageTimeout.current)
    setSavedAt(Date.now())
    savedMessageTimeout.current = setTimeout(() => setSavedAt(null), 4000)
  }

  return (
    <form
      className="settings-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <h1>Profile settings</h1>

      <div className="field">
        <label htmlFor="displayName">Display name</label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          value={values.displayName}
          onChange={(event) => updateField('displayName', event.target.value)}
          aria-invalid={Boolean(errors.displayName)}
          aria-describedby={
            errors.displayName ? 'displayName-error' : undefined
          }
        />
        {errors.displayName && (
          <p className="field-error" id="displayName-error" role="alert">
            {errors.displayName}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={values.email}
          onChange={(event) => updateField('email', event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <p className="field-error" id="email-error" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <fieldset
        className="field"
        aria-invalid={Boolean(errors.notificationFrequency)}
        aria-describedby={
          errors.notificationFrequency ? 'notificationFrequency-error' : undefined
        }
      >
        <legend>Notification frequency</legend>
        <div className="radio-group">
          {NOTIFICATION_FREQUENCIES.map((frequency) => (
            <label key={frequency} className="radio-option">
              <input
                type="radio"
                name="notificationFrequency"
                value={frequency}
                checked={values.notificationFrequency === frequency}
                onChange={(event) =>
                  updateField('notificationFrequency', event.target.value)
                }
              />
              {FREQUENCY_LABELS[frequency]}
            </label>
          ))}
        </div>
        {errors.notificationFrequency && (
          <p
            className="field-error"
            id="notificationFrequency-error"
            role="alert"
          >
            {errors.notificationFrequency}
          </p>
        )}
      </fieldset>

      <fieldset
        className="field"
        aria-invalid={Boolean(errors.theme)}
        aria-describedby={errors.theme ? 'theme-error' : undefined}
      >
        <legend>Theme</legend>
        <div className="radio-group">
          {THEMES.map((theme) => (
            <label key={theme} className="radio-option">
              <input
                type="radio"
                name="theme"
                value={theme}
                checked={values.theme === theme}
                onChange={(event) => updateField('theme', event.target.value)}
              />
              {THEME_LABELS[theme]}
            </label>
          ))}
        </div>
        {errors.theme && (
          <p className="field-error" id="theme-error" role="alert">
            {errors.theme}
          </p>
        )}
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="save-button">
          Save settings
        </button>
        <p className="save-status" role="status" aria-live="polite">
          {savedAt ? 'Settings saved.' : ''}
        </p>
      </div>
    </form>
  )
}
