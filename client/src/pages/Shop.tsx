import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { AGE_GROUPS, BRANDS, CATEGORIES } from '@shared/catalog';
import type { AgeGroup, Badge, CategorySlug, Interest, ProductQuery, SortKey } from '@shared/types';
import { useProducts } from '@/services/queries';
import { cn, img, money, plural } from '@/lib/utils';
import { stagger } from '@/lib/motion';
import { useSeo } from '@/lib/useSeo';
import { ProductCard } from '@/components/product/ProductCard';
import { CardSkeleton, CloseButton, EmptyState, LoadError } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { Overlay } from '@/components/ui/Overlay';
import { PageTop } from '@/components/ui/PageTop';

const MAX = 3000;
const SORTS: [SortKey, string][] = [['featured', 'Most loved'], ['newest', 'Newest first'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Highest rated'], ['discount', 'Biggest savings']];
const INTEREST: Record<Interest, string> = { creative: 'Creative play', learning: 'Learning toys', outdoor: 'Outdoor adventures', pretend: 'Pretend play' };
const arr = <T extends string>(v: string | null) => (v ? (v.split(',') as T[]) : []);
const num = (v: string | null) => (v && Number.isFinite(+v) ? +v : undefined);

/** The URL is the single source of truth, so every view can be shared, bookmarked and reached with Back. */
function useFilters() {
  const [sp, set] = useSearchParams();
  const q: ProductQuery = useMemo(() => ({
    q: sp.get('q') || undefined, category: arr<CategorySlug>(sp.get('category')), brand: arr(sp.get('brand')), age: arr<AgeGroup>(sp.get('age')),
    interest: (sp.get('interest') as Interest) || undefined, badge: (sp.get('badge') as Badge) || undefined, minPrice: num(sp.get('min')), maxPrice: num(sp.get('max')), inStock: sp.get('stock') === '1' || undefined,
    sort: (sp.get('sort') as SortKey) || 'featured', page: num(sp.get('page')) ?? 1, limit: 12,
  }), [sp]);
  const patch = (p: Record<string, string | undefined>, push = false) => set((old) => {
    const n = new URLSearchParams(old);
    if (!('page' in p)) n.delete('page');
    for (const [k, v] of Object.entries(p)) if (v) n.set(k, v); else n.delete(k);
    return n;
  }, { replace: !push, preventScrollReset: true });
  const toggle = (key: 'category' | 'brand' | 'age', v: string) => { const cur = arr(sp.get(key)); patch({ [key]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(',') }); };
  const clear = () => set(sp.get('sort') ? { sort: sp.get('sort')! } : {}, { replace: true });
  return { q, sp, patch, toggle, clear, grid: sp.get('view') !== 'list' };
}
type F = ReturnType<typeof useFilters>;

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <fieldset className="border-t-2 border-dashed border-sand py-5 first:border-0 first:pt-0"><legend className="float-left mb-2 w-full text-lg font-extrabold">{title}</legend><div className="clear-both">{children}</div></fieldset>;
const Tick = ({ on, onChange, children }: { on: boolean; onChange: () => void; children: React.ReactNode }) => (
  <label className="flex min-h-11 items-center gap-3 rounded-xl font-semibold hover:bg-cream lg:min-h-10"><input type="checkbox" checked={on} onChange={onChange} className="size-5.5 shrink-0 accent-teal" />{children}</label>
);

function Filters({ f }: { f: F }) {
  const { q, patch, toggle } = f;
  const [max, setMax] = useState(q.maxPrice ?? MAX);
  useEffect(() => setMax(q.maxPrice ?? MAX), [q.maxPrice]);
  useEffect(() => { if (max === (q.maxPrice ?? MAX)) return; const t = setTimeout(() => patch({ max: max >= MAX ? undefined : String(max) }), 220); return () => clearTimeout(t); }, [max]); // eslint-disable-line
  return (
    <div>
      <Group title="Category">{CATEGORIES.map((c) => <Tick key={c.slug} on={!!q.category?.includes(c.slug)} onChange={() => toggle('category', c.slug)}>{c.name}</Tick>)}</Group>
      <Group title="Age">
        <div className="flex flex-wrap gap-2">{AGE_GROUPS.map((a) => { const on = !!q.age?.includes(a.id); return <button key={a.id} type="button" aria-pressed={on} onClick={() => toggle('age', a.id)} className={cn('min-h-11 rounded-full px-4 font-extrabold transition', on ? 'bg-teal text-white' : 'bg-cream hover:bg-sun')} aria-label={a.label}>{a.id === '8+' ? '8+' : a.id.replace('-', ' to ')}</button>; })}</div>
      </Group>
      <Group title="Price">
        <label className="block"><span className="mb-1 flex justify-between font-bold"><span>Up to</span><output className="tnum font-black">{max >= MAX ? 'Any price' : money(max)}</output></span>
          <input type="range" min={250} max={MAX} step={50} value={max} onChange={(e) => setMax(+e.target.value)} className="h-11 w-full cursor-pointer accent-coral" /></label>
      </Group>
      <Group title="Brand">{BRANDS.map((b) => <Tick key={b} on={!!q.brand?.includes(b)} onChange={() => toggle('brand', b)}>{b}</Tick>)}</Group>
      <Group title="Availability"><Tick on={!!q.inStock} onChange={() => patch({ stock: q.inStock ? undefined : '1' })}>In stock only</Tick></Group>
    </div>
  );
}

export default function Shop() {
  const f = useFilters();
  const { q, patch, toggle, clear, grid } = f;
  const { data, isLoading, isPlaceholderData, error, refetch } = useProducts(q);
  const [sheet, setSheet] = useState(false);
  const [text, setText] = useState(q.q ?? '');
  useEffect(() => setText(q.q ?? ''), [q.q]);

  const one = q.category?.length === 1 ? CATEGORIES.find((c) => c.slug === q.category![0]) : undefined;
  const title = q.q ? `Looking for “${q.q}”` : one ? one.name : q.interest ? INTEREST[q.interest] ?? 'All toys' : q.badge === 'Bestseller' ? 'Best sellers' : q.badge === 'Sale' ? 'On sale' : q.sort === 'newest' || q.badge === 'New' ? 'New arrivals' : 'The whole toy box';
  useSeo(title, one ? `Shop ${one.name} at GJ01 TOYS. ${one.blurb}.` : 'Shop every toy at GJ01 TOYS. Filter by age, price, brand and category.');

  const chips: [string, () => void][] = [
    ...(q.q ? [[`“${q.q}”`, () => patch({ q: undefined })] as [string, () => void]] : []),
    ...(q.category ?? []).map((c) => [CATEGORIES.find((x) => x.slug === c)?.short ?? c, () => toggle('category', c)] as [string, () => void]),
    ...(q.age ?? []).map((a) => [a === '8+' ? '8 years and up' : `${a.replace('-', ' to ')} years`, () => toggle('age', a)] as [string, () => void]),
    ...(q.brand ?? []).map((b) => [b, () => toggle('brand', b)] as [string, () => void]),
    ...(q.interest ? [[INTEREST[q.interest] ?? q.interest, () => patch({ interest: undefined })] as [string, () => void]] : []),
    ...(q.badge ? [[q.badge, () => patch({ badge: undefined })] as [string, () => void]] : []),
    ...(q.maxPrice ? [[`Up to ${money(q.maxPrice)}`, () => patch({ max: undefined })] as [string, () => void]] : []),
    ...(q.inStock ? [['In stock', () => patch({ stock: undefined })] as [string, () => void]] : []),
  ];
  const items = data?.items ?? [];
  const toPage = (n: number) => { patch({ page: n > 1 ? String(n) : undefined }, true); document.getElementById('results')?.scrollIntoView({ block: 'start' }); };
  const viewBtn = (on: boolean) => cn('grid size-11 place-items-center rounded-full transition', on ? 'bg-ink text-white' : 'hover:bg-sun');

  return (
    <>
      <PageTop title={title} text={one?.blurb ?? 'Every toy we stock, ready to be shaken, stacked and argued over.'} crumbs={one ? [['Shop', '/shop'], [one.name]] : [['Shop']]} tone={one ? ({ teal: 'sky', sky: 'sky', lime: 'lime', orange: 'orange', coral: 'coral', sun: 'sun' } as const)[one.tint] : 'lime'}
        art={<motion.img key={one?.slug ?? 'all'} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 15 }} src={one ? img.cut(one.hero) : '/media/scenes/shelf.webp'} alt="" className={cn('relative z-[2] justify-self-center', one ? '-mb-16 h-56 object-contain sm:h-72' : '-mb-12 w-full max-w-[38rem] md:-mb-20 md:ml-[-18%] md:w-[122%] md:max-w-none')} />} />
      <div className="wrap grid gap-10 pt-6 lg:grid-cols-[17rem_1fr] xl:gap-14">
        <aside aria-label="Filters" className="hidden lg:block"><div className="sticky top-32 max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-card bg-white p-6"><Filters f={f} /></div></aside>
        <section id="results" aria-label="Products" className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <form role="search" onSubmit={(e) => { e.preventDefault(); patch({ q: text.trim() || undefined }); }} className="relative min-w-full flex-1 sm:min-w-64">
              <label className="sr-only" htmlFor="shop-q">Search in the shop</label><Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-teal" strokeWidth={3} aria-hidden />
              <input id="shop-q" type="search" value={text} onChange={(e) => { setText(e.target.value); if (!e.target.value) patch({ q: undefined }); }} placeholder="Search toys" className="field rounded-full pl-12" />
            </form>
            <button type="button" onClick={() => setSheet(true)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-4 font-extrabold text-white lg:hidden"><SlidersHorizontal className="size-5" aria-hidden />Filters{chips.length > 0 && <span className="grid size-6 place-items-center rounded-full bg-sun text-sm text-ink">{chips.length}</span>}</button>
            <label className="flex-1 sm:flex-none"><span className="sr-only">Sort by</span><select value={q.sort} onChange={(e) => patch({ sort: e.target.value === 'featured' ? undefined : e.target.value })} className="field rounded-full pr-3 font-bold max-sm:text-[0.95rem] sm:pr-8">{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <div role="group" aria-label="Layout" className="hidden rounded-full bg-white p-1 sm:flex"><button type="button" aria-label="Grid" aria-pressed={grid} onClick={() => patch({ view: undefined, page: String(q.page) })} className={viewBtn(grid)}><LayoutGrid className="size-5" /></button><button type="button" aria-label="List" aria-pressed={!grid} onClick={() => patch({ view: 'list', page: String(q.page) })} className={viewBtn(!grid)}><List className="size-5" /></button></div>
          </div>
          <div className="mt-4 flex min-h-11 flex-wrap items-center gap-2">
            <p aria-live="polite" className="mr-2 font-extrabold">{data ? plural(data.total, 'toy') : 'Loading toys'}</p>
            {chips.map(([l, off]) => <button key={l} type="button" onClick={off} aria-label={`Remove filter ${l}`} className="flex min-h-10 items-center gap-1.5 rounded-full bg-sun px-4 text-sm font-extrabold transition hover:bg-coral-soft">{l}<X className="size-4" strokeWidth={3} aria-hidden /></button>)}
            {chips.length > 1 && <button type="button" onClick={clear} className="min-h-10 px-2 text-sm font-extrabold underline underline-offset-4">Clear all</button>}
          </div>
          <div className="mt-6">
            {error ? <LoadError error={error} retry={refetch} />
              : isLoading ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 md:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <CardSkeleton key={i} />)}</div>
                : !items.length ? (<div className="text-center"><EmptyState title="That shelf is empty" text="No toy matches all of those filters. Loosen one and the toys come running back." image={img.cut('peekaboo-shape-sorter')} /><Button onClick={clear} className="-mt-8">Clear filters</Button></div>)
                  : <motion.div key={JSON.stringify(q) + grid} variants={stagger(0.04)} initial="hidden" animate="show" className={cn('transition-opacity duration-200', isPlaceholderData && 'opacity-50', grid ? 'grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 md:grid-cols-3' : 'grid gap-5')}>{items.map((p, i) => <ProductCard key={p.slug} p={p} layout={grid ? 'grid' : 'list'} eager={i < 3} />)}</motion.div>}
          </div>
          {data && data.pages > 1 && (
            <nav aria-label="Pages" className="mt-14 flex items-center justify-center gap-2">
              <Button variant="ghost" size="sm" disabled={data.page === 1} onClick={() => toPage(data.page - 1)}>Back</Button>
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" aria-current={n === data.page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => toPage(n)} className={cn('size-12 text-lg font-black transition', n === data.page ? 'bg-coral-deep text-white' : 'hover:bg-sun')} style={{ clipPath: 'url(#s-cookie)' }}>{n}</button>)}
              <Button variant="ghost" size="sm" disabled={data.page === data.pages} onClick={() => toPage(data.page + 1)}>Next</Button>
            </nav>
          )}
        </section>
      </div>
      <Overlay open={sheet} onClose={() => setSheet(false)} label="Filters" from="right" className="flex h-dvh w-full max-w-md flex-col bg-white">
        <div className="flex items-center justify-between px-6 py-4"><h2 className="display-md text-teal">Filters</h2><CloseButton onClick={() => setSheet(false)} /></div>
        <div className="flex-1 overflow-y-auto px-6 pb-6"><Filters f={f} /></div>
        <div className="flex gap-3 border-t-2 border-sand px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]"><Button variant="ghost" onClick={clear}>Clear</Button><Button className="flex-1" onClick={() => setSheet(false)}>Show {data ? plural(data.total, 'toy') : 'toys'}</Button></div>
      </Overlay>
    </>
  );
}
