import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { addressSchema, loginSchema, profileSchema, registerSchema } from '../../../shared/validation.js';
import type { Address } from '../../../shared/types.js';
import { currentUser, HttpError, limit, parse, requireUser, signIn, signOut } from '../http.js';
import { publicUser, Users } from '../models.js';

const ROUNDS = 12;
/* Compared against when the email is unknown, so both cases take the same time. */
const decoy = bcrypt.hashSync('no such account', ROUNDS);
const tries = limit(20, 15);
export const auth = Router();

auth.get('/me', async (req, res) => { const u = await currentUser(req); res.json(u ? publicUser(u) : null); });
auth.post('/register', tries, async (req, res) => {
  const { name, email, password } = parse(registerSchema, req.body);
  const taken = new HttpError(409, 'That email already has an account. Try signing in.', 'email');
  if (await Users.exists({ email })) throw taken;
  try {
    const u = await Users.create({ name, email, passwordHash: await bcrypt.hash(password, ROUNDS), addresses: [] });
    signIn(res, u.id).status(201).json(publicUser(u));
  } catch (e) { throw (e as { code?: number }).code === 11000 ? taken : e; }
});
auth.post('/login', tries, async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const u = await Users.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, u?.passwordHash ?? decoy);
  if (!u || !ok) throw new HttpError(401, 'That email and password do not match.');
  signIn(res, u.id).json(publicUser(u));
});
auth.post('/logout', (_req, res) => { signOut(res).status(204).end(); });
auth.patch('/me', async (req, res) => { const u = await requireUser(req); const { name, phone } = parse(profileSchema, req.body); u.name = name; u.phone = phone; res.json(publicUser(await u.save())); });

export async function saveAddress(u: Awaited<ReturnType<typeof requireUser>>, a: Address) {
  const known = a.id && u.addresses.some((x) => x.id === a.id);
  const next = { ...a, id: known ? a.id : randomUUID() };
  const rest = u.toObject().addresses.filter((x) => x.id !== next.id);
  if (rest.length >= 10) throw new HttpError(400, 'You can save up to 10 addresses. Delete one first.');
  u.set('addresses', [...rest, next]);
  return u.save();
}
auth.post('/addresses', async (req, res) => { const u = await requireUser(req); res.json(publicUser(await saveAddress(u, parse(addressSchema, req.body)))); });
auth.delete('/addresses/:id', async (req, res) => { const u = await requireUser(req); u.set('addresses', u.toObject().addresses.filter((a) => a.id !== req.params.id)); res.json(publicUser(await u.save())); });
