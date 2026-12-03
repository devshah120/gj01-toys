import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { checkOrigin, HttpError, limit, onError } from './http.js';
import { auth } from './routes/auth.js';
import { admin, orders, webhook } from './routes/orders.js';
import { shop } from './routes/shop.js';

/** `site` is the folder of the built website. When it exists, one process serves both the shop and the API. */
export function createApp(site?: string) {
  const app = express();
  app.set('trust proxy', config.trustProxy);
  app.use(helmet({
    contentSecurityPolicy: { directives: {
      defaultSrc: ["'self'"], scriptSrc: ["'self'", 'https://checkout.razorpay.com'], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:', 'https://*.razorpay.com'],
      connectSrc: ["'self'", 'https://*.razorpay.com'], frameSrc: ['https://*.razorpay.com'], upgradeInsecureRequests: null,
    } },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }));
  app.use(compression());

  const api = express.Router();
  api.post('/payments/webhook', express.raw({ type: '*/*', limit: '200kb' }), webhook);
  api.use(cors({ origin: config.origins, credentials: true }), limit(900, 15), express.json({ limit: '50kb' }), cookieParser(), checkOrigin);
  api.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  api.get('/health', (_req, res) => { res.json({ ok: true }); });
  api.use('/auth', auth);
  api.use('/orders', orders);
  api.use('/admin', admin);
  api.use(shop);
  api.use((_req, _res, next) => next(new HttpError(404, 'Not found.')));
  app.use('/api', api);

  if (site && existsSync(path.join(site, 'index.html'))) {
    app.use('/assets', express.static(path.join(site, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(site, { maxAge: '1d', setHeaders: (res, f) => { if (f.endsWith('.html')) res.set('Cache-Control', 'no-cache'); } }));
    app.get('/{*any}', (req, res, next) => { if (path.extname(req.path)) return next(new HttpError(404, 'Not found.')); res.set('Cache-Control', 'no-cache').sendFile(path.join(site, 'index.html')); });
  }
  app.use(onError);
  return app;
}
