import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDB } from '../src/config/db.js';
import Organization from '../src/models/Organization.js';
import Report from '../src/models/Report.js';
import Team from '../src/models/Team.js';
import { decrypt } from '../src/security/encryption.js';
import * as demoJira from '../src/services/demoJiraService.js';
import { jiraForOrganization } from '../src/services/jiraForOrganization.js';
import {
  ACME,
  addReport,
  connectTestDB,
  GLOBEX,
  loginAs,
  PASSWORD,
  resetTestDB,
} from './testDatabase.js';

const signUp = (body) => request(app).post('/api/auth/signup').send(body);
const logIn = (adminEmail, password) =>
  request(app).post('/api/auth/login').send({ adminEmail, password });
const admin = (organizationId, method, path, body) =>
  request(app)[method](`/api/admin${path}`).set('Authorization', loginAs(organizationId)).send(body);

const initech = { name: 'Initech Ltd.', adminEmail: 'Boss@Initech.com', password: 'long-password' };
const jira = {
  baseUrl: 'https://acme.atlassian.net/jira/boards',
  email: 'admin@acme.com',
  token: 'my-jira-token',
  projectKey: 'kan',
};

before(connectTestDB);
beforeEach(async () => {
  await resetTestDB();
  app.locals.embed = async () => [1, 0];
  app.locals.signUpLimit = 1000;
  app.locals.passwordLimit = 1000;
  app.locals.testJira = async () => {};
  app.locals.jiraFor = () => demoJira;
});
after(disconnectDB);

test('signing up makes an organization with its own teams, and logs in', async () => {
  const { status, body } = await signUp(initech);
  assert.equal(status, 201);
  assert.deepEqual(body.organization, { name: 'Initech Ltd.', slug: 'initech-ltd' });

  const teams = await request(app)
    .get('/api/admin/teams')
    .set('Authorization', `Bearer ${body.token}`);
  assert.deepEqual(teams.body.map((team) => team.name), ['Backend', 'Frontend', 'Mobile']);

  const saved = await Organization.findOne({ slug: 'initech-ltd' });
  assert.ok(!saved.passwordHash.includes(initech.password));
  assert.equal((await logIn('boss@initech.com', initech.password)).status, 200);
});

test('sign up refuses bad fields, and a name or email that is already used', async () => {
  const bad = await signUp({ name: '!', adminEmail: 'no', password: 'short' });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.body.error.fields).sort(), ['adminEmail', 'name', 'password']);

  const sameName = await signUp({ ...initech, name: 'ACME' });
  assert.equal(sameName.status, 409);
  assert.ok(sameName.body.error.fields.name);
  const sameEmail = await signUp({ ...initech, adminEmail: 'admin@acme.com' });
  assert.ok(sameEmail.body.error.fields.adminEmail);
  assert.equal(await Organization.countDocuments(), 2);
});

test('login gives the same answer for a wrong email and a wrong password', async () => {
  assert.equal((await logIn('admin@acme.com', PASSWORD)).status, 200);

  const wrongPassword = await logIn('admin@acme.com', 'wrong');
  const wrongEmail = await logIn('nobody@acme.com', PASSWORD);
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, wrongEmail.body);
  assert.equal((await logIn({ $ne: '' }, { $ne: '' })).status, 401);
});

test('too many wrong passwords are refused, even if the next one is right', async () => {
  app.locals.passwordLimit = 1;
  await logIn('admin@acme.com', 'guess');
  await logIn('admin@acme.com', 'guess');

  assert.equal((await logIn('admin@acme.com', PASSWORD)).status, 429);
});

test('an admin cannot see or change anything of another organization', async () => {
  await addReport('REP-101');
  const { id } = await Team.findOne({ organizationId: ACME });

  assert.deepEqual((await admin(GLOBEX, 'get', '/reports')).body, []);
  assert.deepEqual((await admin(GLOBEX, 'get', '/teams')).body, []);
  assert.equal((await admin(GLOBEX, 'get', '/settings')).body.slug, 'globex');

  const attempts = [
    ['get', '/reports/REP-101'],
    ['post', '/reports/REP-101/approve'],
    ['post', '/reports/REP-101/reject'],
    ['post', '/reports/REP-101/retry'],
    ['post', '/reports/REP-101/duplicate', { originalReference: 'REP-101' }],
    ['put', `/teams/${id}`, { description: 'Stolen' }],
    ['delete', `/teams/${id}`],
  ];
  for (const [method, path, body] of attempts) {
    assert.equal((await admin(GLOBEX, method, path, body)).status, 404, `${method} ${path}`);
  }
  assert.equal((await Report.findOne()).reviewStatus, 'awaiting-review');
  assert.equal((await Team.findById(id)).description, 'Payments');
});

test('two organizations can both have a REP-101, and actions touch only one', async () => {
  await addReport('REP-101');
  await addReport('REP-101', { organizationId: GLOBEX, title: 'Globex bug' });
  await addReport('REP-102', { organizationId: GLOBEX });

  // Similar reports, duplicates and originals must not cross over.
  const other = await admin(GLOBEX, 'get', '/reports/REP-102');
  assert.deepEqual(other.body.similarReports.map((report) => report.title), ['Globex bug']);
  await admin(GLOBEX, 'post', '/reports/REP-102/duplicate', { originalReference: 'REP-101' });
  assert.equal((await admin(GLOBEX, 'get', '/reports/REP-101')).body.reportCount, 2);
  assert.equal((await admin(ACME, 'get', '/reports/REP-101')).body.reportCount, 1);

  await admin(GLOBEX, 'post', '/reports/REP-101/approve');
  const acme = await Report.findOne({ organizationId: ACME, reference: 'REP-101' });
  assert.equal(acme.reviewStatus, 'awaiting-review');
  assert.equal(acme.jiraKey, null);
});

test('public pages work only inside the organization in the link', async () => {
  await addReport('REP-101');

  assert.deepEqual((await request(app).get('/api/organizations/ACME')).body, { name: 'Acme' });
  assert.equal((await request(app).get('/api/organizations/nobody')).status, 404);
  const status = (slug) => request(app).get(`/api/organizations/${slug}/reports/REP-101/status`);
  assert.equal((await status('acme')).status, 200);
  assert.equal((await status('globex')).status, 404);
});

test('saves working Jira settings, encrypts the token and never sends it back', async () => {
  const response = await admin(ACME, 'put', '/settings/jira', jira);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body.jira, {
    baseUrl: 'https://acme.atlassian.net',
    email: 'admin@acme.com',
    projectKey: 'KAN',
    hasToken: true,
  });

  const saved = await Organization.findById(ACME);
  assert.ok(!JSON.stringify(saved).includes(jira.token));
  assert.equal(decrypt(saved.jira.encryptedToken), jira.token);

  const { text } = await admin(ACME, 'get', '/settings');
  assert.ok(!text.includes(jira.token) && !text.includes(saved.jira.encryptedToken));

  // Only Acme uses a real Jira now.
  assert.notEqual(jiraForOrganization(saved), demoJira);
  assert.equal(jiraForOrganization(await Organization.findById(GLOBEX)), demoJira);
});

test('an empty token keeps the saved one, but not for another Jira account', async () => {
  await admin(ACME, 'put', '/settings/jira', jira);
  let tested;
  app.locals.testJira = async (settings) => {
    tested = settings;
  };

  const same = await admin(ACME, 'put', '/settings/jira', { ...jira, token: '', projectKey: 'NEW' });
  assert.equal(same.status, 200);
  assert.equal(tested.token, jira.token);

  const other = { ...jira, token: '', baseUrl: 'https://other.atlassian.net' };
  const refused = await admin(ACME, 'put', '/settings/jira', other);
  assert.equal(refused.status, 400);
  assert.ok(refused.body.error.fields.token);
});

test('refuses addresses that are not Jira Cloud', async () => {
  const addresses = [
    'http://acme.atlassian.net',
    'https://localhost',
    'https://evil.com/.atlassian.net',
    'https://atlassian.net.evil.com',
    'https://acme.atlassian.net:8080',
    'https://acme.atlassian.net@evil.com',
    '',
  ];
  for (const baseUrl of addresses) {
    const { status, body } = await admin(ACME, 'put', '/settings/jira', { ...jira, baseUrl });
    assert.equal(status, 400, baseUrl);
    assert.ok(body.error.fields.baseUrl, baseUrl);
  }
});

test('settings that do not work are not saved', async () => {
  app.locals.testJira = async () => {
    throw new Error('Jira replied with 401');
  };
  const { status, body } = await admin(ACME, 'put', '/settings/jira', jira);

  assert.equal(status, 400);
  assert.equal(body.error.message, 'Could not connect to Jira. Jira replied with 401');
  assert.equal((await Organization.findById(ACME)).jira.encryptedToken, undefined);
});
