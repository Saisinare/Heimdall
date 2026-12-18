import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Report from '../src/models/Report.js';
import { ACME, connectTestDB, resetTestDB } from './testDatabase.js';

const validReport = {
  reporterType: 'end-user',
  title: 'Payment fails',
  description: 'It shows a 500 error',
  pageOrDevice: 'Checkout',
};

const send = (body) => request(app).post('/api/organizations/acme/reports').send(body);

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  app.locals.reportLimit = 1000;
  app.locals.embed = async () => [0, 1]; // a fake model that always means payments
});
after(disconnectDB);

test('saves the report and returns only the reference', async () => {
  const response = await send(validReport);

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, { reference: 'REP-101' });

  const saved = await Report.findOne({ reference: 'REP-101' });
  assert.equal(saved.team, 'Backend');
  assert.equal(saved.matchMethod, 'description');
  assert.equal(saved.score, 1);
  assert.equal(saved.matchReason, 'Closest to "Payments" (1.00). Shared words: payment');
  assert.ok(saved.organizationId.equals(ACME));
  assert.equal(saved.reviewStatus, 'awaiting-review');
  assert.equal(saved.jiraStatus, 'pending');
  assert.deepEqual([...saved.embedding], [0, 1]);
});

test('uses shared words when the meaning is unclear', async () => {
  app.locals.embed = async () => [0, 0];
  await send({ ...validReport, title: 'My phone', description: 'It closes' });

  const saved = await Report.findOne();
  assert.equal(saved.team, 'Mobile');
  assert.equal(saved.matchMethod, 'words');
});

test('still saves the report, and uses shared words, when the model fails', async (t) => {
  t.mock.method(console, 'error', () => {});
  app.locals.embed = async () => {
    throw new Error('model is broken');
  };
  const response = await send(validReport);

  assert.equal(response.status, 201);
  const saved = await Report.findOne();
  assert.equal(saved.team, 'Backend');
  assert.equal(saved.matchMethod, 'words');
});

test('reports sent at the same time get different references', async () => {
  const responses = await Promise.all(Array.from({ length: 5 }, () => send(validReport)));
  const references = responses.map((response) => response.body.reference);

  assert.equal(new Set(references).size, 5);
  assert.equal(await Report.countDocuments(), 5);
});

test('an invalid report is rejected and not saved', async () => {
  const response = await send({ ...validReport, title: '' });

  assert.equal(response.status, 400);
  assert.deepEqual(response.body.error.fields, { title: 'This field is required' });
  assert.equal(await Report.countDocuments(), 0);
});

test('a server fault does not show its details', async (t) => {
  t.mock.method(console, 'error', () => {}); // keep the test output tidy
  t.mock.method(Report, 'create', async () => {
    throw new Error('secret database detail');
  });
  const response = await send(validReport);

  assert.equal(response.status, 500);
  assert.deepEqual(response.body, { error: { message: 'Something went wrong' } });
});

test('too many reports from one person are refused', async () => {
  app.locals.reportLimit = 1;
  await send(validReport);
  const response = await send(validReport);

  assert.equal(response.status, 429);
  assert.match(response.body.error.message, /Too many reports/);
});
