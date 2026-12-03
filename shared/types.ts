export type CategorySlug =
  | 'educational' | 'building-blocks' | 'soft-toys' | 'remote-control'
  | 'baby' | 'outdoor' | 'puzzles-games' | 'creative-art';

export type AgeGroup = '0-1' | '1-3' | '3-5' | '5-8' | '8+';
export type Interest = 'creative' | 'learning' | 'outdoor' | 'pretend';
export type Badge = 'New' | 'Bestseller' | 'Sale';
export type Tint = 'lime' | 'orange' | 'teal' | 'coral' | 'sun' | 'sky';

export interface Product {
  slug: string;
  name: string;
  category: CategorySlug;
  brand: string;
  /** Selling price in whole rupees, inclusive of GST. */
  price: number;
  /** Original price. Equal to `price` when the product is not discounted. */
  mrp: number;
  rating: number;
  reviewCount: number;
  ages: AgeGroup[];
  ageLabel: string;
  stock: number;
  badges: Badge[];
  interests: Interest[];
  tint: Tint;
  tagline: string;
  description: string;
  highlights: string[];
  specs: Record<string, string>;
  /** Has a 24-frame turntable in /media/spin/<slug>/ */
  spin: boolean;
  /** Higher is newer. */
  addedAt: number;
}

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export interface ProductQuery {
  q?: string;
  category?: CategorySlug[];
  brand?: string[];
  age?: AgeGroup[];
  interest?: Interest;
  badge?: Badge;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  limit?: number;
}

export interface Paged<T> { items: T[]; total: number; page: number; pages: number }

export interface CartLine { slug: string; qty: number }

export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface Totals {
  mrpTotal: number;
  subtotal: number;
  productDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  shipping: number;
  codFee: number;
  total: number;
}

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface User { id: string; name: string; email: string; phone?: string; addresses: Address[] }

export type OrderStatus = 'pending_payment' | 'placed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface OrderItem { slug: string; name: string; price: number; mrp: number; qty: number }

export interface Order {
  id: string;
  number: string;
  email: string;
  createdAt: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  items: OrderItem[];
  totals: Totals;
  address: Address;
  payment: { method: PaymentMethod; status: 'pending' | 'paid' | 'due_on_delivery' };
  demo?: boolean;
  /** Lets a guest reopen their own order. */
  key?: string;
}

export interface Review { id: string; name: string; rating: number; title: string; body: string; date: string; demo: boolean }
