import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fillIn, logInAsAcme, openApp, refuse } from './fakeBackend.jsx';

const SAVE = 'PUT /api/admin/settings/jira';
const NOT_CONNECTED = {
  name: 'Acme',
  slug: 'acme',
  jira: { baseUrl: '', email: '', projectKey: '', hasToken: false },
};
const JIRA = {
  baseUrl: 'https://acme.atlassian.net',
  email: 'admin@acme.com',
  projectKey: 'KAN',
};

// Opens Settings without Jira. "saveReply" is the answer to "Test and save".
function openSettings(saveReply) {
  logInAsAcme();
  return openApp('/admin/settings', {
    'GET /api/admin/reports': [],
    'GET /api/admin/settings': NOT_CONNECTED,
    [SAVE]: saveReply,
  });
}

async function connectJira(user) {
  await fillIn(user, await screen.findByLabelText('Jira address'), JIRA.baseUrl);
  await fillIn(user, screen.getByLabelText('Jira email'), JIRA.email);
  await fillIn(user, screen.getByLabelText('API token'), 'jira-token');
  await fillIn(user, screen.getByLabelText('Space key'), JIRA.projectKey);
  await user.click(screen.getByRole('button', { name: 'Test and save' }));
}

test('connects Jira, and does not keep the token on the page', async () => {
  const { user, calls } = openSettings({ ...NOT_CONNECTED, jira: { ...JIRA, hasToken: true } });

  await connectJira(user);

  await screen.findByText('Connected. Approved reports now go to your Jira.');
  expect(screen.getByLabelText('API token').value).toBe('');
  expect(calls.at(-1)).toMatchObject({
    route: SAVE,
    sent: { ...JIRA, token: 'jira-token' },
    login: 'Bearer acme-token',
  });
});

test('says why Jira refused, and keeps the text', async () => {
  const reason = 'Could not connect to Jira. Could not reach Jira';
  const { user } = openSettings(refuse(400, reason));

  await connectJira(user);

  expect((await screen.findByRole('alert')).textContent).toBe(reason);
  expect(screen.getByLabelText('Jira address').value).toBe(JIRA.baseUrl);
  screen.getByText('Practice mode');
});
