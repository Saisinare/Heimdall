import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { fillIn, openApp, refuse } from './fakeBackend.jsx';

const ACME = { 'GET /api/organizations/acme': { name: 'Acme' } };
const SEND = 'POST /api/organizations/acme/reports';

async function fillInReport(user) {
  await fillIn(user, await screen.findByLabelText('Title'), 'Payment fails');
  await fillIn(user, screen.getByLabelText('What happened?'), 'I press Pay and see an error');
  await fillIn(user, screen.getByLabelText('Page or device'), 'Checkout page');
}

const send = (user) => user.click(screen.getByRole('button', { name: 'Send report' }));

test('sends the report and shows its reference', async () => {
  const { user, calls } = openApp('/o/acme', { ...ACME, [SEND]: { reference: 'REP-207' } });

  await fillInReport(user);
  await send(user);

  await screen.findByRole('heading', { name: 'Thank you. We have your report.' });
  screen.getByText('REP-207');
  expect(calls.at(-1)).toMatchObject({
    route: SEND,
    sent: {
      reporterType: 'end-user',
      title: 'Payment fails',
      description: 'I press Pay and see an error',
      pageOrDevice: 'Checkout page',
    },
  });
});

test('asks a tester for more, and sends it', async () => {
  const { user, calls } = openApp('/o/acme', { ...ACME, [SEND]: { reference: 'REP-207' } });

  await fillInReport(user);
  expect(screen.queryByLabelText('Severity')).toBeNull();

  await user.click(screen.getByRole('radio', { name: /I test the product/ }));
  await fillIn(user, screen.getByLabelText('Steps to reproduce'), 'Press Pay');
  await fillIn(user, screen.getByLabelText('Expected result'), 'It works');
  await fillIn(user, screen.getByLabelText('Actual result'), 'An error');
  await user.selectOptions(screen.getByLabelText('Environment'), 'Staging');
  await user.selectOptions(screen.getByLabelText('Severity'), 'High');
  await send(user);

  await screen.findByText('REP-207');
  expect(calls.at(-1).sent).toEqual({
    reporterType: 'tester',
    title: 'Payment fails',
    description: 'I press Pay and see an error',
    pageOrDevice: 'Checkout page',
    stepsToReproduce: 'Press Pay',
    expectedResult: 'It works',
    actualResult: 'An error',
    environment: 'staging',
    severity: 'high',
  });
});

test('shows what is wrong next to the field, and keeps the text', async () => {
  const { user } = openApp('/o/acme', {
    ...ACME,
    [SEND]: refuse(400, 'Please check the highlighted fields', { title: 'This title is too long' }),
  });

  await fillInReport(user);
  await send(user);

  expect((await screen.findByRole('alert')).textContent).toBe('Please check the highlighted fields');
  // The error belongs to the title field, so a screen reader reads them together.
  const title = screen.getByRole('textbox', { name: 'Title', description: /This title is too long/ });
  expect(title.value).toBe('Payment fails');
  expect(screen.getByLabelText('What happened?').value).toBe('I press Pay and see an error');
});

test('says when no organization has the link', async () => {
  openApp('/o/nobody', {
    'GET /api/organizations/nobody': refuse(404, 'No organization has this link'),
  });

  expect((await screen.findByRole('alert')).textContent).toBe(
    'No organization has this link. Check the address and try again.',
  );
  expect(screen.queryByRole('button', { name: 'Send report' })).toBeNull();
});
