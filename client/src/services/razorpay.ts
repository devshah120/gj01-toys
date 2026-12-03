import type { Order } from '@shared/types';
import { ApiError, type GatewayResult, type GatewaySession } from './types';

interface RazorpayWindow { open(): void; on(e: 'payment.failed', cb: (r: { error: { description: string } }) => void): void }
declare global { interface Window { Razorpay?: new (o: object) => RazorpayWindow } }

const load = () => new Promise<void>((ok, fail) => {
  if (window.Razorpay) return ok();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => ok();
  s.onerror = () => fail(new ApiError('The payment window could not load. Check your connection and try again.'));
  document.head.append(s);
});

/** Opens Razorpay Checkout. Resolves only with the signed result, which the server then verifies. */
export async function payWithRazorpay(g: GatewaySession, order: Order, method: 'upi' | 'card'): Promise<GatewayResult> {
  await load();
  return new Promise((resolve, reject) => {
    const rz = new window.Razorpay!({
      key: g.keyId, order_id: g.gatewayOrderId, amount: g.amount, currency: g.currency, name: 'GJ01 TOYS', description: `Order ${order.number}`,
      prefill: { name: order.address.fullName, email: order.email, contact: order.address.phone, method },
      theme: { color: '#11677c' },
      handler: resolve,
      modal: { ondismiss: () => reject(new ApiError('Payment was cancelled. Your cart is safe, so you can try again.')) },
    });
    rz.on('payment.failed', (r) => reject(new ApiError(r.error.description || 'The payment did not go through. Please try again.')));
    rz.open();
  });
}
