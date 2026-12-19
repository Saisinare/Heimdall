import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { openapi } from '../src/docs/openapi.js';
import Report from '../src/models/Report.js';
import adminRoutes from '../src/routes/adminRoutes.js';
import authRoutes from '../src/routes/authRoutes.js';
import organizationRoutes from '../src/routes/organizationRoutes.js';

// Every route in a router, such as "get /api/admin/teams/{id}".
function routesOf(address, router) {
  return router.stack
    .filter((layer) => layer.route)
    .flatMap(({ route }) =>
      Object.keys(route.methods).map(
        (method) => `${method} ${address}${route.path.replace(/:(\w+)/g, '{$1}')}`,
      ),
    );
}

const documented = Object.entries(openapi.paths).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, route]) => ({ name: `${method} ${path}`, path, route })),
);

test('the docs have every route, and no others', () => {
  const inCode = [
    ...routesOf('/api/auth', authRoutes),
    ...routesOf('/api/organizations', organizationRoutes),
    ...routesOf('/api/admin', adminRoutes),
  ];

  assert.ok(inCode.length > 0);
  assert.deepEqual(documented.map(({ name }) => name).sort(), inCode.sort());
});

test('only admin routes ask for a login', () => {
  for (const { name, path, route } of documented) {
    assert.equal(Boolean(route.security), path.startsWith('/api/admin'), name);
  }
});

test('the docs list every field of a report that an admin receives', () => {
  const hidden = ['_id', '__v', 'organizationId', 'embedding', 'jiraAttemptAt'];
  const saved = Object.keys(Report.schema.paths).filter((field) => !hidden.includes(field));

  assert.deepEqual(
    Object.keys(openapi.components.schemas.Report.properties).sort(),
    [...saved, 'jiraUrl', 'reportCount'].sort(),
  );
});

test('every part the docs point to exists', () => {
  const names = [...JSON.stringify(openapi).matchAll(/#\/components\/schemas\/(\w+)/g)];

  assert.ok(names.length > 0);
  for (const [, name] of names) assert.ok(openapi.components.schemas[name], name);
});

test('the docs page opens without a login', async () => {
  const page = await request(app).get('/api/docs/');
  assert.equal(page.status, 200);
  assert.match(page.text, /swagger-ui/);

  const file = await request(app).get('/api/docs.json');
  assert.equal(file.body.info.title, 'Heimdall API');
});
