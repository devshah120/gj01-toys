import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';

Object.assign(process.env, { NODE_ENV: 'test', MONGODB_URI: '', ADMIN_KEY: 'staff-key', CLIENT_ORIGIN: 'http://shop.test' });
const { createApp } = await import('../src/app.js');
const { connect } = await import('../src/db.js');
const { config } = await import('../src/config.js');
const { Orders, Products } = await import('../src/models.js');
const { expireUnpaid } = await import('../src/orders.js');

let base = ''; let stop = async () => {};
before(async () => { const close = await connect(); const s = createApp().listen(0); base = `http://127.0.0.1:${(s.address() as AddressInfo).port}/api`; stop = async () => { s.closeAllConnections(); s.close(); await close(); }; });
after(() => stop());

type Res = { status: number; body: any; cookie: string };
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<Res> {
  const r = await realFetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: r.status === 204 ? null : await r.json(), cookie: r.headers.get('set-cookie')?.split(';')[0] ?? '' };
}
const realFetch = globalThis.fetch;
const address = { fullName: 'Asha Patel', phone: '+91 98765 43210', line1: '12 Toy Lane', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' };
const order = (o: object = {}) => ({ lines: [{ slug: 'splashy-the-duck', qty: 2 }], email: 'Asha@Example.com', address, payment: 'cod', ...o });
const stock = async (slug: string) => (await Products.findOne({ slug }))!.stock;

test('catalogue: filters, search, single toy, 404 and bad input', async () => {
  const all = await call('GET', '/products?limit=60'); assert.equal(all.body.total, 28); assert.ok(!('_id' in all.body.items[0]));
  const some = await call('GET', '/products?category=soft-toys,baby&maxPrice=900&inStock=true&sort=price-asc');
  assert.ok(some.body.items.length && some.body.items.every((p: any) => ['soft-toys', 'baby'].includes(p.category) && p.price <= 900 && p.stock > 0));
  assert.equal((await call('GET', '/products/by-slugs?slugs=splashy-the-duck,nope')).body.length, 1);
  assert.equal((await call('GET', '/products/nope')).status, 404);
  assert.equal((await call('GET', '/products?page=abc')).status, 400);
  assert.equal((await call('GET', '/products?q[$ne]=1')).status, 200, 'operators in the query string are never passed to Mongo');
});

test('accounts: register, duplicate, wrong password, session, profile, addresses, sign out', async () => {
  const reg = await call('POST', '/auth/register', { name: 'Asha', email: 'Asha@Example.com', password: 'longenough1' });
  assert.equal(reg.status, 201); assert.equal(reg.body.email, 'asha@example.com'); assert.ok(!JSON.stringify(reg.body).includes('$2'));
  assert.deepEqual([(await call('POST', '/auth/register', { name: 'Asha', email: 'asha@example.com', password: 'longenough1' })).status], [409]);
  assert.equal((await call('POST', '/auth/login', { email: 'asha@example.com', password: 'wrong' })).status, 401);
  assert.equal((await call('POST', '/auth/login', { email: { $gt: '' }, password: 'x' })).status, 400);
  const c = { cookie: (await call('POST', '/auth/login', { email: 'asha@example.com', password: 'longenough1' })).cookie };
  assert.equal((await call('GET', '/auth/me', undefined, c)).body.name, 'Asha');
  assert.equal((await call('GET', '/auth/me', undefined, { cookie: c.cookie + 'x' })).body, null);
  assert.equal((await call('PATCH', '/auth/me', { name: 'Asha P', phone: '098765 43210' }, c)).body.phone, '9876543210');
  const a = (await call('POST', '/auth/addresses', address, c)).body.addresses; assert.equal(a.length, 1); assert.equal(a[0].phone, '9876543210');
  assert.equal((await call('POST', '/auth/addresses', { ...a[0], city: 'Surat' }, c)).body.addresses[0].city, 'Surat');
  assert.equal((await call('DELETE', `/auth/addresses/${a[0].id}`, undefined, c)).body.addresses.length, 0);
  assert.equal((await call('POST', '/auth/addresses', address)).status, 401);
});

test('cash order: server prices, stock, guest key, tracking, privacy', async () => {
  const was = await stock('splashy-the-duck');
  const r = await call('POST', '/orders', order({ couponCode: 'WELCOME10', expectedTotal: 498 - 50 + 79 + 40 }));
  assert.equal(r.status, 201, JSON.stringify(r.body)); const o = r.body.order;
  assert.equal(o.totals.total, 567); assert.equal(o.payment.status, 'due_on_delivery'); assert.equal(await stock('splashy-the-duck'), was - 2);
  assert.equal((await call('GET', `/orders/${o.id}`)).status, 404); assert.equal((await call('GET', `/orders/${o.id}?key=wrong`)).status, 404);
  const seen = await call('GET', `/orders/${o.id}?key=${o.key}`); assert.equal(seen.body.number, o.number); assert.ok(!seen.body.key);
  assert.equal((await call('POST', '/orders/track', { number: o.number.toLowerCase(), email: 'ASHA@example.com' })).body.id, o.id);
  assert.equal((await call('POST', '/orders/track', { number: o.number, email: 'other@example.com' })).status, 404);
  assert.equal((await call('GET', '/orders')).status, 401);
});

test('orders are refused for changed prices, sold-out toys, bad coupons, big cash orders and bad addresses', async () => {
  assert.equal((await call('POST', '/orders', order({ expectedTotal: 1 }))).status, 409);
  const was = await stock('splashy-the-duck');
  assert.equal((await call('POST', '/orders', order({ lines: [{ slug: 'splashy-the-duck', qty: 1 }, { slug: 'peekaboo-shape-sorter', qty: 1 }] }))).status, 409);
  assert.equal(await stock('splashy-the-duck'), was, 'a failed order gives everything back');
  assert.equal((await call('POST', '/orders', order({ couponCode: 'NOPE' }))).status, 400);
  assert.equal((await call('POST', '/orders', order({ lines: [{ slug: 'turbo-01-race-car', qty: 5 }] }))).body.field, 'payment');
  assert.equal((await call('POST', '/orders', order({ address: { ...address, pincode: '12' } }))).body.field, 'address.pincode');
  assert.equal((await call('POST', '/orders', order({ lines: [{ slug: 'splashy-the-duck', qty: -3 }] }))).status, 400);
});

test('two shoppers racing for the last toys cannot oversell', async () => {
  const n = await stock('gigi-the-giraffe'); assert.equal(n, 4);
  const all = await Promise.all(Array.from({ length: 8 }, () => call('POST', '/orders', order({ lines: [{ slug: 'gigi-the-giraffe', qty: 1 }] }))));
  assert.equal(all.filter((r) => r.status === 201).length, 4); assert.equal(await stock('gigi-the-giraffe'), 0);
});

test('staff can move an order along, in order, with the key', async () => {
  const { number } = (await call('POST', '/orders', order())).body.order; const k = { 'x-admin-key': 'staff-key' }; const at = `/admin/orders/${number}/status`;
  assert.equal((await call('PATCH', at, { status: 'packed' })).status, 404); assert.equal((await call('PATCH', at, { status: 'delivered' }, k)).status, 409);
  for (const s of ['packed', 'shipped', 'out_for_delivery', 'delivered']) assert.equal((await call('PATCH', at, { status: s }, k)).body.status, s);
  assert.equal((await Orders.findOne({ number }))!.payment.status, 'paid');
  const b = (await call('POST', '/orders', order())).body.order; const left = await stock('splashy-the-duck');
  await call('PATCH', `/admin/orders/${b.number}/status`, { status: 'cancelled' }, k); assert.equal(await stock('splashy-the-duck'), left + 2);
});

test('online payments: off without keys; with keys only a valid signature marks an order paid', async (t) => {
  assert.equal((await call('GET', '/payments/config')).body.online, false);
  assert.equal((await call('POST', '/orders', order({ payment: 'upi' }))).status, 503);
  Object.assign(config.razorpay, { keyId: 'rzp_test', keySecret: 'secret', webhookSecret: 'hook' });
  let n = 0; let sent: any;
  t.mock.method(globalThis, 'fetch', async (_u: unknown, i: any) => { sent = JSON.parse(i.body); return new Response(JSON.stringify({ id: `order_${++n}` }), { status: 200 }); });
  const sign = (s: string, secret = 'secret') => createHmac('sha256', secret).update(s).digest('hex');
  const r = (await call('POST', '/orders', order({ payment: 'upi' }))).body;
  assert.equal(sent.amount, (498 + 79) * 100); assert.equal(r.order.status, 'pending_payment'); assert.equal(r.gateway.amount, sent.amount);
  const confirm = (sig: string, oid = 'order_1') => call('POST', `/orders/${r.order.id}/confirm-payment`, { razorpay_order_id: oid, razorpay_payment_id: 'pay_1', razorpay_signature: sig });
  assert.equal((await confirm('0'.repeat(64))).status, 400); assert.equal((await confirm(sign('order_9|pay_1'), 'order_9')).status, 404);
  assert.equal((await Orders.findById(r.order.id))!.payment.status, 'pending');
  const ok = await confirm(sign('order_1|pay_1')); assert.equal(ok.body.status, 'placed'); assert.equal(ok.body.payment.status, 'paid');
  assert.equal((await confirm(sign('order_1|pay_1'))).body.history.length, 2, 'a repeat changes nothing');

  const hook = (id: string, secret: string) => { const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_2', order_id: id } } } }); return realFetch(`${base}/payments/webhook`, { method: 'POST', body, headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': sign(body, secret) } }); };
  const second = (await call('POST', '/orders', order({ payment: 'card' }))).body.order;
  assert.equal((await hook('order_2', 'wrong')).status, 400); assert.equal((await hook('order_2', 'hook')).status, 200);
  assert.equal((await Orders.findById(second.id))!.status, 'placed');

  const left = await stock('splashy-the-duck'); const third = (await call('POST', '/orders', order({ payment: 'card' }))).body.order;
  assert.equal(await expireUnpaid(), 0); assert.equal(await expireUnpaid(Date.now() + config.paymentWindowMs + 1000), 1); assert.equal(await stock('splashy-the-duck'), left);
  await hook('order_3', 'hook'); const back = (await Orders.findById(third.id))!; assert.equal(back.status, 'placed', 'a late payment is honoured while stock lasts'); assert.equal(await stock('splashy-the-duck'), left - 2);
});

test('forms and origin check', async () => {
  for (let i = 0; i < 2; i++) assert.equal((await call('POST', '/newsletter', { email: 'a@b.co' })).status, 204);
  assert.equal((await call('POST', '/newsletter', { email: 'nope' })).status, 400);
  assert.equal((await call('POST', '/contact', { name: 'Asha', email: 'a@b.co', topic: 'Something else', message: 'Hello there, shop!' })).status, 204);
  assert.equal((await call('POST', '/newsletter', { email: 'a@b.co' }, { origin: 'http://evil.test' })).status, 403);
  assert.equal((await call('POST', '/newsletter', { email: 'a@b.co' }, { origin: 'http://shop.test' })).status, 204);
  assert.equal((await call('GET', '/nothing')).status, 404);
});
