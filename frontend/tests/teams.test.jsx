import { screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { fillIn, logInAsAcme, openApp, refuse } from './fakeBackend.jsx';

const LOGIN = 'Bearer acme-token';
const BACKEND = {
  _id: '1',
  name: 'Backend',
  jiraLabel: 'team-backend',
  description: 'A user cannot log in.',
};

// Opens the Teams page with one team. The page loads the teams again after a change,
// so the fake backend has to remember the new team.
function openTeams() {
  logInAsAcme();
  let payments;
  return openApp('/admin/teams', {
    'GET /api/admin/reports': [],
    'GET /api/admin/teams': () => (payments ? [BACKEND, payments] : [BACKEND]),
    'POST /api/admin/teams': (sent) => {
      payments = { _id: '2', jiraLabel: 'team-payments', ...sent };
      return payments;
    },
    'PUT /api/admin/teams/2': (sent) => {
      payments = { ...payments, ...sent };
      return payments;
    },
    'DELETE /api/admin/teams/1': refuse(409, 'Backend still has 2 unfinished report(s)'),
  });
}

const press = async (user, name) => user.click(await screen.findByRole('button', { name }));

test('adds a team, then changes its description', async () => {
  const { user, calls } = openTeams();

  await press(user, /Add another team/);
  const name = screen.getByLabelText('Team name');
  await fillIn(user, name, 'Payments');
  await fillIn(user, screen.getByLabelText('What this team fixes'), 'A payment failed.');
  // The toolbar has an "Add team" button too, so look only inside the form.
  await user.click(within(name.form).getByRole('button', { name: 'Add team' }));

  await press(user, 'Edit Payments');
  expect(calls).toContainEqual({
    route: 'POST /api/admin/teams',
    sent: { name: 'Payments', description: 'A payment failed.' },
    login: LOGIN,
  });

  // The card's picture shows only the first sentence. With two sentences, the whole
  // text is on the page once.
  const newText = 'A refund is missing. An invoice is wrong.';
  const description = screen.getByLabelText('What Payments fixes');
  await user.clear(description);
  await fillIn(user, description, newText);
  await press(user, 'Save changes');

  // The Edit button comes back when the form is closed and the teams are loaded again.
  await screen.findByRole('button', { name: 'Edit Payments' });
  screen.getByText(newText);
  expect(calls).toContainEqual({
    route: 'PUT /api/admin/teams/2',
    sent: { description: newText },
    login: LOGIN,
  });
});

test('asks before deleting, and says why a team cannot be deleted', async () => {
  // The admin presses Cancel the first time and OK the second time.
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.stubGlobal('confirm', confirm);
  const { user, calls } = openTeams();

  await press(user, 'Delete Backend');
  expect(confirm).toHaveBeenCalledWith('Delete the Backend team? This cannot be undone.');
  expect(calls.map((call) => call.route)).not.toContain('DELETE /api/admin/teams/1');

  await press(user, 'Delete Backend');
  expect((await screen.findByRole('alert')).textContent).toBe(
    'Backend still has 2 unfinished report(s)',
  );
  screen.getByRole('button', { name: 'Edit Backend' });
});
