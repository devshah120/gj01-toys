import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, House, LayoutGrid, ShoppingBag, UserRound } from 'lucide-react';
import { CATEGORIES } from '@shared/catalog';
import { useCartCount, useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { cn, img, TINT } from '@/lib/utils';
import { riseIn, stagger } from '@/lib/motion';
import { CloseButton } from '@/components/ui/Bits';
import { Logo } from '@/components/ui/Logo';
import { Cloud } from '@/components/ui/Organic';
import { Overlay } from '@/components/ui/Overlay';
import { Count } from './Header';
import { NAV } from './nav';

export function MobileMenu() {
  const { panel, open } = useUi();
  const close = () => open(null);
  return (
    <Overlay open={panel === 'menu'} onClose={close} label="Menu" from="right" className="relative flex h-dvh w-full max-w-md flex-col overflow-y-auto overflow-x-hidden bg-lime px-5 pt-4 pb-8">
      <Cloud className="-right-10 top-40 w-40" /><Cloud className="-left-14 bottom-64 w-40" />
      <div className="flex items-center justify-between"><Logo className="text-2xl" onClick={close} /><CloseButton onClick={close} label="Close menu" /></div>
      <motion.ul variants={stagger(0.05, 0.1)} initial="hidden" animate="show" className="relative mt-6">
        {NAV.filter((n) => !('mega' in n)).map((n) => (
          <motion.li key={n.label} variants={riseIn}><Link to={n.to} onClick={close} className="flex min-h-14 items-center font-display text-[2.1rem] leading-none text-ink">{n.label}</Link></motion.li>
        ))}
      </motion.ul>
      <p className="relative mt-6 mb-3 font-extrabold">Shop by category</p>
      <motion.ul variants={stagger(0.04, 0.3)} initial="hidden" animate="show" className="relative grid grid-cols-2 gap-3">
        {CATEGORIES.map((c) => (
          <motion.li key={c.slug} variants={riseIn}><Link to={`/shop?category=${c.slug}`} onClick={close} className={cn('flex min-h-20 items-center gap-2 rounded-3xl p-2 text-sm leading-tight font-extrabold', TINT[c.tint].soft)}><img src={img.cut(c.hero)} alt="" className="size-14 object-contain" />{c.short}</Link></motion.li>
        ))}
      </motion.ul>
    </Overlay>
  );
}

/** Phones and tablets: five places, always within thumb reach. */
export function BottomNav() {
  const { open } = useUi();
  const { pathname } = useLocation();
  const n = useCartCount();
  const wishes = useShop((s) => s.wishlist.length);
  if (/^\/(checkout|product)/.test(pathname) || (pathname === '/cart' && n > 0)) return null;
  const item = 'relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-extrabold transition active:scale-95';
  const L = ({ to, label, I, count = 0 }: { to: string; label: string; I: typeof House; count?: number }) => {
    const on = pathname === to;
    return <Link to={to} aria-current={on ? 'page' : undefined} className={cn(item, on ? 'text-teal' : 'text-ink-2')}><span className={cn('relative rounded-full px-3.5 py-1 transition-colors', on && 'bg-teal-soft')}><I className="size-5.5" strokeWidth={2.6} aria-hidden /><Count n={count} /></span>{label}</Link>;
  };
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 rounded-t-[1.75rem] bg-white px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgb(14_58_70/0.35)] lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        <L to="/" label="Home" I={House} /><L to="/shop" label="Shop" I={LayoutGrid} />
        <button type="button" onClick={() => open('cart')} className={cn(item, '-mt-7 text-ink')} aria-label={`Cart, ${n} items`}><span className="relative grid size-14 place-items-center rounded-full bg-ink text-white shadow-[0_5px_0_#051c23]"><ShoppingBag className="size-6" strokeWidth={2.6} aria-hidden /><Count n={n} /></span>Cart</button>
        <L to="/wishlist" label="Wishlist" I={Heart} count={wishes} /><L to="/account" label="Account" I={UserRound} />
      </div>
    </nav>
  );
}
