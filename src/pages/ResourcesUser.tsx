import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, Download } from "lucide-react";
import SEOHead from "../components/SEOHead";
import { absoluteUrl } from "../constants/site";

interface Resource {
    _id: string;
    title: string;
    fileUrl: string;
}

const API_URL = "https://realtorparth.ca";

export default function ResourcesUser() {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await axios.get(
                `${API_URL}/api/resources`
            );

            setResources(
                res.data.data || res.data
            );
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="pt-48 pb-20 px-4 max-w-7xl mx-auto min-h-[60vh] bg-gray-50/50">
            <SEOHead
                title="Downloadable Buyer Resources | Parth Brahmbhatt"
                description="Downloadable real estate resources from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., for Airdrie and Calgary buyers and sellers."
                url={absoluteUrl('/userresources')}
                robots="noindex, follow"
                breadcrumbs={[
                    { name: 'Home', url: absoluteUrl('/') },
                    { name: 'Resources', url: absoluteUrl('/userresources') },
                ]}
            />
            <div className="max-w-6xl mx-auto px-4">

                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-charcoal-dark">
                        Free Resources
                    </h1>

                    <p className="text-gray-600 mt-3">
                        Download helpful real estate guides and resources.
                    </p>
                </div>

                {loading ? (
                    <div className="text-center py-10">
                        Loading resources...
                    </div>
                ) : resources.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        No resources available.
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {resources.map((resource) => (
                            <div
                                key={resource._id}
                                className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                                        <FileText className="w-6 h-6 text-red-600" />
                                    </div>

                                    <h3 className="font-semibold text-charcoal-dark">
                                        {resource.title}
                                    </h3>
                                </div>

                                <a
                                    href={`${API_URL}/api/resources/download/${resource._id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-bronze text-[#111827] rounded-lg hover:bg-bronze-light transition-all"
                                >
                                    <Download className="w-4 h-4" />
                                    Download PDF
                                </a>
                            </div>
                        ))}

                    </div>
                )}
            </div>
        </section>
    );
}