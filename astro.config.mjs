import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://research.enemites.com',
  adapter: vercel(),
});
