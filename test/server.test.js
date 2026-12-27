const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/server');

const received = [];
const partner = http.createServer((req, res) => {
  let data = '';
  req.on('data', (chunk) => { data += chunk; });
  req.on('end', () => {
    const body = JSON.parse(data);
    received.push(body);
    res.writeHead(body.orderId === 500 ? 500 : 200, { 'content-type': 'application/json' });
    res.end('{"accepted":true}');
  });
});
const server = http.createServer(app);
let base;
const listen = (s) => new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
before(async () => {
  await Promise.all([listen(partner), listen(server)]);
  process.env.PARTNER_URL = `http://127.0.0.1:${partner.address().port}/messages`;
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => [server, partner].forEach((s) => { s.closeAllConnections(); s.close(); }));

const call = async (path, body) => {
  const init = body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
  const res = await fetch(base + path, init);
  return { status: res.status, body: await res.json() };
};

test('GET /health', async () => {
  assert.deepEqual(await call('/health'), { status: 200, body: { status: 'ok' } });
});

test('POST /notify forwards only orderId and message', async () => {
  const res = await call('/notify', { orderId: 1001, message: 'shipped', extra: 'dropped' });
  assert.deepEqual(res, { status: 200, body: { sent: true, partner: { accepted: true } } });
  assert.deepEqual(received.at(-1), { orderId: 1001, message: 'shipped' });
});

test('POST /notify rejects a missing field', async () => {
  const error = { error: 'orderId and message are required' };
  assert.deepEqual(await call('/notify', { message: 'no order' }), { status: 400, body: error });
  assert.deepEqual(await call('/notify', { orderId: 1001 }), { status: 400, body: error });
});

test('POST /notify returns 502 when the partner fails', async () => {
  const res = await call('/notify', { orderId: 500, message: 'partner fails' });
  assert.deepEqual(res, { status: 502, body: { error: 'partner unavailable' } });
});
