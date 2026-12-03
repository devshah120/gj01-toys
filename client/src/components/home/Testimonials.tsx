import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DEMO_REVIEWS, PRODUCTS } from '@shared/catalog';
import { cn, img, TINT } from '@/lib/utils';
import { spring } from '@/lib/motion';
import { Rating } from '@/components/ui/Bits';
import { Shape, ShapeLine } from '@/components/ui/Organic';

const slide: Variants = {
  enter: (d: number) => ({ x: d * 120, opacity: 0, rotate: d * 3 }),
  center: { x: 0, opacity: 1, rotate: 0, transition: spring },
  exit: (d: number) => ({ x: d * -120, opacity: 0, rotate: d * -3, transition: { duration: 0.18 } }),
};

/** The toy that was bought does the introducing, so no stock faces are passed off as customers. */
export function Testimonials() {
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const n = DEMO_REVIEWS.length;
  const go = (d: number) => set(([v]) => [(v + d + n) % n, d]);
  const r = DEMO_REVIEWS[i];
  const p = PRODUCTS.find((x) => x.slug === r.product)!;
  const nav = 'grid size-14 place-items-center rounded-full bg-ink text-white shadow-[0_5px_0_#051c23] transition hover:bg-teal active:translate-y-1 active:shadow-[0_1px_0_#051c23]';
  return (
    <section aria-labelledby="said" aria-roledescription="carousel" className="relative overflow-x-clip pt-[clamp(8rem,14vw,13rem)] pb-[clamp(4rem,8vw,7rem)]"
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><h2 id="said" className="display-lg max-w-[12ch] text-teal">Reports from the playroom floor</h2>
            <p className="mt-5 inline-block rounded-full bg-sun-soft px-4 py-1.5 text-sm font-extrabold">Demo content. Real customer reviews will replace these.</p></div>
          <div className="flex gap-3"><button type="button" className={nav} onClick={() => go(-1)} aria-label="Previous review"><ArrowLeft strokeWidth={3} /></button><button type="button" className={nav} onClick={() => go(1)} aria-label="Next review"><ArrowRight strokeWidth={3} /></button></div>
        </div>
        <div className="relative mt-12" aria-live="polite">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.figure key={r.id} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} onDragEnd={(_, d) => { if (Math.abs(d.offset.x) > 70) go(d.offset.x > 0 ? -1 : 1); }}
              className="grid cursor-grab touch-pan-y items-center gap-6 active:cursor-grabbing md:grid-cols-[17rem_1fr] lg:grid-cols-[24rem_1fr] md:gap-12">
              <div className="relative mx-auto aspect-square w-[min(70%,24rem)] md:w-full">
                <ShapeLine name="splat" width={3} dashed className={cn('spin-slow inset-0 size-full scale-105', TINT[p.tint].text)} />
                <Shape name="splat" className={cn('absolute inset-0', TINT[p.tint].solid)} />
                <img src={img.main(p.slug)} alt={p.name} loading="lazy" draggable={false} className="absolute inset-[6%] size-[88%] object-contain" />
              </div>
              <div className="relative rounded-[2.75rem] bg-white p-7 sm:p-12">
                <svg viewBox="0 0 60 60" aria-hidden className="absolute -top-7 left-1/2 size-12 -translate-x-1/2 rotate-90 text-white md:top-1/2 md:-left-9 md:size-14 md:translate-x-0 md:-translate-y-1/2 md:rotate-0"><path d="M60 4C44 22 24 30 2 28c20 8 40 14 58 28z" fill="currentColor" /></svg>
                <Rating value={r.rating} size="size-6" className="text-lg" />
                <blockquote><p className="display-md mt-4">{r.title}</p><p className="mt-4 max-w-2xl text-lg sm:text-xl">{r.body}</p></blockquote>
                <figcaption className="mt-7 flex items-center gap-4">
                  <span aria-hidden className={cn('grid size-14 place-items-center rounded-full font-display text-xl', TINT[p.tint].soft)}>{r.name.slice(-1)}</span>
                  <span><span className="block font-extrabold">{r.name} <span className="font-semibold text-ink-2">(demo)</span></span><Link to={`/product/${p.slug}`} className="font-bold text-teal underline decoration-2 underline-offset-4">Bought the {p.name}</Link></span>
                </figcaption>
              </div>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-8 flex justify-center gap-1">
          {DEMO_REVIEWS.map((x, k) => <button key={x.id} type="button" aria-label={`Review ${k + 1} of ${n}`} aria-current={k === i} onClick={() => set([k, k > i ? 1 : -1])} className="grid size-11 place-items-center"><span className={cn('h-3 rounded-full transition-all duration-300', k === i ? 'w-8 bg-coral' : 'w-3 bg-ink/20')} /></button>)}
        </div>
      </div>
    </section>
  );
}
