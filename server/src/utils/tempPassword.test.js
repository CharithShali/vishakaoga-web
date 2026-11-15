import test from 'node:test';
import assert from 'node:assert/strict';
import { temporaryPassword } from './tempPassword.js';

test('temporary passwords are readable and different each time', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const p = temporaryPassword();
    assert.match(p, /^[a-hjkmnp-z2-9]{4}-[a-hjkmnp-z2-9]{4}-[a-hjkmnp-z2-9]{4}$/);
    assert.ok(p.length >= 8, 'meets the 8-character minimum');
    seen.add(p);
  }
  assert.equal(seen.size, 200);
});
