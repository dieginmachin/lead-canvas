// Installs the Claude Code skill so "haz el lead canvas para <marca>" works in any session.
// Usage: node scripts/install-skill.mjs
import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(homedir(), '.claude', 'skills', 'lead-canvas');
mkdirSync(dest, { recursive: true });
copyFileSync(join(root, 'skill', 'lead-canvas', 'SKILL.md'), join(dest, 'SKILL.md'));
writeFileSync(join(dest, 'repo-path.txt'), root + '\n');
console.log(`Installed the lead-canvas skill in ${dest} (repo: ${root})`);
