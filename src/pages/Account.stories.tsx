// A0 Sign in and A6 Profile (design.md §4): sign-in form, profile for each role.
import type { Meta, StoryObj } from '@storybook/react-vite';
import type React from 'react';
import { defaultScenario } from '../data/seedData';
import { users } from '../data/users';
import { approve, planDay } from '../logic/planner';
import { contextFor } from '../state/store';
import { Profile } from './Profile';
import { SignIn } from './SignIn';

const plan = approve(planDay(contextFor(defaultScenario)), ['J-01', 'J-04', 'J-03']).map((a) =>
  a.status === 'approved' ? { ...a, decidedBy: 'U-1' } : a);

const meta: Meta = { title: 'Screens/Account', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

export const SignInScreen: Story = { render: () => <SignIn accounts={users} onSignIn={() => {}} /> };

const frame = (child: React.ReactNode) => <div style={{ padding: 32, maxWidth: 1180 }}>{child}</div>;

export const ProfileDispatcher: Story = {
  render: () => frame(<Profile user={users[0]} prefs={{}} assignments={plan} onSave={() => {}} onSignOut={() => {}} />),
};
export const ProfileHeadOfOperations: Story = {
  render: () => frame(<Profile user={users[1]} prefs={{}} assignments={plan} onSave={() => {}} onSignOut={() => {}} />),
};
export const ProfileBeforeAnyPlan: Story = {
  render: () => frame(<Profile user={users[0]} prefs={{ displayName: 'Stefan K.' }} assignments={[]} onSave={() => {}} onSignOut={() => {}} />),
};
