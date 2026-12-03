// Renders a lead's custom email designs (HTML) to PNG for the canvas and for review rounds.
// Usage: node scripts/design-to-png.mjs <slug> [name]
// Reads leads/<slug>/designs/<name>.html (all of them without a name), writes leads/<slug>/img/<name>.png
// Each design is 600 px wide. Set the height with <body data-height="1400"> (default 1400).
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync, readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { screenshot } from './chrome.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [slug, name] = process.argv.slice(2);
if (!slug) { console.error('Usage: node scripts/design-to-png.mjs <slug> [name]'); process.exit(1); }
const dir = resolve(root, 'leads', slug, 'designs');
if (!existsSync(dir)) { console.error('Missing ' + dir + ' (see DESIGN.md)'); process.exit(1); }
const files = name ? [name.replace(/\.html$/, '') + '.html'] : readdirSync(dir).filter((f) => f.endsWith('.html'));
mkdirSync(resolve(root, 'leads', slug, 'img'), { recursive: true });
for (const f of files) {
  const src = resolve(dir, f);
  if (!existsSync(src)) { console.error('Missing ' + src); process.exit(1); }
  const m = readFileSync(src, 'utf8').match(/data-height="(\d+)"/);
  const out = resolve(root, 'leads', slug, 'img', basename(f, '.html') + '.png');
  screenshot(pathToFileURL(src).href, out, { width: 600, height: m ? Number(m[1]) : 1400, scale: 2, wait: 3000 });
  console.log('Wrote ' + out);
}
