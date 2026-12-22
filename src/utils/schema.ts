/**
 * Centralized Schema Generators for AEO (Answer Engine Optimization)
 * Facts here are limited to verified public details.
 */

import {
  BROKERAGE_NAME,
  BROKERAGE_URL,
  BRAND_SHORT,
  DEFAULT_OG_IMAGE,
  EMAIL,
  PERSON_IMAGE,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_E164,
  SAME_AS,
  SITE_NAME,
  SITE_URL,
} from '../constants/site';

export const ORGANIZATION_NAME = BRAND_SHORT;
export { PERSON_NAME, SITE_URL as BASE_URL };
export const LOGO_URL = PERSON_IMAGE;

const AREA_SERVED = [
  {
    '@type': 'City',
    name: 'Airdrie',
    containedInPlace: { '@type': 'AdministrativeArea', name: 'Alberta' },
  },
  {
    '@type': 'City',
    name: 'Calgary',
    containedInPlace: { '@type': 'AdministrativeArea', name: 'Alberta' },
  },
];

export const generateLocalBusiness = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE_URL}/#business`,
      name: SITE_NAME,
      alternateName: ['Realtor Parth', BRAND_SHORT],
      description:
        'Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd., helping buyers and sellers in Airdrie and Calgary, Alberta.',
      url: `${SITE_URL}/`,
      telephone: PHONE_E164,
      email: EMAIL,
      image: PERSON_IMAGE,
      logo: DEFAULT_OG_IMAGE,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Airdrie',
        addressRegion: 'AB',
        addressCountry: 'CA',
      },
      areaServed: AREA_SERVED,
      parentOrganization: { '@id': `${SITE_URL}/#brokerage` },
      employee: { '@id': `${SITE_URL}/#parth` },
      sameAs: SAME_AS,
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#brokerage`,
      name: BROKERAGE_NAME,
      url: BROKERAGE_URL,
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#parth`,
      name: PERSON_NAME,
      givenName: 'Parth',
      familyName: 'Brahmbhatt',
      jobTitle: `${PERSON_TITLE}, ${BROKERAGE_NAME}`,
      worksFor: { '@id': `${SITE_URL}/#brokerage` },
      brand: { '@id': `${SITE_URL}/#business` },
      url: `${SITE_URL}/about`,
      image: PERSON_IMAGE,
      telephone: PHONE_E164,
      email: EMAIL,
      areaServed: AREA_SERVED,
      sameAs: SAME_AS,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ['Realtor Parth', BRAND_SHORT],
      url: `${SITE_URL}/`,
      publisher: { '@id': `${SITE_URL}/#business` },
      inLanguage: 'en-CA',
    },
  ],
});

export const generateFAQ = (
  questions: { question: string; answer: string }[],
  url = `${SITE_URL}/faq`
) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url,
  mainEntity: questions.map((q) => ({
    '@type': 'Question',
    name: q.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: q.answer,
    },
  })),
});

export const generateBreadcrumbList = (
  items: { name: string; url: string }[]
) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

export const generateArticle = (
  title: string,
  description: string,
  image: string,
  date: string,
  url?: string
) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  image,
  datePublished: date,
  url,
  author: {
    '@type': 'Person',
    name: PERSON_NAME,
    url: `${SITE_URL}/about`,
  },
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    logo: {
      '@type': 'ImageObject',
      url: PERSON_IMAGE,
    },
  },
});
