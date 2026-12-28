import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { PACK_HTML, parsePackHtml } from '../readable/packHtml';
import {
  BROKERAGE_NAME,
  EMAIL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  PHONE_E164,
} from '../constants/site';

const CommunityGrid = lazy(() => import('../components/CommunityGrid'));
const FeaturedListings = lazy(() => import('../components/FeaturedListings'));

const CHECKS = [
  {
    num: '01',
    title: 'GST basis, stated',
    body: (
      <>
        Is the price <b>plus GST or GST included</b>? On a $500,000 home that one line is a $25,000
        difference. I get the basis checked and verified and quote you the <b>all-in cost</b> — never
        just the headline.
      </>
    ),
  },
  {
    num: '02',
    title: 'Freehold or condo fee?',
    body: (
      <>
        Two townhomes can look identical — one is <b>freehold with no condo fee</b>, the other carries
        a monthly fee. I verify the tenure and the fee before it ever reaches your shortlist.
      </>
    ),
  },
  {
    num: '03',
    title: 'Community phase & lot',
    body: (
      <>
        Which phase is the community in, what is still coming around your lot, and is the{' '}
        <b>exact lot</b> the one being advertised? Early-phase living and a finished community are two
        different purchases.
      </>
    ),
  },
  {
    num: '04',
    title: 'Builder claims, checked',
    body: (
      <>
        Size, finishes, possession date, warranty process — if it matters to your decision, I get it{' '}
        <b>checked and verified</b>. And if it cannot be confirmed, you hear that from me before you
        sign.
      </>
    ),
  },
];

function formatCad(value: number) {
  return `$${Math.round(value).toLocaleString('en-CA')}`;
}

export default function Home() {
  const parsed = parsePackHtml(PACK_HTML['/']);
  const [openCheck, setOpenCheck] = useState(0);
  const [price, setPrice] = useState(500000);
  const [plusGst, setPlusGst] = useState(true);

  const math = useMemo(() => {
    const quoted = Math.max(0, price);
    const base = plusGst ? quoted : quoted / 1.05;
    const gst = plusGst ? quoted * 0.05 : quoted - base;
    const total = plusGst ? quoted + gst : quoted;
    return { base, gst, total };
  }, [price, plusGst]);

  return (
    <div className="rp-home">
      <SEOHead
        title={parsed.title}
        description={parsed.description}
        url={parsed.canonical}
        schema={parsed.schemas}
      />

      <header className="rp-hero">
        <div className="rp-wrap">
          <nav className="rp-nav" aria-label="Main">
            <div className="rp-side">
              <a href="#math">The Math</a>
              <a href="#checks">Four Checks</a>
            </div>
            <Link className="rp-brand" to="/" aria-label="Realtor Parth — home">
              <img src="/realtor-parth-logo-gold.svg" alt="RP logo" width="50" height="58" />
              <span className="rp-bname">
                <b>Realtor Parth</b>
                <small>The Real Estate Realist</small>
              </span>
            </Link>
            <div className="rp-side r">
              <Link to="/about">Why Me</Link>
              <Link to="/contact">Book 20 Min</Link>
            </div>
            <a className="rp-nav-call" href={`tel:${PHONE_E164}`}>
              Call Parth
            </a>
          </nav>

          <div className="rp-hero-grid">
            <div className="rp-hero-copy">
              <div className="rp-manifesto">
                <span className="rp-eyebrow">NO HYPE. VERIFIED.</span>
                <h1>
                  Clarity. Confidence.
                  <span className="gold">No bad decisions.</span>
                </h1>
                <svg className="rp-scribble" viewBox="0 0 430 14" aria-hidden="true">
                  <path d="M4 9 C 90 3, 210 12, 426 6" stroke="#c9ab72" strokeWidth="6" fill="none" strokeLinecap="round" />
                  <path d="M30 13 C 140 8, 300 13, 400 10" stroke="#c9ab72" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".7" />
                </svg>
                <span className="rp-tagline rp-script">* Clarity. Confidence. No bad decisions.</span>
              </div>

              <p className="rp-hero-sub">
                Everyone shows you the home. <strong>I show you the math behind the home.</strong> If
                the math doesn&apos;t work, I&apos;ll tell you to walk away.
              </p>
              <p className="rp-hero-pledge">
                {PERSON_NAME}, {PERSON_TITLE} · {BROKERAGE_NAME}
              </p>

              <div className="rp-cta-row">
                <Link className="rp-btn rp-btn-gold" to="/contact">
                  20-min math check →
                </Link>
                <Link className="rp-btn rp-btn-ghost" to="/gst-on-new-homes-alberta">
                  GST calculator
                </Link>
              </div>
            </div>

            <figure className="rp-hero-img">
              <span className="rp-logo-badge" aria-hidden="true">
                <img src="/realtor-parth-logo-gold.svg" alt="" />
              </span>
              <img
                className="portrait"
                src="/parth-headshot-2026.jpg"
                alt="Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd."
                width="640"
                height="641"
                decoding="async"
                // @ts-expect-error fetchpriority is valid on img
                fetchpriority="high"
              />
              <figcaption>
                <b>{PERSON_NAME}</b>
                <span>
                  {PERSON_TITLE} · {BROKERAGE_NAME}
                </span>
              </figcaption>
            </figure>
          </div>

          <div className="rp-proof-strip" aria-label="The Four Checks">
            <span>
              <b>✓</b> GST basis stated
            </span>
            <span>
              <b>✓</b> Freehold vs condo fee
            </span>
            <span>
              <b>✓</b> Community phase checked
            </span>
            <span>
              <b>✓</b> Builder claims checked
            </span>
          </div>

          <div className="rp-steps" aria-hidden="true">
            <div className="s1" />
            <div className="s2">Clarity. Confidence. No bad decisions.</div>
          </div>
        </div>
      </header>

      <div className="rp-sheet">
        <section>
          <div className="rp-wrap">
            <p className="rp-kicker">Hey, I&apos;m {PERSON_NAME}</p>
            <h2 className="rp-big-serif">
              I show you the math
              <br />
              <span className="rp-hl">behind the home.</span>
            </h2>
            <p className="rp-lede">
              {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME}, helping buyers in Airdrie and
              Calgary see the all-in cost before they commit.
            </p>
            <p className="rp-belief">
              A headline price is not a cost. The real cost is the all-in number — GST basis, condo
              fee, community phase, and builder claims, checked and verified. Clarity. Confidence. No
              bad decisions.
            </p>
            <div className="rp-center">
              <a className="rp-btn rp-btn-navy" href="#checks">
                The Four Checks
              </a>
            </div>
          </div>
        </section>

        <section className="rp-math" id="math">
          <div className="rp-wrap">
            <p className="rp-kicker">Start here · 30 seconds</p>
            <h2 className="rp-big-serif">
              What does that price
              <br />
              <span className="rp-hl">actually cost?</span>
            </h2>
            <div className="rp-math-grid">
              <div>
                <img
                  src="/parth-headshot-2026.jpg"
                  alt="Parth Brahmbhatt, REALTOR®"
                  width="640"
                  height="641"
                />
                <p className="rp-fine">
                  New homes in Alberta carry 5% GST. Builders quote it two ways — added on top, or
                  already inside the price. Same home, two different totals. Use the full{' '}
                  <Link to="/gst-on-new-homes-alberta">GST calculator</Link> for rebate estimates.
                </p>
              </div>
              <div className="rp-calc" aria-label="GST all-in cost calculator">
                <label htmlFor="homePrice">Builder&apos;s quoted price</label>
                <div className="rp-price-line">
                  <span className="cur">$</span>
                  <input
                    id="homePrice"
                    type="text"
                    inputMode="numeric"
                    value={price.toLocaleString('en-CA')}
                    onChange={(event) =>
                      setPrice(Number(event.target.value.replace(/[^0-9]/g, '')) || 0)
                    }
                    aria-label="Quoted price in dollars"
                  />
                </div>
                <input
                  type="range"
                  min={300000}
                  max={900000}
                  step={5000}
                  value={Math.min(900000, Math.max(300000, price))}
                  onChange={(event) => setPrice(Number(event.target.value))}
                  aria-label="Adjust quoted price"
                />
                <div className="rp-seg" role="group" aria-label="How GST is quoted">
                  <button type="button" aria-pressed={plusGst} onClick={() => setPlusGst(true)}>
                    Price is + GST
                  </button>
                  <button type="button" aria-pressed={!plusGst} onClick={() => setPlusGst(false)}>
                    GST included
                  </button>
                </div>
                <div className="rp-rows">
                  <div>
                    <span>Home price (before GST)</span>
                    <b>{formatCad(math.base)}</b>
                  </div>
                  <div>
                    <span>GST (5%)</span>
                    <b>{formatCad(math.gst)}</b>
                  </div>
                  <div className="total">
                    <span>Your all-in cost</span>
                    <b>{formatCad(math.total)}</b>
                  </div>
                </div>
                <Link className="rp-btn rp-btn-gold" to="/gst-on-new-homes-alberta">
                  Open the GST calculator →
                </Link>
                <p className="rp-fine">
                  Estimate only. First-time buyer GST relief may reduce the GST on eligible new homes.
                  Confirm eligibility with the CRA or a tax professional.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="checks">
          <div className="rp-wrap">
            <p className="rp-kicker left">Before I quote you any home</p>
            <h2 className="rp-big-serif" style={{ textAlign: 'left', margin: '0 0 2.4rem' }}>
              The Four Checks<span style={{ color: 'var(--gold)' }}>.</span>
            </h2>
            <div>
              {CHECKS.map((check, index) => {
                const open = openCheck === index;
                return (
                  <div className={`rp-check${open ? ' open' : ''}`} key={check.num}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenCheck(open ? -1 : index)}
                    >
                      <span className="num">{check.num}</span>
                      <span className="title">{check.title}</span>
                      <span className="arrow">→</span>
                    </button>
                    <div className="body">{check.body}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="rp-why" id="why">
          <div className="rp-wrap">
            <p className="rp-kicker left">Why me</p>
            <blockquote className="rp-quote">
              “I won&apos;t quote you a number I haven&apos;t verified — community, lot, GST basis,
              phase. If I can&apos;t confirm it, <em>I&apos;ll tell you that too.</em> That&apos;s the
              whole job.”
            </blockquote>
            <div className="rp-attrib">
              <img src="/parth-headshot-2026.jpg" alt="Headshot of Parth Brahmbhatt" />
              <div>
                <b>
                  {PERSON_NAME}, {PERSON_TITLE}
                </b>
                <span>
                  The Real Estate Realist · {BROKERAGE_NAME}
                </span>
                <br />
                <span className="rp-stars">★★★★★</span>{' '}
                <span>5.0 ★ (7 Google Reviews)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="rp-capture" id="book">
          <div className="rp-wrap">
            <p className="rp-kicker">Book the free</p>
            <h2 className="rp-bracket">
              <span className="br">[</span> Math Check <span className="br">]</span>
            </h2>
            <p className="rp-capture-sub">
              20 minutes.
              <br />
              <em>No bad decisions.</em>
            </p>
            <p className="lead">
              Send a home you are looking at — or just your budget — and I will walk you through the
              all-in math, the tenure, and what still needs confirming. If the numbers do not work,
              I will say so.
            </p>
            <div className="rp-cta-row" style={{ justifyContent: 'center' }}>
              <Link className="rp-btn rp-btn-gold" to="/contact">
                20-min math check →
              </Link>
              <Link className="rp-btn rp-btn-navy" to="/gst-on-new-homes-alberta">
                GST calculator
              </Link>
            </div>
            <p className="rp-or-call">
              Prefer to talk? <a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a> ·{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </section>

        <section className="rp-qlinks">
          <div className="rp-wrap">
            <p className="rp-kicker left">Quick links</p>
            <p className="rp-links-note">
              Start with the <Link to="/airdrie-realtor">Airdrie realtor page</Link>, the{' '}
              <Link to="/calgary-realtor">Calgary realtor page</Link>, the{' '}
              <Link to="/gst-on-new-homes-alberta">GST guide</Link>, or the{' '}
              <Link to="/airdrie-home-buying-faq">Airdrie home buying FAQ</Link>.
            </p>
            <Link className="rp-qlink" to="/gst-on-new-homes-alberta">
              GST Calculator <span className="arrow">→</span>
            </Link>
            <Link className="rp-qlink" to="/freehold-vs-condo-townhome-calgary">
              Freehold vs Condo Fee <span className="arrow">→</span>
            </Link>
            <a
              className="rp-qlink"
              href="https://www.instagram.com/realtorparthca"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram @realtorparthca <span className="arrow">→</span>
            </a>
            <Link className="rp-qlink" to="/contact">
              Book 20 Minutes <span className="arrow">→</span>
            </Link>
          </div>
        </section>

        <section>
          <div className="rp-wrap">
            <h2 className="rp-big-serif">Where should a first-time buyer in Airdrie or Calgary start?</h2>
            <p className="rp-belief">
              Start with financing, then the city, then the cost checks: down payment, closing costs,
              GST basis on a new build, and freehold versus condo fee. The first-time buyer guides and
              the GST calculator on this site walk through those checks.
            </p>
            <h2 className="rp-big-serif" style={{ marginTop: '2.4rem' }}>
              How can I estimate GST on a new home in Alberta?
            </h2>
            <p className="rp-belief">
              Use the GST rebate calculator on the GST guide after you know whether the quoted price
              is before GST or including GST. Confirm eligibility with the CRA or a tax professional.
            </p>
            <p className="rp-belief">
              CREB® reported Airdrie&apos;s total residential benchmark price at $492,900 in November
              2026. That benchmark is market context, not a price for a specific home.
            </p>
          </div>
        </section>

        <section id="listings">
          <div className="rp-wrap">
            <h2 className="rp-big-serif">Current listings</h2>
            <p className="rp-belief">
              Live office listings load here after the page opens. Confirm price, GST basis, and fees
              before you rely on any figure.
            </p>
            <Suspense fallback={<div className="rp-center">Loading listings...</div>}>
              <FeaturedListings />
            </Suspense>
          </div>
        </section>

        <section>
          <div className="rp-wrap">
            <h2 className="rp-big-serif">Airdrie communities</h2>
            <p className="rp-belief">
              Explore community pages for commute notes and neighbourhood descriptions.
            </p>
            <Suspense fallback={<div className="rp-center">Loading communities...</div>}>
              <CommunityGrid />
            </Suspense>
          </div>
        </section>
      </div>

      <footer className="rp-home-footer">
        <div className="rp-wrap">
          <div className="rp-foot-grid">
            <div>
              <Link className="rp-brand" to="/" aria-label="Realtor Parth — home">
                <img src="/realtor-parth-logo-gold.svg" alt="RP logo" />
                <span className="rp-bname">
                  <b>Realtor Parth</b>
                  <small>The Real Estate Realist</small>
                </span>
              </Link>
              <p>
                {PERSON_NAME}, {PERSON_TITLE}
                <br />
                {BROKERAGE_NAME}
                <br />
                Clarity. Confidence. No bad decisions.
              </p>
              <img
                className="rp-brokerage-logo"
                src="/diamond-realty-logo-white.png"
                alt="Diamond Realty & Associates Ltd."
                loading="lazy"
                width={108}
                height={48}
              />
            </div>
            <div>
              <h3>Start here</h3>
              <Link to="/gst-on-new-homes-alberta">GST Calculator</Link>
              <a href="#checks">The Four Checks</a>
              <Link to="/contact">Book a Math Check</Link>
              <Link to="/about">About</Link>
              <Link to="/listings">Listings</Link>
            </div>
            <div>
              <h3>Contact</h3>
              <a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href="https://www.instagram.com/realtorparthca" target="_blank" rel="noopener noreferrer">
                Instagram @realtorparthca
              </a>
            </div>
          </div>
          <div className="rp-foot-base">
            <span>
              {PERSON_NAME}, {PERSON_TITLE} · {BROKERAGE_NAME}
            </span>
            <span>realtorparth.ca · Calgary &amp; Airdrie, Alberta</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
