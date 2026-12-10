// A0 Sign in (US-09, FR-25, FR-26). Fictional demo accounts, checked in the browser only (NFR-09, NFR-14).
import { useState, type FormEvent } from 'react';
import { Button } from '../components/ui';
import { ROLE_LABEL, signIn } from '../logic/auth';
import type { User } from '../types/domain';

export function SignIn({ accounts, onSignIn }: { accounts: User[]; onSignIn: (userId: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = signIn(accounts, email, password);
    if (result.ok) onSignIn(result.user.id);
    else setError(result.error);
  };

  return (
    <div className="signin">
      <section className="signin-brand" aria-hidden="true">
        <div className="wordmark">Volt<span>Lane</span></div>
        <svg width="100%" height="10" viewBox="0 0 400 10" preserveAspectRatio="none">
          <rect x="0" y="0" width="400" height="1.5" fill="var(--color-text-muted)" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 30} y="6" width="18" height="3" fill="var(--color-charge)" />)}
        </svg>
        <p>Plan the whole fleet at once. Know which jobs your electric trucks can safely do, and see why.</p>
      </section>

      <main className="signin-main" id="main">
        <h1>Sign in</h1>
        <p className="muted">Use your VoltLane account for {accounts[0].depot}.</p>

        <form onSubmit={submit} noValidate>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} aria-invalid={!!error} aria-describedby={error ? 'signin-error' : undefined} />

          <label htmlFor="password">Password</label>
          <div className="pw">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} aria-invalid={!!error} aria-describedby={error ? 'signin-error' : undefined} />
            <Button aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</Button>
          </div>

          <div aria-live="assertive">
            {error && <p className="signin-error" id="signin-error" role="alert">{error}</p>}
          </div>

          <button type="submit" className="btn btn-primary signin-submit">Sign in</button>
        </form>

        <section className="demo-accounts" aria-labelledby="demo-title">
          <h2 id="demo-title">Demo accounts</h2>
          <p className="muted small">This is a prototype. Both people are fictional, and sign-in is checked in your browser only; nothing is sent anywhere.</p>
          <ul>
            {accounts.map((u) => (
              <li key={u.id}>
                <div>
                  <b>{u.name}</b> <span className="badge badge-neutral">{ROLE_LABEL[u.role]}</span>
                  <span className="meta">{u.email}, password {u.password}</span>
                </div>
                <Button onClick={() => { setEmail(u.email); setPassword(u.password); setError(null); }} aria-label={`Fill in ${u.name}'s account`}>Fill in</Button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
