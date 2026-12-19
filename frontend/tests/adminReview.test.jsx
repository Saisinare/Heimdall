import { screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { fillIn, logInAsAcme, openApp, refuse } from './fakeBackend.jsx';

const REPORT = '/api/admin/reports/REP-101';
const LOGIN = 'Bearer acme-token';

const WAITING_REPORT = {
  reference: 'REP-101',
  reporterType: 'end-user',
  title: 'Payment fails',
  description: 'I press Pay and see an error',
  pageOrDevice: 'Checkout page',
  severity: 'needs-review',
  team: 'Backend',
  matchReason: 'Closest to "A payment failed" (0.71)',
  reviewStatus: 'awaiting-review',
  duplicateOf: null,
  jiraStatus: 'pending',
  jiraKey: null,
  jiraUrl: null,
  lastKnownStatus: 'Received',
  lastError: null,
  createdAt: '2026-12-19T09:30:00.000Z',
  reportCount: 1,
  similarReports: [
    {
      reference: 'REP-100',
      title: 'Cannot pay by card',
      team: 'Backend',
      reviewStatus: 'approved',
      lastKnownStatus: 'Open',
      reportCount: 1,
      similarity: 0.82,
    },
  ],
};

const TICKET = {
  jiraStatus: 'created',
  jiraKey: 'KAN-12',
  jiraUrl: 'https://acme.atlassian.net/browse/KAN-12',
  lastKnownStatus: 'Open',
  lastError: null,
};

// Opens the page of REP-101 as an admin. "actions" says what each action changes in the
// report, such as { reject: { reviewStatus: 'rejected' } }. The page loads the report again
// after an action, so the fake backend has to remember the change.
function openReport(actions) {
  logInAsAcme();
  let report = WAITING_REPORT;
  const replies = {
    'GET /api/admin/reports': () => [report],
    'GET /api/admin/teams': [
      { _id: '1', name: 'Backend', jiraLabel: 'team-backend', description: 'A payment failed.' },
      { _id: '2', name: 'Mobile', jiraLabel: 'team-mobile', description: 'The app closes.' },
    ],
    [`GET ${REPORT}`]: () => report,
  };
  for (const [action, changes] of Object.entries(actions)) {
    replies[`POST ${REPORT}/${action}`] = () => {
      report = { ...report, ...changes };
      return report;
    };
  }
  return openApp('/admin/reports/REP-101', replies);
}

const press = async (user, name) => user.click(await screen.findByRole('button', { name }));

test('sends a visitor without a login to the login page', async () => {
  const { calls } = openApp('/admin/reports', {});

  await screen.findByRole('heading', { name: 'Log in' });
  expect(calls).toEqual([]);
});

test('shows an error for a wrong password, and stays on the login page', async () => {
  const { user } = openApp('/login', {
    'POST /api/auth/login': refuse(401, 'Wrong email or password'),
  });

  await fillIn(user, screen.getByLabelText('Email'), 'admin@acme.com');
  await fillIn(user, screen.getByLabelText('Password'), 'wrong-password');
  await press(user, 'Log in');

  expect((await screen.findByRole('alert')).textContent).toBe('Wrong email or password');
  screen.getByRole('heading', { name: 'Log in' });
  expect(sessionStorage.getItem('heimdall-login')).toBeNull();
});

test('approves with another team, and shows the ticket', async () => {
  const { user, calls } = openReport({
    approve: { reviewStatus: 'approved', team: 'Mobile', ...TICKET },
  });

  await user.selectOptions(await screen.findByLabelText('Send to'), 'Mobile');
  await press(user, 'Approve & create ticket');

  const ticket = await screen.findByRole('link', { name: 'Open KAN-12 in Jira' });
  expect(ticket.getAttribute('href')).toBe('https://acme.atlassian.net/browse/KAN-12');
  expect(calls).toContainEqual({
    route: `POST ${REPORT}/approve`,
    sent: { team: 'Mobile' },
    login: LOGIN,
  });
});

test('says why Jira failed, and can try again', async () => {
  const { user } = openReport({
    approve: { reviewStatus: 'approved', lastError: 'Jira did not reply in time' },
    retry: TICKET,
  });

  await press(user, 'Approve & create ticket');
  expect((await screen.findByRole('status')).textContent).toBe(
    'Approved, but Jira did not make a ticket. Jira did not reply in time',
  );

  await press(user, 'Try Jira again');
  await screen.findByRole('link', { name: 'Open KAN-12 in Jira' });
});

test('asks before rejecting a report', async () => {
  // The admin presses Cancel the first time and OK the second time.
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.stubGlobal('confirm', confirm);
  const { user, calls } = openReport({ reject: { reviewStatus: 'rejected' } });

  await press(user, 'Reject');
  expect(confirm).toHaveBeenCalledWith('Reject REP-101? This cannot be undone.');
  expect(calls.map((call) => call.route)).not.toContain(`POST ${REPORT}/reject`);

  await press(user, 'Reject');
  await screen.findByText('Rejected. No ticket was made.');
});

test('links a duplicate to the original report', async () => {
  const { user, calls } = openReport({
    duplicate: { reviewStatus: 'duplicate', duplicateOf: 'REP-100' },
  });

  await press(user, 'Same bug, link to REP-100');

  const original = await screen.findByRole('link', { name: 'REP-100' });
  expect(original.getAttribute('href')).toBe('/admin/reports/REP-100');
  expect(calls).toContainEqual({
    route: `POST ${REPORT}/duplicate`,
    sent: { originalReference: 'REP-100' },
    login: LOGIN,
  });
});

test('goes back to the login page when the login is too old', async () => {
  logInAsAcme();
  openApp('/admin/reports', { 'GET /api/admin/reports': refuse(401, 'Please log in') });

  await screen.findByRole('heading', { name: 'Log in' });
  expect(sessionStorage.getItem('heimdall-login')).toBeNull();
});
