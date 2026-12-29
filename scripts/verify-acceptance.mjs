#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
function calculateGstRebate({ quotedPrice, basis, eligible }) {
  const quoted = Number(quotedPrice) || 0;
  const priceBeforeGst = basis === 'including' ? quoted / 1.05 : quoted;
  const gst = priceBeforeGst * 0.05;
  let rebate = 0;
  if (eligible === 'yes') {
    if (priceBeforeGst <= 1_000_000) rebate = Math.min(gst, 50_000);
    else if (priceBeforeGst < 1_500_000) rebate = Math.min(gst, (50_000 * (1_500_000 - priceBeforeGst)) / 500_000);
  }
  return { priceBeforeGst, gst, rebate, netGstCost: gst - rebate };
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const PACK = [
  ['/', 'dist/index.html'],
  ['/about', 'dist/about/index.html'],
  ['/faq', 'dist/faq/index.html'],
  ['/listings', 'dist/listings/index.html'],
  ['/blog', 'dist/blog/index.html'],
  ['/contact', 'dist/contact/index.html'],
  ['/valuation', 'dist/valuation/index.html'],
  ['/resources/guides', 'dist/resources/guides/index.html'],
  ['/resources/calculators', 'dist/resources/calculators/index.html'],
  ['/resources/community-quiz', 'dist/resources/community-quiz/index.html'],
  ['/first-time-home-buyer-calgary', 'dist/first-time-home-buyer-calgary/index.html'],
  ['/first-time-home-buyer-airdrie', 'dist/first-time-home-buyer-airdrie/index.html'],
  ['/gst-on-new-homes-alberta', 'dist/gst-on-new-homes-alberta/index.html'],
  ['/freehold-vs-condo-townhome-calgary', 'dist/freehold-vs-condo-townhome-calgary/index.html'],
  ['/buying-a-new-build-in-calgary', 'dist/buying-a-new-build-in-calgary/index.html'],
  ['/blog/gst-new-homes-alberta-notes', 'dist/blog/gst-new-homes-alberta-notes/index.html'],
  ['/blog/first-time-buying-airdrie-calgary', 'dist/blog/first-time-buying-airdrie-calgary/index.html'],
  ['/blog/freehold-condo-townhomes-calgary-airdrie', 'dist/blog/freehold-condo-townhomes-calgary-airdrie/index.html'],
  ['/closing-costs-fhsa-hbp-alberta', 'dist/closing-costs-fhsa-hbp-alberta/index.html'],
  ['/airdrie-calgary-housing-market-forecast-2027', 'dist/airdrie-calgary-housing-market-forecast-2027/index.html'],
];

const FAQ_QS = [
  'Q1. Do I pay GST on a new-build home in Alberta?',
  'Q2. Do I pay GST on a resale home?',
  'Q3. What is the difference between a freehold townhome and a condo townhome?',
  'Q4. How do I know if a new community is still a construction zone?',
  'Q5. What is the difference between pre-approval and pre-qualification?',
  'Q6. How much deposit do I need on a new build?',
  'Q7. When do I take possession of a new build, and can that date move?',
  'Q8. What closing costs should a first-time buyer budget for in Alberta?',
  'Q9. Should I register with a builder before talking to a REALTOR®?',
  'Q10. Is a duplex a good first home in Calgary?',
  'Q11. What does Parth Brahmbhatt check before recommending a home?',
  'Q12. Which areas does Parth Brahmbhatt serve?',
];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function titles(html) {
  return [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((m) => m[1].trim());
}
function metas(html, name) {
  const re = new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${name}["']`, 'i');
  return html.match(re)?.[1] || html.match(re2)?.[1] || '';
}
function canonical(html) {
  return html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1] || '';
}
function h1s(html) {
  return [...html.matchAll(/<h1\b[^>]*>/gi)];
}
function hasOgTwitter(html) {
  return (
    /property=["']og:title["']/.test(html) &&
    /property=["']og:description["']/.test(html) &&
    /property=["']og:url["']/.test(html) &&
    /property=["']og:type["']/.test(html) &&
    /property=["']og:image["']/.test(html) &&
    /name=["']twitter:card["']/.test(html) &&
    /name=["']twitter:title["']/.test(html) &&
    /name=["']twitter:description["']/.test(html) &&
    /name=["']twitter:image["']/.test(html)
  );
}

const results = [];
function check(name, pass, evidence) {
  results.push({ name, pass, evidence });
}

const about = read('dist/about/index.html');
check(
  '/about HTML contains brokerage + four-checks text',
  about.includes('Diamond Realty &amp; Associates Ltd.') || about.includes('Diamond Realty & Associates Ltd.'),
  about.includes('Diamond Realty') ? 'brokerage present' : 'brokerage missing'
);
check(
  '/about four-checks text',
  about.includes('The GST basis') &&
    about.includes('Freehold or condo fee') &&
    about.includes('community') &&
    about.includes("builder"),
  'GST basis / freehold / community / builder checks'
);

const faq = read('dist/faq/index.html');
const missingQs = FAQ_QS.filter((q) => !faq.includes(q) && !faq.includes(q.replace(/'/g, '&#x27;')) && !faq.includes(q.replace('REALTOR®', 'REALTOR®')));
check('/faq HTML contains all 12 questions', missingQs.length === 0, missingQs.length ? missingQs.join(' | ') : 'all 12 present');
check('/faq HTML contains $475,000 GST example', faq.includes('$475,000') && faq.includes('$23,750'), '$475,000 and $23,750 present');
check('/faq FAQPage schema', faq.includes('"@type": "FAQPage"') || faq.includes('"@type":"FAQPage"'), 'FAQPage JSON-LD');

for (const route of [
  '/first-time-home-buyer-calgary',
  '/first-time-home-buyer-airdrie',
  '/gst-on-new-homes-alberta',
  '/freehold-vs-condo-townhome-calgary',
  '/buying-a-new-build-in-calgary',
  '/closing-costs-fhsa-hbp-alberta',
  '/airdrie-calgary-housing-market-forecast-2027',
]) {
  const html = read(`dist${route}/index.html`);
  const faqCount = (html.match(/<h2>/g) || []).length;
  check(
    `${route} full body + FAQ in served HTML`,
    html.includes('<h1>') && faqCount >= 5 && html.length > 2000,
    `bytes=${html.length} h2=${faqCount}`
  );
}

const seenTitles = new Set();
const seenDescs = new Set();
let uniqueOk = true;
let uniqueEvidence = [];
for (const [route, file] of PACK) {
  const html = read(file);
  const title = titles(html)[0] || '';
  const desc = metas(html, 'description');
  const canon = canonical(html);
  const expectedCanon = route === '/' ? 'https://realtorparth.ca/' : `https://realtorparth.ca${route}`;
  const h1Count = h1s(html).length;
  const og = hasOgTwitter(html);
  const assets = html.includes('/assets/');
  if (!title || seenTitles.has(title) || !desc || seenDescs.has(desc) || canon !== expectedCanon || h1Count !== 1 || !og) {
    uniqueOk = false;
    uniqueEvidence.push(`${route}: title=${title} desc=${Boolean(desc)} canon=${canon} h1=${h1Count} og=${og}`);
  }
  seenTitles.add(title);
  seenDescs.add(desc);
  check(`${route} vite assets retained`, assets, assets ? 'hashed /assets/ present' : 'missing vite assets');
}
check('Pack pages unique title/description/canonical/OG/Twitter/one H1', uniqueOk, uniqueEvidence.join(' || ') || 'all pack pages passed');

function gstCase(label, input, expect) {
  const result = calculateGstRebate(input);
  const pass =
    Math.round(result.priceBeforeGst) === expect.before &&
    Math.round(result.gst) === expect.gst &&
    Math.round(result.rebate) === expect.rebate &&
    Math.round(result.netGstCost) === expect.net;
  check(label, pass, JSON.stringify({
    before: Math.round(result.priceBeforeGst),
    gst: Math.round(result.gst),
    rebate: Math.round(result.rebate),
    net: Math.round(result.netGstCost),
  }));
}

gstCase('$475k eligible', { quotedPrice: 475000, basis: 'before', eligible: 'yes', builderCredits: 'yes' }, { before: 475000, gst: 23750, rebate: 23750, net: 0 });
gstCase('$1.25M eligible', { quotedPrice: 1250000, basis: 'before', eligible: 'yes', builderCredits: 'yes' }, { before: 1250000, gst: 62500, rebate: 25000, net: 37500 });
gstCase('$1.5M rebate $0', { quotedPrice: 1500000, basis: 'before', eligible: 'yes', builderCredits: 'yes' }, { before: 1500000, gst: 75000, rebate: 0, net: 75000 });
gstCase('ineligible rebate $0', { quotedPrice: 475000, basis: 'before', eligible: 'no', builderCredits: 'yes' }, { before: 475000, gst: 23750, rebate: 0, net: 23750 });
gstCase('$498,750 including GST', { quotedPrice: 498750, basis: 'including', eligible: 'yes', builderCredits: 'yes' }, { before: 475000, gst: 23750, rebate: 23750, net: 0 });

const gstHtml = read('dist/gst-on-new-homes-alberta/index.html');
check('GST calculator markup in served HTML', gstHtml.includes('GST rebate calculator') && gstHtml.includes('id="price"'), 'calculator form present without JS');

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const distFiles = walk(DIST).filter((file) => /\.(html|txt|xml|js|css)$/.test(file));
const badIg = [];
for (const file of distFiles) {
  const text = fs.readFileSync(file, 'utf8');
  if (text.includes('instagram.com/realtorparth.ca') || /(?<![\w.])@realtorparth\.ca\b/.test(text)) {
    badIg.push(path.relative(DIST, file));
  }
}
check('Nowhere on site: instagram.com/realtorparth.ca or @realtorparth.ca', badIg.length === 0, badIg.join(', ') || 'zero matches in dist');

const llms = read('dist/llms.txt');
check('llms.txt shows realtorparthca', llms.includes('instagram.com/realtorparthca') && llms.includes('@realtorparthca'), 'llms Instagram URL and @realtorparthca');
check('schema sameAs realtorparthca', about.includes('https://www.instagram.com/realtorparthca'), 'about schema Instagram');

const sitemap = read('dist/sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
check('sitemap.xml is valid urlset XML', sitemap.includes('<urlset') && sitemap.includes('</urlset>') && locs.length === lastmods.length, `urls=${locs.length}`);
const requiredSitemapUrls = [
  'https://realtorparth.ca/',
  'https://realtorparth.ca/about',
  'https://realtorparth.ca/airdrie-realtor',
  'https://realtorparth.ca/calgary-realtor',
  'https://realtorparth.ca/faq',
  'https://realtorparth.ca/first-time-home-buyer-calgary',
  'https://realtorparth.ca/gst-on-new-homes-alberta',
  'https://realtorparth.ca/first-time-home-buyer-airdrie',
  'https://realtorparth.ca/freehold-vs-condo-townhome-calgary',
  'https://realtorparth.ca/buying-a-new-build-in-calgary',
  'https://realtorparth.ca/closing-costs-fhsa-hbp-alberta',
  'https://realtorparth.ca/airdrie-calgary-housing-market-forecast-2027',
  'https://realtorparth.ca/valuation',
  'https://realtorparth.ca/listings',
  'https://realtorparth.ca/blog',
  'https://realtorparth.ca/blog/gst-new-homes-alberta-notes',
  'https://realtorparth.ca/blog/first-time-buying-airdrie-calgary',
  'https://realtorparth.ca/blog/freehold-condo-townhomes-calgary-airdrie',
  'https://realtorparth.ca/contact',
  'https://realtorparth.ca/resources/guides',
  'https://realtorparth.ca/resources/calculators',
  'https://realtorparth.ca/resources/community-quiz',
  'https://realtorparth.ca/airdrie-home-buying-faq',
  'https://realtorparth.ca/communities/coopers-crossing',
  'https://realtorparth.ca/communities/bayside',
  'https://realtorparth.ca/communities/windsong',
  'https://realtorparth.ca/communities/kings-heights',
  'https://realtorparth.ca/communities/reunion',
  'https://realtorparth.ca/communities/cobblestone-creek',
  'https://realtorparth.ca/communities/lanark',
  'https://realtorparth.ca/communities/chinook-gate',
  'https://realtorparth.ca/communities/wildflower',
  'https://realtorparth.ca/review',
];
check(
  'sitemap.xml keeps the original 33 URLs and may add published blog posts',
  requiredSitemapUrls.every((url) => locs.includes(url)) && locs.length >= 33,
  `count=${locs.length}`
);
check(
  'original sitemap URLs keep lastmod 2026-12-27',
  requiredSitemapUrls.every((url) => {
    const block = sitemap.match(new RegExp(`<url><loc>${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc><lastmod>(.*?)</lastmod></url>`));
    return block?.[1] === '2026-12-27';
  }),
  'original 33 lastmod values'
);
check('sitemap has airdrie-realtor and calgary-realtor', sitemap.includes('https://realtorparth.ca/airdrie-realtor') && sitemap.includes('https://realtorparth.ca/calgary-realtor'), locs.join(', '));
check('sitemap has dated blog posts', sitemap.includes('/blog/gst-new-homes-alberta-notes') && sitemap.includes('/blog/first-time-buying-airdrie-calgary') && sitemap.includes('/blog/freehold-condo-townhomes-calgary-airdrie'), locs.join(', '));
check(
  'sitemap has nine Airdrie neighbourhood guides',
  [
    'https://realtorparth.ca/communities/coopers-crossing',
    'https://realtorparth.ca/communities/bayside',
    'https://realtorparth.ca/communities/windsong',
    'https://realtorparth.ca/communities/kings-heights',
    'https://realtorparth.ca/communities/reunion',
    'https://realtorparth.ca/communities/cobblestone-creek',
    'https://realtorparth.ca/communities/lanark',
    'https://realtorparth.ca/communities/chinook-gate',
    'https://realtorparth.ca/communities/wildflower',
  ].every((loc) => sitemap.includes(loc)),
  locs.join(', ')
);
check(
  'sitemap has closing-costs and 2027 forecast pages',
  sitemap.includes('https://realtorparth.ca/closing-costs-fhsa-hbp-alberta') &&
    sitemap.includes('https://realtorparth.ca/airdrie-calgary-housing-market-forecast-2027'),
  locs.join(', ')
);
check('sitemap has no /sitemap or /favorites', !sitemap.includes('/sitemap</loc>') && !sitemap.includes('/favorites'), locs.join(', '));

const htmlFiles = distFiles.filter((file) => file.endsWith('.html'));
const missingGtm = htmlFiles.filter((file) => {
  const text = fs.readFileSync(file, 'utf8');
  return !text.includes('GTM-PLBPVZLX') || !text.includes('googletagmanager.com/ns.html?id=GTM-PLBPVZLX');
}).map((file) => path.relative(DIST, file));
check('GTM-PLBPVZLX in every prerendered HTML file', missingGtm.length === 0, missingGtm.join(', ') || `${htmlFiles.length} HTML files`);

for (const route of ['/airdrie-realtor', '/calgary-realtor', '/airdrie-home-buying-faq']) {
  const html = read(`dist${route}/index.html`);
  const title = titles(html)[0] || '';
  const desc = metas(html, 'description');
  const canon = canonical(html);
  check(
    `${route} title/description/canonical/JSON-LD`,
    Boolean(title) && Boolean(desc) && canon === `https://realtorparth.ca${route}` && html.includes('RealEstateAgent') && html.includes('FAQPage') && html.includes('BreadcrumbList') && html.includes('Diamond Realty'),
    `title=${title} canon=${canon}`
  );
}

const fabricated = [];
for (const file of distFiles) {
  const text = fs.readFileSync(file, 'utf8');
  if (text.includes('$624,900') || text.includes('36 Days') || text.includes('218 Active') || text.includes('Fast response guaranteed') || text.includes('First-Time Home Buyer Specialist') || text.includes('first-time home buyer specialist')) {
    fabricated.push(path.relative(DIST, file));
  }
}
check('No fabricated Market Pulse stats or banned specialist/guarantee phrases', fabricated.length === 0, fabricated.join(', ') || 'clean');

const robots = read('dist/robots.txt');
const packRobots = read('readable-layer/html/robots.txt');
check('robots.txt unchanged vs pack/live copy', robots === packRobots, robots === packRobots ? 'byte-identical' : 'differs');
const requiredBots = ['Googlebot', 'Google-Extended', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'OAI-SearchBot'];
const missingBots = requiredBots.filter((bot) => !robots.includes(`User-agent: ${bot}`));
check('robots.txt allows Googlebot and AI crawlers', missingBots.length === 0 && robots.includes('Allow: /llms.txt'), missingBots.join(', ') || 'required bots present');

function htmlPathToRoute(file) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return `/${rel.replace(/\/index\.html$/, '')}`;
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
}

function collectTypes(node, types = []) {
  if (!node || typeof node !== 'object') return types;
  if (Array.isArray(node)) {
    node.forEach((item) => collectTypes(item, types));
    return types;
  }
  if (node['@type']) {
    const value = node['@type'];
    if (Array.isArray(value)) types.push(...value);
    else types.push(value);
  }
  if (node['@graph']) collectTypes(node['@graph'], types);
  return types;
}

const allHtmlFiles = walk(DIST).filter((file) => file.endsWith('.html'));
const seenAllTitles = new Map();
const seenAllDescs = new Map();
const pageEvidence = [];
let allPagesOk = true;
for (const file of allHtmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const route = htmlPathToRoute(file);
  const title = titles(html)[0] || '';
  const desc = metas(html, 'description');
  const canon = canonical(html);
  const expectedCanon = route === '/' ? 'https://realtorparth.ca/' : `https://realtorparth.ca${route}`;
  const blocks = jsonLdBlocks(html);
  let parsedTypes = [];
  let parseOk = blocks.length > 0;
  for (const block of blocks) {
    try {
      parsedTypes.push(...collectTypes(JSON.parse(block)));
    } catch {
      parseOk = false;
    }
  }
  const gtm = html.includes('GTM-PLBPVZLX');
  const titleDup = title && seenAllTitles.has(title);
  const descDup = desc && seenAllDescs.has(desc);
  const robots = metas(html, 'robots');
  const isAlias = robots.includes('noindex') && canon && canon !== expectedCanon;
  const canonOk = isAlias || route === '/404.html' || canon === expectedCanon;
  if (!title || !desc || !canonOk || !parseOk || !gtm || titleDup || descDup) {
    allPagesOk = false;
  }
  if (title) seenAllTitles.set(title, route);
  if (desc) seenAllDescs.set(desc, route);
  pageEvidence.push(`${route} | ${title} | ${canon} | ${parsedTypes.join(',') || 'NO_SCHEMA'}`);
}
check('Every prerendered page has self-canonical, unique title/description, GTM, parseable JSON-LD', allPagesOk, allPagesOk ? `${allHtmlFiles.length} HTML files` : pageEvidence.join(' || '));
console.log('\nPAGE EVIDENCE');
for (const row of pageEvidence) console.log(row);

const valuationHtml = read('dist/valuation/index.html');
const faqHtml = read('dist/faq/index.html');
const valuationQuestions = [...valuationHtml.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
const otherFaqSources = [
  faqHtml,
  read('dist/airdrie-realtor/index.html'),
  read('dist/calgary-realtor/index.html'),
  read('dist/gst-on-new-homes-alberta/index.html'),
  read('dist/first-time-home-buyer-calgary/index.html'),
  read('dist/first-time-home-buyer-airdrie/index.html'),
  read('dist/freehold-vs-condo-townhome-calgary/index.html'),
  read('dist/buying-a-new-build-in-calgary/index.html'),
  read('dist/closing-costs-fhsa-hbp-alberta/index.html'),
  read('dist/airdrie-calgary-housing-market-forecast-2027/index.html'),
];
const duplicatedValuationQs = valuationQuestions.filter((question) => otherFaqSources.some((html) => html.includes(question)));
check('/valuation FAQ is unique vs other pages', valuationQuestions.length >= 5 && duplicatedValuationQs.length === 0, duplicatedValuationQs.join(' | ') || valuationQuestions.join(' | '));
check('/valuation FAQPage JSON-LD', valuationHtml.includes('"@type": "FAQPage"') || valuationHtml.includes('"@type":"FAQPage"'), 'FAQPage present');

const blogHtml = read('dist/blog/index.html');
check('/blog lists dated posts', blogHtml.includes('2026-12-26') && blogHtml.includes('/blog/gst-new-homes-alberta-notes') && blogHtml.includes('/blog/first-time-buying-airdrie-calgary') && blogHtml.includes('/blog/freehold-condo-townhomes-calgary-airdrie'), 'dated post links present');
for (const route of ['/blog/gst-new-homes-alberta-notes', '/blog/first-time-buying-airdrie-calgary', '/blog/freehold-condo-townhomes-calgary-airdrie']) {
  const html = read(`dist${route}/index.html`);
  check(
    `${route} dated BlogPosting with money-page links`,
    html.includes('2026-12-26') && html.includes('BlogPosting') && html.includes('Parth Brahmbhatt, REALTOR®') && html.includes('Diamond Realty') && html.includes('/airdrie-realtor') && html.includes('/calgary-realtor') && html.includes('/valuation') && html.includes('/contact'),
    titles(html)[0] || 'missing title'
  );
}

const listingsHtml = read('dist/listings/index.html');
const listingsTitle = titles(listingsHtml)[0] || '';
const listingsDesc = metas(listingsHtml, 'description');
check(
  '/listings title and description are evergreen Airdrie and Calgary office listings',
  listingsTitle === 'Airdrie &amp; Calgary Homes for Sale &amp; Office Listings | Parth Brahmbhatt' &&
    listingsDesc.includes('Airdrie and Calgary MLS') &&
    !listingsHtml.includes('Under $500K') &&
    !listingsHtml.includes('under $500,000') &&
    !listingsHtml.includes('Under $500,000'),
  `title=${listingsTitle}`
);

const neighbourhoodRoutes = [
  '/communities/coopers-crossing',
  '/communities/bayside',
  '/communities/windsong',
  '/communities/kings-heights',
  '/communities/reunion',
  '/communities/cobblestone-creek',
  '/communities/lanark',
  '/communities/chinook-gate',
  '/communities/wildflower',
];
const airdrieRealtorHtml = read('dist/airdrie-realtor/index.html');
for (const route of neighbourhoodRoutes) {
  const html = read(`dist${route}/index.html`);
  const title = titles(html)[0] || '';
  const desc = metas(html, 'description');
  const canon = canonical(html);
  const others = neighbourhoodRoutes.filter((other) => other !== route);
  check(
    `${route} neighbourhood guide SEO, schema, RECA, and internal links`,
    Boolean(title) &&
      Boolean(desc) &&
      canon === `https://realtorparth.ca${route}` &&
      html.includes('FAQPage') &&
      html.includes('BreadcrumbList') &&
      html.includes('RealEstateAgent') &&
      html.includes('Parth Brahmbhatt, REALTOR®') &&
      html.includes('Diamond Realty') &&
      html.includes('(403) 439-1555') &&
      html.includes('/listings') &&
      html.includes('/valuation') &&
      html.includes('/airdrie-realtor') &&
      html.includes('/blog') &&
      others.every((other) => html.includes(other)) &&
      !/#1|top producer|\bbest\b/i.test(html),
    `title=${title} canon=${canon}`
  );
  check(
    `/airdrie-realtor links to ${route}`,
    airdrieRealtorHtml.includes(route),
    airdrieRealtorHtml.includes(route) ? 'linked' : 'missing link'
  );
  check(`llms.txt lists ${route}`, llms.includes(`https://realtorparth.ca${route}`), route);
}

for (const route of [
  '/communities/cobblestone-creek',
  '/communities/lanark',
  '/communities/chinook-gate',
]) {
  const html = read(`dist${route}/index.html`);
  check(
    `${route} includes history, freehold checklist, GST checklist, and required topic links`,
    html.includes('Community history and current development phase') &&
      html.includes('Freehold versus condo fee checklist') &&
      html.includes('New-build GST math checklist') &&
      html.includes('/airdrie-realtor') &&
      html.includes('/gst-on-new-homes-alberta') &&
      html.includes('/freehold-vs-condo-townhome-calgary') &&
      html.includes('/contact') &&
      html.includes('/communities/coopers-crossing'),
    titles(html)[0] || 'missing title'
  );
}
const wildflowerHtml = read('dist/communities/wildflower/index.html');
check(
  '/communities/wildflower uses Wildflower-specific sections and required topic links',
  wildflowerHtml.includes('Minto Wildflower and the Hillside Hub') &&
    wildflowerHtml.includes('Wildflower fee and GST checks') &&
    wildflowerHtml.includes('/airdrie-realtor') &&
    wildflowerHtml.includes('/gst-on-new-homes-alberta') &&
    wildflowerHtml.includes('/freehold-vs-condo-townhome-calgary') &&
    wildflowerHtml.includes('/contact') &&
    wildflowerHtml.includes('https://www.minto.com/calgary/new-homes/Wildflower/faq.html'),
  titles(wildflowerHtml)[0] || 'missing title'
);
const listingsInSitemap = sitemap.includes('https://realtorparth.ca/listings</loc>');
const listingsDated = /Listed <time datetime="\d{4}-\d{2}-\d{2}">/.test(listingsHtml) || /Updated <time datetime="\d{4}-\d{2}-\d{2}">/.test(listingsHtml);
check(
  '/listings is either dated in static HTML or removed from sitemap',
  listingsDated ? listingsInSitemap : !listingsInSitemap && /noindex,\s*follow/.test(listingsHtml),
  listingsDated ? 'dated MLS entries present; listings kept in sitemap' : 'thin stub removed from sitemap and noindexed'
);

const allowedForecastFiles = new Set([
  'airdrie-calgary-housing-market-forecast-2027/index.html',
  'llms.txt',
]);
const bannedMarket = [];
for (const file of distFiles) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const text = fs.readFileSync(file, 'utf8');
  const forecastFigure = text.includes('$559,500');
  const forecastFigureAllowed = allowedForecastFiles.has(rel) || rel.startsWith('assets/');
  if (
    (forecastFigure && !forecastFigureAllowed) ||
    text.includes('$576,900') ||
    text.includes('$383') ||
    text.includes('1 in 9') ||
    text.includes('67 sales') ||
    text.includes('7% on the first') ||
    text.includes('checked homes under $500,000') ||
    text.includes('freehold homes under $500,000') ||
    text.includes("don't buy") ||
    text.includes('hidden number')
  ) {
    bannedMarket.push(rel);
  }
}
check('No unverified market stats, $500K listing promises, or banned builder phrases', bannedMarket.length === 0, bannedMarket.join(', ') || 'clean');

const strengthened = [
  '/first-time-home-buyer-calgary',
  '/first-time-home-buyer-airdrie',
  '/gst-on-new-homes-alberta',
  '/freehold-vs-condo-townhome-calgary',
  '/buying-a-new-build-in-calgary',
  '/valuation',
  '/communities/coopers-crossing',
  '/communities/bayside',
  '/communities/windsong',
  '/communities/kings-heights',
  '/communities/reunion',
  '/communities/cobblestone-creek',
  '/communities/lanark',
  '/communities/chinook-gate',
  '/communities/wildflower',
  '/closing-costs-fhsa-hbp-alberta',
  '/airdrie-calgary-housing-market-forecast-2027',
];
for (const route of strengthened) {
  const html = read(`dist${route}/index.html`);
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || '';
  const text = main.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const first100 = text.split(' ').slice(0, 100).join(' ');
  const faqBlocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => {
      try { return JSON.parse(match[1]); } catch { return null; }
    })
    .filter((node) => node && node['@type'] === 'FAQPage');
  const faqs = faqBlocks.flatMap((node) => node.mainEntity || []);
  const faqVisible = faqs.every((item) => html.includes(item.name) && html.includes(item.acceptedAnswer.text));
  check(
    `${route} first-100-word answer, visible FAQ match, CTA, and internal links`,
    first100.length > 40 &&
      faqVisible &&
      faqs.length >= 4 &&
      (html.includes('/gst-on-new-homes-alberta') || html.includes('/resources/calculators') || html.includes('/valuation') || html.includes('/contact')) &&
      html.includes('/contact') &&
      html.includes('@realtorparthca'),
    `faqs=${faqs.length} visible=${faqVisible} first100=${first100.slice(0, 80)}`
  );
}

const sitemapRoutesOk = locs.every((loc) => {
  const route = loc.replace('https://realtorparth.ca', '') || '/';
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route.replace(/^\//, ''), 'index.html');
  return fs.existsSync(file);
});
check('sitemap URLs match prerendered routes', sitemapRoutesOk, locs.join(', '));

const requiredNewRoutes = [
  '/communities/cobblestone-creek',
  '/communities/lanark',
  '/communities/chinook-gate',
  '/communities/wildflower',
  '/closing-costs-fhsa-hbp-alberta',
  '/airdrie-calgary-housing-market-forecast-2027',
];
for (const route of requiredNewRoutes) {
  const file = path.join(DIST, route.replace(/^\//, ''), 'index.html');
  check(`${route} prerendered HTML exists`, fs.existsSync(file), file);
}

const closingHtml = read('dist/closing-costs-fhsa-hbp-alberta/index.html');
check(
  'closing-costs page covers Alberta line items, no land transfer tax, CRA December 2026, and required links',
  closingHtml.includes('no provincial land transfer tax') &&
    closingHtml.includes('Land Titles') &&
    closingHtml.includes('FHSA') &&
    closingHtml.includes('Home Buyers') &&
    closingHtml.includes('First-Time Home Buyers') &&
    closingHtml.includes('December 2026') &&
    closingHtml.includes('/first-time-home-buyer-airdrie') &&
    closingHtml.includes('/first-time-home-buyer-calgary') &&
    closingHtml.includes('/gst-on-new-homes-alberta') &&
    closingHtml.includes('/contact'),
  titles(closingHtml)[0] || 'missing title'
);

const forecastHtml = read('dist/airdrie-calgary-housing-market-forecast-2027/index.html');
check(
  '2027 forecast page cites dated CREB, AREA, and CMHC figures and required links',
  forecastHtml.includes('$492,900') &&
    forecastHtml.includes('$559,500') &&
    forecastHtml.includes('January 2027') &&
    forecastHtml.includes('69,200') &&
    forecastHtml.includes('$839,000') &&
    forecastHtml.includes('25,000 to 34,000') &&
    forecastHtml.includes('$1,982') &&
    forecastHtml.includes('/valuation') &&
    forecastHtml.includes('/airdrie-realtor') &&
    forecastHtml.includes('/calgary-realtor') &&
    forecastHtml.includes('/first-time-home-buyer-airdrie') &&
    forecastHtml.includes('/contact'),
  titles(forecastHtml)[0] || 'missing title'
);

const freeholdHtml = read('dist/freehold-vs-condo-townhome-calgary/index.html');
check(
  'freehold page has illustrative monthly cost example',
  freeholdHtml.includes('Illustrative Monthly Cost Example (Not a Live Listing or Quote)'),
  'illustrative monthly table present'
);
const newBuildHtml = read('dist/buying-a-new-build-in-calgary/index.html');
check(
  'new-build page has illustrative deposit and possession walkthrough',
  newBuildHtml.includes('Illustrative Deposit &amp; Possession Timeline Walkthrough') ||
    newBuildHtml.includes('Illustrative Deposit & Possession Timeline Walkthrough'),
  'illustrative deposit walkthrough present'
);

check(
  'llms.txt declares primary URL per query cluster',
  llms.includes('Primary URL per Query Cluster (Canonical Map)') &&
    llms.includes('https://realtorparth.ca/closing-costs-fhsa-hbp-alberta') &&
    llms.includes('https://realtorparth.ca/airdrie-calgary-housing-market-forecast-2027') &&
    llms.includes('https://realtorparth.ca/gst-on-new-homes-alberta') &&
    llms.includes('https://realtorparth.ca/communities/cobblestone-creek') &&
    llms.includes('https://realtorparth.ca/communities/lanark') &&
    llms.includes('https://realtorparth.ca/communities/chinook-gate') &&
    llms.includes('https://realtorparth.ca/communities/wildflower'),
  'canonical map present'
);

const airdrieFirst = read('dist/first-time-home-buyer-airdrie/index.html');
const calgaryFirst = read('dist/first-time-home-buyer-calgary/index.html');
check(
  'first-time buyer pages link closing-cost and forecast primary URLs',
  airdrieFirst.includes('/closing-costs-fhsa-hbp-alberta') &&
    calgaryFirst.includes('/closing-costs-fhsa-hbp-alberta') &&
    airdrieFirst.includes('/airdrie-calgary-housing-market-forecast-2027') &&
    calgaryFirst.includes('/airdrie-calgary-housing-market-forecast-2027'),
  'primary URLs linked from first-time buyer pages'
);

const assetsOk = ['logo_blck.jpeg', 'og-image.webp', 'hero.webp'].every((name) => fs.existsSync(path.join(DIST, name)));
check('static assets kept', assetsOk && fs.existsSync(path.join(DIST, 'assets')), 'logo, og-image, hero, /assets');

for (const row of results) {
  console.log(`${row.pass ? 'PASS' : 'FAIL'}  ${row.name}  :: ${row.evidence}`);
}
const failed = results.filter((row) => !row.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exit(1);
