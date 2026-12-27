#!/usr/bin/env python3
"""Generate prerendered readable HTML for realtorparth.ca from approved Grok packs.
No deploy. Output: dist/ mirroring site paths (clean-URL folders + index.html)."""
import re, json, html, pathlib, datetime
ROOT=pathlib.Path(__file__).parent
AUDIT=ROOT.parent
DIST=ROOT/"dist"
DATE="2026-12-26"
BASE="https://realtorparth.ca"

def md_inline(s):
    s=html.escape(s)
    s=re.sub(r'\[([^\]]+)\]\((/[^)]+)\)',r'<a href="\2">\1</a>',s)
    s=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
    s=re.sub(r'\*([^*]+)\*',r'<em>\1</em>',s)
    return s

def md_html(md):
    out=[]; lines=md.splitlines(); i=0; in_list=False; in_table=False
    def close_list():
        nonlocal in_list
        if in_list: out.append("</ul>"); in_list=False
    while i<len(lines):
        l=lines[i].rstrip()
        if l.startswith("|") and i+1<len(lines) and re.match(r'^\|[\s\-|]+\|$',lines[i+1]):
            close_list(); hdr=[c.strip() for c in l.strip("|").split("|")]
            out.append("<table><thead><tr>"+"".join(f"<th>{md_inline(c)}</th>" for c in hdr)+"</tr></thead><tbody>"); i+=2
            while i<len(lines) and lines[i].startswith("|"):
                cells=[c.strip() for c in lines[i].strip().strip("|").split("|")]
                out.append("<tr>"+"".join(f"<td>{md_inline(c)}</td>" for c in cells)+"</tr>"); i+=1
            out.append("</tbody></table>"); continue
        if l.startswith("## "): close_list(); out.append(f"<h2>{md_inline(l[3:])}</h2>")
        elif l.startswith("### "): close_list(); out.append(f"<h3>{md_inline(l[4:])}</h3>")
        elif re.match(r'^[-*] ',l):
            if not in_list: out.append("<ul>"); in_list=True
            out.append(f"<li>{md_inline(l[2:])}</li>")
        elif re.match(r'^\d+\. ',l):
            if not in_list: out.append("<ul>"); in_list=True
            out.append(f"<li>{md_inline(re.sub(r'^[0-9]+[.] ','',l))}</li>")
        elif l.strip()=="": close_list()
        else: close_list(); out.append(f"<p>{md_inline(l)}</p>")
        i+=1
    close_list(); return "\n".join(out)

def blockquote(text,start_marker,end_markers):
    s=text.index(start_marker); seg=text[s:]
    ends=[seg.find(m) for m in end_markers if seg.find(m)>0]
    if ends: seg=seg[:min(ends)]
    lines=[re.sub(r'^> ?','',l) for l in seg.splitlines() if l.startswith(">")]
    return "\n".join(lines).strip()

def faq_pairs(text,start_marker,end_markers):
    s=text.index(start_marker); seg=text[s:]
    ends=[seg.find(m) for m in end_markers if seg.find(m)>0]
    if ends: seg=seg[:min(ends)]
    pairs=re.findall(r'\*\*(.+?\?)\*\*\n([^\n#][^\n]*(?:\n(?!\*\*|#|---)[^\n]+)*)',seg)
    return [(q.strip(),a.strip().replace("\n"," ")) for q,a in pairs if len(a.strip())>40]

part1=(AUDIT/"grok-fix-handoff-2026-12-22.md").read_text()
part2=(AUDIT/"grok-target-searches-pack-2026-12-22.md").read_text()

AGENT={"@context":"https://schema.org","@type":"RealEstateAgent","name":"Parth Brahmbhatt",
"alternateName":"Realtor Parth, The Real Estate Realist","slogan":"Clarity. Confidence. No Bad Decisions.",
"description":"Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. who works with first-time home buyers serving Airdrie and Calgary, Alberta, with a focus on new-build duplexes and freehold townhomes.",
"url":BASE,"telephone":"+1-403-439-1555","email":"hello@realtorparth.ca",
"address":{"@type":"PostalAddress","addressLocality":"Airdrie","addressRegion":"AB","addressCountry":"CA"},
"areaServed":[{"@type":"City","name":"Airdrie, Alberta"},{"@type":"City","name":"Calgary, Alberta"}],
"memberOf":{"@type":"Organization","name":"Diamond Realty & Associates Ltd.","url":"https://diamondre.ca/"},
"knowsAbout":["First-time home buyers","New-build homes","Duplexes","Freehold townhomes","GST on new construction in Alberta"],
"sameAs":["https://www.instagram.com/realtorparthca","https://www.facebook.com/profile.php?id=61580347083811","https://share.google/BJbl7lSr7soTK3u6i"]}

def faq_schema(pairs):
    return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
        {"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in pairs]}

CSS="""body{font-family:Inter,system-ui,sans-serif;background:#FAF7EF;color:#111827;line-height:1.65;margin:0}
header,footer{background:#111827;color:#FAF7EF;padding:1rem}header a,footer a{color:#FAF7EF;margin-right:1rem}
main{max-width:820px;margin:0 auto;padding:2rem 1rem}h1{font-family:Manrope,sans-serif;line-height:1.2}
a{color:#7a5f2e}table{border-collapse:collapse;width:100%}th,td{border:1px solid #A98A56;padding:.5rem;text-align:left}
.cta{border:2px solid #A98A56;padding:1rem;margin:2rem 0}.calc label{display:block;margin:.7rem 0}
input,select{font-size:1rem;padding:.4rem}button{background:#111827;color:#FAF7EF;padding:.6rem 1.2rem;border:0}"""

NAV="""<header><strong>Parth Brahmbhatt — The Real Estate Realist</strong><nav>
<a href="/">Home</a><a href="/about">About</a><a href="/first-time-home-buyer-calgary">First-Time Buyer Calgary</a>
<a href="/first-time-home-buyer-airdrie">First-Time Buyer Airdrie</a><a href="/gst-on-new-homes-alberta">GST Guide</a>
<a href="/freehold-vs-condo-townhome-calgary">Freehold vs Condo</a><a href="/faq">FAQ</a><a href="/contact">Contact</a></nav></header>"""
FOOT="""<footer><p>Parth Brahmbhatt, REALTOR® with Diamond Realty &amp; Associates Ltd. — Airdrie &amp; Calgary, Alberta.
Call or text <a href="tel:+14034391555">(403) 439-1555</a> · <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a> ·
<a href="https://www.instagram.com/realtorparthca">Instagram @realtorparthca</a></p>
<p><a href="/about">About</a><a href="/faq">FAQ</a><a href="/contact">Contact</a><a href="/resources/guides">Guides</a></p>
<p>General information only, current as of December 2026 — not legal, tax, or mortgage advice. Program rules change; confirm your situation with your lawyer, accountant, or mortgage professional before you sign.</p></footer>"""
CTA="""<div class="cta"><p>Want the full cost picture on a specific home before you commit? Call or text Parth Brahmbhatt at
<a href="tel:+14034391555">(403) 439-1555</a>, email <a href="mailto:hello@realtorparth.ca">hello@realtorparth.ca</a>,
or <a href="/contact">contact me here</a>. Clarity. Confidence. No Bad Decisions.</p></div>"""

pages=[]
def add(path,title,meta,h1,body_md,faqs=None,extra="",schema_extra=None,ogtype="website"):
    pages.append(dict(path=path,title=title,meta=meta,h1=h1,body=body_md,faqs=faqs or [],extra=extra,schema=schema_extra,ogtype=ogtype))

about_md=blockquote(part1,"### 4A. About page",["Photo alt text"])
faq12=faq_pairs(part1,"### 4B. FAQ page",["### 4C."])
# faq12 regex may miss Q format "Q1. ...?" -> fallback parse
if len(faq12)<12:
    seg=part1[part1.index("### 4B."):part1.index("### 4C.")]
    faq12=[(q.strip(),a.strip().replace("\n"," ")) for q,a in
           re.findall(r'\*\*Q\d+\. (.+?\?)\*\*\n([^\n]+(?:\n(?!\*\*Q)[^\n]+)*)',seg)]

add("/","Airdrie & Calgary Realtor for First-Time Buyers | Parth Brahmbhatt",
"Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., helps first-time buyers in Airdrie and Calgary avoid bad decisions. (403) 439-1555.",
"REALTOR® for first-time home buyers in Airdrie & Calgary",
"""The Real Estate Realist — Clarity. Confidence. No Bad Decisions.

I am Parth Brahmbhatt, a REALTOR® with Diamond Realty & Associates Ltd. and a **first-time buyer realtor in Airdrie** also serving Calgary. I show my work on every home: the GST basis stated with both numbers, freehold vs condo fee confirmed, the community's age and phase checked, and the builder's claims checked.

Start with the [first-time home buyer Calgary guide](/first-time-home-buyer-calgary), the [first-time home buyer Airdrie guide](/first-time-home-buyer-airdrie), the [GST on new homes in Alberta guide](/gst-on-new-homes-alberta), or [freehold vs condo townhome](/freehold-vs-condo-townhome-calgary). Read [about me](/about), the [FAQs](/faq), browse [listings](/listings), or [contact me](/contact).""",
schema_extra=AGENT)
add("/about","About Parth Brahmbhatt | Airdrie & Calgary REALTOR®",
"Meet Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. serving Airdrie and Calgary. Clarity. Confidence. No Bad Decisions.",
"About Parth Brahmbhatt",about_md+"\n\nAs a **first-time buyer realtor in Airdrie** and Calgary, start with my [first-time home buyer Airdrie guide](/first-time-home-buyer-airdrie), read the [FAQs](/faq), or [contact me](/contact).",
schema_extra=AGENT)
faq_body="\n".join(f"## {q}\n\n{a}\n" for q,a in faq12)+"\nRun the numbers on the [calculators page](/resources/calculators), read the [buyer guides](/resources/guides), or [contact me](/contact)."
add("/faq","First-Time Buyer FAQs: GST, Deposits & Fees | Parth Brahmbhatt",
"Answers for first-time buyers in Alberta: GST on new builds, freehold vs condo townhomes, deposits, closing costs, and builder registration.",
"First-Time Home Buyer FAQs — Airdrie & Calgary",faq_body,faqs=faq12)

guide_specs=[
("/first-time-home-buyer-calgary","PAGE 1 —","## PAGE 2","First-Time Home Buyer Calgary 2027: Down Payment, FHSA, GST & Closing Costs",
"Buying your first home in Calgary? Parth Brahmbhatt shows the full cost: minimum down payment, FHSA and HBP, GST on new builds, and Alberta closing costs.",
"Buying Your First Home in Calgary: The Full Cost, Plainly"),
("/gst-on-new-homes-alberta","PAGE 2 —","## PAGE 3","GST on a New Home in Alberta: First-Time Buyer Rebate Up to $50,000",
"GST on a new build in Alberta is 5%. Eligible first-time buyers can get it all back, up to $50,000. Parth Brahmbhatt shows the math with real examples.",
"GST on New Homes in Alberta, Explained With Real Numbers"),
("/first-time-home-buyer-airdrie","PAGE 3 —","## PAGE 4","First-Time Home Buyer Airdrie 2027: Prices, Programs & Closing Costs",
"Buying your first home in Airdrie? Parth Brahmbhatt, first-time buyer realtor in Airdrie, shows prices, down payment, GST, and closing costs plainly.",
"Buying Your First Home in Airdrie"),
("/freehold-vs-condo-townhome-calgary","PAGE 4 —","## PAGE 5","Freehold vs Condo Townhouse in Calgary: No Condo Fees, Explained",
"Freehold or condo townhome in Calgary? Parth Brahmbhatt explains how to tell, what condo fees really cost, and the catches on both sides. No surprises.",
"Freehold or Condo Townhouse? How to Tell — and What It Costs You"),
("/buying-a-new-build-in-calgary","PAGE 5 —","## SECTION 6","Buying a New-Build Home in Calgary: Deposits, GST, Possession & Warranty",
"Buying new in Calgary or Airdrie? Parth Brahmbhatt walks through deposits, GST basis, possession dates, warranty, and builder registration —, checked and verified.",
"Buying New in Calgary Without the Surprises"),
]
for path,start,end,title,meta,h1 in guide_specs:
    body=blockquote(part2,start,["### FAQ block","### GST calculator"])
    faqs=faq_pairs(part2,part2[part2.index(start):].split("### FAQ block")[0] and start,[end]) # placeholder replaced below
    seg=part2[part2.index(start):part2.index(end,part2.index(start))]
    faq_seg=seg[seg.index("### FAQ block"):] if "### FAQ block" in seg else ""
    faqs=[(q.strip(),a.strip().replace("\n"," ")) for q,a in
          re.findall(r'\*\*(.+?\?)\*\*\n([^\n#][^\n]*(?:\n(?!\*\*|#|---|\*\*Internal|\*\*CTA)[^\n]+)*)',faq_seg)]
    faqs=[(q,re.sub(r'\s+',' ',a)) for q,a in faqs if len(a)>40][:5]
    full=body+"\n\n"+"\n".join(f"## {q}\n\n{a}\n" for q,a in faqs)
    add(path,title,meta,h1,full,faqs=faqs)

# GST calculator injected into GST page
calc="""<section class="calc"><h2>GST rebate calculator</h2>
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
</script>"""
for p in pages:
    if p["path"]=="/gst-on-new-homes-alberta": p["extra"]=calc

val_md=blockquote(part2,"### 6A.",["Add FAQ block"])
val_faqs=[("What is my home worth in Calgary or Airdrie?","It depends on recent comparable sales on your street and in your community, your home's condition and renovations, and current supply. In November 2026, benchmark prices were $559,500 in Calgary and $492,900 in Airdrie (CREB®), but your home is not a benchmark. I provide a free comparative market analysis with the comparable sales shown."),
("How much commission does a realtor charge in Alberta, and who pays it?","There is no set rate in Alberta; commission is negotiable and agreed in a signed contract, as RECA confirms. A common structure is 7% on the first $100,000 plus 3% on the balance, plus 5% GST on the commission, typically paid by the seller from proceeds at closing and shared between brokerages. On a $500,000 sale that is $19,950 including GST."),
("Is a free home evaluation really free?","Yes. I will show you the comparable sales and the supported price range with no obligation to list. If selling does not make sense for you right now, I will say so and show you why.")]
add("/valuation","What Is My Home Worth in Calgary or Airdrie? Free Home Evaluation",
"What is your home worth in Calgary or Airdrie? Parth Brahmbhatt shows the comparable sales and the commission math plainly. Free evaluation, no pressure.",
"What Is Your Home Worth — With the Comparables Shown",
val_md+"\n\n"+"\n".join(f"## {q}\n\n{a}\n" for q,a in val_faqs),faqs=val_faqs)

list_md=blockquote(part2,"### 6B.",["**Per-listing"])
add("/listings","Airdrie & Calgary Homes for Sale & Office Listings | Parth Brahmbhatt",
"Browse current Airdrie and Calgary MLS® office listings with Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Confirm price, GST basis, fees, and availability. Call (403) 439-1555.",
"Airdrie and Calgary homes for sale and office listings",list_md)

add("/blog","Calgary & Airdrie Real Estate Blog | Parth Brahmbhatt",
"Real estate insights for first-time buyers in Calgary and Airdrie: GST on new builds, freehold vs condo fees, community phases, and market updates.",
"Calgary & Airdrie Real Estate Blog",
"""Market updates and buyer guides for Calgary and Airdrie, with sources and dates shown. Start with the [first-time home buyer Calgary guide](/first-time-home-buyer-calgary), the [GST guide](/gst-on-new-homes-alberta), and [freehold vs condo townhome](/freehold-vs-condo-townhome-calgary).""")
add("/contact","Contact Parth Brahmbhatt | Airdrie & Calgary REALTOR®",
"Contact Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. Call or text (403) 439-1555 or email hello@realtorparth.ca. Airdrie & Calgary.",
"Contact Parth Brahmbhatt",
"""Call or text **(403) 439-1555**, or email **hello@realtorparth.ca**. I serve Airdrie and Calgary, Alberta, with a focus on first-time buyers, new-build duplexes, and freehold townhomes.

Before your first builder showhome visit, call me — registering alone first can cost you representation. Read the [FAQs](/faq) or the [first-time home buyer Airdrie guide](/first-time-home-buyer-airdrie) first if you like.""")
add("/resources/guides","First-Time Home Buyer Guides | Calgary & Airdrie",
"Free buyer guides from Parth Brahmbhatt: GST on new construction, freehold vs condo fees, community phase checks, and builder claims checked.",
"First-Time Home Buyer Guides",
"""- [First-time home buyer Calgary](/first-time-home-buyer-calgary)
- [First-time home buyer Airdrie](/first-time-home-buyer-airdrie)
- [GST on new homes in Alberta](/gst-on-new-homes-alberta)
- [Freehold vs condo townhome](/freehold-vs-condo-townhome-calgary)
- [Buying a new build in Calgary](/buying-a-new-build-in-calgary)
- [First-time buyer FAQs](/faq)
- [Calculators](/resources/calculators)""")
add("/resources/calculators","Mortgage & Closing Cost Calculators | Alberta Buyers",
"Calculators for Alberta home buyers: mortgage payments, GST on new builds, and closing costs. From Parth Brahmbhatt, Airdrie & Calgary REALTOR®.",
"Mortgage & Closing Cost Calculators for Alberta Buyers",
"""Use the [GST rebate calculator](/gst-on-new-homes-alberta) to see GST, the first-time buyer rebate, and cash needed at closing on a new build. Budget closing costs at about 1% to 1.5% of the price in Alberta, separate from your down payment. Read the [first-time home buyer Calgary guide](/first-time-home-buyer-calgary) for the full cheque.""")
add("/resources/community-quiz","Which Airdrie Community Fits You? | Community Quiz",
"Take the Airdrie community match quiz from Parth Brahmbhatt, REALTOR®. Compare communities by phase, amenities, and fit for first-time buyers.",
"Which Airdrie Community Fits You?",
"""Airdrie communities first-time buyers ask about include Cooper's Crossing, King's Heights, Windsong and South Windsong, Southwinds, and Bayside. The right fit depends on community phase, schools, commute, and whether the home is freehold or carries a condo fee. Start with the [first-time home buyer Airdrie guide](/first-time-home-buyer-airdrie) or [contact me](/contact).""")

def render(p):
    canon=BASE+("/" if p["path"]=="/" else p["path"])
    schemas=[]
    if p["schema"]: schemas.append(p["schema"])
    if p["faqs"]: schemas.append(faq_schema(p["faqs"]))
    schema_html="\n".join(f'<script type="application/ld+json">{json.dumps(s,ensure_ascii=False)}</script>' for s in schemas)
    return f"""<!doctype html>
<html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(p['title'])}</title><meta name="description" content="{html.escape(p['meta'],quote=True)}">
<link rel="canonical" href="{canon}"><meta name="robots" content="index, follow">
<meta property="og:type" content="{p['ogtype']}"><meta property="og:site_name" content="The Real Estate Realist">
<meta property="og:title" content="{html.escape(p['title'],quote=True)}">
<meta property="og:description" content="{html.escape(p['meta'],quote=True)}">
<meta property="og:url" content="{canon}"><meta property="og:image" content="{BASE}/og-image.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(p['title'],quote=True)}">
<meta name="twitter:description" content="{html.escape(p['meta'],quote=True)}">
<meta name="twitter:image" content="{BASE}/og-image.webp">
<link rel="icon" href="/logo_blck.jpeg"><style>{CSS}</style>{schema_html}</head>
<body>{NAV}<main><h1>{html.escape(p['h1'])}</h1>
{md_html(p['body'])}
{p['extra']}
{CTA}</main>{FOOT}</body></html>"""

import shutil
if DIST.exists(): shutil.rmtree(DIST)
for p in pages:
    out=DIST/("index.html" if p["path"]=="/" else p["path"].strip("/")+"/index.html")
    out.parent.mkdir(parents=True,exist_ok=True); out.write_text(render(p))
# sitemap (no /sitemap, no /favorites)
urls="\n".join(f"  <url><loc>{BASE}{'/' if p['path']=='/' else p['path']}</loc><lastmod>{DATE}</lastmod></url>" for p in pages)
(DIST/"sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')
# llms.txt: live copy fixed + new key pages
llms=pathlib.Path("/tmp/rp/llms-live.txt").read_text()
llms=llms.replace("instagram.com/realtorparth.ca","instagram.com/realtorparthca")
add_pages="""- [First-time home buyer Calgary](https://realtorparth.ca/first-time-home-buyer-calgary): Down payment, FHSA/HBP, GST, closing costs.
- [First-time home buyer Airdrie](https://realtorparth.ca/first-time-home-buyer-airdrie): Airdrie prices, programs, neighbourhoods.
- [GST on new homes in Alberta](https://realtorparth.ca/gst-on-new-homes-alberta): 5% GST, first-time buyer rebate up to $50,000, calculator.
- [Freehold vs condo townhome](https://realtorparth.ca/freehold-vs-condo-townhome-calgary): No-condo-fee townhomes explained.
- [Buying a new build in Calgary](https://realtorparth.ca/buying-a-new-build-in-calgary): Deposits, GST basis, possession, warranty.
"""
llms=llms.replace("## Official profiles",add_pages+"\n## Official profiles")
(DIST/"llms.txt").write_text(llms)
shutil.copy("/tmp/rp/robots-live.txt",DIST/"robots.txt")
print(f"pages={len(pages)} faq12={len(faq12)}")
for p in pages: print(p["path"],"faqs",len(p["faqs"]))
