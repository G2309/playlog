import { defineConfig } from 'astro/config';
import { site, base } from './src/config.js';

export default defineConfig({
  site,
  base,
  output: 'static'
});
