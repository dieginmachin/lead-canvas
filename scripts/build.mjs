// Builds every lead (or one) into docs/<slug>/ for GitHub Pages.
// Usage:
//   node scripts/build.mjs              build all leads
//   node scripts/build.mjs mel-bros     build one lead
//   node scripts/build.mjs mel-bros --inline   also write dist/<slug>.html with images embedded (one file, for a Claude artifact)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'canvas.config.json'), 'utf8'));
const args = process.argv.slice(2);
const inline = args.includes('--inline');
const only = args.find((a) => !a.startsWith('--'));

const tpl = readFileSync(join(root, 'template/canvas.html'), 'utf8');
const css = readFileSync(join(root, 'template/canvas.css'), 'utf8') + '\n' + readFileSync(join(root, 'template/intro.css'), 'utf8') + '\n' + readFileSync(join(root, 'template/designs.css'), 'utf8');
const js = readFileSync(join(root, 'template/designs.js'), 'utf8') + '\n' + readFileSync(join(root, 'template/intro.js'), 'utf8') + '\n' + readFileSync(join(root, 'template/canvas.js'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };

function validate(d, slug) {
  const need = ['slug', 'brand', 'cta', 'products', 'diagnosis', 'flows', 'calendar', 'designs', 'klaviyo', 'plan', 'next'];
  const miss = need.filter((k) => d[k] == null);
  if (miss.length) throw new Error(`${slug}: lead.json is missing ${miss.join(', ')}`);
  const ids = new Set(Object.keys(d.products));
  const refs = [];
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'products' && Array.isArray(v)) refs.push(...v); else if (k === 'img' && typeof v === 'string' && !v.includes('/')) refs.push(v); else walk(v); } };
  walk({ ...d, products: undefined });
  const bad = refs.filter((r) => !ids.has(r));
  if (bad.length) throw new Error(`${slug}: unknown product ids: ${[...new Set(bad)].join(', ')}`);
  const kf = d.flows[d.klaviyo.flow || 0];
  if (!kf || kf.locked) throw new Error(`${slug}: klaviyo.flow must point to an unlocked flow`);
}

function page(d, imgUrl) {
  const data = JSON.parse(JSON.stringify(d));
  const fix = (p) => (typeof p === 'string' && p.startsWith('img/') ? imgUrl(p) : p);
  data.brand.logo = fix(data.brand.logo);
  for (const p of Object.values(data.products)) p.img = fix(p.img);
  if (data.audit) data.audit.image = fix(data.audit.image);
  for (const x of data.designs || []) if (x.src) x.src = fix(x.src);
  const base = (cfg.baseUrl || '').replace(/\/$/, '');
  const url = `${base}/${d.slug}/`;
  const og = base ? [
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(d.title)}">`,
    `<meta property="og:description" content="${esc(d.description || '')}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(url)}shots/overview.jpg">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n') : '';
  return tpl
    .replace('{{TITLE}}', esc(d.title))
    .replace('{{DESCRIPTION}}', esc(d.description || ''))
    .replace('{{OG}}', og)
    .replace('{{CSS}}', () => css)
    .replace('{{DATA}}', () => JSON.stringify(data).replace(/</g, '\\u003c'))
    .replace('{{STUDIO}}', () => JSON.stringify(cfg.studio || { name: cfg.studioName || 'Email Studio' }).replace(/</g, '\\u003c'))
    .replace('{{JS}}', () => js);
}

const leadsDir = join(root, 'leads');
const slugs = readdirSync(leadsDir).filter((s) => !s.startsWith('_') && statSync(join(leadsDir, s)).isDirectory() && existsSync(join(leadsDir, s, 'lead.json')));
const todo = only ? [only] : slugs;
for (const slug of todo) {
  const dir = join(leadsDir, slug);
  const d = JSON.parse(readFileSync(join(dir, 'lead.json'), 'utf8'));
  validate(d, slug);
  const out = join(root, 'docs', slug);
  mkdirSync(join(out, 'img'), { recursive: true });
  if (existsSync(join(dir, 'img'))) for (const f of readdirSync(join(dir, 'img'))) copyFileSync(join(dir, 'img', f), join(out, 'img', f));
  writeFileSync(join(out, 'index.html'), '<!doctype html>\n<html lang="' + (d.lang || 'es') + '">\n' + page(d, (p) => p) + '\n</html>\n');
  console.log(`built docs/${slug}/index.html`);
  if (inline) {
    const cache = {};
    const data64 = (p) => (cache[p] ||= `data:${MIME[extname(p).toLowerCase()] || 'application/octet-stream'};base64,${readFileSync(join(dir, p)).toString('base64')}`);
    mkdirSync(join(root, 'dist'), { recursive: true });
    writeFileSync(join(root, 'dist', slug + '.html'), page(d, data64));
    console.log(`built dist/${slug}.html (single file)`);
  }
}
// Landing page: no list of leads, so prospects never see each other.
writeFileSync(join(root, 'docs', 'index.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email Studio</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1e1e1e;color:#ececec;font:16px/1.5 system-ui,sans-serif;padding:24px}a{color:#0d99ff}</style><main><h1 style="margin:0 0 8px;font-size:22px">Email Studio</h1><p style="margin:0;color:#9b9b9b">Estrategias de email hechas a la medida. <a href="${esc(cfg.ctaUrl || '#')}">Agenda una llamada</a>.</p></main></html>\n`);
writeFileSync(join(root, 'docs', '.nojekyll'), '');
