import { ROLE_LABEL } from '../logic/auth';
import type { PageId } from '../state/store';
import type { User } from '../types/domain';

export const PAGES: { id: Exclude<PageId, 'profile'>; label: string; key: string }[] = [
  { id: 'fleet', label: 'Fleet', key: 'A1' },
  { id: 'jobs', label: 'Jobs', key: 'A2' },
  { id: 'plan', label: 'Daily plan', key: 'A3' },
  { id: 'charging', label: 'Charging', key: 'A4' },
  { id: 'report', label: 'Weekly report', key: 'A5' },
];

/** Sidebar navigation (design.md §4, product.md §4.1). Screen IDs A1–A5 are kept as tooltips; the signed-in user opens A6 Profile. */
export function Navigation({ current, onNavigate, user, displayName, onSignOut }: {
  current: PageId; onNavigate: (p: PageId) => void; user: User; displayName: string; onSignOut: () => void;
}) {
  const initials = displayName.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <nav className="sidebar" aria-label="Main">
      <div className="brand">
        <div className="wordmark">Volt<span>Lane</span></div>
        {/* lane marking: solid edge line + dashed centre line, the dashes in charge lime */}
        <svg width="112" height="8" viewBox="0 0 112 8" aria-hidden="true">
          <rect x="0" y="0" width="112" height="1.5" fill="var(--color-text-muted)" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 20} y="5" width="12" height="3" fill="var(--color-charge)" />)}
        </svg>
      </div>
      <ul className="nav">
        {PAGES.map((p) => (
          <li key={p.id}>
            <button aria-current={current === p.id ? 'page' : undefined} title={`Screen ${p.key}`} onClick={() => onNavigate(p.id)}>
              {p.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="account">
        <button className="account-chip" aria-current={current === 'profile' ? 'page' : undefined} onClick={() => onNavigate('profile')} title="Screen A6" aria-label={`Your profile: ${displayName}, ${ROLE_LABEL[user.role]}`}>
          <span className="avatar small-avatar" aria-hidden="true">{initials}</span>
          <span><b>{displayName}</b><span className="meta">{ROLE_LABEL[user.role]}</span></span>
        </button>
        <button className="account-out" onClick={onSignOut}>Sign out</button>
      </div>
      <p className="sidebar-foot">Prototype with fictional data. No live connections.</p>
    </nav>
  );
}
