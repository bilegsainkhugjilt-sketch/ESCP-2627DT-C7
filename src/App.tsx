import { Navigation } from './components/Navigation';
import { users, userById } from './data/users';
import { can } from './logic/auth';
import { Profile } from './pages/Profile';
import { SignIn } from './pages/SignIn';
import { TopBar } from './components/TopBar';
import { Charging } from './pages/Charging';
import { DailyPlan } from './pages/DailyPlan';
import { FleetOverview } from './pages/FleetOverview';
import { Jobs } from './pages/Jobs';
import { WeeklyReport } from './pages/WeeklyReport';
import { useAppState } from './state/store';

export default function App() {
  const { state, dispatch, ctx } = useAppState();
  const user = userById(state.userId);

  // A0: nothing is shown before sign-in (US-09, FR-25)
  if (!user) return <SignIn accounts={users} onSignIn={(userId) => dispatch({ type: 'login', userId })} />;

  const prefs = state.prefs[user.id] ?? {};
  const displayName = prefs.displayName?.trim() || user.name;
  const canPlan = can(user.role, 'plan');
  return (
    <div className="app">
      <Navigation current={state.page} onNavigate={(page) => dispatch({ type: 'navigate', page })} user={user} displayName={displayName} onSignOut={() => dispatch({ type: 'logout' })} />
      <div className="main">
        <TopBar scenario={state.scenario} onReset={can(user.role, 'test-disruptions') ? () => dispatch({ type: 'reset' }) : undefined} />
        <main className="content" id="main">
          {state.page === 'fleet' && <FleetOverview ctx={ctx} assignments={state.assignments} />}
          {state.page === 'jobs' && <Jobs ctx={ctx} assignments={state.assignments} onGenerate={canPlan ? () => dispatch({ type: 'generate' }) : undefined} />}
          {state.page === 'plan' && <DailyPlan state={state} ctx={ctx} dispatch={dispatch} canEdit={canPlan} />}
          {state.page === 'charging' && <Charging ctx={ctx} assignments={state.assignments} />}
          {state.page === 'profile' && (
            <Profile key={user.id} user={user} prefs={prefs} assignments={state.assignments} onSave={(patch) => dispatch({ type: 'prefs', patch })} onSignOut={() => dispatch({ type: 'logout' })} />
          )}
          {state.page === 'report' && <WeeklyReport ctx={ctx} assignments={state.assignments} />}
        </main>
      </div>
    </div>
  );
}
