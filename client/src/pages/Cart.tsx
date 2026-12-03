import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useManyProducts, useProducts } from '@/services/queries';
import { useShop } from '@/store/shop';
import { img, money, plural } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { FreeShipping, LineItem, useCart } from '@/components/layout/CartDrawer';
import { CouponBox, TotalsList } from '@/components/checkout/Summary';
import { ProductCard } from '@/components/product/ProductCard';
import { EmptyState } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { PageTop } from '@/components/ui/PageTop';

export default function Cart() {
  useSeo('Your cart', 'Review the toys in your cart.');
  const { cart, lines, totals, count, loading } = useCart();
  const go = useNavigate();
  const wishlist = useShop((s) => s.wishlist);
  const { data: best } = useProducts({ badge: 'Bestseller', limit: 12 });
  const { data: wished } = useManyProducts(wishlist.slice(0, 4));
  const over = lines.some((l) => l.line.qty > l.product.stock);
  const more = [...(wished ?? []), ...(best?.items ?? [])].filter((p, i, a) => p.stock > 0 && !cart.some((l) => l.slug === p.slug) && a.findIndex((x) => x.slug === p.slug) === i).slice(0, 4);
  return (
    <>
      <PageTop small tone="sun" edge="puffy" title="Your cart" crumbs={[['Cart']]} text={cart.length ? `${plural(count, 'item')}, ready to go home with you` : undefined} />
      <div className="wrap">
        {!cart.length ? <EmptyState title="Nothing in here yet" text="Barney is waiting by the door. So is everybody else." cta="Find a toy" to="/shop" image={img.cut('barney-the-teddy')} /> : (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem] xl:gap-14">
            {loading ? <div className="grid gap-4">{cart.map((l) => <div key={l.slug} className="skeleton h-40 rounded-card" />)}</div>
              : <ul className="grid gap-4"><AnimatePresence initial={false}>{lines.map((l) => <LineItem key={l.line.slug} {...l} big />)}</AnimatePresence></ul>}
            <aside aria-label="Order summary" className="rounded-[2.5rem] bg-white p-6 sm:p-8 lg:sticky lg:top-32">
              <FreeShipping subtotal={totals.subtotal} className="mb-7" />
              <CouponBox subtotal={totals.subtotal} />
              <div className="mt-6"><TotalsList t={totals} estimate /></div>
              {over && <p role="alert" className="mt-4 rounded-2xl bg-coral-soft p-3 text-sm font-bold text-coral-deep">One of your toys has less stock than you asked for. Lower the quantity to continue.</p>}
              <Button size="lg" arrow disabled={over || loading} className="mt-6 w-full" onClick={() => go('/checkout')}>Proceed to checkout</Button>
            </aside>
          </div>
        )}
        {more.length > 0 && <section className="pt-24"><h2 className="display-md text-teal">{cart.length ? 'Room for one more?' : 'A good place to start'}</h2><div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 lg:grid-cols-4">{more.map((p) => <ProductCard key={p.slug} p={p} />)}</div></section>}
      </div>
      {cart.length > 0 && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 rounded-t-[1.75rem] bg-white px-5 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgb(14_58_70/0.4)] lg:hidden"><p className="leading-tight font-bold">Total<b className="tnum block text-xl font-black">{money(totals.total)}</b></p><Button arrow disabled={over || loading} onClick={() => go('/checkout')}>Checkout</Button></div>}
    </>
  );
}
