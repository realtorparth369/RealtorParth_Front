import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

interface Transaction {
    id: string;
    name: string;
    property: string;
    status: string;
    createdAt: string;
}

export default function ArchivedTransactions() {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem("transactionUser") || "{}");
        } catch {
            return {};
        }
    })();
    useEffect(() => {
        if (!user?.id) {
            toast.error("User not found. Please login again.");
            return;
        }
        const fetchArchived = async () => {
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 10000);
                const res = await fetch(
                    `https://realtorparth.ca/api/transactions/archived/${user.id}`,
                    { signal: controller.signal }
                );
                clearTimeout(timeout);
                let data;
                try {
                    data = await res.json();
                } catch {
                    throw new Error("Invalid server response");
                }

                if (!res.ok) {
                    throw new Error(data?.message || `Error ${res.status}`);
                }

                if (!data.success) {
                    throw new Error("Failed to fetch archived transactions");
                }

                const mapped = data.transactions.map((tx: any) => ({
                    id: tx._id,
                    name: tx.name,
                    property: tx.propertyAddress,
                    status: tx.status,
                    createdAt: new Date(tx.createdAt)
                        .toISOString()
                        .split("T")[0]
                }));
                setTransactions(mapped);
            } catch (err: any) {
                console.error(err);
                if (err.name === "AbortError") {
                    toast.error("Request timed out");
                } else if (err.name === "TypeError") {
                    toast.error("Server Down or Network error");
                } else {
                    toast.error(err.message || "Failed to load data");
                }
            }
        };
        fetchArchived();
    }, [user?.id]);

    // ✅ RESTORE FUNCTION
    const restoreTransaction = async (id: string) => {
        if (!user?.id) {
            toast.error("User not found. Please login again.");
            return;
        }
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            const res = await fetch(
                `https://realtorparth.ca/api/transactions/restore/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        userId: user.id
                    }),
                    signal: controller.signal
                }
            );
            clearTimeout(timeout);
            let data;
            try {
                data = await res.json();
            } catch {
                throw new Error("Invalid server response");
            }

            if (!res.ok) {
                throw new Error(data?.message || `Error ${res.status}`);
            }

            if (!data.success) {
                throw new Error(data.message || "Failed to restore");
            }
            // ✅ remove from UI instantly
            setTransactions(prev => prev.filter(tx => tx.id !== id));
            toast.success("Transaction restored ✅");
        } catch (err: any) {
            console.error(err);
            if (err.name === "AbortError") {
                toast.error("Request timed out");
            } else if (err.name === "TypeError") {
                toast.error("Server Down or Network error");
            } else {
                toast.error(err.message || "Server error");
            }
        }
    };

    return (
        <div className="space-y-6 lg:space-y-8">
            {/* HEADER */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="min-w-0">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        Archived Transactions
                    </h2>

                    <p className="text-sm sm:text-base text-gray-500 mt-1">
                        Previously archived real estate transactions.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    <button
                        onClick={() =>
                            navigate("/admin/transactions")
                        }
                        className="
                        w-full sm:w-auto
                        px-5 py-3
                        bg-bronze
                        text-white
                        rounded-xl
                        text-sm font-semibold
                        hover:opacity-90
                        transition-all
                        shadow-sm
                        whitespace-nowrap
                    "
                    >
                        ← Back to Transactions
                    </button>
                </div>
            </div>

            {/* TABLE CARD */}
            <div
                className="
                bg-white
                border border-gray-200
                rounded-3xl
                shadow-sm
                overflow-hidden
            "
            >
                {/* MOBILE CARDS */}
                <div className="block lg:hidden">
                    {transactions.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <div className="flex flex-col items-center gap-3">
                                <p className="text-lg font-semibold text-gray-700">
                                    No archived transactions
                                </p>

                                <p className="text-sm text-gray-400 max-w-sm">
                                    Archived transactions will appear here.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {transactions.map((tx) => (
                                <div
                                    key={tx.id}
                                    className="p-5 space-y-4"
                                >
                                    {/* TOP */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-gray-800 truncate">
                                                {tx.name}
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-1 break-words">
                                                {tx.property}
                                            </p>
                                        </div>

                                        <span
                                            className="
                                            px-3 py-1
                                            text-xs font-semibold
                                            rounded-full
                                            bg-gray-200
                                            text-gray-700
                                            whitespace-nowrap
                                        "
                                        >
                                            Archived
                                        </span>
                                    </div>

                                    {/* DATE */}
                                    <div className="text-sm text-gray-500">
                                        Created: {tx.createdAt}
                                    </div>

                                    {/* ACTION */}
                                    <button
                                        onClick={() =>
                                            restoreTransaction(
                                                tx.id
                                            )
                                        }
                                        className="
                                        w-full
                                        px-4 py-3
                                        bg-green-600
                                        text-white
                                        rounded-xl
                                        text-sm font-semibold
                                        hover:bg-green-700
                                        transition-all
                                    "
                                    >
                                        Restore Transaction
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* DESKTOP TABLE */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Transaction
                                </th>

                                <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Property
                                </th>

                                <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Status
                                </th>

                                <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Created
                                </th>

                                <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {transactions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-20 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-3">
                                            <p className="text-xl font-semibold text-gray-700">
                                                No archived transactions
                                            </p>

                                            <p className="text-sm text-gray-400">
                                                Archived transactions will appear here.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr
                                        key={tx.id}
                                        className="hover:bg-gray-50/60 transition-colors"
                                    >
                                        <td className="px-6 py-5">
                                            <div className="font-semibold text-gray-800">
                                                {tx.name}
                                            </div>
                                        </td>

                                        <td className="px-6 py-5">
                                            <div className="text-gray-600 max-w-[320px] break-words">
                                                {tx.property}
                                            </div>
                                        </td>

                                        <td className="px-6 py-5">
                                            <span
                                                className="
                                                inline-flex
                                                px-3 py-1.5
                                                text-xs font-semibold
                                                rounded-full
                                                bg-gray-200
                                                text-gray-700
                                            "
                                            >
                                                Archived
                                            </span>
                                        </td>

                                        <td className="px-6 py-5 text-gray-500 whitespace-nowrap">
                                            {tx.createdAt}
                                        </td>

                                        <td className="px-6 py-5">
                                            <button
                                                onClick={() =>
                                                    restoreTransaction(
                                                        tx.id
                                                    )
                                                }
                                                className="
                                                px-5 py-2.5
                                                bg-green-600
                                                text-white
                                                rounded-xl
                                                text-sm font-semibold
                                                hover:bg-green-700
                                                transition-all
                                            "
                                            >
                                                Restore
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}