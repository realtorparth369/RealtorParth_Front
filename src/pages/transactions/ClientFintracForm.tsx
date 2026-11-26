import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

type FormData = {
    politicallyExposed: string;
    familyPoliticallyExposed: string;
    thirdPartyConducted: string;
};

type SubmitResponse = {
    success?: boolean;
    message?: string;

    aml?: {
        required?: boolean;
        status?: string;
        generated?: boolean;
        triggeredBy?: string[];
        searchedName?: string;
        searchedDob?: string;
        searchedGender?: string;
        identitySource?: string;
        totalHits?: number;
        screeningTimestamp?: string | null;
        generatedAt?: string | null;
        hasReport?: boolean;
        matched?: boolean;
    };

    data?: any;
};

export default function ClientFintracForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] =
        useState(false);

    const [loadingData, setLoadingData] =
        useState(true);

    const [submitted, setSubmitted] =
        useState(false);

    const [amlRequired, setAmlRequired] =
        useState(false);

    const [amlStatus, setAmlStatus] =
        useState("");

    const [amlTotalHits, setAmlTotalHits] =
        useState(0);

    const [amlError, setAmlError] =
        useState("");

    const [formData, setFormData] =
        useState<FormData>({
            politicallyExposed: "",
            familyPoliticallyExposed: "",
            thirdPartyConducted: "",
        });


    // ============================================================
    // LOAD EXISTING FINTRAC DATA
    // ============================================================

    useEffect(() => {
        if (!id) {
            setLoadingData(false);
            return;
        }

        const loadData = async () => {
            try {
                const res = await fetch(
                    `/api/fintracpdf/client/${id}`
                );

                if (!res.ok) {
                    setLoadingData(false);
                    return;
                }

                const json =
                    await res.json();

                if (
                    json.success &&
                    json.data
                ) {
                    setFormData({
                        politicallyExposed:
                            json.data
                                .clientPoliticallyExposed ||
                            "",

                        familyPoliticallyExposed:
                            json.data
                                .clientFamilyGovernment ||
                            "",

                        thirdPartyConducted:
                            json.data
                                .clientThirdParty ||
                            "",
                    });

                    // ------------------------------------------------
                    // Restore existing AML status
                    // ------------------------------------------------

                    const report =
                        json.data
                            .dilisenseReport;

                    if (report) {
                        setAmlRequired(
                            Array.isArray(
                                report.triggeredBy
                            ) &&
                            report.triggeredBy.length >
                                0
                        );

                        setAmlStatus(
                            report.status || ""
                        );

                        setAmlTotalHits(
                            Number(
                                report.totalHits ||
                                    0
                            )
                        );

                        setAmlError(
                            report.error || ""
                        );
                    }
                }
            } catch (err) {
                console.error(
                    "Failed to load FINTRAC:",
                    err
                );
            } finally {
                setLoadingData(false);
            }
        };

        loadData();
    }, [id]);


    // ============================================================
    // HANDLE RADIO CHANGE
    // ============================================================

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const {
            name,
            value,
        } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        /*
         * Clear previous AML error when the user
         * changes an answer.
         */
        setAmlError("");
    };


    // ============================================================
    // CALCULATE AML REQUIREMENT LOCALLY
    //
    // ANY YES = AML REQUIRED
    // ============================================================

    const calculateAmlRequired = () => {
        return (
            formData.politicallyExposed ===
                "yes" ||
            formData.familyPoliticallyExposed ===
                "yes" ||
            formData.thirdPartyConducted ===
                "yes"
        );
    };


    // ============================================================
    // HANDLE SUBMIT
    // ============================================================

    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!id) {
            toast.error(
                "Party not found"
            );
            return;
        }

        // --------------------------------------------------------
        // Validate all questions
        // --------------------------------------------------------

        if (
            !formData.politicallyExposed ||
            !formData
                .familyPoliticallyExposed ||
            !formData
                .thirdPartyConducted
        ) {
            toast.error(
                "Please answer all questions."
            );
            return;
        }

        // --------------------------------------------------------
        // Calculate expected AML requirement
        // --------------------------------------------------------

        const expectedAmlRequired =
            calculateAmlRequired();

        setLoading(true);
        setAmlError("");

        try {
            const controller =
                new AbortController();

            const timeout =
                setTimeout(() => {
                    controller.abort();
                }, 60000);

            const res = await fetch(
                "/api/fintracpdf/client",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        partyId: id,

                        politicallyExposed:
                            formData
                                .politicallyExposed,

                        familyPoliticallyExposed:
                            formData
                                .familyPoliticallyExposed,

                        thirdPartyConducted:
                            formData
                                .thirdPartyConducted,
                    }),

                    signal: controller.signal,
                }
            );

            clearTimeout(timeout);

            /*
             * Always try to read the JSON response.
             */
            let json: SubmitResponse = {};

            try {
                json =
                    await res.json();
            } catch {
                json = {};
            }


            // ====================================================
            // BACKEND ERROR
            // ====================================================

            if (!res.ok) {
                const backendMessage =
                    json.message ||
                    "Failed to save FINTRAC.";

                /*
                 * If AML was required, preserve the
                 * AML error for the UI.
                 */
                if (
                    expectedAmlRequired
                ) {
                    setAmlRequired(true);

                    setAmlStatus(
                        json.aml?.status ||
                            "failed"
                    );

                    setAmlError(
                        backendMessage
                    );
                }

                throw new Error(
                    backendMessage
                );
            }


            // ====================================================
            // UPDATE AML STATE FROM BACKEND
            // ====================================================

            const backendAml =
                json.aml;

            if (backendAml) {
                setAmlRequired(
                    backendAml.required ===
                        true
                );

                setAmlStatus(
                    backendAml.status ||
                        ""
                );

                setAmlTotalHits(
                    Number(
                        backendAml.totalHits ||
                            0
                    )
                );

                /*
                 * Backend may return a generated
                 * report or a failure.
                 */
                setAmlError("");
            } else {
                /*
                 * Fallback to local calculation.
                 */
                setAmlRequired(
                    expectedAmlRequired
                );

                setAmlStatus(
                    expectedAmlRequired
                        ? "pending"
                        : "not_required"
                );
            }


            // ====================================================
            // SUCCESS
            // ====================================================

            if (
                backendAml?.required &&
                backendAml.status ===
                    "failed"
            ) {
                setAmlError(
                    "FINTRAC was saved, but AML screening could not be completed."
                );

                toast.error(
                    "FINTRAC saved, but AML screening failed."
                );
            } else if (
                backendAml?.required
            ) {
                /*
                 * AML was required and the backend
                 * successfully processed it.
                 */
                if (
                    backendAml.totalHits &&
                    backendAml.totalHits > 0
                ) {
                    toast.success(
                        "FINTRAC submitted. AML screening found records requiring review."
                    );
                } else {
                    toast.success(
                        "FINTRAC submitted and AML screening completed."
                    );
                }
            } else {
                toast.success(
                    "FINTRAC submitted successfully."
                );
            }


            setSubmitted(true);

        } catch (err: any) {
            if (
                err?.name ===
                "AbortError"
            ) {
                toast.error(
                    "Request timed out. AML screening may still be processing."
                );

                /*
                 * If any FINTRAC answer was yes,
                 * show AML as required/pending.
                 */
                if (
                    expectedAmlRequired
                ) {
                    setAmlRequired(true);
                    setAmlStatus(
                        "pending"
                    );
                }

            } else if (
                err?.name ===
                "TypeError"
            ) {
                toast.error(
                    "Network error. Please try again."
                );

            } else {
                toast.error(
                    err?.message ||
                        "Something went wrong."
                );
            }

        } finally {
            setLoading(false);
        }
    };


    // ============================================================
    // QUESTION COMPONENT
    // ============================================================

    const Question = ({
        title,
        name,
        value,
    }: {
        title: string;
        name: keyof FormData;
        value: string;
    }) => (
        <div className="space-y-3 rounded-lg border border-gray-200 p-5">
            <h3 className="font-medium text-gray-800">
                {title}
            </h3>

            <div className="flex gap-8">

                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="radio"
                        name={name}
                        value="yes"
                        checked={
                            value ===
                            "yes"
                        }
                        onChange={
                            handleChange
                        }
                        className="accent-[#B8860B]"
                    />

                    <span>
                        Yes
                    </span>
                </label>


                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="radio"
                        name={name}
                        value="no"
                        checked={
                            value ===
                            "no"
                        }
                        onChange={
                            handleChange
                        }
                        className="accent-[#B8860B]"
                    />

                    <span>
                        No
                    </span>
                </label>

            </div>
        </div>
    );


    // ============================================================
    // LOADING
    // ============================================================

    if (loadingData) {
        return (
            <div className="max-w-3xl mx-auto bg-white rounded-xl shadow border p-8">
                <div className="flex items-center justify-center py-10">
                    <div className="w-6 h-6 border-2 border-gray-300 border-t-[#B8860B] rounded-full animate-spin" />

                    <span className="ml-3 text-gray-600">
                        Loading...
                    </span>
                </div>
            </div>
        );
    }


    // ============================================================
    // SUBMITTED SCREEN
    // ============================================================

    if (submitted) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4">

                <div className="max-w-xl w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-10 text-center">

                    {/* SUCCESS ICON */}

                    <div
                        className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
                            amlError
                                ? "bg-yellow-100"
                                : "bg-green-100"
                        }`}
                    >
                        {amlError ? (
                            <svg
                                className="w-10 h-10 text-yellow-600"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v4m0 4h.01M10.29 3.86l-7.82 14a2 2 0 001.74 3h15.58a2 2 0 001.74-3l-7.82-14a2 2 0 00-3.42 0z"
                                />
                            </svg>
                        ) : (
                            <svg
                                className="w-10 h-10 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        )}
                    </div>


                    {/* TITLE */}

                    <h1 className="mt-6 text-3xl font-bold text-gray-800">
                        Thank You!
                    </h1>


                    <p className="mt-4 text-gray-600 leading-7">
                        Your FINTRAC declaration has been submitted successfully.
                    </p>


                    <p className="mt-2 text-gray-600 leading-7">
                        Your real estate advisor has been notified and will review your information.
                    </p>


                    {/* ==================================================
                        AML STATUS
                    ================================================== */}

                    {amlRequired && (
                        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5 text-left">

                            <div className="flex items-center justify-between gap-4">

                                <div>
                                    <p className="text-sm text-gray-500">
                                        Compliance screening
                                    </p>

                                    <p className="mt-1 font-semibold text-gray-800">
                                        AML Screening
                                    </p>
                                </div>


                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        amlStatus ===
                                            "generated" ||
                                        amlStatus ===
                                            "screened"
                                            ? "bg-green-100 text-green-700"
                                            : amlStatus ===
                                              "failed"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-yellow-100 text-yellow-700"
                                    }`}
                                >
                                    {amlStatus ===
                                    "generated"
                                        ? "Completed"
                                        : amlStatus ===
                                          "screened"
                                        ? "Screened"
                                        : amlStatus ===
                                          "failed"
                                        ? "Failed"
                                        : "Processing"}
                                </span>

                            </div>


                            {/* HIT COUNT */}

                            {(
                                amlStatus ===
                                    "generated" ||
                                amlStatus ===
                                    "screened"
                            ) && (
                                <div className="mt-4 pt-4 border-t border-gray-200">

                                    <p className="text-sm text-gray-600">
                                        Screening records returned
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-gray-800">
                                        {
                                            amlTotalHits
                                        }
                                    </p>

                                </div>
                            )}


                            {/* ERROR */}

                            {amlError && (
                                <div className="mt-4 rounded-xl bg-red-50 border border-red-100 p-4">

                                    <p className="text-sm font-medium text-red-700">
                                        AML screening could not be completed.
                                    </p>

                                    <p className="mt-1 text-sm text-red-600">
                                        {amlError}
                                    </p>

                                </div>
                            )}

                        </div>
                    )}


                    {/* ==================================================
                        NO AML REQUIRED
                    ================================================== */}

                    {!amlRequired && (
                        <div className="mt-6 rounded-2xl bg-green-50 border border-green-100 p-5">

                            <p className="text-green-700 font-medium">
                                No additional AML screening was required based on your answers.
                            </p>

                        </div>
                    )}


                    {/* ==================================================
                        WAITING MESSAGE
                    ================================================== */}

                    <div className="mt-8 rounded-2xl bg-blue-50 border border-blue-100 p-5">

                        <p className="text-blue-700 font-medium">
                            Please wait for your advisor's response before proceeding.
                        </p>

                    </div>

                </div>

            </div>
        );
    }


    // ============================================================
    // FORM
    // ============================================================

    return (
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow border p-8">

            <h1 className="text-2xl font-semibold mb-2">
                Questionnaire
            </h1>

            <p className="text-gray-500 mb-8">
                Please answer the following questions before submitting.
            </p>


            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                <Question
                    title="1. Are you a politically exposed individual?"
                    name="politicallyExposed"
                    value={
                        formData
                            .politicallyExposed
                    }
                />


                <Question
                    title="2. Does any member of your family hold a political or government position?"
                    name="familyPoliticallyExposed"
                    value={
                        formData
                            .familyPoliticallyExposed
                    }
                />


                <Question
                    title="3. Are you conducting this transaction on behalf of a third party?"
                    name="thirdPartyConducted"
                    value={
                        formData
                            .thirdPartyConducted
                    }
                />


                {/* ==================================================
                    LIVE AML NOTICE
                ================================================== */}

                {calculateAmlRequired() && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">

                        <div className="flex gap-3">

                            <div className="mt-0.5">
                                <svg
                                    className="w-5 h-5 text-yellow-600"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 9v4m0 4h.01M10.29 3.86l-7.82 14a2 2 0 001.74 3h15.58a2 2 0 001.74-3l-7.82-14a2 2 0 00-3.42 0z"
                                    />
                                </svg>
                            </div>

                            <div>
                                <p className="font-semibold text-yellow-800">
                                    Additional AML screening required
                                </p>

                                <p className="mt-1 text-sm text-yellow-700">
                                    Based on one or more of your answers, an additional compliance screening may be performed.
                                </p>
                            </div>

                        </div>

                    </div>
                )}


                {/* ==================================================
                    BUTTONS
                ================================================== */}

                <div className="pt-4 border-t flex justify-between">

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                `/party/onboarding/${id}`
                            )
                        }
                        disabled={loading}
                        className="btn-secondary"
                    >
                        ← Back
                    </button>


                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary"
                    >
                        {loading
                            ? "Submitting..."
                            : "Submit"}
                    </button>

                </div>

            </form>

        </div>
    );
}






































// import { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function ClientFintracForm() {
//     const { id } = useParams();
//     const navigate = useNavigate();

//     const [loading, setLoading] = useState(false);
//     const [loadingData, setLoadingData] = useState(true);

//     const [submitted, setSubmitted] = useState(false);

//     const [formData, setFormData] = useState({
//         politicallyExposed: "",
//         familyPoliticallyExposed: "",
//         thirdPartyConducted: ""
//     });


//     useEffect(() => {
//         if (!id) return;

//         const loadData = async () => {
//             try {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/fintracpdf/client/${id}`
//                 );

//                 if (!res.ok) {
//                     setLoadingData(false);
//                     return;
//                 }

//                 const json = await res.json();

//                 if (json.success && json.data) {
//                     setFormData({
//                         politicallyExposed:
//                             json.data.clientPoliticallyExposed || "",

//                         familyPoliticallyExposed:
//                             json.data.clientFamilyGovernment || "",

//                         thirdPartyConducted:
//                             json.data.clientThirdParty || ""
//                     });
//                 }
//             } catch (err) {
//                 console.error(err);
//             } finally {
//                 setLoadingData(false);
//             }
//         };

//         loadData();
//     }, [id]);

//     const handleChange = (
//         e: React.ChangeEvent<HTMLInputElement>
//     ) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value
//         }));
//     };

//     const handleSubmit = async (
//         e: React.FormEvent
//     ) => {
//         e.preventDefault();

//         if (!id) {
//             toast.error("Party not found");
//             return;
//         }

//         if (
//             !formData.politicallyExposed ||
//             !formData.familyPoliticallyExposed ||
//             !formData.thirdPartyConducted
//         ) {
//             toast.error("Please answer all questions.");
//             return;
//         }

//         setLoading(true);

//         try {
//             const controller = new AbortController();

//             const timeout = setTimeout(
//                 () => controller.abort(),
//                 20000
//             );

//             const res = await fetch(
//                 "https://realtorparth.ca/api/fintracpdf/client",
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json"
//                     },
//                     body: JSON.stringify({
//                         partyId: id,
//                         politicallyExposed:
//                             formData.politicallyExposed,
//                         familyPoliticallyExposed:
//                             formData.familyPoliticallyExposed,
//                         thirdPartyConducted:
//                             formData.thirdPartyConducted
//                     }),
//                     signal: controller.signal
//                 }
//             );

//             clearTimeout(timeout);

//             if (!res.ok) {
//                 throw new Error("Failed to save");
//             }
//             toast.success("FINTRAC submitted successfully.");
//             setSubmitted(true);
//             // toast.success("FINTRAC submitted successfully.");
//             // navigate(`/party/type/${id}`);

//         } catch (err: any) {
//             if (err.name === "AbortError") {
//                 toast.error("Request timed out");
//             } else if (err.name === "TypeError") {
//                 toast.error("Network error");
//             } else {
//                 toast.error(err.message || "Something went wrong");
//             }
//         } finally {
//             setLoading(false);
//         }
//     };

//     const Question = ({
//         title,
//         name,
//         value
//     }: {
//         title: string;
//         name: string;
//         value: string;
//     }) => (
//         <div className="space-y-3 rounded-lg border p-5">
//             <h3 className="font-medium text-gray-800">
//                 {title}
//             </h3>

//             <div className="flex gap-8">

//                 <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                         type="radio"
//                         name={name}
//                         value="yes"
//                         checked={value === "yes"}
//                         onChange={handleChange}
//                         className="accent-[#B8860B]"
//                     />
//                     Yes
//                 </label>

//                 <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                         type="radio"
//                         name={name}
//                         value="no"
//                         checked={value === "no"}
//                         onChange={handleChange}
//                         className="accent-[#B8860B]"
//                     />
//                     No
//                 </label>

//             </div>
//         </div>
//     );

//     if (loadingData) {
//         return (
//             <div className="max-w-3xl mx-auto bg-white rounded-xl shadow border p-8">
//                 Loading...
//             </div>
//         );
//     }

//     if (submitted) {
//         return (
//             <div className="min-h-[70vh] flex items-center justify-center px-4">
//                 <div className="max-w-xl w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-10 text-center">

//                     <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center">
//                         <svg
//                             className="w-10 h-10 text-green-600"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="3"
//                             viewBox="0 0 24 24"
//                         >
//                             <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 d="M5 13l4 4L19 7"
//                             />
//                         </svg>
//                     </div>

//                     <h1 className="mt-6 text-3xl font-bold text-gray-800">
//                         Thank You!
//                     </h1>

//                     <p className="mt-4 text-gray-600 leading-7">
//                         Your FINTRAC declaration has been submitted successfully.
//                     </p>

//                     <p className="mt-2 text-gray-600 leading-7">
//                         Your real estate advisor has been notified and will review
//                         your information.
//                     </p>

//                     <div className="mt-8 rounded-2xl bg-blue-50 border border-blue-100 p-5">
//                         <p className="text-blue-700 font-medium">
//                             Please wait for your advisor's response before proceeding.
//                         </p>
//                     </div>

//                 </div>
//             </div>
//         );
//     }
//     return (
//         <div className="max-w-3xl mx-auto bg-white rounded-xl shadow border p-8">

//             <h1 className="text-2xl font-semibold mb-2">
//                 Questionnaire
//             </h1>

//             <p className="text-gray-500 mb-8">
//                 Please answer the following questions before
//                 submitting.
//             </p>

//             <form
//                 onSubmit={handleSubmit}
//                 className="space-y-6"
//             >
//                 <Question
//                     title="1. Are you a politically exposed individual?"
//                     name="politicallyExposed"
//                     value={formData.politicallyExposed}
//                 />

//                 <Question
//                     title="2. Does any member of your family hold a political or government position?"
//                     name="familyPoliticallyExposed"
//                     value={formData.familyPoliticallyExposed}
//                 />

//                 <Question
//                     title="3. Are you conducting this transaction on behalf of a third party?"
//                     name="thirdPartyConducted"
//                     value={formData.thirdPartyConducted}
//                 />

//                 <div className="pt-4 border-t flex justify-between">

//                     <button
//                         type="button"
//                         onClick={() =>
//                             navigate(`/party/onboarding/${id}`)
//                         }
//                         className="btn-secondary"
//                     >
//                         ← Back
//                     </button>

//                     <button
//                         type="submit"
//                         disabled={loading}
//                         className="btn-primary"
//                     >
//                         {loading ? "Submitting..." : "Submit"}
//                     </button>

//                 </div>
//             </form>

//         </div>
//     );
// }