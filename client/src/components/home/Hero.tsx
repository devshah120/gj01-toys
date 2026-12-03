import { useRef, type CSSProperties, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { bouncy } from '@/lib/motion';
import { cn, img } from '@/lib/utils';
import { ButtonLink, Magnetic } from '@/components/ui/Button';
import { Cloud, DoodleField, Edge } from '@/components/ui/Organic';

const LINES = ['Big imagination.', 'Little adventures.'];

/** Headline arrives letter by letter, like blocks being dropped into place. */
function Headline() {
  let n = 0;
  return (
    <h1 className="display-xl toy-letters relative text-center" aria-label={LINES.join(' ')}>
      {LINES.map((line, li) => (
        <span key={line} aria-hidden className={cn('block whitespace-nowrap', li === 1 && 'mt-[0.04em]')}>
          {line.split(' ').map((word, wi) => (
            <span key={wi} className="inline-block">
              {word.split('').map((c, i) => {
                const k = n++;
                return (
                  <motion.span key={i} className="inline-block" initial={{ y: '-110%', opacity: 0, rotate: k % 2 ? 22 : -22 }} animate={{ y: 0, opacity: 1, rotate: [0, -1.5, 1.5, 0][k % 4] }}
                    transition={{ ...bouncy, stiffness: 300, delay: 0.08 + k * 0.024 }} whileHover={{ y: '-9%', rotate: k % 2 ? 7 : -7, transition: bouncy }}>{c}</motion.span>
                );
              })}
              {wi < line.split(' ').length - 1 && <span>&nbsp;</span>}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

interface LayerProps { mx: MotionValue<number>; my: MotionValue<number>; sy: MotionValue<number>; depth: number; lift?: number; className?: string; delay?: number; children: ReactNode }
/** Pointer parallax on the outside, entrance in the middle, idle float on the inside. */
function Layer({ mx, my, sy, depth, lift = 0, className, delay = 0, children }: LayerProps) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(() => my.get() * depth * 0.6 + sy.get() * lift);
  return (
    <motion.div style={{ x, y }} className={cn('absolute', className)}>
      <motion.div initial={{ opacity: 0, y: 90, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 16, delay }}>{children}</motion.div>
    </motion.div>
  );
}
const vars = (v: Record<string, string>) => v as CSSProperties;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: sy } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const textY = useTransform(sy, [0, 1], [0, still ? 0 : 130]);
  const k = still ? 0 : 1;
  const L = { mx, my, sy };
  return (
    <section ref={ref} className="relative overflow-x-clip bg-lime text-lime" onPointerMove={(e) => { if (still || e.pointerType !== 'mouse') return; mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); }}>
      <div className="absolute inset-0 overflow-hidden">
        <div aria-hidden className="absolute top-[4%] left-1/2 size-[min(120vw,74rem)] -translate-x-1/2 rounded-full bg-[#a8d534]" />
        <div aria-hidden className="absolute top-[14%] left-1/2 size-[min(88vw,54rem)] -translate-x-1/2 rounded-full bg-[#b5de48]" />
        <DoodleField className="text-white/60" />
        <Cloud className="max-sm:hidden drift top-[17%] -left-[4vw] w-[clamp(7rem,16vw,15rem)]" />
        <Cloud className="drift top-[38%] -right-[5vw] w-[clamp(8rem,19vw,18rem)]" style={vars({ '--t': '22s', '--d': '-6s' })} />
        <Cloud className="drift top-[8%] right-[21%] hidden w-28 opacity-90 md:block" line={false} style={vars({ '--t': '28s', '--d': '-9s' })} />
      </div>

      <div className="relative z-[3] flex flex-col items-center pt-[clamp(6.5rem,15vh,9.5rem)] md:h-[max(42rem,min(100svh,70rem,94vw))]">
        <motion.div style={{ y: textY }} className="relative z-[4] flex flex-col items-center px-4 text-ink">
          <Headline />
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.5 }} className="mt-[clamp(1.1rem,2.6vh,2rem)] max-w-[34rem] text-center text-[1.08rem] leading-snug font-bold sm:text-xl">
            Discover toys that inspire creativity, spark imagination, and turn every little moment into a big adventure.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.88, ...bouncy }} className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Magnetic><ButtonLink to="/shop" size="lg" arrow>Explore toys</ButtonLink></Magnetic>
            <Magnetic><ButtonLink to="/shop?badge=Bestseller" size="lg" variant="white">Discover best sellers</ButtonLink></Magnetic>
          </motion.div>
        </motion.div>

        {/* Sky */}
        <Layer {...L} depth={-38 * k} lift={-190 * k} delay={0.5} className="top-[22%] left-[4.5%] hidden w-[clamp(5rem,9vw,9.5rem)] lg:block">
          <img src={img.cut('hot-air-balloon')} alt="" className="bob" style={vars({ '--t': '8s', '--rise': '-22px' })} />
        </Layer>
        <Layer {...L} depth={52 * k} lift={-260 * k} delay={0.65} className="top-[25%] right-[3%] z-[5] hidden w-[clamp(6rem,11vw,12rem)] lg:block">
          <img src={img.cut('sky-loop-biplane')} alt="" className="bob" style={vars({ '--t': '5.5s', '--tilt': '-7deg', '--sway': '7deg' })} />
        </Layer>

        {/* Ground: the toy box on the left, the children it belongs to on the right */}
        <div className="pointer-events-none relative h-[86vw] w-full sm:h-[58vw] md:absolute md:inset-x-0 md:bottom-0 md:h-full">
          <Layer {...L} depth={-16 * k} lift={-30 * k} delay={0.22} className="bottom-[-4%] left-[-12%] z-[3] w-[92%] sm:left-[-2%] sm:w-[58%] md:bottom-[-5.5%] md:left-[1%] md:w-[min(43vw,74svh)]">
            <img src="/media/scenes/hero-toys.webp" srcSet="/media/scenes/hero-toys-sm.webp 820w, /media/scenes/hero-toys.webp 1600w" sizes="(min-width:768px) 43vw, 92vw" width={1600} height={1175} fetchPriority="high" alt="A crowd of toys: a tall giraffe, a dinosaur, a teddy bear, a ring stacker and a green and yellow GJ01 auto-rickshaw" />
          </Layer>
          <Layer {...L} depth={26 * k} lift={-70 * k} delay={0.34} className="right-[-7%] bottom-[6%] z-[1] w-[49%] sm:right-[2%] sm:w-[36%] md:right-[2.5%] md:bottom-[-1%] md:w-[min(25vw,42svh)]">
            <img src="/media/kids/superhero.webp" srcSet="/media/kids/superhero-sm.webp 620w, /media/kids/superhero.webp 1200w" sizes="(min-width:768px) 27vw, 47vw" width={790} height={1200} alt="A boy in a red cape and mask, ready to save the day" />
          </Layer>
          <Layer {...L} depth={14 * k} lift={-20 * k} delay={0.46} className="right-[1%] bottom-[-9%] z-[4] hidden w-[30%] sm:block md:right-[23%] md:bottom-[-6.5%] md:w-[min(17vw,29svh)]">
            <img src="/media/kids/builder.webp" srcSet="/media/kids/builder-sm.webp 620w, /media/kids/builder.webp 1200w" sizes="(min-width:768px) 21vw, 30vw" width={1000} height={1200} alt="A toddler in dungarees stacking wooden blocks" />
          </Layer>
        </div>
      </div>
      <div className="relative text-cream"><Edge name="cloud" /></div>
    </section>
  );
}
