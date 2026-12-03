import { memo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@shared/types';
import { cn, img, TINT } from '@/lib/utils';
import { riseIn } from '@/lib/motion';
import { useBasket } from '@/lib/useBasket';
import { useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { BadgeTag, Price, Rating } from '@/components/ui/Bits';
import { Shape, ShapeLine } from '@/components/ui/Organic';
import { CATEGORIES } from '@shared/catalog';

export function WishButton({ p, className }: { p: Product; className?: string }) {
  const on = useShop((s) => s.wishlist.includes(p.slug));
  const { wish } = useBasket();
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`} onClick={() => wish(p)}
      className={cn('grid size-11 place-items-center rounded-full bg-white text-ink shadow-soft transition-transform duration-300 ease-(--ease-pop) hover:scale-110 active:scale-90', className)}>
      <motion.span key={String(on)} initial={{ scale: on ? 0.3 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>
        <Heart className={cn('size-5', on && 'text-coral')} fill={on ? 'currentColor' : 'none'} strokeWidth={2.6} />
      </motion.span>
    </button>
  );
}

export function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-sm font-extrabold opacity-80">Out of stock</span>;
  return stock < 10
    ? <span className="text-sm font-extrabold text-coral-deep">Only {stock} left</span>
    : <span className="text-sm font-bold opacity-80">In stock</span>;
}

interface Props { p: Product; /** "bright" sits on a saturated section, "calm" on cream. */ tone?: 'bright' | 'calm'; layout?: 'grid' | 'list'; eager?: boolean }

export const ProductCard = memo(({ p, tone = 'calm', layout = 'grid', eager }: Props) => {
  const pic = useRef<HTMLImageElement>(null);
  const { addToCart } = useBasket();
  const quick = useUi((s) => s.quick);
  const out = p.stock === 0;
  const list = layout === 'list';
  return (
    <motion.article variants={riseIn} className={cn('group relative', list && 'grid grid-cols-[7.5rem_1fr] gap-4 rounded-card bg-white p-3 sm:grid-cols-[13rem_1fr] sm:gap-8 sm:p-5')}>
      <div className="relative">
        <ShapeLine name="wavy" className={cn('inset-0 size-full scale-[1.035] transition-transform duration-500 ease-(--ease-pop) group-hover:rotate-[2.5deg]', tone === 'bright' ? 'text-white/80' : TINT[p.tint].text, tone === 'calm' && 'opacity-50')} />
        <Shape name="wavy" className={cn('relative aspect-square transition-colors duration-300', tone === 'bright' ? 'bg-cream' : TINT[p.tint].soft)}>
          <Link to={`/product/${p.slug}`} tabIndex={-1} aria-hidden className="block size-full p-[7%]">
            <img ref={pic} src={img.small(p.slug)} srcSet={img.set(p.slug)} sizes="(min-width:1024px) 22vw, (min-width:640px) 30vw, 46vw" width={480} height={480} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async"
              className={cn('size-full object-contain transition-transform duration-500 ease-(--ease-pop) group-hover:scale-[1.13] group-hover:-rotate-2', out && 'opacity-45 grayscale-60')} />
          </Link>
        </Shape>
        <div className="pointer-events-none absolute top-[5%] left-[4%] flex flex-col items-start gap-1.5">
          {out ? <BadgeTag>Out of stock</BadgeTag> : p.badges.slice(0, list ? 1 : 2).map((b, i) => <span key={b} style={{ rotate: i ? '3deg' : '-5deg' }}><BadgeTag>{b}</BadgeTag></span>)}
        </div>
        {!list && <WishButton p={p} className="absolute top-[4%] right-[4%]" />}
        {!list && (
          <button type="button" onClick={() => quick(p.slug)} className="absolute bottom-[7%] left-1/2 hidden min-h-11 -translate-x-1/2 translate-y-3 items-center gap-2 rounded-full bg-white px-4 text-sm font-extrabold whitespace-nowrap opacity-0 shadow-soft transition-all duration-300 ease-(--ease-glide) group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-sun lg:inline-flex">
            <Eye className="size-4" strokeWidth={3} aria-hidden /> Quick view
          </button>
        )}
      </div>
      <div className={cn(list ? 'flex flex-col justify-center py-1' : 'mt-4')}>
        {list && <p className="text-sm font-bold text-ink-2">{CATEGORIES.find((c) => c.slug === p.category)?.name}</p>}
        <h3 className={cn('leading-tight font-extrabold', list ? 'display-sm font-normal' : 'text-[1.02rem] sm:text-lg')}>
          <Link to={`/product/${p.slug}`} className="rounded-md decoration-2 underline-offset-4 hover:underline">{p.name}</Link>
        </h3>
        {list && <p className="mt-2 hidden max-w-xl text-ink-2 sm:block">{p.tagline}. {p.description.split('. ')[0]}.</p>}
        <div className="mt-1 flex flex-wrap items-center gap-x-3"><Rating value={p.rating} count={p.reviewCount} size="size-3.5" star={tone === 'bright' ? 'text-white' : undefined} /></div>
        <div className={cn('mt-1.5 flex items-end justify-between gap-2', list && 'sm:mt-4 sm:items-center')}>
          <div><Price p={p} className={tone === 'bright' ? '[&>span:last-child:not(:first-child)]:text-ink' : ''} /><div className={cn(tone === 'bright' && '[&>span]:text-ink')}><StockNote stock={p.stock} /></div></div>
          <div className="flex gap-2">
            {list && <WishButton p={p} className="hidden sm:grid" />}
            <button type="button" disabled={out} onClick={() => addToCart(p, 1, pic.current)} aria-label={out ? `${p.name} is out of stock` : `Add ${p.name} to cart`}
              className={cn('flex h-12 items-center justify-center gap-2 rounded-full bg-ink font-extrabold text-white shadow-[0_4px_0_#051c23] transition-[transform,box-shadow,background-color] hover:bg-teal active:translate-y-[3px] active:shadow-[0_1px_0_#051c23] disabled:bg-ink/25 disabled:shadow-none', list ? 'px-4 sm:px-6' : 'w-12 2xl:w-auto 2xl:px-5')}>
              <ShoppingBag className="size-5" strokeWidth={2.6} aria-hidden /><span className={list ? 'max-sm:hidden' : 'hidden 2xl:inline'}>Add</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
});
