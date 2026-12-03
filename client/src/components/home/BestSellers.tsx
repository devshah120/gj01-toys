import { useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ProductQuery } from '@shared/types';
import { useProduct, useProducts } from '@/services/queries';
import { useBasket } from '@/lib/useBasket';
import { inView, stagger } from '@/lib/motion';
import { ProductCard } from '@/components/product/ProductCard';
import { Spin360 } from '@/components/product/Spin360';
import { CardSkeleton, LoadError, Price } from '@/components/ui/Bits';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Cloud, DoodleField, Edge, Shape, ShapeLine } from '@/components/ui/Organic';

const TABS: { label: string; q: ProductQuery }[] = [
  { label: 'Best sellers', q: { badge: 'Bestseller' } },
  { label: 'New arrivals', q: { badge: 'New', sort: 'newest' } },
  { label: 'On sale', q: { badge: 'Sale', sort: 'discount' } },
];

/** The big card: the shop's own auto, which visitors can turn around by hand. */
function ToyOfTheWeek() {
  const { data: p } = useProduct('ahmedabad-auto');
  const { addToCart } = useBasket();
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -2 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={inView} transition={{ type: 'spring', stiffness: 160, damping: 18 }} className="relative col-span-2 row-span-2 self-start">
      <ShapeLine name="wavyTall" className="inset-0 size-full scale-[1.025] text-white/85" />
      <Shape name="wavyTall" className="relative flex flex-col bg-teal px-[8%] pt-[8%] pb-[7%] text-white">
        <h3 className="display-md">Meet the auto that started it</h3>
        <p className="mt-2 max-w-md font-semibold text-white/90">GJ 01 on the plate, horn at the ready. Take it for a spin.</p>
        <div className="relative mx-auto my-1 aspect-[5/4] w-full max-w-[30rem]">
          <div className="absolute inset-[8%_4%_6%] rounded-full bg-[#1b7c94]" />
          <div className="absolute inset-x-[2%] bottom-[12%] h-[17%] rounded-[50%] border-[3px] border-dashed border-white/45" />
          <Spin360 slug="ahmedabad-auto" name="Ahmedabad Auto" className="on-dark absolute! inset-0" />
        </div>
        {p && (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="display-sm">{p.name}</p><Price p={p} size="lg" className="mt-1 [&>span:last-child]:text-sun" /></div>
            <div className="flex gap-2.5"><Button onClick={(e) => addToCart(p, 1, e.currentTarget)}>Add to cart</Button><ButtonLink to={`/product/${p.slug}`} variant="outline" className="max-sm:hidden">Details</ButtonLink></div>
          </div>
        )}
      </Shape>
    </motion.div>
  );
}

export function BestSellers() {
  const [tab, setTab] = useState(0);
  const { data, isLoading, error, refetch } = useProducts({ ...TABS[tab].q, limit: 9 });
  const items = (data?.items ?? []).filter((p) => p.slug !== 'ahmedabad-auto').slice(0, 8);
  return (
    <section aria-labelledby="best" className="relative bg-orange text-orange">
      <Edge name="cloud" />
      <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/45" /><Cloud className="drift top-24 -left-14 w-44" /><Cloud className="drift -right-16 bottom-24 w-60" style={{ '--t': '24s' } as CSSProperties} /></div>
      <div className="wrap relative pt-[clamp(3rem,5vw,5rem)] pb-[clamp(6rem,11vw,10rem)] text-ink">
        <div className="flex flex-col items-center gap-8 text-center">
          <h2 id="best" className="display-lg toy-letters max-w-4xl [--wall:#8a3f00]">Little toys, big adventures</h2>
          <div role="tablist" aria-label="Choose a collection" className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#8a3f00]/18 p-1.5">
            {TABS.map((t, i) => (
              <button key={t.label} id={`tab-${i}`} type="button" role="tab" aria-selected={tab === i} aria-controls="best-panel" tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}
                onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + TABS.length) % TABS.length; setTab(n); document.getElementById(`tab-${n}`)?.focus(); } }}
                className="relative min-h-12 rounded-full px-3 text-[0.95rem] font-extrabold whitespace-nowrap sm:px-7 sm:text-base">
                {tab === i && <motion.span layoutId="best-tab" className="absolute inset-0 rounded-full bg-white shadow-[0_4px_0_rgb(138_63_0/0.35)]" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="best-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 md:grid-cols-3 lg:grid-cols-4">
          <ToyOfTheWeek />
          {error ? <div className="col-span-2"><LoadError error={error} retry={refetch} /></div>
            : isLoading ? Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)
              : (
                <AnimatePresence mode="popLayout" initial={false}>
                  {items.map((p, i) => (
                    <motion.div key={`${tab}-${p.slug}`} variants={stagger(0, i * 0.04)} initial="hidden" whileInView="show" exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }} viewport={inView}>
                      <ProductCard p={p} tone="bright" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
        </div>
        <div className="mt-14 text-center"><ButtonLink to="/shop" variant="ink" size="lg" arrow>See every toy</ButtonLink></div>
      </div>
      <Edge name="puffy" side="bottom" />
    </section>
  );
}
