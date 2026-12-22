import { useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { ArrowLeft, Calculator, CheckCircle2, ArrowRight } from 'lucide-react';
import { absoluteUrl, BROKERAGE_NAME, PERSON_NAME, PERSON_TITLE } from '../constants/site';

export default function HomeValuation() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        address: '',
        propertyType: 'Detached',
        bedrooms: '',
        upgrades: '',
        name: '',
        email: '',
        phone: '',
    });
    const [submitted, setSubmitted] = useState(false);

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (step === 1 && !formData.address) return;
        if (step === 3 && (!formData.email || !formData.name || !formData.phone)) return;
        setStep(step + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
        const res = await fetch("https://realtorparth.ca/api/homevaluation/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
        });

        let data: { error?: string } = {};
        try {
            data = await res.json();
        } catch {
            throw new Error('Invalid server response');
        }

        if (!res.ok) throw new Error(data.error);

        setSubmitted(true); // ✅ success screen
    } catch (err) {
        console.error(err);
        alert("Something went wrong. Try again.");
    }
};

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-charcoal-dark flex items-center justify-center p-4">
                <SEOHead
                    title="Valuation Request Received | Parth Brahmbhatt"
                    description="We received your Airdrie or Calgary home valuation request."
                    url={absoluteUrl('/valuation')}
                    robots="noindex, follow"
                />
                <div className="bg-white rounded-3xl p-12 max-w-lg w-full text-center animate-fade-in-up">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-charcoal-dark mb-4">Request Received!</h2>
                    <p className="text-gray-600 mb-8 leading-relaxed">
                        I don't trust bots with your home's value. I'm starting your <strong>Manual Risk & Value Audit</strong> right now.
                        Expect a detailed report in your inbox within 24 hours.
                    </p>
                    <Link to="/" className="btn-primary w-full py-4 rounded-xl flex items-center justify-center">
                        Return Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <>
            <SEOHead
                title="Airdrie & Calgary Home Valuation | Parth Brahmbhatt"
                description="Request a manual home valuation from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., for properties in Airdrie and Calgary."
                url={absoluteUrl('/valuation')}
                breadcrumbs={[
                    { name: 'Home', url: absoluteUrl('/') },
                    { name: 'Home valuation', url: absoluteUrl('/valuation') },
                ]}
            />

            <div className="min-h-screen bg-gray-50 flex flex-col pt-32 pb-12 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto w-full">
                    <Link to="/" className="inline-flex items-center text-gray-500 hover:text-bronze mb-8 transition-colors font-medium">
                        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                    </Link>

                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                        <div className="bg-charcoal-dark p-8 md:p-12 text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-bronze/10 rounded-full blur-3xl -mr-32 -mt-32" />
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase mb-6">
                                    <Calculator className="w-4 h-4 text-bronze" /> Evaluation Tool
                                </div>
                                <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">What&apos;s your Airdrie or Calgary home worth?</h1>
                                <p className="text-white/70 text-lg max-w-xl mx-auto">
                                    {PERSON_NAME}, {PERSON_TITLE} with {BROKERAGE_NAME}, reviews the property and recent comparable sales instead of relying only on an automated estimate.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={step === 3 ? handleSubmit : handleNext} className="p-8 md:p-12">
                            {/* Progress Steps */}
                            <div className="flex justify-between mb-12 relative max-w-sm mx-auto">
                                <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -z-10" />
                                {[1, 2, 3].map((s) => (
                                    <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= s ? 'bg-bronze text-white' : 'bg-gray-200 text-gray-500'}`}>
                                        {s}
                                    </div>
                                ))}
                            </div>

                            <div className="min-h-[300px]">
                                {step === 1 && (
                                    <div className="animate-fade-in space-y-6">
                                        <h3 className="text-2xl font-bold text-charcoal-dark mb-6">Property Details</h3>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Street Address</label>
                                            <input
                                                type="text"
                                                name="address"
                                                required
                                                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none transition-colors"
                                                placeholder="e.g. 123 Cooper's Drive"
                                                value={formData.address}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Property Type</label>
                                                <select
                                                    name="propertyType"
                                                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none bg-white"
                                                    value={formData.propertyType}
                                                    onChange={handleChange}
                                                >
                                                    <option>Detached</option>
                                                    <option>Semi-Detached</option>
                                                    <option>Townhouse</option>
                                                    <option>Apartment</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Bedrooms</label>
                                                <input
                                                    type="number"
                                                    name="bedrooms"
                                                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none"
                                                    placeholder="3"
                                                    value={formData.bedrooms}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {step === 2 && (
                                    <div className="animate-fade-in space-y-6">
                                        <h3 className="text-2xl font-bold text-charcoal-dark mb-6">Recent Updates</h3>
                                        <p className="text-gray-500 -mt-4 mb-6">Have you renovated? Finished a basement? These add value.</p>
                                        <textarea
                                            name="upgrades"
                                            className="w-full h-40 px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none resize-none"
                                            placeholder="Tell me about any major upgrades (New roof, kitchen reno, etc.)..."
                                            value={formData.upgrades}
                                            onChange={handleChange}
                                        />
                                    </div>
                                )}

                                {step === 3 && (
                                    <div className="animate-fade-in space-y-6">
                                        <h3 className="text-2xl font-bold text-charcoal-dark mb-6">Where should I send the report?</h3>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                required
                                                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none transition-colors"
                                                placeholder="John Doe"
                                                value={formData.name}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                                            <input
                                                type="email"
                                                name="email"
                                                required
                                                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none transition-colors"
                                                placeholder="you@example.com"
                                                value={formData.email}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                required
                                                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-bronze outline-none transition-colors"
                                                placeholder="(403) 555-0123"
                                                value={formData.phone}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center mt-8 pt-8 border-t border-gray-100">
                                {step > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => setStep(step - 1)}
                                        className="text-gray-500 font-bold hover:text-charcoal-dark transition-colors px-4 py-2"
                                    >
                                        Back
                                    </button>
                                ) : <div></div>}

                                <button
                                    type="submit"
                                    className="bg-bronze text-white px-8 py-4 rounded-xl font-bold hover:bg-bronze-dark transition-all flex items-center shadow-lg hover:shadow-bronze/30 hover:-translate-y-1"
                                >
                                    {step === 3 ? 'Get My Valuation' : 'Next Step'} <ArrowRight className="ml-2 w-5 h-5" />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
