import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import SEOHead from "../components/SEOHead";
import CommunityListings from "../components/CommunityListings";
import { ArrowLeft, CheckCircle2, Car } from "lucide-react";
import {
  absoluteUrl,
  isPlaceholderCommunity,
  publicCommunitySlug,
} from "../constants/site";
import { getAirdrieNeighbourhood } from "../data/airdrieNeighbourhoods";
import AirdrieNeighbourhoodPage from "./AirdrieNeighbourhoodPage";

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
  tagline?: string;
}

/* ================= COMPONENT ================= */

const API_URL = 'https://realtorparth.ca';

export default function CommunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const dedicated = getAirdrieNeighbourhood(slug);
  const [data, setData] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug || dedicated) return;

    const fetchCommunity = async () => {
      setLoading(true);
      try {
        const decodedSlug = decodeURIComponent(slug);
        const listRes = await axios.get<Community[]>(
          `${API_URL}/api/communityDetails/public`
        );
        const communities = (Array.isArray(listRes.data) ? listRes.data : []).filter(
          (community) => !isPlaceholderCommunity(community)
        );
        const matched = communities.find((community) => {
          const publicSlug = publicCommunitySlug(community);
          return (
            publicSlug === decodedSlug ||
            community.slug === decodedSlug ||
            community.seo?.metaTitle === decodedSlug
          );
        });

        if (!matched) {
          setData(null);
          return;
        }

        const res = await axios.get<Community>(
          `${API_URL}/api/communityDetails/community-pages/${encodeURIComponent(matched.slug)}`
        );
        if (!res.data || isPlaceholderCommunity(res.data)) {
          setData(null);
          return;
        }
        setData(res.data);
      } catch (err) {
        console.error("Failed to load community", err);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunity();
  }, [slug, dedicated]);


  if (dedicated) {
    return <AirdrieNeighbourhoodPage slug={dedicated.slug} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading community...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <SEOHead
          title="Community not found | Realtor Parth"
          description="This Airdrie community page is not available."
          url={slug ? absoluteUrl(`/communities/${slug}`) : absoluteUrl('/')}
          robots="noindex, follow"
        />
        <p>Community not found.</p>
        <Link to="/" className="text-bronze hover:underline">Back to home</Link>
      </div>
    );
  }

  const pageSlug = publicCommunitySlug(data);

  return (
    <>
      <SEOHead
        title={
          data.seo?.metaTitle && data.seo.metaTitle.includes(' ')
            ? data.seo.metaTitle
            : `${data.community} Real Estate | Airdrie Communities`
        }
        description={
          data.seo?.metaDescription?.trim() ||
          `Learn about living in ${data.community}, Airdrie, with notes on commute, amenities, and homes for sale nearby.`
        }
        url={absoluteUrl(`/communities/${pageSlug}`)}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: data.community, url: absoluteUrl(`/communities/${pageSlug}`) },
        ]}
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
              {data.tagline || `Airdrie community guide for ${data.community}`}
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
                <button className="w-full py-3 bg-bronze text-[#111827] rounded-xl font-bold mb-4 hover:bg-bronze-light">
                  Book a Community Tour
                </button>
                <button className="w-full py-3 bg-white/10 rounded-xl font-bold">
                  Contact Parth
                </button>
              </div>

              {data.marketSnapshot?.propertyType && (
                <div className="bg-gray-50 p-8 rounded-3xl border">
                  <h3 className="text-lg font-bold mb-4">Housing notes</h3>
                  <dl className="space-y-4 text-sm">
                    <Stat label="Property Type" value={data.marketSnapshot.propertyType} />
                  </dl>
                  <p className="text-sm text-gray-500 mt-4">
                    Confirm current prices and days on market from live listings. Unsourced snapshot figures are not shown.
                  </p>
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