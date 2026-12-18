import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import Counter from '../src/models/Counter.js';
import Report from '../src/models/Report.js';
import Team from '../src/models/Team.js';

const TEST_DB = 'heimdall_test';

const validReport = {
  reporterType: 'end-user',
  title: 'Payment fails',
  description: 'It shows a 500 error',
  pageOrDevice: 'Checkout',
};

const send = (body) => request(app).post('/api/reports').send(body);

before(async () => {
  await connectDB(TEST_DB);
  // These tests delete data, so stop at once if this is not the test database.
  assert.equal(mongoose.connection.name, TEST_DB);
  await Report.init(); // make sure the "unique reference" rule is in place
});

beforeEach(async () => {
  app.locals.reportLimit = 1000;
  app.locals.embed = async () => [1, 0]; // a fake model

  await Promise.all([Report.deleteMany(), Team.deleteMany(), Counter.deleteMany()]);
  await Promise.all([
    Counter.create({ _id: 'report', lastNumber: 100 }),
    Team.create([
      {
        name: 'Backend',
        jiraLabel: 'team-backend',
        description: 'Payments',
        keywords: [
          { word: 'payment', weight: 3 },
          { word: '500', weight: 3 },
        ],
        descriptionEmbeddings: [[0, 1]],
      },
      {
        name: 'Mobile',
        jiraLabel: 'team-mobile',
        description: 'Phone app',
        keywords: [{ word: 'android', weight: 3 }],
        descriptionEmbeddings: [[1, 0]],
      },
    ]),
  ]);
});

after(disconnectDB);

test('saves the report and returns only the reference', async () => {
  const response = await send(validReport);

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, { reference: 'REP-101' });

  const saved = await Report.findOne({ reference: 'REP-101' });
  assert.equal(saved.team, 'Backend');
  assert.equal(saved.matchMethod, 'keywords');
  assert.equal(saved.score, 6);
  assert.equal(saved.reviewStatus, 'awaiting-review');
  assert.equal(saved.jiraStatus, 'pending');
  assert.deepEqual([...saved.embedding], [1, 0]);
});

test('uses the team descriptions when no keyword matches', async () => {
  await send({ ...validReport, title: 'It closes', description: 'By itself' });

  const saved = await Report.findOne();
  assert.equal(saved.team, 'Mobile');
  assert.equal(saved.matchMethod, 'description');
});

test('still saves the report when the model fails', async () => {
  app.locals.embed = async () => {
    throw new Error('model is broken');
  };
  const response = await send({ ...validReport, title: 'It closes', description: 'By itself' });

  assert.equal(response.status, 201);
  const saved = await Report.findOne();
  assert.equal(saved.team, 'Needs Triage');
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
