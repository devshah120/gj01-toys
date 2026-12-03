import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { CATEGORIES, PRODUCTS } from '../shared/catalog';

/** Writes robots.txt, and sitemap.xml once the public address is known. */
function crawlers(site: string): Plugin {
  return {
    name: 'gj01-crawlers', apply: 'build',
    generateBundle() {
      const hidden = ['/cart', '/checkout', '/account', '/order/', '/wishlist'].map((p) => `Disallow: ${p}`).join(String.fromCharCode(10));
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *
${hidden}
${site ? `Sitemap: ${site}/sitemap.xml
` : ''}` });
      if (!site) return;
      const paths = ['/', '/shop', '/about', '/contact', '/faq', '/shipping-returns', '/privacy', '/terms', ...CATEGORIES.map((c) => `/shop?category=${c.slug}`), ...PRODUCTS.map((p) => `/product/${p.slug}`)];
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${site}${p}</loc></url>`).join(String.fromCharCode(10))}
</urlset>
` });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), crawlers(loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_').VITE_SITE_URL?.replace(/\/$/, '') ?? '')],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    fs: { allow: ['..'] },
    proxy: { '/api': { target: process.env.API_ORIGIN ?? 'http://localhost:4000', changeOrigin: true } },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          data: ['@tanstack/react-query', 'zustand'],
          forms: ['react-hook-form', 'zod', '@hookform/resolvers'],
        },
      },
    },
  },
}));
