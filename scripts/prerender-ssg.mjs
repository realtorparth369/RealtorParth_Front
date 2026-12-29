#!/usr/bin/env node
/**
 * Route B SSG: bake approved readable-layer HTML into the Vite production build.
 * Pack copy, titles, meta, canonicals, and schema are used verbatim.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { injectGtm } from './gtm.mjs';
import { SITE_FOOTER_HTML, SITE_HEADER_HTML, SITE_SHELL_CSS } from './siteShell.mjs';
import { LEGACY_REDIRECTS } from './legacyRedirects.mjs';
import { markdownToHtml } from './blogMarkdown.mjs';
import { LOCAL_LANDING_PAGES, renderLocalLandingHtml } from './localLandingPages.mjs';
import {
  AIRDRIE_NEIGHBOURHOODS,
  AIRDRIE_NEIGHBOURHOOD_SLUGS,
  renderAirdrieNeighbourhoodHtml,
} from './airdrieNeighbourhoods.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PACK = path.join(ROOT, 'readable-layer', 'html');
const SITE = 'https://realtorparth.ca';
const API = 'https://realtorparth.ca';

const PACK_ROUTES = [
  '/',
  '/about',
  '/faq',
  '/listings',
  '/blog',
  '/contact',
  '/valuation',
  '/resources/guides',
  '/resources/calculators',
  '/resources/community-quiz',
  '/first-time-home-buyer-calgary',
  '/first-time-home-buyer-airdrie',
  '/gst-on-new-homes-alberta',
  '/freehold-vs-condo-townhome-calgary',
  '/buying-a-new-build-in-calgary',
  '/blog/gst-new-homes-alberta-notes',
  '/blog/first-time-buying-airdrie-calgary',
  '/blog/freehold-condo-townhomes-calgary-airdrie',
  '/closing-costs-fhsa-hbp-alberta',
  '/airdrie-calgary-housing-market-forecast-2027',
];

function packFile(route) {
  return route === '/'
    ? path.join(PACK, 'index.html')
    : path.join(PACK, route.replace(/^\//, ''), 'index.html');
}

function distFile(route) {
  return route === '/'
    ? path.join(DIST, 'index.html')
    : path.join(DIST, route.replace(/^\//, ''), 'index.html');
}

function extractViteAssets(viteHtml) {
  const tags = [];
  for (const match of viteHtml.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
    if (/type=["']module["']/.test(match[0]) || /\/assets\//.test(match[0])) tags.push(match[0]);
  }
  for (const match of viteHtml.matchAll(/<link\b[^>]*>/gi)) {
    if (/rel=["']stylesheet["']/.test(match[0]) || /rel=["']modulepreload["']/.test(match[0])) {
      tags.push(match[0]);
    }
  }
  return tags;
}

function mergePackPage(packHtml, assetTags) {
  const headAssets = assetTags.filter((tag) => tag.startsWith('<link'));
  const bodyAssets = assetTags.filter((tag) => tag.startsWith('<script'));
  let html = packHtml;
  if (headAssets.length) {
    html = html.replace('</head>', `${headAssets.join('\n')}\n</head>`);
  }
  html = html.replace(/<body>([\s\S]*)<\/body>/i, (_, body) => {
    const cleaned = body.replace(/<div id="root"><\/div>/g, '');
    return `<body><div id="root">${cleaned}</div>\n${bodyAssets.join('\n')}\n</body>`;
  });
  return html;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extraPage({ title, description, canonical, h1, body, schemas = [], robots = 'index, follow' }) {
  const schemaHtml = schemas
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n');
  return `<!doctype html>
<html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${robots}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Real Estate Realist">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/og-image.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${SITE}/og-image.webp">
<link rel="icon" href="/realtor-parth-logo-gold.svg">
<link rel="stylesheet" href="/redesign.css">
<style>body{font-family:Inter,system-ui,sans-serif;background:#FAF7EF;color:rgb(17,24,39);line-height:1.65;margin:0;font-size:17px}
${SITE_SHELL_CSS}
main{max-width:820px;margin:0 auto;padding:2rem 1rem}h1{font-family:Manrope,sans-serif;line-height:1.2}
a{color:#7a5f2e}</style>
${schemaHtml}
</head>
<body>
${SITE_HEADER_HTML}
<main>
<h1>${escapeHtml(h1)}</h1>
${body}
</main>
${SITE_FOOTER_HTML}
</body></html>`;
}

const AGENT = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'Parth Brahmbhatt',
  alternateName: 'Realtor Parth, The Real Estate Realist',
  description:
    'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd., serving Airdrie and Calgary, Alberta.',
  url: SITE,
  telephone: '+1-403-439-1555',
  email: 'hello@realtorparth.ca',
  address: { '@type': 'PostalAddress', addressLocality: 'Airdrie', addressRegion: 'AB', addressCountry: 'CA' },
  areaServed: [
    { '@type': 'City', name: 'Airdrie, Alberta' },
    { '@type': 'City', name: 'Calgary, Alberta' },
  ],
  memberOf: { '@type': 'Organization', name: 'Diamond Realty & Associates Ltd.', url: 'https://diamondre.ca/' },
  sameAs: [
    'https://www.instagram.com/realtorparthca',
    'https://www.facebook.com/profile.php?id=61580347083811',
    'https://share.google/BJbl7lSr7soTK3u6i',
  ],
};

function breadcrumb(items) {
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

async function fetchJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function publicCommunitySlug(community) {
  const metaTitle = community?.seo?.metaTitle?.trim() ?? '';
  if (metaTitle && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metaTitle) && !metaTitle.startsWith('demo')) {
    return metaTitle;
  }
  return slugify(community?.community) || slugify(community?.slug) || 'community';
}

function isPlaceholder(community) {
  const haystack = `${community.community ?? ''} ${community.slug ?? ''} ${community.description ?? ''}`.toLowerCase();
  return haystack.includes('demo');
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatListingDate(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}

function renderListingsSnapshot(listings) {
  if (!listings.length) {
    return '<p>No dated office listings were available from the live MLS® feed when this page was built. Confirm current homes with Parth Brahmbhatt before you rely on any listing.</p>';
  }
  const items = listings
    .map((listing) => {
      const id = listing.ListingKey;
      const address = escapeHtml(listing.UnparsedAddress || 'Property listing');
      const city = escapeHtml(listing.City || '');
      const price = listing.ListPrice
        ? `$${Number(listing.ListPrice).toLocaleString('en-CA')}`
        : 'price on request';
      const listed = formatListingDate(listing.OriginalEntryTimestamp);
      const updated = formatListingDate(listing.ModificationTimestamp);
      const status = escapeHtml(listing.StandardStatus || 'status on request');
      return `<li>
<a href="/listings/${escapeHtml(id)}">${address}</a>${city ? ` · ${city}` : ''} · ${escapeHtml(price)} · ${status}
${listed ? `<br>Listed <time datetime="${listed}">${listed}</time>` : ''}
${updated ? ` · Updated <time datetime="${updated}">${updated}</time>` : ''}
</li>`;
    })
    .join('\n');
  return `<ul>\n${items}\n</ul>`;
}

async function applyListingsSnapshot() {
  const listingsPath = distFile('/listings');
  let html = fs.readFileSync(listingsPath, 'utf8');
  const payload = await fetchJson(`${API}/api/properties/office/282923`);
  const listings = (payload?.properties || []).filter(
    (listing) => listing?.ListingKey && String(listing.StandardStatus || '').toLowerCase() !== 'sold'
  );
  if (listings.length) {
    const snapshot = renderListingsSnapshot(listings);
    if (html.includes('<!-- LISTINGS_SNAPSHOT -->')) {
      html = html.replace('<!-- LISTINGS_SNAPSHOT -->', snapshot);
    } else if (html.includes('id="dated-listings-snapshot"')) {
      html = html.replace(
        /(<section id="dated-listings-snapshot">[\s\S]*?)(?:<ul>[\s\S]*?<\/ul>|<p>No dated office listings[\s\S]*?<\/p>)/,
        `$1${snapshot}`
      );
    } else {
      html = html.replace('</main>', `<section id="dated-listings-snapshot">${snapshot}</section></main>`);
    }
  }
  const hasDatedEntries =
    /Listed <time datetime="\d{4}-\d{2}-\d{2}">/.test(html) ||
    /Updated <time datetime="\d{4}-\d{2}-\d{2}">/.test(html);
  if (!hasDatedEntries) {
    html = html.replace(/<meta name="robots" content="index, follow">/i, '<meta name="robots" content="noindex, follow">');
    const sitemapPath = path.join(DIST, 'sitemap.xml');
    const sitemap = fs.readFileSync(sitemapPath, 'utf8').replace(
      /\s*<url><loc>https:\/\/realtorparth\.ca\/listings<\/loc><lastmod>2026-12-26<\/lastmod><\/url>/,
      ''
    );
    fs.writeFileSync(sitemapPath, sitemap);
  }
  fs.writeFileSync(listingsPath, html);
  return { count: listings.length, dated: hasDatedEntries };
}

async function prerenderExtras(assetTags) {
  const extras = [];

  for (const page of Object.values(LOCAL_LANDING_PAGES)) {
    extras.push({
      route: page.path,
      html: renderLocalLandingHtml(page, { site: SITE, agent: AGENT, breadcrumb }),
    });
  }

  for (const page of AIRDRIE_NEIGHBOURHOODS) {
    extras.push({
      route: page.path,
      html: renderAirdrieNeighbourhoodHtml(page, { site: SITE, agent: AGENT, breadcrumb }),
    });
  }

  extras.push({
    route: '/communities',
    html: extraPage({
      title: 'Airdrie Community Guides | Parth Brahmbhatt',
      description:
        "Browse Airdrie community guides from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., including Cooper's Crossing, Bayside, Windsong, King's Heights, Reunion, Cobblestone Creek, Lanark Landing, Chinook Gate, Wildflower, Thorburn, and Baysprings.",
      canonical: `${SITE}/communities`,
      h1: 'Airdrie community guides',
      body: `<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., publishes community notes for Airdrie buyers. These pages describe location, commute, and neighbourhood features. Confirm current listings and fees on the <a href="/listings">listings page</a>.</p>
<p>Each guide below is a separate page. Cooper's Crossing, Bayside, Windsong, King's Heights, Reunion, Cobblestone Creek, Lanark Landing, Chinook Gate, and Wildflower already have longer neighbourhood notes. Thorburn and Baysprings now use the same guide format, with City of Airdrie sources where a public page supports the location or amenity. None of these pages ranks one community above another.</p>
<ul>
<li><a href="/communities/coopers-crossing">Cooper's Crossing neighbourhood guide</a></li>
<li><a href="/communities/bayside">Bayside neighbourhood guide</a></li>
<li><a href="/communities/windsong">Windsong neighbourhood guide</a></li>
<li><a href="/communities/kings-heights">King's Heights neighbourhood guide</a></li>
<li><a href="/communities/reunion">Reunion neighbourhood guide</a></li>
<li><a href="/communities/cobblestone-creek">Cobblestone Creek community guide</a></li>
<li><a href="/communities/lanark">Lanark Landing community guide</a></li>
<li><a href="/communities/chinook-gate">Chinook Gate community guide</a></li>
<li><a href="/communities/wildflower">Wildflower community guide</a></li>
<li><a href="/communities/thorburn">Thorburn community guide</a></li>
<li><a href="/communities/baysprings">Baysprings community guide</a></li>
</ul>`,
      schemas: [
        AGENT,
        breadcrumb([
          { name: 'Home', url: `${SITE}/` },
          { name: 'Communities', url: `${SITE}/communities` },
        ]),
      ],
    }),
  });

  extras.push({
    route: '/resources',
    html: extraPage({
      title: 'Buyer Resources for Calgary and Airdrie | Parth Brahmbhatt',
      description:
        'Buyer resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd.: guides, GST calculator, community quiz, FAQs, and local articles.',
      canonical: `${SITE}/resources`,
      h1: 'Buyer resources',
      body: `<p>These pages collect the buyer guides, calculators, and FAQs published on realtorparth.ca for people buying in Airdrie and Calgary.</p>
<ul>
<li><a href="/airdrie-realtor">Airdrie realtor</a></li>
<li><a href="/calgary-realtor">Calgary realtor</a></li>
<li><a href="/resources/guides">First-time home buyer guides</a></li>
<li><a href="/first-time-home-buyer-calgary">First-time home buyer Calgary</a></li>
<li><a href="/gst-on-new-homes-alberta">GST on new homes in Alberta</a></li>
<li><a href="/resources/calculators">Calculators</a></li>
<li><a href="/faq">FAQs</a></li>
</ul>`,
      schemas: [
        AGENT,
        breadcrumb([
          { name: 'Home', url: `${SITE}/` },
          { name: 'Resources', url: `${SITE}/resources` },
        ]),
      ],
    }),
  });

  const communities = (await fetchJson(`${API}/api/communityDetails/public`)) || [];
  for (const community of Array.isArray(communities) ? communities : []) {
    if (isPlaceholder(community)) continue;
    const slug = publicCommunitySlug(community);
    if (AIRDRIE_NEIGHBOURHOOD_SLUGS.includes(slug)) continue;
    const name = community.community || slug;
    const description =
      stripHtml(community.description).slice(0, 155) ||
      `${name} community guide for Airdrie buyers from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd.`;
    extras.push({
      route: `/communities/${slug}`,
      html: extraPage({
        title: `${name} Real Estate | Airdrie Communities`,
        description,
        canonical: `${SITE}/communities/${slug}`,
        h1: name,
        body: `<p>${escapeHtml(community.description || `${name} is an Airdrie community.`)}</p>
<p>Commute notes published on this page: downtown Calgary ${escapeHtml(community.commute?.downtown || 'not listed')}, Calgary airport ${escapeHtml(community.commute?.airport || 'not listed')}.</p>
<p>Ask Parth Brahmbhatt to confirm current listings, GST basis, and whether a home is freehold or carries a condo fee. Unsourced market snapshots are omitted.</p>
<p><a href="/communities">Back to Airdrie community guides</a> · <a href="/listings">Browse listings</a> · <a href="/contact">Contact Parth</a></p>`,
        schemas: [
          AGENT,
          breadcrumb([
            { name: 'Home', url: `${SITE}/` },
            { name: 'Communities', url: `${SITE}/communities` },
            { name, url: `${SITE}/communities/${slug}` },
          ]),
        ],
      }),
    });
  }

  const blogs = (await fetchJson(`${API}/api/blogging/blogs?status=published`)) || [];
  for (const post of Array.isArray(blogs) ? blogs : []) {
    const slug = post.slug || post._id;
    if (!slug) continue;
    if (
      [
        'gst-new-homes-alberta-notes',
        'first-time-buying-airdrie-calgary',
        'freehold-condo-townhomes-calgary-airdrie',
      ].includes(slug)
    ) {
      continue;
    }
    const title = post.title || 'Article';
    const text = stripHtml(post.content).replace(/#+\s*/g, '').replace(/\*\*/g, '');
    const description = text.slice(0, 155) || title;
    const articleHtml = await markdownToHtml(post.content || '');
    extras.push({
      route: `/blog/${slug}`,
      html: extraPage({
        title: `${title} | Realtor Parth`,
        description,
        canonical: `${SITE}/blog/${slug}`,
        h1: title,
        body: `<p>By ${escapeHtml(post.author || 'Parth Brahmbhatt')}, REALTOR® with Diamond Realty &amp; Associates Ltd.</p>
<article>${articleHtml}</article>
<p><a href="/blog">Back to the Calgary and Airdrie real estate blog</a></p>`,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            description,
            datePublished: post.publishDate || post.createdAt,
            author: { '@type': 'Person', name: 'Parth Brahmbhatt', url: `${SITE}/about` },
            publisher: { '@type': 'Organization', name: 'Diamond Realty & Associates Ltd.' },
            mainEntityOfPage: `${SITE}/blog/${slug}`,
            url: `${SITE}/blog/${slug}`,
          },
          breadcrumb([
            { name: 'Home', url: `${SITE}/` },
            { name: 'Blog', url: `${SITE}/blog` },
            { name: title, url: `${SITE}/blog/${slug}` },
          ]),
        ],
      }),
    });
  }

  const listingPayload = await fetchJson(`${API}/api/properties/office/282923`);
  const listings = listingPayload?.properties || [];
  for (const listing of listings) {
    const id = listing.ListingKey;
    if (!id) continue;
    const address = listing.UnparsedAddress || 'Property listing';
    const city = listing.City || '';
    const price = listing.ListPrice ? `$${Number(listing.ListPrice).toLocaleString('en-CA')}` : 'price on request';
    extras.push({
      route: `/listings/${id}`,
      html: extraPage({
        title: `${address} | ${price} | Airdrie & Calgary Real Estate`,
        description: stripHtml(listing.PublicRemarks).slice(0, 155) || `${address} listing in ${city}.`,
        canonical: `${SITE}/listings/${id}`,
        h1: address,
        body: `<p>${escapeHtml(city)}${city ? ', ' : ''}Alberta · ${escapeHtml(price)}</p>
<p>${escapeHtml(stripHtml(listing.PublicRemarks) || 'Contact Parth Brahmbhatt for current details on this listing.')}</p>
<p>Confirm GST basis, condo fees, and availability, checked and verified. <a href="/listings">Back to listings</a> · <a href="/contact">Contact Parth</a></p>`,
        schemas: [
          AGENT,
          breadcrumb([
            { name: 'Home', url: `${SITE}/` },
            { name: 'Listings', url: `${SITE}/listings` },
            { name: address, url: `${SITE}/listings/${id}` },
          ]),
        ],
      }),
    });
  }

  extras.push({
    route: '/userresources',
    html: extraPage({
      title: 'Downloadable Buyer Resources | Parth Brahmbhatt',
      description:
        'Downloadable real estate resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., for Airdrie and Calgary buyers and sellers.',
      canonical: `${SITE}/userresources`,
      h1: 'Downloadable buyer resources',
      robots: 'index, follow',
      body: `<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., shares downloadable guides for Airdrie and Calgary buyers and sellers. Files load from the site after this page opens.</p>
<p><a href="/resources/guides">Read the buyer guides</a> or <a href="/contact">contact Parth</a>.</p>`,
      schemas: [AGENT, breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: 'Resources', url: `${SITE}/userresources` }])],
    }),
  });

  extras.push({
    route: '/admin',
    html: extraPage({
      title: 'Admin | Realtor Parth',
      description: 'Private admin area for realtorparth.ca.',
      canonical: `${SITE}/admin`,
      h1: 'Admin',
      robots: 'noindex, nofollow',
      body: '<p>This admin area is private.</p>',
      schemas: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Admin', url: `${SITE}/admin` }],
    }),
  });

  extras.push({
    route: '/investanalysisform',
    html: extraPage({
      title: 'Investment Analysis Form | Realtor Parth',
      description: 'Private investment analysis form for realtorparth.ca.',
      canonical: `${SITE}/investanalysisform`,
      h1: 'Investment analysis form',
      robots: 'noindex, nofollow',
      body: '<p>This form is a private planning tool, not a public article.</p>',
      schemas: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Investment Analysis Form', url: `${SITE}/investanalysisform` }],
    }),
  });

  for (const redirect of LEGACY_REDIRECTS) {
    extras.push({
      route: redirect.source,
      html: extraPage({
        title: `Moved: ${redirect.source} | Realtor Parth`,
        description: `This legacy URL now points to ${redirect.target} on realtorparth.ca.`,
        canonical: `${SITE}${redirect.target}`,
        h1: 'This page has moved',
        robots: 'noindex, follow',
        body: `<p>The old address now belongs at <a href="${redirect.target}">${redirect.target}</a>.</p>
<meta http-equiv="refresh" content="0;url=${redirect.target}">`,
        schemas: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: `Moved to ${redirect.target}`, url: `${SITE}${redirect.target}` }],
      }),
    });
  }

  for (const extra of extras) {
    const out = distFile(extra.route);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, mergePackPage(extra.html, assetTags));
  }

  return extras.map((item) => item.route);
}

async function appendPublishedBlogLinks() {
  const blogs = (await fetchJson(`${API}/api/blogging/blogs?status=published`)) || [];
  if (!Array.isArray(blogs) || blogs.length === 0) return;
  const blogPath = distFile('/blog');
  let html = fs.readFileSync(blogPath, 'utf8');
  const cards = blogs
    .map((post) => {
      const slug = post.slug || post._id;
      if (!slug) return '';
      return `<a class="nav-card" href="/blog/${escapeHtml(slug)}">${escapeHtml(post.title || slug)}</a>`;
    })
    .filter(Boolean)
    .join('\n');
  if (!cards || html.includes('/blog/6b33de33dd3c090f2ed17bb8')) return;
  html = html.replace('</div>\n<details class="faq-card">', `</div>\n<h2>More published articles</h2>\n<div class="card-grid">\n${cards}\n</div>\n<details class="faq-card">`);
  fs.writeFileSync(blogPath, html);
}

function appendIndexableCommunityUrls() {
  const sitemapPath = path.join(DIST, 'sitemap.xml');
  let sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const route of ['/communities', '/communities/baysprings', '/communities/thorburn', '/userresources']) {
    const loc = `${SITE}${route}`;
    if (sitemap.includes(`<loc>${loc}</loc>`)) continue;
    sitemap = sitemap.replace('</urlset>', `  <url><loc>${loc}</loc><lastmod>2026-12-29</lastmod></url>\n</urlset>`);
  }
  fs.writeFileSync(sitemapPath, sitemap);
}

async function appendPublishedBlogPostsToSitemap() {
  const blogs = (await fetchJson(`${API}/api/blogging/blogs?status=published`)) || [];
  if (!Array.isArray(blogs) || blogs.length === 0) {
    throw new Error('Published blog API returned no posts; sitemap was not updated.');
  }
  const sitemapPath = path.join(DIST, 'sitemap.xml');
  let sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const post of blogs) {
    const slug = post.slug || post._id;
    if (!slug) continue;
    const loc = `${SITE}/blog/${slug}`;
    if (sitemap.includes(`<loc>${loc}</loc>`)) continue;
    const rawStamp = String(post.publishDate || post.updatedAt || post.createdAt || '2026-12-29');
    const parsedStamp = new Date(rawStamp);
    const stamp = Number.isNaN(parsedStamp.getTime()) ? '2026-12-29' : parsedStamp.toISOString().slice(0, 10);
    sitemap = sitemap.replace('</urlset>', `  <url><loc>${loc}</loc><lastmod>${stamp}</lastmod></url>\n</urlset>`);
  }
  fs.writeFileSync(sitemapPath, sitemap);
}

async function main() {
  const viteIndex = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const assetTags = extractViteAssets(viteIndex);
  if (!assetTags.some((tag) => tag.includes('/assets/'))) {
    throw new Error('Vite asset tags were not found in dist/index.html');
  }

  for (const route of PACK_ROUTES) {
    const html = mergePackPage(fs.readFileSync(packFile(route), 'utf8'), assetTags);
    const out = distFile(route);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
  }

  fs.copyFileSync(path.join(PACK, 'sitemap.xml'), path.join(DIST, 'sitemap.xml'));
  fs.copyFileSync(path.join(PACK, 'llms.txt'), path.join(DIST, 'llms.txt'));
  fs.copyFileSync(path.join(PACK, 'robots.txt'), path.join(DIST, 'robots.txt'));

  const extraRoutes = await prerenderExtras(assetTags);
  await appendPublishedBlogPostsToSitemap();
  await appendPublishedBlogLinks();
  appendIndexableCommunityUrls();
  const notFoundHtml = extraPage({
    title: 'Page not found | Realtor Parth',
    description: 'This page is not available on realtorparth.ca.',
    canonical: `${SITE}/404.html`,
    h1: 'Page not found',
    robots: 'noindex, nofollow',
    body: '<p>The page you requested is not on this website.</p><p><a href="/">Home</a> · <a href="/listings">Listings</a> · <a href="/contact">Contact</a></p>',
    schemas: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Page not found', url: `${SITE}/404.html` }],
  });
  fs.writeFileSync(path.join(DIST, '404.html'), mergePackPage(notFoundHtml, assetTags));
  const { renderReviewPage } = await import('./reviewPage.mjs');
  const review = await renderReviewPage();
  const reviewHtml = extraPage({
    title: review.title,
    description: review.description,
    canonical: review.canonical,
    h1: '',
    body: '',
    schemas: [{
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: review.title,
      description: review.description,
      url: review.canonical,
    }],
  }).replace(/<body>[\s\S]*<\/body>/i, () => `<body>${SITE_HEADER_HTML}${review.body}${SITE_FOOTER_HTML}</body>`);
  const reviewOut = distFile('/review');
  fs.mkdirSync(path.dirname(reviewOut), { recursive: true });
  fs.writeFileSync(reviewOut, mergePackPage(reviewHtml, assetTags));

  const listingsSnapshot = await applyListingsSnapshot();
  injectGtmIntoDistHtml(DIST);
  console.log(
    `Prerendered ${PACK_ROUTES.length} pack routes and ${extraRoutes.length} additional public routes. Listings snapshot: ${listingsSnapshot.count} entries, dated=${listingsSnapshot.dated}.`
  );
}

function injectGtmIntoDistHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectGtmIntoDistHtml(full);
      continue;
    }
    if (!entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(full, 'utf8');
    fs.writeFileSync(full, injectGtm(html));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
