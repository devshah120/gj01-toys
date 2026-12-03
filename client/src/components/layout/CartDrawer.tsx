import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { computeTotals, POLICY } from '@shared/pricing';
import type { CartLine, Product } from '@shared/types';
import { useManyProducts } from '@/services/queries';
import { useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { cn, img, money, plural, TINT } from '@/lib/utils';
import { CloseButton, EmptyState, Stepper } from '@/components/ui/Bits';
import { ButtonLink } from '@/components/ui/Button';
import { Overlay } from '@/components/ui/Overlay';

/** Cart lines joined with live product data. */
export function useCart(payment?: 'upi' | 'card' | 'cod') {
  const { cart, coupon } = useShop();
  const q = useManyProducts(cart.map((l) => l.slug));
  const products = q.data ?? [];
  const lines = cart.flatMap((line) => { const product = products.find((p) => p.slug === line.slug); return product ? [{ line, product }] : []; });
  return { cart, coupon, lines, totals: computeTotals(cart, products, { couponCode: coupon, payment }), loading: q.isLoading, count: cart.reduce((n, l) => n + l.qty, 0) };
}

export function FreeShipping({ subtotal, className }: { subtotal: number; className?: string }) {
  const left = Math.max(0, POLICY.freeShippingOver - subtotal);
  const pct = Math.min(100, (subtotal / POLICY.freeShippingOver) * 100);
  return (
    <div className={className}>
      <p className="mb-5 text-sm font-bold">{left ? <>Add <b className="font-black">{money(left)}</b> for free delivery</> : 'You have unlocked free delivery'}</p>
      <div className="relative h-3 rounded-full bg-ink/10" role="progressbar" aria-label="Progress to free delivery" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <motion.div className="h-full origin-left rounded-full bg-lime" initial={false} animate={{ scaleX: pct / 100 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        <motion.img src="/media/scenes/auto-side.webp" alt="" className="absolute bottom-1.5 w-9 -translate-x-1/2" initial={false} animate={{ left: `${Math.max(5, Math.min(95, pct))}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />

      </div>
    </div>
  );
}

export function useRemoveLine() {
  const { remove, restore, cart } = useShop();
  const toast = useUi((s) => s.toast);
  return (line: CartLine, product: Product) => {
    const at = cart.findIndex((l) => l.slug === line.slug);
    remove(line.slug);
    toast({ text: `${product.name} removed`, tone: 'info', image: img.small(line.slug), action: { label: 'Undo', run: () => restore(line, at) } });
  };
}

export function LineItem({ line, product: p, onNavigate, big }: { line: CartLine; product: Product; onNavigate?: () => void; big?: boolean }) {
  const setQty = useShop((s) => s.setQty);
  const removeLine = useRemoveLine();
  const max = Math.min(p.stock, POLICY.maxQtyPerItem);
  return (
    <motion.li layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.18 } }} className={cn('flex gap-4', big ? 'rounded-card bg-white p-4 sm:gap-6 sm:p-5' : 'py-4')}>
      <Link to={`/product/${p.slug}`} onClick={onNavigate} tabIndex={-1} aria-hidden className={cn('grid shrink-0 place-items-center p-2', TINT[p.tint].soft, big ? 'size-24 sm:size-32' : 'size-22')} style={{ clipPath: 'url(#s-wavy)' }}><img src={img.small(p.slug)} alt="" className="size-full object-contain" /></Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/product/${p.slug}`} onClick={onNavigate} className={cn('leading-tight font-extrabold hover:underline', big && 'sm:text-xl')}>{p.name}</Link>
            {big && <p className="mt-1 text-sm text-ink-2">{p.brand}, {p.ageLabel}</p>}
            {line.qty > p.stock && <p className="mt-1 text-sm font-extrabold text-coral-deep">Only {p.stock} available</p>}
          </div>
          <button type="button" onClick={() => removeLine(line, p)} aria-label={`Remove ${p.name}`} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-coral-soft hover:text-coral-deep"><Trash2 className="size-5" /></button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Stepper small={!big} value={line.qty} max={max} onChange={(n) => setQty(p.slug, n)} label={`Quantity of ${p.name}`} />
          <p className="tnum text-right leading-tight font-black">{money(p.price * line.qty)}{p.mrp > p.price && <span className="block text-sm font-semibold text-ink-2 line-through">{money(p.mrp * line.qty)}</span>}</p>
        </div>
      </div>
    </motion.li>
  );
}

export function CartDrawer() {
  const { panel, open } = useUi();
  const close = () => open(null);
  const { lines, totals, count, cart } = useCart();
  return (
    <Overlay open={panel === 'cart'} onClose={close} label="Shopping cart" from="right" className="flex h-dvh w-full max-w-md flex-col bg-cream sm:my-3 sm:mr-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[2.25rem]">
      <div className="flex items-center justify-between px-6 pt-5 pb-3"><h2 className="display-md text-teal">Your cart</h2><CloseButton onClick={close} label="Close cart" /></div>
      {!cart.length ? (
        <div className="flex-1 overflow-y-auto" onClick={(e) => (e.target as HTMLElement).closest('a') && close()}><EmptyState title="Nothing in here yet" text="Barney is waiting by the door. So is everybody else." cta="Find a toy" to="/shop" image={img.cut('barney-the-teddy')} /></div>
      ) : (
        <>
          <FreeShipping subtotal={totals.subtotal} className="px-6 pt-1 pb-4" />
          <ul className="flex-1 divide-y-2 divide-sand overflow-y-auto overflow-x-hidden px-6"><AnimatePresence initial={false}>{lines.map((l) => <LineItem key={l.line.slug} {...l} onNavigate={close} />)}</AnimatePresence></ul>
          <div className="rounded-t-[2rem] bg-white px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-18px_rgb(14_58_70/0.35)] sm:rounded-b-[2.25rem]">
            <div className="flex items-baseline justify-between"><span className="font-extrabold">Subtotal, {plural(count, 'item')}</span><span className="tnum text-2xl font-black">{money(totals.subtotal)}</span></div>
            <p className="mb-4 text-sm text-ink-2">Delivery and coupons are worked out at checkout.</p>
            <div className="grid grid-cols-2 gap-3"><ButtonLink to="/cart" variant="ghost" onClick={close}>View cart</ButtonLink><ButtonLink to="/checkout" onClick={close}>Checkout</ButtonLink></div>
          </div>
        </>
      )}
    </Overlay>
  );
}
