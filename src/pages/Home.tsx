import { lazy, Suspense } from 'react';
import { ArrowRight, MapPin, BarChart3, Phone, Shield, CheckCircle2 } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { generateFAQ, generateLocalBusiness } from '../utils/schema';
import TestimonialsSection from '../components/TestimonialsSection';
import { absoluteUrl, BROKERAGE_NAME, PERSON_NAME, PERSON_TITLE } from '../constants/site';
import { SEO_AREA_LINKS } from '../data/seoLandingPages';
import { Link } from 'react-router-dom';

const CommunityGrid = lazy(() => import('../components/CommunityGrid'));
const FeaturedListings = lazy(() => import('../components/FeaturedListings'));
const MarketPulse = lazy(() => import('../components/MarketPulse'));
const localBusinessSchema = generateLocalBusiness();
const homeFaqs = [
  {
    question: 'Who is an Airdrie realtor I can contact for buying or selling?',
    answer:
      'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He works with buyers and sellers in Airdrie and Calgary, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.',
  },
  {
    question: 'What does it mean to have a "Real Estate Auditor" on my side?',
    answer:
      'Most agents are focused on the "closing." As an auditor, I am focused on the "risk." I leverage my technical background to analyze the systems, structure, and market data of a property. My goal is to find the reasons you shouldn\'t buy a house, ensuring that when you finally say "yes," it’s to a sound investment, not a liability.',
  },
  {
    question: 'What are the biggest "hidden traps" in the Airdrie market right now?',
    answer:
      'From Poly-B plumbing in older communities like Silver Creek to grading issues in newer developments, Airdrie has specific local nuances. I perform a preliminary "Red Flag Audit" on every home we tour to spot these issues before you even spend money on a formal home inspection. I protect you from the "lipstick-on-a-pig" renovations that hide costly defects.',
  },
  {
    question: 'I’m a first-time seller; how do you protect my equity?',
    answer:
      'Selling your first home is a major financial decision. I provide a detailed Equity Audit that separates higher-ROI updates from wasted expenses. Staging and pricing are based on the home and current buyer demand, with the goal of helping you keep more of your equity for the next move.',
  },
  {
    question: 'Do I have to pay for a "Protector" when buying my first home?',
    answer:
      'In the Alberta real estate model, the seller typically pays the commissions for both the listing agent and the buyer’s agent. Ask for the current representation agreement so you understand who pays what before you start touring homes.',
  },
];
const homeSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    ...localBusinessSchema['@graph'],
    {
      '@type': 'FAQPage',
      '@id': 'https://realtorparth.ca/#faq',
      url: 'https://realtorparth.ca/',
      mainEntity: generateFAQ(homeFaqs, 'https://realtorparth.ca/').mainEntity,
    },
  ],
};

export default function Home() {
  return (
    <>
      <SEOHead
        title="Airdrie Realtor & Calgary Real Estate Agent | Parth Brahmbhatt"
        description="Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. Search homes for sale in Airdrie and Calgary, and get clear buyer and seller guidance."
        image="/og-image.webp"
        url={absoluteUrl('/')}
        schema={homeSchema}
      />
      <main className="min-h-screen bg-white">

        {/* ================= HERO ================= */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-charcoal-dark pt-[50px] pb-[20px]">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-charcoal-dark/70 z-10" />
            <img
              src="hero.webp"
              alt="Luxury Home Background"
              className="w-full h-full object-cover scale-105 animate-slow-zoom"
              // @ts-expect-error The Calendly widget accepts CSS custom properties.
              fetchpriority="high"
              loading="eager"
              decoding="async"
            />
          </div>

          <div className="relative z-20 w-full max-w-[1400px] mx-auto px-4 text-center pt-20">
            <div className="opacity-0 animate-fade-in-up space-y-8">
              <div className="flex flex-col items-center gap-4">
                <span className="py-2 px-6 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-white/90 text-sm tracking-[0.2em] uppercase">
                  Airdrie & Calgary Real Estate
                </span>
                <h2 className="text-bronze-light uppercase text-sm tracking-wide">
                  First-Time Home Buyer Specialist
                </h2>
              </div>

              <h1 className="text-5xl sm:text-7xl lg:text-9xl font-bold text-white leading-tight tracking-tight max-w-6xl mx-auto">
                Clarity. <span className="text-bronze-light">Confidence.</span>
                <br />
                <span className="font-light text-white/90 block mt-2">No Bad Decisions.</span>
              </h1>

              <p className="text-lg sm:text-2xl text-white/80 max-w-3xl mx-auto">
                {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME}. An Airdrie realtor helping buyers and sellers in Airdrie and Calgary.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-8">
                <a
                  href="#listings"
                  className="group px-10 py-5 bg-white text-charcoal-dark rounded-full font-bold text-lg hover:bg-bronze hover:text-white transition-all duration-300 min-w-[200px]"
                >
                  View Listings
                </a>
                <a
                  href="#guide"
                  className="group px-10 py-5 border border-white/30 text-white rounded-full font-bold text-lg hover:bg-white/10 transition-all duration-300 min-w-[200px] backdrop-blur-sm"
                >
                  How I Work
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal-dark mb-4">
              Realtor in Airdrie and Calgary
            </h2>
            <p className="text-lg text-charcoal/80 leading-relaxed">
              Looking for an Airdrie realtor or a Calgary real estate agent? Parth Brahmbhatt is a REALTOR®
              with Diamond Realty & Associates Ltd. He helps buyers review homes for sale in Airdrie and
              Calgary, and he helps sellers prepare a property with a clear pricing and repair plan.
              Call (403) 439-1555 or use the contact page to start a conversation.
            </p>
          </div>
        </section>

        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-cream border-y border-cream-dark">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-charcoal-dark mb-3 text-center">
              Areas we serve
            </h2>
            <p className="text-charcoal/70 text-center max-w-2xl mx-auto mb-8">
              Guides for buying and selling with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.
            </p>
            <ul className="flex flex-wrap justify-center gap-3">
              {SEO_AREA_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex px-5 py-2.5 rounded-full bg-white border border-gray-200 text-charcoal-dark hover:border-bronze hover:text-bronze transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="guide" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-cream">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-dark mb-4">
                The Operating Manual
              </h2>
              <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
                A systematic approach to finding your perfect property. No guesswork, just results.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <article className="glass-card-hover p-8 group">
                <div className="w-14 h-14 bg-bronze/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-bronze/20 transition-colors">
                  <MapPin className="w-7 h-7 text-bronze" />
                </div>
                <h3 className="text-xl font-bold text-charcoal-dark mb-4">Location Mastery</h3>
                <ul className="space-y-3 text-charcoal/80">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Commute time analysis</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>School district ratings</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Community safety metrics</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Amenity proximity mapping</span>
                  </li>
                </ul>
              </article>

              <article className="glass-card-hover p-8 group">
                <div className="w-14 h-14 bg-bronze/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-bronze/20 transition-colors">
                  <BarChart3 className="w-7 h-7 text-bronze" />
                </div>
                <h3 className="text-xl font-bold text-charcoal-dark mb-4">Market Intelligence</h3>
                <ul className="space-y-3 text-charcoal/80">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Price trend analysis</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Days on market insights</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Investment potential scores</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Risk audit documentation</span>
                  </li>
                </ul>
              </article>

              <article className="glass-card-hover p-8 group">
                <div className="w-14 h-14 bg-bronze/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-bronze/20 transition-colors">
                  <Phone className="w-7 h-7 text-bronze" />
                </div>
                <h3 className="text-xl font-bold text-charcoal-dark mb-4">Zero Friction</h3>
                <ul className="space-y-3 text-charcoal/80">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Direct contact with Parth</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Live market updates</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Virtual tours on demand</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                    <span>Transparent pricing</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="market-pulse" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-charcoal-dark -mt-1 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
                Data You Can Trust
              </h2>
              <p className="text-lg text-white/70 max-w-2xl mx-auto">
                Real-time insights into the Airdrie market. We don't guess, we track.
              </p>
            </div>
            <Suspense fallback={<div className="h-64 bg-white/5 rounded-3xl animate-pulse"></div>}>
              <MarketPulse />
            </Suspense>
          </div>
        </section>

        <section id="listings" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-dark mb-4">
                Featured Opportunities
              </h2>
              <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
                Hand-picked properties that meet our rigorous standards for value and potential.
              </p>
            </div>
            <Suspense fallback={<div className="text-center py-12 text-charcoal">Loading listings...</div>}>
              <FeaturedListings />
            </Suspense>
          </div>
        </section>

        <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-cream">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-dark mb-4">
                Neighborhoods
              </h2>
              <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
                Explore Airdrie communities with commute, school, and neighbourhood notes.
              </p>
            </div>
            <Suspense fallback={<div className="text-center py-12 text-charcoal">Loading communities...</div>}>
              <CommunityGrid />
            </Suspense>
          </div>
        </section>

        <TestimonialsSection />

        <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-dark mb-4">
                Frequently Asked
              </h2>
              <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
                Get answers to common questions about working with me.
              </p>
            </div>

            <dl className="space-y-6">
              <div className="glass-card p-6">
                <dt className="text-lg font-bold text-charcoal-dark mb-3 flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-bronze shrink-0 mt-1" />
                  Who is an Airdrie realtor I can contact for buying or selling?
                </dt>
                <dd className="text-charcoal/80 leading-relaxed pl-8">
                  Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He works with buyers and sellers in Airdrie and Calgary, Alberta. Call (403) 439-1555 or email hello@realtorparth.ca.
                </dd>
              </div>

              <div className="glass-card p-6">
                <dt className="text-lg font-bold text-charcoal-dark mb-3 flex items-start gap-3">
                  <Shield className="w-5 h-5 text-bronze shrink-0 mt-1" />
                  What does it mean to have a "Real Estate Auditor" on my side?
                </dt>
                <dd className="text-charcoal/80 leading-relaxed pl-8">
                  Most agents are focused on the "closing." As an auditor, I am focused on the "risk." I leverage my technical background to analyze the systems, structure, and market data of a property. My goal is to find the reasons you shouldn't buy a house, ensuring that when you finally say "yes," it’s to a sound investment, not a liability.
                </dd>
              </div>

              <div className="glass-card p-6">
                <dt className="text-lg font-bold text-charcoal-dark mb-3 flex items-start gap-3">
                  <BarChart3 className="w-5 h-5 text-bronze shrink-0 mt-1" />
                  What are the biggest "hidden traps" in the Airdrie market right now?
                </dt>
                <dd className="text-charcoal/80 leading-relaxed pl-8">
                  From Poly-B plumbing in older communities like Silver Creek to grading issues in newer developments, Airdrie has specific local nuances. I perform a preliminary "Red Flag Audit" on every home we tour to spot these issues before you even spend money on a formal home inspection. I protect you from the "lipstick-on-a-pig" renovations that hide costly defects.
                </dd>
              </div>

              <div className="glass-card p-6">
                <dt className="text-lg font-bold text-charcoal-dark mb-3 flex items-start gap-3">
                  <BarChart3 className="w-5 h-5 text-bronze shrink-0 mt-1" />
                  I’m a first-time seller; how do you protect my equity?
                </dt>
                <dd className="text-charcoal/80 leading-relaxed pl-8">
                  Selling your first home is a major financial decision. I provide a detailed Equity Audit that separates higher-ROI updates from wasted expenses. Staging and pricing are based on the home and current buyer demand, with the goal of helping you keep more of your equity for the next move.
                </dd>
              </div>

              <div className="glass-card p-6">
                <dt className="text-lg font-bold text-charcoal-dark mb-3 flex items-start gap-3">
                  <Phone className="w-5 h-5 text-bronze shrink-0 mt-1" />
                  Do I have to pay for a "Protector" when buying my first home?
                </dt>
                <dd className="text-charcoal/80 leading-relaxed pl-8">
                  In the Alberta real estate model, the seller typically pays the commissions for both the listing agent and the buyer’s agent. Ask for the current representation agreement so you understand who pays what before you start touring homes.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 hero-gradient">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to Find Your Perfect Home?
            </h2>
            <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
              Let's have a conversation about your goals. No pressure, no obligation
              — just honest advice for Airdrie and Calgary real estate.
            </p>
            <a
              href="/contact"
              className="btn-primary px-10 py-4 text-lg"
            >
              Get in Touch
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </div>
        </section>
      </main >
    </>
  );
}
