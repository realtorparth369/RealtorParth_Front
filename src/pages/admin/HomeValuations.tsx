import { useEffect, useState } from "react";
import {
    Mail,
    Phone,
    MapPin,
    Home,
    Loader2,
    Search,
    Trash2,
    X,
    Send,
    FileText,
    Upload,
} from "lucide-react";
import toast from "react-hot-toast";

interface Valuation {
    _id: string;
    address: string;
    propertyType: string;
    bedrooms: string;
    upgrades: string;
    name: string;
    email: string;
    phone: string;
    createdAt: string;
}

export default function HomeValuations() {
    const [data, setData] = useState<Valuation[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<Valuation | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    // ✅ MULTIPLE FILES
    const [files, setFiles] = useState<File[]>([]);
    const [dragActive, setDragActive] = useState(false);
    const url = "https://realtorparth.ca";
    useEffect(() => {
        fetchValuations();
    }, []);

    // =========================
    // FETCH
    // =========================
    const fetchValuations = async () => {
        try {
            const res = await fetch(`${url}/api/homevaluation`);
            const result = await res.json();

            const valuations = Array.isArray(result)
                ? result
                : result.data || result.valuations || [];

            setData(valuations);
        } catch (err) {
            console.error("Fetch error:", err);
            toast.error("Failed to load data ❌");
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // DELETE
    // =========================
    const handleDelete = async (id: string) => {
        if (!window.confirm("Delete this valuation?")) return;
        const promise = fetch(`${url}/api/homevaluation/${id}`, {
            method: "DELETE",
        });
        toast.promise(promise, {
            loading: "Deleting...",
            success: "Deleted successfully ✅",
            error: "Delete failed ❌",
        });
        try {
            await promise;
            setData((prev) => prev.filter((item) => item._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // SEARCH
    // =========================
    const filteredData = data.filter((item) => {
        const q = search.toLowerCase();

        const combined = [
            item.name,
            item.email,
            item.address,
            item.phone,
            item.propertyType,
            item.bedrooms,
            item.upgrades,
            new Date(item.createdAt).toLocaleString(),
            item.createdAt,
        ]
            .join(" ")
            .toLowerCase();

        return combined.includes(q);
    });

    // =========================
    // OPEN MODAL
    // =========================
    const openModal = (item: Valuation) => {
        setSelected(item);
        setSubject(`Your Home Valuation Report - ${item.email}`);
        setMessage(`Hi ${item.name},

Here is your home valuation report.

Regards,
Parth`);
        setFiles([]); // ✅ reset files
        setShowModal(true);
    };

    // =========================
    // SEND MAIL (MULTIPLE FILES)
    // =========================
    const handleSendMail = async () => {
        if (!selected) return;

        const formData = new FormData();
        formData.append("to", selected.email);
        formData.append("subject", subject);
        formData.append("message", message);

        // ✅ MULTIPLE FILES
        files.forEach((file) => {
            formData.append("files", file);
        });

        const promise = fetch(`${url}/api/homevaluation/send-mail`, {
            method: "POST",
            body: formData,
        });

        toast.promise(promise, {
            loading: "Sending email...",
            success: "Email sent successfully ✅",
            error: "Failed to send email ❌",
        });

        try {
            await promise;
            setShowModal(false);
            setFiles([]); // ✅ clear files after send
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // FILE SELECT HANDLER
    // =========================
    const handleFileChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        addFiles(e.target.files);

        e.target.value = "";
    };
    // const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     if (!e.target.files) return;

    //     const newFiles = Array.from(e.target.files);

    //     setFiles((prev) => {
    //         // ✅ Merge old + new
    //         const combined = [...prev, ...newFiles];

    //         // ✅ OPTIONAL: remove duplicates by name + size
    //         const unique = combined.filter(
    //             (file, index, self) =>
    //                 index ===
    //                 self.findIndex(
    //                     (f) => f.name === file.name && f.size === file.size
    //                 )
    //         );

    //         // ✅ OPTIONAL: limit max files (5)
    //         if (unique.length > 5) {
    //             toast.error("Max 5 files allowed");
    //             return prev;
    //         }

    //         return unique;
    //     });

    //     // ✅ IMPORTANT: reset input so same file can be selected again
    //     e.target.value = "";
    // };
    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const clearAllFiles = () => {
        setFiles([]);
    };

    const handleDragOver = (
        e: React.DragEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();

        setDragActive(true);
    };

    const handleDragLeave = (
        e: React.DragEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();

        setDragActive(false);
    };

    const handleDrop = (
        e: React.DragEvent<HTMLDivElement>
    ) => {
        e.preventDefault();
        e.stopPropagation();

        setDragActive(false);

        addFiles(e.dataTransfer.files);
    };

    const addFiles = (selectedFiles: FileList | null) => {
        if (!selectedFiles) return;
        const newFiles = Array.from(selectedFiles);
        setFiles((prev) => {
            const combined = [...prev, ...newFiles];
            const unique = combined.filter(
                (file, index, self) =>
                    index ===
                    self.findIndex(
                        (f) =>
                            f.name === file.name &&
                            f.size === file.size
                    )
            );
            if (unique.length > 5) {
                toast.error("Maximum 5 files allowed.");
                return prev;
            }
            return unique;
        });
    };

    return (
        <>
            <div className="min-h-screen bg-[#FAFAF8] p-5 md:p-7">
                {/* ================= HEADER ================= */}
                <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    <div>
                        <span className="inline-flex items-center rounded-full border border-[#B8860B]/20 bg-[#B8860B]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                            Luxury Dashboard
                        </span>
                        <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                            Home Valuation Requests
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Manage homeowner valuation requests and send professional responses.
                        </p>
                    </div>
                    {/* Search */}
                    <div className="relative w-full lg:w-[380px]">
                        <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search address, client, email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-[#E8E2D6] bg-white py-3 pl-11 pr-4 shadow-sm outline-none transition-all duration-300 focus:border-[#B8860B] focus:ring-4 focus:ring-[#B8860B]/10"
                        />
                    </div>
                </div>
                {/* ================= CONTENT ================= */}
                {loading ? (
                    <div className="flex h-72 items-center justify-center">
                        <Loader2 className="h-9 w-9 animate-spin text-[#B8860B]" />
                    </div>
                ) : filteredData.length === 0 ? (
                    <div className="rounded-2xl border border-[#E8E2D6] bg-white py-20 text-center shadow-sm">
                        <p className="text-gray-500">
                            No valuation requests found.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredData.map((item) => (
                            <div
                                key={item._id}
                                className="group overflow-hidden rounded-2xl border border-[#E8E2D6] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                {/* ================= CARD HEADER ================= */}
                                <div className="border-b border-[#F3EEE6] p-5">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8860B]/10">
                                            <MapPin className="h-5 w-5 text-[#B8860B]" />
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="line-clamp-2 text-[16px] font-semibold leading-6 text-gray-900">
                                                {item.address}
                                            </h2>
                                            <p className="mt-2 text-xs text-gray-400">
                                                {new Date(item.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                {/* ================= CARD BODY ================= */}
                                <div className="p-5">
                                    {/* Property Info */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#B8860B]/10 px-3 py-1 text-xs font-medium text-[#B8860B]">
                                            {item.propertyType}
                                        </span>
                                        <span className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                            <Home className="h-3.5 w-3.5" />
                                            {item.bedrooms || "N/A"} Beds
                                        </span>
                                    </div>
                                    {/* Upgrades */}
                                    {item.upgrades && (
                                        <div className="mt-5 rounded-xl border border-[#EEE7D8] bg-[#FCFBF8] p-4">
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                                                Property Upgrades
                                            </p>
                                            <p className="line-clamp-3 text-sm leading-6 text-gray-600">
                                                {item.upgrades}
                                            </p>
                                        </div>
                                    )}
                                    {/* ================= CONTACT ================= */}
                                    <div className="mt-5 rounded-xl border border-[#F1ECE4] bg-[#FAFAF8] p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B8860B]/10 text-[#B8860B] font-semibold text-base">
                                                {item.name?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="truncate text-[15px] font-semibold text-gray-900">
                                                    {item.name}
                                                </h3>
                                                <p className="text-xs text-gray-500">
                                                    Property Owner
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            <a
                                                href={`mailto:${item.email}`}
                                                className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white"
                                            >
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B8860B]/10">
                                                    <Mail className="h-4 w-4 text-[#B8860B]" />
                                                </div>
                                                <span className="truncate text-sm text-gray-600">
                                                    {item.email}
                                                </span>
                                            </a>
                                            <a
                                                href={`tel:${item.phone}`}
                                                className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white"
                                            >
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B8860B]/10">
                                                    <Phone className="h-4 w-4 text-[#B8860B]" />
                                                </div>
                                                <span className="text-sm text-gray-600">
                                                    {item.phone}
                                                </span>
                                            </a>
                                        </div>
                                    </div>
                                    {/* ================= ACTIONS ================= */}
                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => openModal(item)}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-[#B8860B] bg-[#B8860B] py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-300 hover:bg-[#A37608] hover:border-[#A37608] hover:shadow-md active:scale-[0.98]"
                                        >
                                            <Send className="h-4 w-4" />
                                            Respond
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-2.5 text-sm font-medium text-red-600 shadow-sm transition-all duration-300 hover:bg-red-50 hover:border-red-300 hover:shadow-md active:scale-[0.98]"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>


            {/* ================= PREMIUM EMAIL MODAL ================= */}
            {showModal && selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-5">
                    <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E8E2D6] bg-white shadow-[0_25px_70px_rgba(0,0,0,0.18)]">
                        {/* ================= HEADER ================= */}
                        <div className="border-b border-[#EEE7D8] bg-[#FCFBF8] px-7 py-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <span className="inline-flex items-center rounded-full bg-[#B8860B]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                                        Email Response
                                    </span>
                                    <h2 className="mt-3 text-2xl font-bold text-gray-900">
                                        Send Home Valuation
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Send a professional valuation report with attachments.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E2D6] bg-white text-gray-500 transition hover:border-[#B8860B] hover:text-[#B8860B]"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                        {/* ================= BODY ================= */}
                        <div className="max-h-[70vh] overflow-y-auto p-7 space-y-6">
                            {/* Recipient */}
                            <div className="rounded-2xl border border-[#E8E2D6] bg-[#FAFAF8] p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#B8860B]/10 text-lg font-bold text-[#B8860B]">
                                        {selected.name?.charAt(0)?.toUpperCase()}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {selected.name}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            Property Owner
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-5 grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Recipient
                                        </label>
                                        <input
                                            disabled
                                            value={selected.email}
                                            className="w-full rounded-xl border border-[#E8E2D6] bg-white px-4 py-3 text-sm text-gray-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Property
                                        </label>
                                        <input
                                            disabled
                                            value={selected.address}
                                            className="w-full rounded-xl border border-[#E8E2D6] bg-white px-4 py-3 text-sm text-gray-600"
                                        />
                                    </div>
                                </div>
                            </div>
                            {/* Subject */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Email Subject
                                </label>
                                <input
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Enter email subject..."
                                    className="w-full rounded-xl border border-[#E8E2D6] bg-white px-4 py-3 text-sm shadow-sm outline-none transition-all duration-300 focus:border-[#B8860B] focus:ring-4 focus:ring-[#B8860B]/10"
                                />
                            </div>
                            {/* Message */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Email Message
                                </label>
                                <textarea
                                    rows={8}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Write your email..."
                                    className="w-full resize-none rounded-xl border border-[#E8E2D6] bg-white px-4 py-3 text-sm leading-7 shadow-sm outline-none transition-all duration-300 focus:border-[#B8860B] focus:ring-4 focus:ring-[#B8860B]/10"
                                />
                            </div>
                            {/* Upload */}
                            <div>
                                <label className="mb-3 block text-sm font-medium text-gray-700">
                                    Attachments
                                </label>
                                <div
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    className={`
        rounded-2xl
        border-2
        border-dashed
        p-8
        transition-all
        duration-300

        ${dragActive
                                            ? "border-[#B8860B] bg-[#FFF8E5] shadow-lg scale-[1.01]"
                                            : "border-[#E8E2D6] bg-[#FCFBF8] hover:border-[#B8860B]/40 hover:bg-[#FFFDF8]"
                                        }
    `}
                                >
                                    {/* <div className="rounded-2xl border-2 border-dashed border-[#E8E2D6] bg-[#FCFBF8] p-8 transition-all duration-300 hover:border-[#B8860B]/50 hover:bg-[#FFFDF8]"> */}
                                    <input
                                        id="fileUpload"
                                        type="file"
                                        multiple
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="fileUpload"
                                        className="flex cursor-pointer flex-col items-center"
                                    >
                                        {/* <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B8860B]/10"> */}
                                        <div
                                            className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B8860B]/10 transition-all duration-300 ${dragActive ? "scale-110 bg-[#B8860B]/20" : ""
                                                }`}
                                        >
                                            <Upload className="h-8 w-8 text-[#B8860B]" />
                                        </div>
                                        <h3 className="mt-4 text-base font-semibold text-gray-900">
                                            {dragActive ? "Drop files here" : "Upload Attachments"}
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {dragActive
                                                ? "Release to upload your files."
                                                : "Drag & drop files here or click to browse."}
                                        </p>
                                    </label>
                                    {/* ================= SELECTED FILES ================= */}
                                    {files.length > 0 && (
                                        <div className="mt-6 rounded-2xl border border-[#E8E2D6] bg-white p-5">
                                            <div className="mb-4 flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-900">
                                                        Selected Attachments
                                                    </h4>
                                                    <p className="text-xs text-gray-500">
                                                        {files.length} file{files.length > 1 ? "s" : ""} selected
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={clearAllFiles}
                                                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                                >
                                                    Clear All
                                                </button>
                                            </div>
                                            <div className="space-y-3">
                                                {files.map((file, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-center justify-between rounded-xl border border-[#F0ECE4] bg-[#FCFBF8] p-3 transition-all duration-300 hover:border-[#B8860B]/30 hover:shadow-sm"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8860B]/10">
                                                                <FileText className="h-5 w-5 text-[#B8860B]" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="truncate text-sm font-medium text-gray-800">
                                                                    {file.name}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => removeFile(index)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {/* ================= FOOTER ================= */}
                                <div className="border-t border-[#EEE7D8] bg-[#FCFBF8] px-7 py-5">
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setShowModal(false)}
                                            className="flex h-11 items-center justify-center rounded-xl border border-gray-300 bg-white text-sm font-medium text-gray-700 transition-all duration-300 hover:bg-gray-50 hover:border-gray-400"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSendMail}
                                            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B8860B] text-sm font-medium text-white shadow-sm transition-all duration-300 hover:bg-[#A37608] hover:shadow-lg active:scale-[0.98]"
                                        >
                                            <Send className="h-4 w-4" />
                                            Send Email
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}