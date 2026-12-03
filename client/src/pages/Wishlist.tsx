import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useManyProducts } from '@/services/queries';
import { useShop } from '@/store/shop';
import { useUi } from '@/store/ui';
import { img, plural } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { ProductCard } from '@/components/product/ProductCard';
import { CardSkeleton, EmptyState, LoadError } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { PageTop } from '@/components/ui/PageTop';

export default function Wishlist() {
  useSeo('Wishlist', 'Toys you have saved for later.');
  const { wishlist, add } = useShop();
  const { data, isLoading, error, refetch } = useManyProducts(wishlist);
  const items = wishlist.flatMap((s) => data?.find((p) => p.slug === s) ?? []);
  const ready = items.filter((p) => p.stock > 0);
  const addAll = () => {
    const n = ready.filter((p) => add(p)).length;
    const { toast, open } = useUi.getState();
    toast(n ? { text: `${plural(n, 'toy')} added to your cart`, action: { label: 'View', run: () => open('cart') } } : { text: 'Those are already in your cart.', tone: 'info' });
  };
  return (
    <>
      <PageTop small tone="coral" edge="scallop" title="Your wishlist" crumbs={[['Wishlist']]} text={wishlist.length ? `${plural(wishlist.length, 'toy')} saved on this device. Birthdays sorted.` : undefined} />
      <div className="wrap">
        {!wishlist.length ? <EmptyState title="No favourites yet" text="Tap the heart on any toy and it will wait for you here." cta="Go exploring" to="/shop" image={img.cut('clover-the-bunny')} />
          : error ? <LoadError error={error} retry={refetch} />
            : isLoading ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 lg:grid-cols-4">{wishlist.map((s) => <CardSkeleton key={s} />)}</div>
              : <>
                {ready.length > 1 && <div className="mb-8 flex justify-end"><Button variant="ink" onClick={addAll} icon={<ShoppingBag className="size-5" aria-hidden />}>Add all to cart</Button></div>}
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 lg:grid-cols-4"><AnimatePresence mode="popLayout">{items.map((p) => <motion.div key={p.slug} layout initial="hidden" animate="show" exit={{ opacity: 0, scale: 0.7 }}><ProductCard p={p} /></motion.div>)}</AnimatePresence></div>
              </>}
      </div>
    </>
  );
}
