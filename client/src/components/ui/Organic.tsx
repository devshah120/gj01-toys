import { memo, type CSSProperties, type ReactNode } from 'react';
import { EDGES, SHAPES, type EdgeName, type ShapeName } from '@/lib/shapes';
import { cn } from '@/lib/utils';

/** Mount once near the root: registers every organic outline as a reusable clip-path. */
export const ShapeDefs = memo(() => (
  <svg width="0" height="0" aria-hidden className="absolute">
    <defs>
      {Object.entries(SHAPES).map(([k, d]) => (
        <clipPath key={k} id={`s-${k}`} clipPathUnits="objectBoundingBox"><path d={d} /></clipPath>
      ))}
    </defs>
  </svg>
));

export function Shape({ name, className, style, children }: { name: ShapeName; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return <div className={className} style={{ clipPath: `url(#s-${name})`, ...style }}>{children}</div>;
}

/** The same outline as a thin offset stroke, like a second cut of paper. */
export function ShapeLine({ name, className, width = 2, dashed }: { name: ShapeName; className?: string; width?: number; dashed?: boolean }) {
  return (
    <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden className={cn('pointer-events-none absolute overflow-visible', className)}>
      <path d={SHAPES[name]} fill="none" stroke="currentColor" strokeWidth={width} vectorEffect="non-scaling-stroke" strokeDasharray={dashed ? '8 8' : undefined} strokeLinecap="round" />
    </svg>
  );
}

/**
 * Section edge. Sits just outside its (relative) parent and takes the parent's colour through `text-*`.
 * side="top" puts the bumps above the section, side="bottom" hangs them below it.
 */
export function Edge({ name = 'cloud', side = 'top', className, line = true }: { name?: EdgeName; side?: 'top' | 'bottom'; className?: string; line?: boolean }) {
  return (
    <svg viewBox="0 0 1600 100" preserveAspectRatio="xMidYMax slice" aria-hidden
      className={cn('pointer-events-none absolute inset-x-0 z-[1] h-[max(46px,6.3vw)] w-full', side === 'top' ? 'bottom-[calc(100%-1px)]' : 'top-[calc(100%-1px)] rotate-180', className)}>
      {line && <path d={EDGES[name]} fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".55" transform="translate(0 -11)" />}
      <path d={`${EDGES[name]} L1600 102 L0 102 Z`} fill="currentColor" />
    </svg>
  );
}

const CLOUD = 'M30 88C13 88 2 77 2 62c0-15 11-27 26-29C31 14 47 2 67 2c18 0 33 11 38 27 4-2 8-3 13-3 17 0 30 12 31 28 14 1 24 10 24 21 0 12-11 19-24 18-9 0-15-3-20-7-6 6-15 10-26 10-12 0-21-4-28-11-6 6-14 9-24 9-9 0-16-2-21-6z';
export function Cloud({ className, style, line = true }: { className?: string; style?: CSSProperties; line?: boolean }) {
  return (
    <svg viewBox="-8 -8 192 116" aria-hidden className={cn('pointer-events-none absolute text-white', className)} style={style}>
      {line && <path d={CLOUD} fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".7" transform="translate(-5 -3) scale(1.04)" />}
      <path d={CLOUD} fill="currentColor" />
    </svg>
  );
}

/* Hand-drawn line doodles, 64 x 64. */
const DOODLES = {
  star: <path d="M32 8l7 15 17 2-12 12 3 17-15-8-15 8 3-17L8 25l17-2z" />,
  heart: <path d="M32 53C14 41 8 32 8 23c0-8 6-13 12-13 5 0 10 3 12 8 2-5 7-8 12-8 6 0 12 5 12 13 0 9-6 18-24 30z" />,
  moon: <path d="M42 10a23 23 0 1 0 12 32A19 19 0 0 1 42 10z" />,
  spark: <path d="M32 8c2 15 8 22 24 24-16 2-22 9-24 24-2-15-8-22-24-24 16-2 22-9 24-24z" />,
  ring: <circle cx="32" cy="32" r="14" />,
  kite: <><path d="M36 6l18 22-22 18L14 24z" /><path d="M36 6L32 46M14 24l40 4M32 46c-6 4 2 8-4 12" /></>,
  duck: <><path d="M10 34c0 14 10 20 22 20s20-7 20-17c0-6-4-9-8-10 4-12-4-19-12-19-9 0-14 7-13 15 1 5 3 7 1 11-3 4-8 2-10 0z" /><circle cx="34" cy="19" r="2" /><path d="M43 20c5-1 10 0 13 2-2 4-7 6-12 5" /></>,
  ball: <><circle cx="32" cy="32" r="22" /><path d="M32 10c-10 12-10 32 0 44M32 10c10 12 10 32 0 44M11 26c12 6 30 6 42 0" /></>,
  plane: <path d="M8 34l48-22-14 42-12-14zM30 40l26-28M30 40l-2 14 7-8" />,
  block: <><path d="M12 22l20-10 20 10v22L32 54 12 44zM12 22l20 10 20-10M32 32v22" /></>,
  squiggle: <path d="M4 34c6-14 12-14 16 0s10 14 14 0 10-14 14 0 8 10 12 2" />,
} as const;
export type DoodleName = keyof typeof DOODLES;
export function Doodle({ name, className, style }: { name: DoodleName; className?: string; style?: CSSProperties }) {
  return <svg viewBox="0 0 64 64" aria-hidden className={cn('doodle pointer-events-none', className)} style={style}>{DOODLES[name]}</svg>;
}

/** Sparse scatter of doodles. Positions are fixed so nothing jumps between renders. */
const SPOTS: [DoodleName, number, number, number, number][] = [
  ['star', 8, 22, 38, -12], ['ring', 19, 62, 16, 0], ['heart', 30, 12, 34, 14], ['spark', 44, 78, 26, 0], ['moon', 57, 18, 30, 20], ['ring', 68, 54, 12, 0],
  ['star', 79, 82, 30, 16], ['spark', 90, 30, 34, 0], ['kite', 94, 66, 46, -10], ['heart', 13, 88, 24, -14], ['ball', 36, 46, 26, 0], ['spark', 73, 10, 20, 0],
];
export const DoodleField = memo(({ className }: { className?: string }) => (
  <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
    {SPOTS.map(([n, x, y, s, r], i) => (
      <Doodle key={i} name={n} className={cn('absolute', i % 3 === 2 && 'max-sm:hidden')} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, transform: `rotate(${r}deg)` }} />
    ))}
  </div>
));
