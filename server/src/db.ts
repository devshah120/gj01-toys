import mongoose from 'mongoose';
import { PRODUCTS } from '../../shared/catalog.js';
import { config } from './config.js';
import { Products } from './models.js';

mongoose.set('strictQuery', true);

/** Adds demo toys that are missing. Existing ones are left alone unless `reset` is set. */
export async function seed(reset = false) {
  const r = await Products.bulkWrite(PRODUCTS.map((p) => ({ updateOne: { filter: { slug: p.slug }, update: reset ? { $set: p } : { $setOnInsert: p }, upsert: true } })));
  return r.upsertedCount + (reset ? r.modifiedCount : 0);
}
export async function connect() {
  if (config.mongoUri) { await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 }); await Promise.all(Object.values(mongoose.models).map((m) => m.init())); return async () => mongoose.disconnect(); }
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mem = await MongoMemoryServer.create();
  await mongoose.connect(mem.getUri('gj01'));
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await seed();
  if (!config.test) console.log('No MONGODB_URI set. Using a temporary in-memory database with the demo catalogue. Data is lost on restart.');
  return async () => { await mongoose.disconnect(); await mem.stop(); };
}
