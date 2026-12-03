import { useSeo } from '@/lib/useSeo';
import { Hero } from '@/components/home/Hero';
import { Categories } from '@/components/home/Categories';
import { BestSellers } from '@/components/home/BestSellers';
import { Story } from '@/components/home/Story';
import { Interests } from '@/components/home/Interests';
import { WhyParents } from '@/components/home/WhyParents';
import { Promo } from '@/components/home/Promo';
import { Testimonials } from '@/components/home/Testimonials';
import { Newsletter } from '@/components/home/Newsletter';

export default function Home() {
  useSeo('GJ01 TOYS | Big imagination. Little adventures.', 'Discover toys that inspire creativity, spark imagination, and turn every little moment into a big adventure. Educational toys, blocks, teddies, remote control toys and more.', {
    '@context': 'https://schema.org', '@type': 'ToyStore', name: 'GJ01 TOYS', url: location.origin, logo: `${location.origin}/favicon.svg`, areaServed: 'IN', address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
  });
  return (<><Hero /><Categories /><BestSellers /><Story /><Interests /><WhyParents /><Promo /><Testimonials /><Newsletter /></>);
}
