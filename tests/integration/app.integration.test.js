const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../../server/src/app');

let server;
let baseUrl;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const payload = body ? JSON.stringify(body) : null;

    const req = http.request(
      url,
      {
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test.before(() =>
  new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  })
);

test.after(() =>
  new Promise((resolve) => {
    server.close(resolve);
  })
);

test('GET /api/health returns 200 ok', async () => {
  const res = await request('GET', '/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.status, 'ok');
});

test('GET /api/patients requires authentication (401)', async () => {
  const res = await request('GET', '/api/patients');
  assert.equal(res.status, 401);
  assert.equal(res.body.success, false);
});

test('GET /api/patients rejects invalid JWT (401)', async () => {
  const res = await request('GET', '/api/patients', null, {
    Authorization: 'Bearer invalid.jwt.token',
  });
  assert.equal(res.status, 401);
  assert.equal(res.body.success, false);
});

test('POST /api/auth/login validates missing credentials (400)', async () => {
  const res = await request('POST', '/api/auth/login', {});
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.ok(Array.isArray(res.body.errors));
  assert.ok(res.body.errors.length >= 2);
});

test('Unknown route returns 404 JSON envelope', async () => {
  const res = await request('GET', '/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});
