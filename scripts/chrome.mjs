// Small helper: finds Chrome and takes headless screenshots. No npm dependencies.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

export function chromePath() {
  const p = CANDIDATES.find((c) => existsSync(c));
  if (!p) throw new Error('Chrome not found. Install Google Chrome or set CHROME_PATH.');
  return p;
}

// url: http(s):// or file:// URL. out: absolute .png path.
export function screenshot(url, out, { width = 1440, height = 900, scale = 2, wait = 4000 } = {}) {
  execFileSync(chromePath(), [
    '--headless=new', '--hide-scrollbars', '--disable-gpu',
    '--allow-file-access-from-files',
    `--force-device-scale-factor=${scale}`,
    `--window-size=${width},${height}`,
    `--virtual-time-budget=${wait}`,
    `--screenshot=${out}`,
    url,
  ], { stdio: 'ignore' });
  return out;
}
