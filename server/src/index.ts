import path from 'node:path';
import { createApp } from './app.js';
import { config, onlinePayments } from './config.js';
import { connect } from './db.js';
import { expireUnpaid } from './orders.js';

const close = await connect();
const site = path.resolve(process.env.CLIENT_DIST || path.join(process.cwd(), '../client/dist'));
const server = createApp(config.production ? site : undefined).listen(config.port, () => console.log(`GJ01 TOYS API on http://localhost:${config.port}. Online payments: ${onlinePayments() ? 'on' : 'off (Razorpay keys not set)'}.`));
const sweep = setInterval(() => expireUnpaid().catch(console.error), 5 * 60_000);
for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, () => { clearInterval(sweep); server.close(() => void close().finally(() => process.exit(0))); });
