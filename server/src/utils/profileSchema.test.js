import test from 'node:test';
import assert from 'node:assert/strict';
import { profileUpdateSchema } from './profileSchema.js';

test('a profile with only the basics is fine', () => {
  const r = profileUpdateSchema.safeParse({ fullName: 'Dilani Fernando', phone: '0771234567' });
  assert.equal(r.success, true);
  assert.equal(r.data.profession.category, undefined);
  assert.deepEqual(r.data.schoolRoles, []);
});

test('empty boxes from the form are allowed', () => {
  const r = profileUpdateSchema.safeParse({
    fullName: 'Dilani Fernando', phone: '0771234567', yearJoined: '', profession: { category: '', title: '' },
  });
  assert.equal(r.success, true);
  assert.equal(r.data.yearJoined, undefined);
});

test('bad values are refused', () => {
  assert.equal(profileUpdateSchema.safeParse({ fullName: 'D', phone: '0771234567' }).success, false);
  assert.equal(profileUpdateSchema.safeParse({ fullName: 'Dilani', phone: 'call me' }).success, false);
  assert.equal(profileUpdateSchema.safeParse({ fullName: 'Dilani', phone: '0771234567', profession: { category: 'Astronaut' } }).success, false);
  assert.equal(profileUpdateSchema.safeParse({ fullName: 'Dilani', phone: '0771234567', schoolRoles: ['Queen'] }).success, false);
});
