import clsx, { type ClassValue } from 'clsx';
import type { Tint } from '@shared/types';

export const cn = (...v: ClassValue[]) => clsx(v);
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const money = (n: number) => inr.format(n);
export const shortDate = (iso: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export const img = {
  main: (s: string) => `/media/products/${s}-1.webp`,
  small: (s: string) => `/media/products/${s}-1-sm.webp`,
  side: (s: string) => `/media/products/${s}-2.webp`,
  close: (s: string) => `/media/products/${s}-3.webp`,
  cut: (s: string) => `/media/products/${s}-cut.webp`,
  spin: (s: string, i: number) => `/media/spin/${s}/${String(i).padStart(2, '0')}.webp`,
  set: (s: string) => `/media/products/${s}-1-sm.webp 480w, /media/products/${s}-1.webp 1000w`,
};

/** Surface colours used behind a product. Class names are literal so Tailwind can see them. */
export const TINT: Record<Tint, { soft: string; solid: string; text: string; hex: string }> = {
  lime: { soft: 'bg-lime-soft', solid: 'bg-lime', text: 'text-lime-deep', hex: '#9bcb27' },
  orange: { soft: 'bg-orange-soft', solid: 'bg-orange', text: 'text-orange-deep', hex: '#ff941f' },
  teal: { soft: 'bg-teal-soft', solid: 'bg-teal', text: 'text-teal', hex: '#11677c' },
  coral: { soft: 'bg-coral-soft', solid: 'bg-coral', text: 'text-coral-deep', hex: '#f05b63' },
  sun: { soft: 'bg-sun-soft', solid: 'bg-sun', text: 'text-orange-deep', hex: '#ffcc33' },
  sky: { soft: 'bg-sky-soft', solid: 'bg-sky', text: 'text-teal', hex: '#6fcbe0' },
};
