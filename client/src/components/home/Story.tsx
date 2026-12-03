import { useRef, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { img } from '@/lib/utils';
import { inView } from '@/lib/motion';
import { Reveal, Rise } from '@/components/ui/Bits';
import { ButtonLink } from '@/components/ui/Button';
import { Shape, ShapeLine } from '@/components/ui/Organic';

/** Editorial spread: one big photograph with a hand-cut border, the story set over its corner, a kite tugging at the edge. */
export function Story() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pan = useTransform(p, [0, 1], still ? ['0%', '0%'] : ['-7%', '7%']);
  const kite = useTransform(p, [0, 1], still ? [0, 0] : [120, -150]);
  const turn = useTransform(p, [0, 1], still ? [0, 0] : [-1.6, 1.6]);
  return (
    <section ref={ref} aria-labelledby="story" className="relative overflow-x-clip pt-[clamp(8rem,14vw,14rem)] pb-[clamp(7rem,13vw,13rem)]">
      <div className="wrap">
        <h2 id="story" className="display-lg max-w-[11ch] text-teal lg:max-w-none">Where every toy <br className="hidden lg:block" /><span className="lg:ml-[1.6em]">tells a story</span></h2>
        <div className="relative mt-10 lg:mt-12">
          <div className="relative lg:ml-[11%]">
            <motion.div style={{ rotate: turn }} className="absolute inset-0 scale-[1.03]"><ShapeLine name="wavyWide" width={4} className="inset-0 size-full text-sky" /></motion.div>
            <Shape name="wavyWide" className="relative aspect-[4/5] overflow-hidden bg-sand sm:aspect-[16/9]">
              <motion.img style={{ y: pan }} src="/media/photos/tower.webp" srcSet="/media/photos/tower-sm.webp 900w, /media/photos/tower.webp 1800w" sizes="(min-width:1024px) 75vw, 92vw" loading="lazy" alt="A girl in a red dress and a toddler in green dungarees balancing one more block on a tall wooden tower" className="absolute -top-[8%] h-[116%] w-full object-cover object-[35%_50%]" />
            </Shape>
          </div>
          <Reveal gap={0.1} className="relative z-[2] mx-4 -mt-24 rounded-[2.25rem] bg-sun p-7 sm:mr-auto sm:ml-8 sm:max-w-md sm:p-10 lg:absolute lg:bottom-[-9%] lg:left-0 lg:mt-0 lg:max-w-[27rem]">
            <Rise><p className="display-md">GJ 01 is the number plate of home.</p></Rise>
            <Rise><p className="mt-4 font-semibold">In Ahmedabad it rides on every auto, scooter and school van. We put it on a toy box, because the best journeys we remember never needed a road. They needed a cushion fort, a cardboard garage and somebody saying “one more time”.</p></Rise>
            <Rise><p className="mt-3 font-semibold">So we choose toys that do less and let children do more.</p></Rise>
            <Rise className="mt-6"><ButtonLink to="/about" variant="ink" arrow>Discover our story</ButtonLink></Rise>
          </Reveal>
          <motion.div style={{ y: kite }} className="pointer-events-none absolute -top-20 right-[-2%] z-[3] w-[clamp(6.5rem,15vw,14rem)] lg:-top-36" aria-hidden>
            <motion.svg viewBox="0 0 200 360" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={inView} className="absolute top-[70%] left-[10%] w-full text-coral"><path d="M110 0C60 60 150 110 90 170S130 290 60 350" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></motion.svg>
            <img src={img.cut('uttarayan-patang-set')} alt="" loading="lazy" className="bob relative" style={{ '--tilt': '12deg', '--sway': '9deg', '--t': '5s', clipPath: 'polygon(0 0,100% 0,100% 62%,62% 72%,48% 80%,30% 72%,0 60%)' } as CSSProperties} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
