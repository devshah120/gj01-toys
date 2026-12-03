import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, UserRound } from 'lucide-react';
import { CATEGORIES } from '@shared/catalog';
import { useCartCount, useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { cn, img, TINT } from '@/lib/utils';
import { glide, riseIn, stagger } from '@/lib/motion';
import { Logo } from '@/components/ui/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { Shape } from '@/components/ui/Organic';
import { NAV } from './nav';

export function Count({ n, className }: { n: number; className?: string }) {
  return (
    <AnimatePresence mode="popLayout">
      {n > 0 && (
        <motion.span key={n} initial={{ scale: 0, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }}
          className={cn('tnum absolute -top-1 -right-1 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-sun px-1 text-xs font-black text-ink ring-2 ring-white', className)}>{n > 99 ? '99+' : n}</motion.span>
      )}
    </AnimatePresence>
  );
}

const icon = 'relative grid size-11 place-items-center rounded-full transition duration-300 ease-(--ease-pop) hover:-translate-y-0.5 hover:scale-105 active:scale-95';

export function Header() {
  const { open } = useUi();
  const cart = useCartCount();
  const wishes = useShop((s) => s.wishlist.length);
  const { pathname, search } = useLocation();
  const { scrollY, scrollYProgress } = useScroll();
  const [solid, setSolid] = useState(false);
  const [mega, setMega] = useState(false);
  const timer = useRef(0);
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 40));
  useEffect(() => setMega(false), [pathname, search]);

  /* Reading progress: our auto drives along the top of the menu. */
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const left = useTransform(p, (v) => `${4 + v * 92}%`);
  const roll = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const hover = (v: boolean) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setMega(v), v ? 60 : 180); };
  const active = (to: string) => (to.includes('?') ? pathname + search === to : pathname === to && !search);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-[max(0.6rem,env(safe-area-inset-top))] sm:pt-7" onKeyDown={(e) => e.key === 'Escape' && setMega(false)}>
      <div className="mx-auto max-w-[88rem] px-3 sm:px-5">
        <div className="pointer-events-auto relative" onMouseLeave={() => hover(false)}>
          <motion.img src="/media/scenes/auto-side.webp" alt="" aria-hidden width={40} height={36} style={{ left, opacity: roll }} animate={{ y: solid ? 0 : 14 }}
            className={cn('absolute bottom-[calc(100%-3px)] z-0 hidden w-10 -translate-x-1/2 transition-opacity sm:block', !solid && 'invisible')} />
          <div className={cn('relative z-10 flex h-16 items-center justify-between gap-3 rounded-full pr-2.5 pl-4 transition-[background-color,box-shadow] duration-300 sm:h-[4.5rem] sm:pr-3.5 sm:pl-6', solid || mega ? 'bg-white shadow-lift' : 'bg-white/0')}>
            <Logo className="text-[1.3rem] sm:text-[1.6rem]" />
            <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
              {NAV.map((n) => 'mega' in n ? (
                <button key={n.label} type="button" aria-expanded={mega} aria-controls="mega" onClick={() => setMega((v) => !v)} onMouseEnter={() => hover(true)} className={cn('flex min-h-11 items-center gap-1 rounded-full px-3.5 font-extrabold transition-colors hover:bg-ink/8', mega && 'bg-ink/8')}>
                  {n.label}<ChevronDown className={cn('size-4 transition-transform duration-300', mega && 'rotate-180')} strokeWidth={3} aria-hidden />
                </button>
              ) : (
                <Link key={n.label} to={n.to} onMouseEnter={() => hover(false)} aria-current={active(n.to) ? 'page' : undefined} className="relative flex min-h-11 items-center rounded-full px-3.5 font-extrabold transition-colors hover:bg-ink/8">
                  {n.label}
                  {active(n.to) && <motion.svg layoutId="nav-mark" viewBox="0 0 40 8" className="absolute bottom-1 left-1/2 w-8 -translate-x-1/2 text-coral" aria-hidden><path d="M2 4c4-4 8-4 12 0s8 4 12 0 8-4 12 0" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></motion.svg>}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={() => open('search')} aria-label="Search toys" className={cn(icon, 'bg-teal text-white')}><Search className="size-5" strokeWidth={2.8} /></button>
              <Link to="/wishlist" aria-label={`Wishlist, ${wishes} saved`} className={cn(icon, 'hidden bg-coral-deep text-white sm:grid')}><Heart className="size-5" strokeWidth={2.8} /><Count n={wishes} /></Link>
              <Link to="/account" aria-label="Your account" className={cn(icon, 'hidden bg-sky text-ink ring-2 ring-white sm:grid')}><UserRound className="size-5" strokeWidth={2.8} /></Link>
              <button type="button" onClick={() => open('cart')} data-cart-target aria-label={`Cart, ${cart} items`} className={cn(icon, 'bg-ink text-white')}><ShoppingBag className="size-5" strokeWidth={2.8} /><Count n={cart} /></button>
              <button type="button" onClick={() => open('menu')} aria-label="Open menu" className={cn(icon, 'bg-white text-ink shadow-soft xl:hidden')}><Menu className="size-5" strokeWidth={3} /></button>
            </div>
          </div>
          <AnimatePresence>
            {mega && (
              <motion.div id="mega" onMouseEnter={() => hover(true)} initial={{ opacity: 0, y: -18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }} transition={glide}
                className="absolute inset-x-0 top-full hidden origin-top pt-3 xl:block">
                <div className="grid grid-cols-[1fr_19rem] gap-5 rounded-[2.5rem] bg-white p-5 shadow-lift">
                  <motion.ul variants={stagger(0.03)} initial="hidden" animate="show" className="grid grid-cols-4 gap-3">
                    {CATEGORIES.map((c) => (
                      <motion.li key={c.slug} variants={riseIn}>
                        <Link to={`/shop?category=${c.slug}`} className="group flex h-full flex-col items-center rounded-[1.75rem] px-3 pt-3 pb-4 text-center transition-colors hover:bg-cream">
                          <span className="relative grid h-28 w-32 place-items-center"><Shape name="pebble" className={cn('absolute inset-1 transition-transform duration-500 ease-(--ease-pop) group-hover:scale-110 group-hover:rotate-12', TINT[c.tint].soft)} /><img src={img.cut(c.hero)} alt="" loading="lazy" className="relative h-24 w-28 object-contain transition-transform duration-500 ease-(--ease-pop) group-hover:scale-110" /></span>
                          <span className="mt-2 leading-tight font-extrabold">{c.name}</span><span className="mt-0.5 text-sm leading-snug text-ink-2">{c.blurb}</span>
                        </Link>
                      </motion.li>
                    ))}
                  </motion.ul>
                  <div className="relative overflow-hidden rounded-[2rem] bg-lime p-6">
                    <p className="display-md">Not sure where to start?</p><p className="mt-2 mb-5 font-semibold">See the toys families pick first.</p>
                    <ButtonLink to="/shop?badge=Bestseller" variant="ink" size="sm" arrow>Best sellers</ButtonLink>
                    <img src={img.cut('dino-dash-plush')} alt="" loading="lazy" className="absolute -right-4 -bottom-6 h-44 rotate-6" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
