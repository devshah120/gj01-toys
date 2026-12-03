import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import type { z } from 'zod';
import { config } from './config.js';
import { Users } from './models.js';

/** An error whose message is safe to show to the customer. */
export class HttpError extends Error { constructor(public status: number, message: string, public field?: string) { super(message); } }

export function parse<T>(schema: z.ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const issue = r.error.issues[0];
  throw new HttpError(400, issue.message, issue.path.join('.') || undefined);
}
export const same = (a: string, b: string) => { const x = Buffer.from(a); const y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

const COOKIE = 'gj01_session';
const DAYS = 30;
const cookie = () => ({ httpOnly: true, secure: config.production, sameSite: config.sameSite, path: '/' }) as const;
export const signIn = (res: Response, id: string) => res.cookie(COOKIE, jwt.sign({}, config.jwtSecret, { subject: id, expiresIn: `${DAYS}d`, algorithm: 'HS256' }), { ...cookie(), maxAge: DAYS * 864e5 });
export const signOut = (res: Response) => res.clearCookie(COOKIE, cookie());

export async function currentUser(req: Request) {
  const token = req.cookies?.[COOKIE];
  if (typeof token !== 'string') return null;
  let id: string | undefined;
  try { id = (jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload).sub; } catch { return null; }
  return Users.findById(id);
}
export async function requireUser(req: Request) { const u = await currentUser(req); if (!u) throw new HttpError(401, 'Please sign in first.'); return u; }

export const limit = (max: number, minutes: number) => rateLimit({ windowMs: minutes * 60_000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false, skip: () => config.test, message: { error: 'That was a lot of tries. Please wait a few minutes and try again.' } });

/** Second line of defence next to SameSite cookies: browsers on other websites cannot change anything here. */
export function checkOrigin(req: Request, _res: Response, next: NextFunction) {
  const origin = req.get('origin');
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !origin || config.origins.includes(origin) || origin === `${req.protocol}://${req.get('host')}`) return next();
  next(new HttpError(403, 'This request came from a website we do not know.'));
}
export function onError(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message, field: err.field });
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) return void res.status(status).json({ error: 'We could not read that request.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}
