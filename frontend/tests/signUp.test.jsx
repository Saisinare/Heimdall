import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fillIn, openApp, refuse } from './fakeBackend.jsx';

const SIGN_UP = 'POST /api/auth/signup';

async function signUp(user) {
  await fillIn(user, screen.getByLabelText('Organization name'), 'Acme');
  await fillIn(user, screen.getByLabelText('Your email'), 'admin@acme.com');
  await fillIn(user, screen.getByLabelText('Password'), 'a-long-password');
  await user.click(screen.getByRole('button', { name: 'Create workspace' }));
}

test('adds an organization, and shows its report link', async () => {
  const { user, calls } = openApp('/signup', {
    [SIGN_UP]: { token: 'acme-token', organization: { name: 'Acme', slug: 'acme' } },
    'GET /api/admin/reports': [],
    'GET /api/admin/settings': {
      name: 'Acme',
      slug: 'acme',
      jira: { baseUrl: '', email: '', projectKey: '', hasToken: false },
    },
  });

  await signUp(user);

  await screen.findByRole('heading', { name: 'Settings' });
  await screen.findByRole('link', { name: /\/o\/acme$/ });
  expect(calls[0]).toMatchObject({
    route: SIGN_UP,
    sent: { name: 'Acme', adminEmail: 'admin@acme.com', password: 'a-long-password' },
  });
});

test('says when the name is already used, and keeps the text', async () => {
  const { user } = openApp('/signup', {
    [SIGN_UP]: refuse(409, 'Please check the highlighted fields', {
      name: 'This name is already used',
    }),
  });

  await signUp(user);

  // The error belongs to the name field, so a screen reader reads them together.
  const name = await screen.findByRole('textbox', {
    name: 'Organization name',
    description: 'This name is already used',
  });
  expect(name.value).toBe('Acme');
  expect(screen.getByLabelText('Your email').value).toBe('admin@acme.com');
});
