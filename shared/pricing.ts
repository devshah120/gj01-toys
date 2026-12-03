import type { CartLine, PaymentMethod, Product, Totals } from './types.js';

/** Store policy. Change it here and both the website and the API follow. */
export const POLICY = {
  freeShippingOver: 999,
  shippingFee: 79,
  codFee: 40,
  codLimit: 5000,
  maxQtyPerItem: 10,
} as const;

export interface Coupon { code: string; label: string; minSubtotal: number; percentOff?: number; maxOff?: number; flatOff?: number; freeShipping?: boolean }

export const COUPONS: Coupon[] = [
  { code: 'WELCOME10', label: '10% off your first box of fun, up to ₹300', minSubtotal: 0, percentOff: 10, maxOff: 300 },
  { code: 'PLAY200', label: '₹200 off when you spend ₹1,999', minSubtotal: 1999, flatOff: 200 },
  { code: 'FREESHIP', label: 'Free delivery on any order', minSubtotal: 0, freeShipping: true },
];

export type CouponCheck = { ok: true; coupon: Coupon } | { ok: false; reason: string };

export function checkCoupon(code: string, subtotal: number): CouponCheck {
  const coupon = COUPONS.find((c) => c.code === code.trim().toUpperCase());
  if (!coupon) return { ok: false, reason: 'We could not find that code. Check the spelling and try again.' };
  if (subtotal < coupon.minSubtotal) {
    return { ok: false, reason: `Add ₹${(coupon.minSubtotal - subtotal).toLocaleString('en-IN')} more to use ${coupon.code}.` };
  }
  return { ok: true, coupon };
}

export function computeTotals(
  lines: CartLine[],
  products: Pick<Product, 'slug' | 'price' | 'mrp'>[],
  opts: { couponCode?: string; payment?: PaymentMethod } = {},
): Totals {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  let subtotal = 0;
  let mrpTotal = 0;
  for (const l of lines) {
    const p = bySlug.get(l.slug);
    if (!p) continue;
    subtotal += p.price * l.qty;
    mrpTotal += p.mrp * l.qty;
  }
  const check = opts.couponCode ? checkCoupon(opts.couponCode, subtotal) : undefined;
  const coupon = check?.ok ? check.coupon : undefined;
  let couponDiscount = 0;
  if (coupon?.percentOff) couponDiscount = Math.min(Math.round((subtotal * coupon.percentOff) / 100), coupon.maxOff ?? Infinity);
  if (coupon?.flatOff) couponDiscount = Math.min(coupon.flatOff, subtotal);
  const shipping = subtotal === 0 || subtotal >= POLICY.freeShippingOver || coupon?.freeShipping ? 0 : POLICY.shippingFee;
  const codFee = opts.payment === 'cod' && subtotal > 0 ? POLICY.codFee : 0;
  return {
    mrpTotal, subtotal, productDiscount: mrpTotal - subtotal,
    couponCode: coupon?.code, couponDiscount, shipping, codFee,
    total: subtotal - couponDiscount + shipping + codFee,
  };
}

/** Cash on delivery is only offered up to a set order value. */
export const codAllowed = (t: Totals) => t.subtotal - t.couponDiscount <= POLICY.codLimit;
