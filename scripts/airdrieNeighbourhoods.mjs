import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_FOOTER_HTML, SITE_HEADER_HTML, SITE_SHELL_CSS } from './siteShell.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/airdrieNeighbourhoods.json'), 'utf8'));

export const AIRDRIE_NEIGHBOURHOODS = DATA.pages;
export const AIRDRIE_NEIGHBOURHOOD_SLUGS = AIRDRIE_NEIGHBOURHOODS.map((page) => page.slug);
export const AIRDRIE_NEIGHBOURHOOD_NON_SOLICITATION = DATA.NON_SOLICITATION;

const RELATED_LINKS = [
  { to: '/listings', label: 'Airdrie and Calgary listings' },
  { to: '/valuation', label: 'Request a home valuation' },
  { to: '/airdrie-realtor', label: 'Airdrie realtor page' },
  { to: '/first-time-home-buyer-airdrie', label: 'First-time home buyer Airdrie guide' },
  { to: '/gst-on-new-homes-alberta', label: 'GST calculator and new-home GST guide' },
  { to: '/freehold-vs-condo-townhome-calgary', label: 'Freehold vs condo townhome' },
  { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
  { to: '/buying-a-new-build-in-calgary', label: 'New-build deposits and quick possession' },
  { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ' },
  { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
  { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
  { to: '/contact', label: 'Contact Parth Brahmbhatt' },
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderAirdrieNeighbourhoodHtml(page, { site, agent, breadcrumb }) {
  const canonical = `${site}${page.path}`;
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: canonical,
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
  const schemas = [
    agent,
    faqSchema,
    breadcrumb([
      { name: 'Home', url: `${site}/` },
      { name: 'Communities', url: `${site}/communities` },
      { name: page.name, url: canonical },
    ]),
  ];
  const schemaHtml = schemas
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n');

  const sections = page.sections
    .map((section) => {
      const paragraphs = section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n');
      const bullets = section.bullets
        ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>`
        : '';
      return `<h2>${escapeHtml(section.heading)}</h2>\n${paragraphs}\n${bullets}`;
    })
    .join('\n');

  const sources = page.sources?.length
    ? `<h2>Sources</h2>\n<ul>${page.sources.map((source) => `<li><a href="${escapeHtml(source.href)}">${escapeHtml(source.label)}</a></li>`).join('')}</ul>`
    : '';

  const faqs = page.faqs
    .map((faq) => `<details class="faq-card"><summary><h2>${escapeHtml(faq.question)}</h2></summary><p>${escapeHtml(faq.answer)}</p></details>`)
    .join('\n');

  const links = RELATED_LINKS.map((link) => `<li><a href="${link.to}">${escapeHtml(link.label)}</a></li>`).join('');
  const others = AIRDRIE_NEIGHBOURHOODS.filter((other) => other.slug !== page.slug)
    .map((other) => `<li><a href="${other.path}">${escapeHtml(other.name)} neighbourhood guide</a></li>`)
    .join('');

  return `<!doctype html>
<html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Real Estate Realist">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site}/og-image.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(page.title)}">
<meta name="twitter:description" content="${escapeHtml(page.description)}">
<meta name="twitter:image" content="${site}/og-image.webp">
<link rel="icon" href="/realtor-parth-logo-gold.svg">
<link rel="stylesheet" href="/redesign.css">
<style>html,body{max-width:100%;overflow-x:hidden}body{font-family:Inter,system-ui,sans-serif;background:rgb(250,247,239);color:rgb(17,24,39);line-height:1.65;margin:0;font-size:17px}
${SITE_SHELL_CSS}
main{max-width:820px;margin:0 auto;padding:2rem 1rem}h1{font-family:Manrope,sans-serif;line-height:1.2}
a{color:rgb(122,95,46)}.cta{border:2px solid rgb(169,138,86);padding:1rem;margin:2rem 0}
.card-grid{display:grid;gap:1rem;margin:1rem 0}
.glance-card,.check-card,.nav-card{background:#fff;border:1px solid #A98A56;border-radius:16px;padding:1rem}
.faq-card{background:#fff;border:1px solid #A98A56;border-radius:16px;padding:.4rem 1rem;margin:.7rem 0}
.faq-card summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}</style>
${schemaHtml}
</head>
<body>
${SITE_HEADER_HTML}
<main>
<p>${escapeHtml(page.eyebrow)}</p>
<h1>${escapeHtml(page.h1)}</h1>
<p>${escapeHtml(page.intro)}</p>
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. Call or text <a href="tel:+14034391555">(403) 439-1555</a> or email <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a>.</p>
<div class="card-grid">
<section class="glance-card"><h2>At a glance</h2><p>${escapeHtml(page.intro)}</p></section>
<section class="check-card"><h2>Buyer checklist</h2><ul><li>GST basis, checked and verified</li><li>Freehold or condo fee, checked and verified</li><li>Community phase and builder claims, checked and verified</li></ul></section>
</div>
${sections}
${sources}
<h2>Questions people ask</h2>
${faqs}
<h2>Related pages</h2>
<ul>${links}</ul>
<h2>Other Airdrie neighbourhood guides</h2>
<div class="card-grid">${AIRDRIE_NEIGHBOURHOODS.filter((other) => other.slug !== page.slug).map((other) => `<a class="nav-card" href="${other.path}">${escapeHtml(other.name)}</a>`).join('')}<a class="nav-card" href="/communities">All Airdrie community guides</a></div>
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. Serving Airdrie and Calgary, Alberta. Website: <a href="https://realtorparth.ca">https://realtorparth.ca</a></p>
<p>${escapeHtml(AIRDRIE_NEIGHBOURHOOD_NON_SOLICITATION)}</p>
<p>General information only. This is not legal, tax, mortgage, or insurance advice. Confirm current listing details, school boundaries, and commute times before you rely on them.</p>
<div class="cta"><p>Next step: use the <a href="/first-time-home-buyer-airdrie">first-time buyer checklist</a>, the <a href="/gst-on-new-homes-alberta">GST calculator</a>, or <a href="/valuation">request a valuation</a>. Call or text <a href="tel:+14034391555">(403) 439-1555</a> or <a href="/contact">contact Parth</a>.</p></div>
<p><a href="/contact">Contact Parth</a> · <a href="/listings">Browse listings</a> · <a href="/valuation">Home valuation</a></p>
</main>
${SITE_FOOTER_HTML}
</body></html>`;
}
