import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import SEOHead from '../components/SEOHead';
import {
  absoluteUrl,
  isPlaceholderCommunity,
  publicCommunitySlug,
} from '../constants/site';
import { generateLocalBusiness } from '../utils/schema';
import { AIRDRIE_NEIGHBOURHOODS } from '../data/airdrieNeighbourhoods';

interface Community {
  _id: string;
  community: string;
  slug: string;
  description?: string;
  seo?: { metaTitle?: string };
}

const API_URL = 'https://realtorparth.ca';

export default function CommunitiesIndex() {
  const [communities, setCommunities] = useState<Community[]>([]);

  useEffect(() => {
    axios
      .get<Community[]>(`${API_URL}/api/communityDetails/public`)
      .then((res) => {
        const list = (Array.isArray(res.data) ? res.data : []).filter(
          (community) => !isPlaceholderCommunity(community)
        );
        setCommunities(list);
      })
      .catch(() => setCommunities([]));
  }, []);

  return (
    <>
      <SEOHead
        title="Airdrie Community Guides | Parth Brahmbhatt"
        description="Browse Airdrie community guides from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., including Cooper's Crossing, Bayside, Windsong, King's Heights, Reunion, Cobblestone Creek, Lanark Landing, Chinook Gate, Wildflower, Thorburn, and Baysprings."
        url={absoluteUrl('/communities')}
        schema={generateLocalBusiness()}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Communities', url: absoluteUrl('/communities') },
        ]}
      />
      <main className="pt-40 pb-20 px-4 max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-charcoal-dark mb-4">Airdrie community guides</h1>
        <p className="text-lg text-gray-600 mb-10">
          Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., publishes community notes for Airdrie buyers.
          These pages describe location, commute, and neighbourhood features. Confirm current listings and fees on the listings page.
        </p>
        <ul className="grid md:grid-cols-2 gap-6 mb-10">
          {AIRDRIE_NEIGHBOURHOODS.map((page) => (
            <li key={page.slug} className="bg-white border rounded-2xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold mb-3">{page.name}</h2>
              <p className="text-gray-600 mb-4">{page.intro}</p>
              <Link to={page.path} className="text-bronze font-semibold hover:underline">
                Read the {page.name} neighbourhood guide
              </Link>
            </li>
          ))}
        </ul>
        <ul className="grid md:grid-cols-2 gap-6">
          {communities
            .filter((community) => !AIRDRIE_NEIGHBOURHOODS.some((page) => page.slug === publicCommunitySlug(community)))
            .map((community) => (
            <li key={community._id} className="bg-white border rounded-2xl p-6 shadow-sm">
              <h2 className="text-2xl font-bold mb-3">{community.community}</h2>
              <p className="text-gray-600 mb-4 line-clamp-4">{community.description}</p>
              <Link
                to={`/communities/${publicCommunitySlug(community)}`}
                className="text-bronze font-semibold hover:underline"
              >
                Read the {community.community} community guide
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
