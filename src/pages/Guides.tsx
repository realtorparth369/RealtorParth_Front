import SEOHead from '../components/SEOHead';
import { BookOpen } from 'lucide-react';
import { absoluteUrl } from '../constants/site';

export default function Guides() {
    console.log('Guides component mounted');
    return (
        <>
            <SEOHead
                title="Airdrie Buyer & Seller Guides | Realtor Parth"
                description="Buyer and seller guides for Airdrie and Calgary from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd."
                url={absoluteUrl('/resources/guides')}
                breadcrumbs={[
                    { name: 'Home', url: absoluteUrl('/') },
                    { name: 'Guides', url: absoluteUrl('/resources/guides') },
                ]}
            />
            <main className="pt-48 pb-20 px-4 max-w-7xl mx-auto min-h-[60vh] bg-gray-50/50">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-charcoal-dark mb-4">First-Time Home Guides for Airdrie</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Your operating manual for the Airdrie real estate market.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Guide 1 */}
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden group hover:shadow-xl transition-all">
                        <div className="h-48 bg-charcoal-dark relative flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-white/20" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <span className="absolute bottom-4 left-6 text-white font-bold text-lg">Buyers Guide</span>
                        </div>
                        <div className="p-8">
                            <h3 className="text-2xl font-bold mb-3 group-hover:text-bronze transition-colors">Airdrie First-Time Buyer Checklist</h3>
                            <p className="text-gray-600 mb-6">A step-by-step roadmap from mortgage pre-approval to possession day.</p>
                            <button className="text-bronze font-semibold hover:underline">Read Guide &rarr;</button>
                        </div>
                    </div>

                    {/* Guide 2 */}
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden group hover:shadow-xl transition-all">
                        <div className="h-48 bg-bronze relative flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-white/20" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <span className="absolute bottom-4 left-6 text-white font-bold text-lg">Sellers Guide</span>
                        </div>
                        <div className="p-8">
                            <h3 className="text-2xl font-bold mb-3 group-hover:text-bronze transition-colors">Selling Your Starter Home in Airdrie</h3>
                            <p className="text-gray-600 mb-6">How to maximize value and prepare your home for Airdrie's competitive market.</p>
                            <button className="text-bronze font-semibold hover:underline">Read Guide &rarr;</button>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
