import SEOHead from '../components/SEOHead';

export default function About() {
    return (
        <>
            <SEOHead
                title="About Parth Brahmbhatt | Airdrie Real Estate Expert"
                description="Parth Brahmbhatt, your dedicated Airdrie real estate expert specializing in first-time home buyers and sellers."
            />
            <main className="pt-48 pb-20 px-4 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-charcoal-dark mb-4">About Parth Brahmbhatt</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Empowering Airdrie's first-time home buyers and sellers with data-driven clarity.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6 text-gray-700 leading-relaxed order-2 md:order-1">
                        <p>
                            Real estate isn’t just about transactions; it’s about making one of the biggest decisions of your life with absolute confidence.
                            As an <strong>Airdrie-focused Real Estate Expert</strong>, I specialize in helping first-time buyers and sellers navigate the market without the stress.
                        </p>
                        <p>
                            My approach is simple: <strong>No Bad Decisions.</strong> I use data, market trends, and a deep understanding of Airdrie’s communities—from Cooper's Crossing to King's Heights—to guide you.
                        </p>
                        <p>
                            Whether you are looking to buy your first home or sell your starter home to move up, I am here to provide the operating manual for your success.
                        </p>
                        <div className="pt-4">
                            <a href="/contact" className="px-8 py-3 bg-bronze text-white rounded-full font-semibold hover:bg-bronze-dark transition-colors">
                                Get in Touch
                            </a>
                        </div>
                    </div>
                    <div className="relative order-1 md:order-2 flex justify-center md:justify-end">
                        <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-xl bg-gray-100 max-w-sm w-full">
                            <img
                                src="/parth_black_suite-removebg-preview.png"
                                alt="Parth Brahmbhatt"
                                className="w-full h-full object-cover object-top bg-gradient-to-b from-gray-200 to-white"
                            />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
