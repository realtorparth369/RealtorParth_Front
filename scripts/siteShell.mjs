export const SITE_SHELL_CSS = `
html,body{max-width:100%;overflow-x:clip}
.site-header{position:sticky;top:0;z-index:60;background:rgb(17,24,39);color:#FAF7EF;border-bottom:1px solid rgba(169,138,86,.35);max-width:100%}
.site-header-inner{max-width:1180px;width:100%;margin:0 auto;padding:.7rem 1rem;display:flex;align-items:center;justify-content:space-between;gap:.6rem;box-sizing:border-box}
.site-brand{display:flex;align-items:center;gap:.7rem;text-decoration:none;min-height:44px;min-width:0;flex:1 1 auto}
.site-brand img{height:42px;width:auto;flex:0 0 auto}
.site-brand span{color:#FAF7EF;font-weight:700;letter-spacing:.04em;text-transform:uppercase;line-height:1.15;min-width:0}
.site-brand small{display:block;color:#C9AB72;font-size:.68rem;letter-spacing:.16em;font-weight:600}
.site-nav{display:flex;flex-wrap:wrap;gap:.35rem .85rem;align-items:center}
.site-nav a{color:#FAF7EF;text-decoration:none;min-height:44px;display:inline-flex;align-items:center;padding:.2rem 0}
.site-nav a:hover,.site-nav a:focus-visible{color:#C9AB72}
.site-call,.site-call:visited,.site-call:hover,.site-call:focus-visible,a.site-call,a.site-call:visited,a.site-call:hover,a.site-call:focus-visible{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.55rem .95rem;border-radius:999px;background:#A98A56;color:rgb(17,24,39) !important;font-weight:700;text-decoration:none;white-space:nowrap}
.site-call:hover,.site-call:focus-visible,a.site-call:hover,a.site-call:focus-visible{background:#C9AB72;color:rgb(17,24,39) !important}
.cta-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:.8rem 0}
.home-link-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:1.2rem 0}
.home-link-card{display:flex;align-items:center;min-height:44px;padding:.85rem 1rem;border:1px solid #A98A56;border-radius:16px;background:#fff;color:rgb(17,24,39);text-decoration:none;font-weight:700}
.site-footer{background:rgb(17,24,39);color:#FAF7EF;padding:2rem 1rem 2.4rem}
.site-footer-inner{max-width:1180px;margin:0 auto;display:grid;gap:1.2rem}
.site-footer a{color:#FAF7EF}
.site-footer .site-brand{margin-bottom:.4rem}
.site-footer .brokerage-logo-wrap{margin:.4rem 0 .8rem}
.site-footer .brokerage-logo,.site-footer .brokerage-logo-wrap img,.rp-brokerage-logo{height:48px;width:auto;max-height:48px;max-width:100%;object-fit:contain;display:block}
.site-footer p{margin:.35rem 0;line-height:1.55}
@media (max-width:760px){
  .site-header-inner{flex-wrap:nowrap;gap:.45rem;padding:.55rem .75rem}
  .site-nav{width:100%;gap:.25rem .7rem}
  .site-brand span{font-size:.72rem}
  .site-brand small{display:none}
}
`;

export const SITE_HEADER_HTML = `<header class="site-header"><div class="site-header-inner">
<a class="site-brand" href="/"><img src="/realtor-parth-logo-gold.svg" alt="RP logo" width="42" height="50"><span>Realtor Parth<small>The Real Estate Realist</small></span></a>
<nav class="site-nav" aria-label="Main">
<a href="/">Home</a><a href="/about">About</a><a href="/listings">Listings</a><a href="/communities/coopers-crossing">Communities</a><a href="/gst-on-new-homes-alberta">GST</a><a href="/blog">Blog</a><a href="/faq">FAQ</a><a href="/valuation">Valuation</a><a href="/contact">Contact</a>
</nav>
<a class="site-call" href="tel:+14034391555">Call</a>
</div></header>`;

export const SITE_FOOTER_HTML = `<footer class="site-footer"><div class="site-footer-inner">
<a class="site-brand" href="/"><img src="/realtor-parth-logo-gold.svg" alt="RP logo" width="42" height="50"><span>Realtor Parth<small>The Real Estate Realist</small></span></a>
<div class="brokerage-logo-wrap"><a href="https://diamondre.ca/" target="_blank" rel="noopener noreferrer"><img class="brokerage-logo" src="/diamond-realty-logo-white.png" alt="Diamond Realty &amp; Associates Ltd." loading="lazy" width="108" height="48"></a></div>
<p>Clarity. Confidence. No bad decisions.</p>
<p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd.</p>
<p>Call or text <a href="tel:+14034391555">(403) 439-1555</a> · <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a> · <a href="https://www.instagram.com/realtorparthca">Instagram @realtorparthca</a></p>
<p>Diamond Realty &amp; Associates Ltd. · #201, 811 Manning Rd NE, Calgary, AB T2E 7L4</p>
<p>General information only, current as of December 2026 — not legal, tax, or mortgage advice.</p>
</div></footer>`;
