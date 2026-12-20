import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import request from 'supertest';
import realApp from '../src/app.js';
import { setUpHosting } from '../src/config/hosting.js';

const FRONTEND_URL = 'https://heimdall.example.com';

function appWith(settings) {
  const app = express();
  setUpHosting(app, settings);
  app.get('/ip', (req, res) => res.json({ ip: req.ip }));
  return app;
}

test('only the frontend may call the backend from another address', async () => {
  const app = appWith({ FRONTEND_URL: `${FRONTEND_URL}/` }); // a "/" at the end is fine
  const response = await request(app)
    .options('/ip')
    .set('Origin', 'https://someone-else.example.com')
    .set('Access-Control-Request-Method', 'PUT')
    .set('Access-Control-Request-Headers', 'authorization,content-type');

  assert.equal(response.headers['access-control-allow-origin'], FRONTEND_URL);
  assert.match(response.headers['access-control-allow-methods'], /PUT/);
  assert.match(response.headers['access-control-allow-headers'], /authorization/);
});

test('without settings, no other address is allowed and no proxy is trusted', async () => {
  const response = await request(appWith({})).get('/ip').set('X-Forwarded-For', '203.0.113.7');

  assert.equal(response.headers['access-control-allow-origin'], undefined);
  assert.notEqual(response.body.ip, '203.0.113.7');
});

test('behind a proxy, visitors are told apart and cannot fake their address', async () => {
  const response = await request(appWith({ TRUST_PROXY_HOPS: '1' }))
    .get('/ip')
    .set('X-Forwarded-For', '198.51.100.1, 203.0.113.7'); // the first one is made up

  assert.equal(response.body.ip, '203.0.113.7');
});

test('a wrong number of proxies stops the backend', () => {
  assert.throws(() => appWith({ TRUST_PROXY_HOPS: 'yes' }), /TRUST_PROXY_HOPS/);
});

test('the health check answers, and shows the address the limits will count', async () => {
  const response = await request(realApp).get('/api/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
  assert.match(response.body.yourAddress, /127\.0\.0\.1|::1/);
});
