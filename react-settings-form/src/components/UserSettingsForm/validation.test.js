import { describe, expect, it } from 'vitest'
import {
  DISPLAY_NAME_MAX_LENGTH,
  DISPLAY_NAME_MIN_LENGTH,
  isValid,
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
