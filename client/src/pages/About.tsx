import { useRef, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { img } from '@/lib/utils';
import { inView } from '@/lib/motion';
import { useSeo } from '@/lib/useSeo';
import { Reveal, Rise } from '@/components/ui/Bits';
import { ButtonLink, Magnetic } from '@/components/ui/Button';
import { DoodleField, Edge, Shape, ShapeLine } from '@/components/ui/Organic';
import { PageTop } from '@/components/ui/PageTop';

const RULES = [
  { title: 'It must survive Tuesday', text: 'Birthdays are easy. We look for toys that are still out of the box on an ordinary weekday.', toy: 'chhuk-chhuk-train', bg: 'bg-orange-soft', shape: 'cookie' },
  { title: 'It must need a child', text: 'If the toy does all the work, it is a television. Ours wait for someone to make the noises.', toy: 'little-builder-castle', bg: 'bg-sky-soft', shape: 'scallop' },
  { title: 'It must be worth the floor space', text: 'Grown-ups have to step over it. It should at least be good to look at.', toy: 'rainbow-ring-stacker', bg: 'bg-sun-soft', shape: 'sun' },
] as const;

export default function About() {
  useSeo('Our story', 'Why a toy shop is named after a number plate, and how we choose what goes on the shelf.');
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drive = useTransform(p, [0.1, 0.9], still ? ['40%', '40%'] : ['-25%', '105%']);
  return (
    <>
      <PageTop tone="sun" edge="puffy" title="A toy shop named after a number plate" crumbs={[['About us']]}
        art={<img src={img.cut('ahmedabad-auto')} alt="A toy auto-rickshaw with a GJ 01 number plate" className="bob relative z-[2] -mb-20 w-full max-w-md justify-self-center" />} />
      <section className="wrap grid items-center gap-14 pt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div className="relative">
          <ShapeLine name="wavyWide" width={4} className="inset-0 size-full scale-[1.035] -rotate-1 text-coral" />
          <Shape name="wavyWide" className="relative aspect-[4/3] overflow-hidden bg-sand sm:aspect-[16/10]"><img src="/media/photos/train-day.webp" srcSet="/media/photos/train-day-sm.webp 900w, /media/photos/train-day.webp 1800w" sizes="(min-width:1024px) 55vw, 92vw" alt="A boy guiding a wooden train under a red bridge while other children play behind him" className="size-full object-cover" /></Shape>
        </div>
        <Reveal><Rise><h2 className="display-md text-teal">Everyone here knows the plate</h2></Rise>
          <Rise><p className="mt-5 text-lg">GJ 01 is Ahmedabad. It is on the auto that took you to school, the scooter that came home with kites in January, and the bus you were nearly late for.</p></Rise>
          <Rise><p className="mt-4 text-lg">We borrowed it because play works the same way. You know exactly where you started, and you have no idea where you will end up by teatime.</p></Rise></Reveal>
      </section>
      <section className="on-dark relative mt-[clamp(8rem,14vw,13rem)] bg-teal pt-12 pb-28 text-teal">
        <Edge name="cloud" /><div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/22" /></div>
        <div className="wrap relative text-white">
          <h2 className="display-lg toy-letters max-w-[13ch] [--wall:#062c36]">Three rules for the shelf</h2>
          <ol className="mt-16 grid gap-12 overflow-x-clip py-2 lg:gap-6">
            {RULES.map((r, i) => (
              <motion.li key={r.title} initial={{ opacity: 0, x: i % 2 ? 80 : -80 }} whileInView={{ opacity: 1, x: 0 }} viewport={inView} transition={{ type: 'spring', stiffness: 120, damping: 18 }} className={`flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-10 sm:text-left lg:w-[68%] ${i % 2 ? 'sm:flex-row-reverse sm:self-end sm:text-right lg:ml-auto' : ''}`}>
                <div className="relative size-56 shrink-0 sm:size-64"><Shape name={r.shape} className={`spin-slow absolute inset-0 ${r.bg}`} /><img src={img.cut(r.toy)} alt="" loading="lazy" className="bob absolute inset-0 size-full object-contain p-[14%]" /></div>
                <div><h3 className="display-md">{r.title}</h3><p className="mt-3 max-w-md text-lg font-semibold text-white/90">{r.text}</p></div>
              </motion.li>
            ))}
          </ol>
        </div>
        <Edge name="wave" side="bottom" />
      </section>
      <section ref={ref} className="relative overflow-x-clip pt-[clamp(9rem,16vw,15rem)] text-center">
        <div className="wrap"><h2 className="display-lg text-teal">Hop in</h2><p className="mx-auto mt-4 mb-8 max-w-md text-lg font-bold">There is always room for one more, and possibly a teddy.</p><Magnetic><ButtonLink to="/shop" size="lg" arrow>Meet the toys</ButtonLink></Magnetic></div>
        <div className="relative mt-14 h-32" aria-hidden><div className="absolute inset-x-0 bottom-0 border-b-[5px] border-dashed border-ink/25" /><motion.img src="/media/scenes/auto-side.webp" alt="" style={{ left: drive } as unknown as CSSProperties} className="absolute bottom-1 w-36" /></div>
      </section>
    </>
  );
}
