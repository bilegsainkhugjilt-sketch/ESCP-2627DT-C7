// Tests for disruptions, charging rules, KPIs and app state
// (US-06–US-10; FR-14–FR-21, FR-24–FR-30; NFR-03, NFR-06, NFR-07, NFR-08, NFR-12).
import { describe, expect, it } from 'vitest';
import { DIESEL_CO2_KG_PER_L, DIESEL_L_PER_100KM, DIESEL_TOLL_EUR_PER_KM } from '../../data/constants';
import { defaultScenario, jobs, rushJob, trucks } from '../../data/seedData';
import { history } from '../../data/seedHistory';
import { users } from '../../data/users';
import { contextFor, initialState, reducer } from '../../state/store';
import type { Job } from '../../types/domain';
import { acceptance, can, SIGN_IN_ERROR, signIn } from '../auth';
import { buildChargingSchedule } from '../charging';
import { planSummary, weeklyReport } from '../kpis';
import { approve, planDay, replan } from '../planner';
import { effectiveDistanceKm, predictedRangeKm } from '../range';
import { toMin } from '../time';

const ctx = contextFor(defaultScenario);
const truck = (id: string) => trucks.find((t) => t.id === id)!;

describe('new order during the day (UN-05, FR-17, FR-18, NFR-07)', () => {
  const withOrder = contextFor({ ...defaultScenario, rushOrder: true });

  it('adds J-09 as a proposal and leaves approved jobs approved', () => {
    const approved = approve(planDay(ctx), jobs.map((j) => j.id));
    const next = replan(approved, withOrder);
    const j09 = next.find((a) => a.jobId === rushJob.id)!;
    expect(j09.status).toBe('proposed');
    expect(next.filter((a) => a.jobId !== rushJob.id).every((a) => a.status === 'approved')).toBe(true);
  });

  it('gives J-09 to an e-truck only if it still arrives above its reserve', () => {
    const next = replan(approve(planDay(ctx), jobs.map((j) => j.id)), withOrder);
    const j09 = next.find((a) => a.jobId === rushJob.id)!;
    const t = truck(j09.truckId!);
    if (t.powertrain === 'electric') expect(j09.reserveAfterPercent!).toBeGreaterThanOrEqual(t.reservePercent!);
    expect(j09.explanation.length).toBeGreaterThan(20);
  });

  it('withdrawing the order removes it, even if it was approved', () => {
    const all = approve(replan(planDay(ctx), withOrder), [...jobs.map((j) => j.id), rushJob.id]);
    const back = replan(all, ctx);
    expect(back.some((a) => a.jobId === rushJob.id)).toBe(false);
    expect(back).toHaveLength(jobs.length);
  });
});

describe('other disruptions (FR-03, FR-17)', () => {
  it('a road closure adds a 40 km detour to that job only', () => {
    const closed = contextFor({ ...defaultScenario, delayedJobId: 'J-01' });
    expect(effectiveDistanceKm(jobs[0], closed.scenario)).toBe(jobs[0].distanceKm + 40);
    expect(effectiveDistanceKm(jobs[1], closed.scenario)).toBe(jobs[1].distanceKm);
  });

  it('a cold day shortens every e-truck range and never plans below the reserve', () => {
    const cold = contextFor({ ...defaultScenario, temperatureC: -5 });
    for (const t of trucks.filter((x) => x.powertrain === 'electric')) {
      expect(predictedRangeKm(t, cold.scenario)).toBeLessThan(predictedRangeKm(t, ctx.scenario));
    }
    for (const a of planDay(cold)) {
      const t = truck(a.truckId!);
      if (t.powertrain === 'electric') expect(a.reserveAfterPercent!).toBeGreaterThanOrEqual(t.reservePercent! - 0.01);
    }
  });
});

describe('charging rules (FR-14, FR-15, NFR-06)', () => {
  const plan = planDay(ctx);
  const sessions = buildChargingSchedule(plan, ctx);

  it('every public charge is exactly the 45-minute break and starts inside the job', () => {
    for (const a of plan.filter((x) => x.breakCharge)) {
      const job = jobs.find((j) => j.id === a.jobId)!;
      const b = a.breakCharge!;
      expect(toMin(b.end) - toMin(b.start)).toBe(45);
      expect(toMin(b.start)).toBeGreaterThanOrEqual(toMin(job.windowStart));
      expect(toMin(b.start)).toBeLessThan(toMin(job.windowEnd));
    }
  });

  it('every e-truck with a job gets a depot charge after its last job', () => {
    const busy = new Set(plan.filter((a) => truck(a.truckId!).powertrain === 'electric').map((a) => a.truckId));
    for (const id of busy) {
      const depot = sessions.filter((s) => s.truckId === id && s.kind === 'depot');
      expect(depot).toHaveLength(1);
      expect(depot[0].energyKWh).toBeGreaterThan(0);
    }
  });

  it('plans no public charging while the public charger is out of service', () => {
    const outage = contextFor({ ...defaultScenario, chargerOutage: true });
    expect(planDay(outage).some((a) => a.breakCharge)).toBe(false);
  });
});

describe('weekly report (FR-19–FR-21, FR-24, NFR-08)', () => {
  it('counts history only until the dispatcher approves something', () => {
    const none = weeklyReport(history, [], ctx, 'Thu');
    const proposedOnly = weeklyReport(history, planDay(ctx), ctx, 'Thu');
    expect(proposedOnly.electricKm).toBe(none.electricKm);
    expect(proposedOnly.days).toHaveLength(history.length);
  });

  it('approved electric jobs add km, toll saved and CO₂ avoided', () => {
    const none = weeklyReport(history, [], ctx, 'Thu');
    const approved = weeklyReport(history, approve(planDay(ctx), jobs.map((j) => j.id)), ctx, 'Thu');
    expect(approved.electricKm).toBeGreaterThan(none.electricKm);
    expect(approved.tollSavedEur).toBeGreaterThan(none.tollSavedEur);
    expect(approved.co2AvoidedKg).toBeGreaterThan(none.co2AvoidedKg);
    expect(approved.electricShare).toBeGreaterThan(0);
    expect(approved.electricShare).toBeLessThan(1);
  });

  it('uses the toll rate and diesel consumption of each truck\'s weight class', () => {
    const r = weeklyReport(history, [], ctx, 'Thu');
    let toll = 0;
    let co2 = 0;
    for (const day of history) {
      for (const row of day.trucks) {
        const t = truck(row.truckId);
        if (t.powertrain !== 'electric') continue;
        toll += row.tollKm * DIESEL_TOLL_EUR_PER_KM[t.weightClass];
        co2 += row.km * (DIESEL_L_PER_100KM[t.weightClass] / 100) * DIESEL_CO2_KG_PER_L;
      }
    }
    expect(r.tollSavedEur).toBe(Math.round(toll));
    expect(r.co2AvoidedKg).toBe(Math.round(co2));
  });

  it('the plan summary matches the plan', () => {
    const plan = planDay(ctx);
    const s = planSummary(plan, ctx);
    expect(s.jobs).toBe(jobs.length);
    expect(s.proposed).toBe(jobs.length);
    expect(s.electricJobs).toBe(plan.filter((a) => truck(a.truckId!).powertrain === 'electric').length);
  });
});

describe('speed (NFR-03)', () => {
  it('plans 50 jobs in under 2 seconds', () => {
    const many: Job[] = Array.from({ length: 50 }, (_, i) => ({
      ...jobs[i % jobs.length],
      id: `T-${i + 1}`,
      distanceKm: 40 + ((i * 37) % 260),
      windowStart: `${String(6 + (i % 5) * 2).padStart(2, '0')}:00`,
      windowEnd: `${String(8 + (i % 5) * 2).padStart(2, '0')}:00`,
    }));
    const big = { ...ctx, jobs: many };
    const t0 = performance.now();
    const plan = planDay(big);
    expect(performance.now() - t0).toBeLessThan(2000);
    expect(plan).toHaveLength(50);
  });
});

describe('sign-in and roles (US-09, FR-25–FR-27, FR-30)', () => {
  const stefan = users.find((u) => u.role === 'dispatcher')!;
  const claudia = users.find((u) => u.role === 'operations')!;

  it('accepts a demo account, ignoring case and spaces in the email', () => {
    const r = signIn(users, `  ${stefan.email.toUpperCase()} `, stefan.password);
    expect(r.ok && r.user.id).toBe(stefan.id);
  });

  it('gives the same message for a wrong email and a wrong password', () => {
    const wrongPw = signIn(users, stefan.email, 'nope');
    const wrongEmail = signIn(users, 'nobody@voltlane.example', stefan.password);
    expect(wrongPw).toEqual({ ok: false, error: SIGN_IN_ERROR });
    expect(wrongEmail).toEqual(wrongPw);
  });

  it('only the dispatcher may change the plan', () => {
    expect(can('dispatcher', 'plan')).toBe(true);
    expect(can('operations', 'plan')).toBe(false);
    expect(can('operations', 'view')).toBe(true);
    expect(can(undefined, 'view')).toBe(false);
  });

  it('the app state refuses plan changes from the head of operations and from nobody', () => {
    const asClaudia = reducer(initialState, { type: 'login', userId: claudia.id });
    expect(asClaudia.page).toBe('report');
    expect(reducer(asClaudia, { type: 'generate' })).toBe(asClaudia);
    expect(reducer(initialState, { type: 'generate' })).toBe(initialState);
    expect(reducer(asClaudia, { type: 'scenario', patch: { chargerOutage: true }, label: 'x' })).toBe(asClaudia);
  });

  it('records who approved or changed a job, and counts the acceptance share', () => {
    let s = reducer(reducer(initialState, { type: 'login', userId: stefan.id }), { type: 'generate' });
    s = reducer(s, { type: 'approve', jobIds: ['J-01', 'J-04', 'J-03'] });
    s = reducer(s, { type: 'reassign', jobId: 'J-05', truckId: 'D-02' });
    expect(s.assignments.find((a) => a.jobId === 'J-01')!.decidedBy).toBe(stefan.id);
    expect(s.assignments.find((a) => a.jobId === 'J-05')!.decidedBy).toBe(stefan.id);
    expect(s.assignments.find((a) => a.jobId === 'J-06')!.decidedBy).toBeUndefined();
    const acc = acceptance(s.assignments);
    expect(acc.accepted).toBe(3);
    expect(acc.changed).toBe(1);
    expect(acc.rate).toBeCloseTo(0.75);
  });

  it('keeps preferences per user and opens the chosen start screen at the next sign-in (FR-28, FR-29)', () => {
    let s = reducer(initialState, { type: 'login', userId: stefan.id });
    s = reducer(s, { type: 'prefs', patch: { displayName: 'Stefan K.', startPage: 'plan' } });
    s = reducer(s, { type: 'logout' });
    expect(s.userId).toBeNull();
    s = reducer(s, { type: 'login', userId: stefan.id });
    expect(s.page).toBe('plan');
    expect(s.prefs[stefan.id].displayName).toBe('Stefan K.');
    expect(s.prefs[claudia.id]).toBeUndefined();
  });
});

describe('app state (NFR-07, NFR-12)', () => {
  const signedIn = reducer(initialState, { type: 'login', userId: 'U-1' });

  it('a test before any plan only sets the scenario and tells the dispatcher', () => {
    const s = reducer(signedIn, { type: 'scenario', patch: { chargerOutage: true }, label: 'Public charger out of service' });
    expect(s.assignments).toHaveLength(0);
    expect(s.notice).toMatch(/Generate a plan/);
  });

  it('Reset demo restores the starting data and keeps the user signed in', () => {
    let s = reducer(signedIn, { type: 'generate' });
    s = reducer(s, { type: 'approve', jobIds: ['J-01'] });
    s = reducer(s, { type: 'scenario', patch: { rushOrder: true }, label: 'New order' });
    expect(s.assignments.length).toBeGreaterThan(jobs.length - 1);
    expect(reducer(s, { type: 'reset' })).toEqual(signedIn);
  });

  it('generating again never turns an approved job back into a proposal', () => {
    let s = reducer(signedIn, { type: 'generate' });
    s = reducer(s, { type: 'approve', jobIds: ['J-01', 'J-04'] });
    s = reducer(s, { type: 'generate' });
    expect(s.assignments.filter((a) => a.status === 'approved').map((a) => a.jobId).sort()).toEqual(['J-01', 'J-04']);
  });
});
