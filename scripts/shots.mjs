// Takes the PNG screenshots for a built lead: overview + one per frame.
// Usage: node scripts/shots.mjs <slug>     (run build first)
// Writes docs/<slug>/shots/*.png. overview.jpg is also the link preview image (og:image).
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { screenshot } from './chrome.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) { console.error('Usage: node scripts/shots.mjs <slug>'); process.exit(1); }
const page = pathToFileURL(join(root, 'docs', slug, 'index.html')).href;
const out = join(root, 'docs', slug, 'shots');
mkdirSync(out, { recursive: true });
const views = { overview: 'final', audit: 'final-audit', flows: 'final-flows', klaviyo: 'final-klaviyo', campaign: 'final-campaign', plan: 'final-plan', designs: 'final-designs' };
for (const [name, hash] of Object.entries(views)) {
  const png = join(out, `${name}.png`);
  screenshot(`${page}#${hash}`, png, { width: 1440, height: 900, scale: 1.5, wait: 5000 });
  // Smaller files for the repo and the link preview: JPG via macOS sips when available.
  if (existsSync('/usr/bin/sips')) { execFileSync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '70', png, '--out', join(out, `${name}.jpg`)], { stdio: 'ignore' }); rmSync(png); console.log(`shots/${name}.jpg`); }
  else console.log(`shots/${name}.png`);
}
