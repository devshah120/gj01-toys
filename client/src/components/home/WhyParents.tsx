import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { ShapeName } from '@/lib/shapes';
import { cn } from '@/lib/utils';
import { inView, popIn, stagger } from '@/lib/motion';
import { Shape, ShapeLine } from '@/components/ui/Organic';

/* Small flat illustrations drawn for this section. Each has one moving part. */
const draw = { hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.7, delay: 0.5, ease: 'easeOut' } } } as const;
const ink = '#0e3a46';
const Shield = (
  <><path d="M60 10l40 14v28c0 28-17 46-40 56-23-10-40-28-40-56V24z" fill="#fff" stroke={ink} strokeWidth="5" strokeLinejoin="round" /><path d="M60 10l40 14v28c0 28-17 46-40 56z" fill="#e9f5c8" /><path d="M60 10l40 14v28c0 28-17 46-40 56-23-10-40-28-40-56V24z" fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" /><motion.path variants={draw} d="M41 58l14 15 26-30" fill="none" stroke="#f05b63" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /></>
);
const Blocks = (
  <><rect x="14" y="66" width="42" height="42" rx="7" fill="#ffcc33" stroke={ink} strokeWidth="5" /><rect x="62" y="66" width="42" height="42" rx="7" fill="#f05b63" stroke={ink} strokeWidth="5" /><g className="wobble-on-hover" style={{ transformOrigin: '59px 62px' }}><rect x="38" y="18" width="42" height="42" rx="7" fill="#fff" stroke={ink} strokeWidth="5" /><text x="59" y="50" textAnchor="middle" fontFamily="var(--font-display)" fontSize="30" fill={ink}>3</text></g><text x="35" y="98" textAnchor="middle" fontFamily="var(--font-display)" fontSize="30" fill={ink}>1</text><text x="83" y="98" textAnchor="middle" fontFamily="var(--font-display)" fontSize="30" fill="#fff">2</text></>
);
const Rainbow = (
  <>{['#f05b63', '#ffcc33', '#9bcb27', '#6fcbe0'].map((c, i) => <motion.path key={c} variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.8, delay: 0.3 + i * 0.12 } } }} d={`M${16 + i * 11} 92a${44 - i * 11} ${52 - i * 11} 0 0 1 ${88 - i * 22} 0`} fill="none" stroke={c} strokeWidth="11" />)}<g fill="#fff" stroke={ink} strokeWidth="5"><path d="M6 100c0-9 7-14 14-14 3-8 18-8 21 1 8 0 11 6 11 13z" strokeLinejoin="round" /><path d="M68 100c0-9 7-14 14-14 3-8 18-8 21 1 8 0 11 6 11 13z" strokeLinejoin="round" /></g></>
);
const Smile = (
  <><g className="spin-slow" style={{ '--t': '24s' } as CSSProperties}>{Array.from({ length: 10 }, (_, i) => <path key={i} d="M60 4v13" stroke="#fff" strokeWidth="9" strokeLinecap="round" transform={`rotate(${i * 36} 60 60)`} />)}</g><circle cx="60" cy="60" r="34" fill="#ffcc33" stroke={ink} strokeWidth="5" /><circle cx="48" cy="53" r="4.5" fill={ink} /><circle cx="72" cy="53" r="4.5" fill={ink} /><motion.path variants={draw} d="M43 66c6 14 28 14 34 0" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" /></>
);

const ITEMS: { title: string; text: string; art: ReactNode; shape: ShapeName; bg: string; line: string; drop: string }[] = [
  { title: 'Safe & quality tested', text: 'Smooth edges and sturdy joints, made for small hands.', art: Shield, shape: 'scallop', bg: 'bg-lime', line: 'text-lime-deep', drop: '' },
  { title: 'Learning through play', text: 'Counting and sharing, disguised as a good afternoon.', art: Blocks, shape: 'cookie', bg: 'bg-sky', line: 'text-teal', drop: 'lg:mt-24' },
  { title: 'Creativity & imagination', text: 'A castle at ten o’clock and a spaceship by lunch.', art: Rainbow, shape: 'sun', bg: 'bg-sun', line: 'text-orange', drop: 'lg:mt-4' },
  { title: 'Happiness guaranteed', text: 'Something not right? Tell us and we will fix it.', art: Smile, shape: 'flower', bg: 'bg-coral', line: 'text-coral', drop: 'lg:mt-20' },
];

export function WhyParents() {
  return (
    <section aria-labelledby="why" className="relative overflow-x-clip pt-[clamp(8rem,14vw,14rem)] pb-[clamp(8rem,14vw,14rem)]">
      <div className="wrap relative">
        <h2 id="why" className="display-lg mx-auto max-w-[16ch] text-center text-teal">Why parents choose GJ01 TOYS</h2>
        <div className="relative mt-14">
          <svg viewBox="0 0 1200 240" aria-hidden className="absolute top-[18%] left-0 hidden w-full text-teal/35 lg:block" preserveAspectRatio="none"><path d="M0 60C160 0 240 60 330 130S560 190 640 90 840 40 930 120s190 60 270 0" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="4 18" strokeLinecap="round" style={{ animation: 'dash 5s linear infinite' }} /></svg>
          <motion.ul variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={inView} className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {ITEMS.map((t) => (
              <motion.li key={t.title} variants={popIn} className={cn('group relative mx-auto grid aspect-square w-full max-w-[22rem] place-items-center', t.drop)}>
                <ShapeLine name={t.shape} width={2.5} className={cn('inset-0 size-full scale-[1.06] transition-transform duration-1000 ease-(--ease-glide) group-hover:rotate-[30deg]', t.line)} />
                <Shape name={t.shape} className={cn('absolute inset-0 transition-transform duration-1000 ease-(--ease-glide) group-hover:-rotate-[20deg]', t.bg)} />
                <div className="relative flex w-[70%] flex-col items-center text-center">
                  <svg viewBox="0 0 120 120" className="size-20 overflow-visible 2xl:size-24" aria-hidden>{t.art}</svg>
                  <h3 className="display-sm mt-3">{t.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-snug font-bold">{t.text}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
