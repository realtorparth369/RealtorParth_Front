import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import {
    ChevronRight,
    RefreshCw,
    CheckCircle2,
    Loader2
} from 'lucide-react';

import SEOHead from '../components/SEOHead';
import { absoluteUrl } from '../constants/site';

const API_URL = import.meta.env.VITE_API_URL || "https://realtorparth.ca";

type Option = {
    label: string;
    points?: Record<string, number>;
    filters?: Record<string, any>;
};

type Question = {
    id: number;
    question: string;
    options: Option[];
};

type Answer = {
    questionId: number;
    question: string;
    selectedOption: string;
    points?: Record<string, number>;
    filters?: Record<string, any>;
};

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

const questions: Question[] = [
    // =========================================
    // QUESTION 1
    // =========================================

    {
        id: 1,
        question: "What is your top priority for a new home?",
        options: [
            {
                label: "Luxury & Prestige",
                points: {
                    'coopers-crossing': 4,
                    'baysprings': 2,
                }
            },
            {
                label: "Commute Convenience",
                points: {
                    'kings-heights': 4,
                    'windsong': 2,
                }
            },
            {
                label: "Family & Schools",
                points: {
                    'reunion': 4,
                    'windsong': 2,
                    'thorburn': 2,
                }
            },
            {
                label: "Nature & Pathways",
                points: {
                    'baysprings': 4,
                    'coopers-crossing': 2,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 2
    // =========================================

    {
        id: 2,
        question: "What type of property are you looking for?",
        options: [
            {
                label: "Detached House",
                filters: {
                    PropertySubType: "Single Family"
                },
                points: {
                    'coopers-crossing': 4,
                    'reunion': 3,
                    'thorburn': 3,
                }
            },
            {
                label: "Townhouse",
                filters: {
                    StructureType: "Row / Townhouse"
                },
                points: {
                    'windsong': 4,
                    'kings-heights': 3,
                }
            },
            {
                label: "Condo / Apartment",
                filters: {
                    StructureType: "Apartment"
                },
                points: {
                    'baysprings': 4,
                    'windsong': 2,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 3
    // =========================================

    {
        id: 3,
        question: "How many bedrooms do you need?",
        options: [
            {
                label: "2+ Bedrooms",
                filters: {
                    BedroomsTotal: 2
                },
                points: {
                    'windsong': 3,
                    'kings-heights': 2,
                }
            },
            {
                label: "3+ Bedrooms",
                filters: {
                    BedroomsTotal: 3
                },
                points: {
                    'reunion': 4,
                    'thorburn': 3,
                }
            },
            {
                label: "4+ Bedrooms",
                filters: {
                    BedroomsTotal: 4
                },
                points: {
                    'coopers-crossing': 5,
                    'baysprings': 3,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 4
    // =========================================

    {
        id: 4,
        question: "What's your budget range?",
        options: [
            {
                label: "$400k - $600k",
                filters: {
                    MinPrice: 400000,
                    MaxPrice: 600000
                },
                points: {
                    'windsong': 4,
                    'kings-heights': 3,
                }
            },
            {
                label: "$600k - $800k",
                filters: {
                    MinPrice: 600000,
                    MaxPrice: 800000
                },
                points: {
                    'reunion': 4,
                    'thorburn': 3,
                }
            },
            {
                label: "$800k+",
                filters: {
                    MinPrice: 800000
                },
                points: {
                    'coopers-crossing': 5,
                    'baysprings': 4,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 5
    // =========================================

    {
        id: 5,
        question: "Do you need garage parking?",
        options: [
            {
                label: "Attached Garage",
                filters: {
                    GarageType: "Attached Garage"
                },
                points: {
                    'coopers-crossing': 3,
                    'thorburn': 2,
                }
            },
            {
                label: "Any Garage",
                filters: {
                    HasGarage: true
                },
                points: {
                    'reunion': 2,
                    'kings-heights': 2,
                }
            },
            {
                label: "No Garage Needed",
                filters: {
                    HasGarage: false
                },
                points: {
                    'windsong': 2,
                    'baysprings': 2,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 6
    // =========================================

    {
        id: 6,
        question: "Would you like a fireplace?",
        options: [
            {
                label: "Yes, absolutely",
                filters: {
                    FireplaceYN: true
                },
                points: {
                    'coopers-crossing': 3,
                    'thorburn': 2,
                }
            },
            {
                label: "Nice to have",
                filters: {},
                points: {
                    'reunion': 1,
                    'windsong': 1,
                }
            },
            {
                label: "Not important",
                filters: {}
            },
        ],
    },

    // =========================================
    // QUESTION 7
    // =========================================

    {
        id: 7,
        question: "What basement preference do you have?",
        options: [
            {
                label: "Finished Basement",
                filters: {
                    BasementType: "Finished"
                },
                points: {
                    'thorburn': 3,
                    'reunion': 2,
                }
            },
            {
                label: "Unfinished Basement",
                filters: {
                    BasementType: "Unfinished"
                },
                points: {
                    'coopers-crossing': 2,
                    'kings-heights': 2,
                }
            },
            {
                label: "No Preference",
                filters: {}
            },
        ],
    },

    // =========================================
    // QUESTION 8
    // =========================================

    {
        id: 8,
        question: "How large of a home are you looking for?",
        options: [
            {
                label: "Under 1,500 sq ft",
                filters: {
                    MaxLivingArea: 1500
                },
                points: {
                    'windsong': 3,
                    'baysprings': 2,
                }
            },
            {
                label: "1,500 - 2,500 sq ft",
                filters: {
                    MinLivingArea: 1500,
                    MaxLivingArea: 2500
                },
                points: {
                    'reunion': 3,
                    'kings-heights': 2,
                }
            },
            {
                label: "2,500+ sq ft",
                filters: {
                    MinLivingArea: 2500
                },
                points: {
                    'coopers-crossing': 4,
                    'thorburn': 2,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 9
    // =========================================

    {
        id: 9,
        question: "What type of neighborhood do you prefer?",
        options: [
            {
                label: "Brand New Homes",
                filters: {
                    MinYearBuilt: 2020
                },
                points: {
                    'windsong': 4,
                    'baysprings': 3,
                }
            },
            {
                label: "Modern but Established",
                filters: {
                    MinYearBuilt: 2010
                },
                points: {
                    'kings-heights': 3,
                    'reunion': 3,
                }
            },
            {
                label: "Mature Community",
                filters: {
                    MaxYearBuilt: 2005
                },
                points: {
                    'thorburn': 5,
                }
            },
        ],
    },

    // =========================================
    // QUESTION 10
    // =========================================

    {
        id: 10,
        question: "Do you need a pet-friendly community?",
        options: [
            {
                label: "Yes, definitely",
                filters: {
                    PetFriendly: true
                },
                points: {
                    'windsong': 2,
                    'baysprings': 3,
                }
            },
            {
                label: "Would be nice",
                filters: {},
                points: {
                    'reunion': 1,
                    'kings-heights': 1,
                }
            },
            {
                label: "Not important",
                filters: {}
            },
        ],
    },

    // =========================================
    // QUESTION 11
    // =========================================

    {
        id: 11,
        question: "What home layout do you prefer?",
        options: [
            {
                label: "Single Story",
                filters: {
                    Stories: 1
                },
                points: {
                    'thorburn': 3,
                }
            },
            {
                label: "Two Story Home",
                filters: {
                    Stories: 2
                },
                points: {
                    'coopers-crossing': 3,
                    'reunion': 2,
                }
            },
            {
                label: "No Preference",
                filters: {}
            },
        ],
    },

    // =========================================
    // QUESTION 12
    // =========================================

    {
        id: 12,
        question: "How do you commute?",
        options: [
            {
                label: "I drive to Calgary",
                points: {
                    'kings-heights': 5,
                    'baysprings': 3,
                }
            },
            {
                label: "I work in Airdrie",
                points: {
                    'coopers-crossing': 3,
                    'thorburn': 3,
                }
            },
            {
                label: "I work from home",
                points: {
                    'windsong': 4,
                    'reunion': 3,
                }
            },
        ],
    },
];
const communityDetails: Record<
    string,
    {
        name: string;
        desc: string;
    }
> = {
    'coopers-crossing': {

        name: "Luxury Estate Living",

        desc:
            "You prefer upscale homes, spacious layouts, premium finishes, quiet neighborhoods, and an elevated lifestyle experience."

    },
    'kings-heights': {

        name: "Convenient Commuter Living",

        desc:
            "You value accessibility, modern communities, quick highway access, nearby shopping, and efficient day-to-day living."

    },
    'windsong': {

        name: "Modern Affordable Living",

        desc:
            "You enjoy newer homes, functional layouts, modern communities, and affordable homes with excellent amenities."

    },
    'reunion': {

        name: "Family-Focused Community",

        desc:
            "You prioritize schools, parks, family-friendly streets, spacious homes, and welcoming neighborhoods ideal for growing families."

    },
    'thorburn': {

        name: "Established Neighborhood Charm",

        desc:
            "You appreciate mature communities, larger lots, quiet streets, long-term value, and homes with character."

    },
    'baysprings': {

        name: "Nature & Lifestyle Living",

        desc:
            "You love scenic surroundings, walking paths, outdoor spaces, peaceful environments, and lifestyle-oriented communities."

    },
};

export default function CommunityQuiz() {
    const [currentStep, setCurrentStep] = useState(0);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [result, setResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [recommendedListings, setRecommendedListings] = useState<Listing[]>([]);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
    // =========================================
    // HANDLE ANSWER
    // =========================================
    const handleAnswer = async (option: Option) => {
        setSelectedAnswers((prev) => ({
            ...prev,
            [question.id]: option.label
        }));
        const updatedAnswers = [
            ...answers,
            {
                questionId: question.id,
                question: question.question,
                selectedOption: option.label,
                points: option.points || {},
                filters: option.filters || {},
            },
        ];
        setAnswers(updatedAnswers);

        // =====================================
        // SCORE CALCULATION
        // =====================================
        const newScores = { ...scores };
        Object.entries(option.points || {})
            .forEach(([community, score]) => {
                newScores[community] = (newScores[community] || 0) + score;
            });
        setScores(newScores);
        // =====================================
        // NEXT STEP
        // =====================================
        if (currentStep < questions.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            try {
                setLoading(true);
                const payload = {
                    answers: updatedAnswers,
                    scores: newScores,
                };
                console.log("QUIZ PAYLOAD:", payload);
                // =================================
                // API REQUEST
                // =================================
                const res = await axios.post(
                    `${API_URL}/api/community-quiz`,
                    payload
                );
                console.log("QUIZ RESPONSE:", res.data);
                setResult(res.data.result || 'coopers-crossing');
                setRecommendedListings(res.data.listings || []);
            } catch (err) {
                console.error(err);
                calculateResult(newScores);
            } finally {
                setLoading(false);
            }
        }
    };

    // =========================================
    // FALLBACK COMMUNITY RESULT
    // =========================================
    const calculateResult = (
        finalScores: Record<string, number>
    ) => {
        let topCommunity = '';
        let maxScore = -1;
        Object.entries(finalScores)
            .forEach(([community, score]) => {
                if (score > maxScore) {
                    maxScore = score;
                    topCommunity = community;
                }
            });
        setResult(
            topCommunity ||
            'coopers-crossing'
        );
    };

    // =========================================
    // RESET QUIZ
    // =========================================

    const resetQuiz = () => {
        setCurrentStep(0);
        setScores({});
        setAnswers([]);
        setResult(null);
        setRecommendedListings([]);
    };

    // =========================================
    // LOADING SCREEN
    // =========================================

    if (loading) {
        return (
            <>
                <div className="min-h-screen bg-charcoal-dark flex items-center justify-center">
                    <div className="text-center text-white">
                        <Loader2 className="w-16 h-16 animate-spin mx-auto mb-6 text-bronze" />
                        <h2 className="text-3xl font-bold mb-4">
                            Finding Your Perfect Match...
                        </h2>
                        <p className="text-white/70">
                            Analyzing communities and properties
                        </p>
                    </div>
                </div>
            </>
        );
    }

    // =========================================
    // RESULT SCREEN
    // =========================================

    if (result) {
        const matched = communityDetails[result];
        return (
            <>
                <SEOHead
                    title="Community Quiz Result | Airdrie Real Estate"
                    description="Your Airdrie community match from Realtor Parth."
                    url={absoluteUrl('/resources/community-quiz')}
                    robots="noindex, follow"
                />
                <div className="min-h-screen pt-48 pb-20 px-4 bg-cream">
                    <div className="max-w-6xl mx-auto">
                        {/* RESULT CARD */}
                        <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center mb-12">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-3xl font-bold text-charcoal-dark mb-2">
                                We found your match!
                            </h2>
                            <p className="text-gray-500 mb-8">
                                Based on your lifestyle and preferences...
                            </p>
                            <div className="bg-charcoal-dark text-white rounded-2xl p-8 mb-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-bronze/20 rounded-full blur-2xl -mr-16 -mt-16" />
                                <h3 className="text-4xl font-bold text-bronze mb-4 relative z-10">
                                    {matched?.name}
                                </h3>
                                <p className="text-white/80 text-lg relative z-10">
                                    {matched?.desc}
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    to="/quiz-results"
                                    state={{
                                        listings: recommendedListings,
                                        answers,
                                        matchedCommunity: {
                                            slug: result,
                                            ...matched,
                                        },
                                        scores,
                                    }}
                                    className="btn-primary px-8 py-4 rounded-full flex items-center justify-center"
                                >
                                    Explore {matched?.name}
                                    <ChevronRight className="ml-2 w-5 h-5" />
                                </Link>
                                <button
                                    onClick={resetQuiz}
                                    className="px-8 py-4 rounded-full border-2 border-gray-200 font-bold hover:bg-gray-50 flex items-center justify-center"
                                >
                                    <RefreshCw className="mr-2 w-5 h-5" />
                                    Retake Quiz
                                </button>
                            </div>
                        </div>

                        {/* NO LISTINGS */}
                        {recommendedListings.length === 0 && (
                            <div className="bg-white rounded-3xl p-12 text-center shadow-lg">
                                <h2 className="text-3xl font-bold text-charcoal-dark mb-4">
                                    No Matching Listings Found
                                </h2>
                                <p className="text-gray-600 mb-8">
                                    Try adjusting your preferences to see more homes.
                                </p>
                                <button
                                    onClick={resetQuiz}
                                    className="btn-primary px-8 py-4 rounded-full"
                                >
                                    Retake Quiz
                                </button>
                            </div>
                        )}

                        {/* LISTINGS */}
                        {recommendedListings.length > 0 && (
                            <div>
                                <h2 className="text-4xl font-bold text-center text-charcoal-dark mb-12">
                                    Recommended Properties
                                </h2>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {recommendedListings.map(
                                        (property, idx) => {
                                            const image =
                                                property.Media?.find(
                                                    (m) => m.MediaURL
                                                )?.MediaURL ||
                                                "/placeholder.jpg";
                                            return (
                                                <Link
                                                    key={idx}
                                                    to={`/listings/${property.ListingKey}`}
                                                    className="bg-white rounded-3xl overflow-hidden shadow-lg hover:-translate-y-2 transition-all duration-300"
                                                >
                                                    <img
                                                        src={image}
                                                        alt={property.UnparsedAddress}
                                                        className="w-full h-64 object-cover"
                                                    />
                                                    <div className="p-6">
                                                        <h3 className="text-2xl font-bold text-charcoal-dark mb-2">
                                                            $
                                                            {property.ListPrice?.toLocaleString()}
                                                        </h3>
                                                        <p className="text-gray-600 mb-4 line-clamp-2">
                                                            {property.UnparsedAddress}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                                            <span>
                                                                🛏 {property.BedroomsTotal || 0} Beds
                                                            </span>
                                                            <span>
                                                                🛁 {property.BathroomsTotalInteger || 0} Baths
                                                            </span>
                                                        </div>
                                                    </div>
                                                </Link>
                                            );
                                        }
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </>
        );
    }

    const question =  questions[currentStep];
    const progress = ((currentStep + 1) / questions.length) * 100;

    // =========================================
    // QUIZ SCREEN
    // =========================================

    return (
        <>
            <SEOHead
                title="Airdrie Community Match Quiz | Realtor Parth"
                description="Take a short quiz to compare Airdrie communities with Parth Brahmbhatt, REALTOR® serving Airdrie and Calgary."
                url={absoluteUrl('/resources/community-quiz')}
            />
            <div className="min-h-screen pt-48 pb-20 px-4 bg-charcoal-dark flex items-center justify-center relative overflow-hidden">
                {/* BACKGROUND */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-bronze rounded-full blur-3xl animate-pulse" />
                </div>
                <div className="max-w-2xl w-full relative z-10">
                    {/* TOP BAR */}
                    <div className="flex items-center justify-between mb-6">
                        {/* PREVIOUS BUTTON */}
                        {currentStep > 0 && (
                            <button
                                onClick={() => {
                                    setCurrentStep(currentStep - 1);
                                    setAnswers((prev) =>
                                        prev.slice(0, -1)
                                    );
                                }}
                                className="px-5 py-3 rounded-full font-semibold transition-all duration-200 flex items-center gap-2 bg-white/10 text-white hover:bg-white/20"
                            >
                                ← Previous
                            </button>
                        )}
                        {/* QUESTION COUNT */}
                        <div className="text-sm text-white/60 font-medium">
                            Question {currentStep + 1} of {questions.length}
                        </div>
                    </div>

                    {/* PROGRESS */}
                    <div className="mb-8">
                        <div className="flex justify-between text-sm text-white/60 mb-2 font-medium">
                            <span>
                                Progress
                            </span>
                            <span>
                                {Math.round(progress)}% Complete
                            </span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-bronze transition-all duration-500 ease-out"
                                style={{
                                    width: `${progress}%`
                                }}
                            />
                        </div>
                    </div>

                    {/* QUESTION CARD */}
                    <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 min-h-[400px] flex flex-col justify-center animate-fade-in-up">
                        <h2 className="text-2xl md:text-3xl font-bold text-charcoal-dark mb-8 text-center leading-tight">
                            {question.question}
                        </h2>
                        <div className="grid gap-4">
                            {question.options.map((option, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswer(option)}
                                    className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all duration-200 font-semibold flex items-center justify-between

${selectedAnswers[question.id] === option.label
                                            ? 'border-bronze bg-bronze/10 text-bronze-dark'
                                            : 'border-gray-100 text-charcoal-dark hover:border-bronze hover:bg-bronze/5 hover:text-bronze-dark'
                                        }
`}
                                // className="w-full text-left px-6 py-4 rounded-xl border-2 border-gray-100 hover:border-bronze hover:bg-bronze/5 transition-all duration-200 font-semibold text-charcoal-dark hover:text-bronze-dark group flex items-center justify-between"
                                >
                                    {option.label}
                                    {/* <span className="w-5 h-5 rounded-full border-2 border-gray-200 group-hover:border-bronze" /> */}
                                    <span
                                        className={`w-5 h-5 rounded-full border-2 transition-all duration-200

    ${selectedAnswers[question.id] === option.label
                                                ? 'border-bronze bg-bronze'
                                                : 'border-gray-200'
                                            }
    `}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}