import { Component, lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUi } from '@/store/ui';
import { glide } from '@/lib/motion';
import { ShapeDefs } from '@/components/ui/Organic';
import { Toasts } from '@/components/ui/Toasts';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { BottomNav, MobileMenu } from '@/components/layout/MobileMenu';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { SearchOverlay } from '@/components/layout/SearchOverlay';
import { QuickView } from '@/components/product/QuickView';
import Home from '@/pages/Home';

const Shop = lazy(() => import('@/pages/Shop'));
const ProductPage = lazy(() => import('@/pages/ProductPage'));
const Cart = lazy(() => import('@/pages/Cart'));
const Checkout = lazy(() => import('@/pages/Checkout'));
const OrderPage = lazy(() => import('@/pages/OrderPage'));
const Track = lazy(() => import('@/pages/Track'));
const Wishlist = lazy(() => import('@/pages/Wishlist'));
const Account = lazy(() => import('@/pages/Account'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const Info = lazy(() => import('@/pages/Info'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const Loading = () => (
  <div role="status" aria-label="Loading" className="grid min-h-[80svh] place-items-center">
    <div className="text-center"><div className="relative mx-auto h-16 w-56 overflow-hidden"><img src="/media/scenes/auto-side.webp" alt="" className="absolute bottom-1 left-0 w-14" style={{ animation: 'ride 1.1s ease-in-out infinite alternate' }} /><div className="absolute inset-x-0 bottom-0 border-b-4 border-dashed border-ink/25" /></div><p className="mt-3 font-extrabold">On the way</p></div>
  </div>
);

class Boundary extends Component<{ children: ReactNode; at: string }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  componentDidUpdate(prev: { at: string }) { if (prev.at !== this.props.at && this.state.bad) this.setState({ bad: false }); }
  render() {
    if (!this.state.bad) return this.props.children;
    return (
      <div role="alert" className="wrap grid min-h-[80svh] place-items-center text-center"><div><h1 className="display-lg text-teal">A block fell over</h1><p className="my-5 text-lg text-ink-2">This page hit a problem. Your cart is safe.</p><button type="button" onClick={() => location.reload()} className="min-h-12 rounded-full bg-sun px-7 font-extrabold shadow-[0_5px_0_#d99a00]">Reload the page</button></div></div>
    );
  }
}

/** New page: start at the top and hand focus to the content. Back button: let the browser restore the position. */
function usePageChange(main: React.RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const type = useNavigationType();
  const first = useRef(true);
  useEffect(() => {
    useUi.setState({ panel: null, quickView: null });
    if (first.current) { first.current = false; return; }
    if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
    main.current?.focus({ preventScroll: true });
  }, [pathname, type, main]);
}

export function App() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  usePageChange(main);
  return (
    <>
      <a href="#main" className="fixed top-2 left-2 z-[90] -translate-y-24 rounded-full bg-ink px-5 py-3 font-extrabold text-white focus:translate-y-0">Skip to content</a>
      <ShapeDefs />
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Boundary at={pathname}>
          <Suspense fallback={<Loading />}>
            <motion.div key={pathname.startsWith('/account') ? '/account' : pathname} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={glide}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:slug" element={<ProductPage />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order/:id" element={<OrderPage />} />
                <Route path="/track" element={<Track />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/account/*" element={<Account />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                {['faq', 'privacy', 'terms', 'shipping-returns'].map((p) => <Route key={p} path={`/${p}`} element={<Info page={p} />} />)}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </Suspense>
        </Boundary>
      </main>
      <Footer />
      <BottomNav /><CartDrawer /><SearchOverlay /><MobileMenu /><QuickView /><Toasts />
    </>
  );
}
