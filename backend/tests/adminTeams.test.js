import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Team from '../src/models/Team.js';
import { connectTestDB, resetTestDB } from './testDatabase.js';

const PASSWORD = 'test-password';
let embedded; // the sentences our fake model was asked about

const put = (id, body) =>
  request(app).put(`/api/admin/teams/${id}`).set('x-admin-password', PASSWORD).send(body);

const keywords = [{ word: ' Refund ', weight: 4 }];

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  process.env.ADMIN_PASSWORD = PASSWORD;
  embedded = [];
  app.locals.embed = async (text) => {
    embedded.push(text);
    return [0.5, 0.5];
  };
});
after(disconnectDB);

test('lists the teams without their embeddings', async () => {
  const { body } = await request(app).get('/api/admin/teams').set('x-admin-password', PASSWORD);

  assert.deepEqual(body.map((team) => team.name), ['Backend', 'Mobile']);
  assert.equal(body[0].keywords.length, 2);
  assert.equal(body[0].descriptionEmbeddings, undefined);
});

test('saves new keywords, and recalculates a changed description', async () => {
  const { id } = await Team.findOne({ name: 'Backend' });
  const { status, body } = await put(id, { keywords, description: 'Refunds. Emails.' });

  assert.equal(status, 200);
  assert.deepEqual(body.keywords, [{ word: 'refund', weight: 4 }]);
  assert.deepEqual(embedded, ['Refunds', 'Emails']);

  const saved = await Team.findById(id).lean();
  assert.deepEqual(saved.descriptionEmbeddings, [[0.5, 0.5], [0.5, 0.5]]);
});

test('does not use the model when the description is the same', async () => {
  const { id, description } = await Team.findOne({ name: 'Backend' });
  await put(id, { keywords, description });

  assert.equal(embedded.length, 0);
});

test('a team cannot be renamed here', async () => {
  const { id, description } = await Team.findOne({ name: 'Backend' });
  const { body } = await put(id, { keywords, description, name: 'Sales', jiraLabel: 'x' });

  assert.equal(body.name, 'Backend');
  assert.equal(body.jiraLabel, 'team-backend');
});

test('refuses bad keywords and an empty description, and saves nothing', async () => {
  const { id } = await Team.findOne({ name: 'Backend' });
  const badKeywords = [
    undefined,
    'payment',
    [{ word: '', weight: 3 }],
    [{ word: '!', weight: 3 }],
    [{ word: 'api', weight: 0 }],
    [{ word: 'api', weight: 11 }],
    [{ word: 'api', weight: '3' }],
    [{ word: 'api', weight: 3 }, { word: 'API', weight: 2 }],
  ];

  for (const bad of badKeywords) {
    const { status, body } = await put(id, { keywords: bad, description: 'Payments' });
    assert.equal(status, 400, JSON.stringify(bad));
    assert.ok(body.error.fields.keywords);
  }
  const noDescription = await put(id, { keywords, description: ' ... ' });
  assert.ok(noDescription.body.error.fields.description);

  assert.equal((await Team.findById(id)).keywords.length, 2);
});

test('says when a team does not exist', async () => {
  const body = { keywords, description: 'Payments' };

  assert.equal((await put('not-an-id', body)).status, 404);
  assert.equal((await put('0123456789abcdef01234567', body)).status, 404);
});
