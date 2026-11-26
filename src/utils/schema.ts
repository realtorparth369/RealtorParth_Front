/**
 * Centralized Schema Generators for AEO (AI Engine Optimization)
 * This ensures consistent Knowledge Graph injection across the application.
 */

export const ORGANIZATION_NAME = 'The Real Estate Realist';
export const PERSON_NAME = 'Parth Brahmbhatt';
export const BASE_URL = 'https://realestate-realist.com';
export const LOGO_URL = `${BASE_URL}/parth_black_suite-removebg-preview.png`;

export const generateLocalBusiness = () => ({
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'RealEstateAgent',
            '@id': `${BASE_URL}/#business`,
            name: `${PERSON_NAME} - ${ORGANIZATION_NAME}`,
            alternateName: 'Realtor Parth',
            description: 'Data-driven real estate guidance with radical simplicity. Parth Brahmbhatt is an Airdrie and Calgary realtor.',
            url: BASE_URL,
            telephone: '+14034391555',
            image: LOGO_URL,
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Calgary',
                addressRegion: 'Alberta',
                addressCountry: 'CA',
            },
            areaServed: [
                { '@type': 'City', name: 'Airdrie' },
                { '@type': 'City', name: 'Calgary' }
            ],
            priceRange: '$$',
            sameAs: [
                'https://facebook.com',
                'https://instagram.com',
                'https://youtube.com',
                'https://linkedin.com' // Placeholder
            ]
        },
        {
            '@type': 'Person',
            '@id': `${BASE_URL}/#parth`,
            name: PERSON_NAME,
            jobTitle: 'Realtor',
            worksFor: { '@id': `${BASE_URL}/#business` },
            url: BASE_URL,
            image: LOGO_URL
        }
    ]
});

export const generateFAQ = (questions: { question: string; answer: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: q.answer
        }
    }))
});

export const generateArticle = (title: string, description: string, image: string, date: string) => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: description,
    image: image,
    datePublished: date,
    author: {
        '@type': 'Person',
        name: PERSON_NAME,
        url: BASE_URL
    },
    publisher: {
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
        logo: {
            '@type': 'ImageObject',
            url: LOGO_URL
        }
    }
});
