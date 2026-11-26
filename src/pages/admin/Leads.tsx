import { useState, useEffect } from 'react';
import { Phone, Search, Filter } from 'lucide-react';

interface Lead {
    _id: string;
    email: string;
    phone?: string;
    chat_summary: string;
    classification_tag: string;
    createdAt: string;
}

export default function AdminLeads() {
    const [searchTerm, setSearchTerm] = useState('');
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);

    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [editStatus, setEditStatus] = useState("");

    const [showFilter, setShowFilter] = useState(false);

    const [filters, setFilters] = useState({
        status: "",
        hasPhone: "",
        sort: "newest", // 🔥 added
    });

    // ✅ Fetch leads from your API
    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const res = await fetch("https://realtorparth.ca/api/contact"); // ⚠️ same route as your backend file
            const data = await res.json();

            if (res.ok) {
                setLeads(data.data || []);
            }
        } catch (err) {
            console.error("Error fetching leads:", err);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Search filter
    // const filteredLeads = leads.filter((lead) =>
    //     lead.email.toLowerCase().includes(searchTerm.toLowerCase())
    // );
    const filteredLeads = leads
        .filter((lead) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                lead.email?.toLowerCase().includes(search) ||
                lead.phone?.toLowerCase().includes(search) ||
                lead.chat_summary?.toLowerCase().includes(search) ||
                lead.classification_tag?.toLowerCase().includes(search);

            const matchesStatus =
                !filters.status || lead.classification_tag === filters.status;

            const matchesPhone =
                !filters.hasPhone ||
                (filters.hasPhone === "yes" && lead.phone) ||
                (filters.hasPhone === "no" && !lead.phone);

            return matchesSearch && matchesStatus && matchesPhone;
        })
        .sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();

            return filters.sort === "newest"
                ? dateB - dateA
                : dateA - dateB;
        });

    const getStatusColor = (tag: string) => {
        switch (tag) {
            case 'hot_lead': return 'bg-red-100 text-red-700';
            case 'buyer': return 'bg-blue-100 text-blue-700';
            case 'investor': return 'bg-purple-100 text-purple-700';
            case 'seller': return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };



    const handleUpdate = async () => {
        if (!selectedLead) return;

        try {
            await fetch(`https://realtorparth.ca/api/contact/${selectedLead._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    classification_tag: editStatus,
                }),
            });

            fetchLeads();
            setShowModal(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async () => {
        if (!selectedLead) return;

        if (!confirm("Delete this lead?")) return;

        try {
            await fetch(`https://realtorparth.ca/api/contact/${selectedLead._id}`, {
                method: "DELETE",
            });

            fetchLeads();
            setShowModal(false);
        } catch (err) {
            console.error(err);
        }
    };



    const handleExportCSV = () => {
        if (!filteredLeads.length) {
            alert("No data to export");
            return;
        }

        const headers = [
            "Email",
            "Phone",
            "Message",
            "Status",
            "Created Date"
        ];

        const rows = filteredLeads.map((lead) => [
            lead.email,
            lead.phone || "",
            lead.chat_summary.replace(/\n/g, " "), // clean line breaks
            lead.classification_tag,
            new Date(lead.createdAt).toLocaleString()
        ]);

        const csvContent =
            [headers, ...rows]
                .map((row) =>
                    row.map((item) => `"${item}"`).join(",")
                )
                .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        const date = new Date().toISOString().split("T")[0];
        link.setAttribute("download", `leads-${date}.csv`);
        // link.setAttribute("download", `leads-${Date.now()}.csv`);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-5 sm:space-y-6 px-4 sm:px-6">

            {/* ================= HEADER ================= */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-dark leading-tight">
                        Lead Management
                    </h1>

                    <p className="text-sm sm:text-base text-gray-500 mt-1">
                        Track and manage your potential clients.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">

                    <button
                        onClick={() => setShowFilter(true)}
                        className="btn-secondary px-4 py-3 rounded-xl flex items-center justify-center gap-2 w-full sm:w-auto"
                    >
                        <Filter className="w-4 h-4" />
                        Filter
                    </button>

                    <button
                        onClick={handleExportCSV}
                        className="btn-primary px-4 py-3 rounded-xl w-full sm:w-auto"
                    >
                        Export CSV
                    </button>

                </div>
            </div>

            {/* ================= SEARCH ================= */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">

                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                    <input
                        type="text"
                        placeholder="Search email, phone, message, status..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 text-sm sm:text-base rounded-xl border border-gray-200 focus:outline-none focus:border-bronze focus:ring-2 focus:ring-bronze/20"
                    />
                </div>

            </div>

            {/* ================= TABLE / MOBILE CARDS ================= */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                {loading ? (
                    <p className="p-6 text-gray-500">Loading leads...</p>
                ) : filteredLeads.length === 0 ? (
                    <p className="p-6 text-gray-500">No leads found.</p>
                ) : (
                    <>
                        {/* ================= DESKTOP TABLE ================= */}
                        <div className="hidden xl:block overflow-x-auto">

                            <table className="w-full min-w-[1000px] text-left">

                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-sm">
                                            Contact Info
                                        </th>

                                        <th className="px-6 py-4 font-semibold text-sm">
                                            Summary
                                        </th>

                                        <th className="px-6 py-4 font-semibold text-sm">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 font-semibold text-sm">
                                            Date
                                        </th>

                                        <th className="px-6 py-4 font-semibold text-sm text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">

                                    {filteredLeads.map((lead) => (
                                        <tr
                                            key={lead._id}
                                            className="hover:bg-gray-50 transition-colors"
                                        >

                                            {/* CONTACT */}
                                            <td className="px-6 py-5">
                                                <div className="min-w-0">
                                                    <div className="font-medium text-charcoal-dark break-words">
                                                        {lead.email}
                                                    </div>

                                                    {lead.phone && (
                                                        <div className="text-sm text-gray-500 flex items-center gap-1 mt-1 break-words">
                                                            <Phone className="w-3 h-3 flex-shrink-0" />
                                                            {lead.phone}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* SUMMARY */}
                                            <td className="px-6 py-5 max-w-sm">
                                                <p className="text-sm text-gray-600 line-clamp-2 break-words">
                                                    {lead.chat_summary}
                                                </p>
                                            </td>

                                            {/* STATUS */}
                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(
                                                        lead.classification_tag
                                                    )}`}
                                                >
                                                    {lead.classification_tag.replace("_", " ")}
                                                </span>
                                            </td>

                                            {/* DATE */}
                                            <td className="px-6 py-5 text-sm text-gray-500 whitespace-nowrap">
                                                {new Date(
                                                    lead.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                            {/* ACTIONS */}
                                            <td className="px-6 py-5 text-right">
                                                <button
                                                    onClick={() => {
                                                        setSelectedLead(lead);
                                                        setEditStatus(
                                                            lead.classification_tag
                                                        );
                                                        setShowModal(true);
                                                    }}
                                                    className="text-bronze hover:underline text-sm font-medium"
                                                >
                                                    View Details
                                                </button>
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>
                            </table>

                        </div>

                        {/* ================= MOBILE + TABLET CARDS ================= */}
                        <div className="xl:hidden divide-y divide-gray-100">

                            {filteredLeads.map((lead) => (
                                <div
                                    key={lead._id}
                                    className="p-4 sm:p-5 hover:bg-gray-50/50 transition-colors"
                                >

                                    <div className="space-y-4">

                                        {/* TOP */}
                                        <div className="flex flex-col gap-3">

                                            <div className="min-w-0">
                                                <p className="font-semibold text-charcoal-dark text-sm sm:text-base break-words">
                                                    {lead.email}
                                                </p>

                                                {lead.phone && (
                                                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-1 break-words">
                                                        <Phone className="w-3 h-3 flex-shrink-0" />
                                                        {lead.phone}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3">

                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(
                                                        lead.classification_tag
                                                    )}`}
                                                >
                                                    {lead.classification_tag.replace("_", " ")}
                                                </span>

                                                <span className="text-sm text-gray-500">
                                                    {new Date(
                                                        lead.createdAt
                                                    ).toLocaleDateString()}
                                                </span>

                                            </div>

                                        </div>

                                        {/* SUMMARY */}
                                        <div>
                                            <p className="text-sm text-gray-600 line-clamp-3 break-words">
                                                {lead.chat_summary}
                                            </p>
                                        </div>

                                        {/* ACTION */}
                                        <div className="flex justify-end">

                                            <button
                                                onClick={() => {
                                                    setSelectedLead(lead);
                                                    setEditStatus(
                                                        lead.classification_tag
                                                    );
                                                    setShowModal(true);
                                                }}
                                                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-bronze/10 text-bronze hover:bg-bronze hover:text-white transition-colors text-sm font-medium"
                                            >
                                                View Details
                                            </button>

                                        </div>

                                    </div>

                                </div>
                            ))}

                        </div>
                    </>
                )}
            </div>

            {/* ================= MODAL ================= */}
            {showModal && selectedLead && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">

                    <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 max-h-[95vh] overflow-y-auto">

                        {/* HEADER */}
                        <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b bg-gray-50 sticky top-0">

                            <h2 className="text-lg sm:text-xl font-bold text-charcoal-dark">
                                Lead Details
                            </h2>

                            <button
                                onClick={() => setShowModal(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition flex-shrink-0"
                            >
                                ✕
                            </button>

                        </div>

                        {/* CONTENT */}
                        <div className="p-4 sm:p-6 space-y-5">

                            {/* CONTACT INFO */}
                            <div className="bg-gray-50 p-4 rounded-2xl space-y-3">

                                <p className="text-sm break-words">
                                    <span className="font-semibold text-gray-700">
                                        Email:
                                    </span>{" "}
                                    <span className="text-charcoal-dark break-all">
                                        {selectedLead.email}
                                    </span>
                                </p>

                                <p className="text-sm break-words">
                                    <span className="font-semibold text-gray-700">
                                        Phone:
                                    </span>{" "}
                                    <span className="text-charcoal-dark">
                                        {selectedLead.phone || "N/A"}
                                    </span>
                                </p>

                            </div>

                            {/* MESSAGE */}
                            <div>
                                <label className="text-sm font-semibold text-gray-700">
                                    Message
                                </label>

                                <div className="mt-2 p-4 bg-gray-50 rounded-2xl text-sm text-gray-600 leading-relaxed max-h-52 overflow-y-auto break-words">
                                    {selectedLead.chat_summary}
                                </div>
                            </div>

                            {/* STATUS */}
                            <div>
                                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                                    Status
                                </label>

                                <select
                                    value={editStatus}
                                    onChange={(e) =>
                                        setEditStatus(e.target.value)
                                    }
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm sm:text-base focus:ring-2 focus:ring-bronze focus:border-bronze outline-none transition"
                                >
                                    <option value="buyer">Buyer</option>
                                    <option value="seller">Seller</option>
                                    <option value="investor">Investor</option>
                                    <option value="hot_lead">
                                        🔥 Hot Lead
                                    </option>
                                </select>
                            </div>

                        </div>

                        {/* FOOTER */}
                        <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center px-4 sm:px-6 py-4 border-t bg-gray-50">

                            {/* DELETE */}
                            <button
                                onClick={handleDelete}
                                className="text-red-600 font-semibold hover:underline text-sm text-left"
                            >
                                Delete Lead
                            </button>

                            {/* ACTIONS */}
                            <div className="flex flex-col-reverse sm:flex-row gap-3 w-full sm:w-auto">

                                <button
                                    onClick={() => setShowModal(false)}
                                    className="w-full sm:w-auto px-4 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleUpdate}
                                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-bronze text-white font-semibold hover:bg-bronze-dark transition shadow-md"
                                >
                                    Save Changes
                                </button>

                            </div>

                        </div>

                    </div>
                </div>
            )}

            {/* ================= FILTER SIDEBAR ================= */}
            {showFilter && (
                <div className="fixed inset-0 z-50 flex">

                    {/* OVERLAY */}
                    <div
                        className="flex-1 bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowFilter(false)}
                    />

                    {/* SIDEBAR */}
                    <div className="w-full sm:max-w-sm bg-white shadow-2xl p-5 sm:p-6 animate-in slide-in-from-right overflow-y-auto">

                        {/* HEADER */}
                        <div className="flex justify-between items-center mb-6">

                            <h2 className="text-xl font-bold">
                                Filters
                            </h2>

                            <button
                                onClick={() => setShowFilter(false)}
                                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center"
                            >
                                ✕
                            </button>

                        </div>

                        {/* STATUS FILTER */}
                        <div className="mb-5">
                            <label className="block text-sm font-semibold mb-2">
                                Status
                            </label>

                            <select
                                value={filters.status}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        status: e.target.value,
                                    })
                                }
                                className="w-full border border-gray-300 rounded-xl px-4 py-3"
                            >
                                <option value="">All</option>
                                <option value="buyer">Buyer</option>
                                <option value="seller">Seller</option>
                                <option value="investor">Investor</option>
                                <option value="hot_lead">Hot Lead</option>
                            </select>
                        </div>

                        {/* PHONE FILTER */}
                        <div className="mb-5">
                            <label className="block text-sm font-semibold mb-2">
                                Phone Availability
                            </label>

                            <select
                                value={filters.hasPhone}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        hasPhone: e.target.value,
                                    })
                                }
                                className="w-full border border-gray-300 rounded-xl px-4 py-3"
                            >
                                <option value="">All</option>
                                <option value="yes">Has Phone</option>
                                <option value="no">No Phone</option>
                            </select>
                        </div>

                        {/* SORT */}
                        <div className="mb-5">
                            <label className="block text-sm font-semibold mb-2">
                                Sort By Date
                            </label>

                            <select
                                value={filters.sort}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        sort: e.target.value,
                                    })
                                }
                                className="w-full border border-gray-300 rounded-xl px-4 py-3"
                            >
                                <option value="newest">
                                    Newest First
                                </option>

                                <option value="oldest">
                                    Oldest First
                                </option>
                            </select>
                        </div>

                        {/* ACTIONS */}
                        <div className="flex justify-between items-center mt-8">

                            <button
                                onClick={() =>
                                    setFilters({
                                        status: "",
                                        hasPhone: "",
                                        sort: "newest",
                                    })
                                }
                                className="text-gray-500 text-sm hover:text-gray-700"
                            >
                                Reset
                            </button>

                            <button
                                onClick={() => setShowFilter(false)}
                                className="px-5 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition"
                            >
                                Apply
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

