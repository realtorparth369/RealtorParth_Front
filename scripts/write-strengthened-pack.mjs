#!/usr/bin/env node
/**
 * Writes strengthened readable-layer HTML for the live money pages.
 * FAQ JSON-LD is generated from the same Q&A objects that appear on the page.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACK = path.join(ROOT, 'readable-layer', 'html');
const SITE = 'https://realtorparth.ca';

const STYLE = `body{font-family:Inter,system-ui,sans-serif;background:#FAF7EF;color:#111827;line-height:1.65;margin:0}
header,footer{background:#111827;color:#FAF7EF;padding:1rem}header a,footer a{color:#FAF7EF;margin-right:1rem}
.brokerage-logo-wrap{margin:0 0 .75rem}.brokerage-logo-wrap a{display:inline-flex;align-items:center;margin-right:0}.brokerage-logo,.brokerage-logo-wrap img{height:48px;width:auto;max-height:48px;max-width:100%;object-fit:contain;display:block}
main{max-width:820px;margin:0 auto;padding:2rem 1rem}h1{font-family:Manrope,sans-serif;line-height:1.2}
a{color:#7a5f2e}table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}th,td{border:1px solid #A98A56;padding:.5rem;text-align:left}
.cta{border:2px solid #A98A56;padding:1rem;margin:2rem 0}.calc label{display:block;margin:.7rem 0}
input,select{font-size:1rem;padding:.4rem}button,input[type="submit"]{background:#111827;color:#FAF7EF;padding:.6rem 1.2rem;border:0}button:hover,button:focus-visible,input[type="submit"]:hover,input[type="submit"]:focus-visible{background:#0b1220;color:#FFFFFF}`;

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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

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

function renderFaqs(faqs) {
  return faqs.map((faq) => `<h2>${escapeHtml(faq.q)}</h2>\n<p>${escapeHtml(faq.a)}</p>`).join('\n');
}

function page({ route, title, description, h1, ogType = 'website', schemas, body }) {
  const canonical = route === '/' ? `${SITE}/` : `${SITE}${route}`;
  const schemaHtml = schemas
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('');
  return `<!doctype html>
<html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}"><meta name="robots" content="index, follow">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="The Real Estate Realist">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${SITE}/og-image.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${SITE}/og-image.webp">
<link rel="icon" href="/logo_blck.jpeg"><style>${STYLE}</style>${schemaHtml}</head>
<body><header><strong>Parth Brahmbhatt — The Real Estate Realist</strong><nav>
<a href="/">Home</a><a href="/about">About</a><a href="/first-time-home-buyer-calgary">First-Time Buyer Calgary</a>
<a href="/first-time-home-buyer-airdrie">First-Time Buyer Airdrie</a><a href="/gst-on-new-homes-alberta">GST Guide</a>
<a href="/freehold-vs-condo-townhome-calgary">Freehold vs Condo</a><a href="/airdrie-home-buying-faq">Airdrie FAQ</a>
<a href="/faq">FAQ</a><a href="/valuation">Valuation</a><a href="/contact">Contact</a></nav></header><main><h1>${escapeHtml(h1)}</h1>
${body}
<div class="cta"><p>Want the full cost picture on a specific home before you commit? Call or text Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., at
<a href="tel:+14034391555">(403) 439-1555</a>, email <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a>,
or <a href="/contact">contact me here</a>. Clarity. Confidence. No Bad Decisions.</p></div></main><footer><div class="brokerage-logo-wrap"><a href="https://diamondre.ca/" target="_blank" rel="noopener noreferrer"><img class="brokerage-logo" src="/diamond-realty-logo-white.png" alt="Diamond Realty &amp; Associates Ltd." loading="lazy" width="108" height="48"></a></div><p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. — Airdrie &amp; Calgary, Alberta.
Call or text <a href="tel:+14034391555">(403) 439-1555</a> · <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a> ·
<a href="https://www.instagram.com/realtorparthca">Instagram @realtorparthca</a></p>
<p><a href="/about">About</a><a href="/faq">FAQ</a><a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a><a href="/contact">Contact</a><a href="/resources/guides">Guides</a><a href="/valuation">Home valuation</a></p>
<p>General information only, current as of December 2026 — not legal, tax, or mortgage advice. Program rules change; confirm your situation with your lawyer, accountant, or mortgage professional before you sign.</p></footer></body></html>
`;
}

function write(route, html) {
  const out = route === '/' ? path.join(PACK, 'index.html') : path.join(PACK, route.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

const GST_CALC = `<section class="calc"><h2>GST rebate calculator</h2>
<label>Quoted price ($) <input id="price" type="number" value="475000" min="0"></label>
<label>Quoted price is <select id="basis"><option value="before">before GST</option><option value="including">including GST</option></select></label>
<label>Eligible first-time buyer? <select id="elig"><option value="yes">Yes</option><option value="no">No</option><option value="unsure">Not sure</option></select></label>
<label>Builder credits rebate at closing? <select id="credit"><option value="yes">Yes</option><option value="no">No — I claim it</option><option value="unknown">Unknown</option></select></label>
<button type="button" onclick="calcGST()">Calculate</button><p id="result" aria-live="polite"></p>
<p>Estimate only, based on the federal first-time home buyers' GST rebate rules current as of December 2026. Eligibility depends on the CRA's first-time buyer tests and your agreement date (on or after March 20, 2025). Confirm with your lawyer or accountant before you sign.</p></section>
<script>
function calcGST(){var q=+document.getElementById('price').value||0;
var before=document.getElementById('basis').value==='including'?q/1.05:q;
var gst=before*0.05,rebate=0;
if(document.getElementById('elig').value==='yes'){
 if(before<=1000000)rebate=Math.min(gst,50000);
 else if(before<1500000)rebate=Math.min(gst,50000*(1500000-before)/500000);}
var credit=document.getElementById('credit').value==='yes';
var cash=credit?gst-rebate:gst;
var f=function(n){return '$'+n.toLocaleString('en-CA',{maximumFractionDigits:0})};
document.getElementById('result').textContent='Price before GST '+f(before)+' · GST '+f(gst)+' · Estimated rebate '+f(rebate)+' · Net GST cost '+f(gst-rebate)+' · GST cash needed at closing '+f(cash)+' · Total including GST '+f(before+gst);}
calcGST();
</script>`;

const pages = [];

pages.push({
  route: '/first-time-home-buyer-airdrie',
  title: 'First-Time Home Buyer Airdrie: Down Payment, Closing Costs, FHSA and HBP',
  description:
    'First-time home buyer Airdrie guide: down payment, Alberta closing costs, FHSA and HBP, GST, and land title checks. CREB November 2026 benchmark $492,900.',
  h1: 'First-time home buyer guide for Airdrie',
  faqs: [
    {
      q: 'What is the average home price in Airdrie right now?',
      a: 'CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. A benchmark price describes a typical home. It is not an average of every sale and it is not a price for a specific address. Check the latest dated CREB® monthly report before you rely on any figure.',
    },
    {
      q: 'How much down payment do I need for a first home in Airdrie?',
      a: 'CMHC states that for a home priced at $500,000 or less, the minimum down payment is 5%. Above $500,000 and below $1.5 million, the minimum is 5% of the first $500,000 plus 10% of the remainder. Confirm your own qualification with a licensed mortgage professional.',
    },
    {
      q: 'Can I use the FHSA and the Home Buyers’ Plan for an Airdrie purchase?',
      a: 'Yes, if you meet each program’s rules. As of December 2026, CRA pages list FHSA participation room of $8,000 in the year you open the account and a $40,000 lifetime limit, and an HBP withdrawal limit of $60,000. Confirm eligibility on the official CRA pages before you count the money.',
    },
    {
      q: 'What closing and land title checks should an Airdrie first-time buyer complete?',
      a: 'Alberta has no provincial land transfer tax. Budget for Land Titles registration, legal fees, title insurance or a Real Property Report as your lawyer advises, insurance, and adjustments. Ask your lawyer to review title, caveats, and whether the home is freehold or condominium before you remove conditions.',
    },
    {
      q: 'Do I pay GST on a new home in Airdrie?',
      a: 'Yes. GST at 5% generally applies to a newly built home in Alberta unless the builder states that the quoted price includes GST. An eligible first-time buyer may recover GST under CRA rules verified in December 2026. Confirm the GST basis and rebate timing, checked and verified before you sign.',
    },
  ],
  body: (faqs) => `<p>A first-time home buyer in Airdrie needs a down payment, closing costs, and, on a new build, a checked GST basis before signing. CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026, in the December 1, 2026 release. That benchmark describes a typical Airdrie home. It is not an average of every sale and it is not a price for a specific address. Confirm federal down-payment, FHSA, and Home Buyers’ Plan rules with a mortgage professional, and confirm Alberta Land Titles and legal costs with your lawyer. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., helps first-time buyers compare Airdrie homes with those checks verified.</p>
<h2>Dated Airdrie market context from CREB®</h2>
<p>CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026 (CREB® December 1, 2026 release). In October 2026, CREB® reported an Airdrie residential benchmark of $502,500, a detached benchmark of $587,300, and inventory of 461 (CREB® November 2026 release). A benchmark is not a forecast and not a listing price. For a current outlook, read the latest dated CREB® monthly report and compare live listings rather than relying on an unsourced average.</p>
<h2>Down payment, FHSA, and Home Buyers’ Plan</h2>
<p>CMHC’s published minimum down payment is 5% when the price is $500,000 or less. Above $500,000 and below $1.5 million, the minimum is 5% of the first $500,000 plus 10% of the remainder. Homes at $1.5 million or more need 20% down for CMHC insurance purposes. On a $475,000 example used only as arithmetic, 5% is $23,750. Your lender still reviews income, debts, and credit.</p>
<p>As of December 2026, CRA pages state that FHSA participation room is $8,000 in the year you open your first FHSA, with a $40,000 lifetime limit, and that the Home Buyers’ Plan withdrawal limit is $60,000. CRA also states that a qualifying FHSA withdrawal and an HBP withdrawal can be used for the same qualifying home if you meet each program’s conditions. Confirm your situation with a mortgage broker or accountant. The same federal programs are covered on the <a href="/first-time-home-buyer-calgary">first-time home buyer Calgary guide</a>.</p>
<h2>Closing costs and Alberta land title checks</h2>
<p>Alberta has no provincial land transfer tax. Closing still includes Land Titles registration, legal fees, insurance, and adjustments. The Government of Alberta Land Titles fee schedule, checked December 2026, lists a transfer of land at $50 plus $5 per $5,000 of value, and a mortgage registration at $50 plus $5 per $5,000 of the principal amount. Your lawyer confirms the current fee and the rest of the closing cheque. Ask the lawyer to review title, caveats, easements, and whether the home is freehold or condominium.</p>
<h2>GST, freehold versus condo fee, and neighbourhoods</h2>
<p>On a new Airdrie home, ask whether the quoted price is before GST or including GST, and get both numbers checked and verified. See the <a href="/gst-on-new-homes-alberta">GST on new homes in Alberta guide</a> and calculator. Confirm freehold versus condo fee on any townhome: <a href="/freehold-vs-condo-townhome-calgary">freehold vs condo townhome</a>. Neighbourhood notes: <a href="/communities/coopers-crossing">Cooper’s Crossing</a>, <a href="/communities/bayside">Bayside</a>, <a href="/communities/windsong">Windsong</a>, <a href="/communities/kings-heights">King’s Heights</a>, and <a href="/communities/reunion">Reunion</a>. More Airdrie buyer questions are on the <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>.</p>
<p>Use the <a href="/blog/first-time-buying-airdrie-calgary">first-time buyer checklist</a>, run numbers on the <a href="/resources/calculators">calculators page</a>, browse current homes on <a href="/listings">listings</a>, or request a selling review on <a href="/valuation">valuation</a>. Call or text (403) 439-1555.</p>
${renderFaqs(faqs)}`,
});

pages.push({
  route: '/first-time-home-buyer-calgary',
  title: 'First-Time Home Buyer Calgary: Down Payment, FHSA, HBP and Closing Costs',
  description:
    'First-time home buyer Calgary guide covering down payment, FHSA and HBP, GST on new builds, Alberta closing costs, and land title checks. December 2026.',
  h1: 'First-time home buyer guide for Calgary',
  faqs: [
    {
      q: 'How much down payment do I need to buy a house in Calgary?',
      a: 'CMHC states that the minimum down payment is 5% when the price is $500,000 or less. Above $500,000 and below $1.5 million, the minimum is 5% of the first $500,000 plus 10% of the remainder. Confirm qualification with a licensed mortgage professional.',
    },
    {
      q: 'Can I use the FHSA and the RRSP Home Buyers’ Plan together in Calgary?',
      a: 'CRA states that you can use a qualifying FHSA withdrawal and an HBP withdrawal for the same qualifying home if you meet each program’s conditions. As of December 2026, CRA lists FHSA room of $8,000 in the opening year, a $40,000 lifetime limit, and an HBP limit of $60,000.',
    },
    {
      q: 'How much are closing costs on a home in Alberta?',
      a: 'Alberta has no provincial land transfer tax. Budget for Land Titles registration, legal fees, insurance, and adjustments, then ask your lawyer for the exact figure. The Alberta Land Titles fee schedule checked in December 2026 lists $50 plus $5 per $5,000 of value to register a transfer.',
    },
    {
      q: 'Do first-time buyers get GST back on a new home in Alberta?',
      a: 'CRA’s first-time home buyers’ GST/HST rebate, verified December 2026, can return up to 100% of the GST, up to $50,000, on a qualifying new home valued at $1 million or less. Eligibility depends on your situation and the agreement date. Confirm before you sign.',
    },
    {
      q: 'Where should a Calgary first-time buyer check current market figures?',
      a: 'Use the latest dated CREB® monthly report for Calgary and, if you are also comparing Airdrie, the dated Airdrie figures published on this site. A benchmark or average is not a price for a specific home. Ask for a comparative market analysis of the homes you are considering.',
    },
  ],
  body: (faqs) => `<p>A first-time home buyer in Calgary needs a down payment, closing costs, and, on a new build, a checked GST basis before signing. CMHC’s published minimum down payment is 5% when the price is $500,000 or less. CRA pages verified in December 2026 list FHSA and Home Buyers’ Plan limits that can help fund that down payment if you qualify. Alberta has no provincial land transfer tax, but Land Titles, legal fees, and insurance still belong in the budget. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., walks Calgary first-time buyers through those costs checked and verified.</p>
<h2>Down payment rules to confirm with a mortgage professional</h2>
<p>CMHC states that for a purchase price of $500,000 or less, the minimum down payment is 5%. When the price is above $500,000, the minimum is 5% of the first $500,000 plus 10% of the remainder. At $1.5 million or more, CMHC mortgage loan insurance is not available and 20% down is required. With less than 20% down, mortgage loan insurance generally applies. Your mortgage professional quotes the premium and confirms whether you qualify.</p>
<h2>FHSA and Home Buyers’ Plan, cited to CRA in December 2026</h2>
<p>CRA states that FHSA participation room in the year you open your first FHSA is $8,000, and that the lifetime FHSA limit is $40,000. CRA states that the Home Buyers’ Plan withdrawal limit is currently $60,000, repaid to the RRSP under HBP rules. CRA also states that both can be used for the same qualifying home if you meet each program’s conditions. Confirm eligibility before you count the money. The same programs apply in Airdrie: see the <a href="/first-time-home-buyer-airdrie">first-time home buyer Airdrie guide</a>.</p>
<h2>GST on a new Calgary home</h2>
<p>Resale homes in Alberta are generally exempt from GST. A new build generally has 5% GST unless the builder states that the price includes GST. CRA’s first-time buyer GST rebate rules, verified December 2026, are explained with a calculator on the <a href="/gst-on-new-homes-alberta">GST guide</a>. Ask the builder, checked and verified, whether any rebate is credited at closing or claimed later by you.</p>
<h2>Closing costs and land title checks in Alberta</h2>
<p>Budget for Land Titles registration, legal fees, title insurance or a Real Property Report as your lawyer advises, home insurance, and property-tax adjustments. The Alberta Land Titles fee schedule checked December 2026 lists a transfer at $50 plus $5 per $5,000 of value. Your lawyer confirms the current total. Also confirm freehold versus condo fee: <a href="/freehold-vs-condo-townhome-calgary">freehold vs condo townhome</a>.</p>
<h2>Market figures without a forecast</h2>
<p>This Calgary guide does not publish an unsourced Calgary average price or a price forecast. If you are comparing Airdrie, CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026 (CREB® December 1, 2026 release). For Calgary, read the latest dated CREB® monthly report and compare the specific homes you are considering.</p>
<p>Use the <a href="/blog/first-time-buying-airdrie-calgary">first-time buyer checklist</a>, the <a href="/resources/calculators">calculators page</a>, the <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>, <a href="/listings">listings</a>, <a href="/valuation">valuation</a>, or <a href="/contact">contact</a>.</p>
${renderFaqs(faqs)}`,
});

pages.push({
  route: '/gst-on-new-homes-alberta',
  title: 'Is GST Included in a New Home Price in Alberta? Rebate and Calculator',
  description:
    'Is GST included in a new home price in Alberta? Usually check and verify. 5% GST, CRA first-time buyer rebate rules verified December 2026, and a calculator.',
  h1: 'Is GST included in a new home price in Alberta?',
  faqs: [
    {
      q: 'Is GST included in a new home price in Alberta?',
      a: 'Not always. Some builders quote a price before GST and some quote a price that includes GST. Ask for the price before GST, the GST amount, and the total, checked and verified before you sign.',
    },
    {
      q: 'Do I pay GST on a new-build home in Alberta?',
      a: 'Yes. GST at 5% generally applies to a newly built home in Alberta. There is no provincial sales tax in Alberta, so 5% is the GST rate to confirm. Always confirm the GST basis, checked and verified, before you sign.',
    },
    {
      q: 'How much GST can eligible first-time buyers recover on a new home?',
      a: 'CRA pages verified in December 2026 state that an eligible first-time buyer can recover up to 100% of the GST, up to $50,000, on a qualifying new home valued at $1 million or less. The rebate is reduced between $1 million and $1.5 million, and no rebate is available at $1.5 million or more.',
    },
    {
      q: 'Do I pay GST on a resale home in Alberta?',
      a: 'Generally no. Resale homes are usually exempt from GST. A substantially renovated home can be treated like new construction. If you are unsure, get the answer checked and verified before you remove conditions.',
    },
    {
      q: 'How do I claim the first-time buyer GST rebate?',
      a: 'CRA states that the builder may credit the rebate, or you may apply after paying the tax, generally within two years of taking ownership. Which path applies changes the cash you need on possession day, so confirm it checked and verified before signing.',
    },
  ],
  body: (faqs) => `<p>GST is not always included in a new home price in Alberta. Some builders quote before GST and some quote including GST, so the first question to check is which basis the advertised price uses. GST at 5% generally applies to a newly built home. CRA pages verified in December 2026 state that an eligible first-time buyer can recover up to 100% of that GST, up to $50,000, on a qualifying new home valued at $1 million or less. Confirm the GST basis, rebate eligibility, and whether the builder credits any rebate at closing, all checked and verified, before you sign. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., reviews those checked numbers with Airdrie and Calgary buyers.</p>
<h2>Builder-included GST versus plus-GST contracts</h2>
<p>When a builder publishes a clear GST basis, use that checked figure as the starting point, then copy the same numbers onto the contract: price before GST, GST amount, and total. A plus-GST contract adds 5% on top of the quoted price. An including-GST contract already contains the tax. Advertising that mentions a rebate is not the same as a checked statement of how the rebate is applied.</p>
<h2>CRA first-time buyer GST rebate, verified December 2026</h2>
<p>Canada Revenue Agency pages for the first-time home buyers’ GST/HST rebate, checked December 2026, state:</p>
<ul>
<li>For a new home valued at or below $1 million, the rebate is up to 100% of the GST, to a maximum of $50,000.</li>
<li>Between $1 million and $1.5 million, the maximum rebate is gradually reduced.</li>
<li>At or above $1.5 million, there is no rebate.</li>
<li>The agreement of purchase and sale with the builder must be entered into on or after March 20, 2025 and before 2031.</li>
</ul>
<p>Eligibility tests include age, citizenship or permanent residence, and the first-time buyer occupancy rules on the CRA site. Confirm your situation with the CRA, your lawyer, or an accountant. Official pages: <a href="https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/gst-hst-rebates/first-time-home-buyers-gst-hst-rebate.html">CRA first-time home buyers’ GST/HST rebate</a>.</p>
<h2>Worked GST examples</h2>
<table><thead><tr><th>Price before GST</th><th>GST 5%</th><th>Rebate if eligible</th><th>Net GST if eligible</th></tr></thead><tbody>
<tr><td>$450,000</td><td>$22,500</td><td>$22,500</td><td>$0</td></tr>
<tr><td>$475,000</td><td>$23,750</td><td>$23,750</td><td>$0</td></tr>
<tr><td>$1,000,000</td><td>$50,000</td><td>$50,000</td><td>$0</td></tr>
<tr><td>$1,250,000</td><td>$62,500</td><td>$25,000</td><td>$37,500</td></tr>
<tr><td>$1,500,000</td><td>$75,000</td><td>$0</td><td>$75,000</td></tr>
</tbody></table>
<p>These rows are arithmetic from the 5% GST rate and the CRA rebate caps above. They are not listing prices. If you are not an eligible first-time buyer, the GST column is a cost of buying new and belongs beside a resale comparison.</p>
<p>Related pages: <a href="/blog/gst-new-homes-alberta-notes">GST checked-and-verified notes</a>, <a href="/buying-a-new-build-in-calgary">new-build deposits and possession</a>, <a href="/first-time-home-buyer-calgary">Calgary first-time buyer guide</a>, <a href="/first-time-home-buyer-airdrie">Airdrie first-time buyer guide</a>, <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>, <a href="/resources/calculators">calculators</a>, <a href="/valuation">valuation</a>, and <a href="/contact">contact</a>.</p>
${renderFaqs(faqs)}
${GST_CALC}`,
});

pages.push({
  route: '/freehold-vs-condo-townhome-calgary',
  title: 'Freehold vs Condo Townhome Calgary and Airdrie: No Condo Fees Explained',
  description:
    'Freehold vs condo townhomes in Calgary and Airdrie: no condo fee on freehold, monthly cost math, insurance, reserve funds, and exterior maintenance tradeoffs.',
  h1: 'Freehold vs condo townhomes in Calgary and Airdrie',
  faqs: [
    {
      q: 'What is the difference between a freehold and a condo townhouse?',
      a: 'With a freehold townhome, you generally own the home and the land it sits on, and there is no monthly condo fee. You handle your own exterior maintenance and insurance. With a condo townhome, you own your unit and share common property, and you pay a monthly condo fee. They can look similar; the monthly cost and rules are not.',
    },
    {
      q: 'Are there townhomes with no condo fees in Calgary and Airdrie?',
      a: 'Yes. A freehold townhome generally has no condo fee. Some freehold homes still pay a homeowners’ association fee for community amenities. Confirm fee status, checked and verified on the specific listing.',
    },
    {
      q: 'How should I compare monthly cost on a freehold townhome and a condo townhome?',
      a: 'Add the mortgage payment, property tax, insurance, utilities, any condo or HOA fee, and a maintenance reserve. A condo fee may cover exterior work and a reserve fund. A freehold owner budgets those items personally. Compare the total over the years you expect to own the home.',
    },
    {
      q: 'How can I tell if a townhouse is freehold or condo?',
      a: 'Check the listing’s property type and legal description, and ask whether a condo corporation and monthly fee exist. Do not rely on photos or headlines. On a new build, get the answer from the builder, checked and verified before you sign.',
    },
    {
      q: 'Is freehold always better than condo?',
      a: 'No. Freehold usually means no condo fee and more owner responsibility for exterior repairs and insurance. A condo townhome can include exterior maintenance in the fee, but fees can change and special assessments are possible. Compare total cost and the documents for the specific home.',
    },
  ],
  body: (faqs) => `<p>A freehold townhome in Calgary or Airdrie generally has no monthly condo fee, while a condo townhome that looks similar usually does. The monthly difference is the fee, plus what that fee covers: exterior maintenance, insurance, snow removal, and reserve-fund contributions. Freehold owners budget those items themselves. Confirm the legal structure, checked and verified before you compare two asking prices. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., checks freehold versus condo fee on homes he reviews in both cities.</p>
<h2>Monthly cost math, without invented fee averages</h2>
<p>This page does not publish a median condo fee or a claimed share of freehold sales. Those figures change and are easy to misuse. Use the fee on the listing in front of you. Then compare:</p>
<ul>
<li>Purchase price, plus GST basis if the home is new</li>
<li>Mortgage payment</li>
<li>Property tax and home insurance</li>
<li>Condo fee or HOA fee, or $0 if none applies</li>
<li>A personal reserve for roof, siding, windows, and other exterior work if you are freehold</li>
</ul>
<p>Lenders count condo fees in qualification, so confirm the payment with your mortgage professional. A lower purchase price with a rising fee can cost more over the years you expect to live there.</p>
<h2>Insurance, reserve fund, and exterior maintenance</h2>
<p>On a freehold townhome, you arrange building insurance and you pay for exterior repairs. Shared walls may be governed by a party-wall or similar agreement; ask your lawyer to review it. On a condo townhome, the corporation’s insurance and reserve fund matter as much as the current fee. Review the budget, reserve fund study, bylaws, insurance certificate, and recent minutes before you remove conditions. A low fee with a thin reserve fund can become a later bill.</p>
<h2>Bare land condo and HOA fees</h2>
<p>Some homes are bare land condominiums: you own the lot and still pay condo fees for shared roads or amenities. Some freehold homes pay an HOA fee. “No condo fee” in a headline does not always mean no monthly fee at all. Confirm the exact structure, checked and verified.</p>
<p>Related pages: <a href="/blog/freehold-condo-townhomes-calgary-airdrie">monthly-cost checks</a>, <a href="/gst-on-new-homes-alberta">GST guide</a>, <a href="/buying-a-new-build-in-calgary">new-build guide</a>, <a href="/first-time-home-buyer-calgary">Calgary first-time buyer guide</a>, <a href="/first-time-home-buyer-airdrie">Airdrie first-time buyer guide</a>, <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>, <a href="/listings">listings</a>, <a href="/valuation">valuation</a>, and <a href="/contact">contact</a>. Use the <a href="/resources/calculators">calculators page</a> after you have the checked fee and GST basis.</p>
${renderFaqs(faqs)}`,
});

pages.push({
  route: '/buying-a-new-build-in-calgary',
  title: 'New Build Deposit and Quick Possession Homes in Calgary and Airdrie',
  description:
    'New build deposit structure and quick possession homes in Calgary and Airdrie. Confirm GST basis, lot specs, fees, and timelines, checked and verified before you sign.',
  h1: 'New build deposits and quick possession homes in Calgary and Airdrie',
  faqs: [
    {
      q: 'How does a new-build deposit usually work in Alberta?',
      a: 'Each builder sets the deposit schedule in the builder’s contract. Deposits are often staged. Read how much is due at each stage, when it is due, and under what conditions any of it is refundable, and get those terms checked and verified before you sign.',
    },
    {
      q: 'What is a quick possession home?',
      a: 'A quick possession home is already built or nearly built, so the possession window is usually shorter than a pre-sale home that still has to be constructed. Confirm the possession date, inclusions, lot, and GST basis, checked and verified.',
    },
    {
      q: 'Is GST included in a builder’s advertised price?',
      a: 'Not always. Some builders quote before GST and some including GST. Get the price before GST, the GST amount, and any rebate treatment checked and verified before you sign.',
    },
    {
      q: 'What happens if a builder’s possession date moves?',
      a: 'Builder contracts commonly allow possession timing to change with notice. Get the possession window and notice terms checked and verified, and keep a buffer if a lease or school start depends on the date. Quick-possession homes usually carry less timing uncertainty than pre-sale homes.',
    },
    {
      q: 'Should I speak with a REALTOR® before registering at a showhome?',
      a: 'Yes. Talk to your REALTOR® before your first showhome visit. Many builders require your agent to be registered with you at first contact. A short call to (403) 439-1555 before that visit keeps your representation clear.',
    },
  ],
  body: (faqs) => `<p>A new-build deposit in Calgary or Airdrie is set by the builder’s contract, often in stages, and a quick possession home is already built or nearly built so the move-in window is usually shorter than a pre-sale. Builders who put the deposit schedule, GST basis, lot, inclusions, and possession window checked and verified make the purchase easier to compare. Confirm those items, checked and verified before you sign. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., reviews new-build paperwork with buyers in both cities.</p>
<h2>Start with builder clarity, then confirm it checked and verified</h2>
<p>Many Calgary and Airdrie builders publish floor plans, specification sheets, and deposit schedules. That transparency is useful. Still transfer the key points onto the contract: deposit amounts and dates, GST basis, lot number and lot premium if any, included finishes, and the possession window. Checking and verifying those contract figures protects both the buyer and the builder’s stated offer.</p>
<h2>Deposit structure</h2>
<p>Read the builder’s deposit schedule before you sign. Note each installment, the due date, and the refund conditions if financing or timing changes. Ask how long a mortgage rate hold lasts compared with the build timeline, and plan that gap with your mortgage professional.</p>
<h2>Quick possession versus pre-sale</h2>
<p>Quick possession and completed spec homes let you see more of the finished product and usually shorten construction timing. Pre-sale homes can offer earlier lot choice and a longer wait. Neither is automatically better. Match the timeline to your lease, sale, or school start, and get the possession window checked and verified.</p>
<h2>GST basis, lot specs, fees, and warranty</h2>
<p>Ask whether the quoted price is before GST or including GST. See the <a href="/gst-on-new-homes-alberta">GST guide and calculator</a>. Confirm freehold versus condo fee: <a href="/freehold-vs-condo-townhome-calgary">freehold vs condo townhome</a>. Alberta’s New Home Buyer Protection Act sets minimum warranty coverage; confirm the home is enrolled and the builder is licensed. Walk the lot, grade, and neighbouring construction before you treat a rendering as finished.</p>
<p>Related pages: <a href="/first-time-home-buyer-calgary">Calgary first-time buyer guide</a>, <a href="/first-time-home-buyer-airdrie">Airdrie first-time buyer guide</a>, <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>, <a href="/blog/gst-new-homes-alberta-notes">GST notes</a>, <a href="/listings">listings</a>, <a href="/resources/calculators">calculators</a>, <a href="/valuation">valuation</a>, and <a href="/contact">contact</a>.</p>
${renderFaqs(faqs)}`,
});

pages.push({
  route: '/valuation',
  title: 'What Is My Home Worth in Airdrie or Calgary? Valuation and Commission',
  description:
    'What is your home worth in Airdrie or Calgary? Comparable-sales valuation and negotiable commission explained clearly with Parth Brahmbhatt.',
  h1: 'What is your home worth in Airdrie or Calgary?',
  faqs: [
    {
      q: 'How does a comparative market analysis differ from an automated online estimate?',
      a: 'An automated online estimate uses a model and public records. It does not inspect the home, confirm renovations, or weigh the most recent nearby sales the way a comparative market analysis does. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., prepares a CMA from current comparable sales and competing listings, then shows the sales used. An online number can start a conversation. It is not a listing price.',
    },
    {
      q: 'How is a City of Airdrie or City of Calgary tax assessment different from a selling price?',
      a: 'A municipal assessment is prepared for property tax. It can lag the market and uses mass-appraisal methods, not a showing of your home. A selling price depends on current buyer demand, condition, competing listings, and recent comparable sales. Use the assessment for tax questions. Use a current comparative market analysis when you are deciding whether and how to sell.',
    },
    {
      q: 'What does the Equity Audit cover when a seller asks for a valuation?',
      a: 'The Equity Audit is a seller review of the address, recent comparable sales, competing listings, and condition or presentation items that affect price, plus the likely net after typical selling costs. It is not an appraisal and it is not a promised sale price. The useful output is a checked range with the comparable sales shown.',
    },
    {
      q: 'What information goes into pricing a home for sale in Airdrie or Calgary?',
      a: 'Pricing uses recent comparable sales, current competing listings, location and lot, condition and renovations, and whether the home is freehold or carries a condo fee. CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026. A benchmark describes a typical home. It is not a valuation of a specific address.',
    },
    {
      q: 'Is real estate commission a fixed rate in Alberta?',
      a: 'No. Commission is negotiable and is agreed in a signed contract. There is no standard industry rate that every brokerage must charge. Ask what services the fee covers, whether GST applies to the commission, and how listing and buyer-brokerage compensation is handled, then keep the signed agreement before work starts.',
    },
    {
      q: 'Does requesting a home valuation create an obligation to list the property?',
      a: 'No. A valuation request is a conversation and a comparative market analysis. You can use the information and decide not to sell. Any listing agreement, if you later choose to list, is a separate written contract with Diamond Realty & Associates Ltd.',
    },
  ],
  body: (faqs) => `<p>Your home’s worth in Airdrie or Calgary is estimated from recent comparable sales and current competing listings. A comparative market analysis shows the sales used, how your home differs, and a checked range. CREB® reported Airdrie’s total residential benchmark price at $492,900 in November 2026; that citywide benchmark describes a typical Airdrie home and is separate from a valuation of your address. Commission is negotiable and agreed in a signed contract. Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd., prepares that review for sellers in both cities.</p>
<h2>Comparable-sales math, shown clearly</h2>
<p>A useful valuation starts with recent sold homes that are similar in location, size, style, lot, and condition. Current competing listings show what buyers can choose today. Adjustments are explained: a finished basement, a documented suite, a condo fee, or a busy street can change the comparison. The output is a range with the comparable sales listed, not a promised sale price.</p>
<h2>Three numbers people mix up</h2>
<p>A comparative market analysis is an evidence-based selling range. An appraisal is a formal valuation, usually ordered by a lender. A City of Airdrie or City of Calgary assessment is for property tax and can lag the market. For a selling decision, use the CMA with comparables shown.</p>
<h2>Commission, without a claimed standard rate</h2>
<p>RECA requires real estate compensation to be agreed. Commission is negotiable. Ask what services the fee covers, whether GST applies to the commission, and how listing and buyer-brokerage compensation will be handled. Whatever is agreed goes in a written service agreement before work starts.</p>
<p>Dated Airdrie context: CREB® November 2026 benchmark $492,900 (December 1, 2026 release); CREB® October 2026 residential benchmark $502,500, detached benchmark $587,300, and inventory 461 (CREB® November 2026 release). Check the latest dated CREB® monthly report before you treat any figure as current. Related pages: <a href="/airdrie-realtor">Airdrie realtor</a>, <a href="/calgary-realtor">Calgary realtor</a>, <a href="/listings">listings</a>, <a href="/airdrie-home-buying-faq">Airdrie home buying FAQ</a>, <a href="/first-time-home-buyer-airdrie">first-time buyer Airdrie</a>, and <a href="/contact">contact</a>. If you are buying rather than selling, start with the <a href="/resources/calculators">calculators page</a>.</p>
${renderFaqs(faqs)}`,
});

for (const item of pages) {
  const canonical = `${SITE}${item.route}`;
  write(
    item.route,
    page({
      ...item,
      schemas: [
        AGENT,
        faqSchema(item.faqs),
        breadcrumb([
          { name: 'Home', url: `${SITE}/` },
          { name: item.h1, url: canonical },
        ]),
      ],
      body: item.body(item.faqs),
    })
  );
}

console.log(`Wrote ${pages.length} strengthened pack pages`);
