import { describe, expect, it } from 'vitest'
import {
  DISPLAY_NAME_MAX_LENGTH,
  DISPLAY_NAME_MIN_LENGTH,
  isValid,
  sanitizeSettings,
  validateDisplayName,
  validateEmail,
  validateNotificationFrequency,
  validateSettings,
  validateTheme,
} from './validation'

describe('validateDisplayName', () => {
  it('rejects an empty or whitespace-only name', () => {
    expect(validateDisplayName('')).toMatch(/required/i)
    expect(validateDisplayName('   ')).toMatch(/required/i)
    expect(validateDisplayName(undefined)).toMatch(/required/i)
  })

  it('rejects a name shorter than the minimum length', () => {
    const tooShort = 'a'.repeat(DISPLAY_NAME_MIN_LENGTH - 1)
    expect(validateDisplayName(tooShort)).toMatch(/at least/i)
  })

  it('rejects a name longer than the maximum length', () => {
    const tooLong = 'a'.repeat(DISPLAY_NAME_MAX_LENGTH + 1)
    expect(validateDisplayName(tooLong)).toMatch(/or fewer/i)
  })

  it('accepts a name within the length limits', () => {
    expect(validateDisplayName('Jamie Rivera')).toBeNull()
  })

  it('accepts a name at exactly the boundary lengths', () => {
    expect(
      validateDisplayName('a'.repeat(DISPLAY_NAME_MIN_LENGTH)),
    ).toBeNull()
    expect(
      validateDisplayName('a'.repeat(DISPLAY_NAME_MAX_LENGTH)),
    ).toBeNull()
  })
})

describe('validateEmail', () => {
  it('rejects an empty email', () => {
    expect(validateEmail('')).toMatch(/required/i)
  })

  it.each([
    'not-an-email',
    'missing-at-sign.com',
    'two@@at.com',
    'no-domain@',
    '@no-local.com',
    'trailing-dot@example.',
    'has space@example.com',
  ])('rejects malformed address: %s', (value) => {
    expect(validateEmail(value)).toMatch(/valid email/i)
  })

  it('accepts well-formed addresses', () => {
    expect(validateEmail('jamie@example.com')).toBeNull()
    expect(validateEmail('  jamie.rivera+tag@example.co.uk  ')).toBeNull()
  })

  it('rejects an excessively long email', () => {
    const tooLong = `${'a'.repeat(250)}@example.com`
    expect(validateEmail(tooLong)).toMatch(/too long/i)
  })
})

describe('validateNotificationFrequency', () => {
  it('rejects a missing value', () => {
    expect(validateNotificationFrequency('')).toMatch(/select/i)
    expect(validateNotificationFrequency(undefined)).toMatch(/select/i)
  })

  it('rejects a value outside the allowed set', () => {
    expect(validateNotificationFrequency('hourly')).toMatch(/valid/i)
  })

  it.each(['daily', 'weekly', 'never'])('accepts "%s"', (value) => {
    expect(validateNotificationFrequency(value)).toBeNull()
  })
})

describe('validateTheme', () => {
  it('rejects a missing or unknown value', () => {
    expect(validateTheme('')).toMatch(/select/i)
    expect(validateTheme('solarized')).toMatch(/valid/i)
  })

  it.each(['light', 'dark', 'system'])('accepts "%s"', (value) => {
    expect(validateTheme(value)).toBeNull()
  })
})

describe('validateSettings', () => {
  const validValues = {
    displayName: 'Jamie Rivera',
    email: 'jamie@example.com',
    notificationFrequency: 'weekly',
    theme: 'system',
  }

  it('returns no errors for fully valid settings', () => {
    const errors = validateSettings(validValues)
    expect(errors).toEqual({})
    expect(isValid(errors)).toBe(true)
  })

  it('collects one error per invalid field', () => {
    const errors = validateSettings({
      displayName: '',
      email: 'nope',
      notificationFrequency: '',
      theme: '',
    })

    expect(Object.keys(errors).sort()).toEqual([
      'displayName',
      'email',
      'notificationFrequency',
      'theme',
    ])
    expect(isValid(errors)).toBe(false)
  })

  it('only reports errors for the fields that are actually invalid', () => {
    const errors = validateSettings({
      ...validValues,
      email: 'still-not-an-email',
    })

    expect(errors).toEqual({
      email: expect.stringMatching(/valid email/i),
    })
  })
})

// Regression coverage for a bug caught in manual review: the first pass
// restored settings from localStorage with `{ ...defaults, ...parsed }`,
// which happily accepts a well-formed JSON object holding an invalid enum
// value (e.g. `theme: "neon"`) - not the "corrupted JSON" case, a
// semantically-invalid-but-valid-JSON case, which silently left no radio
// checked until the user hit an unexplained validation error on next submit.
describe('sanitizeSettings', () => {
  const defaults = {
    displayName: '',
    email: '',
    notificationFrequency: 'weekly',
    theme: 'system',
  }

  it('returns the defaults when there is nothing to restore', () => {
    expect(sanitizeSettings(null, defaults)).toEqual(defaults)
    expect(sanitizeSettings(undefined, defaults)).toEqual(defaults)
    expect(sanitizeSettings('not-an-object', defaults)).toEqual(defaults)
    expect(sanitizeSettings(['array'], defaults)).toEqual(defaults)
  })

  it('passes through a fully valid stored object unchanged', () => {
    const stored = {
      displayName: 'Jamie Rivera',
      email: 'jamie@example.com',
      notificationFrequency: 'daily',
      theme: 'dark',
    }
    expect(sanitizeSettings(stored, defaults)).toEqual(stored)
  })

  it('falls back to the default theme when the stored value is not a real theme', () => {
    const stored = { ...defaults, theme: 'neon' }
    expect(sanitizeSettings(stored, defaults).theme).toBe(defaults.theme)
  })

  it('falls back to the default frequency when the stored value is not a real option', () => {
    const stored = { ...defaults, notificationFrequency: 'hourly' }
    expect(sanitizeSettings(stored, defaults).notificationFrequency).toBe(
      defaults.notificationFrequency,
    )
  })

  it('falls back to defaults when a text field is the wrong type', () => {
    const stored = { ...defaults, displayName: 42, email: null }
    const result = sanitizeSettings(stored, defaults)
    expect(result.displayName).toBe(defaults.displayName)
    expect(result.email).toBe(defaults.email)
  })
})
