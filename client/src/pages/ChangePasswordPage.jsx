import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';

// Change your own password. After the main admin resets a password, members are
// sent here first and must choose their own before using the site.
export default function ChangePasswordPage() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const forced = Boolean(user?.mustChangePassword);
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 8) return setError('Use at least 8 characters for the new password.');
    if (form.newPassword !== form.confirm) return setError('The two new passwords are not the same.');
    setBusy(true);
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      await refresh(); // clears "must change password"
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="container page narrow">
        <h1>Password changed</h1>
        <p className="alert alert-ok">Your new password is saved. Use it next time you log in.</p>
        <button type="button" className="btn btn-navy btn-lg" onClick={() => navigate('/card')}>Go to my card</button>
      </div>
    );
  }

  return (
    <div className="container page narrow">
      {!forced && <p><Link to="/profile">← My profile</Link></p>}
      <h1>{forced ? 'Choose a new password' : 'Change password'}</h1>
      {forced && (
        <p className="alert">
          You logged in with a temporary password from the committee. Please choose your own
          password now. You can use the website after that.
        </p>
      )}
      <form className="card form" onSubmit={save} noValidate>
        <label className="field">
          {forced ? 'Temporary password' : 'Current password'}
          <input type="password" autoComplete="current-password" value={form.currentPassword}
            onChange={field('currentPassword')} required />
        </label>
        <label className="field">
          <span className="field-label">New password <span className="muted small">(at least 8 characters)</span></span>
          <input type="password" autoComplete="new-password" value={form.newPassword}
            onChange={field('newPassword')} minLength={8} required />
        </label>
        <label className="field">
          New password again
          <input type="password" autoComplete="new-password" value={form.confirm}
            onChange={field('confirm')} required />
        </label>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <div className="row-actions">
          <button type="submit" className="btn btn-navy btn-lg" disabled={busy}>
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </div>
      </form>
    </div>
  );
}
