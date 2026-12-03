import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Banknote, CircleAlert, CreditCard, LockKeyhole, Smartphone } from 'lucide-react';
import { z } from 'zod';
import { codAllowed, POLICY } from '@shared/pricing';
import type { Address, Order, PaymentMethod } from '@shared/types';
import { checkoutSchema } from '@shared/validation';
import { backend, isDemo } from '@/services';
import { payWithRazorpay } from '@/services/razorpay';
import type { GatewaySession } from '@/services/types';
import { useMe, usePayments } from '@/services/queries';
import { useShop } from '@/store/shop';
import { cn, img, money, TINT } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { useZodForm } from '@/lib/useZodForm';
import { useCart } from '@/components/layout/CartDrawer';
import { AddressFields, EMPTY_ADDRESS } from '@/components/checkout/AddressFields';
import { CouponBox, TotalsList } from '@/components/checkout/Summary';
import { EmptyState } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Form';
import { PageTop } from '@/components/ui/PageTop';

const schema = checkoutSchema.pick({ email: true, address: true, saveAddress: true }).extend({ payment: z.enum(['upi', 'card', 'cod'], { error: 'Choose how you want to pay' }) });
const DRAFT = 'gj01.checkout';
const readDraft = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? '') as { email?: string; address?: Address }; } catch { return {}; } };

function Step({ n, title, children, shape }: { n: number; title: string; children: ReactNode; shape: string }) {
  return (
    <section aria-labelledby={`step-${n}`} className="relative rounded-[2.5rem] bg-white p-6 sm:p-9">
      <h2 id={`step-${n}`} className="display-sm mb-6 flex items-center gap-4 text-2xl sm:text-3xl"><span aria-hidden className={cn('grid size-13 shrink-0 place-items-center text-xl', shape)} style={{ clipPath: 'url(#s-cookie)' }}>{n}</span>{title}</h2>
      {children}
    </section>
  );
}

const METHODS: { id: PaymentMethod; label: string; text: string; Icon: typeof Banknote }[] = [
  { id: 'upi', label: 'UPI', text: 'Google Pay, PhonePe, Paytm or any UPI app', Icon: Smartphone },
  { id: 'card', label: 'Credit or debit card', text: 'Visa, Mastercard and RuPay', Icon: CreditCard },
  { id: 'cod', label: 'Cash on delivery', text: `Pay at the door. A ${money(POLICY.codFee)} handling fee applies`, Icon: Banknote },
];

export default function Checkout() {
  useSeo('Checkout', 'Delivery details and payment.');
  const go = useNavigate();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { data: pay } = usePayments();
  const online = !!pay?.online;
  const clear = useShop((s) => s.clear);
  const [saved] = useState(readDraft);
  const { register, watch, setValue, handleSubmit, err, fail, getValues, formState } = useZodForm(schema, { email: saved.email ?? '', address: { ...EMPTY_ADDRESS, ...saved.address } as never, saveAddress: true });
  const method = watch('payment');
  const addressId = watch('address.id');
  const { cart, lines, totals, loading, coupon } = useCart(method);
  const [placed, setPlaced] = useState(false);
  /* An order that was created but not paid yet. Trying again reuses it instead of ordering twice. */
  const pending = useRef<{ sig: string; order: Order; gateway: GatewaySession } | null>(null);

  const codOk = codAllowed(totals);
  useEffect(() => {
    if (!pay) return;
    const cur = getValues('payment');
    if (!cur || (cur === 'cod' ? !codOk : !online)) setValue('payment', (online ? 'upi' : codOk ? 'cod' : undefined) as PaymentMethod);
  }, [pay, online, codOk, getValues, setValue]);
  useEffect(() => {
    if (!me) return;
    const v = getValues();
    const last = me.addresses.at(-1);
    if (!v.email) setValue('email', me.email);
    if (v.address.line1) return;
    if (last) setValue('address', { ...EMPTY_ADDRESS, ...last } as never);
    else { if (!v.address.fullName) setValue('address.fullName', me.name); if (!v.address.phone) setValue('address.phone', me.phone ?? ''); }
  }, [me, getValues, setValue]);
  useEffect(() => { const s = watch(({ email, address }) => sessionStorage.setItem(DRAFT, JSON.stringify({ email, address }))); return () => s.unsubscribe(); }, [watch]);

  const submit = handleSubmit(async (v) => {
    try {
      const input = { lines: cart, email: v.email, address: v.address, payment: v.payment, couponCode: totals.couponCode, saveAddress: !!me && v.saveAddress, expectedTotal: totals.total };
      const sig = JSON.stringify(input);
      let order: Order;
      if (pending.current?.sig === sig) order = pending.current.order;
      else { const r = await backend.orders.create(input); order = r.order; pending.current = r.gateway ? { sig, order, gateway: r.gateway } : null; }
      if (v.payment !== 'cod') {
        if (!pending.current) throw new Error('The payment window could not be started. Please try again.');
        const result = await payWithRazorpay(pending.current.gateway, order, v.payment);
        order = { ...(await backend.orders.confirmPayment(order.id, result)), key: order.key };
      }
      setPlaced(true);
      sessionStorage.removeItem(DRAFT);
      qc.setQueryData(['order', order.id], order);
      for (const k of ['orders', 'me', 'products', 'product', 'many']) qc.invalidateQueries({ queryKey: [k] });
      go(`/order/${order.id}?new=1${order.key ? `&key=${order.key}` : ''}`, { replace: true });
      clear();
    } catch (e) {
      if ((e as { status?: number }).status === 409) qc.invalidateQueries({ queryKey: ['many'] });
      fail(e);
    }
  });

  if (placed) return <div className="min-h-screen" />;
  if (!cart.length) return <div className="pt-36"><EmptyState title="Your cart is empty" text="Pop a toy in first, then come back here." cta="Browse toys" to="/shop" image={img.cut('barney-the-teddy')} /></div>;
  const over = lines.some((l) => l.line.qty > l.product.stock);
  const root = err('root');
  return (
    <>
      <PageTop small tone="sky" edge="wave" title="Checkout" crumbs={[['Cart', '/cart'], ['Checkout']]} />
      <form onSubmit={submit} noValidate className="wrap grid items-start gap-8 lg:grid-cols-[1fr_25rem] xl:gap-12">
        <div className="grid min-w-0 gap-6">
          <Step n={1} title="How do we reach you?" shape="bg-sun">
            <Field label="Email" type="email" inputMode="email" autoComplete="email" hint="You will need this to track your order" {...register('email')} error={err('email')} />
            {!me && <p className="mt-4 text-sm font-bold">Have an account? <Link to="/account/login?next=/checkout" className="inline-flex min-h-8 items-center font-extrabold text-teal underline underline-offset-4">Sign in</Link> to use your saved addresses. Guests are welcome too.</p>}
          </Step>
          <Step n={2} title="Where is it going?" shape="bg-lime">
            {!!me?.addresses.length && (
              <fieldset className="mb-7"><legend className="mb-2 font-extrabold">Use a saved address</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {me.addresses.map((a) => <button key={a.id} type="button" aria-pressed={addressId === a.id} onClick={() => setValue('address', { ...EMPTY_ADDRESS, ...a } as never, { shouldValidate: true })} className={cn('rounded-3xl border-[3px] p-4 text-left text-sm transition', addressId === a.id ? 'border-teal bg-teal-soft' : 'border-sand hover:border-teal/50')}><b className="block text-base">{a.fullName}</b>{a.line1}, {a.city} {a.pincode}</button>)}
                  <button type="button" aria-pressed={!addressId} onClick={() => setValue('address', { ...EMPTY_ADDRESS, id: undefined } as never)} className="min-h-14 rounded-3xl border-[3px] border-dashed border-ink/25 p-4 font-extrabold transition hover:border-ink hover:bg-sun-soft">A new address</button>
                </div>
              </fieldset>
            )}
            <AddressFields reg={(k) => register(`address.${k}` as 'address.city')} err={(k) => err(`address.${k}`)} />
            {me && <label className="mt-5 flex min-h-11 items-center gap-3 font-bold"><input type="checkbox" {...register('saveAddress')} className="size-5.5 accent-teal" />Save this address to my account</label>}
            <p className="mt-5 rounded-2xl bg-sky-soft p-4 text-sm font-bold">{totals.shipping ? `Delivery costs ${money(totals.shipping)}. It is free from ${money(POLICY.freeShippingOver)}.` : 'Delivery is free on this order.'}</p>
          </Step>
          <Step n={3} title="How will you pay?" shape="bg-coral">
            <fieldset><legend className="sr-only">Payment method</legend>
              <div className="grid gap-3">
                {METHODS.map(({ id, label, text, Icon }) => {
                  const off = id === 'cod' ? !codOk : !online;
                  const why = id === 'cod' ? `Available on orders up to ${money(POLICY.codLimit)}` : pay ? 'Not available yet. Online payments are being set up.' : 'Checking availability';
                  return (
                    <label key={id} className={cn('flex items-center gap-4 rounded-3xl border-[3px] p-4 transition', off ? 'cursor-not-allowed border-sand bg-cream/60' : method === id ? 'cursor-pointer border-teal bg-teal-soft' : 'cursor-pointer border-sand hover:border-teal/50')}>
                      <input type="radio" value={id} disabled={off} {...register('payment')} className="size-5.5 shrink-0 accent-teal" />
                      <Icon className={cn('size-8 shrink-0', off ? 'text-ink-2' : 'text-teal')} aria-hidden />
                      <span className="leading-snug"><b className="block font-extrabold">{label}</b><span className="text-sm text-ink-2">{off ? why : text}</span></span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {err('payment') && <p role="alert" className="mt-3 text-sm font-bold text-coral-deep">{err('payment')}</p>}
            {online && method !== 'cod' && <p className="mt-4 flex items-start gap-2 text-sm text-ink-2"><LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden />You pay in a secure Razorpay window. We never see your card or UPI PIN.</p>}
          </Step>
        </div>
        <aside aria-label="Order summary" className="rounded-[2.5rem] bg-white p-6 sm:p-8 lg:sticky lg:top-32">
          <div className="flex items-baseline justify-between"><h2 className="display-sm">Your order</h2><Link to="/cart" className="inline-flex min-h-11 items-center font-extrabold text-teal underline underline-offset-4">Edit cart</Link></div>
          <ul className="no-scrollbar mt-3 max-h-72 space-y-3 overflow-y-auto" tabIndex={lines.length > 4 ? 0 : undefined}>
            {lines.map(({ line, product: p }) => <li key={p.slug} className="flex items-center gap-3"><span className={cn('size-16 shrink-0 rounded-2xl p-1', TINT[p.tint].soft)}><img src={img.small(p.slug)} alt="" className="size-full object-contain" /></span><span className="min-w-0 flex-1 leading-tight font-bold">{p.name}<span className="block text-sm font-semibold text-ink-2">Quantity {line.qty}</span></span><span className="tnum font-extrabold">{money(p.price * line.qty)}</span></li>)}
          </ul>
          <div className="my-6 border-t-2 border-dashed border-sand pt-5"><CouponBox subtotal={totals.subtotal} /></div>
          <TotalsList t={totals} />
          {coupon && !totals.couponCode && <p className="mt-2 text-sm font-bold text-coral-deep">Coupon {coupon} is not applied.</p>}
          {(root || over) && <p role="alert" className="mt-5 flex gap-2.5 rounded-2xl bg-coral-soft p-4 text-sm font-bold text-coral-deep"><CircleAlert className="size-5 shrink-0" aria-hidden />{over ? 'One of your toys has less stock than you asked for. Please edit your cart.' : root}</p>}
          <Button type="submit" size="lg" loading={formState.isSubmitting} disabled={loading || over || !method} className="mt-6 w-full">{method === 'cod' ? 'Place order' : `Pay ${money(totals.total)}`}</Button>
          {isDemo && <p className="mt-4 rounded-2xl bg-sun-soft p-3.5 text-sm font-bold">Demo shop. Your order is saved in this browser only, and nothing is charged or delivered.</p>}
        </aside>
      </form>
    </>
  );
}
