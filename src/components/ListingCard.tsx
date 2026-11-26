import { useState } from 'react';
import { Listing } from '../types';
import { Bed, Bath, Square, MapPin, ArrowRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import OptimizedImage from './OptimizedImage';

interface Props {
  listing: Listing;
}

export default function ListingCard({ listing }: Props) {
  const [loading, setLoading] = useState(false);
  const [isFavorited] = useState(false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    alert('Please sign in to save favorites');

    // Mock loading state
    setLoading(true);
    setTimeout(() => setLoading(false), 500);
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <Link to={`/listings/${listing.id}`} className="block relative h-64 overflow-hidden">
        <OptimizedImage
          src={listing.image_url}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* Status Badge */}
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${listing.status === 'active' ? 'bg-green-500 text-white' :
              listing.status === 'sold' ? 'bg-red-500 text-white' :
                'bg-yellow-500 text-black'
            }`}>
            {listing.status}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          onClick={toggleFavorite}
          disabled={loading}
          className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white shadow-lg transition-all disabled:opacity-50 text-charcoal-light hover:text-red-500"
          aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart
            className={`w-5 h-5 transition-colors ${isFavorited ? 'fill-red-500 text-red-500' : ''}`}
          />
        </button>

        {/* Price Overlay */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
          <p className="text-white font-bold text-2xl drop-shadow-md">
            ${listing.price.toLocaleString()}
          </p>
        </div>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <Link to={`/listings/${listing.id}`} className="block">
              <h3 className="text-xl font-bold text-charcoal-dark mb-1 line-clamp-1 group-hover:text-bronze transition-colors">{listing.title}</h3>
            </Link>
            <div className="flex items-center text-charcoal-light text-sm">
              <MapPin className="w-4 h-4 mr-1 text-bronze" />
              {listing.community}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 py-4 border-t border-gray-100 mb-4">
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded-lg">
            <Bed className="w-5 h-5 text-bronze mb-1" />
            <span className="text-sm font-semibold text-charcoal-dark">{listing.specs.bedrooms}</span>
            <span className="text-[10px] text-charcoal-light uppercase tracking-wide">Beds</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded-lg">
            <Bath className="w-5 h-5 text-bronze mb-1" />
            <span className="text-sm font-semibold text-charcoal-dark">{listing.specs.bathrooms}</span>
            <span className="text-[10px] text-charcoal-light uppercase tracking-wide">Baths</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-gray-50 rounded-lg">
            <Square className="w-5 h-5 text-bronze mb-1" />
            <span className="text-sm font-semibold text-charcoal-dark">
              {listing.specs.sqft ? listing.specs.sqft.toLocaleString() : 'N/A'}
            </span>
            <span className="text-[10px] text-charcoal-light uppercase tracking-wide">Sq.Ft.</span>
          </div>
        </div>

        <Link
  to={`/listings/${listing.id}`}
  className="mx-auto flex items-center justify-center gap-2
             px-4 py-2.5 w-fit
             rounded-full border border-bronze
             text-bronze bg-transparent
             font-bold text-xs
             transition-all duration-300
             hover:bg-bronze hover:text-white
             hover:shadow-bronze/30 hover:shadow-lg
             hover:-translate-y-0.5"
>
  View Details
  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
</Link>

      </div>
    </div>
  );
}
