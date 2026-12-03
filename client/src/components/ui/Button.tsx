import { useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type Variant = 'sun' | 'ink' | 'white' | 'teal' | 'coral' | 'outline' | 'ghost';
type Size = 'md' | 'lg' | 'sm';
interface Common { variant?: Variant; size?: Size; arrow?: boolean; icon?: ReactNode; className?: string; children: ReactNode }

/* Buttons are little plastic keys: they have a side wall and they press in. */
const V: Record<Variant, string> = {
  sun: 'bg-sun text-ink [--wall:#d99a00] hover:bg-[#ffd556]',
  ink: 'bg-ink text-white [--wall:#051c23] hover:bg-teal',
  white: 'bg-white text-ink [--wall:rgb(14_58_70/0.28)] hover:bg-cream',
  teal: 'bg-teal text-white [--wall:#0a4251] hover:bg-[#157a92]',
  coral: 'bg-coral-deep text-white [--wall:#7d1620] hover:bg-[#cf3543]',
  outline: 'border-[2.5px] border-current bg-transparent text-inherit [--wall:transparent] hover:bg-white/20',
  ghost: 'bg-ink/5 text-ink [--wall:transparent] hover:bg-ink/10',
};
const S: Record<Size, string> = { sm: 'min-h-11 px-5 text-[0.95rem]', md: 'min-h-12 px-6 text-base', lg: 'min-h-14 px-7 text-lg' };

const classes = ({ variant = 'sun', size = 'md', className }: Pick<Common, 'variant' | 'size' | 'className'>) =>
  cn('group/btn relative inline-flex items-center justify-center gap-2.5 rounded-full font-extrabold whitespace-nowrap select-none transition-[transform,box-shadow,background-color] duration-150',
    'shadow-[0_5px_0_var(--wall)] active:translate-y-[4px] active:shadow-[0_1px_0_var(--wall)]', 'disabled:pointer-events-none disabled:opacity-50', V[variant], S[size], className);

const Arrow = () => (
  <span className="-mr-2 grid size-7 place-items-center rounded-full bg-current/15 transition-transform duration-300 ease-(--ease-pop) group-hover/btn:translate-x-1">
    <ArrowRight className="size-4" strokeWidth={3} aria-hidden />
  </span>
);

export function Button({ variant, size, arrow, icon, loading, children, className, disabled, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button type="button" {...rest} disabled={disabled || loading} aria-busy={loading || undefined} className={classes({ variant, size, className })}>
      {loading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : icon}{children}{arrow && <Arrow />}
    </button>
  );
}

export function ButtonLink({ variant, size, arrow, icon, children, className, ...rest }: Common & LinkProps) {
  return <Link {...rest} className={classes({ variant, size, className })}>{icon}{children}{arrow && <Arrow />}</Link>;
}

/** Leans gently towards the pointer. Desktop pointers only. */
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  return (
    <motion.div ref={ref} style={{ x, y }} className="inline-block"
      onPointerMove={(e) => {
        if (still || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}
