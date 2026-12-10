// Sign-in and role rules (US-09, FR-25–FR-27). A local check against fictional demo accounts:
// no server, no network, no real credentials (NFR-09, NFR-14).
import type { Role, User } from '../types/domain';

export type SignInResult = { ok: true; user: User } | { ok: false; error: string };

/** One message for every failure, so the form never says which half was wrong (FR-26). */
export const SIGN_IN_ERROR = 'That email and password do not match a demo account. Pick one of the two accounts on this page.';

export function signIn(accounts: User[], email: string, password: string): SignInResult {
  const user = accounts.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) return { ok: false, error: SIGN_IN_ERROR };
  return { ok: true, user };
}

/** What a role may do (FR-27). Everyone signed in may view every screen. */
export type Permission = 'plan' | 'test-disruptions' | 'view';

const PERMISSIONS: Record<Role, Permission[]> = {
  dispatcher: ['view', 'plan', 'test-disruptions'],
  operations: ['view'],
};

export function can(role: Role | undefined, permission: Permission): boolean {
  return role ? PERMISSIONS[role].includes(permission) : false;
}

export const ROLE_LABEL: Record<Role, string> = {
  dispatcher: 'Dispatcher',
  operations: 'Head of operations',
};

export const ROLE_CAN: Record<Role, string[]> = {
  dispatcher: ['See every screen', 'Generate the daily plan', 'Approve or reassign jobs', 'Test disruptions and reset the demo'],
  operations: ['See every screen', 'Read the daily plan and the weekly report'],
};

export const ROLE_CANNOT: Record<Role, string[]> = {
  dispatcher: [],
  operations: ['Generate, approve or change the plan (the dispatcher decides)'],
};

/** Share of decided jobs the dispatcher accepted without changing them (product.md §1.6, PO-02). */
export function acceptance(assignments: { status: string }[]): { accepted: number; changed: number; waiting: number; rate: number | null } {
  const accepted = assignments.filter((a) => a.status === 'approved').length;
  const changed = assignments.filter((a) => a.status === 'overridden').length;
  const waiting = assignments.filter((a) => a.status === 'proposed').length;
  const decided = accepted + changed;
  return { accepted, changed, waiting, rate: decided ? accepted / decided : null };
}
