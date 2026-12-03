import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Order, OrderStatus } from '@shared/types';
import { cn, shortDate } from '@/lib/utils';

const STEPS: [OrderStatus, string][] = [['placed', 'Order placed'], ['packed', 'Packed'], ['shipped', 'On its way'], ['out_for_delivery', 'Out for delivery'], ['delivered', 'Delivered']];
const STATUS: Record<OrderStatus, [string, string]> = {
  pending_payment: ['Waiting for payment', 'bg-sun'], placed: ['Order placed', 'bg-sky'], packed: ['Packed', 'bg-sky'], shipped: ['On its way', 'bg-orange'],
  out_for_delivery: ['Out for delivery', 'bg-orange'], delivered: ['Delivered', 'bg-lime'], cancelled: ['Cancelled', 'bg-coral-soft'],
};
export const StatusTag = ({ s }: { s: OrderStatus }) => <span className={cn('inline-block rounded-full px-3.5 py-1.5 text-sm font-extrabold whitespace-nowrap', STATUS[s][1])}>{STATUS[s][0]}</span>;

/** The shop's auto drives along the road to the step the order has reached. */
export function OrderTrack({ order }: { order: Order }) {
  const at = STEPS.findIndex(([s]) => s === order.status);
  if (at < 0) return null;
  const pct = (at / (STEPS.length - 1)) * 100;
  const t = { duration: 1.1, delay: 0.3, ease: [0.22, 1, 0.36, 1] } as const;
  return (
    <div>
      <div className="relative mx-[10%] hidden h-20 sm:block" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 border-b-4 border-dashed border-ink/20" />
        <motion.div className="absolute bottom-0 left-0 h-1 w-full origin-left rounded-full bg-lime-deep" initial={{ scaleX: 0 }} animate={{ scaleX: pct / 100 }} transition={t} />
        <motion.img src="/media/scenes/auto-side.webp" alt="" className="absolute bottom-0.5 w-20 -translate-x-1/2" initial={{ left: '-12%' }} animate={{ left: `${pct}%` }} transition={t} />
      </div>
      <ol className="grid gap-1 sm:mt-4 sm:grid-cols-5">
        {STEPS.map(([s, label], i) => {
          const h = order.history.find((x) => x.status === s);
          return (
            <li key={s} aria-current={i === at ? 'step' : undefined} className="relative flex items-center gap-4 py-2 sm:flex-col sm:gap-2 sm:py-0 sm:text-center">
              {i > 0 && <span aria-hidden className={cn('absolute bottom-1/2 left-[1.1rem] h-full w-1 sm:hidden', i <= at ? 'bg-lime' : 'bg-sand')} />}
              <span className={cn('relative grid size-10 shrink-0 place-items-center rounded-full font-black', i <= at ? 'bg-lime' : 'bg-sand text-ink-2')}>{i <= at ? <Check className="size-5" strokeWidth={4} aria-hidden /> : i + 1}</span>
              <span className={cn('leading-tight font-extrabold', i > at && 'text-ink-2')}>{label}{h && <span className="block text-sm font-semibold text-ink-2">{shortDate(h.at)}</span>}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
