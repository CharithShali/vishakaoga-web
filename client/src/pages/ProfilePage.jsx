import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiForm } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import PhotoCropper from '../components/PhotoCropper.jsx';
import ProfileProgress from '../components/ProfileProgress.jsx';
import { PROFESSION_CATEGORIES, SCHOOL_ROLES } from '../options.js';

const toForm = (m) => ({
  fullName: m.fullName,
  nameAtSchool: m.nameAtSchool,
  phone: m.phone,
  currentCity: m.currentCity,
  address: m.address,
  profession: { ...m.profession },
  yearJoined: m.yearJoined || '',
  lastClass: m.lastClass,
  house: m.house,
  admissionNo: m.admissionNo,
  schoolRoles: [...m.schoolRoles],
  sports: m.sports,
  otherAchievements: m.otherAchievements,
});

// "My profile": she adds and updates her own details after registering.
export default function ProfilePage() {
  const { refresh } = useAuth();
  const [member, setMember] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/members/me')
      .then(({ member: m }) => {
        setMember(m);
        setForm(toForm(m));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (!form) {
    return error ? <p className="container page alert alert-error">{error}</p> : <p className="container page muted">Loading…</p>;
  }

  // The bar follows what she types, before she saves.
  const live = { ...member, ...form };
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(member));

  const field = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };
  const professionField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, profession: { ...f.profession, [key]: value } }));
  };
  const toggleRole = (role) =>
    setForm((f) => ({
      ...f,
      schoolRoles: f.schoolRoles.includes(role) ? f.schoolRoles.filter((r) => r !== role) : [...f.schoolRoles, role],
    }));
  const goTo = (section) => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { member: m } = await api('/members/me', {
        method: 'PUT',
        body: { ...form, yearJoined: form.yearJoined ? Number(form.yearJoined) : '' },
      });
      setMember((old) => ({ ...old, ...m }));
      setForm(toForm(m));
      setNotice('Your profile is saved.');
      refresh(); // her name in the header
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const houses = member.branch?.houses || [];

  return (
    <div className="container page profile-page">
      <div className="profile-head">
        {member.photoUrl ? (
          <img src={member.photoUrl} alt="" className="profile-avatar" />
        ) : (
          <span className="profile-avatar profile-avatar-empty" aria-hidden="true">?</span>
        )}
        <div>
          <h1>My profile</h1>
          <p className="muted">
            {[member.memberNo, member.branch?.name && `${member.branch.name} branch`, member.batchYear && `Batch ${member.batchYear}`]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>

      <div className="card section">
        <ProfileProgress member={live} onPick={goTo} />
      </div>

      <PhotoSection member={member} onChanged={(photoUrl) => setMember((m) => ({ ...m, photoUrl }))} />

      <form onSubmit={save} noValidate>
        <section id="about" className="card section form">
          <h2>About you</h2>
          <div className="grid-fields">
            <label className="field">
              Full name *
              <input type="text" autoComplete="name" value={form.fullName} onChange={field('fullName')} required />
            </label>
            <label className="field">
              Name at school (if different)
              <input type="text" placeholder="So batchmates can find you" value={form.nameAtSchool} onChange={field('nameAtSchool')} />
            </label>
            <label className="field">
              Mobile number *
              <input type="tel" autoComplete="tel" value={form.phone} onChange={field('phone')} required />
            </label>
            <label className="field">
              Where you live (city / country)
              <input type="text" placeholder="e.g. Bandarawela, or Melbourne" value={form.currentCity} onChange={field('currentCity')} />
            </label>
          </div>
          <label className="field">
            <span className="field-label">Address <span className="muted small">(committee only)</span></span>
            <textarea rows="2" value={form.address} onChange={field('address')} />
          </label>
        </section>

        <section id="work" className="card section form">
          <h2>Work</h2>
          <div className="grid-fields">
            <label className="field">
              Field
              <select value={form.profession.category} onChange={professionField('category')}>
                <option value="">Choose your field</option>
                {PROFESSION_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              Job title
              <input type="text" placeholder="e.g. Consultant paediatrician" value={form.profession.title} onChange={professionField('title')} />
            </label>
            <label className="field">
              Workplace / organisation
              <input type="text" value={form.profession.workplace} onChange={professionField('workplace')} />
            </label>
          </div>
          <label className="check">
            <input type="checkbox" checked={form.profession.showToMembers} onChange={professionField('showToMembers')} />
            Let other members see my profession (the committee can always see it)
          </label>
        </section>

        <section id="school" className="card section form">
          <h2>School years</h2>
          <div className="grid-fields">
            <label className="field">
              Year you joined school
              <input type="number" inputMode="numeric" placeholder="YYYY" value={form.yearJoined} onChange={field('yearJoined')} />
            </label>
            <label className="field">
              Last class
              <input type="text" placeholder="e.g. 13 A, or A/L Bio" value={form.lastClass} onChange={field('lastClass')} />
            </label>
            <label className="field">
              House
              {houses.length ? (
                <select value={form.house} onChange={field('house')}>
                  <option value="">Choose your house</option>
                  {houses.map((h) => <option key={h}>{h}</option>)}
                </select>
              ) : (
                <input type="text" value={form.house} onChange={field('house')} />
              )}
            </label>
            <label className="field">
              Admission number
              <input type="text" placeholder="If you remember it" value={form.admissionNo} onChange={field('admissionNo')} />
            </label>
          </div>
          <span className="subpanel-title">Roles you held at school</span>
          <div className="role-checks">
            {SCHOOL_ROLES.map((role) => (
              <label key={role} className="role-check">
                <input type="checkbox" checked={form.schoolRoles.includes(role)} onChange={() => toggleRole(role)} />
                {role}
              </label>
            ))}
          </div>
          <div className="grid-fields">
            <label className="field">
              Sports you played or captained
              <input type="text" placeholder="e.g. Netball (captain), Athletics" value={form.sports} onChange={field('sports')} />
            </label>
            <label className="field">
              Other roles or achievements
              <input type="text" value={form.otherAchievements} onChange={field('otherAchievements')} />
            </label>
          </div>
        </section>

        <div className="row-actions section sticky-save">
          <button type="submit" className="btn btn-navy btn-lg" disabled={busy || !changed}>
            {busy ? 'Saving…' : changed ? 'Save profile' : 'Saved'}
          </button>
          {error && <span className="alert alert-error" role="alert">{error}</span>}
          {notice && !changed && <span className="small" role="status">{notice}</span>}
        </div>
      </form>

      <section className="card section">
        <h2>Account</h2>
        <dl>
          <div className="dl-row"><dt>Email (your login)</dt><dd>{member.email}</dd></div>
          <div className="dl-row"><dt>Branch</dt><dd>{member.branch?.name}</dd></div>
          <div className="dl-row"><dt>Batch (year you left)</dt><dd>{member.batchYear || '—'}</dd></div>
          <div className="dl-row"><dt>Member number</dt><dd>{member.memberNo || 'Given when approved'}</dd></div>
        </dl>
        <p className="muted small">
          These are part of your login and member number. To change them, ask your branch coordinator.
        </p>
        <p><Link to="/account/password" className="btn">Change password</Link></p>
      </section>
    </div>
  );
}

// Change the card photo: crop, then it is saved straight away.
function PhotoSection({ member, onChanged }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(blob) {
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('photo', blob, 'photo.jpg');
      const { photoUrl } = await apiForm('/members/me/photo', form, 'PUT');
      onChanged(photoUrl);
      setOpen(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="photo" className="card section">
      <h2>Your photo</h2>
      <p className="muted small">It's on your membership card. Members and the committee can see it.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {busy && <p className="muted">Saving your photo…</p>}
      {open ? (
        <PhotoCropper onDone={upload} onCancel={() => setOpen(false)} />
      ) : (
        <div className="row-actions">
          {member.photoUrl && <img src={member.photoUrl} alt="Your card photo" className="profile-photo-preview" />}
          <button type="button" className="btn" onClick={() => setOpen(true)} disabled={busy}>
            {member.photoUrl ? 'Change photo' : 'Add a photo'}
          </button>
        </div>
      )}
    </section>
  );
}
