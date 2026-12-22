import { useEffect, useState } from "react";
import axios from "axios";
import { Star, Quote } from "lucide-react";
import { Testimonial } from "../types";
import toast from "react-hot-toast";

export default function TestimonialsSection() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const API_URL = "https://realtorparth.ca/api/testimonials";

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const fetchTestimonials = async () => {
        try {
            setLoading(true);

            const res = await axios.get(API_URL);

            const payload = res.data?.data ?? res.data;
            setTestimonials(Array.isArray(payload) ? payload : []);
        } catch (err: any) {
            console.error(err);

            toast.error(
                err?.response?.data?.message ||
                "Failed to load testimonials"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="py-20 bg-charcoal-dark text-white relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-bronze/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-xl mb-6 backdrop-blur-sm border border-white/10">
                        <Star className="w-6 h-6 text-bronze fill-bronze" />
                    </div>

                    <h2 className="text-3xl md:text-5xl font-bold mb-6">
                        Client Success Stories
                    </h2>

                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Real results for real families. Here's what it's like
                        to work with a data-driven realtor.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {loading ? (
                        <div className="col-span-full text-center py-12">
                            <p className="text-gray-400 text-lg">
                                Loading testimonials...
                            </p>
                        </div>
                    ) : testimonials.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <h3 className="text-2xl font-semibold text-white">
                                No Testimonials Yet
                            </h3>

                            <p className="text-gray-400 mt-3">
                                Client testimonials will appear here once they
                                are added.
                            </p>
                        </div>
                    ) : (
                        testimonials.map((testimonial) => (
                            <div
                                key={testimonial._id}
                                className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-2xl relative group hover:border-bronze/30 transition-all duration-300"
                            >
                                <Quote className="absolute top-6 right-6 w-8 h-8 text-bronze/20 group-hover:text-bronze/40 transition-colors" />

                                <div className="flex gap-1 mb-6">
                                    {Array.from({
                                        length: Math.max(
                                            0,
                                            Math.min(5, Number(testimonial.rating) || 0)
                                        ),
                                    }).map(
                                        (_, i) => (
                                            <Star
                                                key={i}
                                                className="w-5 h-5 text-bronze fill-bronze"
                                            />
                                        )
                                    )}
                                </div>

                                <div className="mb-8 min-h-[110px]">
                                    <p
                                        className={`text-gray-300 leading-relaxed transition-all ${expandedId === testimonial._id
                                                ? ""
                                                : "line-clamp-3"
                                            }`}
                                    >
                                        "{testimonial.content}"
                                    </p>

                                    {testimonial.content?.length > 100 && (
                                        <button
                                            onClick={() =>
                                                setExpandedId(
                                                    expandedId === testimonial._id
                                                        ? null
                                                        : testimonial._id!
                                                )
                                            }
                                            className="mt-2 text-bronze text-sm font-medium"
                                        >
                                            {expandedId === testimonial._id
                                                ? "Read Less"
                                                : "Read More"}
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center gap-4">
                                    {testimonial.image_url ? (
                                        <img
                                            src={testimonial.image_url}
                                            alt={testimonial.name}
                                            className="w-12 h-12 rounded-full object-cover border-2 border-bronze/20"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-bronze/20 flex items-center justify-center border-2 border-bronze/20 text-bronze font-bold text-lg">
                                            {testimonial.name?.charAt(0)}
                                        </div>
                                    )}

                                    <div>
                                        <h4 className="font-bold text-white">
                                            {testimonial.name}
                                        </h4>

                                        <p className="text-sm text-bronze">
                                            {testimonial.role}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </section>
    );
}