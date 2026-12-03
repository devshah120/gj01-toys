import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CATEGORIES } from '@shared/catalog';
import { Cloud, DoodleField, Edge } from '@/components/ui/Organic';
import { LogoMark } from '@/components/ui/Logo';
import { CONTACT } from './nav';
import { NewsletterForm } from './NewsletterForm';

const COLS = [
  { title: 'Shop', links: [...CATEGORIES.slice(0, 5).map((c) => [c.name, `/shop?category=${c.slug}`]), ['New arrivals', '/shop?sort=newest'], ['Best sellers', '/shop?badge=Bestseller']] },
  { title: 'Help', links: [['Track an order', '/track'], ['Shipping & Returns', '/shipping-returns'], ['Questions', '/faq'], ['Contact us', '/contact'], ['Your account', '/account']] },
  { title: 'GJ01 TOYS', links: [['Our story', '/about'], ['Wishlist', '/wishlist'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms']] },
] as const;

/* Brand glyphs are not part of Lucide, so these are drawn here. Add profile URLs when the accounts exist. */
const SOCIAL = [
  { name: 'Instagram', href: 'https://www.instagram.com/', d: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="16.9" cy="7.1" r=".8" fill="currentColor" /></> },
  { name: 'Facebook', href: 'https://www.facebook.com/', d: <path d="M14.5 21v-8h3l.5-3.5h-3.5V7.6c0-1.1.5-1.9 2-1.9H18V2.9c-3.6-.7-7 .4-7 4.300v2.300H8V13h3v8" /> },
  { name: 'YouTube', href: 'https://www.youtube.com/', d: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.300v5.400l4.7-2.700z" fill="currentColor" /></> },
] as const;

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], [70, 0]);
  return (
    <footer ref={ref} className="relative mt-[clamp(11rem,24vw,23rem)] bg-lime text-lime">
      <Edge name="cloud" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-2.5rem)] z-[2] mx-auto flex max-w-[100rem] items-end justify-between px-[2vw] sm:bottom-[calc(100%-4rem)]" aria-hidden>
        <motion.img style={{ y }} src="/media/scenes/footer-left.webp" srcSet="/media/scenes/footer-left-sm.webp 820w, /media/scenes/footer-left.webp 1500w" sizes="36vw" alt="" loading="lazy" className="w-[min(44vw,33rem)]" />
        <motion.img style={{ y }} src="/media/scenes/footer-right.webp" srcSet="/media/scenes/footer-right-sm.webp 820w, /media/scenes/footer-right.webp 1600w" sizes="40vw" alt="" loading="lazy" className="w-[min(50vw,39rem)]" />
      </div>
      <div className="relative z-[3] overflow-hidden text-ink">
        <DoodleField className="text-ink/18" />
        <Cloud className="max-lg:hidden drift -left-16 top-[38%] w-44" /><Cloud className="max-lg:hidden drift -right-12 top-[16%] w-52" style={{ '--t': '21s' } as React.CSSProperties} />
        <div className="wrap relative pt-12 pb-32 sm:pt-16 lg:pb-10">
          <p aria-hidden className="toy-letters text-center font-display text-[18.500vw] leading-[0.95] select-none sm:text-[min(17vw,17rem)]">Play more</p>
          <div className="mt-16 grid gap-10 lg:grid-cols-[1.25fr_2fr]">
            <div>
              <LogoMark className="text-3xl" />
              <p className="mt-5 max-w-sm font-semibold">A toy shop where imagination meets creativity. Picked with care, priced fairly and packed for little hands to unwrap.</p>
              <address className="mt-5 space-y-1 font-bold not-italic">
                <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-2.5 hover:underline"><Mail className="size-5" aria-hidden />{CONTACT.email}</a>
                <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="flex min-h-11 items-center gap-2.5 hover:underline"><Phone className="size-5" aria-hidden />{CONTACT.phone}</a>
                <p className="flex min-h-11 items-center gap-2.5"><MapPin className="size-5" aria-hidden />{CONTACT.address}</p>
              </address>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
              {COLS.map((c) => (
                <nav key={c.title} aria-label={c.title}><h2 className="display-sm mb-3">{c.title}</h2>
                  <ul>{c.links.map(([t, to]) => <li key={t}><Link to={to} className="inline-flex min-h-10 items-center font-bold decoration-2 underline-offset-4 hover:underline">{t}</Link></li>)}</ul></nav>
              ))}
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-6 border-t-[2.500px] border-dashed border-ink/35 pt-7 lg:flex-row lg:items-end lg:justify-between">
            <NewsletterForm compact className="w-full max-w-md" />
            <ul className="flex gap-3">{SOCIAL.map((s) => <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.name} (opens in a new tab)`} className="grid size-12 place-items-center rounded-full bg-ink text-white transition duration-300 ease-(--ease-pop) hover:-translate-y-1 hover:-rotate-6 hover:bg-teal"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>{s.d}</svg></a></li>)}</ul>
            <p className="text-sm font-bold">© {new Date().getFullYear()} GJ01 TOYS. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
