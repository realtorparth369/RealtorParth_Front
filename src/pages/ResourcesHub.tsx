import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';
import { generateLocalBusiness } from '../utils/schema';

const LINKS = [
  { to: '/airdrie-realtor', label: 'Airdrie realtor' },
  { to: '/calgary-realtor', label: 'Calgary realtor' },
  { to: '/resources/guides', label: 'First-time home buyer guides' },
  { to: '/first-time-home-buyer-calgary', label: 'First-time home buyer Calgary' },
  { to: '/first-time-home-buyer-airdrie', label: 'First-time home buyer Airdrie' },
  { to: '/gst-on-new-homes-alberta', label: 'GST on new homes in Alberta' },
  { to: '/freehold-vs-condo-townhome-calgary', label: 'Freehold vs condo townhome' },
  { to: '/buying-a-new-build-in-calgary', label: 'Buying a new build in Calgary' },
  { to: '/resources/calculators', label: 'Mortgage and closing cost calculators' },
  { to: '/resources/community-quiz', label: 'Airdrie community match quiz' },
  { to: '/faq', label: 'First-time buyer FAQs' },
  { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
];

export default function ResourcesHub() {
  return (
    <>
      <SEOHead
        title="Buyer Resources for Calgary and Airdrie | Parth Brahmbhatt"
        description="Buyer resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd.: guides, GST calculator, community quiz, FAQs, and local articles."
        url={absoluteUrl('/resources')}
        schema={generateLocalBusiness()}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Resources', url: absoluteUrl('/resources') },
        ]}
      />
      <main className="pt-40 pb-20 px-4 max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-charcoal-dark mb-4">Buyer resources</h1>
        <p className="text-lg text-gray-600 mb-8">
          These pages collect the buyer guides, calculators, and FAQs published on realtorparth.ca for people buying in Airdrie and Calgary.
        </p>
        <ul className="space-y-3">
          {LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="text-bronze font-semibold hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
