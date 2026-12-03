import { useRef, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { img } from '@/lib/utils';
import { ButtonLink, Magnetic } from '@/components/ui/Button';
import { Doodle, DoodleField, Edge } from '@/components/ui/Organic';

/* Toys that leave the hat: resting place relative to the magician (in % of the stage), size, tilt. */
const TRICKS = [
  { slug: 'splashy-the-duck', x: -9, y: 30, w: 21, r: -14, at: 0 },
  { slug: 'twist-and-turn-cube', x: 1, y: 4, w: 18, r: 18, at: 0.08 },
  { slug: 'build-a-rocket', x: 22, y: -14, w: 17, r: -10, at: 0.15 },
  { slug: 'barney-the-teddy', x: 42, y: -17, w: 24, r: 8, at: 0.05 },
  { slug: 'jingle-ring-rattle', x: 70, y: -6, w: 13, r: 22, at: 0.2 },
  { slug: 'turbo-01-race-car', x: 73, y: 22, w: 30, r: 12, at: 0.12 },
];
const HAT = { x: 33, y: 34 };

function Trick({ t, p, still }: { t: (typeof TRICKS)[number]; p: MotionValue<number>; still: boolean }) {
  const range = [0.12 + t.at, 0.42 + t.at];
  const k = useTransform(p, range, still ? [1, 1] : [0, 1], { clamp: true });
  const left = useTransform(k, (v) => `${HAT.x + (t.x - HAT.x) * v}%`);
  const top = useTransform(k, (v) => `${HAT.y + (t.y - HAT.y) * v - Math.sin(v * Math.PI) * 14}%`);
  const scale = useTransform(k, [0, 1], [0.08, 1]);
  const rotate = useTransform(k, [0, 1], [t.r - 160, t.r]);
  const opacity = useTransform(k, [0, 0.12], [0, 1]);
  return <motion.div style={{ left, top, scale, rotate, opacity, width: `${t.w}%` }} className="absolute"><img src={img.cut(t.slug)} alt="" loading="lazy" className="bob drop-shadow-[0_14px_12px_rgb(90_10_20/0.3)]" style={{ animationDelay: `${-t.at * 20}s` }} /></motion.div>;
}

export function Promo() {
  const ref = useRef<HTMLElement>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <section ref={ref} aria-labelledby="magic" className="on-dark relative bg-coral text-coral">
      <Edge name="scallop" />
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{ maskImage: 'linear-gradient(transparent, #000 22%, #000 78%, transparent)' }}><div className="absolute top-1/2 left-[72%] size-[220vmax] -translate-x-1/2 -translate-y-1/2"><div className="spin-slow size-full rounded-full" style={{ '--t': '150s', transformBox: 'border-box', background: 'repeating-conic-gradient(rgb(255 255 255 / .1) 0 9deg, transparent 9deg 18deg)' } as CSSProperties} /></div></div>
        <DoodleField className="text-white/35" />
      </div>
      <div className="wrap relative grid items-center gap-x-8 pt-12 pb-0 text-ink lg:grid-cols-[1.05fr_1fr] lg:pt-8">
        <div className="relative z-[3] text-center lg:pb-16 lg:text-left">
          <h2 id="magic" className="display-lg toy-letters [--wall:#8c1a26]">Make every day a little more magical</h2>
          <p className="mx-auto mt-6 max-w-md text-xl font-extrabold lg:mx-0">Find the perfect toy for every little smile.</p>
          <div className="mt-8"><Magnetic><ButtonLink to="/shop" size="lg" arrow>Shop all toys</ButtonLink></Magnetic></div>
        </div>
        <div className="relative mx-auto mt-24 w-full max-w-[40rem] lg:mt-20">
          <Doodle name="spark" className="absolute top-[12%] left-[26%] size-14 text-white [stroke-width:3]" />
          <Doodle name="star" className="absolute top-[38%] left-[70%] size-12 rotate-12 text-white [stroke-width:3]" />
          <div className="relative mx-auto aspect-square w-full">
            <img src="/media/kids/magician.webp" srcSet="/media/kids/magician-sm.webp 620w, /media/kids/magician.webp 1200w" sizes="(min-width:1024px) 30vw, 60vw" loading="lazy" alt="A boy in a magician’s cape tapping his top hat with a wand while toys fly out" className="absolute bottom-[-3%] left-1/2 h-[92%] w-auto max-w-none -translate-x-[46%]" />
            {TRICKS.map((t) => <Trick key={t.slug} t={t} p={p} still={still} />)}
          </div>
        </div>
      </div>
      <Edge name="wave" side="bottom" />
    </section>
  );
}
