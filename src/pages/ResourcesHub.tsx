import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { absoluteUrl, BROKERAGE_NAME, PERSON_NAME, PERSON_TITLE } from '../constants/site';

const RESOURCES = [
  { to: '/resources/guides', label: 'Buyer and seller guides', detail: 'Checklists and process notes for Airdrie and Calgary moves.' },
  { to: '/resources/calculators', label: 'Mortgage and affordability calculators', detail: 'Estimate payments, affordability, and closing costs.' },
  { to: '/resources/community-quiz', label: 'Community match quiz', detail: 'Compare Airdrie communities against your household needs.' },
  { to: '/blog', label: 'Market insights blog', detail: 'Articles from Realtor Parth. Confirm market figures against live CREB® MLS® data.' },
  { to: '/faq', label: 'Buyer and seller FAQ', detail: 'Direct answers about working with Parth in Airdrie and Calgary.' },
  { to: '/airdrie-realtor', label: 'Airdrie realtor guide', detail: 'Buying and selling in Airdrie with Parth Brahmbhatt.' },
  { to: '/calgary-realtor', label: 'Calgary realtor guide', detail: 'Calgary buyers, sellers, and first-time home buyer walkthrough.' },
];

export default function ResourcesHub() {
  return (
    <>
      <SEOHead
        title="Airdrie & Calgary Real Estate Resources | Realtor Parth"
        description="Buyer and seller resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., including guides, calculators, and community pages."
        url={absoluteUrl('/resources')}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Resources', url: absoluteUrl('/resources') },
        ]}
      />
      <main className="pt-40 pb-20 px-4 max-w-4xl mx-auto min-h-screen">
        <h1 className="text-4xl font-bold text-charcoal-dark mb-4">Real estate resources</h1>
        <p className="text-lg text-gray-600 mb-10">
          {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME} Use these pages to prepare for a purchase or sale in Airdrie or Calgary.
        </p>
        <ul className="space-y-4">
          {RESOURCES.map((item) => (
            <li key={item.to} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <Link to={item.to} className="text-xl font-bold text-charcoal-dark hover:text-bronze">
                {item.label}
              </Link>
              <p className="text-gray-600 mt-2">{item.detail}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
