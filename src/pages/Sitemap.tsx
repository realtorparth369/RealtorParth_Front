import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Map, Home, BookOpen, Search, HelpCircle } from 'lucide-react';
import { absoluteUrl } from '../constants/site';

export default function Sitemap() {
    const sections = [
        {
            title: 'Main Navigation',
            icon: Home,
            links: [
                { label: 'Home Page', path: '/' },
                { label: 'About Parth', path: '/about' },
                { label: 'Airdrie realtor', path: '/airdrie-realtor' },
                { label: 'Calgary realtor', path: '/calgary-realtor' },
                { label: 'Contact', path: '/contact' },
            ]
        },
        {
            title: 'Real Estate',
            icon: Search,
            links: [
                { label: 'All Listings', path: '/listings' },
                { label: 'Home Valuation', path: '/valuation' },
                { label: 'Community Match Quiz', path: '/resources/community-quiz' },
                { label: "Cooper's Crossing neighbourhood guide", path: '/communities/coopers-crossing' },
                { label: 'Bayside neighbourhood guide', path: '/communities/bayside' },
                { label: 'Windsong neighbourhood guide', path: '/communities/windsong' },
                { label: "King's Heights neighbourhood guide", path: '/communities/kings-heights' },
                { label: 'Reunion neighbourhood guide', path: '/communities/reunion' },
                { label: 'Cobblestone Creek community guide', path: '/communities/cobblestone-creek' },
                { label: 'Lanark Landing community guide', path: '/communities/lanark' },
                { label: 'Chinook Gate community guide', path: '/communities/chinook-gate' },
                { label: 'Wildflower community guide', path: '/communities/wildflower' },
            ]
        },
        {
            title: 'Resources & Guides',
            icon: BookOpen,
            links: [
                { label: 'Market Insights Blog', path: '/blog' },
                { label: 'GST on new homes notes (26 Dec 2026)', path: '/blog/gst-new-homes-alberta-notes' },
                { label: 'First-time buying Airdrie and Calgary (26 Dec 2026)', path: '/blog/first-time-buying-airdrie-calgary' },
                { label: 'Freehold vs condo townhomes (26 Dec 2026)', path: '/blog/freehold-condo-townhomes-calgary-airdrie' },
                { label: 'Buyer and neighbourhood guides', path: '/resources/guides' },
                { label: 'Mortgage calculators', path: '/resources/calculators' },
                { label: 'Closing costs, FHSA, and HBP in Alberta', path: '/closing-costs-fhsa-hbp-alberta' },
                { label: 'Airdrie and Calgary housing market forecast 2027', path: '/airdrie-calgary-housing-market-forecast-2027' },
            ]
        },
        {
            title: 'Support',
            icon: HelpCircle,
            links: [
                { label: 'Frequently Asked Questions', path: '/faq' },
                { label: 'Airdrie Home Buying FAQ', path: '/airdrie-home-buying-faq' },
                { label: 'Sitemap', path: '/sitemap' },
            ]
        }
    ];

    return (
        <>
            <SEOHead
                title="Sitemap | Realtor Parth - The Real Estate Realist"
                description="Navigate Realtor Parth pages for Airdrie and Calgary listings, guides, blogs, and buyer or seller resources."
                url={absoluteUrl('/sitemap')}
            />
            <main className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center p-3 bg-bronze/10 rounded-xl mb-6 text-bronze">
                        <Map className="w-8 h-8" />
                    </div>
                    <h1 className="text-4xl font-bold text-charcoal-dark mb-4">Site Directory</h1>
                    <p className="text-xl text-gray-500">
                        A complete overview of all resources available on The Real Estate Realist.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {sections.map((section, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-3 mb-6">
                                <section.icon className="w-6 h-6 text-bronze" />
                                <h2 className="text-xl font-bold text-charcoal-dark">{section.title}</h2>
                            </div>
                            <ul className="space-y-3">
                                {section.links.map((link, linkIdx) => (
                                    <li key={linkIdx}>
                                        <Link
                                            to={link.path}
                                            className="text-gray-600 hover:text-bronze hover:underline transition-colors flex items-center gap-2"
                                        >
                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </main>
        </>
    );
}
