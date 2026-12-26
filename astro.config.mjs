import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Production site: https://mhyar-nsi.github.io/lithium/
export default defineConfig({
  site: 'https://mhyar-nsi.github.io',
  base: '/lithium',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
});
