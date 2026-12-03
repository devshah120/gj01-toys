import { Router, type RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { checkoutSchema, trackSchema } from '../../../shared/validation.js';
import { config } from '../config.js';
import { currentUser, HttpError, limit, parse, requireUser, same } from '../http.js';
import { Orders, publicOrder } from '../models.js';
import { createOrder, markPaid, moveOrder } from '../orders.js';
import { validPayment, validWebhook } from '../razorpay.js';
import { saveAddress } from './auth.js';

export const orders = Router();
const missing = () => new HttpError(404, 'We could not find that order.');

orders.post('/', limit(20, 60), async (req, res) => {
  const input = parse(checkoutSchema, req.body);
  const user = await currentUser(req);
  const { order, gateway } = await createOrder(input, user?._id);
  /* A full address book must not undo an order that has already been placed. */
  if (user && input.saveAddress) await saveAddress(user, input.address).catch((e) => console.warn(`Address not saved for order ${order.number}: ${e.message}`));
  res.status(201).json({ order: publicOrder(order, true), gateway });
});
orders.get('/', async (req, res) => { const u = await requireUser(req); res.json((await Orders.find({ userId: u._id }).sort({ createdAt: -1 }).limit(100)).map((o) => publicOrder(o))); });
orders.post('/track', limit(20, 15), async (req, res) => {
  const { number, email } = parse(trackSchema, req.body);
  const o = await Orders.findOne({ number: number.toUpperCase(), email });
  if (!o) throw new HttpError(404, 'No order matches that number and email. Check both and try again.');
  res.json(publicOrder(o, true));
});
orders.post('/:id/confirm-payment', async (req, res) => {
  const b = parse(z.object({ razorpay_order_id: z.string().max(60), razorpay_payment_id: z.string().max(60), razorpay_signature: z.string().max(200) }), req.body);
  const o = isValidObjectId(req.params.id) ? await Orders.findById(req.params.id) : null;
  if (!o?.gateway?.orderId || o.gateway.orderId !== b.razorpay_order_id) throw missing();
  if (!validPayment(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature)) throw new HttpError(400, 'We could not verify that payment. If money left your account, contact us with your order number.');
  res.json(publicOrder((await markPaid(b.razorpay_order_id, b.razorpay_payment_id))!));
});
orders.get('/:id', async (req, res) => {
  const o = isValidObjectId(req.params.id) ? await Orders.findById(req.params.id) : null;
  if (!o) throw missing();
  const key = typeof req.query.key === 'string' ? req.query.key : '';
  if (!(key && same(key, o.key)) && !(o.userId && (await currentUser(req))?._id.equals(o.userId))) throw missing();
  res.json(publicOrder(o));
});

/** Razorpay calls this even if the customer closes the browser right after paying. Needs the raw body for the signature. */
export const webhook: RequestHandler = async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !validWebhook(req.body, req.get('x-razorpay-signature') ?? '')) throw new HttpError(400, 'Bad signature.');
  const e = JSON.parse(req.body.toString()) as { event: string; payload?: { payment?: { entity?: { id: string; order_id?: string } } } };
  const p = e.payload?.payment?.entity;
  if ((e.event === 'payment.captured' || e.event === 'order.paid') && p?.order_id) await markPaid(p.order_id, p.id);
  res.json({ ok: true });
};

/** The one staff action: move an order along. A full admin panel can be built on top of this. */
export const admin = Router();
admin.patch('/orders/:number/status', limit(60, 15), async (req, res) => {
  if (!config.adminKey || !same(req.get('x-admin-key') ?? '', config.adminKey)) throw new HttpError(404, 'Not found.');
  const { status } = parse(z.object({ status: z.enum(['packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']) }), req.body);
  res.json(publicOrder(await moveOrder(String(req.params.number).toUpperCase(), status)));
});
