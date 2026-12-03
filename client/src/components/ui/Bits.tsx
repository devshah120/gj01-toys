import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Star, X } from 'lucide-react';
import { discountOf } from '@shared/filter';
import type { Product } from '@shared/types';
import { cn, money } from '@/lib/utils';
import { inView, riseIn, stagger } from '@/lib/motion';
import { ButtonLink } from './Button';
import { Doodle, Shape, type DoodleName } from './Organic';

export function Reveal({ children, className, gap, delay }: { children: ReactNode; className?: string; gap?: number; delay?: number }) {
  return <motion.div className={className} variants={stagger(gap, delay)} initial="hidden" whileInView="show" viewport={inView}>{children}</motion.div>;
}
export const Rise = ({ children, className }: { children: ReactNode; className?: string }) => <motion.div className={className} variants={riseIn}>{children}</motion.div>;

export function Rating({ value, count, className, size = 'size-4', star = 'text-[#f5a300]' }: { value: number; count?: number; className?: string; size?: string; star?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-bold', className)}>
      <span role="img" aria-label={`Rated ${value} out of 5`} className="relative inline-flex">
        <span className="flex gap-px text-ink/20">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={size} fill="currentColor" strokeWidth={0} />)}</span>
        <span className={cn('absolute inset-y-0 left-0 flex gap-px overflow-hidden', star)} style={{ width: `${(value / 5) * 100}%` }}>
          {Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn(size, 'shrink-0')} fill="currentColor" strokeWidth={0} />)}
        </span>
      </span>
      <span className="tnum">{value.toFixed(1)}</span>
      {count !== undefined && <span className="tnum font-semibold opacity-75">({count})</span>}
    </span>
  );
}

export function Price({ p, size = 'md', className }: { p: Pick<Product, 'price' | 'mrp'>; size?: 'md' | 'lg'; className?: string }) {
  const off = discountOf(p);
  return (
    <span className={cn('tnum inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5', className)}>
      <span className={cn('font-black', size === 'lg' ? 'text-4xl' : 'text-xl')}>{money(p.price)}</span>
      {off > 0 && (
        <>
          <span className={cn('font-semibold line-through opacity-65', size === 'lg' ? 'text-lg' : 'text-sm')}><span className="sr-only">Original price </span>{money(p.mrp)}</span>
          <span className={cn('font-extrabold text-coral-deep', size === 'lg' ? 'text-lg' : 'text-sm')}>{off}% off</span>
        </>
      )}
    </span>
  );
}

export function Stepper({ value, max, onChange, small, label }: { value: number; max: number; onChange: (n: number) => void; small?: boolean; label: string }) {
  const b = cn('grid place-items-center rounded-full bg-white text-ink shadow-[0_2px_0_rgb(14_58_70/0.18)] transition hover:bg-sun active:translate-y-px active:shadow-none disabled:opacity-35 disabled:shadow-none', small ? 'size-9' : 'size-11');
  return (
    <div role="group" aria-label={label} className="inline-flex items-center gap-1 rounded-full bg-ink/7 p-1">
      <button type="button" className={b} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Remove one"><Minus className="size-4" strokeWidth={3} /></button>
      <motion.span key={value} initial={{ scale: 1.35 }} animate={{ scale: 1 }} aria-live="polite" className={cn('tnum text-center font-black', small ? 'w-7' : 'w-10 text-lg')}>{value}</motion.span>
      <button type="button" className={b} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Add one"><Plus className="size-4" strokeWidth={3} /></button>
    </div>
  );
}

export const CloseButton = ({ onClick, className, label = 'Close' }: { onClick: () => void; className?: string; label?: string }) => (
  <button type="button" onClick={onClick} aria-label={label} className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-soft transition duration-300 hover:rotate-90 hover:bg-sun', className)}><X className="size-5" strokeWidth={3} /></button>
);

const BADGE: Record<string, string> = { New: 'bg-sky text-ink', Bestseller: 'bg-sun text-ink', Sale: 'bg-coral-deep text-white' };
export const BadgeTag = ({ children, className }: { children: string; className?: string }) => (
  <span className={cn('inline-block rounded-[0.7em_0.9em_0.75em_1em] px-2.5 py-1 text-xs leading-none font-black', BADGE[children] ?? 'bg-ink text-white', className)}>{children}</span>
);

export function EmptyState({ title, text, cta, to, doodle = 'duck', image }: { title: string; text: string; cta?: string; to?: string; doodle?: DoodleName; image?: string }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-14 text-center">
      <div className="relative mb-8 grid size-56 place-items-center">
        <Shape name="splat" className="absolute inset-0 bg-sun-soft" />
        {image ? <img src={image} alt="" className="bob relative h-40 object-contain" /> : <Doodle name={doodle} className="bob relative size-28 text-teal" />}
      </div>
      <h2 className="display-md text-teal">{title}</h2>
      <p className="mt-3 mb-7 text-ink-2">{text}</p>
      {cta && to && <ButtonLink to={to} arrow>{cta}</ButtonLink>}
    </div>
  );
}

export const CardSkeleton = () => (
  <div aria-hidden><div className="skeleton aspect-square" style={{ clipPath: 'url(#s-wavy)' }} /><div className="skeleton mt-4 h-5 w-4/5 rounded-full" /><div className="skeleton mt-2 h-4 w-2/5 rounded-full" /><div className="skeleton mt-3 h-6 w-1/2 rounded-full" /></div>
);

export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-card bg-coral-soft p-8 text-center">
      <p className="display-sm text-coral-deep">That did not load</p>
      <p className="my-3 text-ink-2">{error instanceof Error ? error.message : 'Something went wrong.'}</p>
      <button type="button" onClick={retry} className="min-h-11 rounded-full bg-ink px-6 font-extrabold text-white">Try again</button>
    </div>
  );
}
