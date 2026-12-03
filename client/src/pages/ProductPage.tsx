import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, Check, Maximize2, RotateCcw, Rotate3d, ShoppingBag, Truck } from 'lucide-react';
import { CATEGORIES, DEMO_REVIEWS, GENERIC_DEMO_REVIEWS } from '@shared/catalog';
import { POLICY } from '@shared/pricing';
import type { Product, Review } from '@shared/types';
import { useManyProducts, useProduct, useProducts } from '@/services/queries';
import { useShop } from '@/store/shop';
import { useBasket } from '@/lib/useBasket';
import { useSeo } from '@/lib/useSeo';
import { cn, img, money, shortDate, TINT } from '@/lib/utils';
import { inView, stagger } from '@/lib/motion';
import { ProductCard, StockNote, WishButton } from '@/components/product/ProductCard';
import { Spin360 } from '@/components/product/Spin360';
import { BadgeTag, CloseButton, EmptyState, LoadError, Price, Rating, Stepper } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { Cloud, DoodleField, Edge, Shape, ShapeLine } from '@/components/ui/Organic';
import { Overlay } from '@/components/ui/Overlay';
import { Crumbs } from '@/components/ui/PageTop';

type View = { id: string; label: string; src?: string };

function Gallery({ p, picRef }: { p: Product; picRef: React.RefObject<HTMLDivElement | null> }) {
  const views: View[] = [{ id: 'main', label: 'Front view', src: img.main(p.slug) }, ...(p.spin ? [{ id: 'spin', label: '360 degree view' }] : []), { id: 'side', label: 'Side view', src: img.side(p.slug) }, { id: 'close', label: 'Close-up', src: img.close(p.slug) }];
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const v = views[i];
  const move = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); };
  return (
    <div>
      <div ref={picRef} className="relative">
        <ShapeLine name="wavy" width={2.5} className="inset-0 size-full scale-[1.025] text-white" />
        <Shape name="wavy" className="relative aspect-square overflow-hidden bg-cream">
          <div aria-hidden className={cn('absolute inset-[10%] rounded-full', TINT[p.tint].soft)} />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={p.slug + v.id} className="absolute inset-0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
              {v.src ? (
                <motion.div className="size-full touch-pan-y" onPointerMove={move} onPointerLeave={() => setZoom(null)} drag={zoom ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2}
                  onDragEnd={(_, d) => { if (Math.abs(d.offset.x) > 60) setI((n) => (n + (d.offset.x < 0 ? 1 : -1) + views.length) % views.length); }}>
                  <img src={v.src} srcSet={v.id === 'main' ? img.set(p.slug) : undefined} sizes="(min-width:1024px) 44vw, 92vw" alt={`${p.name}, ${v.label.toLowerCase()}`} width={1000} height={1000} draggable={false} fetchPriority={i === 0 ? 'high' : 'auto'}
                    className="size-full object-contain p-[4%] transition-transform duration-200 ease-out" style={zoom ? { transform: 'scale(2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
                </motion.div>
              ) : <Spin360 slug={p.slug} name={p.name} className="size-full p-[4%]" />}
            </motion.div>
          </AnimatePresence>
        </Shape>
        <div className="pointer-events-none absolute top-[5%] left-[5%] flex flex-col items-start gap-2">{p.badges.map((b, k) => <span key={b} style={{ rotate: k ? '3deg' : '-5deg' }}><BadgeTag className="px-3.5 py-1.5 text-sm">{b}</BadgeTag></span>)}</div>
        {v.src && <button type="button" onClick={() => setFull(true)} aria-label="Open full-size picture" className="absolute right-[5%] bottom-[5%] grid size-12 place-items-center rounded-full bg-white shadow-soft transition hover:scale-110 hover:bg-sun"><Maximize2 className="size-5" strokeWidth={2.8} /></button>}
      </div>
      <div className="mt-5 flex justify-center gap-2 sm:gap-3" role="group" aria-label="Pictures">
        {views.map((x, k) => (
          <button key={x.id} type="button" aria-label={x.label} aria-pressed={k === i} onClick={() => setI(k)} className={cn('relative grid size-[4.5rem] place-items-center overflow-hidden rounded-[1.4rem] border-[3px] bg-white transition max-[360px]:size-16 sm:size-20', k === i ? 'border-ink' : 'border-transparent hover:border-ink/30')}>
            {x.src ? <img src={x.id === 'main' ? img.small(p.slug) : x.src} alt="" loading="lazy" className="size-full object-contain p-1" /> : <span className="flex flex-col items-center text-xs font-black"><Rotate3d className="size-7 text-teal" aria-hidden />360°</span>}
          </button>
        ))}
      </div>
      <Overlay open={full} onClose={() => setFull(false)} label={`${p.name}, full size`} className="relative max-h-[92dvh] w-full max-w-4xl overflow-auto rounded-t-[2.5rem] bg-cream sm:rounded-[2.5rem]">
        <CloseButton onClick={() => setFull(false)} className="sticky top-4 float-right mr-4" /><img src={v.src} alt={`${p.name}, ${v.label.toLowerCase()}`} className="mx-auto w-full max-w-[52rem]" />
      </Overlay>
    </div>
  );
}

function BuyBar({ p, qty, buyNow }: { p: Product; qty: number; buyNow: () => void }) {
  const { addToCart } = useBasket();
  if (!p.stock) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 rounded-t-[1.75rem] bg-white px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgb(14_58_70/0.4)] lg:hidden">
      <span className="tnum mr-auto text-xl leading-tight font-black">{money(p.price * qty)}</span>
      <Button variant="ink" size="sm" className="px-4" onClick={() => addToCart(p, qty)} icon={<ShoppingBag className="size-5" aria-hidden />}>Add</Button><Button size="sm" onClick={buyNow}>Buy now</Button>
    </div>
  );
}

function Reviews({ p }: { p: Product }) {
  const list: Review[] = [...DEMO_REVIEWS.filter((r) => r.product === p.slug), ...GENERIC_DEMO_REVIEWS];
  return (
    <section aria-labelledby="rev" className="wrap grid gap-10 pt-24 lg:grid-cols-[20rem_1fr]">
      <div>
        <h2 id="rev" className="display-md text-teal">What families say</h2>
        <p className="tnum mt-5 font-display text-8xl leading-none">{p.rating.toFixed(1)}</p>
        <Rating value={p.rating} count={p.reviewCount} size="size-6" className="mt-2" />
        <p className="mt-5 rounded-2xl bg-sun-soft p-4 text-sm font-bold">Demo content. Ratings and reviews here are samples until real customers write their own.</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2">
        {list.slice(0, 4).map((r, i) => (
          <li key={r.id} className={cn('rounded-[2.25rem] bg-white p-7', i % 2 === 1 && 'sm:mt-10')}><Rating value={r.rating} /><h3 className="display-sm mt-3">{r.title}</h3><p className="mt-2 text-ink-2">{r.body}</p><p className="mt-4 text-sm font-extrabold">{r.name} <span className="font-semibold text-ink-2">(demo), {shortDate(r.date)}</span></p></li>
        ))}
      </ul>
    </section>
  );
}

function Row({ title, items }: { title: string; items: Product[] }) {
  if (!items.length) return null;
  return (
    <section className="wrap pt-24"><h2 className="display-md text-teal">{title}</h2>
      <motion.div variants={stagger(0.06)} initial="hidden" whileInView="show" viewport={inView} className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 lg:grid-cols-4">{items.slice(0, 4).map((x) => <ProductCard key={x.slug} p={x} />)}</motion.div></section>
  );
}

function Details({ p }: { p: Product }) {
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'about' | 'specs' | 'delivery'>('about');
  const pic = useRef<HTMLDivElement>(null);
  const go = useNavigate();
  const { addToCart } = useBasket();
  const inCart = useShop((s) => s.cart.find((l) => l.slug === p.slug)?.qty ?? 0);
  const recentSlugs = useShop((s) => s.recent).filter((s) => s !== p.slug).slice(0, 4);
  const view = useShop((s) => s.view);
  useEffect(() => view(p.slug), [p.slug, view]);
  const cat = CATEGORIES.find((c) => c.slug === p.category)!;
  const { data: same } = useProducts({ category: [p.category], limit: 8 });
  const { data: kin } = useProducts({ interest: p.interests[0], limit: 8 });
  const { data: recent } = useManyProducts(recentSlugs);
  const related = [...(same?.items ?? []), ...(kin?.items ?? [])].filter((x, i, a) => x.slug !== p.slug && a.findIndex((y) => y.slug === x.slug) === i);
  const max = Math.min(p.stock, POLICY.maxQtyPerItem);
  const buyNow = () => { if (inCart || addToCart(p, qty, pic.current)) go('/checkout'); };
  useSeo(p.name, `${p.tagline}. ${p.description}`, {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, sku: p.slug, image: [location.origin + img.main(p.slug), location.origin + img.side(p.slug)], brand: { '@type': 'Brand', name: p.brand },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, url: location.href, availability: `https://schema.org/${p.stock ? 'InStock' : 'OutOfStock'}` },
  });
  const TABS = [['about', 'About'], ['specs', 'Details'], ['delivery', 'Delivery']] as const;
  return (
    <>
      <div className={cn('relative', TINT[p.tint].solid)}>
        <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/40" /><Cloud className="drift top-[18%] -left-20 w-56" /><Cloud className="drift -right-20 bottom-[8%] w-64" /></div>
        <div className="wrap relative grid items-start gap-10 pt-24 pb-10 sm:pt-32 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-32"><Crumbs items={[['Shop', '/shop'], [cat.name, `/shop?category=${cat.slug}`], [p.name]]} className={cn('mb-3', p.tint === 'teal' && 'text-white')} /><Gallery key={p.slug} p={p} picRef={pic} /></div>
          <div className="rounded-[2.75rem] bg-white p-6 sm:p-10 lg:mt-12">
            <p className="font-extrabold text-teal">{p.brand}</p>
            <h1 className="display-lg mt-1 text-[clamp(2.3rem,4.4vw,4rem)]">{p.name}</h1>
            <p className="mt-3 text-lg font-bold text-ink-2">{p.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1"><Rating value={p.rating} count={p.reviewCount} size="size-5" /><span className="rounded-full bg-sun-soft px-3 py-1 text-sm font-extrabold">Age: {p.ageLabel}</span></div>
            <div className="mt-6 border-y-2 border-dashed border-sand py-5"><Price p={p} size="lg" /><p className="mt-1 flex flex-wrap gap-x-4 text-sm text-ink-2"><span>Price includes all taxes</span><StockNote stock={p.stock} /></p></div>
            {p.stock > 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Stepper value={Math.min(qty, max)} max={max} onChange={setQty} label="Quantity" />
                <Button variant="ink" size="lg" className="flex-1" onClick={() => addToCart(p, qty, pic.current)} icon={<ShoppingBag className="size-5" aria-hidden />}>Add to cart</Button><WishButton p={p} className="size-14" />
                <Button size="lg" className="w-full" onClick={buyNow}>Buy now</Button>
              </div>
            ) : <div className="mt-6 flex items-center gap-4 rounded-3xl bg-coral-soft p-5"><p className="flex-1 font-bold">This one has sold out. Save it to your wishlist so you can find it again.</p><WishButton p={p} className="size-14" /></div>}
            <ul className="mt-7 grid gap-3 text-sm font-bold sm:grid-cols-3">
              {[[Truck, `Free delivery over ${money(POLICY.freeShippingOver)}`], [Banknote, 'Cash on delivery'], [RotateCcw, 'Help with returns']].map(([I, t]) => { const Icon = I as typeof Truck; return <li key={t as string} className="flex items-center gap-2.5 sm:flex-col sm:items-start"><Icon className="size-6 shrink-0 text-teal" aria-hidden />{t as string}</li>; })}
            </ul>
            <div role="tablist" aria-label="Product information" className="mt-8 flex gap-1 rounded-full bg-cream p-1.5">
              {TABS.map(([id, l], i) => <button key={id} id={`t-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="t-panel" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)} onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = TABS[(i + d + 3) % 3][0]; setTab(n); document.getElementById(`t-${n}`)?.focus(); } }} className="relative min-h-11 flex-1 rounded-full font-extrabold">{tab === id && <motion.span layoutId="pdp-tab" className="absolute inset-0 rounded-full bg-sun" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}<span className="relative">{l}</span></button>)}
            </div>
            <div id="t-panel" role="tabpanel" aria-labelledby={`t-${tab}`} className="min-h-56 pt-6">
              {tab === 'about' && <><p className="text-ink-2">{p.description}</p><ul className="mt-5 space-y-2.5">{p.highlights.map((h) => <li key={h} className="flex gap-3 font-bold"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-lime"><Check className="size-4" strokeWidth={4} aria-hidden /></span>{h}</li>)}</ul></>}
              {tab === 'specs' && <dl className="divide-y-2 divide-dashed divide-sand">{Object.entries(p.specs).map(([k, v]) => <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3"><dt className="font-extrabold">{k}</dt><dd className="text-ink-2">{v}</dd></div>)}</dl>}
              {tab === 'delivery' && <div className="space-y-3 text-ink-2"><p>Delivery is free on orders over {money(POLICY.freeShippingOver)} and {money(POLICY.shippingFee)} below that. Cash on delivery adds {money(POLICY.codFee)} and is available up to {money(POLICY.codLimit)}.</p><p>If something arrives damaged or is not right, contact us with your order number and a photo, and we will help you sort it out.</p></div>}
            </div>
          </div>
        </div>
        <div className={TINT[p.tint].solid.replace('bg-', 'text-')}><Edge name="cloud" side="bottom" /></div>
      </div>
      <Reviews p={p} />
      <Row title="Plays well with" items={related} />
      <Row title="You were just looking at" items={recentSlugs.flatMap((s) => recent?.find((x) => x.slug === s) ?? [])} />
      <BuyBar p={p} qty={qty} buyNow={buyNow} />
      {/* literal class names for Tailwind: text-lime text-orange text-teal text-coral text-sun text-sky */}
    </>
  );
}

export default function ProductPage() {
  const { slug = '' } = useParams();
  const { data, error, refetch } = useProduct(slug);
  if (data) return <Details key={data.slug} p={data} />;
  if (error) return <div className="pt-36">{(error as { status?: number }).status === 404 ? <EmptyState title="We cannot find that toy" text="It may have rolled under the sofa. The rest of the toy box is right this way." cta="Browse all toys" to="/shop" /> : <LoadError error={error} retry={refetch} />}</div>;
  return <div className="wrap grid gap-12 pt-36 lg:grid-cols-2" role="status" aria-label="Loading"><div className="skeleton aspect-square rounded-card" /><div className="space-y-5 pt-10">{['w-1/3 h-6', 'w-4/5 h-16', 'w-2/3 h-6', 'w-1/2 h-12', 'w-full h-14', 'w-full h-40'].map((c) => <div key={c} className={cn('skeleton rounded-2xl', c)} />)}</div></div>;
}
