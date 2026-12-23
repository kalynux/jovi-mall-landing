/**
 * Finding the sign-in code in whatever the customer pasted.
 *
 * On a computer the easiest thing to copy from WhatsApp or Telegram is the
 * whole message, not the eight characters inside it. The bot's reply puts
 * every value on a line of its own (jovi-mall
 * bot-surface/domain/bot-signin-message.ts), so the code is the one line that,
 * once its spaces and dashes are dropped, is exactly eight letters and digits.
 *
 * The line comes back as it was written, not normalised: the server already
 * forgives case, spacing, dashes, O/0 and I/L (api-doc/auth/magic-login.md),
 * and a second opinion here could only disagree with it.
 */
const CODE_SHAPE = /^[A-Za-z0-9]{8}$/;

/** The code inside a pasted message, or null when there is no single one. */
export function extractSignInCode(text: string): string | null {
  const found = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => CODE_SHAPE.test(line.replace(/[\s-]/g, "")));
  // Two candidates means we cannot tell which one they meant; leave the paste
  // alone rather than guess.
  if (found.length === 1) return found[0];
  if (found.length > 1) return null;

  // Not on a line of its own (a copied sentence, a forwarded summary): fall
  // back to words, trimmed of the punctuation around them. A link survives
  // this as one long word, so it never passes for a code. Here, unlike on a
  // line of its own, a word must hold a digit: prose is full of eight-letter
  // words ("Telegram", "password") and none of them is a code.
  const words = text
    .split(/\s+/)
    .map((word) => word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""))
    .filter((word) => CODE_SHAPE.test(word) && /\d/.test(word));
  return words.length === 1 ? words[0] : null;
}

/**
 * Whether a paste is a whole message rather than a code: several lines, or
 * longer than any spacing of an eight-character code could make it.
 */
export function looksLikeMessage(text: string): boolean {
  return /\r?\n/.test(text.trim()) || text.trim().length > 16;
}
