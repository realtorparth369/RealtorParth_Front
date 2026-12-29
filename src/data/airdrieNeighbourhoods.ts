import neighbourhoodData from './airdrieNeighbourhoods.json';

export interface NeighbourhoodFaq {
  question: string;
  answer: string;
}

export interface NeighbourhoodSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface AirdrieNeighbourhoodPage {
  slug: string;
  path: string;
  name: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  sections: NeighbourhoodSection[];
  faqs: NeighbourhoodFaq[];
  sources?: { label: string; href: string }[];
}

export const AIRDRIE_NEIGHBOURHOOD_NON_SOLICITATION = neighbourhoodData.NON_SOLICITATION;

export const AIRDRIE_NEIGHBOURHOODS = neighbourhoodData.pages as AirdrieNeighbourhoodPage[];

export const AIRDRIE_NEIGHBOURHOOD_SLUGS = AIRDRIE_NEIGHBOURHOODS.map((page) => page.slug);

export const AIRDRIE_NEIGHBOURHOOD_LINKS = [
  { to: '/listings', label: 'Airdrie and Calgary listings' },
  { to: '/valuation', label: 'Request a home valuation' },
  { to: '/airdrie-realtor', label: 'Airdrie realtor page' },
  { to: '/first-time-home-buyer-airdrie', label: 'First-time home buyer Airdrie guide' },
  { to: '/gst-on-new-homes-alberta', label: 'GST calculator and new-home GST guide' },
  { to: '/freehold-vs-condo-townhome-calgary', label: 'Freehold vs condo townhome' },
  { to: '/closing-costs-fhsa-hbp-alberta', label: 'Closing costs, FHSA, and HBP in Alberta' },
  { to: '/buying-a-new-build-in-calgary', label: 'New-build deposits and quick possession' },
  { to: '/airdrie-home-buying-faq', label: 'Airdrie home buying FAQ' },
  { to: '/resources/calculators', label: 'Buyer calculators and checklist' },
  { to: '/blog', label: 'Calgary and Airdrie real estate blog' },
  { to: '/contact', label: 'Contact Parth Brahmbhatt' },
];

export function getAirdrieNeighbourhood(slug: string | undefined): AirdrieNeighbourhoodPage | undefined {
  if (!slug) return undefined;
  const normalized = decodeURIComponent(slug).replace(/\/$/, '');
  return AIRDRIE_NEIGHBOURHOODS.find((page) => page.slug === normalized);
}

export function otherAirdrieNeighbourhoods(slug: string): AirdrieNeighbourhoodPage[] {
  return AIRDRIE_NEIGHBOURHOODS.filter((page) => page.slug !== slug);
}
