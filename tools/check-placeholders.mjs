// Runs after every build. Finds text still in [square brackets] (content waiting
// to be confirmed), highlights it on the page so nobody misses it, and lists it in
// the build log. Once the site is on the real domain, any placeholder stops the
// deploy, so nothing unconfirmed can go live by accident.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const PLACEHOLDER = /\[[^\[\]<>{}]{2,400}\]/g;
const strict = process.env.PLACEHOLDER_STRICT === '1'
  || (process.env.CONTEXT === 'production' && /roxton\.group/.test(process.env.URL ?? ''));

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(DIST);

const found = [];
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const bodyStart = html.indexOf('<body');
  if (bodyStart < 0) continue;
  const head = html.slice(0, bodyStart);
  let body = html.slice(bodyStart);
  const page = '/' + path.relative(DIST, file).replace(/index\.html$/, '').replace(/\\/g, '/');
  // Only text between tags, never inside scripts or styles.
  body = body.replace(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)|>([^<]+)(?=<)/g, (m, skip, text) => {
    if (skip || !text || !PLACEHOLDER.test(text)) return m;
    PLACEHOLDER.lastIndex = 0;
    return '>' + text.replace(PLACEHOLDER, (t) => { found.push({ page, text: t }); return `<mark class="tbc" title="To confirm before launch">${t}</mark>`; });
  });
  fs.writeFileSync(file, head + body);
}

if (found.length) {
  const byPage = {};
  for (const f of found) (byPage[f.page] ??= []).push(f.text);
  console.log(`\n${found.length} placeholder(s) still to confirm:`);
  for (const [page, items] of Object.entries(byPage)) {
    console.log(`  ${page}`);
    for (const t of items) console.log(`    ${t.length > 110 ? t.slice(0, 107) + '...]' : t}`);
  }
  if (strict) {
    console.error('\nBuild stopped: placeholders must be filled in or removed before the site goes live on roxton.group.');
    process.exit(1);
  }
} else {
  console.log('No placeholders left.');
}
