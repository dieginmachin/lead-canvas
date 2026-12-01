// Starts a canvas for every lead in a CSV and reports which ones are ready to build.
// Usage: node scripts/batch.mjs leads.csv [--build]
//
// CSV: one lead per line, `slug,brand,domain` (a header line is fine, quotes are fine).
//   acme,Acme Co.,acme.com
//   north-roast,"North Roast",northroast.co
//
// For each row:
//   - no leads/<slug>/        -> runs new-lead.mjs (example data to replace)
//   - lead.json still has _todo -> "needs filling" (Claude fills it with the skill)
//   - filled, no welcome.jpg from their email -> "needs welcome email"
//   - filled                  -> "ready"; with --build it runs build.mjs for it
// Nothing is pushed or sent.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const doBuild = args.includes('--build');
if (!file || !existsSync(file)) { console.error('Usage: node scripts/batch.mjs leads.csv [--build]'); process.exit(1); }

function parseLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

const rows = readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map(parseLine)
  .filter((r) => !(r[0].toLowerCase() === 'slug' && (r[1] || '').toLowerCase() === 'brand'));
if (!rows.length) { console.error(`No leads in ${file}`); process.exit(1); }

const cfg = JSON.parse(readFileSync(join(root, 'canvas.config.json'), 'utf8'));
const node = process.execPath;
const results = [];
for (const [slug, brand, domain] of rows) {
  if (!/^[a-z0-9-]+$/.test(slug || '')) { results.push([slug || '(empty)', 'skipped: slug must be lowercase letters, numbers and dashes', '']); continue; }
  const dir = join(root, 'leads', slug);
  let created = false;
  if (!existsSync(join(dir, 'lead.json'))) {
    execFileSync(node, [join(root, 'scripts', 'new-lead.mjs'), slug, brand || slug, domain || ''], { stdio: 'ignore' });
    created = true;
  }
  const lead = JSON.parse(readFileSync(join(dir, 'lead.json'), 'utf8'));
  let status;
  if (lead._todo) status = created ? 'started, needs filling' : 'needs filling';
  else if (lead.audit && !existsSync(join(dir, 'welcome-email.html'))) status = 'needs welcome email';
  else status = 'ready';
  if (status === 'ready' && doBuild) {
    try { execFileSync(node, [join(root, 'scripts', 'build.mjs'), slug], { stdio: 'ignore' }); status = 'built'; }
    catch { status = 'build failed (run build.mjs ' + slug + ' to see why)'; }
  }
  results.push([slug, status, `${cfg.baseUrl}/${slug}/`]);
}

const w = Math.max(...results.map((r) => r[0].length));
const v = Math.max(...results.map((r) => r[1].length));
console.log(`\n${results.length} leads from ${file}\n`);
for (const [s, st, url] of results) console.log(`  ${s.padEnd(w)}  ${st.padEnd(v)}  ${st === 'built' || st === 'ready' ? url : ''}`);
const todo = results.filter((r) => /fill|welcome/.test(r[1])).length;
console.log(`\n${todo ? `${todo} to fill. In Claude Code: "make the lead canvases in ${file}"` : 'All filled.'}${doBuild ? '' : ' Add --build to build the ready ones.'}\n`);
