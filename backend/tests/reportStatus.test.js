import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Report from '../src/models/Report.js';
import { addReport, connectTestDB, resetTestDB } from './testDatabase.js';

const getStatus = (reference) => request(app).get(`/api/organizations/acme/reports/${reference}/status`);

let jira; // our fake Jira

const withTicket = { reviewStatus: 'approved', jiraStatus: 'created', jiraKey: 'HEIM-12' };

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  app.locals.statusLimit = 1000;
  jira = { getTicketStatus: async () => 'In Progress' };
  app.locals.jiraFor = () => jira;
});
after(disconnectDB);

test('shows Received until there is a ticket', async () => {
  await addReport('REP-101');
  await addReport('REP-102', { reviewStatus: 'approved', lastError: 'Jira is down' });

  const waiting = await getStatus('REP-101');
  assert.equal(waiting.status, 200);
  assert.deepEqual(waiting.body, { reference: 'REP-101', status: 'Received', upToDate: true });
  assert.equal((await getStatus('REP-102')).body.status, 'Received');
});

test('shows the Jira status, and never the Jira key or link', async () => {
  await addReport('REP-101', withTicket);
  const response = await getStatus('REP-101');

  assert.deepEqual(response.body, { reference: 'REP-101', status: 'In Progress', upToDate: true });
  assert.ok(!response.text.includes('HEIM'));
  assert.equal((await Report.findOne()).lastKnownStatus, 'In Progress');
});

test('shows the last known status when Jira is down, and hides the error', async (t) => {
  t.mock.method(console, 'error', () => {});
  jira.getTicketStatus = async () => {
    throw new Error('internal Jira detail');
  };
  await addReport('REP-101', { ...withTicket, lastKnownStatus: 'Resolved' });

  const response = await getStatus('REP-101');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { reference: 'REP-101', status: 'Resolved', upToDate: false });
});

test('a rejected report is Closed', async () => {
  await addReport('REP-101', { reviewStatus: 'rejected' });
  assert.equal((await getStatus('REP-101')).body.status, 'Closed');
});

test('a duplicate shows the status of the original, under its own reference', async () => {
  await addReport('REP-101', withTicket);
  await addReport('REP-102', { reviewStatus: 'duplicate', duplicateOf: 'REP-101' });

  assert.deepEqual((await getStatus('REP-102')).body, {
    reference: 'REP-102',
    status: 'In Progress',
    upToDate: true,
  });
});

test('too many checks from one person are refused, without asking Jira', async () => {
  let calls = 0;
  jira.getTicketStatus = async () => {
    calls += 1;
    return 'Open';
  };
  app.locals.statusLimit = 1;
  await addReport('REP-101', withTicket);

  await getStatus('REP-101');
  const callsBefore = calls;
  assert.equal((await getStatus('REP-101')).status, 429);
  assert.equal(calls, callsBefore);
});

test('accepts a reference in lower case, and says when there is no such report', async () => {
  await addReport('REP-101');

  assert.equal((await getStatus('rep-101')).status, 200);
  const missing = await getStatus('REP-999');
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { error: { message: 'No report has this reference' } });
});
