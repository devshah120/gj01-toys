import type { Address, CartLine, Order, Paged, PaymentMethod, Product, ProductQuery, User } from '@shared/types';

export class ApiError extends Error {
  constructor(message: string, public status = 0, public field?: string) { super(message); this.name = 'ApiError'; }
}

export interface CheckoutInput { lines: CartLine[]; email: string; address: Address; payment: PaymentMethod; couponCode?: string; saveAddress?: boolean; expectedTotal?: number }
/** Present when the customer still has to pay in the Razorpay window. */
export interface GatewaySession { keyId: string; gatewayOrderId: string; amount: number; currency: string }
export interface GatewayResult { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }

/** Everything the website needs from a backend. `http.ts` talks to the Express API, `demo.ts` runs in the browser. */
export interface Backend {
  mode: 'demo' | 'api';
  products: {
    list(q: ProductQuery): Promise<Paged<Product>>;
    get(slug: string): Promise<Product>;
    many(slugs: string[]): Promise<Product[]>;
  };
  auth: {
    me(): Promise<User | null>;
    register(i: { name: string; email: string; password: string }): Promise<User>;
    login(i: { email: string; password: string }): Promise<User>;
    logout(): Promise<void>;
    update(i: { name: string; phone?: string }): Promise<User>;
    saveAddress(a: Address): Promise<User>;
    removeAddress(id: string): Promise<User>;
  };
  payments: { config(): Promise<{ online: boolean }> };
  orders: {
    create(i: CheckoutInput): Promise<{ order: Order; gateway?: GatewaySession }>;
    confirmPayment(orderId: string, r: GatewayResult): Promise<Order>;
    list(): Promise<Order[]>;
    get(id: string, key?: string): Promise<Order>;
    track(i: { number: string; email: string }): Promise<Order>;
  };
  newsletter: { subscribe(email: string): Promise<void> };
  contact: { send(i: { name: string; email: string; topic: string; message: string }): Promise<void> };
}
