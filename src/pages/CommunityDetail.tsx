import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import SEOHead from "../components/SEOHead";
import CommunityListings from "../components/CommunityListings";
import { ArrowLeft, CheckCircle2, Car } from "lucide-react";

/* ================= TYPES ================= */

interface Community {
  _id: string;
  community: string;
  slug: string;
  description?: string;

  commute?: {
    downtown?: string;
    airport?: string;
    mall?: string;
  };

  keyFeatures?: string[];

  marketSnapshot?: {
    startingPrice?: string;
    avgDaysOnMarket?: string;
    propertyType?: string;
  };

  seo?: {
    metaTitle?: string;
    metaDescription?: string;
  };
}

/* ================= COMPONENT ================= */

const API_URL = 'https://realtorparth.ca';

export default function CommunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchCommunity = async () => {
      try {
        const res = await axios.get<Community>(
          `${API_URL}/api/communityDetails/community-pages/${slug}`
        );
        setData(res.data);
      } catch (err) {
        console.error("Failed to load community", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunity();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading community...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Community not found.
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={
          data.seo?.metaTitle ||
          `${data.community} Real Estate | Airdrie Communities`
        }
        description={
          data.seo?.metaDescription ||
          `Everything you need to know about living in ${data.community}, Airdrie.`
        }
      />

      <main className="min-h-screen bg-white">
        {/* HERO */}
        <div className="relative h-[50vh] bg-charcoal-dark overflow-hidden">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <img
            src="https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg"
            alt={data.community}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-center px-4 pt-40">
            <span className="text-bronze font-bold tracking-widest uppercase mb-4">
              Airdrie Communities
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              {data.community}
            </h1>
            <p className="text-xl text-white/90 max-w-2xl">
              {data.slug}
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-16">
          <Link
            to="/"
            className="inline-flex items-center text-charcoal-dark hover:text-bronze font-medium mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
          </Link>

          <div className="grid lg:grid-cols-3 gap-12">

            {/* MAIN */}
            <div className="lg:col-span-2 space-y-12">
              <section>
                <h2 className="text-3xl font-bold mb-6">
                  Why Live in {data.community}?
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  {data.description}
                </p>
              </section>

              {/* COMMUTE */}
              <section className="bg-gray-50 rounded-2xl p-8 border">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Car className="w-6 h-6 text-bronze" /> Commute & Accessibility
                </h3>
                <div className="grid sm:grid-cols-3 gap-6">
                  <CommuteCard label="Downtown Calgary" value={data.commute?.downtown} />
                  <CommuteCard label="Calgary Airport" value={data.commute?.airport} />
                  <CommuteCard label="Shopping" value={data.commute?.mall} />
                </div>
              </section>

              {/* FEATURES */}
              {data.keyFeatures?.length ? (
                <section>
                  <h3 className="text-2xl font-bold mb-6">Key Features</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {data.keyFeatures.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl"
                      >
                        <CheckCircle2 className="w-5 h-5 text-bronze" />
                        <span className="font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* LISTINGS */}
              <section>
                <h3 className="text-2xl font-bold mb-6">
                  Featured Listings in {data.community}
                </h3>
                <CommunityListings slug={slug || ""} />
              </section>
            </div>

            {/* SIDEBAR */}
            <div className="space-y-8">
              <div className="bg-charcoal-dark text-white p-8 rounded-3xl sticky top-24">
                <h3 className="text-xl font-bold mb-4">
                  Interested in {data.community}?
                </h3>
                <button className="w-full py-3 bg-bronze rounded-xl font-bold mb-4">
                  Book a Community Tour
                </button>
                <button className="w-full py-3 bg-white/10 rounded-xl font-bold">
                  Contact Parth
                </button>
              </div>

              {data.marketSnapshot && (
                <div className="bg-gray-50 p-8 rounded-3xl border">
                  <h3 className="text-lg font-bold mb-4">Market Snapshot</h3>
                  <dl className="space-y-4 text-sm">
                    <Stat label="Starting Price" value={data.marketSnapshot.startingPrice} />
                    <Stat label="Avg. Days on Market" value={data.marketSnapshot.avgDaysOnMarket} />
                    <Stat label="Property Type" value={data.marketSnapshot.propertyType} />
                  </dl>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </>
  );
}

/* ================= HELPERS ================= */

function CommuteCard({ label, value }: { label: string; value?: string }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm text-center">
      <span className="block text-gray-400 text-sm mb-1">{label}</span>
      <span className="block text-2xl font-bold">{value || "—"}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-bold">{value || "—"}</dd>
    </div>
  );
}