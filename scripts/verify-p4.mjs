#!/usr/bin/env node
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const ARTIFACTS = '/opt/cursor/artifacts';

const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const results = [];
function check(name, pass, evidence) {
  results.push({ name, pass, evidence });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  :: ${evidence}`);
}

check('sitemap.xml URL count === 33', locs.length === 33, `count=${locs.length}`);

const titles = new Set();
let seoOk = true;
const seoEvidence = [];
for (const loc of locs) {
  const route = loc.replace('https://realtorparth.ca', '') || '/';
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route.slice(1), 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
  const canon = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1] || '';
  const expected = route === '/' ? 'https://realtorparth.ca/' : `https://realtorparth.ca${route}`;
  const schemas = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  let parseOk = schemas.length > 0;
  for (const block of schemas) {
    try { JSON.parse(block[1]); } catch { parseOk = false; }
  }
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || '';
  const logo = footer.includes('diamond-realty-logo-white.png') && footer.includes('alt="Diamond Realty &amp; Associates Ltd."');
  if (!title || titles.has(title) || canon !== expected || !parseOk || !logo) seoOk = false;
  titles.add(title);
  seoEvidence.push(`${route} title=${Boolean(title)} canon=${canon === expected} schema=${parseOk} logo=${logo}`);
}
check('All 33 URLs unique title, self-canonical, JSON-LD, footer logo', seoOk, seoOk ? '33/33' : seoEvidence.join(' | '));

const banned = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
      walk(full);
    } else if (/\.(tsx|ts|html|mjs|json|txt|md|xml|css|js)$/.test(entry.name)) {
      const text = fs.readFileSync(full, 'utf8');
      if (entry.name === 'verify-p4.mjs' || entry.name === 'verify-button-contrast.mjs') continue;
      if (/in writing|written checks|written confirmation|written answers|written breakdown|7 Google Reviews|5 Google Reviews/i.test(text)) {
        banned.push(path.relative(ROOT, full));
      }
    }
  }
}
walk(ROOT);
check('Banned marketing phrases === 0', banned.length === 0, banned.join(', ') || '0 matches');

fs.mkdirSync(ARTIFACTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

const pages = [
  ['home', '/'],
  ['gst', '/gst-on-new-homes-alberta'],
  ['community', '/communities/cobblestone-creek'],
  ['blog', '/blog'],
  ['listings', '/listings'],
  ['valuation', '/valuation'],
  ['about', '/about'],
  ['contact', '/contact'],
  ['faq', '/airdrie-home-buying-faq'],
  ['calculators', '/resources/calculators'],
];

function overlapArea(a, b) {
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return x * y;
}

let overflowOk = true;
let overlapOk = true;
const layoutEvidence = [];

for (const width of [390, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  for (const [name, route] of pages) {
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(500);
    const metrics = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('a, button, [role="button"], input, select')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
        })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        })
        .filter((box) => box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        boxes,
      };
    });
    let overlaps = 0;
    for (let i = 0; i < metrics.boxes.length; i++) {
      for (let j = i + 1; j < metrics.boxes.length; j++) {
        if (overlapArea(metrics.boxes[i], metrics.boxes[j]) > 8) overlaps++;
      }
    }
    const overflow = metrics.scrollWidth > metrics.innerWidth;
    if (overflow) overflowOk = false;
    if (overlaps) overlapOk = false;
    layoutEvidence.push(`${width} ${route} overflow=${overflow} overlaps=${overlaps} scroll=${metrics.scrollWidth}`);

    if (width === 390 && ['home', 'gst', 'community', 'blog', 'listings', 'valuation', 'about', 'contact'].includes(name)) {
      if (name === 'home') {
        await page.screenshot({ path: path.join(ARTIFACTS, 'mobile-390-home-above-fold.png') });
        await page.evaluate(() => document.querySelector('footer')?.scrollIntoView());
        await page.screenshot({ path: path.join(ARTIFACTS, 'mobile-390-home-footer.png') });
      } else {
        await page.screenshot({ path: path.join(ARTIFACTS, `mobile-390-${name}.png`), fullPage: false });
      }
    }
  }
  await page.close();
}
check('Zero horizontal overflow at 390 and 375', overflowOk, layoutEvidence.join(' | '));
check('Zero overlapping buttons at 390 and 375', overlapOk, layoutEvidence.join(' | '));

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const [name, route] of pages) {
    if (!['home', 'gst', 'community', 'blog', 'listings', 'valuation', 'about', 'contact'].includes(name)) continue;
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(400);
    if (name === 'home') {
      await page.screenshot({ path: path.join(ARTIFACTS, 'desktop-1440-home-above-fold.png') });
      await page.evaluate(() => document.querySelector('footer')?.scrollIntoView());
      await page.screenshot({ path: path.join(ARTIFACTS, 'desktop-1440-home-footer.png') });
    } else {
      await page.screenshot({ path: path.join(ARTIFACTS, `desktop-1440-${name}.png`) });
    }
  }

  await page.goto(BASE + '/gst-on-new-homes-alberta', { waitUntil: 'networkidle' });
  await page.waitForSelector('#price', { timeout: 15000 });
  const before = await page.locator('#result').innerText();
  await page.fill('#price', '600000');
  await page.waitForTimeout(200);
  const after = await page.locator('#result').innerText();
  check('GST calculator updates when price changes', before !== after && /600,000|30,000/.test(after), `before=${before.slice(0, 80)} after=${after.slice(0, 80)}`);

  await page.goto(BASE + '/resources/calculators', { waitUntil: 'networkidle' });
  await page.waitForSelector('#mortgage-amount', { timeout: 15000 });
  const mBefore = await page.locator('#mortgage-result').innerText();
  await page.fill('#mortgage-amount', '650000');
  await page.waitForTimeout(200);
  const mAfter = await page.locator('#mortgage-result').innerText();
  check('Mortgage calculator updates when price changes', mBefore !== mAfter, `before=${mBefore} after=${mAfter}`);
  await page.close();
}

await browser.close();

const failed = results.filter((row) => !row.pass);
console.log(`\n${results.length - failed.length}/${results.length} P4 checks passed`);
if (failed.length) process.exit(1);
