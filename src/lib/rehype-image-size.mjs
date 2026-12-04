// Reads each local image's real size at build time, so article images can be
// laid out at their own shape instead of being cropped.
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const cache = new Map();
export async function imageSize(src) {
  if (!src || !src.startsWith('/')) return null;
  if (cache.has(src)) return cache.get(src);
  const file = path.join(process.cwd(), 'public', decodeURI(src));
  let size = null;
  if (fs.existsSync(file)) {
    try { const m = await sharp(file).metadata(); const o = (m.orientation ?? 1) >= 5; size = o ? { w: m.height, h: m.width } : { w: m.width, h: m.height }; } catch {}
  }
  cache.set(src, size);
  return size;
}

export default function rehypeImageSize() {
  return async (tree) => {
    const imgs = [];
    (function walk(n) { if (n.type === 'element' && n.tagName === 'img') imgs.push(n); (n.children || []).forEach(walk); })(tree);
    await Promise.all(imgs.map(async (img) => {
      const s = await imageSize(img.properties?.src);
      if (!s) return;
      img.properties.width = s.w;
      img.properties.height = s.h;
      img.properties.style = `--ar: ${(s.w / s.h).toFixed(4)}`;
      img.properties.loading = 'lazy';
      img.properties.decoding = 'async';
    }));
  };
}
