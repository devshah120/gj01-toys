import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

/** GJ 01 is the Ahmedabad number plate, so the logo is one. */
export function LogoMark({ className, onDark }: { className?: string; onDark?: boolean }) {
  const toys = ['text-coral', 'text-orange', 'text-lime', 'text-sky'];
  return (
    <span className={cn('inline-flex items-center gap-[0.28em] font-display leading-none', className)}>
      <span className="relative rounded-[0.36em] border-[0.11em] border-ink bg-white px-[0.42em] pt-[0.2em] pb-[0.24em] text-ink shadow-[0_0.11em_0_var(--color-ink)]">
        <i className="absolute top-1/2 left-[0.13em] size-[0.12em] -translate-y-1/2 rounded-full bg-ink/50" />
        <i className="absolute top-1/2 right-[0.13em] size-[0.12em] -translate-y-1/2 rounded-full bg-ink/50" />
        GJ01
      </span>
      <span className="flex" aria-hidden>
        {'TOYS'.split('').map((c, i) => (
          <span key={i} className={cn('inline-block transition-transform duration-300 ease-(--ease-pop) group-hover/logo:-translate-y-[0.14em]', onDark ? 'text-white' : toys[i])}
            style={{ transitionDelay: `${i * 35}ms`, rotate: `${[-5, 4, -3, 6][i]}deg`, WebkitTextStroke: onDark ? undefined : '0.055em var(--color-ink)', paintOrder: 'stroke fill' }}>{c}</span>
        ))}
      </span>
    </span>
  );
}

export function Logo(props: { className?: string; onDark?: boolean; onClick?: () => void }) {
  return (
    <Link to="/" aria-label="GJ01 TOYS, home" onClick={props.onClick} className="group/logo inline-flex shrink-0 items-center rounded-xl">
      <LogoMark className={props.className} onDark={props.onDark} />
    </Link>
  );
}
