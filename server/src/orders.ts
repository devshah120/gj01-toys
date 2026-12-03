import { randomBytes, randomInt } from 'node:crypto';
import type mongoose from 'mongoose';
import type { z } from 'zod';
import { checkCoupon, codAllowed, computeTotals, POLICY } from '../../shared/pricing.js';
import type { CartLine, OrderStatus } from '../../shared/types.js';
import type { checkoutSchema } from '../../shared/validation.js';
import { config, onlinePayments } from './config.js';
import { HttpError } from './http.js';
import { Orders, Products } from './models.js';
import { createGatewayOrder } from './razorpay.js';

const release = (lines: CartLine[]) => Promise.all(lines.map((l) => Products.updateOne({ slug: l.slug }, { $inc: { stock: l.qty } })));

/** Takes stock one toy at a time with a guarded update, so two shoppers can never buy the same last toy. Undoes itself on failure. */
async function reserve(lines: CartLine[]): Promise<string | null> {
  const done: CartLine[] = [];
  for (const l of lines) {
    const r = await Products.updateOne({ slug: l.slug, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
    if (!r.modifiedCount) { await release(done); return l.slug; }
    done.push(l);
  }
  return null;
}

export async function createOrder(input: z.output<typeof checkoutSchema>, userId?: mongoose.Types.ObjectId) {
  const { lines, payment, couponCode, email, address } = input;
  if (payment !== 'cod' && !onlinePayments()) throw new HttpError(503, 'Online payments are not available yet. Choose cash on delivery.', 'payment');
  const products = await Products.find({ slug: { $in: lines.map((l) => l.slug) } }).lean();
  const find = (slug: string) => products.find((p) => p.slug === slug);
  if (lines.some((l) => !find(l.slug))) throw new HttpError(409, 'One of these toys is no longer sold. Please check your cart.');

  /* Prices always come from the database, never from the browser. */
  const totals = computeTotals(lines, products, { couponCode, payment });
  if (couponCode) { const c = checkCoupon(couponCode, totals.subtotal); if (!c.ok) throw new HttpError(400, c.reason); }
  if (payment === 'cod' && !codAllowed(totals)) throw new HttpError(400, `Cash on delivery is available up to ₹${POLICY.codLimit}.`, 'payment');
  if (input.expectedTotal !== undefined && input.expectedTotal !== totals.total) throw new HttpError(409, 'A price has changed since you opened this page. Please check the new total and try again.');

  const short = await reserve(lines);
  if (short) throw new HttpError(409, `${find(short)!.name} is no longer available in that quantity.`);
  const status: OrderStatus = payment === 'cod' ? 'placed' : 'pending_payment';
  const { id: _id, ...shipTo } = address;
  void _id;
  const draft = {
    key: randomBytes(18).toString('base64url'), userId, email, address: shipTo, totals, status, history: [{ status, at: new Date() }],
    items: lines.map((l) => { const p = find(l.slug)!; return { slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, qty: l.qty }; }),
    payment: { method: payment, status: payment === 'cod' ? 'due_on_delivery' as const : 'pending' as const },
  };
  try {
    for (let i = 0; ; i++) {
      const number = `GJ01-${randomInt(10_000_000, 99_999_999)}`;
      try {
        const gatewayOrderId = payment === 'cod' ? undefined : await createGatewayOrder(totals.total, number);
        const order = await Orders.create({ ...draft, number, ...(gatewayOrderId ? { gateway: { orderId: gatewayOrderId } } : {}) });
        return { order, gateway: gatewayOrderId ? { keyId: config.razorpay.keyId, gatewayOrderId, amount: totals.total * 100, currency: 'INR' } : undefined };
      } catch (e) { if ((e as { code?: number }).code !== 11000 || i > 4) throw e; }
    }
  } catch (e) { await release(lines); throw e; }
}

/** Called by the browser and by Razorpay's webhook, in any order and any number of times. Only the first call changes anything. */
export async function markPaid(gatewayOrderId: string, paymentId: string) {
  const at = new Date();
  const paid = { 'payment.status': 'paid', 'gateway.paymentId': paymentId };
  const done = await Orders.findOneAndUpdate({ 'gateway.orderId': gatewayOrderId, status: 'pending_payment' }, { $set: { ...paid, status: 'placed' }, $push: { history: { status: 'placed', at } } }, { new: true });
  if (done) return done;
  /* The payment window had already closed and the stock was released. Take it again if we still can. */
  const late = await Orders.findOneAndUpdate({ 'gateway.orderId': gatewayOrderId, status: 'cancelled', 'payment.status': 'pending' }, { $set: paid }, { new: true });
  if (!late) return Orders.findOne({ 'gateway.orderId': gatewayOrderId });
  if (await reserve(late.items)) { late.needsRefund = true; console.error(`Order ${late.number} was paid after its stock was sold. Refund or restock it.`); } else { late.status = 'placed'; late.history.push({ status: 'placed', at }); }
  return late.save();
}

export async function expireUnpaid(now = Date.now()) {
  for (let n = 0; ; n++) {
    const o = await Orders.findOneAndUpdate({ status: 'pending_payment', createdAt: { $lt: new Date(now - config.paymentWindowMs) } }, { $set: { status: 'cancelled' }, $push: { history: { status: 'cancelled', at: new Date() } } });
    if (!o) return n;
    await release(o.items);
  }
}

const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = { pending_payment: ['cancelled'], placed: ['packed', 'cancelled'], packed: ['shipped', 'cancelled'], shipped: ['out_for_delivery', 'delivered'], out_for_delivery: ['delivered'] };
export async function moveOrder(number: string, to: OrderStatus) {
  const cur = await Orders.findOne({ number });
  if (!cur) throw new HttpError(404, 'No such order.');
  if (!NEXT[cur.status]?.includes(to)) throw new HttpError(409, `An order that is ${cur.status} cannot become ${to}.`);
  const cash = to === 'delivered' && cur.payment.method === 'cod';
  const o = await Orders.findOneAndUpdate({ number, status: cur.status }, { $set: { status: to, ...(cash ? { 'payment.status': 'paid' } : {}) }, $push: { history: { status: to, at: new Date() } } }, { new: true });
  if (!o) throw new HttpError(409, 'The order changed while you were updating it. Try again.');
  if (to === 'cancelled') await release(o.items);
  return o;
}
