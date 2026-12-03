import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '@shared/catalog';
import type { ShapeName } from '@/lib/shapes';
import { cn, img, TINT } from '@/lib/utils';
import { inView, popIn, stagger } from '@/lib/motion';
import { Doodle, Shape, ShapeLine } from '@/components/ui/Organic';

/* Every category owns an outline, a size and a resting angle. The grid staggers them like a shelf that a child arranged. */
const LOOK: { shape: ShapeName; tilt: number; drop: string; toy: string }[] = [
  { shape: 'sun', tilt: -4, drop: 'md:mt-10', toy: 'w-[74%]' },
  { shape: 'squircle', tilt: 3, drop: '', toy: 'w-[86%]' },
  { shape: 'flower', tilt: -2, drop: 'md:mt-14', toy: 'w-[70%]' },
  { shape: 'splat', tilt: 5, drop: 'md:mt-3', toy: 'w-[84%]' },
  { shape: 'pebble', tilt: -5, drop: '', toy: 'w-[80%]' },
  { shape: 'clover', tilt: 2, drop: 'md:mt-12', toy: 'w-[74%]' },
  { shape: 'cookie', tilt: -3, drop: 'md:-mt-3', toy: 'w-[68%]' },
  { shape: 'bean', tilt: 4, drop: 'md:mt-10', toy: 'w-[84%]' },
];

export function Categories() {
  return (
    <section aria-labelledby="cats" className="relative overflow-x-clip pt-[clamp(4.5rem,9vw,9rem)] pb-[clamp(6rem,12vw,12rem)]">
      <Doodle name="duck" className="absolute top-24 left-[4%] hidden size-28 -rotate-6 text-teal/45 xl:block" />
      <Doodle name="ball" className="spin-slow absolute top-40 right-[5%] hidden size-24 text-teal/45 xl:block" />
      <div className="wrap">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="cats" className="display-lg text-teal">Pick a corner of the toy box</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">Eight places to start. Follow the one that makes them point and shout.</p>
        </div>
        <motion.ul variants={stagger(0.07)} initial="hidden" whileInView="show" viewport={inView} className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-8 md:grid-cols-4 lg:mt-14 lg:gap-x-10">
          {CATEGORIES.map((c, i) => {
            const l = LOOK[i];
            return (
              <motion.li key={c.slug} variants={popIn} className={l.drop}>
                <Link to={`/shop?category=${c.slug}`} className="group block text-center">
                  <span className="relative mx-auto grid aspect-square w-full max-w-72 place-items-center">
                    <ShapeLine name={l.shape} width={2.5} dashed className={cn('inset-0 size-full scale-[1.06] transition-transform duration-700 ease-(--ease-glide) group-hover:-rotate-[24deg]', TINT[c.tint].text)} />
                    <Shape name={l.shape} style={{ '--r': `${l.tilt}deg` } as CSSProperties} className={cn('absolute inset-0 rotate-(--r) transition-[rotate] duration-700 ease-(--ease-glide) group-hover:rotate-[20deg]', TINT[c.tint].solid)} />
                    <span className="ground absolute bottom-[15%] h-[9%] w-[55%] transition-all duration-500 group-hover:scale-75 group-hover:opacity-60" />
                    <img src={img.cut(c.hero)} alt="" loading="lazy" className={cn('relative max-h-[88%] -translate-y-[5%] object-contain drop-shadow-[0_14px_14px_rgb(14_58_70/0.28)] transition-transform duration-500 ease-(--ease-pop) group-hover:-translate-y-[16%] group-hover:scale-110 group-hover:-rotate-6', l.toy)} />
                  </span>
                  <span className="display-sm mt-5 block">{c.name}</span>
                  <span className="mt-1.5 inline-flex items-center gap-1 font-bold text-ink-2 decoration-2 underline-offset-4 group-hover:text-ink group-hover:underline">{c.blurb}<ArrowUpRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={3} aria-hidden /></span>
                </Link>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
