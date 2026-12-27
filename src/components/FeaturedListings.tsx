import { useEffect, useState } from 'react';
import axios from 'axios';
import ListingCard from './ListingCard';
import { Listing } from '../types';

const API_URL = 'https://realtorparth.ca';
const OFFICE_KEY = '282923';

export default function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedListings = async () => {
      try {
        const res = await axios.get(
          `${API_URL}/api/properties/office/${OFFICE_KEY}/random5`
        );

        const properties = res.data?.properties || [];

        // 🔁 MLS → ListingCard mapping (THIS IS THE KEY PART)
        const mapped: Listing[] = properties.map((p: any) => ({
          id: p.ListingKey,
          title: p.UnparsedAddress || 'Address not available',
          image_url:
            p.Media?.[0]?.MediaURL ||
            'https://via.placeholder.com/800x600',
          price: p.ListPrice ?? 0,
          status:
            p.StandardStatus?.toLowerCase() === 'sold'
              ? 'sold'
              : p.StandardStatus?.toLowerCase() === 'pending'
              ? 'pending'
              : 'active',
          community: `${p.City || 'N/A'}, ${p.StateOrProvince || ''}`,
          specs: {
            bedrooms: p.BedroomsTotal ?? 0,
            bathrooms: p.BathroomsTotalInteger ?? 0,
            sqft: p.LivingArea ?? null,
          },
        }));

        setListings(mapped);
      } catch (err) {
        console.error('❌ Failed to fetch featured listings', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedListings();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-charcoal-light">
        Loading featured properties…
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-12 glass-card rounded-lg">
        <p className="text-charcoal">No featured listings available.</p>
      </div>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-charcoal-dark mb-3">
            Featured <span className="text-bronze">Properties</span>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Current office listings in Airdrie and Calgary. Confirm price, fees, and availability before you rely on any figure.
          </p>
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  );
}

