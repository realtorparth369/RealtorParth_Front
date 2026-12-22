import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import SEOHead from './SEOHead';
import Breadcrumb from './Breadcrumb';
import {
  BROKERAGE_NAME,
  EMAIL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  PHONE_E164,
  absoluteUrl,
} from '../constants/site';
import type { SeoLandingPage as SeoLandingPageData } from '../data/seoLandingPages';
import { generateFAQ, generateLocalBusiness } from '../utils/schema';

interface SeoLandingPageProps {
  page: SeoLandingPageData;
}

export default function SeoLandingPage({ page }: SeoLandingPageProps) {
  const canonical = absoluteUrl(page.path);
  const breadcrumbItems = page.breadcrumbs.map((item) => ({
    name: item.name,
    url: absoluteUrl(item.path),
  }));
  const faqSchema = generateFAQ(page.faqs, canonical);
  const schema = page.includeAgentSchema
    ? [generateLocalBusiness(), faqSchema]
    : [faqSchema];

  return (
    <>
      <SEOHead
        title={page.title}
        description={page.description}
        url={canonical}
        schema={schema}
        breadcrumbs={breadcrumbItems}
      />

      <main className="pt-36 pb-20 px-4 bg-white min-h-screen">
        <article className="max-w-4xl mx-auto">
          <Breadcrumb
            items={page.breadcrumbs.slice(1).map((item, index, list) => ({
              label: item.name,
              href: index === list.length - 1 ? undefined : item.path,
            }))}
          />

          <p className="text-bronze font-semibold tracking-wide uppercase text-sm mb-3">
            {page.eyebrow}
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-charcoal-dark mb-6">{page.h1}</h1>
          <p className="text-lg text-gray-700 leading-relaxed mb-4">{page.intro}</p>
          <p className="text-gray-700 leading-relaxed mb-10">
            {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME} Serving Airdrie and Calgary, Alberta.
            Call{' '}
            <a href={`tel:${PHONE_E164}`} className="text-bronze font-semibold hover:underline">
              {PHONE_DISPLAY}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${EMAIL}`} className="text-bronze font-semibold hover:underline">
              {EMAIL}
            </a>
            .
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-14">
            <Link to="/listings" className="btn-primary">
              View listings
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Parth
            </Link>
            <Link to="/valuation" className="btn-secondary">
              Home valuation
            </Link>
          </div>

          {page.sections.map((section) => (
            <section key={section.heading} className="mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-charcoal-dark mb-4">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
              {section.bullets?.length ? (
                <ul className="space-y-3 mt-4">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 text-gray-700">
                      <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <section className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-charcoal-dark mb-6">
              Questions and answers
            </h2>
            <dl className="space-y-6">
              {page.faqs.map((faq) => (
                <div key={faq.question} className="bg-cream rounded-2xl p-6 border border-cream-dark">
                  <dt className="text-lg font-bold text-charcoal-dark mb-3">{faq.question}</dt>
                  <dd className="text-gray-700 leading-relaxed">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-charcoal-dark mb-4">Related pages</h2>
            <ul className="flex flex-wrap gap-3">
              {page.relatedLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex px-4 py-2 rounded-full border border-gray-200 text-charcoal-dark hover:border-bronze hover:text-bronze transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <aside className="bg-charcoal-dark text-white rounded-3xl p-8">
            <h2 className="text-2xl font-bold mb-3">Talk with Parth Brahmbhatt</h2>
            <p className="text-white/80 mb-6">
              {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME} Ask for a current listing search,
              showing, or comparative market analysis based on live CREB® MLS® data.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/contact" className="btn-primary">
                Contact Parth
              </Link>
              <a href={`tel:${PHONE_E164}`} className="btn-ghost">
                Call {PHONE_DISPLAY}
              </a>
            </div>
          </aside>
        </article>
      </main>
    </>
  );
}
