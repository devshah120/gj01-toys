import { useEffect } from 'react';

const meta = (sel: string, make: () => HTMLElement, set: (e: HTMLElement) => void) => { let e = document.head.querySelector<HTMLElement>(sel); if (!e) { e = make(); document.head.append(e); } set(e); };

/** Title, description, canonical link and optional JSON-LD for a page. */
export function useSeo(title: string, description?: string, jsonLd?: object) {
  const ld = jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : '';
  useEffect(() => {
    document.title = title.includes('GJ01') ? title : `${title} | GJ01 TOYS`;
    if (description) for (const s of ['meta[name="description"]', 'meta[property="og:description"]']) document.head.querySelector(s)?.setAttribute('content', description);
    document.head.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    meta('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), (e) => e.setAttribute('href', location.origin + location.pathname));
    if (!ld) return;
    const s = Object.assign(document.createElement('script'), { type: 'application/ld+json', textContent: ld });
    document.head.append(s);
    return () => s.remove();
  }, [title, description, ld]);
}
