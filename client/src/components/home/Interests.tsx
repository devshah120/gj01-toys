import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Interest } from '@shared/types';
import { cn } from '@/lib/utils';
import { bouncy, inView, stagger } from '@/lib/motion';
import { Cloud, Doodle, DoodleField, Edge, type DoodleName } from '@/components/ui/Organic';

interface Panel { id: Interest; title: string; text: string; kid: string; alt: string; bg: string; arch: string; pic: string; drop: string; doodles: [DoodleName, string][] }

/* Four stages. The door, the colour and the way each child breaks out of the frame are all different. */
const PANELS: Panel[] = [
  { id: 'creative', title: 'Creative play', text: 'Paint, dough and gloriously messy hands', kid: 'painter', alt: 'A smiling girl in a paper hat holding up a hand covered in paint', bg: 'bg-sun', arch: 'rounded-t-[50%_38%] rounded-b-[2.5rem]', pic: 'w-[112%] left-[-6%] bottom-0', drop: 'lg:mt-16', doodles: [['squiggle', 'top-[8%] -left-3 size-16 text-coral -rotate-12'], ['star', 'top-[2%] right-1 size-11 text-white rotate-12']] },
  { id: 'learning', title: 'Learning toys', text: 'Sorting, stacking and tiny big discoveries', kid: 'builder', alt: 'A toddler concentrating on a stack of wooden blocks', bg: 'bg-sky', arch: 'rounded-[2.5rem_5rem_2.5rem_5rem]', pic: 'w-[104%] left-[-2%] bottom-[2%]', drop: 'lg:mt-2', doodles: [['block', '-top-7 -left-2 size-16 text-sun -rotate-12'], ['ring', 'top-[16%] right-3 size-10 text-white']] },
  { id: 'outdoor', title: 'Outdoor adventures', text: 'Wheels, kites and fresh-air giggles', kid: 'skateboard', alt: 'A laughing child sitting on a red skateboard', bg: 'bg-lime', arch: 'rounded-[4rem_4rem_50%_50%/4rem_4rem_14%_14%]', pic: 'w-[126%] left-[-13%] bottom-[7%]', drop: 'lg:mt-20', doodles: [['kite', '-top-10 right-0 size-20 text-sun rotate-6'], ['spark', 'top-[22%] left-4 size-12 text-white']] },
  { id: 'pretend', title: 'Pretend play', text: 'Today a firefighter, tomorrow a dinosaur', kid: 'firefighter', alt: 'A girl dressed as a firefighter looking through a toy megaphone', bg: 'bg-orange', arch: 'rounded-t-full rounded-b-[2.5rem]', pic: 'w-[74%] left-[12%] bottom-0', drop: 'lg:mt-8', doodles: [['star', 'top-[5%] -left-2 size-14 text-sun rotate-12'], ['heart', 'top-[20%] right-1 size-10 text-white -rotate-12']] },
];

export function Interests() {
  return (
    <section aria-labelledby="play" className="on-dark relative bg-teal text-teal">
      <Edge name="puffy" />
      <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/22" /><Cloud className="max-lg:hidden drift top-10 -right-20 w-64" /></div>
      <div className="wrap relative pt-[clamp(3rem,5vw,5rem)] pb-[clamp(6rem,10vw,9rem)] text-white">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="play" className="display-lg toy-letters max-w-[14ch] [--wall:#062c36]">Find their favourite way to play</h2>
          <p className="max-w-sm text-lg font-semibold lg:pb-3">Makers, thinkers, runners and little actors. Start with who they are today.</p>
        </div>
        <motion.ul variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="mt-24 grid grid-cols-2 gap-x-5 gap-y-24 sm:gap-x-8 lg:mt-20 lg:grid-cols-4">
          {PANELS.map((p) => (
            <motion.li key={p.id} variants={{ hidden: { opacity: 0, y: 70 }, show: { opacity: 1, y: 0, transition: bouncy } }} className={p.drop}>
              <Link to={`/shop?interest=${p.id}`} className="group block">
                <span className="relative block aspect-[4/5]">
                  <span className={cn('absolute inset-0 transition-transform duration-500 ease-(--ease-pop) group-hover:scale-[1.04]', p.bg, p.arch)} />
                  <span className={cn('absolute inset-0 -rotate-3 border-[3px] border-dashed border-white/55 transition-transform duration-500 ease-(--ease-pop) group-hover:rotate-3', p.arch)} />
                  {p.doodles.map(([n, c]) => <Doodle key={n} name={n} className={cn('wobble-on-hover absolute z-[1] [stroke-width:3]', c)} />)}
                  <span className="absolute inset-0 block" style={{ clipPath: 'inset(-60% -30% 0 -30% round 0 0 2.5rem 2.5rem)' }}>
                    <img src={`/media/kids/${p.kid}-sm.webp`} srcSet={`/media/kids/${p.kid}-sm.webp 620w, /media/kids/${p.kid}.webp 1200w`} sizes="(min-width:1024px) 26vw, 50vw" loading="lazy" alt={p.alt} className={cn('absolute max-w-none origin-bottom transition-transform duration-500 ease-(--ease-pop) group-hover:scale-[1.06]', p.pic)} />
                  </span>
                </span>
                <span className="display-sm mt-5 flex items-center justify-between gap-2">{p.title}
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink transition duration-300 ease-(--ease-pop) group-hover:translate-x-1 group-hover:bg-sun"><ArrowRight className="size-5" strokeWidth={3} aria-hidden /></span></span>
                <span className="mt-1 block max-w-[17rem] leading-snug font-semibold text-white/90">{p.text}</span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>
      <Edge name="cloud" side="bottom" />
    </section>
  );
}
