import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Printer } from 'lucide-react';
import type { PaymentMethod } from '@shared/types';
import { useManyProducts, useOrder } from '@/services/queries';
import { cn, img, money, shortDate, TINT } from '@/lib/utils';
import { popIn, stagger } from '@/lib/motion';
import { useSeo } from '@/lib/useSeo';
import { OrderTrack, StatusTag } from '@/components/checkout/OrderTrack';
import { TotalsList } from '@/components/checkout/Summary';
import { EmptyState, LoadError } from '@/components/ui/Bits';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PageTop } from '@/components/ui/PageTop';

const PAY: Record<PaymentMethod, string> = { upi: 'UPI', card: 'Card', cod: 'Cash on delivery' };

export default function OrderPage() {
  const { id = '' } = useParams();
  const [sp] = useSearchParams();
  const { data: o, error, refetch } = useOrder(id, sp.get('key') ?? undefined);
  const { data: products } = useManyProducts(o?.items.map((i) => i.slug) ?? []);
  useSeo(o ? `Order ${o.number}` : 'Your order', 'Order details and delivery progress.');
  if (error) return <div className="pt-36">{(error as { status?: number }).status === 404 ? <EmptyState title="We cannot find that order" text="Look it up with your order number and the email you used." cta="Track an order" to="/track" image={img.cut('build-a-rocket')} /> : <LoadError error={error} retry={refetch} />}</div>;
  if (!o) return <div role="status" aria-label="Loading" className="wrap grid gap-6 pt-40"><div className="skeleton h-28 rounded-card" /><div className="skeleton h-64 rounded-card" /></div>;
  const unpaid = o.status === 'pending_payment';
  const cancelled = o.status === 'cancelled';
  const fresh = sp.get('new') === '1' && !unpaid && !cancelled;
  const card = 'rounded-[2.5rem] bg-white p-6 sm:p-8';
  return (
    <>
      <PageTop tone={fresh ? 'lime' : 'sky'} small={!fresh} title={fresh ? 'Yay! Toys are coming' : `Order ${o.number}`} crumbs={[['Track order', '/track'], [o.number]]}
        text={fresh ? <>Thank you, {o.address.fullName.split(' ')[0]}. Your order number is <b className="font-black whitespace-nowrap">{o.number}</b>. Keep it handy to track your delivery.</> : `Placed on ${shortDate(o.createdAt)}`}
        art={fresh && (
          <motion.div variants={stagger(0.12, 0.2)} initial="hidden" animate="show" className="relative z-[2] -mb-16 flex items-end justify-center">
            {o.items.slice(0, 3).map((i, k, a) => <motion.img key={i.slug} variants={{ hidden: { y: -260, rotate: -30, opacity: 0 }, show: { y: 0, rotate: [-5, 4, 8][k], opacity: 1, transition: { type: 'spring', stiffness: 190, damping: 11 } } }} src={img.cut(i.slug)} alt="" className={cn('object-contain', a.length === 1 ? 'h-64' : 'h-44 w-[34%] sm:h-52', k > 0 && '-ml-4')} />)}
          </motion.div>
        )} />
      <div className="wrap">
        {o.demo && <p className="mb-6 rounded-3xl bg-sun-soft p-4 font-bold">This is a demo order. It lives in this browser only, and nothing will be charged or delivered.</p>}
        <section aria-label="Delivery progress" className={card}>
          {unpaid ? <div className="flex flex-wrap items-center justify-between gap-5"><div><h2 className="display-sm">Payment not finished</h2><p className="mt-2 max-w-lg text-ink-2">We have not received a payment for this order, so it has not been packed. If money left your account, it will show here once your bank confirms it.</p></div><div className="flex gap-3"><Button variant="ghost" onClick={() => refetch()}>Check again</Button><ButtonLink to="/checkout">Back to checkout</ButtonLink></div></div>
            : cancelled ? <div><h2 className="display-sm">This order was cancelled</h2><p className="mt-2 text-ink-2">Questions? <Link to="/contact" className="font-extrabold text-teal underline">Contact us</Link> with your order number.</p></div>
              : <OrderTrack order={o} />}
        </section>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="items" className={card}>
            <div className="flex items-center justify-between gap-4"><h2 id="items" className="display-sm">In the box</h2><StatusTag s={o.status} /></div>
            <motion.ul variants={stagger(0.06)} initial="hidden" animate="show" className="mt-5 divide-y-2 divide-dashed divide-sand">
              {o.items.map((i) => {
                const p = products?.find((x) => x.slug === i.slug);
                return (
                  <motion.li key={i.slug} variants={popIn} className="flex items-center gap-4 py-4">
                    <span className={cn('size-20 shrink-0 rounded-3xl p-1.5', p ? TINT[p.tint].soft : 'bg-cream')}><img src={img.small(i.slug)} alt="" className="size-full object-contain" /></span>
                    <span className="min-w-0 flex-1"><Link to={`/product/${i.slug}`} className="leading-tight font-extrabold hover:underline">{i.name}</Link><span className="block text-sm text-ink-2">{i.qty} x {money(i.price)}</span></span><span className="tnum font-black">{money(i.price * i.qty)}</span>
                  </motion.li>
                );
              })}
            </motion.ul>
          </section>
          <div className="grid gap-6">
            <section aria-label="Payment" className={card}><h2 className="display-sm mb-3">Payment</h2><TotalsList t={o.totals} /><p className="mt-4 font-bold">{PAY[o.payment.method]}, <span className="text-ink-2">{{ paid: 'paid', pending: 'not paid yet', due_on_delivery: `${money(o.totals.total)} due at the door` }[o.payment.status]}</span></p></section>
            <section aria-label="Delivery address" className={card}><h2 className="display-sm mb-3">Going to</h2><address className="not-italic"><b>{o.address.fullName}</b><br />{o.address.line1}{o.address.line2 && <>, {o.address.line2}</>}<br />{o.address.city}, {o.address.state} {o.address.pincode}<br />{o.address.phone}</address></section>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3 print:hidden"><ButtonLink to="/shop" arrow>Keep shopping</ButtonLink><Button variant="ghost" onClick={() => print()} icon={<Printer className="size-5" aria-hidden />}>Print this page</Button></div>
      </div>
    </>
  );
}
