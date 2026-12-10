// A6 Profile (US-10, FR-28–FR-30): who is signed in, what their role may do, their preferences,
// and how many of VoltLane's suggestions were accepted without changes (product.md §1.6, PO-02).
import { useState } from 'react';
import { PAGES } from '../components/Navigation';
import { Button, PageHead, StatusBadge } from '../components/ui';
import { acceptance, ROLE_CAN, ROLE_CANNOT, ROLE_LABEL } from '../logic/auth';
import type { PageId, Prefs } from '../state/store';
import type { Assignment, User } from '../types/domain';

export const initials = (name: string) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export function Profile({ user, prefs, assignments, onSave, onSignOut }: {
  user: User; prefs: Prefs; assignments: Assignment[]; onSave: (patch: Prefs) => void; onSignOut: () => void;
}) {
  const shownName = prefs.displayName?.trim() || user.name;
  const defaultStart: PageId = user.role === 'operations' ? 'report' : 'fleet';
  const [name, setName] = useState(shownName);
  const [start, setStart] = useState<PageId>(prefs.startPage ?? defaultStart);
  const [saved, setSaved] = useState(false);
  const dirty = name.trim() !== shownName || start !== (prefs.startPage ?? defaultStart);
  const nameOk = name.trim().length >= 2;

  const mine = user.role === 'dispatcher' ? assignments.filter((a) => a.status === 'proposed' || a.decidedBy === user.id) : assignments;
  const acc = acceptance(mine);
  const rate = acc.rate === null ? null : Math.round(acc.rate * 100);

  return (
    <>
      <PageHead title="Your profile" sub="Your account, what your role can do, and your decisions today." actions={<Button onClick={onSignOut}>Sign out</Button>} />

      <div className="profile">
        <section className="panel profile-id" aria-labelledby="p-id">
          <div className="avatar" aria-hidden="true">{initials(shownName)}</div>
          <div>
            <h2 id="p-id">{shownName}</h2>
            <p className="meta"><StatusBadge tone="accent">{ROLE_LABEL[user.role]}</StatusBadge> {user.email}</p>
          </div>
          <dl className="tp-facts">
            <div><dt>Depot</dt><dd>{user.depot}</dd></div>
            <div><dt>Working hours</dt><dd>{user.workingHours}</dd></div>
            <div><dt>Account</dt><dd>Fictional demo account</dd></div>
          </dl>
        </section>

        <section className="panel" aria-labelledby="p-prefs">
          <h2 id="p-prefs">Preferences</h2>
          <form className="profile-form" onSubmit={(e) => { e.preventDefault(); if (!nameOk) return; onSave({ displayName: name.trim(), startPage: start }); setSaved(true); }}>
            <label htmlFor="display-name">Display name</label>
            <input id="display-name" value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setSaved(false); }} aria-invalid={!nameOk} aria-describedby={!nameOk ? 'name-help' : undefined} />
            {!nameOk && <p className="signin-error" id="name-help">Enter a name with at least 2 characters.</p>}

            <label htmlFor="start-page">Screen to open after sign-in</label>
            <select id="start-page" value={start} onChange={(e) => { setStart(e.target.value as PageId); setSaved(false); }}>
              {PAGES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>

            <div className="row">
              <button type="submit" className="btn btn-primary" disabled={!dirty || !nameOk}>Save changes</button>
              <span aria-live="polite" className="small muted">{saved && !dirty ? 'Saved in this browser.' : ''}</span>
            </div>
          </form>
        </section>

        <section className="panel" aria-labelledby="p-dec">
          <h2 id="p-dec">{user.role === 'dispatcher' ? 'Your decisions today' : "The dispatchers' decisions today"}</h2>
          {assignments.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>No plan yet today.</p>
          ) : (
            <>
              <p className="statement small-statement">
                {rate === null ? 'No decisions yet.' : <><b>{rate}%</b> of decided jobs were accepted without changes.</>}
              </p>
              <dl className="tp-facts">
                <div><dt>Approved as suggested</dt><dd>{acc.accepted}</dd></div>
                <div><dt>Changed to another truck</dt><dd>{acc.changed}</dd></div>
                <div><dt>Still waiting for a decision</dt><dd>{acc.waiting}</dd></div>
              </dl>
              <p className="footnote">VoltLane's target is at least 70% accepted without changes after four weeks. A low share means the suggestions need work, not the dispatcher.</p>
            </>
          )}
        </section>

        <section className="panel" aria-labelledby="p-role">
          <h2 id="p-role">What a {ROLE_LABEL[user.role].toLowerCase()} can do</h2>
          <ul className="can">
            {ROLE_CAN[user.role].map((t) => <li key={t}><span aria-hidden="true">✓</span> {t}</li>)}
            {ROLE_CANNOT[user.role].map((t) => <li key={t} className="cannot"><span aria-hidden="true">✕</span> Cannot: {t.charAt(0).toLowerCase() + t.slice(1)}</li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
