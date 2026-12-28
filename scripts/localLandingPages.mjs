import fs from 'node:fs';

export const NON_SOLICITATION =
  'This page is general information for people researching a purchase or sale. It is not intended to solicit buyers or sellers who are already under contract with a brokerage.';

export const LOCAL_LANDING_PAGES = {
  '/airdrie-realtor': {
    path: '/airdrie-realtor',
    title: 'Airdrie Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Airdrie, Alberta. Call (403) 439-1555.',
    eyebrow: 'Airdrie, Alberta',
    h1: 'Airdrie realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps people buy and sell homes in Airdrie, Alberta. CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026. That benchmark is market context, not a price for a specific address. First-time buyers can start with down payment, closing costs, GST basis, and neighbourhood checks, then compare live listings.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Airdrie realtor', path: '/airdrie-realtor' },
    ],
    sections: [
      {
        heading: 'Who this Airdrie page is for',
        paragraphs: [
          'This page is for buyers and sellers who want a named REALTOR®, a named brokerage, and a written process. Parth Brahmbhatt practices as Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. You can call or text (403) 439-1555 or email hello@realtorparth.ca.',
          'He works with first-time buyers, households moving within Airdrie, and sellers who want a comparative market analysis based on current CREB® MLS® activity rather than an online estimate.',
        ],
      },
      {
        heading: 'Buying a home in Airdrie',
        paragraphs: [
          'An Airdrie purchase usually starts with financing, a monthly cost range, and a short list of communities. After that, the work is comparing live listings, touring homes, and checking the details that change the real cost of ownership: GST basis on a new build, freehold versus condo fee, community phase, and whether a suite or renovation is documented.',
          'Before an offer, Parth reviews Alberta purchase documents, deposits, conditions, and possession timing. A licensed home inspector should still complete a formal inspection. Confirm mortgage qualification with a licensed mortgage professional.',
        ],
        bullets: [
          'Confirm financing and monthly carrying costs before touring seriously',
          'Compare Airdrie communities such as Cooper’s Crossing, Bayside, Windsong, King’s Heights, Reunion, Cobblestone Creek, Lanark Landing, Chinook Gate, and Wildflower using the neighbourhood guides on this site',
          'Review listing details against current CREB® MLS® data',
          'Keep inspection, financing, and insurance conditions clear, checked and verified',
        ],
      },
      {
        heading: 'Airdrie market figures, with the month and source',
        paragraphs: [
          'CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. In October 2026, CREB® reported an Airdrie residential benchmark of $502,500, a detached benchmark of $587,300, and inventory of 461, in the CREB® November 2026 release. A benchmark price describes a typical home. It is not an average of every sale, and it is not a valuation of a specific address.',
          'These figures change. Dated 2027 outlook figures from CREB®, AREA, and CMHC are collected on the Airdrie and Calgary housing market forecast for 2027. Ask Parth Brahmbhatt for the latest dated CREB® monthly report and a comparative market analysis before you rely on any number for a buying or selling decision.',
        ],
      },
      {
        heading: 'Selling a home in Airdrie',
        paragraphs: [
          'Sellers usually need a pricing plan, a repair and presentation list, and a marketing schedule. Parth prepares that review from current comparable sales and competing listings. He does not publish a promised sale price or a promised timeline on this page.',
          'If you want a valuation conversation, use the home valuation page or call (403) 439-1555. The useful output is a current comparative market analysis for your address, with the comparable sales shown.',
        ],
      },
      {
        heading: 'Airdrie and Calgary together',
        paragraphs: [
          'Many households compare Airdrie with Calgary because of commute, housing style, and monthly costs. Test the drive from the specific street to the places you actually go. Then compare live listings in both cities rather than relying on a general summary.',
          'If Calgary is also on your list, read the Calgary realtor page and the first-time buyer guides linked below.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is an Airdrie realtor I can contact to buy or sell a home?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He works with buyers and sellers in Airdrie and Calgary, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.',
      },
      {
        question: 'What was the Airdrie benchmark price in November 2026?',
        answer:
          'CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. Ask for the latest dated CREB® monthly report before you use any figure for a specific home.',
      },
      {
        question: 'Does Parth Brahmbhatt work with first-time buyers in Airdrie?',
        answer:
          'Yes. He helps first-time buyers review financing readiness, compare Airdrie communities, tour homes, and understand offer conditions. Confirm current federal first-time buyer programs on official Government of Canada pages.',
      },
      {
        question: 'How do I start selling my Airdrie home?',
        answer:
          'Start with a conversation and a current comparative market analysis based on CREB® MLS® data. Parth can review repairs, presentation, pricing, and a listing plan. Request a valuation at https://realtorparth.ca/valuation or call (403) 439-1555.',
      },
      {
        question: 'Should I buy in Airdrie or Calgary?',
        answer:
          'That depends on commute, housing style, lot size, and monthly costs. Compare specific listings in both cities. Check current CREB® MLS® data rather than relying on a general online summary.',
      },
      {
        question: 'Where can I see homes for sale in Airdrie?',
        answer:
          'Browse current listings at https://realtorparth.ca/listings, then contact Parth Brahmbhatt at (403) 439-1555 to confirm availability and book a showing. Listing status can change.',
      },
      {
        question: 'What brokerage is Parth Brahmbhatt with?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. His website is https://realtorparth.ca.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/calgary-realtor', label: 'Calgary realtor page' },
      { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ: costs, communities, and commuting' },
      { to: '/first-time-home-buyer-airdrie', label: 'First-time home buyer Airdrie guide' },
      { to: '/communities', label: 'Airdrie community guides' },
      { to: '/communities/coopers-crossing', label: "Cooper's Crossing neighbourhood guide" },
      { to: '/communities/bayside', label: 'Bayside neighbourhood guide' },
      { to: '/communities/windsong', label: 'Windsong neighbourhood guide' },
      { to: '/communities/kings-heights', label: "King's Heights neighbourhood guide" },
      { to: '/communities/reunion', label: 'Reunion neighbourhood guide' },
      { to: '/communities/cobblestone-creek', label: 'Cobblestone Creek community guide' },
      { to: '/communities/lanark', label: 'Lanark Landing community guide' },
      { to: '/communities/chinook-gate', label: 'Chinook Gate community guide' },
      { to: '/communities/wildflower', label: 'Wildflower community guide' },
      { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
      { to: '/airdrie-calgary-housing-market-forecast-2027', label: 'Airdrie and Calgary housing market forecast for 2027' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/gst-on-new-homes-alberta', label: 'GST calculator and new-home GST guide' },
      { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
      { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
      { to: '/contact', label: 'Contact Parth' },
    ],
  },
  '/calgary-realtor': {
    path: '/calgary-realtor',
    title: 'Calgary Realtor | Parth Brahmbhatt, REALTOR®',
    description:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps buyers and sellers in Calgary, Alberta. Call (403) 439-1555.',
    eyebrow: 'Calgary, Alberta',
    h1: 'Calgary realtor for buyers and sellers',
    intro:
      'Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps Calgary buyers and sellers, including first-time buyers. A Calgary purchase starts with financing, down payment, closing costs, and, on a new build, a written GST basis. This page does not publish an unsourced Calgary average price or forecast. Compare live listings and the latest dated CREB® monthly report.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Calgary realtor', path: '/calgary-realtor' },
    ],
    sections: [
      {
        heading: 'Who this Calgary page is for',
        paragraphs: [
          'This page is for buyers and sellers who want a named REALTOR® and brokerage before they tour or list. Parth Brahmbhatt practices as Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Call or text (403) 439-1555 or email hello@realtorparth.ca.',
          'Calgary searches often start with quadrant, commute, and housing type. Northwest, Northeast, Southwest, and Southeast Calgary can differ in travel routes, housing mix, and nearby amenities. Choose listings around the trips you make each week.',
        ],
      },
      {
        heading: 'Buying in Calgary',
        paragraphs: [
          'A Calgary purchase usually starts with financing, a neighbourhood short list, and a review of current CREB® MLS® listings. Condo purchases add document review, including the condominium plan, bylaws, insurance, and reserve fund information. Detached and attached homes still need a condition review and a professional inspection.',
          'On a new build, confirm whether the quoted price is before GST or including GST, and confirm possession timing, checked and verified. The GST guide on this site walks through the 5% GST and the first-time buyer rebate rules that applied as of December 2026. Program rules change, so confirm your situation before you sign.',
        ],
        bullets: [
          'Match quadrant and commute to the household’s weekly routine',
          'Separate condo document review from freehold house review',
          'Use current CREB® MLS® listings rather than a stale portal snapshot',
          'Keep inspection, financing, and insurance conditions clear in the offer',
        ],
      },
      {
        heading: 'Market figures for a Calgary search',
        paragraphs: [
          'This Calgary page does not publish an unsourced average price, days-on-market figure, or inventory count. Dated 2027 outlook figures from CREB®, AREA, and CMHC are collected on the Airdrie and Calgary housing market forecast for 2027. Ask Parth Brahmbhatt for a current CREB® snapshot and a comparative market analysis for the specific homes or the specific address you are considering.',
          'If you are also comparing Airdrie, the Airdrie realtor page cites CREB® November 2026 and October 2026 Airdrie figures with the month and source shown.',
        ],
      },
      {
        heading: 'Selling in Calgary',
        paragraphs: [
          'Calgary sellers need a pricing conversation grounded in recent comparable sales and current competing listings. Parth prepares that review from CREB® MLS® data and walks through repairs, presentation, showing logistics, and offer terms.',
          'He does not publish a promised sale price on this page. Ask for a current comparative market analysis for your address.',
        ],
      },
      {
        heading: 'First-time buyers in Calgary',
        paragraphs: [
          'First-time buyers often need a simple sequence: confirm financing, set a monthly comfort range, choose areas, tour homes, write an offer with conditions, complete inspections and document review, then prepare for possession. Parth walks through each step in plain language.',
          'Federal programs such as the First Home Savings Account have official rules that can change. Confirm current eligibility on Government of Canada websites, and confirm mortgage qualification with a licensed mortgage professional. The first-time home buyer Calgary guide on this site covers down payment, GST, and closing costs in more detail.',
        ],
        bullets: [
          'Talk to a mortgage professional before you tour seriously',
          'List must-haves and nice-to-haves separately',
          'Compare Calgary and Airdrie if both are realistic options',
          'Read every condition and deadline before you sign',
        ],
      },
    ],
    faqs: [
      {
        question: 'Who is a Calgary realtor I can contact for buying or selling?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps buyers and sellers in Calgary and Airdrie, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.',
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
          'Many households do. Compare actual commute times from the specific Airdrie community to the Calgary destination. Parth can help you weigh Airdrie and Calgary listings against those travel patterns.',
      },
      {
        question: 'What is different about buying a Calgary condo?',
        answer:
          'Condo buyers should review condominium documents, fees, insurance, bylaws, and reserve fund information in addition to the unit itself. A REALTOR® can help gather documents. Legal and financial advisors should review anything outside real estate brokerage services.',
      },
      {
        question: 'How should I price a Calgary home for sale?',
        answer:
          'Use a current comparative market analysis based on CREB® MLS® data for similar nearby properties. Online estimates can lag the market. Contact Parth Brahmbhatt for that review rather than relying on a generic number.',
      },
      {
        question: 'Where can I browse Calgary and Airdrie listings?',
        answer:
          'See current homes at https://realtorparth.ca/listings and contact Parth to confirm status and book showings. Listing availability changes.',
      },
      {
        question: 'What brokerage does Parth Brahmbhatt work with?',
        answer:
          'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. Website: https://realtorparth.ca. Phone: (403) 439-1555.',
      },
    ],
    relatedLinks: [
      { to: '/listings', label: 'View homes for sale' },
      { to: '/airdrie-realtor', label: 'Airdrie realtor page' },
      { to: '/first-time-home-buyer-calgary', label: 'First-time home buyer Calgary guide' },
      { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
      { to: '/airdrie-calgary-housing-market-forecast-2027', label: 'Airdrie and Calgary housing market forecast for 2027' },
      { to: '/gst-on-new-homes-alberta', label: 'GST on new homes in Alberta' },
      { to: '/freehold-vs-condo-townhome-calgary', label: 'Freehold vs condo townhome' },
      { to: '/buying-a-new-build-in-calgary', label: 'New-build deposits and quick possession' },
      { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ' },
      { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
      { to: '/valuation', label: 'Request a home valuation' },
      { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
      { to: '/contact', label: 'Contact Parth' },
    ],
  },
};

LOCAL_LANDING_PAGES['/airdrie-home-buying-faq'] = JSON.parse(
  fs.readFileSync(new URL('../src/data/airdrieHomeBuyingFaq.json', import.meta.url), 'utf8')
);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderLocalLandingHtml(page, { site, agent, breadcrumb }) {
  const canonical = `${site}${page.path}`;
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: canonical,
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.fullAnswer || faq.answer },
    })),
  };
  const schemas = [
    agent,
    faqSchema,
    breadcrumb(page.breadcrumbs.map((item) => ({ name: item.name, url: `${site}${item.path === '/' ? '/' : item.path}` }))),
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

  const detailed = Boolean(page.sources);
  const faqs = detailed
    ? page.faqs.map((faq, index) => {
        const bullets = faq.bullets ? '<ul>' + faq.bullets.map((b) => '<li>' + escapeHtml(b) + '</li>').join('') + '</ul>' : '';
        const after = (faq.after || []).map((a) => '<p>' + escapeHtml(a) + '</p>').join('');
        const faqLinks = faq.links
          ? '<p>' + faq.links.map((l) => '<a href="' + escapeHtml(l.to) + '">' + escapeHtml(l.label) + '</a>').join(' · ') + '</p>'
          : '';
        return '<section id="question-' + (index + 1) + '"><h2>' + escapeHtml(faq.question) + '</h2><p>' + escapeHtml(faq.answer) + '</p>' + bullets + after + faqLinks + '</section>';
      }).join('')
    : (page.faqs
    .map((faq) => `<h3>${escapeHtml(faq.question)}</h3>\n<p>${escapeHtml(faq.answer)}</p>`)
    .join('\n'));

  const links = page.relatedLinks
    .map((link) => `<li><a href="${link.to}">${escapeHtml(link.label)}</a></li>`)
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
<style>body{font-family:Inter,system-ui,sans-serif;background:rgb(250,247,239);color:rgb(17,24,39);line-height:1.65;margin:0}
header,footer{background:rgb(17,24,39);color:rgb(250,247,239);padding:1rem}header a,footer a{color:rgb(250,247,239);margin-right:1rem}
.pack-brand{display:flex;align-items:center;gap:.7rem;text-decoration:none;margin-bottom:.6rem}.pack-brand img{height:42px;width:auto}.pack-brand span{color:rgb(250,247,239);font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.brokerage-logo-wrap{margin:0 0 .75rem}.brokerage-logo-wrap a{display:inline-flex;align-items:center;margin-right:0}.brokerage-logo,.brokerage-logo-wrap img{height:48px;width:auto;max-height:48px;max-width:100%;object-fit:contain;display:block}
main{max-width:820px;margin:0 auto;padding:2rem 1rem}h1{font-family:Manrope,sans-serif;line-height:1.2}
a{color:rgb(122,95,46)}.cta{border:2px solid rgb(169,138,86);padding:1rem;margin:2rem 0}</style>
${schemaHtml}
</head>
<body>
<header><a class="pack-brand" href="/"><img src="/realtor-parth-logo-gold.svg" alt="RP logo" width="42" height="50"><span>Realtor Parth · The Real Estate Realist</span></a>
<nav>
<a href="/">Home</a><a href="/about">About</a><a href="/airdrie-realtor">Airdrie realtor</a>
<a href="/calgary-realtor">Calgary realtor</a><a href="/listings">Listings</a>
<a href="/faq">FAQ</a><a href="/contact">Contact</a>
</nav></header>
<main>
<p>${escapeHtml(page.eyebrow)}</p>
<h1>${escapeHtml(page.h1)}</h1>
<p>${escapeHtml(page.intro)}</p>
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. Call or text <a href="tel:+14034391555">(403) 439-1555</a> or email <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a>.</p>
${sections}
${detailed ? '<nav aria-label="On this page"><h2>On this page</h2><ul>' + page.faqs.map((faq, index) => '<li><a href="#question-' + (index + 1) + '">' + escapeHtml(faq.question) + '</a></li>').join('') + '</ul></nav>' : '<h2>Questions people ask</h2>'}
${faqs}
<h2>Related pages</h2>
<ul>${links}</ul>
${detailed ? '<h2>Sources</h2><ul>' + page.sources.map((s) => '<li><a href="' + escapeHtml(s.to) + '">' + escapeHtml(s.label) + '</a></li>').join('') + '</ul>' : ''}
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. Serving Airdrie and Calgary, Alberta. Website: <a href="https://realtorparth.ca">https://realtorparth.ca</a></p>
<p>${escapeHtml(NON_SOLICITATION)}</p>
<p>General information only. This is not legal, tax, mortgage, or insurance advice. Confirm current program rules and listing details before you rely on them.</p>
<div class="cta"><p>Next step: use the <a href="/first-time-home-buyer-airdrie">first-time buyer checklist</a>, the <a href="/gst-on-new-homes-alberta">GST calculator</a>, or <a href="/valuation">request a valuation</a>. Call or text <a href="tel:+14034391555">(403) 439-1555</a> or <a href="/contact">contact Parth</a>.</p></div>
<p><a href="/contact">Contact Parth</a> · <a href="/listings">Browse listings</a> · <a href="/valuation">Home valuation</a></p>
</main>
<footer>
<div class="brokerage-logo-wrap"><a href="https://diamondre.ca/" target="_blank" rel="noopener noreferrer"><img class="brokerage-logo" src="/diamond-realty-logo-white.png" alt="Diamond Realty &amp; Associates Ltd." loading="lazy" width="108" height="48"></a></div>
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. — Airdrie &amp; Calgary, Alberta.
Call or text <a href="tel:+14034391555">(403) 439-1555</a> · <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a> ·
<a href="https://www.instagram.com/realtorparthca">Instagram @realtorparthca</a></p>
</footer>
</body></html>`;
}
