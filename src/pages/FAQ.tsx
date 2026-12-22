import React, { useEffect, useState } from 'react';
import SEOHead from '../components/SEOHead';
import { ChevronDown, ChevronUp, MessageCircleQuestion } from 'lucide-react';
import { absoluteUrl } from '../constants/site';
import { generateFAQ } from '../utils/schema';

interface FAQ {
  _id: string;
  category: string;
  question: string;
  answer: string;
  createdAt: string;
  updatedAt: string;
}

const API_URL = 'https://realtorparth.ca';

const FAQPage: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [openIndex, setOpenIndex] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  /* ================= FETCH FAQs ================= */
  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/faqs`);
        if (!res.ok) {
          throw new Error(`Failed to fetch FAQs (${res.status})`);
        }
        const data = await res.json();
        setFaqs(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch FAQs", error);
        setFaqs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFAQs();
  }, []);

  const toggleFAQ = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  /* ================= GROUP BY CATEGORY ================= */
  const categories: string[] = Array.from(
    new Set(faqs.map((faq) => faq.category))
  );

  /* ================= DYNAMIC FAQ SCHEMA ================= */
  const faqSchema = generateFAQ(
    faqs.map((faq) => ({ question: faq.question, answer: faq.answer })),
    absoluteUrl('/faq')
  );

  return (
    <>
      <SEOHead
        title="Airdrie & Calgary Real Estate FAQ | Realtor Parth"
        description="Answers about buying and selling in Airdrie and Calgary, including red flags, secondary suites, FHSA basics, and working with Parth Brahmbhatt."
        url={absoluteUrl('/faq')}
        schema={faqs.length ? faqSchema : undefined}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'FAQ', url: absoluteUrl('/faq') },
        ]}
      />

      <main className="pt-40 pb-20 px-4 max-w-4xl mx-auto min-h-screen">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 bg-bronze/10 rounded-xl mb-6">
            <MessageCircleQuestion className="w-8 h-8 text-bronze" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-charcoal-dark mb-6">
            Airdrie & Calgary real estate FAQ
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Direct answers for buyers and sellers working with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-20">
            Loading FAQs...
          </div>
        ) : faqs.length === 0 ? (
          <div className="text-center text-gray-500 py-20">
            FAQs are unavailable right now. Please try again later or contact Parth directly.
          </div>
        ) : (
          <div className="space-y-12">
            {categories.map((category) => (
              <div
                key={category}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-charcoal-dark">
                    {category}
                  </h2>
                </div>

                <div className="divide-y divide-gray-100">
                  {faqs
                    .filter((f) => f.category === category)
                    .map((faq) => (
                      <div key={faq._id} className="group">
                        <button
                          onClick={() => toggleFAQ(faq._id)}
                          className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
                        >
                          <span className="font-semibold text-charcoal-dark group-hover:text-bronze transition-colors">
                            {faq.question}
                          </span>

                          {openIndex === faq._id ? (
                            <ChevronUp className="w-5 h-5 text-bronze flex-shrink-0 mt-0.5" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-bronze flex-shrink-0 mt-0.5" />
                          )}
                        </button>

                        <div
                          className={`px-6 pb-6 pt-2 ${openIndex === faq._id ? 'animate-in slide-in-from-top-2 duration-200' : 'hidden'}`}
                        >
                          <div className="text-gray-600 leading-relaxed whitespace-pre-line pl-4 border-l-2 border-bronze/20">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default FAQPage;