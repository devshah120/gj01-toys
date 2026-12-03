import { createHmac } from 'node:crypto';
import { config } from './config.js';
import { HttpError, same } from './http.js';

/** Thin client for the two things we need from Razorpay: create an order and check signatures. */
export async function createGatewayOrder(rupees: number, receipt: string): Promise<string> {
  const { keyId, keySecret } = config.razorpay;
  try {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST', signal: AbortSignal.timeout(12_000),
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}` },
      body: JSON.stringify({ amount: rupees * 100, currency: 'INR', receipt }),
    });
    if (!res.ok) throw new Error(`Razorpay answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return ((await res.json()) as { id: string }).id;
  } catch (e) {
    console.error('Could not create a Razorpay order:', e);
    throw new HttpError(502, 'The payment service is not answering. Please try again, or choose cash on delivery.');
  }
}
const hmac = (body: string | Buffer, secret: string) => createHmac('sha256', secret).update(body).digest('hex');
export const validPayment = (orderId: string, paymentId: string, signature: string) => same(hmac(`${orderId}|${paymentId}`, config.razorpay.keySecret), signature);
export const validWebhook = (raw: Buffer, signature: string) => !!config.razorpay.webhookSecret && same(hmac(raw, config.razorpay.webhookSecret), signature);
