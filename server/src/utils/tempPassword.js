import crypto from 'node:crypto';

// Easy to read out or type from a phone: no 0/O, 1/l/I. 12 characters in three
// groups, e.g. "k7mp-x3dq-9hwe" (about 60 bits of randomness).
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

export function temporaryPassword() {
  const bytes = crypto.randomBytes(12);
  let out = '';
  for (let i = 0; i < 12; i++) {
    if (i && i % 4 === 0) out += '-';
    out += LETTERS[bytes[i] % LETTERS.length];
  }
  return out;
}
