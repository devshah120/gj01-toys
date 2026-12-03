import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgePercent, CircleAlert, X } from 'lucide-react';
import { checkCoupon, COUPONS } from '@shared/pricing';
import type { Totals } from '@shared/types';
import { useShop } from '@/store/shop';
import { cn, money } from '@/lib/utils';

export function CouponBox({ subtotal }: { subtotal: number }) {
  const { coupon, setCoupon } = useShop();
  const [code, setCode] = useState('');
  const [bad, setBad] = useState('');
  const live = coupon ? checkCoupon(coupon, subtotal) : undefined;
  const apply = (c: string) => { const r = checkCoupon(c, subtotal); if (!c.trim()) setBad('Type a coupon code first.'); else if (r.ok) { setCoupon(r.coupon.code); setBad(''); setCode(''); } else setBad(r.reason); };
  if (coupon) {
    return (
      <div className={cn('flex items-center gap-3 rounded-2xl border-2 border-dashed p-3', live?.ok ? 'border-lime-deep bg-lime-soft' : 'border-coral-deep bg-coral-soft')}>
        <BadgePercent className="size-7 shrink-0" aria-hidden />
        <p role="status" className="flex-1 text-sm leading-snug font-bold"><b className="block font-black">{coupon}</b>{live?.ok ? live.coupon.label : live?.reason}</p>
        <button type="button" onClick={() => setCoupon(undefined)} aria-label={`Remove coupon ${coupon}`} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white"><X className="size-5" strokeWidth={3} /></button>
      </div>
    );
  }
  return (
    <div>
      <label htmlFor="coupon" className="mb-1.5 block text-[0.95rem] font-extrabold">Coupon code</label>
      <div className="flex gap-2">
        <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setBad(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(code); } }} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={!!bad} aria-describedby={bad ? 'coupon-e' : undefined} className="field min-w-0 flex-1 uppercase" />
        <button type="button" onClick={() => apply(code)} className="rounded-2xl bg-ink px-5 font-extrabold text-white transition hover:bg-teal active:scale-95">Apply</button>
      </div>
      {bad && <p id="coupon-e" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-coral-deep"><CircleAlert className="size-4 shrink-0" aria-hidden />{bad}</p>}
      <div className="mt-2.5 flex flex-wrap gap-2">{COUPONS.map((c) => <button key={c.code} type="button" title={c.label} onClick={() => apply(c.code)} className="min-h-9 rounded-lg border-2 border-dashed border-ink/35 px-2.5 text-xs font-black transition hover:border-ink hover:bg-sun">{c.code}</button>)}</div>
    </div>
  );
}

const Row = ({ label, value, good }: { label: string; value: string; good?: boolean }) => <div className={cn('flex justify-between gap-4 py-1.5 font-bold', good && 'text-lime-deep')}><dt>{label}</dt><dd className="tnum">{value}</dd></div>;

export function TotalsList({ t, estimate }: { t: Totals; estimate?: boolean }) {
  const saved = t.productDiscount + t.couponDiscount;
  return (
    <dl>
      <Row label="Price" value={money(t.mrpTotal)} />
      {t.productDiscount > 0 && <Row label="Discount" value={`- ${money(t.productDiscount)}`} good />}
      {t.couponDiscount > 0 && <Row label={`Coupon ${t.couponCode}`} value={`- ${money(t.couponDiscount)}`} good />}
      <Row label={estimate ? 'Delivery estimate' : 'Delivery'} value={t.shipping ? money(t.shipping) : 'Free'} good={!t.shipping} />
      {t.codFee > 0 && <Row label="Cash on delivery fee" value={money(t.codFee)} />}
      <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-sand pt-4"><dt className="text-lg font-extrabold">Total</dt><dd className="tnum text-3xl font-black"><AnimatePresence mode="popLayout" initial={false}><motion.span key={t.total} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }} className="inline-block">{money(t.total)}</motion.span></AnimatePresence></dd></div>
      {saved > 0 && <p className="mt-3 rounded-full bg-sun-soft px-4 py-2 text-center text-sm font-extrabold">You save {money(saved)} on this order</p>}
    </dl>
  );
}
