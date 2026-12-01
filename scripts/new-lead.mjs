// Starts a new lead from the example (Mel Bros) so every field is already there to replace.
// Usage: node scripts/new-lead.mjs <slug> "<Brand name>" <domain>
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [slug, name, domain] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug)) { console.error('Usage: node scripts/new-lead.mjs <slug> "<Brand name>" <domain>   (slug: lowercase, numbers and dashes)'); process.exit(1); }
const dir = join(root, 'leads', slug);
if (existsSync(join(dir, 'lead.json'))) { console.error(`leads/${slug}/lead.json already exists`); process.exit(1); }
mkdirSync(join(dir, 'img'), { recursive: true });
const ex = JSON.parse(readFileSync(join(root, 'leads', 'mel-bros', 'lead.json'), 'utf8'));
ex.slug = slug;
if (name) { ex.brand.name = name; ex.title = `${name} · Estrategia de email`; }
if (domain) ex.brand.domain = domain;
ex._todo = 'Every value below is from the Mel Bros example. Replace all of it with this lead\'s real data (see SCHEMA.md), then delete this line.';
writeFileSync(join(dir, 'lead.json'), JSON.stringify(ex, null, 2) + '\n');
// Placeholder images so the first build works; replace them with the lead's real ones.
for (const f of ['logo-white.png', 'welcome.jpg', ...new Set(Object.values(ex.products).map((p) => p.img.replace('img/', '')))]) {
  const src = join(root, 'leads', 'mel-bros', 'img', f);
  if (existsSync(src) && !existsSync(join(dir, 'img', f))) copyFileSync(src, join(dir, 'img', f));
}
console.log(`Created leads/${slug}/lead.json (example data, replace it) and placeholder images in leads/${slug}/img/`);
