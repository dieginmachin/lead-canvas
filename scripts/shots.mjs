// Takes the PNG screenshots for a built lead: overview + one per frame.
// Usage: node scripts/shots.mjs <slug>     (run build first)
// Writes docs/<slug>/shots/*.png. overview.png is also the link preview image (og:image).
import { mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { screenshot } from './chrome.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) { console.error('Usage: node scripts/shots.mjs <slug>'); process.exit(1); }
const page = pathToFileURL(join(root, 'docs', slug, 'index.html')).href;
const out = join(root, 'docs', slug, 'shots');
mkdirSync(out, { recursive: true });
const views = { overview: 'final', audit: 'final-audit', flows: 'final-flows', klaviyo: 'final-klaviyo', campaign: 'final-campaign', plan: 'final-plan' };
for (const [name, hash] of Object.entries(views)) {
  screenshot(`${page}#${hash}`, join(out, `${name}.png`), { width: 1440, height: 900, scale: name === 'overview' ? 1 : 2, wait: 5000 });
  console.log(`shots/${name}.png`);
}
