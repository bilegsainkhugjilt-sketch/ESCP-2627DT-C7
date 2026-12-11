// Decision rows in every state (design.md §4): proposed, break charge, late charge, not electric,
// approved, changed by the dispatcher, replaces an approved job. The data comes from the real planner,
// so the sentences and energy bars are the ones the app shows.
import type { Meta, StoryObj } from '@storybook/react-vite';
import { defaultScenario, jobs, trucks } from '../data/seedData';
import { applyReassign, approve, planDay, replan } from '../logic/planner';
import { contextFor } from '../state/store';
import type { Assignment } from '../types/domain';
import { RecommendationCard } from './RecommendationCard';

const ctx = contextFor(defaultScenario);
const plan = planDay(ctx);
const job = (id: string) => jobs.find((j) => j.id === id)!;
const row = (list: Assignment[], jobId: string) => {
  const assignment = list.find((a) => a.jobId === jobId)!;
  return { job: job(jobId), truck: trucks.find((t) => t.id === assignment.truckId), distanceKm: job(jobId).distanceKm, assignment };
};

const approvedAll = approve(plan, jobs.map((j) => j.id)).map((a) => ({ ...a, decidedBy: 'U-1' }));
const afterOutage = replan(approvedAll, contextFor({ ...defaultScenario, chargerOutage: true }));
const replaced = afterOutage.find((a) => a.replaces)!;

const meta: Meta<typeof RecommendationCard> = {
  title: 'Components/RecommendationCard',
  component: RecommendationCard,
  decorators: [(Story) => <div className="decisions" style={{ width: 1100, background: 'var(--color-surface)' }}><Story /></div>],
  args: { ...row(plan, 'J-04'), onApprove: () => {}, onReassign: () => {} },
};
export default meta;
type Story = StoryObj<typeof RecommendationCard>;

export const Proposed: Story = {};
export const FeasibleWithBreakCharge: Story = { args: row(plan, 'J-02') };
export const ChargeEndsAfterShift: Story = { args: row(plan, 'J-08') };
export const NotElectric: Story = { args: row(plan, 'J-07') };
export const Approved: Story = { args: { ...row(approvedAll, 'J-04'), onApprove: undefined } };
export const ChangedByDispatcher: Story = {
  args: { ...row(applyReassign(plan, 'J-04', 'D-02', ctx).map((a) => (a.jobId === 'J-04' ? { ...a, decidedBy: 'U-1' } : a)), 'J-04'), onApprove: undefined },
};
export const ReplacesApprovedAfterDisruption: Story = { args: row(afterOutage, replaced.jobId) };
