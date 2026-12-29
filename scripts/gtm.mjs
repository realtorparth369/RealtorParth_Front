// Realtor Parth GA4 tag injected into prerendered pages.
export const GTM_ID = 'G-1PNFR9KQ9V';
export const GTM_HEAD = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1PNFR9KQ9V"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-1PNFR9KQ9V');
</script>`;
export const GTM_BODY = '';
export function injectGtm(html) {
  if (html.includes('gtag/js?id=G-1PNFR9KQ9V')) return html;
  return html.replace('</head>', GTM_HEAD + '\n</head>');
}
