import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Report from '../src/models/Report.js';
import { addReport, connectTestDB, resetTestDB } from './testDatabase.js';

const PASSWORD = 'test-password';
let created; // the tickets our fake Jira was asked to make

const get = (path) => request(app).get(`/api/admin${path}`).set('x-admin-password', PASSWORD);
const post = (path, body) =>
  request(app).post(`/api/admin${path}`).set('x-admin-password', PASSWORD).send(body);

const jiraFails = async () => {
  throw new Error('Jira did not reply within 10 seconds');
};

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  process.env.ADMIN_PASSWORD = PASSWORD;
  app.locals.passwordLimit = 1000;
  created = [];
  app.locals.jira = {
    createTicket: async (report, label) => {
      created.push({ reference: report.reference, label });
      return `HEIM-${created.length}`;
    },
    ticketUrl: (key) => `https://example.atlassian.net/browse/${key}`,
  };
});
after(disconnectDB);

test('every admin route refuses a missing or wrong password', async () => {
  const routes = [
    ['get', '/reports'],
    ['get', '/reports/REP-101'],
    ['post', '/reports/REP-101/approve'],
    ['post', '/reports/REP-101/duplicate'],
    ['post', '/reports/REP-101/reject'],
    ['post', '/reports/REP-101/retry'],
    ['get', '/teams'],
    ['put', '/teams/123'],
  ];
  await addReport('REP-101');

  for (const [method, path] of routes) {
    const missing = await request(app)[method](`/api/admin${path}`);
    const wrong = await request(app)[method](`/api/admin${path}`).set('x-admin-password', 'no');
    assert.equal(missing.status, 401, `${method} ${path} without a password`);
    assert.equal(wrong.status, 401, `${method} ${path} with a wrong password`);
  }
  assert.equal((await Report.findOne()).reviewStatus, 'awaiting-review');
});

test('nobody is an admin when no password is set', async (t) => {
  t.mock.method(console, 'error', () => {});
  process.env.ADMIN_PASSWORD = '';

  const response = await request(app).get('/api/admin/reports').set('x-admin-password', '');
  assert.equal(response.status, 401);
});

test('too many wrong passwords are refused, even if the next one is right', async () => {
  app.locals.passwordLimit = 1;
  const guess = () => request(app).get('/api/admin/reports').set('x-admin-password', 'guess');
  await guess();

  assert.equal((await guess()).status, 429);
  assert.equal((await get('/reports')).status, 429);
});

test('other mistakes by an admin do not count as wrong passwords', async () => {
  const left = async () => Number((await get('/reports/REP-999')).headers['ratelimit-remaining']);
  const before = await left();
  await left();

  assert.ok(before > 0);
  assert.equal(await left(), before);
});

test('lists reports, newest first, with the link and the report count', async () => {
  await addReport('REP-101', {
    reviewStatus: 'approved',
    jiraKey: 'HEIM-9',
    createdAt: new Date('2026-01-01'),
  });
  await addReport('REP-102', {
    reviewStatus: 'duplicate',
    duplicateOf: 'REP-101',
    createdAt: new Date('2026-01-02'),
  });

  const { body } = await get('/reports');
  assert.deepEqual(body.map((report) => report.reference), ['REP-102', 'REP-101']);
  assert.equal(body[1].jiraUrl, 'https://example.atlassian.net/browse/HEIM-9');
  assert.equal(body[1].reportCount, 2);
  assert.equal(body[1].matchReason, 'Matched keywords: payment');
  assert.equal(body[1].embedding, undefined);
});

test('shows similar earlier reports, but not duplicates, rejected or unrelated ones', async () => {
  const early = { createdAt: new Date('2026-01-01') };
  await addReport('REP-101', early);
  await addReport('REP-102', { ...early, reviewStatus: 'rejected' });
  await addReport('REP-103', { ...early, reviewStatus: 'duplicate', duplicateOf: 'REP-101' });
  await addReport('REP-104', { ...early, embedding: [0, 1] });
  await addReport('REP-105', { createdAt: new Date('2026-01-02') });

  const { body } = await get('/reports/REP-105');
  assert.deepEqual(body.similarReports.map((report) => report.reference), ['REP-101']);
  assert.equal(body.similarReports[0].similarity, 1);
  assert.equal(body.similarReports[0].reportCount, 2);
});

test('approving creates a ticket with the team label', async () => {
  await addReport('REP-101');
  const { status, body } = await post('/reports/REP-101/approve');

  assert.equal(status, 200);
  assert.equal(body.reviewStatus, 'approved');
  assert.equal(body.jiraStatus, 'created');
  assert.equal(body.jiraKey, 'HEIM-1');
  assert.deepEqual(created, [{ reference: 'REP-101', label: 'team-backend' }]);
});

test('the admin can change the team while approving, and the reason says so', async () => {
  await addReport('REP-101');
  const { body } = await post('/reports/REP-101/approve', { team: 'Mobile' });

  assert.equal(body.team, 'Mobile');
  assert.equal(
    body.matchReason,
    'Chosen by an admin. The suggestion was Backend: Matched keywords: payment',
  );
  assert.equal(created[0].label, 'team-mobile');
});

test('a report that needs triage gets the needs-triage label', async () => {
  await addReport('REP-101', { team: 'Needs Triage' });
  await post('/reports/REP-101/approve');

  assert.equal(created[0].label, 'needs-triage');
});

test('refuses an unknown team and leaves the report waiting', async () => {
  await addReport('REP-101');

  assert.equal((await post('/reports/REP-101/approve', { team: 'Sales' })).status, 400);
  assert.equal((await post('/reports/REP-101/approve', { team: { $ne: '' } })).status, 400);
  assert.equal((await Report.findOne()).reviewStatus, 'awaiting-review');
  assert.equal(created.length, 0);
});

test('when Jira fails the report stays pending, and retry then works', async () => {
  const workingJira = app.locals.jira.createTicket;
  app.locals.jira.createTicket = jiraFails;
  await addReport('REP-101');

  const failed = await post('/reports/REP-101/approve');
  assert.equal(failed.status, 200);
  assert.equal(failed.body.reviewStatus, 'approved');
  assert.equal(failed.body.jiraStatus, 'pending');
  assert.equal(failed.body.lastError, 'Jira did not reply within 10 seconds');

  app.locals.jira.createTicket = workingJira;
  const retried = await post('/reports/REP-101/retry');
  assert.equal(retried.body.jiraStatus, 'created');
  assert.equal(retried.body.lastError, null);
  assert.equal(created.length, 1);
});

test('retry does nothing when there is already a ticket', async () => {
  await addReport('REP-101', {
    reviewStatus: 'approved',
    jiraStatus: 'created',
    jiraKey: 'HEIM-9',
  });
  const { status, body } = await post('/reports/REP-101/retry');

  assert.equal(status, 200);
  assert.equal(body.jiraKey, 'HEIM-9');
  assert.equal(created.length, 0);
});

test('a report that is not approved cannot be retried', async () => {
  await addReport('REP-101');

  assert.equal((await post('/reports/REP-101/retry')).status, 409);
  assert.equal(created.length, 0);
});

test('clicking twice at the same moment makes one ticket', async () => {
  await addReport('REP-101', { reviewStatus: 'approved' });
  await addReport('REP-102');

  await Promise.all([post('/reports/REP-101/retry'), post('/reports/REP-101/retry')]);
  const approvals = await Promise.all([
    post('/reports/REP-102/approve'),
    post('/reports/REP-102/approve'),
  ]);

  assert.deepEqual(created.map((ticket) => ticket.reference).sort(), ['REP-101', 'REP-102']);
  assert.deepEqual(approvals.map((response) => response.status).sort(), [200, 409]);
});

test('linking a duplicate makes no ticket and raises the report count', async () => {
  await addReport('REP-101');
  await addReport('REP-102');
  const { body } = await post('/reports/REP-102/duplicate', { originalReference: 'REP-101' });

  assert.equal(body.reviewStatus, 'duplicate');
  assert.equal(body.duplicateOf, 'REP-101');
  assert.equal(created.length, 0);
  assert.equal((await get('/reports/REP-101')).body.reportCount, 2);
});

test('reports linked to a duplicate move to the new original', async () => {
  await addReport('REP-101');
  await addReport('REP-102');
  await addReport('REP-103', { reviewStatus: 'duplicate', duplicateOf: 'REP-102' });
  await post('/reports/REP-102/duplicate', { originalReference: 'REP-101' });

  assert.equal((await Report.findOne({ reference: 'REP-103' })).duplicateOf, 'REP-101');
});

test('refuses an original that is missing, itself, a duplicate or rejected', async () => {
  await addReport('REP-101');
  await addReport('REP-102', { reviewStatus: 'duplicate', duplicateOf: 'REP-104' });
  await addReport('REP-103', { reviewStatus: 'rejected' });

  for (const originalReference of [undefined, 'REP-999', 'REP-101', 'REP-102', 'REP-103']) {
    const { status } = await post('/reports/REP-101/duplicate', { originalReference });
    assert.equal(status, 400, `original: ${originalReference}`);
  }
});

test('rejecting makes no ticket, and a reviewed report cannot be reviewed again', async () => {
  await addReport('REP-101');

  assert.equal((await post('/reports/REP-101/reject')).body.reviewStatus, 'rejected');
  assert.equal((await post('/reports/REP-101/approve')).status, 409);
  assert.equal((await post('/reports/REP-101/reject')).status, 409);
  assert.equal(created.length, 0);
});

test('says when a report does not exist', async () => {
  assert.equal((await get('/reports/REP-999')).status, 404);
  assert.equal((await post('/reports/REP-999/approve')).status, 404);
});
