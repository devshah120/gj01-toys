import { motion } from 'framer-motion';
import { img } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { ButtonLink } from '@/components/ui/Button';
import { Cloud, DoodleField, Edge } from '@/components/ui/Organic';

export default function NotFound() {
  useSeo('Page not found');
  return (
    <div className="relative grid min-h-[92svh] place-items-center bg-sky pt-28 pb-16 text-sky">
      <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/55" /><Cloud className="drift top-[20%] -left-10 w-60" /><Cloud className="drift right-[2%] bottom-[14%] w-72" /></div>
      <div className="wrap relative text-center text-ink">
        <p aria-hidden className="flex items-center justify-center font-display text-[clamp(9rem,28vw,22rem)] leading-none text-white">4<motion.img src={img.cut('splashy-the-duck')} alt="" className="-mx-2 w-[0.8em] cursor-grab" drag dragSnapToOrigin whileTap={{ scale: 0.85 }} whileDrag={{ rotate: 20 }} draggable={false} />4</p>
        <h1 className="display-md mt-2">This page has floated away</h1><p className="mt-3 mb-8 text-lg font-bold">Give the duck a squeeze, then head back to dry land.</p>
        <div className="flex flex-wrap justify-center gap-3"><ButtonLink to="/" size="lg">Back home</ButtonLink><ButtonLink to="/shop" size="lg" variant="ink">See all toys</ButtonLink></div>
      </div>
      <Edge name="wave" side="bottom" />
    </div>
  );
}
