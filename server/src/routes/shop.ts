import { Router } from 'express';
import { z } from 'zod';
import { queryProducts } from '../../../shared/filter.js';
import type { ProductQuery } from '../../../shared/types.js';
import { contactSchema, email } from '../../../shared/validation.js';
import { onlinePayments } from '../config.js';
import { HttpError, limit, parse } from '../http.js';
import { Messages, Products, publicProduct, Subscribers } from '../models.js';

const list = z.string().max(300).transform((s) => s.split(',').filter(Boolean)).optional();
const int = (max: number) => z.coerce.number().int().min(0).max(max).optional();
const query = z.object({
  q: z.string().trim().max(80).optional(), category: list, brand: list, age: list, interest: z.string().max(30).optional(), badge: z.string().max(30).optional(),
  minPrice: int(1e6), maxPrice: int(1e6), inStock: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  sort: z.enum(['featured', 'newest', 'price-asc', 'price-desc', 'rating', 'discount']).optional(), page: z.coerce.number().int().min(1).max(1000).optional(), limit: z.coerce.number().int().min(1).max(60).optional(),
});

export const shop = Router();

/* The website and the API share one filter function, so results are identical in demo and live mode.
   Filtering happens in memory, which suits a catalogue of up to a few thousand toys. Beyond that, move it into a Mongo query. */
shop.get('/products', async (req, res) => {
  const q = parse(query, req.query) as ProductQuery;
  res.json(queryProducts((await Products.find().lean()).map(publicProduct), q));
});
shop.get('/products/by-slugs', async (req, res) => {
  const slugs = parse(z.string().max(5000).default(''), req.query.slugs).split(',').filter(Boolean).slice(0, 100);
  res.json((await Products.find({ slug: { $in: slugs } }).lean()).map(publicProduct));
});
shop.get('/products/:slug', async (req, res) => {
  const p = await Products.findOne({ slug: req.params.slug }).lean();
  if (!p) throw new HttpError(404, 'That toy is not on our shelves.');
  res.json(publicProduct(p));
});
shop.get('/payments/config', (_req, res) => { res.json({ online: onlinePayments() }); });
shop.post('/newsletter', limit(10, 60), async (req, res) => {
  const b = parse(z.object({ email }), req.body);
  /* Signing up twice looks the same as signing up once, so nobody can test whose email is on the list. */
  await Subscribers.updateOne({ email: b.email }, { $setOnInsert: b }, { upsert: true });
  res.status(204).end();
});
shop.post('/contact', limit(10, 60), async (req, res) => { await Messages.create(parse(contactSchema, req.body)); res.status(204).end(); });
