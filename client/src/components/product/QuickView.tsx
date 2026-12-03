import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useUi } from '@/store/ui';
import { useProduct } from '@/services/queries';
import { useBasket } from '@/lib/useBasket';
import { POLICY } from '@shared/pricing';
import type { Product } from '@shared/types';
import { cn, img, TINT } from '@/lib/utils';
import { Overlay } from '@/components/ui/Overlay';
import { CloseButton, LoadError, Price, Rating, Stepper } from '@/components/ui/Bits';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Shape } from '@/components/ui/Organic';
import { StockNote, WishButton } from './ProductCard';
import { Spin360 } from './Spin360';

export function QuickView() {
  const { quickView, quick } = useUi();
  return (
    <Overlay open={!!quickView} onClose={() => quick(null)} label="Quick view" className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-[2.5rem] bg-cream sm:rounded-[2.5rem]">
      {quickView && <Body slug={quickView} close={() => quick(null)} />}
    </Overlay>
  );
}

function Body({ slug, close }: { slug: string; close: () => void }) {
  const { data: p, error, refetch } = useProduct(slug);
  return (
    <>
      <CloseButton onClick={close} className="absolute top-4 right-4 z-10" />
      {p ? <Details p={p} close={close} /> : error ? <div className="p-10"><LoadError error={error} retry={refetch} /></div> : <div className="skeleton h-96" />}
    </>
  );
}

function Details({ p, close }: { p: Product; close: () => void }) {
  const [qty, setQty] = useState(1);
  const pic = useRef<HTMLDivElement>(null);
  const { addToCart } = useBasket();
  return (
    <div className="grid md:grid-cols-2">
      <div ref={pic} className={cn('relative grid place-items-center p-6 sm:p-10', TINT[p.tint].soft)}>
        <Shape name="splat" className="absolute inset-[9%] bg-white/55" />
        {p.spin ? <Spin360 slug={p.slug} name={p.name} className="aspect-square w-full max-w-80 md:max-w-none" /> : <img src={img.main(p.slug)} alt={p.name} width={1000} height={1000} className="relative aspect-square w-full max-w-72 object-contain md:max-w-none" />}
      </div>
      <div className="p-6 sm:p-10">
        <h2 className="display-md pr-12 text-teal">{p.name}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1"><Rating value={p.rating} count={p.reviewCount} /><StockNote stock={p.stock} /></div>
        <p className="mt-4 text-ink-2">{p.description}</p>
        <ul className="mt-4 space-y-1.5">{p.highlights.slice(0, 3).map((h) => <li key={h} className="flex gap-2 font-bold"><Check className="mt-1 size-4 shrink-0 text-lime-deep" strokeWidth={4} aria-hidden />{h}</li>)}</ul>
        <Price p={p} size="lg" className="mt-6" />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {p.stock > 0 && <Stepper value={qty} max={Math.min(p.stock, POLICY.maxQtyPerItem)} onChange={setQty} label="Quantity" />}
          <Button disabled={!p.stock} onClick={() => { if (addToCart(p, qty, pic.current)) close(); }} data-autofocus>{p.stock ? 'Add to cart' : 'Out of stock'}</Button>
          <WishButton p={p} className="size-12" />
        </div>
        <ButtonLink to={`/product/${p.slug}`} onClick={close} variant="ghost" size="sm" arrow className="mt-6">See full details</ButtonLink>
      </div>
    </div>
  );
}
