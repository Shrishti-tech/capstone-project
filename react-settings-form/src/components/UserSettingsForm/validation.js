// Pure validation helpers for the user settings form.
// Kept free of React/DOM so they're trivial to unit test.

export const DISPLAY_NAME_MIN_LENGTH = 2
export const DISPLAY_NAME_MAX_LENGTH = 50

export const NOTIFICATION_FREQUENCIES = ['daily', 'weekly', 'never']
export const THEMES = ['light', 'dark', 'system']

// Reasonable "real email format" check: local@domain.tld, no whitespace.
// Not a full RFC 5322 implementation on purpose - those are notoriously
// over-strict/under-strict in practice; this catches the common typos.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_MAX_LENGTH = 254

export function validateDisplayName(value) {
  const trimmed = (value ?? '').trim()

  if (!trimmed) {
    return 'Display name is required.'
  }
  if (trimmed.length < DISPLAY_NAME_MIN_LENGTH) {
    return `Display name must be at least ${DISPLAY_NAME_MIN_LENGTH} characters.`
  }
  if (trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
    return `Display name must be ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`
  }
  return null
}

export function validateEmail(value) {
  const trimmed = (value ?? '').trim()

  if (!trimmed) {
    return 'Email is required.'
  }
  if (trimmed.length > EMAIL_MAX_LENGTH) {
    return 'Email is too long.'
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address (e.g. name@example.com).'
  }
  return null
}

export function validateNotificationFrequency(value) {
  if (!value) {
    return 'Please select a notification frequency.'
  }
  if (!NOTIFICATION_FREQUENCIES.includes(value)) {
    return 'Please select a valid notification frequency.'
  }
  return null
}

export function validateTheme(value) {
  if (!value) {
    return 'Please select a theme.'
  }
  if (!THEMES.includes(value)) {
    return 'Please select a valid theme.'
  }
  return null
}

// Runs every field validator and returns a { fieldName: message } map.
// Fields with no error are simply absent from the result, so callers can
// check `Object.keys(errors).length === 0` (or use `isValid` below).
export function validateSettings(values) {
  const errors = {}

  const displayNameError = validateDisplayName(values.displayName)
  if (displayNameError) errors.displayName = displayNameError

  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError

  const frequencyError = validateNotificationFrequency(
    values.notificationFrequency,
  )
  if (frequencyError) errors.notificationFrequency = frequencyError

  const themeError = validateTheme(values.theme)
  if (themeError) errors.theme = themeError

  return errors
}

export function isValid(errors) {
  return Object.keys(errors).length === 0
}

// Sanitizes a settings object loaded from an untrusted source (localStorage)
// against `defaults`. Unlike a plain `{ ...defaults, ...parsed }` merge, this
// falls back to the default for any field that is the wrong type OR fails its
// own enum check - a value can be valid JSON and still be a bad enum member
// (e.g. `{ "theme": "neon" }`), and a naive merge would let that through
// silently until the next submit fails validation for a field the user never
// touched.
export function sanitizeSettings(parsed, defaults) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ...defaults }
  }

  return {
    displayName:
      typeof parsed.displayName === 'string'
        ? parsed.displayName
        : defaults.displayName,
    email: typeof parsed.email === 'string' ? parsed.email : defaults.email,
    notificationFrequency: NOTIFICATION_FREQUENCIES.includes(
      parsed.notificationFrequency,
    )
      ? parsed.notificationFrequency
      : defaults.notificationFrequency,
    theme: THEMES.includes(parsed.theme) ? parsed.theme : defaults.theme,
  }
}
