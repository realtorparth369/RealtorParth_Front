import { useState, useEffect } from 'react';
// import { MOCK_TESTIMONIALS } from '../../data/mockTestimonials';
import { Search, Plus, Edit2, Trash2, Star } from 'lucide-react';
import { Testimonial } from '../../types';
import axios from "axios";
import toast from "react-hot-toast";


export default function AdminTestimonials() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    const [currentTestimonial, setCurrentTestimonial] = useState<Partial<Testimonial>>({});
    const API_URL = "https://realtorparth.ca/api/testimonials";

    const filteredTestimonials = testimonials.filter(
        t =>
            t.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.role?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const fetchTestimonials = async () => {
        try {
            setLoading(true);
            const res = await axios.get(API_URL);
            setTestimonials(res.data.data || res.data);
        } catch (err: any) {
            // console.log(err);
            toast.error(
                err?.response?.data?.message ||
                "Failed to load testimonials"
            );
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async (id: string) => {
        if (
            !confirm(
                "Are you sure you want to delete this testimonials?"
            )
        ) return;

        try {
            await axios.delete(
                `${API_URL}/${id}`
            );
            toast.success("Testimonial deleted successfully")
            await fetchTestimonials();
        } catch (err: any) {
            // console.error(err);
            toast.error(
                err?.response?.data?.message ||
                "Failed to delete testimonial"
            )
        }
    }

    const handleEdit = (testimonial: Testimonial) => {
        setCurrentTestimonial(testimonial);
        setIsEditing(true);
    };

    const handleAddNew = () => {
        setCurrentTestimonial({
            rating: 5,
            date: new Date().toISOString().split('T')[0],
            name: '',
            role: '',
            content: ''
        });
        setIsEditing(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (currentTestimonial._id) {
                // Update existing
                await axios.put(
                    `${API_URL}/${currentTestimonial._id}`,
                    currentTestimonial
                );
                toast.success(
                    "Testimonial updated successfully"
                );
            } else {
                // Create new
                await axios.post(
                    API_URL,
                    currentTestimonial
                );
                toast.success(
                    "Testimonial created successfully"
                );
            }
            await fetchTestimonials();
            setIsEditing(false);
            setCurrentTestimonial({});
        } catch (err: any) {
            // console.error(err);
            toast.error(
                err?.response?.data?.message ||
                "Failed to save testimonial"
            );
        }
    };

    if (isEditing) {
        return (
            <div className="max-w-3xl mx-auto">
                <h1 className="text-3xl font-bold text-charcoal-dark mb-8">{currentTestimonial._id ? 'Edit Testimonial' : 'New Testimonial'}</h1>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Client Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                    value={currentTestimonial.name}
                                    onChange={e => setCurrentTestimonial({ ...currentTestimonial, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Role (e.g. Buyer)</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                    value={currentTestimonial.role}
                                    onChange={e => setCurrentTestimonial({ ...currentTestimonial, role: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Rating (1-5)</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="5"
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                    value={currentTestimonial.rating}
                                    onChange={e => setCurrentTestimonial({ ...currentTestimonial, rating: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                    value={currentTestimonial.date}
                                    onChange={e => setCurrentTestimonial({ ...currentTestimonial, date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Review Content</label>
                            <textarea
                                required
                                rows={4}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                value={currentTestimonial.content}
                                onChange={e => setCurrentTestimonial({ ...currentTestimonial, content: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Image URL (Optional)</label>
                            <input
                                type="url"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                                value={currentTestimonial.image_url || ''}
                                onChange={e => setCurrentTestimonial({ ...currentTestimonial, image_url: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2 bg-charcoal-dark text-white rounded-lg hover:bg-bronze transition-colors flex items-center gap-2"
                            >
                                Save Review
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-charcoal-dark">Testimonials</h1>
                    <p className="text-gray-500 mt-1">Manage client reviews and success stories</p>
                </div>
                <button
                    onClick={handleAddNew}
                    className="flex items-center gap-2 px-4 py-2 bg-bronze text-white rounded-lg hover:bg-bronze-dark transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5" />
                    Add Testimonial
                </button>
            </div>

            <div className="flex gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search reviews..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-50 border-transparent focus:bg-white focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className='col-span-full text-center py-10 text-gray-500'>
                        Loading testimonials...
                    </div>
                ) : filteredTestimonials.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                        <h3 className="text-xl font-semibold text-gray-600">
                            No testimonials found
                        </h3>
                        <p className="text-gray-400 mt-2">
                            Add your first testimonial to get started.
                        </p>
                    </div>
                ) : (
                    filteredTestimonials.map((testimonial) => (
                        <div key={testimonial._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col group">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    {testimonial.image_url ? (
                                        <img src={testimonial.image_url} alt={testimonial.name} className="w-10 h-10 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-bronze/10 flex items-center justify-center text-bronze font-bold">
                                            {testimonial.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="font-bold text-charcoal-dark">{testimonial.name}</h3>
                                        <p className="text-xs text-gray-500">{testimonial.role}</p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} className="w-3 h-3 text-bronze fill-bronze" />
                                    ))}
                                </div>
                            </div>

                            <p className="text-gray-600 text-sm mb-6 flex-grow line-clamp-3">"{testimonial.content}"</p>

                            <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-sm">
                                <span className="text-gray-400">{testimonial.date}</span>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(testimonial)} className="p-2 text-gray-400 hover:text-bronze hover:bg-bronze/10 rounded-lg transition-colors">
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(testimonial._id!)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}


            </div>
        </div>
    );
}
