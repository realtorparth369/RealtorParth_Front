export const LEGACY_REDIRECTS = [
  {
    source: "/communities/Airdrie's premier estate community.",
    target: '/communities/coopers-crossing',
    reason: "Public community slug for Cooper's Crossing",
  },
  {
    source: '/communities/Where neighbors become friends.',
    target: '/communities/reunion',
    reason: 'Public community slug for Reunion',
  },
  {
    source: '/communities/Connectivity and convenience.',
    target: '/communities/kings-heights',
    reason: "Public community slug for King's Heights",
  },
  {
    source: '/communities/Active lifestyle by the water',
    target: '/communities/baysprings',
    reason: 'Public community data maps this tagline to Baysprings, and /communities/baysprings exists',
  },
  {
    source: '/communities/Established charm and mature trees.',
    target: '/communities/thorburn',
    reason: 'Public community data maps this tagline to Thorburn, and /communities/thorburn exists',
  },
  {
    source: '/communities/Modern living in harmony with nature.',
    target: '/communities/windsong',
    reason: 'Public community slug for Windsong',
  },
  { source: '/blog/list', target: '/blog', reason: 'Legacy blog index' },
  { source: '/sellers', target: '/valuation', reason: 'Legacy seller URL' },
];

export function redirectHtml({ source, target }) {
  const canonical = `https://realtorparth.ca${target}`;
  return `<!doctype html>
<html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moved: ${source} | Realtor Parth</title>
<meta name="description" content="This legacy URL now points to ${target} on realtorparth.ca.">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0;url=${target}">
<link rel="stylesheet" href="/redesign.css">
</head>
<body>
${''}
<main>
<h1>This page has moved</h1>
<p>The old address <code>${source}</code> now belongs at <a href="${target}">${target}</a>.</p>
</main>
</body></html>`;
}
