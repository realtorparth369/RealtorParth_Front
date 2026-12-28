#!/usr/bin/env node
/**
 * Playwright contrast audit for visible buttons and button-styled CTAs.
 * Requires a built preview server (default http://127.0.0.1:4173).
 */
import { chromium } from 'playwright';

const BASE = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const ROUTES = [
  '/',
  '/about',
  '/gst-on-new-homes-alberta',
  '/airdrie-home-buying-faq',
  '/communities/cobblestone-creek',
  '/closing-costs-fhsa-hbp-alberta',
  '/listings',
  '/contact',
  '/review',
  '/resources/calculators',
];
const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
];

const SELECTOR = [
  'button',
  'input[type="submit"]',
  'input[type="button"]',
  'a.rp-btn',
  'a.btn-primary',
  'a.rp-primary',
  'a.rp-nav-call',
  'a.rp-generate',
  'a[class*="bg-bronze"]',
  'a[class*="bg-charcoal"]',
  'a[class*="rounded-full"]',
  'a[class*="rounded-lg"]',
  'a[class*="rounded-xl"]',
  'a.site-call',
  'a.home-link-card',
  '.rp-check > button',
].join(', ');

function parseRgb(value) {
  const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
  if (!match) return null;
  return { r: +match[1], g: +match[2], b: +match[3], a: match[4] === undefined ? 1 : +match[4] };
}

function lin(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }) {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function dist(a, b) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

async function collect(page) {
  return page.evaluate((selector) => {
    function bgOf(el) {
      let node = el;
      while (node && node !== document.documentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
        node = node.parentElement;
      }
      return getComputedStyle(document.body).backgroundColor;
    }

    return [...document.querySelectorAll(selector)]
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          style.visibility !== 'hidden' &&
          style.display !== 'none' &&
          Number(style.opacity) > 0.2
        );
      })
      .map((el, index) => {
        el.setAttribute('data-contrast-id', String(index));
        const style = getComputedStyle(el);
        const transparent =
          style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent';
        const background = transparent ? bgOf(el) : style.backgroundColor;
        const items = [{
          id: String(index),
          tag: el.tagName,
          text: (el.innerText || el.value || el.getAttribute('aria-label') || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 80),
          className: String(el.className || '').slice(0, 120),
          color: style.color,
          background,
        }];
        for (const child of el.querySelectorAll('.num, .arrow')) {
          const childStyle = getComputedStyle(child);
          items.push({
            id: `${index}-${child.className}`,
            tag: child.tagName,
            text: (child.textContent || '').trim(),
            className: String(child.className || ''),
            color: childStyle.color,
            background,
          });
        }
        return items;
      })
      .flat();
  }, SELECTOR);
}

function failuresFor(items, meta) {
  const fails = [];
  for (const item of items) {
    const fg = parseRgb(item.color);
    const bg = parseRgb(item.background);
    if (!fg || !bg) continue;
    const ratio = contrast(fg, bg);
    const close = dist(fg, bg) < 40;
    if (ratio < 4.5 || close) {
      fails.push({ ...meta, ...item, ratio: Number(ratio.toFixed(2)), close });
    }
  }
  return fails;
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

const fails = [];
let checked = 0;

try {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    for (const route of ROUTES) {
      await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(600);

      const baseItems = await collect(page);
      checked += baseItems.length;
      fails.push(...failuresFor(baseItems, { viewport: viewport.name, route, state: 'default' }));

      for (const item of baseItems) {
        const handle = await page.$(`[data-contrast-id="${item.id}"]`);
        if (!handle) continue;
        try {
          await handle.hover({ timeout: 1000 });
          await page.waitForTimeout(50);
          const hovered = await handle.evaluate((el) => {
            const style = getComputedStyle(el);
            function bgOf(node) {
              let current = node;
              while (current && current !== document.documentElement) {
                const bg = getComputedStyle(current).backgroundColor;
                if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
                current = current.parentElement;
              }
              return getComputedStyle(document.body).backgroundColor;
            }
            const transparent =
              style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent';
            return {
              color: style.color,
              background: transparent ? bgOf(el) : style.backgroundColor,
            };
          });
          fails.push(
            ...failuresFor([{ ...item, ...hovered }], {
              viewport: viewport.name,
              route,
              state: 'hover',
            })
          );
        } catch {
          // Element may detach after hover; default-state check already ran.
        }

        try {
          await handle.focus();
          const focused = await handle.evaluate((el) => {
            const style = getComputedStyle(el);
            function bgOf(node) {
              let current = node;
              while (current && current !== document.documentElement) {
                const bg = getComputedStyle(current).backgroundColor;
                if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
                current = current.parentElement;
              }
              return getComputedStyle(document.body).backgroundColor;
            }
            const transparent =
              style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent';
            return {
              color: style.color,
              background: transparent ? bgOf(el) : style.backgroundColor,
            };
          });
          fails.push(
            ...failuresFor([{ ...item, ...focused }], {
              viewport: viewport.name,
              route,
              state: 'focus',
            })
          );
        } catch {
          // Ignore unfocusable nodes.
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

if (fails.length) {
  console.error(`FAIL ${fails.length} contrast issues across ${checked} controls`);
  for (const fail of fails) {
    console.error(
      `${fail.viewport} ${fail.route} [${fail.state}] ${fail.tag} "${fail.text}" color=${fail.color} bg=${fail.background} ratio=${fail.ratio}`
    );
  }
  process.exit(1);
}

console.log(`PASS ${checked} visible buttons/CTAs at 1440px and 390px have contrast >= 4.5:1`);
