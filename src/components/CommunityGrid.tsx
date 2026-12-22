import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { TrendingUp, AlertTriangle, Clock, ArrowRight } from "lucide-react";
import { isPlaceholderCommunity, publicCommunitySlug } from "../constants/site";

function dedicatedCommunityGuidePath(community: {
  community?: string;
  slug?: string;
  seo?: { metaTitle?: string };
}): string | null {
  const haystack = `${community.community ?? ""} ${community.slug ?? ""} ${publicCommunitySlug(community)}`.toLowerCase();
  if (haystack.includes("cooper")) return "/communities/coopers-crossing-airdrie";
  if (haystack.includes("king")) return "/communities/kings-heights-airdrie";
  if (haystack.includes("reunion")) return "/communities/reunion-airdrie";
  return null;
}

/* ================== TYPES ================== */

interface Community {
  _id: string;
  community: string;
  slug: string;

  description?: string;
  schools?: string;
  safety?: string;

  commute?: {
    downtown?: string;
    airport?: string;
    mall?: string;
  };

  marketSnapshot?: {
    startingPrice?: string;
    avgDaysOnMarket?: string;
    propertyType?: string;
  };

  seo?: {
    metaTitle?: string;
    metaDescription?: string;
  };

  createdAt?: string;
  updatedAt?: string;
}

const API_URL = "https://realtorparth.ca";

/* ================= COMPONENT ================= */

export default function CommunityGrid() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        // ✅ ONLY SELECTED COMMUNITIES
        const res = await axios.get<Community[]>(
          `${API_URL}/api/communityDetails/public`
        );

        const publicCommunities = (Array.isArray(res.data) ? res.data : []).filter(
          (community) => !isPlaceholderCommunity(community)
        );
        setCommunities(publicCommunities);
      } catch (error) {
        console.error("Failed to fetch communities", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading communities...
      </div>
    );
  }

  if (!communities.length) {
    return (
      <div className="py-20 text-center text-gray-500">
        No communities found.
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {communities.map((community) => (
        <div
          key={community._id}
          className="group h-[340px] perspective-[1000px] cursor-pointer"
        >
          <div className="relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">

            {/* FRONT */}
            <div className="absolute inset-0 bg-white rounded-2xl shadow-lg border p-8 flex flex-col justify-between [backface-visibility:hidden]">
              <div>
                <h3 className="text-2xl font-bold text-charcoal-dark mb-6">
                  {community.community}
                </h3>

                <dl className="space-y-4">
                  <div className="flex justify-between items-center">
                    <dt className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-2" />
                      Commute
                    </dt>
                    <dd className="font-semibold">
                      {community.commute?.downtown || "—"} min to DT
                    </dd>
                  </div>

                  <div className="flex justify-between items-center">
                    <dt className="flex items-center text-sm text-gray-500">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Schools
                    </dt>
                    <dd className="font-semibold">
                      {community.schools ?? "—"}/10
                    </dd>
                  </div>

                  <div className="flex justify-between items-center">
                    <dt className="flex items-center text-sm text-gray-500">
                      <AlertTriangle className="w-4 h-4 mr-2 text-bronze" />
                      Safety
                    </dt>
                    <dd className="font-semibold">
                      {community.safety ?? "—"}/10
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="text-center text-sm text-bronze opacity-60">
                Hover to flip
              </div>
            </div>

            {/* BACK */}
            <div className="absolute inset-0 bg-bronze rounded-2xl shadow-xl p-8 flex flex-col justify-center items-center text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <h3 className="text-2xl font-bold text-white mb-4">
                {community.community}
              </h3>

              <p className="text-white/90 mb-8 text-sm leading-relaxed line-clamp-4">
                {community.description}
              </p>

              <Link
                to={dedicatedCommunityGuidePath(community) ?? `/communities/${publicCommunitySlug(community)}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center px-6 py-3 bg-white text-bronze font-bold rounded-full hover:bg-gray-100 transition shadow-md"
              >
                Read More <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>

          </div>
        </div>
      ))}
    </div>
  );
}