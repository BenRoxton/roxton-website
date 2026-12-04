import { defineConfig } from 'astro/config';
import rehypeImageSize from './src/lib/rehype-image-size.mjs';

export default defineConfig({
  site: 'https://www.roxton.group',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: { rehypePlugins: [rehypeImageSize] },
});
