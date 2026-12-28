import { useRef, useState } from 'react';
import SEOHead from '../components/SEOHead';

// Verified Google Business Profile one-tap review deep link for the live
// "Realtor Parth" listing (Place ID ChIJT-iiwsG5uAgRsKO3xuBPuJI).
export const GOOGLE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJT-iiwsG5uAgRsKO3xuBPuJI';

export const REVIEW_TITLE = 'Share Your Experience with Parth Brahmbhatt | Realtor Parth';
export const REVIEW_DESCRIPTION =
  'Share your honest experience working with Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd. in Airdrie and Calgary. Tap a few options to draft an editable Google review.';
export const REVIEW_CANONICAL = 'https://realtorparth.ca/review';

const SERVICES = [
  { label: 'Buying a home', text: 'buying a home' },
  { label: 'Selling a home', text: 'selling my home' },
  { label: 'First-time buyer', text: 'buying my first home' },
  { label: 'Relocation', text: 'relocating' },
  { label: 'Investment', text: 'looking into a real estate investment' },
];

const EXPERIENCES = ['Great', 'Good', 'Smooth & straightforward', 'Okay', 'Not great'];

const HIGHLIGHTS: { label: string; positive: string[]; noun: string }[] = [
  {
    label: 'Communication',
    noun: 'communication',
    positive: [
      'Parth kept me informed and explained things in a way that was easy to understand.',
      'I appreciated how clearly Parth communicated with me.',
    ],
  },
  {
    label: 'Market knowledge',
    noun: 'market knowledge',
    positive: [
      'Parth shared helpful information about the market.',
      'I found Parth’s knowledge of the market useful when making decisions.',
    ],
  },
  {
    label: 'Negotiation',
    noun: 'negotiation',
    positive: [
      'Parth helped me think through the negotiations.',
      'I appreciated Parth’s support during the negotiation.',
    ],
  },
  {
    label: 'Smooth process',
    noun: 'how the process was handled',
    positive: [
      'The process felt organized and easy to follow.',
      'I liked that Parth walked me through each step.',
    ],
  },
  {
    label: 'Local Airdrie/Calgary insight',
    noun: 'local information about Airdrie and Calgary',
    positive: [
      'Parth shared useful local insight about Airdrie and Calgary.',
      'I appreciated the local information Parth gave me about Airdrie and Calgary.',
    ],
  },
  {
    label: 'Honesty & transparency',
    noun: 'honesty and transparency',
    positive: [
      'Parth was honest and transparent with me.',
      'I valued how open Parth was with me throughout.',
    ],
  },
];

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return items.join(' and ');
  return items.slice(0, -1).join(', ') + ', and ' + items[items.length - 1];
}

function fallbackCopy(text: string): boolean {
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '0';
  area.style.opacity = '0';
  area.style.fontSize = '16px';
  document.body.appendChild(area);
  area.select();
  area.setSelectionRange(0, area.value.length);
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  document.body.removeChild(area);
  previous?.focus({ preventScroll: true });
  return copied;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopy(text);
    }
  }
  return fallbackCopy(text);
}

const styles =
'.review-page{background:#FAF7EF;color:#111827;min-height:100vh;padding:20px 16px 32px;font-family:Inter,system-ui,-apple-system,sans-serif}' +
'.review-page *{box-sizing:border-box}' +
'.review-page .rp-wrap{max-width:640px;margin:0 auto}' +
'.review-page .rp-brand{display:inline-flex;align-items:center;min-height:44px;color:#111827;font-weight:700;text-decoration:none;margin-bottom:16px}' +
'.review-page h1{font-family:Manrope,Inter,system-ui,sans-serif;font-size:clamp(1.8rem,7vw,2.5rem);line-height:1.15;font-weight:800;margin:0 0 12px}' +
'.review-page p{line-height:1.55;margin:0}' +
'.review-page .rp-intro{font-size:1.05rem;color:#374151;margin-bottom:24px}' +
'.review-page .rp-card{background:#fff;border:1px solid #e5dfd1;border-radius:20px;padding:20px 16px;margin-bottom:20px}' +
'.review-page fieldset{border:0;padding:0;margin:0 0 24px;min-width:0}' +
'.review-page fieldset:last-of-type{margin-bottom:20px}' +
'.review-page legend{font-weight:700;font-size:1.05rem;margin-bottom:10px;padding:0}' +
'.review-page .rp-optional{font-weight:400;color:#4b5563;font-size:.9rem}' +
'.review-page .rp-chips{display:flex;flex-wrap:wrap;gap:8px}' +
'.review-page .rp-chip{min-height:46px;padding:10px 14px;border:1.5px solid #9ca3af;border-radius:999px;background:#fff;color:#111827;font:inherit;font-size:.95rem;line-height:1.25;cursor:pointer;text-align:center}' +
'.review-page .rp-chip[aria-pressed="true"]{background:#111827;border-color:#111827;color:#fff;font-weight:600}' +
'.review-page .rp-stars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}' +
'.review-page .rp-star{min-height:52px;padding:4px 0;border:1.5px solid #9ca3af;border-radius:12px;background:#fff;color:#111827;font:inherit;font-weight:600;cursor:pointer}' +
'.review-page .rp-star[aria-pressed="true"]{background:#111827;border-color:#111827;color:#fff}' +
'.review-page .rp-generate{width:100%;min-height:52px;padding:12px 16px;border:2px solid #111827;border-radius:12px;background:#fff;color:#111827;font:inherit;font-weight:700;cursor:pointer}' +
'.review-page label{display:block;font-weight:700;font-size:1.05rem;margin-bottom:6px}' +
'.review-page .rp-help{font-size:.93rem;color:#4b5563;margin-bottom:12px}' +
'.review-page textarea{display:block;width:100%;min-height:160px;padding:14px;border:1.5px solid #6b7280;border-radius:12px;background:#fff;color:#111827;font:inherit;font-size:16px;line-height:1.55;resize:vertical;margin-bottom:16px}' +
'.review-page .rp-primary{display:flex;align-items:center;justify-content:center;width:100%;min-height:60px;padding:16px;border-radius:14px;background:#111827;color:#fff;text-align:center;text-decoration:none;font-size:1.1rem;font-weight:700;line-height:1.3}' +
'.review-page .rp-copy{width:100%;min-height:48px;margin-top:10px;padding:12px;border:1.5px solid #111827;border-radius:12px;background:#fff;color:#111827;font:inherit;font-weight:600;cursor:pointer}' +
'.review-page .rp-copy:disabled{opacity:.5;cursor:default}' +
'.review-page .rp-status{font-size:.93rem;color:#374151;margin-top:10px}' +
'.review-page .rp-status:empty{display:none}' +
'.review-page .rp-note{font-size:.9rem;color:#4b5563;margin-top:14px}' +
'.review-page .rp-note a,.review-page footer a{color:#111827;text-decoration:underline;text-underline-offset:3px}' +
'.review-page :focus-visible{outline:3px solid #2563eb;outline-offset:3px}' +
'.review-page footer{border-top:1px solid #d6d0c2;padding-top:20px;font-size:.88rem;text-align:center;color:#374151}' +
'.review-page footer nav{display:flex;justify-content:center;gap:20px;margin-bottom:14px}' +
'.review-page footer nav a{display:inline-flex;align-items:center;min-height:44px}' +
'.review-page .rp-brokerage-pill{display:inline-flex;align-items:center;justify-content:center;background:#111827;border-radius:999px;padding:10px 18px;margin:0 auto 14px}' +
'.review-page .rp-brokerage-pill img{height:48px;width:auto;max-height:48px;max-width:100%;object-fit:contain;display:block}' +
'@media(min-width:600px){.review-page{padding-top:36px}.review-page .rp-card{padding:28px}}';

export default function Review() {
  const [service, setService] = useState('');
  const [experience, setExperience] = useState('');
  const [stars, setStars] = useState(0);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [edited, setEdited] = useState(false);
  const [stale, setStale] = useState(false);
  const [status, setStatus] = useState('');
  const variation = useRef(0);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const hasChoices = Boolean(service || experience || stars || highlights.length);

  const markChanged = () => {
    if (draft) setStale(true);
    setStatus('');
  };

  const buildReview = (): string => {
    const v = variation.current++;
    const pick = <T,>(items: T[]): T => items[v % items.length];
    const selectedService = SERVICES.find((item) => item.label === service);
    const topic = selectedService?.text;

    let tone = experience;
    if (!tone && stars) {
      tone = stars === 5 ? 'Great' : stars === 4 ? 'Good' : stars === 3 ? 'Okay' : 'Not great';
    }
    // A lower star rating should not produce an overly positive draft.
    if (stars > 0 && stars <= 2) tone = 'Not great';
    else if (stars === 3 && tone && tone !== 'Not great') tone = 'Okay';

    const sentences: string[] = [];
    if (topic) {
      sentences.push(
        pick([
          'I worked with Parth when I was ' + topic + '.',
          'I worked with Parth while ' + topic + '.',
          'Parth was my REALTOR® when I was ' + topic + '.',
        ])
      );
    } else {
      sentences.push(pick(['I worked with Parth on my real estate needs.', 'I recently worked with Parth.']));
    }

    switch (tone) {
      case 'Great':
        sentences.push(pick(['I had a great experience working with him.', 'Overall, I was really happy with my experience.', 'My experience working with Parth was great.']));
        break;
      case 'Good':
        sentences.push(pick(['Overall, I had a good experience.', 'I had a good experience working with Parth.', 'Working with Parth was a good experience for me.']));
        break;
      case 'Smooth & straightforward':
        sentences.push(pick(['Working with Parth was smooth and straightforward.', 'I found the experience smooth and straightforward.', 'For me, the experience was straightforward and went smoothly.']));
        break;
      case 'Okay':
        sentences.push(pick(['Overall, my experience was okay.', 'I would describe my experience as mixed.', 'My overall experience was average.']));
        break;
      case 'Not great':
        sentences.push(pick(['Overall, my experience was disappointing.', 'My experience did not meet my expectations.', 'I was not satisfied with my overall experience.']));
        break;
    }

    const selected = HIGHLIGHTS.filter((item) => highlights.includes(item.label));
    if (selected.length) {
      if (tone === 'Not great') {
        sentences.push('I had concerns about ' + joinList(selected.map((item) => item.noun)) + '.');
      } else if (tone === 'Okay') {
        sentences.push('The aspects I would mention are ' + joinList(selected.map((item) => item.noun)) + '.');
      } else if (selected.length <= 2) {
        selected.forEach((item, index) => sentences.push(item.positive[(v + index) % item.positive.length]));
      } else {
        const list = joinList(selected.map((item) => item.noun));
        sentences.push(
          pick([
            'A few things stood out to me: ' + list + '.',
            'I appreciated several things about working with Parth: ' + list + '.',
            'The things that stood out for me were ' + list + '.',
          ])
        );
      }
    }
    return sentences.join(' ');
  };

  const generate = () => {
    if (!hasChoices) {
      setStatus('Choose at least one option, or write your own review below.');
      return;
    }
    if (edited && draft.trim()) {
      const replace = window.confirm('Replace the changes you made with a new draft?');
      if (!replace) return;
    }
    setDraft(buildReview());
    setEdited(false);
    setStale(false);
    setStatus('Draft ready. Edit it below so it reflects your experience.');
  };

  const textForCopy = (): string => {
    if (draft.trim()) {
      if (stale && !edited && hasChoices) {
        const next = buildReview();
        setDraft(next);
        setStale(false);
        return next;
      }
      return draft;
    }
    if (!edited && hasChoices) {
      const next = buildReview();
      setDraft(next);
      setStale(false);
      return next;
    }
    return '';
  };

  const copy = (openGoogle: boolean) => {
    const text = textForCopy();
    if (!text.trim()) {
      setStatus(openGoogle ? 'Google is opening in a new tab. You can write your review there.' : 'Generate or write a review first.');
      return;
    }
    void copyToClipboard(text).then((copied) => {
      if (copied) {
        setStatus('Copied. Paste your review into Google and submit it when you’re ready.');
      } else {
        setStatus('Couldn’t copy automatically. Select the text above and copy it manually.');
        textarea.current?.focus({ preventScroll: true });
        textarea.current?.select();
      }
    });
  };

  return (
    <div className="review-page">
      <SEOHead title={REVIEW_TITLE} description={REVIEW_DESCRIPTION} url={REVIEW_CANONICAL} />
      <style>{styles}</style>
      <div className="rp-wrap">
        <a className="rp-brand" href="/">Parth Brahmbhatt — The Real Estate Realist</a>
        <h1>Worked with Parth? Share your experience.</h1>
        <p className="rp-intro">
          Tap a few options to put together a draft, or write your own. Sharing a review is completely optional,
          and honest feedback of every kind is welcome.
        </p>

        <section className="rp-card" aria-label="Review options">
          <fieldset>
            <legend>1. What did you work with Parth on?</legend>
            <div className="rp-chips">
              {SERVICES.map((item) => (
                <button
                  type="button"
                  className="rp-chip"
                  key={item.label}
                  aria-pressed={service === item.label}
                  onClick={() => {
                    setService(service === item.label ? '' : item.label);
                    markChanged();
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>2. How was your overall experience?</legend>
            <div className="rp-chips">
              {EXPERIENCES.map((item) => (
                <button
                  type="button"
                  className="rp-chip"
                  key={item}
                  aria-pressed={experience === item}
                  onClick={() => {
                    setExperience(experience === item ? '' : item);
                    markChanged();
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Star rating <span className="rp-optional">(optional)</span></legend>
            <div className="rp-stars">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  className="rp-star"
                  key={value}
                  aria-label={value + (value === 1 ? ' star' : ' stars')}
                  aria-pressed={stars === value}
                  onClick={() => {
                    setStars(stars === value ? 0 : value);
                    markChanged();
                  }}
                >
                  <span aria-hidden="true">★</span> {value}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>3. What stood out? <span className="rp-optional">(choose any)</span></legend>
            <div className="rp-chips">
              {HIGHLIGHTS.map((item) => (
                <button
                  type="button"
                  className="rp-chip"
                  key={item.label}
                  aria-pressed={highlights.includes(item.label)}
                  onClick={() => {
                    setHighlights((current) =>
                      current.includes(item.label)
                        ? current.filter((label) => label !== item.label)
                        : [...current, item.label]
                    );
                    markChanged();
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>

          <button type="button" className="rp-generate" onClick={generate}>
            Generate my review
          </button>
        </section>

        <section className="rp-card" aria-label="Your review">
          <label htmlFor="review-draft">Your review — edit it in your own words</label>
          <p className="rp-help" id="review-help">
            This is only a starting point. Change anything you like so it accurately describes your experience.
            You decide whether to post it on Google.
          </p>
          <textarea
            ref={textarea}
            id="review-draft"
            aria-describedby="review-help"
            value={draft}
            placeholder="Generate a draft above, or write your own review here."
            onChange={(event) => {
              setDraft(event.target.value);
              setEdited(true);
              setStatus('');
            }}
          />
          {stale && (
            <p className="rp-help" role="status">
              {edited
                ? 'Your choices changed. Your edited text is unchanged; tap Generate my review if you want to replace it.'
                : 'Your choices changed. Your draft will update when you copy it, or you can generate it again.'}
            </p>
          )}
          <a
            className="rp-primary"
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => copy(true)}
          >
            Copy &amp; Open Google Review →
          </a>
          <button type="button" className="rp-copy" onClick={() => copy(false)}>
            Copy text
          </button>
          <p className="rp-status" role="status" aria-live="polite">{status}</p>
          <p className="rp-note">
            On Google, paste your review, choose your star rating, and post it yourself.
            {' '}<a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">Open Google without copying</a>.
          </p>
        </section>

        <footer>
          <nav aria-label="Website">
            <a href="/">Home</a>
            <a href="/listings">Listings</a>
            <a href="/contact">Contact</a>
          </nav>
          <div className="rp-brokerage-pill">
            <img
              src="/diamond-realty-logo-white.png"
              alt="Diamond Realty & Associates Ltd."
              loading="lazy"
              width={108}
              height={48}
            />
          </div>
          <p>
            Parth Brahmbhatt, REALTOR® | Diamond Realty &amp; Associates Ltd. · Airdrie &amp; Calgary, AB ·{' '}
            <a href="tel:+14034391555">(403) 439-1555</a>
          </p>
        </footer>
      </div>
    </div>
  );
}
