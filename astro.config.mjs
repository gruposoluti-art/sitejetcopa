// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL e BASE_PATH vêm do deploy (GitHub Pages). Sem eles: domínio próprio na raiz.
export default defineConfig({
  site: process.env.SITE_URL || 'https://jetcopa.com.br',
  base: process.env.BASE_PATH || '/',
  // ARTEFATO=1: páginas como arquivos (reservas.html), para a prévia publicada fora do GitHub Pages
  build: { format: process.env.ARTEFATO ? 'file' : 'directory' },
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
