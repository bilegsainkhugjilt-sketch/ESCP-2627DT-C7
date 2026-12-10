// App state: one reducer, persisted in localStorage, with Reset demo (NFR-12).
// Also holds who is signed in and each user's preferences (US-09, US-10); role rules are enforced here (FR-27).
import { useEffect, useMemo, useReducer } from 'react';
import { chargers, defaultScenario, drivers, jobs, rushJob, trucks } from '../data/seedData';
import { userById } from '../data/users';
import { can } from '../logic/auth';
import { applyReassign, approve, replan, type PlanContext } from '../logic/planner';
import type { Assignment, Scenario } from '../types/domain';

export type PageId = 'fleet' | 'jobs' | 'plan' | 'charging' | 'report' | 'profile';

/** What a user may change about their own account (FR-28). */
export interface Prefs { displayName?: string; startPage?: PageId }

export interface AppState {
  page: PageId;
  scenario: Scenario;
  assignments: Assignment[];
  planGenerated: boolean;
  notice: string | null;
  /** signed-in demo account, or null on the sign-in screen (US-09) */
  userId: string | null;
  prefs: Record<string, Prefs>;
}

export type Action =
  | { type: 'navigate'; page: PageId }
  | { type: 'generate' }
  | { type: 'approve'; jobIds: string[] }
  | { type: 'reassign'; jobId: string; truckId: string }
  | { type: 'scenario'; patch: Partial<Scenario>; label: string }
  | { type: 'dismiss' }
  | { type: 'login'; userId: string }
  | { type: 'logout' }
  | { type: 'prefs'; patch: Prefs }
  | { type: 'reset' };

const STORAGE_KEY = 'voltlane-demo-v2';

export const initialState: AppState = {
  page: 'fleet',
  scenario: defaultScenario,
  assignments: [],
  planGenerated: false,
  notice: null,
  userId: null,
  prefs: {},
};

export function contextFor(scenario: Scenario): PlanContext {
  return {
    trucks,
    jobs: scenario.rushOrder ? [...jobs, rushJob] : jobs,
    drivers,
    chargers: chargers.map((c) => (c.kind === 'public' ? { ...c, available: !scenario.chargerOutage } : c)),
    scenario,
  };
}

const PLAN_ACTIONS = ['generate', 'approve', 'reassign'];

export function reducer(state: AppState, action: Action): AppState {
  // Role rules (FR-27): only a dispatcher changes the plan or runs tests. Checked here as well as in the UI.
  const role = userById(state.userId)?.role;
  if (PLAN_ACTIONS.includes(action.type) && !can(role, 'plan')) return state;
  if ((action.type === 'scenario' || action.type === 'reset') && !can(role, 'test-disruptions')) return state;

  switch (action.type) {
    case 'login': {
      const user = userById(action.userId);
      if (!user) return state;
      const start = state.prefs[user.id]?.startPage ?? (user.role === 'operations' ? 'report' : 'fleet');
      return { ...state, userId: user.id, page: start };
    }
    case 'logout':
      return { ...state, userId: null, page: 'fleet' };
    case 'prefs':
      if (!state.userId) return state;
      return { ...state, prefs: { ...state.prefs, [state.userId]: { ...state.prefs[state.userId], ...action.patch } } };
    case 'navigate':
      return { ...state, page: action.page };
    case 'generate': {
      const ctx = contextFor(state.scenario);
      return { ...state, assignments: replan(state.assignments, ctx), planGenerated: true, page: 'plan', notice: null };
    }
    case 'approve':
      return {
        ...state,
        notice: null,
        // record who decided (FR-30)
        assignments: approve(state.assignments, action.jobIds).map((a) =>
          action.jobIds.includes(a.jobId) && a.status === 'approved' && !a.decidedBy ? { ...a, decidedBy: state.userId ?? undefined } : a),
      };
    case 'reassign': {
      const ctx = contextFor(state.scenario);
      return {
        ...state,
        notice: null,
        assignments: applyReassign(state.assignments, action.jobId, action.truckId, ctx).map((a) =>
          a.jobId === action.jobId ? { ...a, decidedBy: state.userId ?? undefined } : a),
      };
    }
    case 'scenario': {
      const scenario = { ...state.scenario, ...action.patch };
      if (!state.planGenerated) return { ...state, scenario, notice: `${action.label}. Generate a plan to see the effect.` };
      const next = replan(state.assignments, contextFor(scenario));
      const replaced = next.filter((a) => a.replaces).length;
      const notice = replaced > 0
        ? `${action.label}. ${replaced} approved ${replaced === 1 ? 'job no longer works' : 'jobs no longer work'}; VoltLane proposed a replacement for each. Review them below.`
        : `${action.label}. Every approved job still works; open proposals were updated.`;
      return { ...state, scenario, assignments: next, notice };
    }
    case 'dismiss':
      return { ...state, notice: null };
    case 'reset':
      // restores the demo data; the user stays signed in and keeps their preferences
      return { ...initialState, userId: state.userId, prefs: state.prefs };
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<AppState>;
    return { ...initialState, ...saved, scenario: { ...defaultScenario, ...saved.scenario } };
  } catch {
    return initialState;
  }
}

export function useAppState() {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: the demo still works for this session */
    }
  }, [state]);
  const ctx = useMemo(() => contextFor(state.scenario), [state.scenario]);
  return { state, dispatch, ctx };
}
