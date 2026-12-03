import type { Address, Order, User } from '@shared/types';
import { PRODUCTS } from '@shared/catalog';
import { queryProducts } from '@shared/filter';
import { codAllowed, computeTotals, POLICY } from '@shared/pricing';
import { ApiError, type Backend } from './types';

/* Browser-only backend for demos and design work. Nothing leaves the device. */
type Account = User & { salt: string; hash: string };
const NS = 'gj01.demo.';
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(NS + k) ?? '') as T; } catch { return d; } };
const write = (k: string, v: unknown) => localStorage.setItem(NS + k, JSON.stringify(v));
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);
const digest = async (pw: string, salt: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const pub = ({ id, name, email, phone, addresses }: Account): User => ({ id, name, email, phone, addresses });
const accounts = () => read<Account[]>('accounts', []);
const current = () => accounts().find((a) => a.id === read<string>('session', ''));
const need = () => { const a = current(); if (!a) throw new ApiError('Please sign in first.', 401); return a; };
const save = (a: Account) => { write('accounts', accounts().map((x) => (x.id === a.id ? a : x))); return pub(a); };
const orders = () => read<(Order & { userId?: string })[]>('orders', []);

export const demoBackend: Backend = {
  mode: 'demo',
  products: {
    async list(q) { await wait(140); return queryProducts(PRODUCTS, q); },
    async get(slug) {
      const p = PRODUCTS.find((x) => x.slug === slug);
      if (!p) throw new ApiError('That toy is not on our shelves.', 404);
      return p;
    },
    async many(slugs) { return slugs.flatMap((s) => PRODUCTS.find((p) => p.slug === s) ?? []); },
  },
  auth: {
    async me() { const a = current(); return a ? pub(a) : null; },
    async register({ name, email, password }) {
      await wait();
      const e = email.trim().toLowerCase();
      if (accounts().some((a) => a.email === e)) throw new ApiError('That email already has an account. Try signing in.', 409, 'email');
      const salt = uid();
      const a: Account = { id: uid(), name, email: e, addresses: [], salt, hash: await digest(password, salt) };
      write('accounts', [...accounts(), a]);
      write('session', a.id);
      return pub(a);
    },
    async login({ email, password }) {
      await wait();
      const a = accounts().find((x) => x.email === email.trim().toLowerCase());
      if (!a || a.hash !== (await digest(password, a.salt))) throw new ApiError('That email and password do not match.', 401);
      write('session', a.id);
      return pub(a);
    },
    async logout() { write('session', ''); },
    async update({ name, phone }) { await wait(); return save({ ...need(), name, phone }); },
    async saveAddress(addr) {
      await wait();
      const a = need();
      const next: Address = { ...addr, id: addr.id ?? uid() };
      return save({ ...a, addresses: [...a.addresses.filter((x) => x.id !== next.id), next] });
    },
    async removeAddress(id) { const a = need(); return save({ ...a, addresses: a.addresses.filter((x) => x.id !== id) }); },
  },
  /* No gateway in the browser: UPI and cards stay switched off rather than pretending to charge anyone. */
  payments: { async config() { return { online: false }; } },
  orders: {
    async create({ lines, email, address, payment, couponCode, saveAddress }) {
      await wait(700);
      if (payment !== 'cod') throw new ApiError('Online payments are not connected in this demo. Choose cash on delivery.', 503);
      for (const l of lines) {
        const p = PRODUCTS.find((x) => x.slug === l.slug);
        if (!p || p.stock < l.qty) throw new ApiError(`${p?.name ?? 'An item'} is no longer available in that quantity.`, 409);
      }
      const totals = computeTotals(lines, PRODUCTS, { couponCode, payment });
      if (!codAllowed(totals)) throw new ApiError(`Cash on delivery is available up to ₹${POLICY.codLimit}.`, 400, 'payment');
      const at = new Date().toISOString();
      const order: Order & { userId?: string } = {
        id: uid(), key: uid(), number: `GJ01-${Math.floor(100000 + Math.random() * 900000)}`, email: email.toLowerCase(), createdAt: at, status: 'placed', history: [{ status: 'placed', at }],
        items: lines.map((l) => { const p = PRODUCTS.find((x) => x.slug === l.slug)!; return { slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, qty: l.qty }; }),
        totals, address, payment: { method: payment, status: 'due_on_delivery' }, demo: true, userId: current()?.id,
      };
      write('orders', [order, ...orders()]);
      if (saveAddress && current()) await demoBackend.auth.saveAddress(address);
      return { order };
    },
    async confirmPayment() { throw new ApiError('Online payments are not connected in this demo.', 503); },
    async list() { const a = need(); return orders().filter((o) => o.userId === a.id); },
    async get(id, key) {
      const o = orders().find((x) => x.id === id);
      if (!o || (o.key !== key && o.userId !== current()?.id)) throw new ApiError('We could not find that order.', 404);
      return o;
    },
    async track({ number, email }) {
      await wait();
      const o = orders().find((x) => x.number.toLowerCase() === number.trim().toLowerCase() && x.email === email.trim().toLowerCase());
      if (!o) throw new ApiError('No order matches that number and email. Check both and try again.', 404);
      return o;
    },
  },
  newsletter: {
    async subscribe(email) {
      await wait(600);
      const list = read<string[]>('newsletter', []);
      const e = email.trim().toLowerCase();
      if (list.includes(e)) throw new ApiError('You are already on the list. See you in your inbox!', 409);
      write('newsletter', [...list, e]);
    },
  },
  contact: { async send(i) { await wait(600); write('messages', [...read<unknown[]>('messages', []), { ...i, at: new Date().toISOString() }]); } },
};
