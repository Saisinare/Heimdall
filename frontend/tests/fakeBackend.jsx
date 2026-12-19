import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, vi } from 'vitest';
import App from '../src/App.jsx';

const unexpected = [];

// Opens the real app at an address. Only the backend is fake: "replies" says what each
// route answers, such as { 'GET /api/admin/teams': [...] }. A reply can also be a function
// that receives what was sent. "calls" lists every call the app made.
export function openApp(address, replies) {
  const calls = [];

  vi.stubGlobal('fetch', async (path, { method, headers, body }) => {
    const route = `${method} ${path}`;
    const sent = body && JSON.parse(body);
    calls.push({ route, sent, login: headers.Authorization });

    if (!(route in replies)) unexpected.push(route);
    await new Promise((resolve) => setTimeout(resolve, 5)); // a real reply is never instant
    const reply = typeof replies[route] === 'function' ? replies[route](sent) : replies[route];
    return reply instanceof Response ? reply.clone() : Response.json(reply ?? null);
  });

  render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), calls };
}

// Fills in one field. The text is pasted, because typing redraws the app for every letter.
export async function fillIn(user, field, text) {
  await user.click(field);
  await user.paste(text);
}

// An error reply, in the same format as the real backend.
export const refuse = (status, message, fields) =>
  Response.json({ error: { message, fields } }, { status });

// Skips the login page. The real login is tested in adminReview.test.jsx.
export function logInAsAcme() {
  const login = { token: 'acme-token', organization: { name: 'Acme', slug: 'acme' } };
  sessionStorage.setItem('heimdall-login', JSON.stringify(login));
}

// A test fails if the app called a route that the test did not expect.
afterEach(() => {
  expect(unexpected.splice(0)).toEqual([]);
});
