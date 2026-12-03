import { randomUUID } from 'node:crypto';
import mongoose, { Schema, type HydratedDocument } from 'mongoose';
import type { Address, Order, OrderItem, Product, Totals, User } from '../../shared/types.js';

const str = { type: String, required: true } as const;
const num = { type: Number, required: true } as const;

const productSchema = new Schema<Product>({
  slug: { ...str, unique: true }, name: str, category: { ...str, index: true }, brand: str,
  price: { ...num, min: 0 }, mrp: { ...num, min: 0 }, rating: num, reviewCount: num, ages: [String], ageLabel: str, stock: { ...num, min: 0 },
  badges: [String], interests: [String], tint: str, tagline: str, description: str, highlights: [String], specs: { type: Schema.Types.Mixed, default: {} }, spin: { type: Boolean, default: false }, addedAt: num,
}, { versionKey: false, timestamps: true });

const addressFields = { fullName: str, phone: str, line1: str, line2: String, city: str, state: str, pincode: str };
const savedAddress = new Schema<Address>({ id: { type: String, default: () => randomUUID() }, ...addressFields }, { _id: false });

export interface UserDoc extends Omit<User, 'id'> { passwordHash: string }
const userSchema = new Schema<UserDoc>({ name: str, email: { ...str, unique: true, lowercase: true }, phone: String, passwordHash: { ...str, select: false }, addresses: { type: [savedAddress], default: [] } }, { versionKey: false, timestamps: true });

export interface OrderDoc extends Omit<Order, 'id' | 'createdAt' | 'history' | 'demo' | 'key'> {
  key: string; userId?: mongoose.Types.ObjectId; createdAt: Date; history: { status: Order['status']; at: Date }[];
  gateway?: { orderId?: string; paymentId?: string };
  /** Paid after the stock was already released and sold. Staff must refund or restock. */
  needsRefund?: boolean;
}
const orderSchema = new Schema<OrderDoc>({
  number: { ...str, unique: true }, key: str, userId: { type: Schema.Types.ObjectId, index: true }, email: { ...str, lowercase: true },
  status: { ...str, index: true }, history: [new Schema({ status: str, at: { type: Date, required: true } }, { _id: false })],
  items: [new Schema<OrderItem>({ slug: str, name: str, price: num, mrp: num, qty: num }, { _id: false })],
  totals: new Schema<Totals>({ mrpTotal: num, subtotal: num, productDiscount: num, couponCode: String, couponDiscount: num, shipping: num, codFee: num, total: num }, { _id: false }),
  address: new Schema(addressFields, { _id: false }),
  payment: new Schema({ method: str, status: str }, { _id: false }),
  gateway: new Schema({ orderId: { type: String, index: true }, paymentId: String }, { _id: false }),
  needsRefund: Boolean,
}, { versionKey: false, timestamps: true });

export const Products = mongoose.model('Product', productSchema);
export const Users = mongoose.model('User', userSchema);
export const Orders = mongoose.model('Order', orderSchema);
export const Subscribers = mongoose.model('Subscriber', new Schema({ email: { ...str, unique: true } }, { versionKey: false, timestamps: true }));
export const Messages = mongoose.model('Message', new Schema({ name: str, email: str, topic: str, message: str, handled: { type: Boolean, default: false } }, { versionKey: false, timestamps: true }));

/** Nothing leaves the API except through these three functions. */
export function publicProduct(p: Product & { _id?: unknown; createdAt?: unknown; updatedAt?: unknown }): Product { const { _id, createdAt, updatedAt, ...rest } = p; void _id; void createdAt; void updatedAt; return rest; }
export const publicUser = (u: HydratedDocument<UserDoc>): User => ({ id: String(u._id), name: u.name, email: u.email, phone: u.phone, addresses: u.toObject().addresses });
export function publicOrder(doc: HydratedDocument<OrderDoc>, withKey = false): Order {
  const o = doc.toObject();
  return {
    id: String(o._id), number: o.number, email: o.email, createdAt: o.createdAt.toISOString(), status: o.status, history: o.history.map((h) => ({ status: h.status, at: h.at.toISOString() })),
    items: o.items, totals: o.totals, address: o.address, payment: o.payment, ...(withKey ? { key: o.key } : {}),
  };
}
