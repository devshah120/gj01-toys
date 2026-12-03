import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { inView } from '@/lib/motion';
import { NewsletterForm } from '@/components/layout/NewsletterForm';
import { Cloud, Shape, ShapeLine } from '@/components/ui/Organic';

const Letter = ({ c }: { c: string }) => (
  <svg viewBox="0 0 80 58" className="w-full drop-shadow-[0_8px_8px_rgb(14_58_70/0.22)]" aria-hidden><rect x="3" y="3" width="74" height="52" rx="9" fill="#fff" stroke="#0e3a46" strokeWidth="4" /><path d="M6 8l34 27L74 8" fill="none" stroke="#0e3a46" strokeWidth="4" strokeLinejoin="round" /><path d="M40 47c-9-6-12-10-12-14 0-7 9-8 12-2 3-6 12-5 12 2 0 4-3 8-12 14z" fill={c} stroke="#0e3a46" strokeWidth="3" /></svg>
);
/* Resting spots of the letters, and where they go once they are caught (the net). */
const MAIL = [{ x: 4, y: 34, r: -14, w: 15, c: '#f05b63' }, { x: 24, y: 9, r: 10, w: 13, c: '#9bcb27' }, { x: 9, y: 66, r: 8, w: 12, c: '#ff941f' }];
const NET = { x: 45, y: 8 };

/** A child chasing letters with a net. Subscribing lands them all in it. */
export function Newsletter() {
  const [caught, setCaught] = useState(false);
  return (
    <section aria-labelledby="mail" className="relative overflow-x-clip pt-[clamp(5rem,9vw,8rem)]">
      <div className="wrap">
        <div className="relative">
          <ShapeLine name="wavyWide" width={3} className="inset-0 size-full scale-x-[1.015] scale-y-[1.05] text-teal" />
          <Shape name="wavyWide" className="absolute inset-0 overflow-hidden bg-sky"><Cloud line={false} className="max-sm:hidden drift top-[12%] left-[46%] w-40 opacity-80" /><Cloud line={false} className="drift bottom-[-6%] left-[-3%] w-60 opacity-80" style={{ '--t': '21s' } as CSSProperties} /><Cloud line={false} className="drift right-[-4%] bottom-[10%] w-56 opacity-60" style={{ '--t': '26s' } as CSSProperties} /></Shape>
          <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-4 px-[7%] pt-14 md:grid-cols-[1.25fr_1fr] md:pt-6">
            <div className="min-w-0 md:py-20">
              <h2 id="mail" className="display-lg">Let the fun come to your inbox!</h2>
              <p className="mt-4 max-w-md text-lg font-bold">New toys, rainy-day ideas and the occasional surprise. One letter at a time, never a pile.</p>
              <NewsletterForm className="mt-7 max-w-xl" onDone={() => setCaught(true)} />
              <p className="mt-3 text-sm font-bold">Unsubscribe whenever you like. See our <Link to="/privacy" className="underline underline-offset-4">Privacy Policy</Link>.</p>
            </div>
            <div className="relative mx-auto -mt-2 aspect-[4/5] w-[min(82%,27rem)] self-end md:-mt-28 md:w-full" aria-hidden>
              <motion.img initial={{ y: 80, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={inView} transition={{ type: 'spring', stiffness: 120, damping: 14 }} src="/media/kids/explorer.webp" srcSet="/media/kids/explorer-sm.webp 620w, /media/kids/explorer.webp 1200w" sizes="30vw" loading="lazy" alt="" className="absolute right-[2%] bottom-0 h-full w-auto max-w-none" />
              {MAIL.map((m, i) => (
                <motion.div key={i} className="absolute" style={{ width: `${m.w}%` }} initial={{ left: '-30%', top: `${m.y}%`, opacity: 0 }}
                  whileInView={caught ? undefined : { left: `${m.x}%`, top: `${m.y}%`, opacity: 1 }} viewport={{ once: true }}
                  animate={caught ? { left: `${NET.x + i * 2}%`, top: `${NET.y}%`, scale: 0.45, rotate: 200, opacity: 1 } : undefined}
                  transition={{ type: 'spring', stiffness: 70, damping: 13, delay: i * 0.12 }}>
                  <div className="bob" style={{ '--tilt': `${m.r}deg`, '--d': `${-i * 1.7}s`, '--t': '4.6s' } as CSSProperties}><Letter c={m.c} /></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
