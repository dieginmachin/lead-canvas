// Turns a lead's saved welcome email (HTML) into a PNG for the audit frame.
// Usage: node scripts/email-to-png.mjs <slug> [height]
// Reads leads/<slug>/welcome-email.html, writes leads/<slug>/img/welcome.png
// Before saving the HTML: remove open-tracking pixels, tracked links and real coupon codes.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { screenshot } from './chrome.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [slug, h] = process.argv.slice(2);
if (!slug) { console.error('Usage: node scripts/email-to-png.mjs <slug> [height]'); process.exit(1); }
const src = resolve(root, 'leads', slug, 'welcome-email.html');
if (!existsSync(src)) { console.error('Missing ' + src); process.exit(1); }
const out = resolve(root, 'leads', slug, 'img', 'welcome.png');
screenshot(pathToFileURL(src).href, out, { width: 664, height: Number(h) || 1180, scale: 1, wait: 3000 });
console.log('Wrote ' + out);
