import { z } from 'zod';
import { POLICY } from './pricing.js';

/** One set of rules, used by the website's forms and again by the API. */
export const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'] as const;

const text = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, `Keep this under ${max} characters`);
export const email = z.string().trim().toLowerCase().max(160, 'That email is too long').regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter an email like name@example.com');
/** Accepts +91, 0 and spaces, and stores the plain ten digits. */
export const phone = z.string().transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '')).pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'));
export const password = z.string().min(8, 'Use at least 8 characters').max(72, 'Keep this under 72 characters');

export const addressSchema = z.object({
  id: z.string().max(40).optional(),
  fullName: text(2, 80, 'Enter the full name'),
  phone,
  line1: text(5, 140, 'Enter the house number and street'),
  line2: z.string().trim().max(140, 'Keep this under 140 characters').optional(),
  city: text(2, 60, 'Enter the city'),
  state: z.enum(STATES, { error: 'Choose a state' }),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'),
});
export const registerSchema = z.object({ name: text(2, 80, 'Enter your name'), email, password });
export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password').max(72) });
export const profileSchema = z.object({ name: text(2, 80, 'Enter your name'), phone: z.union([z.literal('').transform(() => undefined), phone]).optional() });
export const contactSchema = z.object({ name: text(2, 80, 'Enter your name'), email, topic: text(2, 60, 'Choose a topic'), message: text(10, 2000, 'Tell us a little more, at least 10 characters') });
export const trackSchema = z.object({ number: text(4, 30, 'Enter your order number'), email });
export const checkoutSchema = z.object({
  lines: z.array(z.object({ slug: z.string().min(1).max(80), qty: z.number().int().min(1).max(POLICY.maxQtyPerItem) })).min(1, 'Your cart is empty').max(50)
    .refine((l) => new Set(l.map((x) => x.slug)).size === l.length, 'Each toy can only appear once'),
  email, address: addressSchema, payment: z.enum(['upi', 'card', 'cod']), couponCode: z.string().trim().max(30).optional(), saveAddress: z.boolean().optional(),
  /** What the customer saw. The order is refused if prices changed in the meantime. */
  expectedTotal: z.number().int().min(0).optional(),
});
