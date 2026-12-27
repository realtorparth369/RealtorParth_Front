# realtorparth.ca Readable-Layer Fix Pack — ready to upload

Built 2026-12-26. No deploy done (no site access used), no spend.
Live check same day: homepage still the 4,974-byte JS shell, llms.txt still
instagram.com/realtorparth.ca (wrong). This pack fixes both.

## What's inside (`dist/` mirrors the site root)

15 prerendered HTML pages — full text, unique title/meta, self-canonical,
OG/Twitter, one H1, real internal links, in the initial HTML (no JS needed):

- Existing: `/` `/about` `/faq` (12 Qs + FAQPage schema) `/listings` `/blog`
  `/contact` `/valuation` `/resources/guides` `/resources/calculators`
  `/resources/community-quiz`
- New: `/first-time-home-buyer-calgary`, `/first-time-home-buyer-airdrie`,
  `/gst-on-new-homes-alberta` (working GST rebate calculator),
  `/freehold-vs-condo-townhome-calgary`, `/buying-a-new-build-in-calgary`
  — each with 5-question FAQ + matching FAQPage JSON-LD
- `sitemap.xml` — 15 URLs, no /sitemap, no /favorites
- `llms.txt` — live file kept, Instagram fixed to @realtorparthca, 5 new key pages added
- `robots.txt` — unchanged live copy (AI crawlers allowed)
- RealEstateAgent schema on `/` and `/about`, sameAs @realtorparthca, no ratings

Copy is the approved Grok Part 1 + Part 2 copy verbatim. Program facts
re-verified 2026-12-26 against CRA primary sources: FTHB GST rebate 100% to
$50,000 at ≤$1M, linear phase-out to $1.5M, agreement on/after Mar 20 2025,
Form GST190, builder may credit at closing (canada.ca FTHB GST/HST rebate
pages + memorandum 19-3-10); FHSA $8,000/yr–$40,000 and HBP $60,000 usable
together (CRA). CREB® figures remain Nov 2026 as written — update monthly.

## How to upload (Parth or Grok — pick one route)

**Route A — static overlay (fastest):** upload the *contents* of `dist/` to
the site root so `/about/index.html` etc. are served at their clean URLs,
replacing the SPA shell for those routes. Keep existing assets
(`/assets/…`, `/logo_blck.jpeg`, `/og-image.webp`, `/hero.webp`). Confirm the
host serves folder index.html before any SPA fallback rewrite; add a real 404
for unknown URLs (currently soft-404).

**Route B — bake into the app build (durable):** give Grok this pack +
`build.py`; prerender these routes in the build (SSG) using this exact copy,
titles, meta, canonicals and schema, then deploy. Interactive widgets
(listings search, valuation form, quiz, calculators) can be re-added
client-side *below* the readable content — never instead of it.

Either route: do not change copy/figures without re-verifying program rules;
do not add sales/review/rating claims.

## After upload (Parth, ~15 min)

1. Search Console: submit `https://realtorparth.ca/sitemap.xml`, request
   indexing for the 5 new pages + /about + /faq.
2. Verify: `curl -s https://realtorparth.ca/about` contains
   "Diamond Realty & Associates Ltd."; titles differ per page; llms.txt shows
   realtorparthca. Then ask Muse to re-audit live.
3. GBP: confirm description/services published, add photos, fresh reviews.

## Verified locally before handoff

Unique titles (no duplicates), self-referencing canonicals, exactly one H1
per page, all JSON-LD parses, FAQ schema answers match visible text,
calculator passes the 5 acceptance tests ($475k→$23,750/$23,750/$0;
$1.25M→$62,500/$25,000/$37,500; $1.5M→$0; ineligible→$0;
$498,750 incl.→$475,000), zero occurrences of instagram.com/realtorparth.ca.
