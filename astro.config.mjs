// @ts-check
import { defineConfig } from 'astro/config';

// Sitio estático: `npm run build` genera la carpeta dist, que Wrangler publica.
export default defineConfig({
  output: 'static',
});
