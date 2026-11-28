import { describe, expect, it } from 'vitest'
import { checkPassword, MIN_PASSWORD_LENGTH } from './password.ts'

describe('checkPassword', () => {
  it('accepts a long enough password exactly as typed, spaces included', () => {
    expect(checkPassword(' tall pine ')).toEqual({ ok: true, password: ' tall pine ' })
  })

  it('asks for a password when the field is empty', () => {
    expect(checkPassword('')).toEqual({ ok: false, error: 'Enter your password.' })
  })

  it('rejects one shorter than the minimum', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8)
    expect(checkPassword('1234567')).toEqual({ ok: false, error: 'Use at least 8 characters.' })
    expect(checkPassword('12345678').ok).toBe(true)
  })

  it('rejects one longer than bcrypt reads, counting bytes not characters', () => {
    expect(checkPassword('a'.repeat(72)).ok).toBe(true)
    expect(checkPassword('a'.repeat(73))).toEqual({
      ok: false,
      error: 'That’s too long. Use 72 characters or fewer.',
    })
    // 25 three-byte characters are 75 bytes.
    expect(checkPassword('€'.repeat(25)).ok).toBe(false)
  })
})
