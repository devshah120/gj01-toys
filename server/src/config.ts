import 'dotenv/config';
import { randomBytes } from 'node:crypto';

const env = process.env;
const production = env.NODE_ENV === 'production';
if (production && !env.MONGODB_URI) throw new Error('MONGODB_URI is required in production.');
if (production && (env.JWT_SECRET ?? '').length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters in production.');

const sameSite: 'lax' | 'none' = env.COOKIE_SAMESITE === 'none' ? 'none' : 'lax';

export const config = {
  production,
  test: env.NODE_ENV === 'test',
  port: Number(env.PORT) || 4000,
  mongoUri: env.MONGODB_URI || '',
  jwtSecret: env.JWT_SECRET || randomBytes(32).toString('hex'),
  origins: (env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  trustProxy: Number(env.TRUST_PROXY) || 0,
  sameSite,
  razorpay: { keyId: env.RAZORPAY_KEY_ID || '', keySecret: env.RAZORPAY_KEY_SECRET || '', webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '' },
  adminKey: env.ADMIN_KEY || '',
  /** Unpaid online orders give their stock back after this long. */
  paymentWindowMs: 30 * 60_000,
};
export const onlinePayments = () => !!(config.razorpay.keyId && config.razorpay.keySecret && config.razorpay.webhookSecret);
