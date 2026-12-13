// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL e BASE_PATH vêm do deploy (GitHub Pages). Sem eles: domínio próprio na raiz.
export default defineConfig({
  site: process.env.SITE_URL || 'https://jetcopa.com.br',
  base: process.env.BASE_PATH || '/',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
