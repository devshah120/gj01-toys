import type { Paged, Product, ProductQuery } from './types.js';

const SYNONYMS: Record<string, string[]> = {
  'building-blocks': ['block', 'blocks', 'bricks', 'lego'],
  'soft-toys': ['teddy', 'plush', 'stuffed', 'soft'],
  'remote-control': ['rc', 'remote', 'car', 'vehicle'],
  'puzzles-games': ['game', 'board', 'puzzle'],
  'creative-art': ['art', 'craft', 'paint', 'colour', 'color', 'drawing'],
  outdoor: ['sports', 'kite', 'garden'],
  baby: ['infant', 'newborn', 'bath', 'teether'],
  educational: ['learning', 'stem', 'counting', 'maths', 'music'],
};

/** Scores a product against a search phrase. 0 means no match. Every word must match somewhere. */
export function scoreProduct(p: Product, q: string): number {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const name = p.name.toLowerCase();
  const meta = [p.category.replace('-', ' '), p.brand, p.tagline, ...(SYNONYMS[p.category] ?? []), ...p.interests].join(' ').toLowerCase();
  const body = p.description.toLowerCase();
  let score = 0;
  for (const raw of words) {
    const w = raw.length > 3 && raw.endsWith('s') ? raw.slice(0, -1) : raw;
    if (name.startsWith(w)) score += 12;
    else if (name.includes(w)) score += 8;
    else if (meta.includes(w)) score += 4;
    else if (w.length > 2 && body.includes(w)) score += 1;
    else return 0;
  }
  return score;
}

export const discountOf = (p: Pick<Product, 'price' | 'mrp'>) => (p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0);

export function queryProducts(all: Product[], query: ProductQuery): Paged<Product> {
  const { q, category, brand, age, interest, badge, minPrice, maxPrice, inStock, sort = 'featured', page = 1, limit = 12 } = query;
  const scored = all
    .map((p) => ({ p, s: q ? scoreProduct(p, q) : 1 }))
    .filter(({ p, s }) =>
      s > 0 &&
      (!category?.length || category.includes(p.category)) &&
      (!brand?.length || brand.includes(p.brand)) &&
      (!age?.length || age.some((a) => p.ages.includes(a))) &&
      (!interest || p.interests.includes(interest)) &&
      (!badge || p.badges.includes(badge)) &&
      (minPrice === undefined || p.price >= minPrice) &&
      (maxPrice === undefined || p.price <= maxPrice) &&
      (!inStock || p.stock > 0));
  const popularity = (p: Product) => (p.badges.includes('Bestseller') ? 1000 : 0) + p.reviewCount;
  const by: Record<string, (a: Product, b: Product) => number> = {
    newest: (a, b) => b.addedAt - a.addedAt,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    discount: (a, b) => discountOf(b) - discountOf(a),
  };
  scored.sort((a, b) => (sort === 'featured' ? b.s - a.s || popularity(b.p) - popularity(a.p) : by[sort](a.p, b.p)));
  const total = scored.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  const current = Math.min(Math.max(1, page), pages);
  return { items: scored.slice((current - 1) * limit, current * limit).map(({ p }) => p), total, page: current, pages };
}
