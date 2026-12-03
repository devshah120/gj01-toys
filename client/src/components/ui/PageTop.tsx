import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EdgeName } from '@/lib/shapes';
import { Cloud, DoodleField, Edge } from './Organic';

export function Crumbs({ items, className }: { items: [string, string?][]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 text-sm font-bold">
        {[['Home', '/'] as [string, string?], ...items].map(([t, to], i, a) => (
          <li key={t} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-4 opacity-60" aria-hidden />}
            {to && i < a.length - 1 ? <Link to={to} className="inline-flex min-h-10 items-center rounded-md underline-offset-4 hover:underline">{t}</Link> : <span aria-current="page" className="opacity-80">{t}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const BG = { lime: 'bg-lime text-lime', sun: 'bg-sun text-sun', sky: 'bg-sky text-sky', orange: 'bg-orange text-orange', coral: 'bg-coral text-coral' } as const;

/** Coloured page header with its own edge, so inner pages belong to the same world as the homepage. */
export function PageTop({ title, text, crumbs, tone = 'lime', edge = 'cloud', art, children, small }: { title: string; text?: ReactNode; crumbs: [string, string?][]; tone?: keyof typeof BG; edge?: EdgeName; art?: ReactNode; children?: ReactNode; small?: boolean }) {
  return (
    <div className={cn('relative mb-[max(46px,6.3vw)]', BG[tone])}>
      <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/45" /><Cloud className="max-sm:hidden drift top-[30%] -left-16 w-44" /><Cloud className="drift max-sm:top-24 max-sm:w-28 top-[42%] -right-16 w-48" /></div>
      <div className={cn('wrap relative text-ink', small ? 'pt-28 pb-4 sm:pt-36' : 'pt-28 pb-8 sm:pt-40 sm:pb-10')}>
        <div className={cn(art && 'grid items-end gap-6 md:grid-cols-[1.2fr_1fr]')}>
          <div><Crumbs items={crumbs} /><h1 className={cn('mt-2', small ? 'display-md' : 'display-lg')}>{title}</h1>{text && <p className="mt-4 max-w-xl text-lg font-bold">{text}</p>}{children}</div>
          {art}
        </div>
      </div>
      <Edge name={edge} side="bottom" />
    </div>
  );
}
