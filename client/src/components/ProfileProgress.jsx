import { Link } from 'react-router-dom';
import { profileProgress } from '../utils/profileProgress.js';

// "Your profile is 38% complete" with a bar and what is still missing.
// compact: the reminder on My card and the home page (hidden once complete).
export default function ProfileProgress({ member, compact = false, onPick }) {
  const p = profileProgress(member);
  if (compact && p.percent === 100) return null;

  return (
    <section className={compact ? 'profile-progress card compact' : 'profile-progress'} aria-label="Profile completeness">
      <div className="profile-progress-head">
        <strong>{p.percent === 100 ? 'Your profile is complete' : `Your profile is ${p.percent}% complete`}</strong>
        <span className="muted small">{p.done} of {p.total}</span>
      </div>
      <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent}>
        <div className="progress-fill" style={{ width: `${p.percent}%` }} />
      </div>
      {p.missing.length > 0 && (
        <div className="progress-missing">
          <span className="muted small">Still to add:</span>
          {p.missing.map((m) =>
            onPick ? (
              <button key={m.key} type="button" className="filter-chip" onClick={() => onPick(m.section)}>+ {m.label}</button>
            ) : (
              <span key={m.key} className="chip">{m.label}</span>
            )
          )}
        </div>
      )}
      {compact && (
        <p className="profile-progress-cta">
          <Link to="/profile" className="btn btn-navy btn-small">Complete my profile</Link>
          <span className="muted small">It helps batchmates find you and the committee keep in touch.</span>
        </p>
      )}
    </section>
  );
}
