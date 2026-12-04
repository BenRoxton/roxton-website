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

// Where to aim a crop. Face positions come from tools/detect-faces.py; photos
// without one fall back to the upper third for portraits (where heads usually
// are) and the centre for everything else. An explicit position always wins.
let focalPoints = null;
function focalFor(src) {
  if (!focalPoints) {
    try { focalPoints = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'focal-points.json'), 'utf8')); }
    catch { focalPoints = {}; }
  }
  return focalPoints[src] ?? null;
}

const clamp = (n) => Math.min(100, Math.max(0, n));
// Converts a focal point into a CSS object-position that keeps it centred in a
// box of the given width/height ratio when the image is cropped to cover it.
export async function cropPosition(src, boxAspect, explicit) {
  if (explicit) return explicit;
  const size = await imageSize(src);
  if (!size) return 'center 50%';
  const a = size.w / size.h;
  const f = focalFor(src) ?? { x: 0.5, y: a < 1 ? 0.3 : 0.5 };
  let x = 50, y = 50;
  if (a < boxAspect) y = clamp(((f.y / a - 1 / (2 * boxAspect)) / (1 / a - 1 / boxAspect)) * 100);
  else if (a > boxAspect) x = clamp(((f.x * a - boxAspect / 2) / (a - boxAspect)) * 100);
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}
