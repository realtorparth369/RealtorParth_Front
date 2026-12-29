import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

import {
  Bed,
  Bath,
  Square,
  Calendar,
  MapPin,
  ArrowLeft,
  Check,
  Home as HomeIcon,
  DollarSign
} from 'lucide-react';

import ErrorBoundary from '../components/ErrorBoundary';
import SEOHead from '../components/SEOHead';
import CalendlyWidget from '../components/CalendlyWidget';
import ListingSpecs from '../components/ListingSpecs';

/* ================= CONSTANTS ================= */
const API_URL = 'https://realtorparth.ca';
const BASE_URL = 'https://realtorparth.ca';

/* ================= MLS RAW ================= */
interface MLSListing {
  ListingKey: string | number;
  ListingId: string | number;
  ListPrice?: number;
  UnparsedAddress?: string;
  PublicRemarks?: string;
  City?: string;
  StateOrProvince?: string;
  StandardStatus?: string;
  PropertySubType?: string;
  BedroomsTotal?: number;
  BathroomsTotalInteger?: number;
  LivingArea?: number;
  YearBuilt?: number;
  TaxAnnualAmount?: number;
  TaxYear?: number;
  AssociationFee?: number;
  AssociationFeeFrequency?: string;
  Latitude?: number;
  Longitude?: number;
  Appliances?: string[];
  Heating?: string[];
  Cooling?: string[];
  FoundationDetails?: string[];
  Basement?: string[];
  Flooring?: string[];
  Roof?: string[];
  ConstructionMaterials?: string[];
  ParkingFeatures?: string[];
  Media?: {
    MediaURL: string;
    Order?: number;
  }[];
  Rooms?: {
    RoomType?: string;
    RoomDimensions?: string;
  }[];
  BuildingFeatures?: string[];
  ExteriorFeatures?: string[];
}

/* ================= UI LISTING (EXACT NEW UI SHAPE) ================= */
interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  status: 'active' | 'pending' | 'sold';
  community: string;
  image_url: string;
  images: string[];
  specs?: {
    bedrooms?: number;
    bathrooms?: number;
    sqft?: number;
    year_built?: number;
  };
  taxes?: number;
  financials?: {
    tax_year?: number;
    hoa_fees?: number;
  };
  latitude?: number;
  longitude?: number;
  features?: string[];
  room_sizes?: Record<string, string>;
  is_recommended?: boolean;
  type?: string;
  propertysubtype?: string;
  mls_number?: string;
  address?: {
    street?: string;
    city?: string;
    province?: string;
    zip?: string;
  };
}

/* ================= MAPPER (ONLY DATA LOGIC) ================= */
const mapMLSListingToUI = (mls: MLSListing): Listing => {
  const images =
    [...(Array.isArray(mls.Media) ? mls.Media : [])]
      .sort((a, b) => (a.Order ?? 0) - (b.Order ?? 0))
      .map(m => m.MediaURL)
      .filter(Boolean);

  return {
    id: String(mls.ListingKey),
    title: mls.UnparsedAddress || 'Address not available',
    description: mls.PublicRemarks || '',
    price: mls.ListPrice ?? 0,

    status:
      mls.StandardStatus?.toLowerCase() === 'sold'
        ? 'sold'
        : mls.StandardStatus?.toLowerCase() === 'pending'
          ? 'pending'
          : 'active',
    community: `${mls.City || ''}, ${mls.StateOrProvince || ''}`,
    image_url: images[0] || '',
    images,
    specs: {
      bedrooms: mls.BedroomsTotal,
      bathrooms: mls.BathroomsTotalInteger,
      sqft: mls.LivingArea,
      year_built: mls.YearBuilt
    },

    taxes: mls.TaxAnnualAmount,
    financials: {
      tax_year: mls.TaxYear,
      hoa_fees: mls.AssociationFee
    },
    latitude: mls.Latitude,
    longitude: mls.Longitude,

    features: [
      ...(mls.BuildingFeatures || []),
      ...(mls.ExteriorFeatures || []),
      ...(mls.Appliances || []),
      ...(mls.Heating || []),
      ...(mls.Cooling || []),
      ...(mls.FoundationDetails || []),
      ...(mls.Basement || []),
      ...(mls.Flooring || []),
      ...(mls.Roof || []),
      ...(mls.ConstructionMaterials || []),
      ...(mls.ParkingFeatures || [])
    ].filter(Boolean),


    room_sizes:
      mls.Rooms?.reduce((acc, r) => {
        if (r.RoomType && r.RoomDimensions) {
          acc[r.RoomType] = r.RoomDimensions;
        }
        return acc;
      }, {} as Record<string, string>),

    // type: 'Residential',
    propertysubtype: String(mls.PropertySubType || 'Residential'),
    is_recommended: false,
    mls_number: String(mls.ListingId),

    address: {
      street: mls.UnparsedAddress,
      city: mls.City,
      province: mls.StateOrProvince
    }
  };
};

/* ================= COMPONENT ================= */
export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calendlyOpen, setCalendlyOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/api/properties/${id}`);
        const raw = res.data?.property || res.data;
        if (!raw || typeof raw !== 'object' || !(raw.ListingKey || raw.ListingId)) {
          setError('Listing not found');
          setListing(null);
          return;
        }
        setListing(mapMLSListingToUI(raw));
      } catch (err) {
        console.error(err);
        setError('Listing not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  /* ================= AUTO IMAGE SLIDER ================= */
  useEffect(() => {
    if (!listing?.images || listing.images.length <= 1) return;

    const interval = setInterval(() => {
      setActiveImageIndex(prev =>
        prev === listing.images.length - 1 ? 0 : prev + 1
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [listing]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-charcoal-light">Loading listing...</p>
      </div>
    );

  if (error || !listing)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <SEOHead
          title="Listing not found | Realtor Parth"
          description="This listing is not available. Browse current Airdrie and Calgary office listings."
          url={`${BASE_URL}/listings/${id || ''}`}
          robots="noindex, follow"
        />
        <p className="text-charcoal-dark text-lg">{error || 'Listing not found'}</p>
        <Link to="/listings" className="text-bronze hover:text-bronze-dark">
          Back to listings
        </Link>
      </div>
    );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(price);

  const allImages =
    listing.images && listing.images.length > 0
      ? listing.images
      : [listing.image_url];

  const listingSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: listing.title,
    description: listing.description,
    image: listing.image_url,
    url: `${BASE_URL}/listings/${listing.id}`,
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'CAD'
    }
  };


  const breadcrumbSchema = [
    { name: 'Home', url: BASE_URL },
    { name: 'Listings', url: `${BASE_URL}/listings` },
    { name: listing.title, url: `${BASE_URL}/listings/${listing.id}` }
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen pb-20 bg-gray-50">
        <SEOHead
          title={`${listing.title} | ${formatPrice(listing.price)} | Airdrie & Calgary Real Estate`}
          description={`${(listing.description || listing.title || 'Property listing').slice(0, 150)}`}
          image={listing.image_url}
          url={`${BASE_URL}/listings/${listing.id}`}
          type="website"
          schema={listingSchema}
          breadcrumbs={breadcrumbSchema}
        />


        {/* Hero Section with Image Switcher */}
        {/* ================= HERO SECTION ================= */}
        <div className="relative h-[60vh] md:h-[70vh] w-full bg-charcoal-dark overflow-hidden">
          {/* Image Wrapper */}
           <div className="absolute inset-0">
            {/* Image */}
            <img
              key={activeImageIndex}
              src={allImages[activeImageIndex]}
              alt={listing.title}
              className="w-full h-full object-fit transition-opacity duration-1000"
              loading="eager"
              decoding="async"
            />

            {/* Animated Dark Overlay */}
            <div
              key={`overlay-${activeImageIndex}`}
              className="absolute inset-0 bg-black animate-overlayFade"
            />
          </div> 

          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent pt-32 pb-10 px-4 z-20">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">

                {/* Left */}
                <div>
                  <div className="flex items-center gap-2 text-white/90 mb-2">
                    <MapPin className="w-5 h-5 text-bronze" />
                    <span className="text-lg">
                      {listing.address?.street}, {listing.community}
                    </span>
                  </div>

                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-2">
                    {listing.title}
                  </h1>

                  <div className="flex flex-wrap gap-4 md:gap-8 text-white/90">
                    {listing.specs?.bedrooms && (
                      <div className="flex items-center gap-2">
                        <Bed className="w-6 h-6" />
                        <span className="text-xl font-semibold">
                          {listing.specs.bedrooms} Beds
                        </span>
                      </div>
                    )}

                    {listing.specs?.bathrooms && (
                      <div className="flex items-center gap-2">
                        <Bath className="w-6 h-6" />
                        <span className="text-xl font-semibold">
                          {listing.specs.bathrooms} Baths
                        </span>
                      </div>
                    )}

                    {listing.specs?.sqft && (
                      <div className="flex items-center gap-2">
                        {/* <Square className="w-6 h-6" /> */}
                        <span className="text-xl font-semibold">
                          {/* {listing.specs.sqft.toLocaleString()} Sq.Ft. */}
                          MLS® {listing.mls_number || 'Pending'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right */}
                <div className="flex flex-col items-start md:items-end">
                  <div className="text-5xl font-bold text-white mb-2">
                    {formatPrice(listing.price)}
                  </div>
                  <div
                    className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wide ${listing.status === 'active'
                      ? 'bg-green-500 text-white'
                      : listing.status === 'sold'
                        ? 'bg-red-500 text-white'
                        : 'bg-yellow-500 text-black'
                      }`}
                  >
                    {listing.status}
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Back Button */}
          <Link
            to="/listings"
            className="absolute top-24 left-4 md:left-8 z-30 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-30">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Highlights Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                  <Calendar className="w-8 h-8 text-bronze mb-2" />
                  <div className="text-charcoal-light text-sm">Year Built</div>
                  <div className="text-charcoal-dark font-bold text-lg">{listing.specs?.year_built || 'N/A'}</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                  <HomeIcon className="w-8 h-8 text-bronze mb-2" />
                  <div className="text-charcoal-light text-sm">Property Type</div>
                  <div className="text-charcoal-dark font-bold text-lg">{listing.propertysubtype || 'Residential'}</div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                  <Square className="w-8 h-8 text-bronze mb-2" />
                  <div className="text-charcoal-light text-sm">SqFt</div>
                  <div className="text-charcoal-dark font-bold text-lg">{listing.specs?.sqft ? `${listing.specs.sqft.toLocaleString()}` : 'N/A'}</div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
                  <DollarSign className="w-8 h-8 text-bronze mb-2" />
                  <div className="text-charcoal-light text-sm">Property Tax</div>
                  <div className="text-charcoal-dark font-bold text-lg">{listing.taxes ? `$${listing.taxes}` : 'TBD'}</div>
                </div>
              </div>

              {/* Description */}
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">Property Description</h2>
                <div className="prose prose-lg text-charcoal/80 max-w-none whitespace-pre-line">{listing.description}</div>
              </section>

              <ListingSpecs listing={listing} />

              {/* Image Gallery Grid (Lazy Loaded) */}
              {allImages.length > 0 && (
                <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">
                    Gallery
                  </h2>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {allImages.slice(0, 6).map((img, idx) => (
                      <div
                        key={idx}
                        className={`cursor-pointer overflow-hidden rounded-lg aspect-square border-2 ${activeImageIndex === idx ? 'border-bronze' : 'border-transparent'
                          }`}
                        onClick={() => {
                          setGalleryImageIndex(idx);
                          setGalleryOpen(true);
                        }}
                      >
                        <img
                          src={img}
                          alt={`${listing.title} view ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ))}
                  </div>

                  {/* See More Button */}
                  {allImages.length > 6 && (
                    <div className="mt-6 text-center">
                      <button
                        onClick={() => setGalleryOpen(true)}
                        className="px-6 py-3 rounded-full border border-charcoal/20 text-charcoal-dark font-semibold hover:bg-charcoal/5 transition-all"
                      >
                        See more photos ({allImages.length})
                      </button>
                    </div>
                  )}
                </section>
              )}


              {/* Financial Details */}
              {listing.financials && (
                <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">Financial Details</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div><span className="block text-charcoal-light text-sm">Property Taxes ({listing.financials.tax_year || 'Current'})</span><span className="text-xl font-bold text-charcoal-dark">${listing.taxes}</span></div>
                    <div><span className="block text-charcoal-light text-sm">HOA / Condo Fees</span><span className="text-xl font-bold text-charcoal-dark">${listing.financials.hoa_fees || 0}/mo</span></div>
                    <div><span className="block text-charcoal-light text-sm">Price / SqFt</span><span className="text-xl font-bold text-charcoal-dark">{listing.specs?.sqft ? `$${Math.round(listing.price / listing.specs.sqft)}` : 'N/A'}</span></div>
                  </div>
                </section>
              )}

              {/* Location */}
              <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">Location</h2>
                <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center relative overflow-hidden">
                  {/* <MapPin className="w-12 h-12 text-gray-300 mb-2" /> */}
                  <iframe
                    className="w-full h-[360px] rounded-xl border"
                    loading="lazy"
                    src={`https://www.google.com/maps?q=${listing.latitude},${listing.longitude}&output=embed`}
                  />

                </div>
                {listing.address && <p className="mt-4 text-center text-gray-600">{listing.address.street}, {listing.address.city}, {listing.address.province} {listing.address.zip}</p>}
              </section>

              {/* Realtor's Analysis */}
              {listing.is_recommended && (
                <section className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-100">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-green-100 text-green-700 rounded-lg"><Check className="w-8 h-8" /></div>
                    <div><h3 className="text-xl font-bold text-green-900 mb-2">Notes from Parth Brahmbhatt, REALTOR®</h3><p className="text-green-800 leading-relaxed">This listing was flagged for a closer look. Confirm price, GST basis, fees, condition, and availability, checked and verified before you rely on any summary. Diamond Realty & Associates Ltd.</p></div>
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 sticky top-24">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 mx-auto rounded-full overflow-hidden mb-4 border-2 border-bronze p-1"><img src="/parth_black_suite-removebg-preview.png" alt="Parth Brahmbhatt" className="w-full h-full object-cover bg-gray-100 rounded-full" /></div>
                  <h3 className="text-xl font-bold text-charcoal-dark">Interested in this Home?</h3>
                  <p className="text-charcoal-light text-sm">Work directly with Parth Brahmbhatt, REALTOR®</p>
                  <p className="text-charcoal-light text-xs mt-1">Diamond Realty & Associates Ltd.</p>
                </div>
                <div className="space-y-4">
                  <button onClick={() => setCalendlyOpen(true)} className="w-full btn-primary py-4 text-lg font-semibold flex items-center justify-center gap-2">Schedule Private Viewing</button>
                  <a href={`mailto:hello@realtorparth.ca?subject=Question about ${listing.title} (${listing.mls_number})`} className="w-full py-4 text-lg font-semibold border-2 border-charcoal/20 text-charcoal-dark rounded-xl hover:bg-charcoal/5 transition-colors flex items-center justify-center gap-2">Ask a Question</a>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-100 text-center"><p className="text-xs text-gray-400 mb-2">Parth Brahmbhatt, REALTOR® · Diamond Realty & Associates Ltd.</p><div className="flex justify-center gap-4 text-charcoal-light"><span className="flex items-center gap-1 text-sm"><Check className="w-3 h-3 text-bronze" /> No Pressure</span><span className="flex items-center gap-1 text-sm"><Check className="w-3 h-3 text-bronze" /> Clear information</span></div></div>
              </div>
            </aside>
          </div>
        </div>

        <CalendlyWidget
          isOpen={calendlyOpen}
          onClose={() => setCalendlyOpen(false)}
        />

        {/* Full Gallery Modal */}
        {galleryOpen && (
          <div
            ref={modalRef}
            className="fixed inset-0 z-[999] bg-black/90 overflow-y-auto no-scrollbar"
          >
            {/* Close Button */}
            <button
              onClick={() => setGalleryOpen(false)}
              className="fixed top-6 right-6 z-[1000] text-white text-3xl font-bold hover:scale-110 transition"
            >
              ✕
            </button>

            <div className="max-w-7xl mx-auto px-6 py-24">
              {/* Active Image Viewer */}
              <div className="mb-10 flex flex-col items-center">
                <img
                  src={allImages[galleryImageIndex]}
                  alt={`Gallery image ${galleryImageIndex + 1}`}
                  className="w-full max-h-[75vh] object-contain rounded-xl"
                />

                {/* Prev / Next */}
                <div className="flex justify-between w-full max-w-3xl mt-6">
                  <button
                    onClick={() =>
                      setGalleryImageIndex(prev =>
                        prev === 0 ? allImages.length - 1 : prev - 1
                      )
                    }
                    className="text-white text-lg px-6 py-3 bg-white/10 rounded-full hover:bg-white/20 transition"
                  >
                    ‹ Prev
                  </button>

                  <div className="text-white/70 text-sm self-center">
                    {galleryImageIndex + 1} / {allImages.length}
                  </div>

                  <button
                    onClick={() =>
                      setGalleryImageIndex(prev =>
                        prev === allImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="text-white text-lg px-6 py-3 bg-white/10 rounded-full hover:bg-white/20 transition"
                  >
                    Next ›
                  </button>
                </div>
              </div>

              {/* Image Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {allImages.map((img, idx) => (
                  <div
                    key={idx}
                    className={`cursor-pointer overflow-hidden rounded-lg aspect-square border-2 transition ${idx === activeImageIndex
                      ? 'border-bronze'
                      : 'border-transparent hover:border-white/30'
                      }`}
                    // onClick={() => setActiveImageIndex(idx)}
                    onClick={() => {
                      setGalleryImageIndex(idx);
                      modalRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

    </ErrorBoundary>
  );
}
