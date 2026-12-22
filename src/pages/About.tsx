import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import {
  BROKERAGE_NAME,
  EMAIL,
  PERSON_NAME,
  PERSON_TITLE,
  PHONE_DISPLAY,
  absoluteUrl,
} from '../constants/site';
import { generateLocalBusiness } from '../utils/schema';

export default function About() {
    return (
        <>
            <SEOHead
                title="About Parth Brahmbhatt, REALTOR® | Airdrie & Calgary"
                description="Parth Brahmbhatt is a REALTOR® with Diamond Realty & Associates Ltd. He helps first-time buyers and sellers in Airdrie and Calgary, Alberta."
                url={absoluteUrl('/about')}
                schema={generateLocalBusiness()}
                breadcrumbs={[
                    { name: 'Home', url: absoluteUrl('/') },
                    { name: 'About', url: absoluteUrl('/about') },
                ]}
            />
            <main className="pt-48 pb-20 px-4 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-charcoal-dark mb-4">About Parth Brahmbhatt</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME}, serving Airdrie and Calgary.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6 text-gray-700 leading-relaxed order-2 md:order-1">
                        <p>
                            Parth Brahmbhatt is an Airdrie realtor and Calgary real estate agent with {BROKERAGE_NAME}.
                            He helps first-time buyers and sellers make housing decisions with clear numbers, local context, and a written process.
                        </p>
                        <p>
                            Real estate is one of the largest financial decisions most households make.
                            As an Airdrie-focused REALTOR®, Parth works with buyers and sellers who want a practical review of the property, the community, and the costs before they commit.
                        </p>
                        <p>
                            His approach is simple: <strong>No Bad Decisions.</strong> He uses available market information and a working knowledge of Airdrie communities—from Cooper&apos;s Crossing to King&apos;s Heights—and Calgary neighbourhoods to explain trade-offs in plain language.
                        </p>
                        <p>
                            Whether you are looking for homes for sale in Airdrie, comparing a Calgary purchase, or selling a starter home, you can reach Parth at {PHONE_DISPLAY} or {EMAIL}.
                        </p>
                        <div className="pt-4">
                            <Link to="/contact" className="px-8 py-3 bg-bronze text-white rounded-full font-semibold hover:bg-bronze-dark transition-colors">
                                Get in Touch
                            </Link>
                        </div>
                    </div>
                    <div className="relative order-1 md:order-2 flex justify-center md:justify-end">
                        <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-xl bg-gray-100 max-w-sm w-full">
                            <img
                                src="/parth_black_suite-removebg-preview.png"
                                alt="Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd."
                                className="w-full h-full object-cover object-top bg-gradient-to-b from-gray-200 to-white"
                            />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
