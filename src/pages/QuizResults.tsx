import { Link, useLocation, Navigate } from 'react-router-dom';
import {
    ChevronLeft,
    BedDouble,
    Bath,
    MapPin,
    Home,
    Sparkles
} from 'lucide-react';

import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

type Listing = {
    ListingId: string;
    ListingKey: string;
    ListPrice: number;
    UnparsedAddress: string;
    BedroomsTotal?: number;
    BathroomsTotalInteger?: number;
    Media?: {
        MediaURL: string;
    }[];
};

type Answer = {
    questionId: number;
    question: string;
    selectedOption: string;
};

export default function QuizResults() {

    const location = useLocation();

const {
    listings: rawListings = [],
    answers: rawAnswers = [],
    matchedCommunity,
} = location.state || {};

    const listings = Array.isArray(rawListings) ? rawListings : [];
    const answers = Array.isArray(rawAnswers) ? rawAnswers : [];

    // Prevent direct access without quiz
    if (!matchedCommunity) {

        return <Navigate to="/resources/community-quiz" replace />;

    }

    const topAnswers = answers.slice(0, 3);

    return (
        <>
            <SEOHead
                title={`${matchedCommunity?.name} Quiz Results | Realtor Parth`}
                description={`Discover homes and lifestyle matches in ${matchedCommunity?.name}.`}
                url={absoluteUrl('/quiz-results')}
                robots="noindex, follow"
            />

            <div className="min-h-screen bg-cream pt-40 pb-20 px-4">

                <div className="max-w-7xl mx-auto">

                    {/* BACK BUTTON */}
                    <Link
                        to="/resources/community-quiz"
                        className="inline-flex items-center gap-2 text-charcoal-dark font-semibold hover:text-bronze transition-colors mb-8"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Back to Quiz
                    </Link>

                    {/* HERO SECTION */}
                    <div className="bg-charcoal-dark rounded-[32px] overflow-hidden relative shadow-2xl mb-12">

                        <div className="absolute top-0 right-0 w-96 h-96 bg-bronze/20 rounded-full blur-3xl -mr-40 -mt-40" />

                        <div className="relative z-10 p-8 md:p-14 grid lg:grid-cols-2 gap-10 items-center">

                            {/* LEFT */}
                            <div>

                                <div className="inline-flex items-center gap-2 bg-white/10 text-bronze px-4 py-2 rounded-full mb-6">
                                    <Sparkles className="w-4 h-4" />
                                    Your Personalized Match
                                </div>

                                <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
                                    {matchedCommunity?.name}
                                </h1>

                                <p className="text-white/70 text-lg leading-relaxed mb-8">
                                    {matchedCommunity?.desc}
                                </p>

                                <div className="flex flex-wrap gap-4">

                                    <div className="bg-white/10 border border-white/10 rounded-2xl px-5 py-4">
                                        <div className="text-white/50 text-sm mb-1">
                                            Matching Listings
                                        </div>
                                        <div className="text-2xl font-bold text-white">
                                            {listings.length}
                                        </div>
                                    </div>

                                    <div className="bg-white/10 border border-white/10 rounded-2xl px-5 py-4">
                                        <div className="text-white/50 text-sm mb-1">
                                            Quiz Answers
                                        </div>
                                        <div className="text-2xl font-bold text-white">
                                            {answers.length}
                                        </div>
                                    </div>

                                </div>

                            </div>

                            {/* RIGHT */}
                            <div className="bg-white rounded-3xl p-8 shadow-xl">

                                <h2 className="text-2xl font-bold text-charcoal-dark mb-6">
                                    Your Preferences
                                </h2>

                                <div className="space-y-4">

                                    {topAnswers.map((item: Answer) => (

                                        <div
                                            key={item.questionId}
                                            className="border border-gray-100 rounded-2xl p-4"
                                        >

                                            <div className="text-sm text-gray-500 mb-2">
                                                {item.question}
                                            </div>

                                            <div className="font-bold text-charcoal-dark">
                                                {item.selectedOption}
                                            </div>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* LISTINGS */}
                    <div className="mb-12">

                        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">

                            <div>
                                <h2 className="text-4xl font-bold text-charcoal-dark mb-3">
                                    Recommended Homes
                                </h2>

                                <p className="text-gray-600 text-lg">
                                    Based on your lifestyle and property preferences.
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl px-5 py-4 shadow-md">
                                <div className="text-sm text-gray-500 mb-1">
                                    Best Community Match
                                </div>

                                <div className="font-bold text-charcoal-dark">
                                    {matchedCommunity?.name}
                                </div>
                            </div>

                        </div>

                        {/* NO LISTINGS */}
                        {listings.length === 0 && (

                            <div className="bg-white rounded-3xl p-12 text-center shadow-lg">

                                <Home className="w-16 h-16 mx-auto text-gray-300 mb-6" />

                                <h2 className="text-3xl font-bold text-charcoal-dark mb-4">
                                    No Matching Listings Found
                                </h2>

                                <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                                    We couldn't find exact matches for your preferences right now.
                                    Try broadening your budget or property type.
                                </p>

                                <Link
                                    to="/community-quiz"
                                    className="btn-primary px-8 py-4 rounded-full inline-flex items-center justify-center"
                                >
                                    Retake Quiz
                                </Link>

                            </div>

                        )}

                        {/* PROPERTY GRID */}
                        {listings.length > 0 && (

                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">

                                {listings.map((property: Listing, idx: number) => {

                                    const image =
                                        property.Media?.find(
                                            (m) => m.MediaURL
                                        )?.MediaURL ||
                                        '/placeholder.jpg';

                                    return (

                                        <Link
                                            key={idx}
                                            to={`/listings/${property.ListingKey}`}
                                            className="group bg-white rounded-[28px] overflow-hidden shadow-lg hover:-translate-y-2 transition-all duration-300"
                                        >

                                            {/* IMAGE */}
                                            <div className="relative overflow-hidden">

                                                <img
                                                    src={image}
                                                    alt={property.UnparsedAddress}
                                                    className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-500"
                                                />

                                                {/* <div className="absolute top-4 left-4 bg-charcoal-dark/90 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold"> */}
                                                <div className="absolute top-4 left-4 bg-[#BA8912] backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold">
                                                    Recommended
                                                </div>

                                            </div>

                                            {/* CONTENT */}
                                            <div className="p-6">

                                                <div className="text-3xl font-bold text-charcoal-dark mb-3">
                                                    ${property.ListPrice?.toLocaleString()}
                                                </div>

                                                <div className="flex items-start gap-2 text-gray-600 mb-5">
                                                    <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0  text-[#BA8912]" />

                                                    <span className="line-clamp-2">
                                                        {property.UnparsedAddress}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-6 border-t border-gray-100 pt-5">

                                                    <div className="flex items-center gap-2 text-charcoal-dark font-semibold">
                                                        <BedDouble className="w-5 h-5 text-[#BA8912]" />
                                                        {property.BedroomsTotal || 0} Beds
                                                    </div>

                                                    <div className="flex items-center gap-2 text-charcoal-dark font-semibold">
                                                        <Bath className="w-5 h-5 text-[#BA8912]" />
                                                        {property.BathroomsTotalInteger || 0} Baths
                                                    </div>

                                                </div>

                                            </div>

                                        </Link>

                                    );

                                })}

                            </div>

                        )}

                    </div>

                    {/* CTA SECTION */}
                    <div className="bg-white rounded-[32px] shadow-xl p-10 md:p-14 text-center">

                        <h2 className="text-4xl font-bold text-charcoal-dark mb-4">
                            Want Help Finding The Perfect Home?
                        </h2>

                        <p className="text-gray-600 text-lg max-w-3xl mx-auto mb-10">
                            Get personalized guidance, private showings, and expert advice tailored to your goals.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">

                            <Link
                                to="/contact"
                                className="btn-primary px-8 py-4 rounded-full inline-flex items-center justify-center"
                            >
                                Contact Realtor Parth
                            </Link>

                            <Link
                                to="/resources/community-quiz"
                                className="px-8 py-4 rounded-full border-2 border-gray-200 font-bold hover:bg-gray-50 transition-colors"
                            >
                                Retake Quiz
                            </Link>

                        </div>

                    </div>

                </div>

            </div>
        </>
    );
}
