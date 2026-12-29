import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Listing } from '../types';
import ListingCard from '../components/ListingCard';
import { Heart } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

export default function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    (async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }

      const { data: favorites, error: favError } = await supabase
        .from('favorites')
        .select('listing_id')
        .eq('user_id', user.id);

      if (favError) {
        console.error('Error fetching favorites:', favError);
        setLoading(false);
        return;
      }

      if (!favorites || favorites.length === 0) {
        setLoading(false);
        return;
      }

      const listingIds = favorites.map(f => f.listing_id);

      const { data: listingsData, error: listingsError } = await supabase
        .from('listings')
        .select('*')
        .in('id', listingIds);

      if (listingsError) {
        console.error('Error fetching listings:', listingsError);
      } else {
        setListings(listingsData || []);
      }
      setLoading(false);
    })();
  }, [user, navigate]);

  return (
    <main className="min-h-screen py-12 px-4">
      <SEOHead
        title="My Favorites | Realtor Parth"
        description="Saved property listings on realtorparth.ca."
        url={absoluteUrl('/favorites')}
        robots="noindex, nofollow"
      />
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-8 h-8 text-bronze fill-bronze" />
          <h1 className="text-4xl font-bold text-charcoal-dark">My Favorites</h1>
        </div>

        <p className="text-lg text-charcoal mb-12">
          Properties you've saved for later review
        </p>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-charcoal-light">Loading your favorites...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-lg">
            <Heart className="w-16 h-16 text-charcoal/20 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-charcoal-dark mb-2">No favorites yet</h2>
            <p className="text-charcoal mb-6">Start browsing listings to save your favorites!</p>
            <a
              href="/listings"
              className="inline-block px-6 py-3 bg-bronze text-[#111827] font-semibold rounded-lg hover:bg-bronze-light transition-colors"
            >
              Browse Listings
            </a>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
