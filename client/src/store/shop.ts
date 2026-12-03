import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartLine, Product } from '@shared/types';
import { POLICY } from '@shared/pricing';

interface ShopState {
  cart: CartLine[];
  wishlist: string[];
  recent: string[];
  coupon?: string;
  /** Adds up to what is in stock and returns how many were actually added. */
  add(p: Pick<Product, 'slug' | 'stock'>, qty?: number): number;
  setQty(slug: string, qty: number): void;
  remove(slug: string): void;
  restore(line: CartLine, at: number): void;
  clear(): void;
  setCoupon(c?: string): void;
  toggleWish(slug: string): boolean;
  view(slug: string): void;
}

export const useShop = create<ShopState>()(persist((set, get) => ({
  cart: [], wishlist: [], recent: [],
  add(p, qty = 1) {
    const have = get().cart.find((l) => l.slug === p.slug)?.qty ?? 0;
    const next = Math.min(have + qty, p.stock, POLICY.maxQtyPerItem);
    if (next <= have) return 0;
    set((s) => ({ cart: have ? s.cart.map((l) => (l.slug === p.slug ? { ...l, qty: next } : l)) : [...s.cart, { slug: p.slug, qty: next }] }));
    return next - have;
  },
  setQty: (slug, qty) => set((s) => ({ cart: s.cart.map((l) => (l.slug === slug ? { ...l, qty: Math.max(1, Math.min(qty, POLICY.maxQtyPerItem)) } : l)) })),
  remove: (slug) => set((s) => ({ cart: s.cart.filter((l) => l.slug !== slug) })),
  restore: (line, at) => set((s) => ({ cart: s.cart.some((l) => l.slug === line.slug) ? s.cart : [...s.cart.slice(0, at), line, ...s.cart.slice(at)] })),
  clear: () => set({ cart: [], coupon: undefined }),
  setCoupon: (coupon) => set({ coupon }),
  toggleWish(slug) {
    const on = !get().wishlist.includes(slug);
    set((s) => ({ wishlist: on ? [slug, ...s.wishlist] : s.wishlist.filter((x) => x !== slug) }));
    return on;
  },
  view: (slug) => set((s) => ({ recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 9) })),
}), { name: 'gj01.shop', version: 1 }));

export const useCartCount = () => useShop((s) => s.cart.reduce((n, l) => n + l.qty, 0));
