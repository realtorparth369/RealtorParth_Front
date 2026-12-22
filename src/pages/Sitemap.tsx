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
                { label: 'Contact', path: '/contact' },
                { label: 'Login', path: '/login' },
            ]
        },
        {
            title: 'Real Estate',
            icon: Search,
            links: [
                { label: 'All Listings', path: '/listings' },
                { label: 'Airdrie Realtor', path: '/airdrie-realtor' },
                { label: 'Calgary Realtor', path: '/calgary-realtor' },
                { label: 'Coopers Crossing, Airdrie', path: '/communities/coopers-crossing-airdrie' },
                { label: 'Kings Heights, Airdrie', path: '/communities/kings-heights-airdrie' },
                { label: 'Reunion, Airdrie', path: '/communities/reunion-airdrie' },
                { label: 'Home Valuation', path: '/valuation' },
                { label: 'Community Match Quiz', path: '/resources/community-quiz' },
                { label: 'My Favorites', path: '/favorites' },
            ]
        },
        {
            title: 'Resources & Guides',
            icon: BookOpen,
            links: [
                { label: 'Market Insights Blog', path: '/blog' },
                { label: 'Neighborhood Guides', path: '/resources/guides' },
                { label: 'Mortgage Calculators', path: '/resources/calculators' },
                { label: 'Operating Manual', path: '/#guide' },
            ]
        },
        {
            title: 'Support',
            icon: HelpCircle,
            links: [
                { label: 'Frequently Asked Questions', path: '/faq' },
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
