import { useState, useEffect } from 'react';
import { Mail, Users, Send, CheckCircle } from 'lucide-react';

interface Subscriber {
    _id: string;
    email: string;
    createdAt: string;
    status?: "Active" | "Unsubscribed"; // optional for old data
}

export default function AdminSubscriptions() {
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [loadingSubs, setLoadingSubs] = useState(true);
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [showAllModal, setShowAllModal] = useState(false);
    const [attachments, setAttachments] = useState<File[]>([]);
    // ✅ Fetch subscribers from API
    useEffect(() => {
        fetchSubscribers();
    }, []);

    const fetchSubscribers = async () => {
        try {
            const res = await fetch("https://realtorparth.ca/api/subscribe");
            const data = await res.json();
            if (res.ok) {
                setSubscribers(data.data || []);
            }
        } catch (err) {
            console.error("Error fetching subscribers:", err);
        } finally {
            setLoadingSubs(false);
        }
    };

    // ✅ Send newsletter API
    // const handleSend = async (e: React.FormEvent) => {
    //     e.preventDefault();
    //     try {
    //         setSending(true);
    //         const res = await fetch("https://realtorparth.ca/api/subscribe/send-newsletter", {
    //             method: "POST",
    //             headers: {
    //                 "Content-Type": "application/json",
    //             },
    //             body: JSON.stringify({
    //                 subject,
    //                 content,
    //             }),
    //         });
    //         const data = await res.json();
    //         if (res.ok) {
    //             setSent(true);
    //             setSubject('');
    //             setContent('');
    //             setTimeout(() => setSent(false), 3000);
    //         } else {
    //             alert(data.message || "Failed to send newsletter");
    //         }
    //     } catch (err) {
    //         console.error(err);
    //         alert("Server error");
    //     } finally {
    //         setSending(false);
    //     }
    // };

    const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim()) {
        return alert("Please enter a subject.");
    }

    if (!content.trim()) {
        return alert("Please enter the newsletter content.");
    }

    if (activeCount === 0) {
        return alert("There are no active subscribers.");
    }

    try {
        setSending(true);

        const formData = new FormData();

        formData.append("subject", subject.trim());
        formData.append("content", content.trim());

        attachments.forEach((file) => {
            formData.append("attachments", file);
        });

        const res = await fetch(
            "https://realtorparth.ca/api/subscribe/send-newsletter",
            {
                method: "POST",
                body: formData,
            }
        );

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || "Failed to send newsletter.");
        }

        setSent(true);

        // Reset form
        setSubject("");
        setContent("");
        setAttachments([]);

        // Hide success message after 3 seconds
        setTimeout(() => {
            setSent(false);
        }, 3000);

    } catch (err: any) {
        console.error("Newsletter Error:", err);
        alert(err.message || "Something went wrong while sending the newsletter.");
    } finally {
        setSending(false);
    }
};

    const activeCount = subscribers.filter(
        (s) => s.status !== "Unsubscribed"
    ).length;

    const unsubscribedCount = subscribers.filter(
        (s) => s.status === "Unsubscribed"
    ).length;

    const totalCount = subscribers.length;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-wrap gap-4 justify-between items-center">
                <h1 className="text-3xl font-bold text-charcoal-dark">
                    Newsletter Management
                </h1>
                <div className="flex gap-4 flex-wrap">
                    {/* Active */}
                    <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-3">
                        <Users className="w-5 h-5 text-green-600" />
                        <div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">
                                Active
                            </div>
                            <div className="text-xl font-bold text-charcoal-dark">
                                {activeCount}
                            </div>
                        </div>
                    </div>

                    {/* Unsubscribed */}
                    <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-3">
                        <Users className="w-5 h-5 text-gray-500" />
                        <div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">
                                Unsubscribed
                            </div>
                            <div className="text-xl font-bold text-charcoal-dark">
                                {unsubscribedCount}
                            </div>
                        </div>
                    </div>

                    {/* Total */}
                    <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-3">
                        <Users className="w-5 h-5 text-bronze" />
                        <div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">
                                Total Subscribers
                            </div>
                            <div className="text-xl font-bold text-charcoal-dark">
                                {totalCount}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">

                {/* Draft Newsletter */}


                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                        <div className="p-2 bg-bronze/10 rounded-lg">
                            <Mail className="w-6 h-6 text-bronze" />
                        </div>
                        <h2 className="text-xl font-bold text-charcoal-dark">
                            Draft Newsletter
                        </h2>
                    </div>

                    {sent ? (
                        <div className="bg-green-50 text-green-700 p-8 rounded-xl text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">
                                Newsletter Sent Successfully!
                            </h3>
                            <p>
                                Your email was sent to {subscribers.length} subscribers.
                            </p>
                        </div>
                    ) : (
                        <form onSubmit={handleSend} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Subject Line
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Message Content
                                </label>
                                <textarea
                                    required
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 min-h-[200px]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Attach Files
                                </label>

                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) => {
                                        if (!e.target.files) return;

                                        const files = Array.from(e.target.files);

                                        // Keep previous files and add new ones
                                        setAttachments((prev) => [...prev, ...files]);

                                        // Allow selecting the same file again
                                        e.target.value = "";
                                    }}
                                    className="w-full border border-gray-300 rounded-lg p-3"
                                />

                                {attachments.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                        {attachments.map((file, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between bg-gray-100 rounded-lg px-3 py-2"
                                            >
                                                <div>
                                                    <p className="font-medium">{file.name}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setAttachments((prev) =>
                                                            prev.filter((_, i) => i !== index)
                                                        )
                                                    }
                                                    className="text-red-600 hover:text-red-800 font-bold"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="px-6 py-3 bg-charcoal-dark text-white rounded-lg font-bold flex items-center gap-2 disabled:opacity-70"
                                >
                                    {sending ? "Sending..." : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            Send to Subscribers
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {/* Subscriber List */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    {/* HEADER */}
                    <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-100 bg-gray-50/50">
                        <h2 className="text-lg sm:text-xl font-bold text-charcoal-dark">
                            Subscribers
                        </h2>
                    </div>

                    {/* CONTENT */}
                    <div className="flex-1">
                        {loadingSubs ? (
                            <p className="p-5 sm:p-6 text-sm sm:text-base text-gray-500">
                                Loading...
                            </p>
                        ) : subscribers.length === 0 ? (
                            <p className="p-5 sm:p-6 text-sm sm:text-base text-gray-500">
                                No subscribers found.
                            </p>
                        ) : (
                            <>
                                {/* ================= DESKTOP TABLE ================= */}
                                <div className="hidden md:block overflow-x-auto main-scrollbar">
                                    <table className="w-full min-w-[650px] text-left">
                                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                                            <tr>
                                                <th className="px-6 py-4 whitespace-nowrap">
                                                    Email
                                                </th>
                                                <th className="px-6 py-4 whitespace-nowrap">
                                                    Date Joined
                                                </th>
                                                <th className="px-6 py-4 whitespace-nowrap">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {subscribers.slice(0, 6).map((sub) => (
                                                <tr
                                                    key={sub._id}
                                                    className="hover:bg-gray-50/50 transition-colors"
                                                >
                                                    {/* EMAIL */}
                                                    <td className="px-6 py-5">
                                                        <p className="font-medium text-charcoal-dark break-all">
                                                            {sub.email}
                                                        </p>
                                                    </td>

                                                    {/* DATE */}
                                                    <td className="px-6 py-5 text-gray-500 text-sm whitespace-nowrap">
                                                        {new Date(
                                                            sub.createdAt
                                                        ).toLocaleDateString()}
                                                    </td>
                                                    {/* STATUS */}
                                                    <td className="px-6 py-5">
                                                        <span
                                                            className={`inline-flex px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${sub.status === "Unsubscribed"
                                                                ? "bg-gray-200 text-gray-600"
                                                                : "bg-green-100 text-green-700"
                                                                }`}
                                                        >
                                                            {sub.status === "Unsubscribed"
                                                                ? "Unsubscribed"
                                                                : "Active"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* ================= MOBILE CARDS ================= */}
                                <div className="md:hidden divide-y divide-gray-100">
                                    {subscribers.slice(0, 6).map((sub) => (
                                        <div
                                            key={sub._id}
                                            className="p-4 sm:p-5 hover:bg-gray-50/50 transition-colors"
                                        >
                                            <div className="space-y-3">
                                                {/* EMAIL */}
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                                                        Email
                                                    </p>
                                                    <p className="font-medium text-charcoal-dark text-sm break-all">
                                                        {sub.email}
                                                    </p>
                                                </div>

                                                {/* BOTTOM */}
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    {/* DATE */}
                                                    <div>
                                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                                                            Joined
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(
                                                                sub.createdAt
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>

                                                    {/* STATUS */}
                                                    <span
                                                        className={`inline-flex px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${sub.status === "Unsubscribed"
                                                            ? "bg-gray-200 text-gray-600"
                                                            : "bg-green-100 text-green-700"
                                                            }`}
                                                    >
                                                        {sub.status === "Unsubscribed"
                                                            ? "Unsubscribed"
                                                            : "Active"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* ================= FOOTER ================= */}
                                {subscribers.length > 6 && (
                                    <div className="px-4 sm:px-6 py-4 border-t border-gray-100 bg-gray-50/30 text-center">
                                        <button
                                            onClick={() => setShowAllModal(true)}
                                            className="
                                w-full sm:w-auto
                                text-sm font-semibold
                                text-bronze
                                hover:text-bronze-dark
                                transition-colors
                                px-4 py-2
                                rounded-xl
                                hover:bg-bronze/5
                            "
                                        >
                                            View All Subscribers ({subscribers.length})
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
                {showAllModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
                        {/* MODAL */}
                        <div className="bg-white w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col animate-in fade-in zoom-in-95">
                            {/* ================= HEADER ================= */}
                            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70 flex-shrink-0">
                                <div className="min-w-0">
                                    <h3 className="text-base sm:text-xl font-bold text-charcoal-dark truncate">
                                        All Subscribers ({subscribers.length})
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowAllModal(false)}
                                    className="
                        w-9 h-9
                        rounded-xl
                        hover:bg-gray-200
                        transition-colors
                        flex items-center justify-center
                        text-gray-500 hover:text-gray-800
                        flex-shrink-0
                    "
                                >
                                    ✕
                                </button>
                            </div>

                            {/* ================= CONTENT ================= */}
                            <div className="flex-1 overflow-hidden">
                                {/* DESKTOP TABLE */}
                                <div className="hidden md:block h-full overflow-auto main-scrollbar">
                                    <table className="w-full min-w-[700px] text-left">
                                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 sticky top-0 z-10">
                                            <tr>
                                                <th className="px-6 py-4 whitespace-nowrap font-semibold">
                                                    Email
                                                </th>
                                                <th className="px-6 py-4 whitespace-nowrap font-semibold">
                                                    Joined
                                                </th>
                                                <th className="px-6 py-4 whitespace-nowrap font-semibold">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {subscribers.map((sub) => (
                                                <tr
                                                    key={sub._id}
                                                    className="hover:bg-gray-50/50 transition-colors"
                                                >
                                                    {/* EMAIL */}
                                                    <td className="px-6 py-5">
                                                        <p className="font-medium text-charcoal-dark break-all">
                                                            {sub.email}
                                                        </p>
                                                    </td>

                                                    {/* DATE */}
                                                    <td className="px-6 py-5 text-sm text-gray-500 whitespace-nowrap">
                                                        {new Date(
                                                            sub.createdAt
                                                        ).toLocaleDateString()}
                                                    </td>

                                                    {/* STATUS */}
                                                    <td className="px-6 py-5">
                                                        <span
                                                            className={`inline-flex px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${sub.status === "Unsubscribed"
                                                                ? "bg-gray-200 text-gray-600"
                                                                : "bg-green-100 text-green-700"
                                                                }`}
                                                        >
                                                            {sub.status === "Unsubscribed"
                                                                ? "Unsubscribed"
                                                                : "Active"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* MOBILE CARDS */}
                                <div className="md:hidden overflow-y-auto max-h-[65vh] main-scrollbar divide-y divide-gray-100">
                                    {subscribers.map((sub) => (
                                        <div
                                            key={sub._id}
                                            className="p-4 hover:bg-gray-50/50 transition-colors"
                                        >
                                            <div className="space-y-3">
                                                {/* EMAIL */}
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                                                        Email
                                                    </p>
                                                    <p className="text-sm font-medium text-charcoal-dark break-all">
                                                        {sub.email}
                                                    </p>
                                                </div>

                                                {/* BOTTOM */}
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    {/* DATE */}
                                                    <div>
                                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
                                                            Joined
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(
                                                                sub.createdAt
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    {/* STATUS */}
                                                    <span
                                                        className={`inline-flex px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${sub.status === "Unsubscribed"
                                                            ? "bg-gray-200 text-gray-600"
                                                            : "bg-green-100 text-green-700"
                                                            }`}
                                                    >
                                                        {sub.status === "Unsubscribed"
                                                            ? "Unsubscribed"
                                                            : "Active"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {/* ================= FOOTER ================= */}
                            <div className="px-4 sm:px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
                                <div className="flex justify-end">
                                    <button
                                        onClick={() => setShowAllModal(false)}
                                        className="
                            w-full sm:w-auto
                            px-5 py-3
                            bg-charcoal-dark
                            text-white
                            rounded-xl
                            hover:bg-bronze
                            transition-colors
                            text-sm sm:text-base
                            font-medium
                        "
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>


        </div>

    );
}
