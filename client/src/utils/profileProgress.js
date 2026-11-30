// How complete a member's profile is, like the bar on social media profiles.
// Registration fills the basics and the photo; the rest is added on "My profile".
// Roles, sports, achievements and admission number are extras: not everyone has them,
// so they don't count against her.
const ITEMS = [
  { key: 'basics', label: 'Basic details', section: 'about', done: () => true },
  { key: 'photo', label: 'Photo', section: 'photo', done: (m) => Boolean(m.photoUrl) },
  { key: 'currentCity', label: 'Where you live', section: 'about', done: (m) => Boolean(m.currentCity) },
  { key: 'address', label: 'Address', section: 'about', done: (m) => Boolean(m.address) },
  { key: 'profession', label: 'Profession', section: 'work', done: (m) => Boolean(m.profession?.category) },
  { key: 'yearJoined', label: 'Year you joined school', section: 'school', done: (m) => Boolean(m.yearJoined) },
  { key: 'lastClass', label: 'Last class', section: 'school', done: (m) => Boolean(m.lastClass) },
  { key: 'house', label: 'House', section: 'school', done: (m) => Boolean(m.house) },
];

/** { percent, done, total, missing: [{ key, label, section }] } */
export function profileProgress(member) {
  if (!member) return { percent: 0, done: 0, total: ITEMS.length, missing: [] };
  const missing = ITEMS.filter((i) => !i.done(member)).map(({ key, label, section }) => ({ key, label, section }));
  const done = ITEMS.length - missing.length;
  return { percent: Math.round((done / ITEMS.length) * 100), done, total: ITEMS.length, missing };
}
