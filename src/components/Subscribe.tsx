import { useState } from 'react';
import { Mail, Check, X } from 'lucide-react';

export default function Subscribe() {
    const [email, setEmail] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isAlreadySubscribed, setIsAlreadySubscribed] = useState(false);

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            setError("Please enter your email");
            return;
        }

        try {
            setLoading(true);
            setError('');
            setIsAlreadySubscribed(false);

            const res = await fetch("https://realtorparth.ca/api/subscribe", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            let data: { message?: string } = {};
            try {
                data = await res.json();
            } catch {
                throw new Error('Invalid server response');
            }

            // ✅ Handle BOTH success + already subscribed
            if (res.ok) {
                if (data.message === "Already subscribed") {
                    setIsAlreadySubscribed(true);
                } else {
                    setIsAlreadySubscribed(false);
                }

                setShowModal(true);
                setEmail('');
            } else {
                setError(data.message || "Something went wrong");
            }

        } catch (err) {
            console.error(err);
            setError("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="bg-charcoal text-white py-20 relative">
            <div className="max-w-4xl mx-auto px-4 text-center">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                    Stay Ahead of the Airdrie Market
                </h2>

                <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
                    Join our newsletter to get the latest listings, market insights, and first-time buyer tips delivered straight to your inbox.
                </p>

                <form
                    onSubmit={handleSubscribe}
                    className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto"
                >
                    <div className="relative flex-1">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

                        <input
                            type="email"
                            required
                            placeholder="Enter your email"
                            className="w-full pl-12 pr-4 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-bronze transition-all"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`px-8 py-4 rounded-full font-bold transition-all shadow-lg 
                        ${loading
                                ? "bg-gray-500 cursor-not-allowed"
                                : "bg-bronze text-[#111827] hover:bg-bronze-light hover:shadow-bronze/20"
                            }`}
                    >
                        {loading ? "Subscribing..." : "Subscribe Now"}
                    </button>
                </form>

                {/* Error */}
                {error && (
                    <p className="text-red-400 mt-4 text-sm">{error}</p>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center relative">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>

                        {/* Icon */}
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6
                            ${isAlreadySubscribed
                                ? "bg-blue-100 text-blue-600"
                                : "bg-green-100 text-green-600"
                            }`}
                        >
                            <Check className="w-8 h-8" />
                        </div>

                        {/* Title */}
                        <h3 className="text-2xl font-bold text-charcoal-dark mb-2">
                            {isAlreadySubscribed
                                ? "You're Already Subscribed 👍"
                                : "🎉 You're Subscribed!"
                            }
                        </h3>

                        {/* Message */}
                        <p className="text-gray-600 mb-6">
                            {isAlreadySubscribed
                                ? "You're already part of our newsletter. Stay tuned for the latest listings and updates!"
                                : "Thanks for joining! You'll now receive the latest listings, real estate insights, and exclusive updates directly in your inbox."
                            }
                        </p>

                        <button
                            onClick={() => setShowModal(false)}
                            className="w-full py-3 bg-charcoal-dark text-white rounded-xl font-bold hover:bg-charcoal transition-colors"
                        >
                            Got it, thanks!
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}