#!/usr/bin/env node
/**
 * Zero-cost post-build prerender.
 * Writes static HTML for key routes so crawlers that do not execute JS
 * still receive titles, canonicals, JSON-LD, and semantic page content.
 * Vite script/link tags stay intact so the React SPA can boot with createRoot.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const SITE_URL = 'https://realtorparth.ca';
const BROKERAGE = 'Diamond Realty & Associates Ltd.';
const PERSON = 'Parth Brahmbhatt';
const PHONE = '(403) 439-1555';
const EMAIL = 'hello@realtorparth.ca';
const OG_IMAGE = `${SITE_URL}/og-image.webp`;

const AGENT_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE_URL}/#business`,
      name: 'Realtor Parth, The Real Estate Realist',
      alternateName: ['Realtor Parth', 'The Real Estate Realist'],
      description: `${PERSON} is a REALTOR® with ${BROKERAGE}, helping buyers and sellers in Airdrie and Calgary, Alberta.`,
      url: `${SITE_URL}/`,
      telephone: '+14034391555',
      email: EMAIL,
      image: `${SITE_URL}/parth_black_suite-removebg-preview.png`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Airdrie',
        addressRegion: 'AB',
        addressCountry: 'CA',
      },
      areaServed: [
        { '@type': 'City', name: 'Airdrie' },
        { '@type': 'City', name: 'Calgary' },
      ],
      parentOrganization: {
        '@type': 'Organization',
        name: BROKERAGE,
        url: 'https://diamondre.ca/',
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61580347083811',
        'https://www.instagram.com/realtorparth.ca',
        'https://share.google/BJbl7lSr7soTK3u6i',
      ],
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#brokerage`,
      name: BROKERAGE,
      url: 'https://diamondre.ca/',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#parth`,
      name: PERSON,
      jobTitle: `REALTOR®, ${BROKERAGE}`,
      url: `${SITE_URL}/about`,
      telephone: '+14034391555',
      email: EMAIL,
    },
  ],
};

const AREA_LINKS = [
  { href: '/airdrie-realtor', label: 'Airdrie realtor' },
  { href: '/calgary-realtor', label: 'Calgary realtor' },
  { href: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing, Airdrie' },
  { href: '/communities/kings-heights-airdrie', label: 'Kings Heights, Airdrie' },
  { href: '/communities/reunion-airdrie', label: 'Reunion, Airdrie' },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function jsonLd(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function canonicalFor(routePath) {
  if (!routePath || routePath === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${routePath}`;
}

function faqSchema(faqs, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function renderFaqs(faqs) {
  if (!faqs?.length) return '';
  const items = faqs
    .map(
      (faq) => `
        <div>
          <dt>${escapeHtml(faq.question)}</dt>
          <dd>${escapeHtml(faq.answer)}</dd>
        </div>`
    )
    .join('');
  return `<section><h2>Questions and answers</h2><dl>${items}</dl></section>`;
}

function renderSections(sections = []) {
  return sections
    .map((section) => {
      const paragraphs = (section.paragraphs || [])
        .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
        .join('');
      const bullets = section.bullets?.length
        ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>`
        : '';
      return `<section><h2>${escapeHtml(section.heading)}</h2>${paragraphs}${bullets}</section>`;
    })
    .join('');
}

function renderLinks(links = []) {
  if (!links.length) return '';
  return `<nav aria-label="Related pages"><ul>${links
    .map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`)
    .join('')}</ul></nav>`;
}

function disclosureHtml() {
  return `<p>${escapeHtml(PERSON)}, REALTOR® with ${escapeHtml(BROKERAGE)} Serving Airdrie and Calgary, Alberta. Call <a href="tel:+14034391555">${PHONE}</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;
}

function renderBody(route) {
  const crumbs = (route.breadcrumbs || [])
    .map((item) => `<li><a href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a></li>`)
    .join('');
  return `
    <div id="root">
      <header>
        <p><a href="/">Realtor Parth, The Real Estate Realist</a></p>
        ${crumbs ? `<nav aria-label="Breadcrumb"><ol>${crumbs}</ol></nav>` : ''}
      </header>
      <main>
        <article>
          ${route.eyebrow ? `<p>${escapeHtml(route.eyebrow)}</p>` : ''}
          <h1>${escapeHtml(route.h1)}</h1>
          <p>${escapeHtml(route.intro)}</p>
          ${disclosureHtml()}
          ${renderSections(route.sections)}
          ${renderFaqs(route.faqs)}
          ${renderLinks(route.links)}
          <p>
            <a href="/listings">View listings</a>
            · <a href="/contact">Contact Parth</a>
            · <a href="/valuation">Home valuation</a>
          </p>
        </article>
      </main>
      <footer>
        <p>${escapeHtml(PERSON)}, REALTOR®. ${escapeHtml(BROKERAGE)}</p>
        ${renderLinks(AREA_LINKS)}
      </footer>
    </div>`;
}

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) {
    throw new Error(`Prerender could not find required tag: ${pattern}`);
  }
  return html.replace(pattern, replacement);
}

function applyHead(html, route) {
  const canonical = canonicalFor(route.path);
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  let next = html;

  next = replaceTag(next, /<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  next = replaceTag(
    next,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${description}" />`
  );
  next = replaceTag(
    next,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonical}" />`
  );
  next = replaceTag(
    next,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${title}" />`
  );
  next = replaceTag(
    next,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${description}" />`
  );
  next = replaceTag(
    next,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonical}" />`
  );
  next = replaceTag(
    next,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${title}" />`
  );
  next = replaceTag(
    next,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${description}" />`
  );

  next = next.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  const schemas = [];
  if (route.includeAgentSchema !== false) schemas.push(AGENT_SCHEMA);
  if (route.faqs?.length) schemas.push(faqSchema(route.faqs, canonical));
  if (route.breadcrumbs?.length) schemas.push(breadcrumbSchema(route.breadcrumbs));

  const schemaTags = schemas
    .map((schema) => `    <script type="application/ld+json">${jsonLd(schema)}</script>`)
    .join('\n');

  next = next.replace('</head>', `${schemaTags}\n  </head>`);
  return next;
}

function applyBody(html, route) {
  if (!/<div id="root"><\/div>/.test(html) && !/<div id="root">[\s\S]*?<\/div>/.test(html)) {
    throw new Error('Prerender could not find #root in built index.html');
  }
  return html.replace(/<div id="root"><\/div>/, renderBody(route).trim());
}

function outputPathFor(routePath) {
  if (!routePath || routePath === '/') return path.join(DIST_DIR, 'index.html');
  return path.join(DIST_DIR, routePath.replace(/^\//, ''), 'index.html');
}

const MARKET_NOTE =
  'Market conditions change. Check live CREB® MLS® data and contact Parth Brahmbhatt for a current comparative market analysis or market update before you make a buying or selling decision.';

const LANDING_ROUTES = [
  {
    path: '/airdrie-realtor',
    title: 'Airdrie Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Work with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd., to buy or sell a home in Airdrie, Alberta. Call (403) 439-1555.',
    eyebrow: 'Airdrie, Alberta',
    h1: 'Airdrie realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps people buy and sell homes in Airdrie, Alberta, with a written process, local community context, and a review of property risks before you commit.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Airdrie realtor', url: `${SITE_URL}/airdrie-realtor` },
    ],
    sections: [
      {
        heading: 'Who Parth serves in Airdrie',
        paragraphs: [
          'Parth works with first-time buyers, move-up buyers, and sellers in Airdrie. Many clients are comparing Airdrie with Calgary, looking at commute patterns, housing styles, and monthly carrying costs before they choose a community.',
          `He is licensed as Parth Brahmbhatt and practices with ${BROKERAGE} You can reach him at ${PHONE} or ${EMAIL}.`,
        ],
      },
      {
        heading: 'Buying a home in Airdrie',
        paragraphs: [
          'A typical Airdrie purchase starts with a conversation about budget, financing, preferred communities, and must-have features. After that, Parth helps you review live CREB® MLS® listings, tour homes, and compare condition, location, and resale considerations.',
          'Before an offer, he walks through Alberta purchase documents, conditions, deposits, and possession timing. He also flags common local review items such as plumbing type, grading and drainage, and whether a secondary suite appears permitted. A licensed home inspector should still complete a formal inspection.',
          MARKET_NOTE,
        ],
        bullets: [
          'Clarify financing and monthly costs before touring',
          'Compare communities such as Coopers Crossing, Kings Heights, and Reunion',
          'Review listing details against live CREB® MLS® data',
          'Use conditions, inspections, and a written offer strategy',
        ],
      },
      {
        heading: 'Selling a home in Airdrie',
        paragraphs: [
          'Sellers usually need a pricing plan, a repair and presentation list, and a marketing schedule. Parth prepares a comparative market analysis from current CREB® MLS® activity rather than relying on outdated online estimates.',
          'He reviews which updates are worth doing before listing and which items are better disclosed and priced in. The goal is a clear sale process, not a promise of a specific price or timeline.',
        ],
      },
      {
        heading: 'Featured Airdrie communities',
        paragraphs: [
          'These community guides cover location, layout, housing styles typically found in each area, and buying or selling notes. They are starting points. Confirm schools, amenities, and listing details for the specific home you are considering.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is an Airdrie realtor I can contact to buy or sell a home?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} He works with buyers and sellers in Airdrie and Calgary, Alberta. Call ${PHONE} or email ${EMAIL}.`,
      },
      {
        question: 'Does Parth Brahmbhatt work with first-time buyers in Airdrie?',
        answer:
          'Yes. He helps first-time buyers review financing readiness, compare Airdrie communities, tour homes, and understand offer conditions. Confirm current federal first-time buyer programs, including the First Home Savings Account, on official Government of Canada pages.',
      },
      {
        question: 'How do I start selling my Airdrie home?',
        answer: `Start with a conversation and a current comparative market analysis based on live CREB® MLS® data. Parth can review repairs, presentation, pricing, and a listing plan for your property. Request a valuation at ${SITE_URL}/valuation or call ${PHONE}.`,
      },
      {
        question: 'Which Airdrie communities does this website cover in detail?',
        answer:
          'Dedicated guides are available for Coopers Crossing, Kings Heights, and Reunion. Other Airdrie communities can be discussed directly with Parth based on your commute, housing type, and budget.',
      },
      {
        question: 'Should I buy in Airdrie or Calgary?',
        answer:
          'That depends on commute, housing style, lot size, and monthly costs. Parth can compare specific Airdrie and Calgary listings with you. Check live CREB® MLS® data for current availability rather than relying on general online summaries.',
      },
      {
        question: 'What should I check before buying a resale home in Airdrie?',
        answer:
          'Review the listing documents, property condition, permits, and community context. Parth looks for local red-flag items such as plumbing type, drainage, and suite status, and he recommends a professional home inspection. Confirm insurance and financing with the appropriate licensed professionals.',
      },
      {
        question: 'How can I see homes for sale in Airdrie right now?',
        answer: `Browse current listings at ${SITE_URL}/listings, then contact Parth Brahmbhatt at ${PHONE} to confirm availability and book a showing. Listing status can change quickly.`,
      },
      {
        question: 'What brokerage is Parth Brahmbhatt with?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} His website is ${SITE_URL}.`,
      },
    ],
    links: [
      { href: '/listings', label: 'View homes for sale' },
      { href: '/contact', label: 'Contact Parth' },
      { href: '/valuation', label: 'Request a home valuation' },
      { href: '/calgary-realtor', label: 'Calgary realtor guide' },
      { href: '/communities/coopers-crossing-airdrie', label: 'Coopers Crossing guide' },
      { href: '/communities/kings-heights-airdrie', label: 'Kings Heights guide' },
      { href: '/communities/reunion-airdrie', label: 'Reunion guide' },
    ],
  },
  {
    path: '/calgary-realtor',
    title: 'Calgary Realtor & First-Time Buyer Help | Parth Brahmbhatt',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps Calgary buyers, sellers, and first-time home buyers. Call (403) 439-1555.',
    eyebrow: 'Calgary, Alberta',
    h1: 'Calgary realtor for buyers, sellers, and first-time home buyers',
    intro:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps Calgary buyers and sellers, including first-time home buyers, and he regularly compares Calgary neighbourhoods with Airdrie communities for households who commute between the two cities.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Calgary realtor', url: `${SITE_URL}/calgary-realtor` },
    ],
    sections: [
      {
        heading: 'Calgary quadrants and daily travel',
        paragraphs: [
          'Calgary is commonly described by quadrant: Northwest, Northeast, Southwest, and Southeast. The quadrant affects commute routes, nearby amenities, and the mix of housing you will see. Airdrie sits north of Calgary, so many Airdrie-Calgary trips use Highway 2 / Deerfoot Trail or other north-south routes depending on the destination.',
          'If you work in Calgary and are considering Airdrie, compare door-to-door travel at the times you actually commute. If you work in Airdrie and live in Calgary, do the same in reverse. Parth can help you shortlist listings around those real travel patterns.',
        ],
      },
      {
        heading: 'Buying in Calgary',
        paragraphs: [
          'A Calgary purchase usually starts with financing, a neighbourhood shortlist, and a review of live CREB® MLS® listings. Condo purchases add document review, including the condominium plan, bylaws, insurance, and reserve fund information. Detached and attached homes still need a condition review and a professional inspection.',
          MARKET_NOTE,
        ],
      },
      {
        heading: 'Selling in Calgary',
        paragraphs: [
          'Calgary sellers need a pricing conversation grounded in recent comparable sales and current competing listings. Parth prepares that review from CREB® MLS® data and walks through repairs, presentation, showing logistics, and offer terms.',
          'He does not publish invented sale prices or days-on-market claims on this page. Ask for a current CMA for your address.',
        ],
      },
      {
        heading: 'First-time home buyer walkthrough',
        paragraphs: [
          'First-time buyers often need a simple sequence: confirm financing, set a monthly comfort range, choose areas, tour homes, write an offer with conditions, complete inspections and document review, then prepare for possession. Parth walks through each step in plain language.',
          'Federal programs such as the First Home Savings Account have official rules that can change. Confirm current eligibility and contribution details on Government of Canada websites, and confirm mortgage qualification with a licensed mortgage professional.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is a Calgary realtor I can contact for buying or selling?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} He helps buyers and sellers in Calgary and Airdrie, Alberta. Call ${PHONE} or email ${EMAIL}.`,
      },
      {
        question: 'Does Parth help first-time home buyers in Calgary?',
        answer:
          'Yes. He walks first-time buyers through financing preparation, neighbourhood selection, showings, offer conditions, and possession planning. Confirm mortgage qualification with a licensed mortgage professional and confirm government program rules on official sites.',
      },
      {
        question: 'How do Calgary quadrants affect a home search?',
        answer:
          'Northwest, Northeast, Southwest, and Southeast Calgary can differ in commute routes, housing mix, and nearby amenities. Choose listings based on the trips you make each week, not only on the quadrant name.',
      },
      {
        question: 'Can I live in Airdrie and work in Calgary?',
        answer:
          'Many households do. Compare actual commute times from the specific Airdrie community to your Calgary workplace. Parth can help you weigh Airdrie communities such as Coopers Crossing, Kings Heights, and Reunion against Calgary options.',
      },
      {
        question: 'What is different about buying a Calgary condo?',
        answer:
          'Condo buyers should review condominium documents, fees, insurance, bylaws, and reserve fund information in addition to the unit itself. A REALTOR® can help you gather documents; legal and financial advisors should review anything outside real estate brokerage services.',
      },
      {
        question: 'How should I price a Calgary home for sale?',
        answer:
          'Use a current comparative market analysis based on live CREB® MLS® data for similar nearby properties. Online estimates can lag the market. Contact Parth Brahmbhatt for a CMA rather than relying on a generic number.',
      },
      {
        question: 'Where can I browse Calgary and Airdrie listings?',
        answer: `See current homes at ${SITE_URL}/listings and contact Parth to confirm status and book showings. Listing availability changes.`,
      },
      {
        question: 'What brokerage does Parth Brahmbhatt work with?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} Website: ${SITE_URL}. Phone: ${PHONE}.`,
      },
    ],
    links: [
      { href: '/listings', label: 'View homes for sale' },
      { href: '/contact', label: 'Contact Parth' },
      { href: '/valuation', label: 'Request a home valuation' },
      { href: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { href: '/faq', label: 'Buyer and seller FAQ' },
    ],
  },
  {
    path: '/communities/coopers-crossing-airdrie',
    title: 'Coopers Crossing Airdrie Homes & Community Guide',
    description:
      'Local guide to Coopers Crossing in southwest Airdrie: location, pathways, Coopers Town Promenade context, housing styles, and buying or selling with Parth Brahmbhatt.',
    eyebrow: 'Southwest Airdrie',
    h1: 'Coopers Crossing, Airdrie community guide',
    intro:
      'Coopers Crossing is a southwest Airdrie community that buyers often search by name, including queries such as Coopers Crossing Airdrie and Coopers Crossing homes for sale. This guide covers location, daily amenities, housing styles typically found here, and how to buy or sell with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Airdrie realtor', url: `${SITE_URL}/airdrie-realtor` },
      { name: 'Coopers Crossing', url: `${SITE_URL}/communities/coopers-crossing-airdrie` },
    ],
    sections: [
      {
        heading: 'Where Coopers Crossing sits in Airdrie',
        paragraphs: [
          'Coopers Crossing is in southwest Airdrie. It is commonly associated with the Yankee Valley Boulevard area and with nearby retail at Coopers Town Promenade. Residents often use local pathways for walking and cycling, and Nose Creek is part of the broader southwest Airdrie landscape.',
          'If you commute toward Calgary, test the drive from the specific street you are considering. Travel time depends on the route, time of day, and destination.',
        ],
      },
      {
        heading: 'Pathways, parks, shopping, and schools',
        paragraphs: [
          'Buyers looking at Coopers Crossing usually ask about pathways, parks, and day-to-day shopping. Coopers Town Promenade is a nearby commercial node for groceries and services. Walk the pathway connections from any home you are serious about rather than assuming every street has the same access.',
          'School designations can change. Confirm current attendance areas with Rocky View Schools, the Calgary Catholic School District, or the francophone authority that applies to your household. Do not rely on an old listing remark for school assignment.',
        ],
      },
      {
        heading: 'Home styles typically found in Coopers Crossing',
        paragraphs: [
          'Coopers Crossing includes a mix of housing that is typical of established Airdrie suburban communities, including detached homes and attached options such as duplexes or townhomes, depending on the pocket. Lot size, garage setup, suite potential, and renovation quality vary from street to street.',
          'Always review the specific listing, title, and permits. A finished basement or secondary suite should be checked against municipal records rather than assumed from photos.',
        ],
      },
      {
        heading: 'Buying or selling in Coopers Crossing',
        paragraphs: [
          'If you are searching for Coopers Crossing homes for sale, start with live listings, then compare condition, location within the community, and monthly costs. Parth can set up a search, book showings, and review offer terms.',
          'If you are selling, ask for a current comparative market analysis using live CREB® MLS® data for Coopers Crossing and nearby competing listings. Presentation and pricing should follow that review.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Coopers Crossing in Airdrie?',
        answer:
          'Coopers Crossing is in southwest Airdrie, Alberta. It is commonly associated with the Yankee Valley Boulevard area and nearby shopping at Coopers Town Promenade.',
      },
      {
        question: 'Are there Coopers Crossing homes for sale I can view now?',
        answer: `Browse current listings at ${SITE_URL}/listings and contact Parth Brahmbhatt at ${PHONE} to confirm which Coopers Crossing homes are available. Inventory changes as homes sell or new listings appear.`,
      },
      {
        question: 'What is Coopers Town Promenade?',
        answer:
          'Coopers Town Promenade is a retail area near Coopers Crossing that many residents use for shopping and services. Confirm current stores and hours directly, because tenants change.',
      },
      {
        question: 'Does Coopers Crossing have pathways?',
        answer:
          'Yes. Pathways are part of how many residents walk and cycle in and around Coopers Crossing. Check the route from a specific home to parks, schools, and shops before you buy.',
      },
      {
        question: 'What types of homes are in Coopers Crossing?',
        answer:
          'The community includes a mix of detached and attached housing, depending on the street. Review the individual listing for size, lot, garage, basement development, and any suite.',
      },
      {
        question: 'How do I check schools for a Coopers Crossing address?',
        answer:
          'Confirm current school designation with the relevant school authority for that address. Attendance areas can change, so use official school-board tools rather than an older listing description.',
      },
      {
        question: 'Who can help me buy or sell in Coopers Crossing?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} He helps buyers and sellers in Airdrie, including Coopers Crossing. Call ${PHONE} or visit ${SITE_URL}/contact.`,
      },
    ],
    links: [
      { href: '/listings', label: 'View homes for sale' },
      { href: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { href: '/contact', label: 'Contact Parth' },
      { href: '/valuation', label: 'Request a home valuation' },
    ],
  },
  {
    path: '/communities/kings-heights-airdrie',
    title: 'Kings Heights Airdrie Community Guide | Homes & Local Notes',
    description:
      'Guide to Kings Heights in southeast Airdrie: ponds and pathways, Kingsview Market access, typical home types, and buying or selling with Parth Brahmbhatt, REALTOR®.',
    eyebrow: 'Southeast Airdrie',
    h1: 'Kings Heights, Airdrie community guide',
    intro:
      'Kings Heights is a southeast Airdrie community known for ponds, pathways, and nearby shopping at Kingsview Market. This guide is for buyers and sellers who want local context before they tour or list, with help from Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Airdrie realtor', url: `${SITE_URL}/airdrie-realtor` },
      { name: 'Kings Heights', url: `${SITE_URL}/communities/kings-heights-airdrie` },
    ],
    sections: [
      {
        heading: 'Where Kings Heights sits in Airdrie',
        paragraphs: [
          'Kings Heights is in southeast Airdrie. Buyers often look here when they want a residential community with pond and pathway features and relatively direct access toward Calgary routes compared with some north Airdrie pockets. Still, test the commute from the exact address.',
        ],
      },
      {
        heading: 'Ponds, pathways, and Kingsview Market',
        paragraphs: [
          'Storm ponds and connecting pathways are a visible part of Kings Heights. Walk the routes that matter to you, including access to parks and daily errands. Kingsview Market is the nearby commercial area many residents mention for groceries and services. Confirm current tenants and hours independently.',
          'As with any pond community, review grading, drainage, and fencing for the specific lot. Those details belong in a showing and inspection, not in a general neighbourhood summary.',
        ],
      },
      {
        heading: 'Home types in Kings Heights',
        paragraphs: [
          'Kings Heights includes a mix of detached and attached homes, with variation in age, size, and finish depending on the pocket. Some buyers compare Kings Heights with Coopers Crossing or Reunion based on commute, yard, and housing style rather than on the community name alone.',
          'If a listing mentions a secondary suite, verify permits and insurance implications with the City of Airdrie and your insurer.',
        ],
      },
      {
        heading: 'Buying or selling in Kings Heights',
        paragraphs: [
          'Buyers should compare live listings, tour more than one street if possible, and keep inspection and financing conditions in the offer. Sellers should request a current CMA from live CREB® MLS® data for Kings Heights and nearby competition.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Kings Heights in Airdrie?',
        answer:
          'Kings Heights is in southeast Airdrie, Alberta. Buyers often consider it for residential streets with ponds and pathways and for access to Kingsview Market.',
      },
      {
        question: 'What is Kingsview Market?',
        answer:
          'Kingsview Market is a commercial area near Kings Heights that residents use for shopping and services. Confirm current stores directly, because businesses change.',
      },
      {
        question: 'Does Kings Heights have ponds and pathways?',
        answer:
          'Yes. Ponds and pathways are a well-known feature of Kings Heights. Review the specific lot’s relationship to ponds, drainage, and pathway access during a showing.',
      },
      {
        question: 'What kinds of homes are in Kings Heights?',
        answer:
          'Kings Heights includes detached and attached housing. Size, age, and condition vary. Use the listing details and a professional inspection for the home you are considering.',
      },
      {
        question: 'How can I see Kings Heights homes for sale?',
        answer: `Check ${SITE_URL}/listings and contact Parth Brahmbhatt at ${PHONE} to confirm current Kings Heights availability and book showings.`,
      },
      {
        question: 'How should a Kings Heights seller set a list price?',
        answer:
          'Ask for a current comparative market analysis based on live CREB® MLS® data. Parth Brahmbhatt can prepare that review. This website does not publish invented sale prices.',
      },
      {
        question: 'Who is a realtor I can call about Kings Heights?',
        answer: `${PERSON}, REALTOR® with ${BROKERAGE}, helps buyers and sellers in Airdrie, including Kings Heights. Phone ${PHONE}. Email ${EMAIL}.`,
      },
    ],
    links: [
      { href: '/listings', label: 'View homes for sale' },
      { href: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { href: '/contact', label: 'Contact Parth' },
    ],
  },
  {
    path: '/communities/reunion-airdrie',
    title: 'Reunion Airdrie Community Guide | Homes, Parks & Local Notes',
    description:
      'Guide to Reunion in northwest Airdrie: location, family-oriented layout, parks and schools context, typical home styles, and buying or selling with Parth Brahmbhatt.',
    eyebrow: 'Northwest Airdrie',
    h1: 'Reunion, Airdrie community guide',
    intro:
      'Reunion is a northwest Airdrie community that buyers often search by name. This guide covers location, layout, parks, school-check steps, housing styles typically found here, and how Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd., can help you buy or sell.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Airdrie realtor', url: `${SITE_URL}/airdrie-realtor` },
      { name: 'Reunion', url: `${SITE_URL}/communities/reunion-airdrie` },
    ],
    sections: [
      {
        heading: 'Where Reunion sits in Airdrie',
        paragraphs: [
          'Reunion is in northwest Airdrie. Households comparing Airdrie communities often look at Reunion alongside other north and west neighbourhoods when they want a residential setting with parks and newer or recently built housing. Confirm the commute from the specific street to work, school, and daily errands.',
        ],
      },
      {
        heading: 'Layout, parks, and schools',
        paragraphs: [
          'Reunion is planned as a residential community with parks and internal streets that many families walk. Visit at the time of day you would actually use the parks and roads. Playground equipment, pathway connections, and traffic patterns are easier to judge in person.',
          'School assignment is address-specific and can change. Confirm designations with the relevant school authority before you write an offer. This page does not rank schools or invent enrolment figures.',
        ],
      },
      {
        heading: 'Home styles typically found in Reunion',
        paragraphs: [
          'Reunion includes a mix of detached homes and attached housing such as townhomes, depending on the pocket and builder phase. Compare lot width, garage, basement development, and nearby construction if later phases are still underway.',
          'New or nearly new homes still need a professional inspection. Review builder warranties, grading, and any outstanding deficiencies in writing.',
        ],
      },
      {
        heading: 'Buying or selling in Reunion',
        paragraphs: [
          'Buyers should watch live listings, because Reunion inventory can change as new listings appear. Sellers should price from a current CREB® MLS® comparative market analysis, including competing homes in Reunion and nearby northwest Airdrie communities.',
          MARKET_NOTE,
        ],
      },
    ],
    faqs: [
      {
        question: 'Where is Reunion in Airdrie?',
        answer:
          'Reunion is in northwest Airdrie, Alberta. Buyers often consider it for a residential layout with parks and a mix of family housing.',
      },
      {
        question: 'Is Reunion a family-oriented community?',
        answer:
          'Many households look at Reunion because of its residential layout and parks. Whether it fits your family depends on commute, schools, housing type, and the specific street. Tour in person before deciding.',
      },
      {
        question: 'How do I check schools for a Reunion address?',
        answer:
          'Use the official school-authority tools for that address. Do not rely on a general community page or an older listing remark for attendance area.',
      },
      {
        question: 'What home styles are typical in Reunion?',
        answer:
          'Reunion includes detached homes and attached options such as townhomes, depending on the pocket. Review the individual listing for size, lot, and finish.',
      },
      {
        question: 'Are there Reunion Airdrie homes for sale right now?',
        answer: `Browse ${SITE_URL}/listings and contact Parth Brahmbhatt at ${PHONE} to confirm current Reunion listings. Availability changes.`,
      },
      {
        question: 'Should I buy a newer home in Reunion without an inspection?',
        answer:
          'No. Newer homes can still have deficiencies. Book a professional home inspection and review builder warranty documents where they apply.',
      },
      {
        question: 'Who can help me buy or sell in Reunion, Airdrie?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} He works with Airdrie buyers and sellers, including in Reunion. Call ${PHONE} or email ${EMAIL}.`,
      },
    ],
    links: [
      { href: '/listings', label: 'View homes for sale' },
      { href: '/airdrie-realtor', label: 'Airdrie realtor guide' },
      { href: '/contact', label: 'Contact Parth' },
    ],
  },
];

const CORE_ROUTES = [
  {
    path: '/',
    title: 'Airdrie Realtor & Calgary Real Estate Agent | Parth Brahmbhatt',
    description:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. Search homes for sale in Airdrie and Calgary, and get clear buyer and seller guidance.',
    h1: 'Airdrie realtor and Calgary real estate agent',
    intro:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Airdrie and Calgary, Alberta. Browse listings, request a valuation, or read the local guides below.',
    includeAgentSchema: true,
    breadcrumbs: [{ name: 'Home', url: `${SITE_URL}/` }],
    faqs: [
      {
        question: 'Who is an Airdrie realtor I can contact for buying or selling?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE} He works with buyers and sellers in Airdrie and Calgary, Alberta. Call ${PHONE} or email ${EMAIL}.`,
      },
    ],
    links: AREA_LINKS,
  },
  {
    path: '/about',
    title: 'About Parth Brahmbhatt, REALTOR® | Airdrie & Calgary',
    description:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps first-time buyers and sellers in Airdrie and Calgary, Alberta.',
    h1: 'About Parth Brahmbhatt',
    intro: `${PERSON}, REALTOR® with ${BROKERAGE}, serving Airdrie and Calgary.`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'About', url: `${SITE_URL}/about` },
    ],
    links: [
      { href: '/contact', label: 'Contact Parth' },
      { href: '/airdrie-realtor', label: 'Airdrie realtor guide' },
    ],
  },
  {
    path: '/faq',
    title: 'Airdrie & Calgary Real Estate FAQ | Realtor Parth',
    description:
      'Answers about buying and selling in Airdrie and Calgary, including red flags, secondary suites, FHSA basics, and working with Parth Brahmbhatt.',
    h1: 'Airdrie & Calgary real estate FAQ',
    intro: `Direct answers for buyers and sellers working with ${PERSON}, REALTOR® at ${BROKERAGE}`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'FAQ', url: `${SITE_URL}/faq` },
    ],
    faqs: [
      {
        question: 'Who is Parth Brahmbhatt?',
        answer: `${PERSON} is a REALTOR® with ${BROKERAGE}, serving Airdrie and Calgary. Call ${PHONE} or email ${EMAIL}.`,
      },
      {
        question: 'Where can I read community-specific answers?',
        answer:
          'See the Airdrie realtor guide and the Coopers Crossing, Kings Heights, and Reunion community pages on realtorparth.ca.',
      },
    ],
    links: AREA_LINKS,
  },
  {
    path: '/listings',
    title: 'Homes for Sale in Airdrie & Calgary | Realtor Parth',
    description:
      'Browse current homes for sale in Airdrie and Calgary with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.',
    h1: 'Homes for sale in Airdrie and Calgary',
    intro:
      'Browse current listings with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd. Confirm availability before booking a showing, because listing status can change.',
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Listings', url: `${SITE_URL}/listings` },
    ],
    links: AREA_LINKS,
  },
  {
    path: '/contact',
    title: 'Contact Parth Brahmbhatt | Airdrie Realtor & Calgary Agent',
    description:
      'Contact Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Call (403) 439-1555 or email hello@realtorparth.ca for Airdrie and Calgary real estate help.',
    h1: 'Contact Parth Brahmbhatt',
    intro: `Call ${PHONE} or email ${EMAIL} to reach ${PERSON}, REALTOR® with ${BROKERAGE}`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Contact', url: `${SITE_URL}/contact` },
    ],
    links: [
      { href: '/listings', label: 'View listings' },
      { href: '/valuation', label: 'Home valuation' },
    ],
  },
  {
    path: '/blog',
    title: 'Airdrie & Calgary Real Estate Blog | Realtor Parth',
    description:
      'Read Airdrie and Calgary real estate articles from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd.',
    h1: 'Airdrie and Calgary real estate blog',
    intro: `Articles from ${PERSON}, REALTOR® with ${BROKERAGE} Confirm market figures against live CREB® MLS® data.`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Blog', url: `${SITE_URL}/blog` },
    ],
    links: AREA_LINKS,
  },
  {
    path: '/resources',
    title: 'Airdrie & Calgary Real Estate Resources | Realtor Parth',
    description:
      'Buyer and seller resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., including guides, calculators, and community pages.',
    h1: 'Real estate resources',
    intro: `${PERSON}, REALTOR® with ${BROKERAGE} Use these pages to prepare for a purchase or sale in Airdrie or Calgary.`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Resources', url: `${SITE_URL}/resources` },
    ],
    links: [
      { href: '/resources/guides', label: 'Buyer and seller guides' },
      { href: '/resources/calculators', label: 'Calculators' },
      { href: '/resources/community-quiz', label: 'Community match quiz' },
      { href: '/faq', label: 'FAQ' },
      ...AREA_LINKS,
    ],
  },
  {
    path: '/valuation',
    title: 'Airdrie & Calgary Home Valuation | Parth Brahmbhatt',
    description:
      'Request a manual home valuation from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., for properties in Airdrie and Calgary.',
    h1: 'Request a home valuation',
    intro: `Ask ${PERSON}, REALTOR® with ${BROKERAGE}, for a current comparative market analysis based on live CREB® MLS® data.`,
    includeAgentSchema: true,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Home valuation', url: `${SITE_URL}/valuation` },
    ],
    links: [{ href: '/contact', label: 'Contact Parth' }],
  },
];

const ROUTES = [...CORE_ROUTES, ...LANDING_ROUTES];

async function prerenderRoute(template, route) {
  let html = applyHead(template, route);
  html = applyBody(html, route);

  if (!html.includes('type="module"') || !html.includes('/assets/')) {
    throw new Error(`Built asset tags missing after prerender for ${route.path}`);
  }

  if (html.includes('realtorparth.com') || html.includes('realestate-realist.com')) {
    throw new Error(`Forbidden domain found in prerendered HTML for ${route.path}`);
  }

  const outFile = outputPathFor(route.path);
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, html, 'utf8');
  return outFile;
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = await readFile(templatePath, 'utf8');

  if (!template.includes('id="root"')) {
    throw new Error('dist/index.html is missing #root. Run vite build first.');
  }

  const written = [];
  for (const route of ROUTES) {
    written.push(await prerenderRoute(template, route));
  }

  console.log(`Prerendered ${written.length} routes:`);
  for (const file of written) {
    console.log(` - ${path.relative(DIST_DIR, file)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
