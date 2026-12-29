import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Home } from 'lucide-react';
import axios from 'axios';
import { Listing } from '../types';

const API_URL = 'https://realtorparth.ca';
const OFFICE_KEY = '282923';

export default function CommunityListings({ slug }: { slug: string }) {
    const [listings, setListings] = useState<Listing[]>([]);

    useEffect(() => {
        axios
            .get(`${API_URL}/api/properties/office/${OFFICE_KEY}`)
            .then((res) => {
                const raw = res.data?.properties || [];
                const mapped: Listing[] = raw.map((item: any) => ({
                    id: item.ListingKey,
                    title: item.UnparsedAddress || 'Property Listing',
                    price: Number(item.ListPrice) || 0,
                    image_url: item.Media?.[0]?.MediaURL || 'https://via.placeholder.com/600x400',
                    status: item.StandardStatus || 'active',
                    community: [item.CityRegion, item.SubdivisionName, item.City].filter(Boolean).join(' '),
                    specs: {
                        bedrooms: Number(item.BedroomsTotal) || 0,
                        bathrooms: Number(item.BathroomsTotalInteger) || 0,
                        sqft: Number(item.LivingArea) || undefined,
                    },
                }));
                const needle = slug.toLowerCase().replace(/-/g, ' ');
                setListings(
                    mapped.filter((listing) => listing.community.toLowerCase().includes(needle))
                );
            })
            .catch(() => setListings([]));
    }, [slug]);

    if (listings.length === 0) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-gray-500">No active listings in {slug} right now.</p>
                <Link to="/contact" className="text-sm text-bronze font-bold mt-2 inline-block hover:underline">
                    Ask Parth Brahmbhatt to watch for a listing
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="grid md:grid-cols-2 gap-6">
                {listings.map((listing) => (
                    <Link to={`/listings/${listing.id}`} key={listing.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow group cursor-pointer block">
                        <div className="h-48 bg-gray-300 relative overflow-hidden">
                            <div className="absolute top-4 left-4 bg-bronze text-[#111827] px-3 py-1 text-xs font-bold rounded-full z-10">New Listing</div>
                            <img
                                src={listing.image_url}
                                alt={listing.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="text-lg font-bold text-charcoal-dark line-clamp-1">{listing.title}</h4>
                                <span className="font-bold text-bronze shrink-0 ml-2">
                                    ${listing.price.toLocaleString()}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mb-4">{listing.specs.sqft ? `${listing.specs.sqft} sqft` : 'Size confirmed on the listing page'}</p>
                            <div className="flex gap-4 text-xs text-gray-400">
                                <span className="flex items-center gap-1"><Home className="w-3 h-3" /> {listing.specs.bedrooms} Beds</span>
                                <span className="flex items-center gap-1"><Home className="w-3 h-3" /> {listing.specs.bathrooms} Baths</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
            <div className="mt-8 text-center">
                <Link to="/listings" className="px-8 py-3 border-2 border-charcoal-dark text-charcoal-dark font-bold rounded-full hover:bg-charcoal-dark hover:text-white transition-all inline-block">
                    View All {slug} Listings
                </Link>
            </div>
        </>
    );
}
