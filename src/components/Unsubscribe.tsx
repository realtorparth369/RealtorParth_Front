import { useEffect, useState } from "react";

type Status = "loading" | "success" | "error";

export default function Unsubscribe() {
    const [status, setStatus] = useState<Status>("loading");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const email = params.get("email");

        if (!email) {
            setStatus("error");
            return;
        }

        const unsubscribe = async () => {
            try {
                const res = await fetch(
                    `https://realtorparth.ca/api/subscribe/unsubscribe?email=${encodeURIComponent(email)}`
                );

                if (!res.ok) throw new Error("Failed");

                setStatus("success");
            } catch (err) {
                console.error(err);
                setStatus("error");
            }
        };

        unsubscribe();
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">

                {status === "loading" && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-gray-300 border-t-bronze rounded-full animate-spin"></div>
                        <p className="text-gray-600">Processing your request...</p>
                    </div>
                )}

                {status === "success" && (
                    <>
                        <h2 className="text-2xl font-bold mb-2 text-charcoal-dark">
                            You’re Unsubscribed
                        </h2>
                        <p className="text-gray-600 mb-4">
                            You will no longer receive emails from us.
                        </p>

                        <a
                            href="/"
                            className="inline-block px-5 py-2 bg-bronze text-[#111827] rounded-lg font-semibold hover:bg-bronze-light transition"
                        >
                            Go to Home
                        </a>
                    </>
                )}

                {status === "error" && (
                    <>
                        <h2 className="text-2xl font-bold mb-2 text-red-500">
                            Something went wrong
                        </h2>
                        <p className="text-gray-600 mb-4">
                            The unsubscribe link may be invalid or expired.
                        </p>

                        <a
                            href="/"
                            className="inline-block px-5 py-2 bg-charcoal-dark text-white rounded-lg font-semibold hover:bg-charcoal transition"
                        >
                            Back to Home
                        </a>
                    </>
                )}

            </div>
        </div>
    );
}