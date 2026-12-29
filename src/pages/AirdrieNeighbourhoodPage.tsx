import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import {
  BROKERAGE_NAME,
  EMAIL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  PHONE_E164,
  absoluteUrl,
} from '../constants/site';
import {
  AIRDRIE_NEIGHBOURHOOD_LINKS,
  AIRDRIE_NEIGHBOURHOOD_NON_SOLICITATION,
  getAirdrieNeighbourhood,
  otherAirdrieNeighbourhoods,
} from '../data/airdrieNeighbourhoods';
import { generateFAQ, generateLocalBusiness } from '../utils/schema';

export default function AirdrieNeighbourhoodPage({ slug }: { slug: string }) {
  const page = getAirdrieNeighbourhood(slug);

  if (!page) {
    return null;
  }

  const canonical = absoluteUrl(page.path);
  const others = otherAirdrieNeighbourhoods(page.slug);

  return (
    <>
      <SEOHead
        title={page.title}
        description={page.description}
        url={canonical}
        schema={[generateLocalBusiness(), generateFAQ(page.faqs, canonical)]}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Communities', url: absoluteUrl('/communities') },
          { name: page.name, url: canonical },
        ]}
      />
      <main className="pt-8 pb-20 px-4">
        <article className="max-w-3xl mx-auto min-w-0">
          <p className="text-bronze font-semibold tracking-wide uppercase text-sm mb-3">{page.eyebrow}</p>
          <h1 className="text-4xl font-bold text-charcoal-dark mb-4">{page.h1}</h1>
          <p className="text-lg text-gray-700 mb-4">{page.intro}</p>
          <div className="card-grid grid gap-4 mb-8">
            <section className="glance-card bg-white border border-[#A98A56] rounded-2xl p-4">
              <h2 className="text-xl font-bold mb-2">At a glance</h2>
              <p className="text-gray-700">{page.intro}</p>
            </section>
            <section className="check-card bg-white border border-[#A98A56] rounded-2xl p-4">
              <h2 className="text-xl font-bold mb-2">Buyer checklist</h2>
              <ul className="list-disc pl-5 text-gray-700">
                <li>GST basis, checked and verified</li>
                <li>Freehold or condo fee, checked and verified</li>
                <li>Community phase and builder claims, checked and verified</li>
              </ul>
            </section>
          </div>
          <p className="text-gray-700 mb-8">
            {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME} Call or text{' '}
            <a href={`tel:${PHONE_E164}`} className="text-bronze font-semibold">
              {PHONE_DISPLAY}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${EMAIL}`} className="text-bronze font-semibold">
              {EMAIL}
            </a>
            .
          </p>

          {page.sections.map((section) => (
            <section key={section.heading} className="mb-10">
              <h2 className="text-2xl font-bold text-charcoal-dark mb-3">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-gray-700 leading-relaxed mb-3">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Questions people ask</h2>
            <div className="space-y-5">
              {page.faqs.map((faq) => (
                <details key={faq.question} className="faq-card bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                  <summary className="font-bold text-charcoal-dark mb-2 cursor-pointer">{faq.question}</summary>
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {page.sources?.length ? (
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Sources</h2>
              <ul className="space-y-2">
                {page.sources.map((source) => (
                  <li key={source.href}>
                    <a href={source.href} className="text-bronze font-semibold hover:underline" rel="noopener noreferrer">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Related pages</h2>
            <ul className="space-y-2">
              {AIRDRIE_NEIGHBOURHOOD_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-bronze font-semibold hover:underline inline-flex items-center min-h-11 max-w-full">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Other Airdrie neighbourhood guides</h2>
            <ul className="space-y-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link to={other.path} className="text-bronze font-semibold hover:underline inline-flex items-center min-h-11 max-w-full">
                    {other.name} neighbourhood guide
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/communities" className="text-bronze font-semibold hover:underline inline-flex items-center min-h-11 max-w-full">
                  All Airdrie community guides
                </Link>
              </li>
            </ul>
          </section>

          <aside className="border-2 border-bronze/40 rounded-2xl p-6 bg-cream/40">
            <p className="font-semibold text-charcoal-dark mb-2">
              {PERSON_NAME}, {PERSON_TITLE}
              <br />
              {BROKERAGE_NAME}
            </p>
            <p className="text-gray-700 mb-3">
              Serving Airdrie and Calgary, Alberta. Website:{' '}
              <a href="https://realtorparth.ca" className="text-bronze font-semibold">
                https://realtorparth.ca
              </a>
            </p>
            <p className="text-sm text-gray-600 mb-3">{AIRDRIE_NEIGHBOURHOOD_NON_SOLICITATION}</p>
            <p className="text-sm text-gray-600">
              General information only. This is not legal, tax, mortgage, or insurance advice. Confirm current
              listing details, school boundaries, and commute times before you rely on them.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center min-h-11 px-5 py-2.5 rounded-full bg-bronze text-[#111827] font-semibold hover:bg-bronze-light"
              >
                Contact Parth
              </Link>
              <Link
                to="/gst-on-new-homes-alberta"
                className="inline-flex items-center justify-center min-h-11 px-5 py-2.5 rounded-full border border-charcoal-dark text-charcoal-dark font-semibold hover:bg-charcoal-dark hover:text-white"
              >
                GST calculator
              </Link>
              <Link
                to="/valuation"
                className="inline-flex items-center justify-center min-h-11 px-5 py-2.5 rounded-full border border-charcoal-dark text-charcoal-dark font-semibold hover:bg-charcoal-dark hover:text-white"
              >
                Home valuation
              </Link>
            </div>
          </aside>
        </article>
      </main>
    </>
  );
}
