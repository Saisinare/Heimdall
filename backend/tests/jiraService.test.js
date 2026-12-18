import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { chooseJira } from '../src/services/chooseJira.js';
import * as demoJira from '../src/services/demoJiraService.js';
import * as realJira from '../src/services/jiraService.js';
import { buildTicket } from '../src/services/jiraTicket.js';

// These tests replace fetch, so they never contact the real Jira.

const report = {
  reference: 'REP-101',
  reporterType: 'tester',
  title: 'Payment fails at checkout',
  description: 'First line\n\nSecond line',
  pageOrDevice: 'Checkout',
  stepsToReproduce: 'Click Pay',
  expectedResult: 'The order is placed',
  actualResult: 'An error is shown',
  environment: 'staging',
  severity: 'high',
  team: 'Backend',
  matchReason: 'Matched keywords: payment',
};

// Make fetch give this reply, and return a record of the calls it receives.
function fakeReply(t, status, body) {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json(body, { status }));
  return mock.mock;
}

beforeEach(() => {
  process.env.JIRA_BASE_URL = 'https://example.atlassian.net';
  process.env.JIRA_EMAIL = 'me@example.com';
  process.env.JIRA_API_TOKEN = 'secret-token';
  process.env.JIRA_PROJECT_KEY = 'HEIM';
});

test('the ticket has the right project, type, title and labels', () => {
  const { fields } = buildTicket(report, 'team-backend', 'HEIM');

  assert.equal(fields.project.key, 'HEIM');
  assert.equal(fields.issuetype.name, 'Bug');
  assert.equal(fields.summary, '[REP-101] Payment fails at checkout');
  assert.deepEqual(fields.labels, ['team-backend', 'tester']);
});

test('the description has the whole report and the match reason, with no empty text', () => {
  const { description } = buildTicket(report, 'team-backend', 'HEIM').fields;
  const texts = description.content.map((block) => block.content[0].text);

  assert.equal(description.type, 'doc');
  assert.equal(description.version, 1);
  for (const text of ['First line', 'Second line', 'Click Pay', 'staging', 'high']) {
    assert.ok(texts.includes(text), `missing: ${text}`);
  }
  assert.ok(texts.includes('Backend: Matched keywords: payment'));
  assert.ok(texts.every((text) => text.trim() !== ''));
});

test('sections an end user did not fill in are left out', () => {
  const endUser = { ...report, reporterType: 'end-user', stepsToReproduce: undefined };
  const { description } = buildTicket(endUser, 'needs-triage', 'HEIM').fields;
  const texts = description.content.map((block) => block.content[0].text);

  assert.ok(!texts.includes('Steps to reproduce'));
});

test('the title is one line and not too long for Jira', () => {
  const long = { ...report, title: `two\nlines ${'x'.repeat(400)}` };
  const { summary } = buildTicket(long, 'team-backend', 'HEIM').fields;

  assert.equal(summary.length, 255);
  assert.ok(!summary.includes('\n'));
});

test('creates a ticket with the right address and login, and returns its key', async (t) => {
  const fetchMock = fakeReply(t, 201, { key: 'HEIM-12' });
  const key = await realJira.createTicket(report, 'team-backend');
  const [url, options] = fetchMock.calls[0].arguments;

  assert.equal(key, 'HEIM-12');
  assert.equal(url.href, 'https://example.atlassian.net/rest/api/3/issue');
  assert.equal(options.method, 'POST');
  assert.equal(
    options.headers.Authorization,
    `Basic ${Buffer.from('me@example.com:secret-token').toString('base64')}`,
  );
  assert.ok(options.signal, 'a timeout is set');
  assert.equal(JSON.parse(options.body).fields.summary, '[REP-101] Payment fails at checkout');
});

test('turns the status category into our own status words', async (t) => {
  const expected = { new: 'Open', indeterminate: 'In Progress', done: 'Resolved', other: 'Open' };

  for (const [category, status] of Object.entries(expected)) {
    const fetchMock = fakeReply(t, 200, {
      fields: { status: { name: 'Renamed by someone', statusCategory: { key: category } } },
    });
    assert.equal(await realJira.getTicketStatus('HEIM-12'), status);
    assert.match(fetchMock.calls[0].arguments[0].href, /\/rest\/api\/3\/issue\/HEIM-12\?fields=status$/);
    t.mock.restoreAll();
  }
});

test('explains why Jira refused, without showing the token', async (t) => {
  fakeReply(t, 400, { errorMessages: [], errors: { issuetype: 'Specify a valid issue type' } });

  await assert.rejects(realJira.createTicket(report, 'team-backend'), (error) => {
    assert.equal(error.message, 'Jira replied with 400. Specify a valid issue type');
    return true;
  });
});

test('reports when Jira is busy', async (t) => {
  fakeReply(t, 429, {});
  await assert.rejects(realJira.createTicket(report, 'team-backend'), /busy \(429\)/);
});

test('reports a timeout and a lost connection', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new DOMException('timed out', 'TimeoutError');
  });
  await assert.rejects(realJira.createTicket(report, 'team-backend'), /within 10 seconds/);

  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(realJira.getTicketStatus('HEIM-12'), /Could not reach Jira/);
});

test('refuses a reply that has no ticket key', async (t) => {
  fakeReply(t, 201, {});
  await assert.rejects(realJira.createTicket(report, 'team-backend'), /did not return a ticket key/);
});

test('says which settings are missing, and calls nothing', async (t) => {
  const fetchMock = fakeReply(t, 201, { key: 'HEIM-12' });
  process.env.JIRA_API_TOKEN = '';

  await assert.rejects(
    realJira.createTicket(report, 'team-backend'),
    /Missing in .env: JIRA_API_TOKEN/,
  );
  assert.equal(fetchMock.callCount(), 0);
});

test('never sends the token without encryption', async (t) => {
  const fetchMock = fakeReply(t, 201, { key: 'HEIM-12' });
  process.env.JIRA_BASE_URL = 'http://example.atlassian.net';

  await assert.rejects(realJira.createTicket(report, 'team-backend'), /must start with https/);
  assert.equal(fetchMock.callCount(), 0);
});

test('builds the link for admins', () => {
  assert.equal(realJira.ticketUrl('HEIM-12'), 'https://example.atlassian.net/browse/HEIM-12');
});

test('the fake Jira is clearly fake and contacts nothing', async (t) => {
  const fetchMock = fakeReply(t, 500, {});
  const log = t.mock.method(console, 'log', () => {});

  assert.equal(await demoJira.createTicket(report, 'team-backend'), 'DEMO-101');
  assert.match(log.mock.calls[0].arguments[0], /FAKE JIRA/);
  assert.equal(await demoJira.getTicketStatus('DEMO-101'), 'Open');
  assert.equal(demoJira.ticketUrl('DEMO-101'), null);
  assert.equal(fetchMock.callCount(), 0);
});

test('JIRA_MODE chooses the fake or the real Jira', () => {
  assert.equal(chooseJira(), demoJira);
  assert.equal(chooseJira('demo'), demoJira);
  assert.equal(chooseJira('real'), realJira);
  assert.throws(() => chooseJira('reel'), /must be "demo" or "real"/);
});

test('the fake and the real Jira have the same functions', () => {
  assert.deepEqual(Object.keys(demoJira).sort(), Object.keys(realJira).sort());
});
