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
  LOCAL_LANDING_PAGES,
  NON_SOLICITATION,
  type LocalLandingPage as LocalLandingPageData,
} from '../data/localLandingPages';
import { generateFAQ, generateLocalBusiness } from '../utils/schema';

export default function LocalLandingPage({ path }: { path: LocalLandingPageData['path'] }) {
  const page = LOCAL_LANDING_PAGES[path];
  const canonical = absoluteUrl(page.path);

  return (
    <>
      <SEOHead
        title={page.title}
        description={page.description}
        url={canonical}
        schema={[generateLocalBusiness(), generateFAQ(page.faqs.map((faq) => ({ question: faq.question, answer: faq.fullAnswer || faq.answer })), canonical)]}
        breadcrumbs={page.breadcrumbs.map((item) => ({
          name: item.name,
          url: absoluteUrl(item.path),
        }))}
      />
      <main className="pt-8 pb-20 px-4">
        <article className="max-w-3xl mx-auto">
          <p className="text-bronze font-semibold tracking-wide uppercase text-sm mb-3">{page.eyebrow}</p>
          <h1 className="text-4xl font-bold text-charcoal-dark mb-4">{page.h1}</h1>
          <p className="text-lg text-gray-700 mb-4">{page.intro}</p>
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

          {page.sources ? (
            <>
              <nav aria-label="On this page" className="mb-10">
                <h2 className="text-2xl font-bold text-charcoal-dark mb-4">On this page</h2>
                <ul className="list-disc pl-6 space-y-2">
                  {page.faqs.map((faq, index) => (
                    <li key={faq.question}>
                      <a href={'#question-' + (index + 1)} className="text-bronze font-semibold hover:underline">
                        {faq.question}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="space-y-5 mb-10">
                {page.faqs.map((faq, index) => (
                  <details
                    key={faq.question}
                    id={'question-' + (index + 1)}
                    className="faq-card bg-white border border-gray-100 rounded-2xl p-5 shadow-sm scroll-mt-32"
                  >
                    <summary className="text-2xl font-bold text-charcoal-dark mb-3 cursor-pointer">{faq.question}</summary>
                    <p className="text-gray-700 leading-relaxed mb-3">{faq.answer}</p>
                    {faq.bullets && (
                      <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-3">
                        {faq.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {faq.after?.map((paragraph) => (
                      <p key={paragraph} className="text-gray-700 leading-relaxed mb-3">
                        {paragraph}
                      </p>
                    ))}
                    {faq.links && (
                      <ul className="space-y-2">
                        {faq.links.map((item) => (
                          <li key={item.to}>
                            <Link to={item.to} className="text-bronze font-semibold hover:underline">
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
              </div>
            </>
          ) : (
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

          )}

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Related pages</h2>
            <ul className="space-y-2">
              {page.relatedLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-bronze font-semibold hover:underline inline-flex items-center min-h-11">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {page.sources && (
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Sources</h2>
              <ul className="space-y-2">
                {page.sources.map((source) => (
                  <li key={source.to}>
                    <a href={source.to} className="text-bronze font-semibold hover:underline">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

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
            <p className="text-sm text-gray-600 mb-3">{NON_SOLICITATION}</p>
            <p className="text-sm text-gray-600">
              General information only. This is not legal, tax, mortgage, or insurance advice. Confirm current
              program rules and listing details before you rely on them.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-full bg-bronze text-[#111827] font-semibold hover:bg-bronze-light"
              >
                Contact Parth
              </Link>
              <Link
                to="/listings"
                className="px-5 py-2.5 rounded-full border border-charcoal-dark text-charcoal-dark font-semibold hover:bg-charcoal-dark hover:text-white"
              >
                Browse listings
              </Link>
            </div>
          </aside>
        </article>
      </main>
    </>
  );
}
