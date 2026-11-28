/** The hosted project and supabase/config.toml reject anything shorter (minimum_password_length). */
export const MIN_PASSWORD_LENGTH = 8

/** Supabase hashes passwords with bcrypt, which only reads the first 72 bytes. */
const MAX_PASSWORD_BYTES = 72

export type PasswordCheck = { ok: true; password: string } | { ok: false; error: string }

/**
 * Checks a password typed into the sign-up or log-in form. Length only, no "one symbol, one capital"
 * rules: long passphrases are stronger and easier to remember. Never trimmed, so what the person
 * typed is exactly what's checked.
 */
export function checkPassword(input: string): PasswordCheck {
  if (input === '') return { ok: false, error: 'Enter your password.' }
  if (input.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `Use at least ${String(MIN_PASSWORD_LENGTH)} characters.` }
  }
  if (new TextEncoder().encode(input).length > MAX_PASSWORD_BYTES) {
    return { ok: false, error: 'That’s too long. Use 72 characters or fewer.' }
  }
  return { ok: true, password: input }
}
