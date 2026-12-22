import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Parth' },
  { to: '/listings', label: 'Airdrie & Calgary listings' },
  { to: '/blog', label: 'Blog' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
  { to: '/valuation', label: 'Home valuation' },
  { to: '/airdrie-realtor', label: 'Airdrie realtor' },
  { to: '/calgary-realtor', label: 'Calgary realtor' },
];

export default function NotFound() {
  return (
    <>
      <SEOHead
        title="Page not found | Realtor Parth"
        description="This page is not available on realtorparth.ca. Use the links below to find Airdrie and Calgary real estate information."
        url={typeof window !== 'undefined' ? absoluteUrl(window.location.pathname) : absoluteUrl('/')}
        robots="noindex, nofollow"
      />
      <main className="min-h-screen pt-40 pb-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-bronze font-semibold tracking-wide uppercase mb-3">404</p>
          <h1 className="text-4xl font-bold text-charcoal-dark mb-4">Page not found</h1>
          <p className="text-lg text-gray-600 mb-10">
            The page you requested is not on this website. Parth Brahmbhatt, REALTOR® with Diamond Realty
            & Associates Ltd., serves buyers and sellers in Airdrie and Calgary.
          </p>
          <nav aria-label="Helpful pages" className="flex flex-wrap justify-center gap-3">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-5 py-2.5 rounded-full border border-gray-200 text-charcoal-dark hover:border-bronze hover:text-bronze transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}
