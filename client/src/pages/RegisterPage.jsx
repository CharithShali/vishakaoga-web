import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiForm } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import MemberCard from '../components/MemberCard.jsx';
import PhotoCropper from '../components/PhotoCropper.jsx';

// Only the essentials. Everything else is added after approval on "My profile".
const EMPTY = {
  branch: '',
  fullName: '',
  email: '',
  phone: '',
  batchYear: '',
  password: '',
  confirmPassword: '',
  consent: false,
};

export default function RegisterPage() {
  const { user } = useAuth();
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [photoBlob, setPhotoBlob] = useState(null);
  const [cropping, setCropping] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  useEffect(() => {
    api('/branches').then((d) => setBranches(d.branches)).catch((e) => setError(e.message));
  }, []);

  // Preview link for the cropped photo, freed when it changes.
  const photoPreview = useMemo(() => (photoBlob ? URL.createObjectURL(photoBlob) : null), [photoBlob]);
  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview]);

  const branch = branches.find((b) => b._id === form.branch);

  // ---- small helpers to update the form ----
  const field = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };
  function check() {
    if (!form.branch) return 'Choose your OGA branch.';
    if (!photoBlob) return 'Add a photo for your membership card.';
    if (form.password.length < 8) return 'Use at least 8 characters for your password.';
    if (form.password !== form.confirmPassword) return 'The two passwords are different.';
    if (!form.consent) return 'Please tick the box to agree to share your details with members.';
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = check();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setBusy(true);

    const { confirmPassword: _confirm, ...rest } = form;
    const data = { ...rest, batchYear: Number(form.batchYear) };

    const body = new FormData();
    body.append('data', JSON.stringify(data));
    body.append('photo', photoBlob, 'photo.jpg');

    try {
      const res = await apiForm('/registrations', body);
      setDone(res.message);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className="container page narrow">
        <h1>You're already a member</h1>
        <p><Link to="/card">See your membership card</Link>.</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="container page narrow">
        <h1>Registration sent</h1>
        <div className="card">
          <p>{done}</p>
          <Link to="/" className="btn btn-navy">Back to home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page register-layout">
      <form className="register-form" onSubmit={handleSubmit} noValidate>
        <div>
          <h1>Join the association</h1>
          <p className="muted">
            Takes about a minute. After you're approved, add the rest (school years, house, work)
            on <strong>My profile</strong>.
          </p>
        </div>

        {/* ---- Branch ---- */}
        <fieldset className="card fieldset">
          <legend>Your branch *</legend>
          <p className="muted small">
            Which branch of the OGA do you want to join? Choose the one closest to where you live or
            where you want to take part. Your branch coordinator approves your registration, and your
            branch's events and news are shown to you first.
          </p>
          <div className="branch-picker">
            {branches.map((b) => (
              <label key={b._id} className={form.branch === b._id ? 'branch-option selected' : 'branch-option'}>
                <input type="radio" name="branch" value={b._id} checked={form.branch === b._id}
                  onChange={field('branch')} />
                <span className="branch-option-name">{b.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* ---- About you ---- */}
        <fieldset className="card fieldset">
          <legend>About you</legend>
          <div className="grid-fields">
            <label className="field">
              Full name *
              <input type="text" autoComplete="name" value={form.fullName} onChange={field('fullName')} required />
            </label>
            <label className="field">
              Batch (the year you left school) *
              <input type="number" inputMode="numeric" placeholder="YYYY" value={form.batchYear}
                onChange={field('batchYear')} required />
            </label>
            <label className="field">
              Mobile number *
              <input type="tel" autoComplete="tel" placeholder="07X XXX XXXX" value={form.phone}
                onChange={field('phone')} required />
            </label>
            <label className="field">
              Email *
              <input type="email" autoComplete="email" value={form.email} onChange={field('email')} required />
            </label>
          </div>
        </fieldset>

        {/* ---- Photo ---- */}
        <fieldset className="card fieldset">
          <legend>Your photo *</legend>
          <p className="muted small">
            This goes on your membership card. Only members and the committee can see it.
          </p>
          {cropping ? (
            <PhotoCropper
              onDone={(blob) => {
                setPhotoBlob(blob);
                setCropping(false);
              }}
              onCancel={photoBlob ? () => setCropping(false) : undefined}
            />
          ) : (
            <div className="row-actions">
              <span className="muted">Photo added. Check it on the card preview.</span>
              <button type="button" className="btn" onClick={() => setCropping(true)}>Change photo</button>
            </div>
          )}
        </fieldset>

        {/* ---- Login ---- */}
        <fieldset className="card fieldset">
          <legend>Your login</legend>
          <p className="muted small">
            You log in with your email and this password once your registration is approved.
          </p>
          <div className="grid-fields">
            <label className="field">
              Password * (at least 8 characters)
              <input type="password" autoComplete="new-password" value={form.password}
                onChange={field('password')} required />
            </label>
            <label className="field">
              Type the password again *
              <input type="password" autoComplete="new-password" value={form.confirmPassword}
                onChange={field('confirmPassword')} required />
            </label>
          </div>
        </fieldset>

        <label className="check">
          <input type="checkbox" checked={form.consent} onChange={field('consent')} />
          I agree that my name, branch, batch and photo (and any school details I add to my profile
          later) are shown to other members. My phone, email and address are seen only by the committee.
        </label>

        {error && <p className="alert alert-error" role="alert">{error}</p>}

        <div className="row-actions">
          <button type="submit" className="btn btn-gold btn-lg" disabled={busy}>
            {busy ? 'Sending…' : 'Send registration'}
          </button>
          <Link to="/">Cancel</Link>
        </div>
      </form>

      <aside className="register-aside">
        <p className="eyebrow">Your card preview</p>
        <MemberCard
          name={form.fullName}
          branchName={branch?.name}
          batchYear={form.batchYear}
          photoUrl={photoPreview}
          status="Waiting for approval"
        />
        <div className="card steps-card">
          <h2>What happens next</h2>
          <ol>
            <li>The {branch ? branch.name : 'branch'} committee checks your details, usually within a few days.</li>
            <li>Once approved, log in with your email and password.</li>
            <li>Add your school years, house and work on <strong>My profile</strong>, so batchmates can find you.</li>
            <li>Your card gets its member number and QR code. Show it at events in any branch.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
