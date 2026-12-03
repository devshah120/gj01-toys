import { useDeferredValue, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { CATEGORIES } from '@shared/catalog';
import { useProducts } from '@/services/queries';
import { useUi } from '@/store/ui';
import { cn, img, money, TINT } from '@/lib/utils';
import { riseIn, stagger } from '@/lib/motion';
import { CloseButton } from '@/components/ui/Bits';
import { Overlay } from '@/components/ui/Overlay';

const POPULAR = ['teddy', 'building blocks', 'remote car', 'kite', 'ludo', 'paint'];

export function SearchOverlay() {
  const { panel, open } = useUi();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) && !useUi.getState().panel) { e.preventDefault(); open('search'); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);
  return (
    <Overlay open={panel === 'search'} onClose={() => open(null)} label="Search" from="top" className="max-h-dvh w-full overflow-y-auto rounded-b-[2.5rem] bg-cream pb-8">
      <SearchBody close={() => open(null)} />
    </Overlay>
  );
}

function SearchBody({ close }: { close: () => void }) {
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim());
  const go = useNavigate();
  const { data, isFetching } = useProducts({ q: q || undefined, limit: 6 });
  const items = data?.items ?? [];
  const none = q && !isFetching && !items.length;
  return (
    <div className="wrap pt-5 sm:pt-8">
      <form role="search" className="flex items-center gap-3" onSubmit={(e) => { e.preventDefault(); go(q ? `/shop?q=${encodeURIComponent(text.trim())}` : '/shop'); close(); }}>
        <label className="relative flex-1"><span className="sr-only">Search toys</span>
          <Search className="absolute top-1/2 left-5 size-6 -translate-y-1/2 text-teal" strokeWidth={3} aria-hidden />
          <input data-autofocus type="search" enterKeyHint="search" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder="What are we playing today?" className="h-16 w-full rounded-full border-[3px] border-teal bg-white pr-5 pl-14 text-lg font-bold outline-none focus:shadow-[0_0_0_5px_var(--color-teal-soft)] sm:h-20 sm:text-2xl" />
        </label>
        <CloseButton onClick={close} label="Close search" className="size-12" />
      </form>
      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <div>
          <p className="mb-3 font-extrabold">Popular searches</p>
          <div className="flex flex-wrap gap-2">{POPULAR.map((t) => <button key={t} type="button" onClick={() => setText(t)} className="min-h-11 rounded-full bg-white px-4 font-bold transition hover:bg-sun">{t}</button>)}</div>
          <p className="mt-6 mb-2 hidden font-extrabold lg:block">Categories</p>
          <ul className="hidden lg:block">{CATEGORIES.slice(0, 5).map((c) => <li key={c.slug}><Link onClick={close} to={`/shop?category=${c.slug}`} className="flex min-h-10 items-center font-semibold text-ink-2 hover:text-ink hover:underline">{c.name}</Link></li>)}</ul>
        </div>
        <div aria-live="polite">
          <p className="mb-3 font-extrabold">{none ? `Nothing found for “${q}”` : q ? `${data?.total ?? 0} toys found` : 'Loved right now'}</p>
          {none ? <p className="text-ink-2">Try a simpler word such as “car”, “bear” or “paint”.</p> : (
            <motion.ul key={q} variants={stagger(0.035)} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <motion.li key={p.slug} variants={riseIn}>
                  <Link to={`/product/${p.slug}`} onClick={close} className="group flex items-center gap-4 rounded-[1.75rem] bg-white p-3 transition hover:shadow-soft">
                    <span className={cn('grid size-20 shrink-0 place-items-center p-1.5', TINT[p.tint].soft)} style={{ clipPath: 'url(#s-squircle)' }}><img src={img.small(p.slug)} alt="" className="size-full object-contain transition-transform duration-300 group-hover:scale-110" /></span>
                    <span><span className="block leading-tight font-extrabold">{p.name}</span><span className="text-sm text-ink-2">{p.ageLabel}</span><span className="tnum block font-black">{money(p.price)}</span></span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </div>
      </div>
    </div>
  );
}
