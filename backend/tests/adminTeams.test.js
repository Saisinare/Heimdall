import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Team from '../src/models/Team.js';
import { ACME, addReport, connectTestDB, GLOBEX, loginAs, resetTestDB } from './testDatabase.js';

let embedded; // the sentences our fake model was asked about

const call = (method, path, body, organizationId = ACME) =>
  request(app)
    [method](`/api/admin/teams${path}`)
    .set('Authorization', loginAs(organizationId))
    .send(body);
const findBackend = () => Team.findOne({ organizationId: ACME, name: 'Backend' });

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  embedded = [];
  app.locals.embed = async (text) => {
    embedded.push(text);
    return [0.5, 0.5];
  };
});
after(disconnectDB);

test('lists the teams without their embeddings', async () => {
  const { body } = await call('get', '');

  assert.deepEqual(body.map((team) => team.name), ['Backend', 'Mobile']);
  assert.equal(body[0].descriptionEmbeddings, undefined);
});

test('adds a team and makes its Jira label from the name', async () => {
  const { status, body } = await call('post', '', { name: 'Dev Ops', description: 'Servers. Disks.' });

  assert.equal(status, 201);
  assert.equal(body.name, 'Dev Ops');
  assert.equal(body.jiraLabel, 'team-dev-ops');
  assert.deepEqual(embedded, ['Servers', 'Disks']);
});

test('refuses a name that is empty, reserved or already used', async () => {
  for (const name of ['', '!!!', 'Needs Triage', 'backend', undefined]) {
    const { status, body } = await call('post', '', { name, description: 'Servers' });
    assert.equal(status, 400, `name: ${name}`);
    assert.ok(body.error.fields.name);
  }
  assert.equal(await Team.countDocuments(), 2);
});

test('two organizations can use the same team name', async () => {
  const team = { name: 'Backend', description: 'Servers' };
  assert.equal((await call('post', '', team, GLOBEX)).status, 201);
});

test('recalculates a changed description, but not one that is the same', async () => {
  const { id } = await findBackend();
  await call('put', `/${id}`, { description: 'Payments' });
  assert.equal(embedded.length, 0);

  const { status, body } = await call('put', `/${id}`, { description: 'Refunds. Emails.', name: 'X' });
  assert.equal(status, 200);
  assert.equal(body.name, 'Backend', 'a team cannot be renamed');
  assert.deepEqual(embedded, ['Refunds', 'Emails']);
  assert.deepEqual((await Team.findById(id).lean()).descriptionEmbeddings, [[0.5, 0.5], [0.5, 0.5]]);
});

test('refuses an empty description', async () => {
  const { id } = await findBackend();
  const { status, body } = await call('put', `/${id}`, { description: ' ... ' });

  assert.equal(status, 400);
  assert.ok(body.error.fields.description);
});

test('a team with unfinished reports cannot be deleted', async () => {
  const { id } = await findBackend();
  const report = await addReport('REP-101');
  assert.equal((await call('delete', `/${id}`)).status, 409);

  await report.updateOne({ reviewStatus: 'approved' }); // approved, but not in Jira yet
  assert.equal((await call('delete', `/${id}`)).status, 409);

  await report.updateOne({ jiraStatus: 'created' });
  assert.equal((await call('delete', `/${id}`)).status, 200);
  assert.equal(await Team.findById(id), null);
});

test('says when a team does not exist', async () => {
  const body = { description: 'Payments' };

  assert.equal((await call('put', '/not-an-id', body)).status, 404);
  assert.equal((await call('put', '/0123456789abcdef01234567', body)).status, 404);
});
