import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fillIn, openApp, refuse } from './fakeBackend.jsx';

const ACME = { 'GET /api/organizations/acme': { name: 'Acme' } };
const STATUS = 'GET /api/organizations/acme/reports/REP-207/status';
const OLD_STATUS = /We could not get the newest status just now/;

test('shows the status of the typed reference', async () => {
  const { user } = openApp('/o/acme/status', {
    ...ACME,
    [STATUS]: { reference: 'REP-207', status: 'In Progress', upToDate: true },
  });

  // Small letters and spaces are fine: the app still asks for REP-207.
  await fillIn(user, await screen.findByLabelText('Reference'), ' rep-207 ');
  await user.click(screen.getByRole('button', { name: 'Check status' }));

  await screen.findByRole('heading', { name: 'In Progress' });
  screen.getByText('The team is working on it.');
  expect(screen.queryByText(OLD_STATUS)).toBeNull();
});

test('says when no report has the reference', async () => {
  openApp('/o/acme/status?reference=REP-207', {
    ...ACME,
    [STATUS]: refuse(404, 'No report has this reference'),
  });

  expect((await screen.findByRole('alert')).textContent).toBe(
    'We have no report called REP-207. Check the number and try again.',
  );
});

test('says when Jira is down and the status may be old', async () => {
  openApp('/o/acme/status?reference=REP-207', {
    ...ACME,
    [STATUS]: { reference: 'REP-207', status: 'Open', upToDate: false },
  });

  await screen.findByRole('heading', { name: 'Open' });
  screen.getByText(OLD_STATUS);
});
