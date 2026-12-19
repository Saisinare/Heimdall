import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fillIn, openApp } from './fakeBackend.jsx';

const ADMIN_REPORT = '/api/admin/reports/REP-207';

// A small backend that remembers one report between the steps.
function rememberOneReport() {
  let report;
  return {
    'GET /api/organizations/acme': { name: 'Acme' },
    'POST /api/organizations/acme/reports': (sent) => {
      report = {
        ...sent,
        reference: 'REP-207',
        team: 'Backend',
        matchReason: 'Closest to "A payment failed" (0.71)',
        reviewStatus: 'awaiting-review',
        jiraStatus: 'pending',
        lastKnownStatus: 'Received',
        createdAt: '2026-12-19T09:30:00.000Z',
        reportCount: 1,
        similarReports: [],
      };
      return { reference: 'REP-207' };
    },
    'GET /api/organizations/acme/reports/REP-207/status': () => ({
      reference: 'REP-207',
      status: report.lastKnownStatus,
      upToDate: true,
    }),
    'POST /api/auth/login': {
      token: 'acme-token',
      organization: { name: 'Acme', slug: 'acme' },
    },
    'GET /api/admin/reports': () => [report],
    'GET /api/admin/teams': [
      { _id: '1', name: 'Backend', jiraLabel: 'team-backend', description: 'A payment failed.' },
    ],
    [`GET ${ADMIN_REPORT}`]: () => report,
    [`POST ${ADMIN_REPORT}/approve`]: ({ team }) => {
      report = {
        ...report,
        team,
        reviewStatus: 'approved',
        jiraStatus: 'created',
        jiraKey: 'DEMO-207', // a ticket in the fake Jira
        lastKnownStatus: 'Open',
      };
      return report;
    },
  };
}

test('a bug goes from the report form to a ticket, and its status changes', async () => {
  const { user, calls } = openApp('/o/acme', rememberOneReport());
  const follow = async (name) => user.click(await screen.findByRole('link', { name }));

  // 1. Someone reports a bug, and sees that it was received.
  await fillIn(user, await screen.findByLabelText('Title'), 'Payment fails');
  await fillIn(user, screen.getByLabelText('What happened?'), 'I press Pay and see an error');
  await fillIn(user, screen.getByLabelText('Page or device'), 'Checkout page');
  await user.click(screen.getByRole('button', { name: 'Send report' }));
  await follow('Check its status');
  await screen.findByRole('heading', { name: 'Received' });

  // 2. An admin logs in, opens the report and approves it.
  await follow('Admin');
  await fillIn(user, await screen.findByLabelText('Email'), 'admin@acme.com');
  await fillIn(user, screen.getByLabelText('Password'), 'a-long-password');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  await follow(/Payment fails/);
  await user.click(await screen.findByRole('button', { name: 'Approve & create ticket' }));
  await screen.findByText('DEMO-207');

  // 3. The status page now shows that a team has it.
  await follow('Report a bug');
  await follow('Check status');
  await fillIn(user, await screen.findByLabelText('Reference'), 'REP-207');
  await user.click(screen.getByRole('button', { name: 'Check status' }));
  await screen.findByRole('heading', { name: 'Open' });

  // Every admin call used the login from step 2.
  const adminCalls = calls.filter(({ route }) => route.includes('/api/admin/'));
  expect(adminCalls.every(({ login }) => login === 'Bearer acme-token')).toBe(true);
});
