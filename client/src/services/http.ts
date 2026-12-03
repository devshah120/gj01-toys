import type { Order, Paged, Product, ProductQuery, User } from '@shared/types';
import { ApiError, type Backend } from './types';

export function httpBackend(base: string): Backend {
  async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
    let res: Response;
    try {
      res = await fetch(base + path, {
        method: init.method ?? 'GET',
        credentials: 'include',
        headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
        body: init.body ? JSON.stringify(init.body) : undefined,
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new ApiError('We could not reach the shop. Check your connection and try again.');
    }
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.error ?? 'Something went wrong on our side. Please try again.', res.status, data?.field);
    return data as T;
  }
  const post = <T,>(p: string, body: unknown = {}, method = 'POST') => call<T>(p, { method, body });
  const qs = (q: ProductQuery) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)) s.set(k, String(v));
    return s.toString();
  };

  return {
    mode: 'api',
    products: {
      list: (q) => call<Paged<Product>>(`/products?${qs(q)}`),
      get: (s) => call<Product>(`/products/${encodeURIComponent(s)}`),
      many: (slugs) => (slugs.length ? call<Product[]>(`/products/by-slugs?slugs=${slugs.map(encodeURIComponent).join(',')}`) : Promise.resolve([])),
    },
    auth: {
      me: () => call<User | null>('/auth/me'),
      register: (i) => post<User>('/auth/register', i),
      login: (i) => post<User>('/auth/login', i),
      logout: () => post<void>('/auth/logout'),
      update: (i) => post<User>('/auth/me', i, 'PATCH'),
      saveAddress: (a) => post<User>('/auth/addresses', a),
      removeAddress: (id) => call<User>(`/auth/addresses/${id}`, { method: 'DELETE' }),
    },
    payments: { config: () => call('/payments/config') },
    orders: {
      create: (i) => post('/orders', i),
      confirmPayment: (id, r) => post<Order>(`/orders/${id}/confirm-payment`, r),
      list: () => call<Order[]>('/orders'),
      get: (id, key) => call<Order>(`/orders/${id}${key ? `?key=${encodeURIComponent(key)}` : ''}`),
      track: (i) => post<Order>('/orders/track', i),
    },
    newsletter: { subscribe: (email) => post('/newsletter', { email }) },
    contact: { send: (i) => post('/contact', i) },
  };
}
