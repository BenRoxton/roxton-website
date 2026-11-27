import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.roxton.group',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
