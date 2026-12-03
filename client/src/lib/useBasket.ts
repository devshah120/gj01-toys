import { useCallback } from 'react';
import type { Product } from '@shared/types';
import { useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { img } from './utils';

/** Sends a copy of the toy hopping into the cart button. */
function fly(from: HTMLElement | null | undefined, slug: string) {
  const to = [...document.querySelectorAll<HTMLElement>('[data-cart-target]')].find((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed');
  if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const size = Math.min(a.width, 190);
  const el = Object.assign(new Image(), { src: img.small(slug), alt: '' });
  Object.assign(el.style, { position: 'fixed', zIndex: '80', pointerEvents: 'none', width: `${size}px`, left: `${a.left + (a.width - size) / 2}px`, top: `${a.top + (a.height - size) / 2}px` });
  document.body.append(el);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  el.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: `translate(${dx * 0.45}px, ${Math.min(dy, 0) * 0.6 - 90}px) scale(.75) rotate(14deg)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(40deg)`, opacity: 0.6 },
  ], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' }).onfinish = () => {
    el.remove();
    to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-10deg)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  };
}

export function useBasket() {
  const add = useShop((s) => s.add);
  const toggle = useShop((s) => s.toggleWish);
  const { toast, open } = useUi.getState();
  const addToCart = useCallback((p: Product, qty = 1, from?: HTMLElement | null) => {
    if (p.stock < 1) { toast({ text: `${p.name} is out of stock right now.`, tone: 'bad' }); return 0; }
    const n = add(p, qty);
    if (!n) toast({ text: `That is all we can add of ${p.name}.`, tone: 'bad' });
    else { fly(from, p.slug); toast({ text: `${p.name} is in your cart`, image: img.small(p.slug), action: { label: 'View', run: () => open('cart') } }); }
    return n;
  }, [add, toast, open]);
  const wish = useCallback((p: Product) => {
    const on = toggle(p.slug);
    toast({ text: on ? `${p.name} saved to your wishlist` : `${p.name} removed from your wishlist`, tone: 'info' });
  }, [toggle, toast]);
  return { addToCart, wish };
}
