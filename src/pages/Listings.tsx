import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Listing } from '../types';
import ListingCard from '../components/ListingCard';
import SEOHead from '../components/SEOHead';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { absoluteUrl } from '../constants/site';

const API_URL = 'https://realtorparth.ca';
const OFFICE_KEY = '282923';
const ITEMS_PER_PAGE = 12;

export default function Listings() {
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // FILTER STATES
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');

  // ================= FETCH MLS =================
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${API_URL}/api/properties/office/${OFFICE_KEY}`
        );

        const raw = res.data?.properties || [];

        const mapped: Listing[] = raw.map((item: any) => ({
          id: item.ListingKey,
          title: item.UnparsedAddress || 'Property Listing',
          price: Number(item.ListPrice) || 0,
          image_url:
            item.Media?.[0]?.MediaURL ||
            'https://via.placeholder.com/600x400',
          status: item.StandardStatus || 'active',
          community: [item.City, item.StateOrProvince]
            .filter(Boolean)
            .join(', '),
          specs: {
            bedrooms: Number(item.BedroomsTotal) || 0,
            bathrooms: Number(item.BathroomsTotalInteger) || 0,
            sqft: Number(item.LivingArea) || undefined,
          },
        }));

        setAllListings(
          mapped.filter(l => String(l.status || '').toLowerCase() !== 'sold')
        );
      } catch (err) {
        console.error(err);
        setAllListings([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ================= FILTER LOGIC =================
  const filteredListings = useMemo(() => {
    return allListings.filter(listing => {
      const matchesSearch =
        String(listing.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(listing.community || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesMin =
        minPrice === '' || listing.price >= Number(minPrice);

      const matchesMax =
        maxPrice === '' || listing.price <= Number(maxPrice);

      const matchesBeds =
        bedrooms === '' ||
        (listing.specs?.bedrooms ?? 0) >= Number(bedrooms);

      const matchesBaths =
        bathrooms === '' ||
        (listing.specs?.bathrooms ?? 0) >= Number(bathrooms);


      return (
        matchesSearch &&
        matchesMin &&
        matchesMax &&
        matchesBeds &&
        matchesBaths
      );
    });
  }, [allListings, searchTerm, minPrice, maxPrice, bedrooms, bathrooms]);

  const totalCount = filteredListings.length;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const listings = useMemo(() => {
    const offset = (page - 1) * ITEMS_PER_PAGE;
    return filteredListings.slice(offset, offset + ITEMS_PER_PAGE);
  }, [filteredListings, page]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, minPrice, maxPrice, bedrooms, bathrooms]);

  return (
    <>
      <SEOHead
        title="Homes for Sale in Airdrie & Calgary | Realtor Parth"
        description="Browse current homes for sale in Airdrie and Calgary with Parth Brahmbhatt, REALTOR® at Diamond Realty & Associates Ltd."
        url={absoluteUrl('/listings')}
        breadcrumbs={[
          { name: 'Home', url: absoluteUrl('/') },
          { name: 'Listings', url: absoluteUrl('/listings') },
        ]}
      />

      <main className="min-h-screen pt-40 pb-12 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">

          {/* HEADER ROW */}
          <div className="flex items-center justify-between mb-10">
            <div className="text-left">
              <h1 className="text-4xl font-bold text-charcoal-dark">
                Homes for sale in Airdrie & Calgary
              </h1>
              <p className="text-charcoal mt-2">
                {totalCount} Properties Available across Airdrie, Calgary, and nearby Alberta communities
              </p>
            </div>

            <button
              onClick={() => setShowFilters(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full
                         border border-bronze text-bronze font-semibold
                         hover:bg-bronze hover:text-white transition-all duration-300"
            >
              <SlidersHorizontal className="w-5 h-5" />
              Filters
            </button>
          </div>

          {/* GRID */}
          {loading ? (
            <div className="text-center py-20">Loading listings...</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20">
              No properties match your search.
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {listings.map(listing => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border rounded-lg"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-4 py-2">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    onClick={() =>
                      setPage(p => Math.min(totalPages, p + 1))
                    }
                    disabled={page === totalPages}
                    className="px-4 py-2 border rounded-lg"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* ================= RIGHT SLIDE FILTER PANEL ================= */}
        <div
          className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white shadow-2xl
                      transform transition-transform duration-500 ease-in-out z-50
                      ${showFilters ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="p-8 h-full overflow-y-auto">

            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold">Filters</h2>
              <button onClick={() => setShowFilters(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">

              <input
                type="text"
                placeholder="Search address or city"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border rounded-xl px-4 py-3"
              />

              <input
                type="number"
                placeholder="Min Price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border rounded-xl px-4 py-3"
              />

              <input
                type="number"
                placeholder="Max Price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border rounded-xl px-4 py-3"
              />

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-3">
                  Bedrooms
                </label>

                <div className="flex flex-wrap gap-3">
                  {['', '1', '2', '3', '4'].map((value, index) => {
                    const labels = ['Any', '1+', '2+', '3+', '4+'];

                    const isActive = bedrooms === value;

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setBedrooms(value)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 border
                        ${isActive
                            ? 'bg-bronze text-white border-bronze shadow-lg'
                            : 'border-gray-300 text-charcoal hover:border-bronze hover:text-bronze'
                          }`}
                      >
                        {labels[index]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-3">
                  Bathrooms
                </label>

                <div className="flex flex-wrap gap-3">
                  {['', '1', '2', '3', '4'].map((value, index) => {
                    const labels = ['Any', '1+', '2+', '3+', '4+'];

                    const isActive = bathrooms === value;

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setBathrooms(value)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 border
                        ${isActive
                            ? 'bg-bronze text-white border-bronze shadow-lg'
                            : 'border-gray-300 text-charcoal hover:border-bronze hover:text-bronze'
                          }`}
                      >
                        {labels[index]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => {
                  setSearchTerm('');
                  setMinPrice('');
                  setMaxPrice('');
                  setBedrooms('');
                  setBathrooms('');
                }}
                className="w-full py-3 rounded-full bg-gray-100 hover:bg-bronze hover:text-white transition"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* BACKDROP */}
        {showFilters && (
          <div
            onClick={() => setShowFilters(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />
        )}
      </main>
    </>
  );
}