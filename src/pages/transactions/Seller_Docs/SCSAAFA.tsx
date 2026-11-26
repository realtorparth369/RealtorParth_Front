import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function SCSAAFA() {
    const navigate = useNavigate();
    const { id } = useParams(); // 🔥 partyId
    const [searchParams] = useSearchParams();
    const mode = searchParams.get("mode"); // "admin" or null
    const isAdmin = mode === "admin";
    const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

    useEffect(() => {
        // Normal user mode does not require transaction login
        if (!isAdmin) {
            setCheckingTransactionAuth(false);
            return;
        }

        const transactionUser = localStorage.getItem("transactionUser");
        // No transaction account is logged in
        if (!transactionUser) {
            navigate("/admin/transactions/login", {
                replace: true,
            });
            return;
        }
        // Make sure transactionUser is valid JSON
        try {
            const parsedUser = JSON.parse(transactionUser);
            // Invalid/empty transaction user
            if (!parsedUser || typeof parsedUser !== "object") {
                localStorage.removeItem("transactionUser");
                navigate("/admin/transactions/login", {
                    replace: true,
                });
                return;
            }
            // Transaction account exists
            setCheckingTransactionAuth(false);
        } catch (error) {
            console.error("Invalid transaction user:", error);
            localStorage.removeItem("transactionUser");
            navigate("/admin/transactions/login", {
                replace: true,
            });
        }
    }, [isAdmin, navigate]);

    const [, setIsSaved] = useState(false);
    const [formData, setFormData] = useState({
        agreementNumber: "",
        brokerageName1: "",
        brokerageName2: "",
        sellerName1: "",
        sellerName2: "",
        propertyUnitNumber: "",
        streetNumber: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        plan: "",
        block: "",
        lot: "",
        condoPlan: "",
        unitNumber: "",
        meridian: "",
        range: "",
        township: "",
        section: "",
        feeAmount: "",
        feeDays1: "",
        feeDays2: "",
        married: "",
        resided: "",
        seller1Name: "",
        seller1Streetnum: "",
        seller1Street: "",
        seller1City: "",
        seller1State: "",
        seller1Zipcode: "",
        seller1Phone: "",
        seller1Fax: "",
        seller1Email: "",
        seller2Name: "",
        seller2Streetnum: "",
        seller2Street: "",
        seller2City: "",
        seller2State: "",
        seller2Zipcode: "",
        seller2Phone: "",
        seller2Fax: "",
        seller2Email: "",
        brokerageName: "",
        brokerageAddress: "",
        brokeragePhone: "",
        brokerageFax: "",
        brokerageEmail: "",
        repName: "",
        repAddress: "",
        repPhone: "",
        repFax: "",
        repEmail: "",
        signedDate: "",
        sellerPrint1: "",
        sellerSignatureEmail1: "",
        sellerPrint2: "",
        sellerSignatureEmail2: "",
        witnessPrint1: "",
        witnessEmail1: "",
        witnessPrint2: "",
        witnessEmail2: "",
        repPrintName: "",
        repSignatureEmail: "",
        spouseLocation: "",
        spouseTime: "",
        spouseDate: "",
        spouseName: "",
        spouseSignatureEmail: "",
        spouseWitnessName: "",
        spouseWitnessEmail: ""
    });

    /* ===============================
       LOAD DATA (BY PARTY ID)
    =============================== */
    useEffect(() => {
        if (!id) return;
        const loadData = async () => {
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 15000);
                const [partyRes, transactionRes, adminRes, scsaafaRes] =
                    await Promise.all([
                        fetch(
                            `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
                            { signal: controller.signal }
                        ),
                        fetch(
                            `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
                            { signal: controller.signal }
                        ),
                        fetch(
                            `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
                            { signal: controller.signal }
                        ),
                        fetch(
                            `https://realtorparth.ca/api/scsaafa/user/${id}`,
                            { signal: controller.signal }
                        ),
                    ]);
                clearTimeout(timeout);
                const parseJSON = async (res: Response) => {
                    try {
                        return await res.json();
                    } catch {
                        throw new Error("Invalid server response");
                    }
                };
                const [
                    partyJson,
                    transactionJson,
                    adminJson,
                    scsaafaJson,
                ] = await Promise.all([
                    parseJSON(partyRes),
                    parseJSON(transactionRes),
                    parseJSON(adminRes),
                    parseJSON(scsaafaRes),
                ]);
                if (
                    !partyRes.ok ||
                    !transactionRes.ok ||
                    !adminRes.ok ||
                    !scsaafaRes.ok
                ) {
                    throw new Error("Failed to load data");
                }
                const partysettings = partyJson?.data || {};
                const transactionsettings = transactionJson?.data || {};
                const settings = adminJson?.data || {};
                const cleanData = scsaafaJson?.data || {};

                // ===============================
                // Identity Data
                // ===============================
                const passport = partysettings?.identityData?.passport?.fullName ? partysettings.identityData.passport : null;
                const license = partysettings?.identityData?.license?.fullName ? partysettings.identityData.license : null;
                const sellerFullName = passport?.fullName || license?.fullName || partysettings?.name || "";
                setFormData((prev: any) => {
                    const pick = (...values: any[]) =>
                        values.find(
                            (v) =>
                                v !== undefined &&
                                v !== null &&
                                v !== ""
                        );

                    return {
                        ...cleanData,

                        brokerageName1: pick(
                            cleanData?.brokerageName1,
                            prev.brokerageName1,
                            settings?.brokerageName,
                            ""
                        ),

                        brokerageName: pick(
                            cleanData?.brokerageName,
                            prev.brokerageName,
                            settings?.brokerageName,
                            ""
                        ),

                        brokerageName2: pick(
                            cleanData?.brokerageName2,
                            prev.brokerageName2,
                            settings?.repName,
                            ""
                        ),

                        repPrintName: pick(
                            cleanData?.repPrintName,
                            prev.repPrintName,
                            settings?.repName,
                            ""
                        ),

                        repSignatureEmail: pick(
                            cleanData?.repSignatureEmail,
                            prev.repSignatureEmail,
                            settings?.repEmail,
                            ""
                        ),

                        brokerageAddress: pick(
                            cleanData?.brokerageAddress,
                            prev.brokerageAddress,
                            `${settings?.brokerageStreetNum || ""} ${settings?.brokerageStreet || ""} ${settings?.brokerageCity || ""} ${settings?.brokerageState || ""} ${settings?.brokeragePostalCode || ""}`,
                            ""
                        ),

                        brokeragePhone: pick(
                            cleanData?.brokeragePhone,
                            prev.brokeragePhone,
                            settings?.brokeragePhone,
                            ""
                        ),

                        brokerageEmail: pick(
                            cleanData?.brokerageEmail,
                            prev.brokerageEmail,
                            settings?.brokerageEmail,
                            ""
                        ),

                        repName: pick(
                            cleanData?.repName,
                            prev.repName,
                            settings?.repName,
                            ""
                        ),

                        repPhone: pick(
                            cleanData?.repPhone,
                            prev.repPhone,
                            settings?.repPhone,
                            ""
                        ),

                        repEmail: pick(
                            cleanData?.repEmail,
                            prev.repEmail,
                            settings?.repEmail,
                            ""
                        ),

                        sellerName1: pick(
                            cleanData?.sellerName1,
                            prev.sellerName1,
                            sellerFullName,
                            ""
                        ),

                        sellerPrint1: pick(
                            cleanData?.sellerPrint1,
                            prev.sellerPrint1,
                            sellerFullName,
                            ""
                        ),

                        seller1Name: pick(
                            cleanData?.seller1Name,
                            prev.seller1Name,
                            sellerFullName,
                            ""
                        ),

                        sellerSignatureEmail1: pick(
                            cleanData?.sellerSignatureEmail1,
                            prev.sellerSignatureEmail1,
                            partysettings?.email,
                            ""
                        ),

                        seller1Phone: pick(
                            cleanData?.seller1Phone,
                            prev.seller1Phone,
                            partysettings?.phone,
                            ""
                        ),

                        seller1Email: pick(
                            cleanData?.seller1Email,
                            prev.seller1Email,
                            partysettings?.email,
                            ""
                        ),

                        sellerSignatureEmail2: pick(
                            cleanData?.sellerSignatureEmail2,
                            prev.sellerSignatureEmail2,
                            ""
                        ),

                        witnessEmail1: pick(
                            cleanData?.witnessEmail1,
                            prev.witnessEmail1,
                            ""
                        ),

                        witnessEmail2: pick(
                            cleanData?.witnessEmail2,
                            prev.witnessEmail2,
                            ""
                        ),

                        spouseSignatureEmail: pick(
                            cleanData?.spouseSignatureEmail,
                            prev.spouseSignatureEmail,
                            ""
                        ),

                        spouseWitnessEmail: pick(
                            cleanData?.spouseWitnessEmail,
                            prev.spouseWitnessEmail,
                            ""
                        ),

                        agreementNumber: pick(
                            cleanData?.agreementNumber,
                            prev.agreementNumber,
                            transactionsettings?.agreementnumber,
                            ""
                        ),
                    };
                });
                if (scsaafaJson?.data) {
                    setIsSaved(true);
                }
            } catch (err: any) {
                console.error("LOAD ERROR:", err);
                if (err.name === "AbortError") {
                    toast.error("Request timed out");
                } else if (err.name === "TypeError") {
                    toast.error("Server Down or Network error");
                } else {
                    toast.error(err.message || "Failed to load data");
                }
            }
        };

        loadData();
    }, [id]);

    /* ===============================
       HANDLE CHANGE
    =============================== */
    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    /* ===============================
    SUBMIT (PDF + SIGNING FLOW)
    =============================== */
    const handleSubmit = async (e: any, sendEmail = false) => {
        e.preventDefault();
        if (!id) {
            toast.error("Party not found");
            return;
        }
        try {
            const payload = {
                ...formData,
                partyId: id,
                sendEmail,
                isAdmin
            };
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 20000);
            const res = await fetch(
                "https://realtorparth.ca/api/scsaafa/generate-pdf",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload),
                    signal: controller.signal
                }
            );
            clearTimeout(timeout);
            if (!res.ok) {
                throw new Error("Request failed");
            }
            const contentType = res.headers.get("content-type");
            /* ===============================
               🟡 ADMIN → PDF DOWNLOAD
            =============================== */
            if (contentType?.includes("application/pdf")) {
                const blob = await res.blob();
                if (!blob) {
                    throw new Error("Invalid PDF response");
                }
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "Seller_Acknowledgment.pdf";
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                setIsSaved(true);
                toast.success("Updated successfully ✅");
                return;
            }
            /* ===============================
               🟢 NORMAL SAVE
            =============================== */
            let data;
            try {
                data = await res.json();
            } catch {
                throw new Error("Invalid server response");
            }
            toast.success("Seller Customer Acknowledgment and Fee Agreement saved ✅");
        } catch (err: any) {
            console.error(err);
            if (err.name === "AbortError") {
                toast.error("Request timed out");
            }
            else if (err.name === "TypeError") {
                toast.error("Server Down or Network error");
            }
            else {
                toast.error(err.message || "Error processing request");
            }
        }
    };

    if (isAdmin && checkingTransactionAuth) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-slate-500">
                    Checking transaction authentication...
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {isAdmin && (
                <p className="text-sm text-blue-600 font-medium mb-2">
                    Admin Mode – You can edit but not change workflow
                </p>
            )}
            <h2 className="text-xl font-semibold">Seller Customer Acknowledgment and Fee Agreement</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* AGREEMENT */}
                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Agreement Number
                    </label>
                    <input
                        name="agreementNumber"
                        value={formData.agreementNumber}
                        onChange={handleChange}
                        className="input w-full text-sm sm:text-base"
                    />
                </div>
                {/* BROKERAGE */}
                <div className="w-full space-y-6">
                    {/* BUYER'S BROKERAGE */}
                    <div className="w-full">
                        <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
                            THE BUYER'S BROKERAGE (WE)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {/* Brokerage Name 1 */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium text-gray-700">
                                    Name – Buyer's Brokerage
                                </label>
                                <input
                                    name="brokerageName1"
                                    value={formData.brokerageName1}
                                    placeholder="Name – Buyer's Brokerage"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: { name: "brokerageName1", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.brokerageName1?.length || 0}/80
                                </span>
                            </div>
                            {/* Brokerage Name 2 */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium text-gray-700">
                                    Name – Buyer's Brokerage (Additional)
                                </label>
                                <input
                                    name="brokerageName2"
                                    value={formData.brokerageName2}
                                    placeholder="Name – Buyer's Brokerage (Additional)"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: { name: "brokerageName2", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.brokerageName2?.length || 0}/80
                                </span>
                            </div>
                        </div>
                    </div>
                    {/* SELLER */}
                    <div className="w-full">
                        <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
                            THE SELLER (YOU)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {/* Seller Name 1 */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium text-gray-700">
                                    Name – Seller 1
                                </label>
                                <input
                                    name="sellerName1"
                                    value={formData.sellerName1}
                                    placeholder="Name – Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: { name: "sellerName1", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.sellerName1?.length || 0}/80
                                </span>
                            </div>
                            {/* Seller Name 2 */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium text-gray-700">
                                    Name – Seller 2
                                </label>
                                <input
                                    name="sellerName2"
                                    value={formData.sellerName2}
                                    placeholder="Name – Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: { name: "sellerName2", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.sellerName2?.length || 0}/80
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        1. THE PROPERTY
                    </h3>
                    <p className="mt-4 text-sm text-gray-700 leading-relaxed">
                        The land and buildings at (municipal address):
                    </p>
                    {/* Unit + Street Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Unit Number
                            </label>
                            <input
                                name="propertyUnitNumber"
                                value={formData.propertyUnitNumber}
                                placeholder="Unit Number"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 10);
                                    handleChange({
                                        target: {
                                            name: "propertyUnitNumber",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.propertyUnitNumber?.length || 0}/10
                            </span>
                        </div>
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Street Number
                            </label>
                            <input
                                name="streetNumber"
                                value={formData.streetNumber}
                                placeholder="Street Number"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 10);
                                    handleChange({
                                        target: {
                                            name: "streetNumber",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.streetNumber?.length || 0}/10
                            </span>
                        </div>
                    </div>
                    {/* Street + City */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Street
                            </label>
                            <input
                                name="street"
                                value={formData.street}
                                placeholder="Street"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 60);
                                    handleChange({
                                        target: {
                                            name: "street",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.street?.length || 0}/60
                            </span>
                        </div>
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                City
                            </label>
                            <input
                                name="city"
                                value={formData.city}
                                placeholder="City"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 40);
                                    handleChange({
                                        target: {
                                            name: "city",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.city?.length || 0}/40
                            </span>
                        </div>
                    </div>
                    {/* State + Zip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Province
                            </label>
                            <input
                                name="state"
                                value={formData.state}
                                placeholder="Province"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 2);
                                    handleChange({
                                        target: {
                                            name: "state",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.state?.length || 0}/2
                            </span>
                        </div>
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Postal Code
                            </label>
                            <input
                                name="zipcode"
                                value={formData.zipcode}
                                placeholder="Postal Code"
                                onChange={(e) => {
                                    const value = e.target.value.slice(0, 10);
                                    handleChange({
                                        target: {
                                            name: "zipcode",
                                            value,
                                        },
                                    });
                                }}
                                className="input w-full text-sm sm:text-base"
                            />
                            <span className="mt-1 text-xs text-right text-gray-400">
                                {formData.zipcode?.length || 0}/10
                            </span>
                        </div>
                    </div>
                    {/* LEGAL DESCRIPTION */}
                    <div className="mt-8">
                        <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                            Legal Description
                        </h3>
                        <p className="mt-4 text-sm font-medium text-gray-700">
                            Non-Condominium
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                            {/* Plan */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Plan
                                </label>
                                <input
                                    name="plan"
                                    value={formData.plan}
                                    placeholder="Plan"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: { name: "plan", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.plan?.length || 0}/40
                                </span>
                            </div>
                            {/* Block */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Block
                                </label>
                                <input
                                    name="block"
                                    value={formData.block}
                                    placeholder="Block"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: { name: "block", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.block?.length || 0}/40
                                </span>
                            </div>
                            {/* Lot */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Lot
                                </label>
                                <input
                                    name="lot"
                                    value={formData.lot}
                                    placeholder="Lot"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 20);
                                        handleChange({
                                            target: { name: "lot", value },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.lot?.length || 0}/20
                                </span>
                            </div>
                        </div>
                        <div className="my-6 flex items-center justify-center">
                            <span className="px-4 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-500">
                                OR
                            </span>
                        </div>
                        {/* CONDOMINIUM */}
                        <div className="mt-6">
                            <p className="text-sm font-medium text-gray-700">
                                Condominium
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                                {/* Condo Plan */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Plan
                                    </label>
                                    <input
                                        name="condoPlan"
                                        value={formData.condoPlan}
                                        placeholder="Plan"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 40);
                                            handleChange({
                                                target: {
                                                    name: "condoPlan",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.condoPlan?.length || 0}/40
                                    </span>
                                </div>
                                {/* Unit Number */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Unit Number
                                    </label>
                                    <input
                                        name="unitNumber"
                                        value={formData.unitNumber}
                                        placeholder="Unit Number"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 40);
                                            handleChange({
                                                target: {
                                                    name: "unitNumber",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.unitNumber?.length || 0}/40
                                    </span>
                                </div>
                            </div>
                            <div className="my-6 flex justify-center">
                                <span className="px-4 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-500">
                                    OR
                                </span>
                            </div>
                        </div>
                        {/* ALBERTA TOWNSHIP SURVEY (ATS) */}
                        <div className="mt-6">
                            <p className="text-sm font-medium text-gray-700 mb-4">
                                Alberta Township Survey (ATS)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                {/* Meridian */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        W. of Meridian
                                    </label>
                                    <input
                                        name="meridian"
                                        value={formData.meridian}
                                        placeholder="Meridian"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 40);
                                            handleChange({
                                                target: {
                                                    name: "meridian",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.meridian?.length || 0}/40
                                    </span>
                                </div>
                                {/* Range */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Range
                                    </label>
                                    <input
                                        name="range"
                                        value={formData.range}
                                        placeholder="Range"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 40);
                                            handleChange({
                                                target: {
                                                    name: "range",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.range?.length || 0}/40
                                    </span>
                                </div>
                                {/* Township */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Township
                                    </label>
                                    <input
                                        name="township"
                                        value={formData.township}
                                        placeholder="Township"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 30);
                                            handleChange({
                                                target: {
                                                    name: "township",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.township?.length || 0}/30
                                    </span>
                                </div>
                                {/* Section */}
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Section
                                    </label>
                                    <input
                                        name="section"
                                        value={formData.section}
                                        placeholder="Section"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 40);
                                            handleChange({
                                                target: {
                                                    name: "section",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.section?.length || 0}/40
                                    </span>
                                </div>
                                <div className="hidden lg:block"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        5. Fee
                    </h3>
                    <div className="mt-4 flex flex-col w-full min-w-0">
                        <label className="mb-1 text-sm font-medium">
                            Our Fee
                        </label>
                        <input
                            name="feeAmount"
                            value={formData.feeAmount}
                            onChange={handleChange}
                            className="input w-full text-sm sm:text-base"
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Days After Completion of Sale
                            </label>
                            <input
                                name="feeDays1"
                                value={formData.feeDays1}
                                onChange={handleChange}
                                className="input w-full text-sm sm:text-base"
                            />
                        </div>
                        <div className="flex flex-col w-full min-w-0">
                            <label className="mb-1 text-sm font-medium">
                                Days After Contract Completion Date
                            </label>
                            <input
                                name="feeDays2"
                                value={formData.feeDays2}
                                onChange={handleChange}
                                className="input w-full text-sm sm:text-base"
                            />
                        </div>
                    </div>
                </div> */}

                <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        5. Our Fee
                    </h3>

                    <div className="mt-4 text-sm leading-8">
                        <p className="mb-4">
                            5.1 Our fee is{" "}
                            <input
                                name="feeAmount"
                                value={formData.feeAmount}
                                onChange={handleChange}
                                className="inline-block align-baseline w-[250px] max-w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                            />{" "}
                            (plus GST).
                        </p>

                        <p className="mb-4">
                            5.2 You must pay our fee within{" "}
                            <input
                                name="feeDays1"
                                value={formData.feeDays1}
                                onChange={handleChange}
                                className="inline-block align-baseline w-[90px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                            />{" "}
                            days of completion of the sale if the buyer completes a legally binding contract with you to buy the property.
                        </p>

                        <p className="mb-4">
                            5.3 You must pay our fee within{" "}
                            <input
                                name="feeDays2"
                                value={formData.feeDays2}
                                onChange={handleChange}
                                className="inline-block align-baseline w-[90px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                            />{" "}
                            days after the date of completion in the contract, even if you don't complete the sale, unless you have a legal reason for not completing it.
                        </p>
                    </div>
                </div>

                {/* <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        9. Dower Consent
                    </h3>
                    <div className="mt-4 flex flex-col gap-3">
                        <label className="text-sm font-medium text-gray-700">
                            Are you legally married?
                        </label>
                        <div className="flex flex-wrap items-center gap-5">
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="married"
                                    value="yes"
                                    checked={formData.married === "yes"}
                                    onChange={handleChange}
                                    className="accent-[#B8860B]"
                                />
                                <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="married"
                                    value="no"
                                    checked={formData.married === "no"}
                                    onChange={handleChange}
                                    className="accent-[#B8860B]"
                                />
                                <span>No</span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-3">
                        <label className="text-sm font-medium text-gray-700 leading-relaxed">
                            Have you or your spouse resided on the property?
                        </label>
                        <div className="flex flex-wrap items-center gap-5">
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="resided"
                                    value="yes"
                                    checked={formData.resided === "yes"}
                                    onChange={handleChange}
                                    className="accent-[#B8860B]"
                                />
                                <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="resided"
                                    value="no"
                                    checked={formData.resided === "no"}
                                    onChange={handleChange}
                                    className="accent-[#B8860B]"
                                />
                                <span>No</span>
                            </label>
                        </div>
                    </div>
                </div> */}

                <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        9. Dower Consent
                    </h3>

                    <div className="mt-4 text-sm leading-7">
                        <p className="mb-4">
                            9.1 The following questions must be answered if you are the only registered owner of the property:
                        </p>

                        <div className="mb-5">
                            <p className="mb-2">
                                (a) Are you legally married? (includes a separated couple not yet legally divorced but does not include a couple in a common law relationship)
                            </p>

                            <div className="flex flex-wrap items-center gap-6 ml-2">
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="radio"
                                        name="married"
                                        value="yes"
                                        checked={formData.married === "yes"}
                                        onChange={handleChange}
                                        className="accent-[#B8860B]"
                                    />
                                    <span>Yes</span>
                                </label>

                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="radio"
                                        name="married"
                                        value="no"
                                        checked={formData.married === "no"}
                                        onChange={handleChange}
                                        className="accent-[#B8860B]"
                                    />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>

                        <div className="mb-5">
                            <p className="mb-2">
                                (b) Have you or your spouse resided on the property at any time since your marriage?
                            </p>

                            <div className="flex flex-wrap items-center gap-6 ml-2">
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="radio"
                                        name="resided"
                                        value="yes"
                                        checked={formData.resided === "yes"}
                                        onChange={handleChange}
                                        className="accent-[#B8860B]"
                                    />
                                    <span>Yes</span>
                                </label>

                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="radio"
                                        name="resided"
                                        value="no"
                                        checked={formData.resided === "no"}
                                        onChange={handleChange}
                                        className="accent-[#B8860B]"
                                    />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed mt-4">
                            If you answered yes to both questions, your spouse will have to complete the Dower Consent and Acknowledgment and sign this agreement in the non-owner spouse section. This information is requested to establish whether a dower interest in the property exists. By asking these questions, the brokerage is not providing advice on dower, nor creating an agency relationship.
                        </p>
                    </div>
                </div>



                <div className="w-full">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2">
                        12. Contact Information
                    </h3>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-6">
                        {/* SELLER 1 */}
                        <div className="space-y-4">
                            <p className="text-base font-semibold text-gray-800">
                                SELLER
                            </p>
                            {/* Seller Name */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Name - The Seller 1
                                </label>
                                <input
                                    name="seller1Name"
                                    value={formData.seller1Name}
                                    placeholder="Name - The Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: {
                                                name: "seller1Name",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1Name?.length || 0}/40
                                </span>
                            </div>
                            {/* Street Number */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Street Number of Seller 1
                                </label>
                                <input
                                    name="seller1Streetnum"
                                    value={formData.seller1Streetnum}
                                    placeholder="Street Number of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 10);
                                        handleChange({
                                            target: {
                                                name: "seller1Streetnum",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1Streetnum?.length || 0}/10
                                </span>
                            </div>
                            {/* Street */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Street of Seller 1
                                </label>
                                <input
                                    name="seller1Street"
                                    value={formData.seller1Street}
                                    placeholder="Street of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 60);
                                        handleChange({
                                            target: {
                                                name: "seller1Street",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1Street?.length || 0}/60
                                </span>
                            </div>
                            {/* City */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    City of Seller 1
                                </label>
                                <input
                                    name="seller1City"
                                    value={formData.seller1City}
                                    placeholder="City of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: {
                                                name: "seller1City",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1City?.length || 0}/40
                                </span>
                            </div>
                            {/* State */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Province of Seller 1
                                </label>
                                <input
                                    name="seller1State"
                                    value={formData.seller1State}
                                    placeholder="Province of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 2);
                                        handleChange({
                                            target: {
                                                name: "seller1State",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1State?.length || 0}/2
                                </span>
                            </div>

                            {/* Zip */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Postal Code of Seller 1
                                </label>
                                <input
                                    name="seller1Zipcode"
                                    value={formData.seller1Zipcode}
                                    placeholder="Postal Code of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: {
                                                name: "seller1Zipcode",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1Zipcode?.length || 0}/80
                                </span>
                            </div>
                            {/* Phone + Fax */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Phone of Seller 1
                                    </label>
                                    <input
                                        name="seller1Phone"
                                        value={formData.seller1Phone}
                                        placeholder="Phone of Seller 1"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 20);
                                            handleChange({
                                                target: {
                                                    name: "seller1Phone",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.seller1Phone?.length || 0}/20
                                    </span>
                                </div>
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Fax
                                    </label>
                                    <input
                                        name="seller1Fax"
                                        value="---------------"
                                        disabled
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.seller1Fax?.length || 0}/20
                                    </span>
                                </div>
                            </div>
                            {/* Email */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Email of Seller 1
                                </label>
                                <input
                                    name="seller1Email"
                                    value={formData.seller1Email}
                                    placeholder="Email of Seller 1"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 60);
                                        handleChange({
                                            target: {
                                                name: "seller1Email",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller1Email?.length || 0}/60
                                </span>
                            </div>
                        </div>

                        {/* SELLER 2 */}
                        <div className="space-y-4">
                            <p className="text-base font-semibold text-gray-800 invisible">
                                SELLER
                            </p>
                            {/* Seller Name */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Name - The Seller 2
                                </label>
                                <input
                                    name="seller2Name"
                                    value={formData.seller2Name}
                                    placeholder="Name - The Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: {
                                                name: "seller2Name",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2Name?.length || 0}/40
                                </span>
                            </div>
                            {/* Street Number */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Street Number of Seller 2
                                </label>
                                <input
                                    name="seller2Streetnum"
                                    value={formData.seller2Streetnum}
                                    placeholder="Street Number of Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 10);
                                        handleChange({
                                            target: {
                                                name: "seller2Streetnum",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2Streetnum?.length || 0}/10
                                </span>
                            </div>
                            {/* Street */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Street of Seller 2
                                </label>
                                <input
                                    name="seller2Street"
                                    value={formData.seller2Street}
                                    placeholder="Street"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 10);
                                        handleChange({
                                            target: {
                                                name: "seller2Street",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2Street?.length || 0}/10
                                </span>
                            </div>
                            {/* City */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    City of Seller 2
                                </label>
                                <input
                                    name="seller2City"
                                    value={formData.seller2City}
                                    placeholder="City of Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 40);
                                        handleChange({
                                            target: {
                                                name: "seller2City",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2City?.length || 0}/40
                                </span>
                            </div>

                            {/* State */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Province of Seller 2
                                </label>
                                <input
                                    name="seller2State"
                                    value={formData.seller2State}
                                    placeholder="Province of Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 2);
                                        handleChange({
                                            target: {
                                                name: "seller2State",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2State?.length || 0}/2
                                </span>
                            </div>

                            {/* Zip */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Postal Code of Seller 2
                                </label>
                                <input
                                    name="seller2Zipcode"
                                    value={formData.seller2Zipcode}
                                    placeholder="Postal Code of Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 10);
                                        handleChange({
                                            target: {
                                                name: "seller2Zipcode",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2Zipcode?.length || 0}/10
                                </span>
                            </div>

                            {/* Phone + Fax */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Phone of Seller 2
                                    </label>
                                    <input
                                        name="seller2Phone"
                                        value={formData.seller2Phone}
                                        placeholder="Phone of Seller 2"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 20);
                                            handleChange({
                                                target: {
                                                    name: "seller2Phone",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.seller2Phone?.length || 0}/20
                                    </span>
                                </div>
                                <div className="flex flex-col w-full min-w-0">
                                    <label className="mb-1 text-sm font-medium">
                                        Fax
                                    </label>
                                    <input
                                        name="seller2Fax"
                                        value="---------------"
                                        disabled
                                        className="input w-full text-sm sm:text-base"
                                    />
                                    <span className="mt-1 text-xs text-right text-gray-400">
                                        {formData.seller2Fax?.length || 0}/20
                                    </span>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex flex-col w-full min-w-0">
                                <label className="mb-1 text-sm font-medium">
                                    Email of Seller 2
                                </label>
                                <input
                                    name="seller2Email"
                                    value={formData.seller2Email}
                                    placeholder="Email of Seller 2"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 60);
                                        handleChange({
                                            target: {
                                                name: "seller2Email",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full text-sm sm:text-base"
                                />
                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.seller2Email?.length || 0}/60
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* BROKERAGE */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-8">
                        {/* BROKERAGE */}
                        <div className="space-y-4">
                            <p className="text-base font-semibold text-gray-800">
                                BROKERAGE
                            </p>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Brokerage Name
                                </label>
                                <input
                                    value={formData.brokerageName}
                                    name="brokerageName"
                                    onChange={handleChange}
                                    className="input w-full"
                                />
                            </div>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Address of Brokerage
                                </label>
                                <input
                                    value={formData.brokerageAddress}
                                    name="brokerageAddress"
                                    onChange={handleChange}
                                    className="input w-full"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col w-full">
                                    <label className="mb-1 text-sm font-medium">
                                        Phone of Brokerage
                                    </label>
                                    <input
                                        value={formData.brokeragePhone}
                                        name="brokeragePhone"
                                        onChange={handleChange}
                                        className="input w-full"
                                    />
                                </div>
                                <div className="flex flex-col w-full">
                                    <label className="mb-1 text-sm font-medium">
                                        Fax
                                    </label>
                                    <input
                                        value="---------------"
                                        disabled
                                        className="input w-full"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Email of Brokerage
                                </label>
                                <input
                                    value={formData.brokerageEmail}
                                    name="brokerageEmail"
                                    onChange={handleChange}
                                    className="input w-full"
                                />
                            </div>
                        </div>
                        {/* BROKERAGE REPRESENTATIVE */}
                        <div className="space-y-4">
                            <p className="text-base font-semibold text-gray-800">
                                BROKERAGE REPRESENTATIVE
                            </p>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Representative Name of Brokerage
                                </label>
                                <input
                                    value={formData.repName}
                                    className="input w-full"
                                    readOnly
                                />
                            </div>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Address of Brokerage Representative
                                </label>
                                <input
                                    defaultValue="c/o the Brokerage"
                                    className="input w-full"
                                    readOnly
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col w-full">
                                    <label className="mb-1 text-sm font-medium">
                                        Phone of Brokerage Representative
                                    </label>
                                    <input
                                        value={formData.repPhone}
                                        className="input w-full"
                                        readOnly
                                    />
                                </div>
                                <div className="flex flex-col w-full">
                                    <label className="mb-1 text-sm font-medium">
                                        Fax
                                    </label>
                                    <input
                                        value="---------------"
                                        className="input w-full"
                                        disabled
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col w-full">
                                <label className="mb-1 text-sm font-medium">
                                    Email of Brokerage Representative
                                </label>
                                <input
                                    value={formData.repEmail}
                                    className="input w-full"
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold border-b pb-2">
                        SIGNATURES
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                        {/* Seller 1 */}
                        <div className="space-y-4">

                            {/* Seller Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Signature of Seller 1
                                </label>

                                <input
                                    placeholder="Signature of Seller 1"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Seller Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Print Name of Seller 1
                                </label>

                                <input
                                    name="sellerPrint1"
                                    value={formData.sellerPrint1}
                                    placeholder="Print Name of Seller 1"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);

                                        handleChange({
                                            target: {
                                                name: "sellerPrint1",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.sellerPrint1?.length || 0}/80
                                </span>
                            </div>

                            {/* Seller Email */}
                            {formData.sellerPrint1 && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Email of Seller 1
                                    </label>

                                    <input
                                        type="email"
                                        name="sellerSignatureEmail1"
                                        value={formData.sellerSignatureEmail1}
                                        placeholder="Email of Seller 1"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                            {/* Witness Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Signature of Witness 1
                                </label>

                                <input
                                    placeholder="Signature of Witness 1"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Witness Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Print Name of Witness 1
                                </label>

                                <input
                                    name="witnessPrint1"
                                    value={formData.witnessPrint1}
                                    placeholder="Print Name of Witness 1"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);

                                        handleChange({
                                            target: {
                                                name: "witnessPrint1",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.witnessPrint1?.length || 0}/80
                                </span>
                            </div>

                            {/* Witness Email */}
                            {formData.witnessPrint1 && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Email of Witness 1
                                    </label>

                                    <input
                                        type="email"
                                        name="witnessEmail1"
                                        value={formData.witnessEmail1}
                                        placeholder="Email of Witness 1"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                        </div>
                        {/* Seller 2 */}
                        <div className="space-y-4">

                            {/* Seller Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Signature of Seller 2
                                </label>

                                <input
                                    placeholder="Signature of Seller 2"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Seller Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Print Name of Seller 2
                                </label>

                                <input
                                    name="sellerPrint2"
                                    value={formData.sellerName2 || formData.sellerPrint2}
                                    placeholder="Print Name of Seller 2"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);

                                        handleChange({
                                            target: {
                                                name: "sellerPrint2",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.sellerName2 || formData.sellerPrint2?.length || 0}/80
                                </span>
                            </div>

                            {/* Seller Email */}
                            {(formData.sellerName2 || formData.sellerPrint2) && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Email of Seller 2
                                    </label>

                                    <input
                                        type="email"
                                        name="sellerSignatureEmail2"
                                        value={formData.sellerSignatureEmail2}
                                        placeholder="Email of Seller 2"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                            {/* Witness Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Signature of Witness 2
                                </label>

                                <input
                                    placeholder="Signature of Witness 2"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Witness Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Print Name of Witness 2
                                </label>

                                <input
                                    name="witnessPrint2"
                                    value={formData.witnessPrint2}
                                    placeholder="Print Name of Witness 2"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);

                                        handleChange({
                                            target: {
                                                name: "witnessPrint2",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.witnessPrint2?.length || 0}/80
                                </span>
                            </div>

                            {/* Witness Email */}
                            {formData.witnessPrint2 && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Email of Witness 2
                                    </label>

                                    <input
                                        type="email"
                                        name="witnessEmail2"
                                        value={formData.witnessEmail2}
                                        placeholder="Email of Witness 2"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                        </div>
                    </div>
                    {/* Brokerage Representative */}
                    <div className="mt-8 space-y-4">

                        {/* Brokerage Representative Signature */}
                        <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium">
                                Signature of Brokerage Representative
                            </label>

                            <input
                                placeholder="Signature of Brokerage Representative"
                                className="input bg-gray-100 w-full"
                                disabled
                            />
                        </div>

                        {/* Brokerage Representative Print Name */}
                        <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium">
                                Print Name of Brokerage Representative
                            </label>

                            <input
                                name="repPrintName"
                                value={formData.repPrintName}
                                placeholder="Print Name of Brokerage Representative"
                                className="input w-full"
                                readOnly
                            />
                        </div>

                        {/* Brokerage Representative Email */}
                        {formData.repPrintName && (
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Brokerage Representative Email
                                </label>

                                <input
                                    type="email"
                                    name="repSignatureEmail"
                                    value={formData.repSignatureEmail}
                                    placeholder="Brokerage Representative Email"
                                    className="input w-full"
                                    onChange={handleChange}
                                />
                            </div>
                        )}

                    </div>
                </div>
                <div className="mt-8">
                    <h3 className="text-lg font-semibold border-b pb-2">
                        NON-OWNER SPOUSE SIGNATURE (when dower rights apply)
                    </h3>
                    {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                        <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium">
                                Location
                            </label>
                            <input
                                name="spouseLocation"
                                placeholder="Location"
                                className="input w-full"
                                onChange={handleChange}
                                disabled
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium">
                                Time
                            </label>
                            <input
                                name="spouseTime"
                                placeholder="Time"
                                className="input w-full"
                                onChange={handleChange}
                                disabled
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium">
                                Date
                            </label>
                            <input
                                name="spouseDate"
                                type="date"
                                className="input w-full"
                                onChange={handleChange}
                                disabled
                            />
                        </div>
                    </div> */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

                        {/* ================= SPOUSE ================= */}
                        <div className="space-y-4">

                            {/* Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Non-Owner Spouse Signature
                                </label>

                                <input
                                    placeholder="Non-Owner Spouse Signature"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Spouse Name (Print)
                                </label>

                                <input
                                    name="spouseName"
                                    value={formData.spouseName}
                                    placeholder="Spouse Name (Print)"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: {
                                                name: "spouseName",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.spouseName?.length || 0}/80
                                </span>
                            </div>

                            {/* Email */}
                            {formData.spouseName && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Spouse Email
                                    </label>

                                    <input
                                        type="email"
                                        name="spouseSignatureEmail"
                                        value={formData.spouseSignatureEmail}
                                        placeholder="Spouse Email"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                        </div>

                        {/* ================= SPOUSE WITNESS ================= */}
                        <div className="space-y-4">

                            {/* Signature */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Witness Signature
                                </label>

                                <input
                                    placeholder="Witness Signature"
                                    className="input bg-gray-100 w-full"
                                    disabled
                                />
                            </div>

                            {/* Print Name */}
                            <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Witness Name (Print)
                                </label>

                                <input
                                    name="spouseWitnessName"
                                    value={formData.spouseWitnessName}
                                    placeholder="Witness Name (Print)"
                                    className="input w-full"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 80);
                                        handleChange({
                                            target: {
                                                name: "spouseWitnessName",
                                                value,
                                            },
                                        });
                                    }}
                                />

                                <span className="mt-1 text-xs text-right text-gray-400">
                                    {formData.spouseWitnessName?.length || 0}/80
                                </span>
                            </div>

                            {/* Email */}
                            {formData.spouseWitnessName && (
                                <div className="flex flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Witness Email
                                    </label>

                                    <input
                                        type="email"
                                        name="spouseWitnessEmail"
                                        value={formData.spouseWitnessEmail}
                                        placeholder="Witness Email"
                                        className="input w-full"
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                        </div>

                    </div>
                </div>
                {/* BUTTONS */}
                {
                    isAdmin && (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
                            {/* Party Docs List */}
                            <button
                                type="button"
                                onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
                                className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
                            >
                                Party Docs List
                            </button>
                            {/* Save */}
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, false)}
                                className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                Save
                            </button>
                        </div>
                    )
                }
            </form >
        </div >
    );
}












// return (

//         <div className="max-w-4xl mx-auto space-y-8">

//             {isAdmin && (
//                 <p className="text-sm text-blue-600 font-medium mb-2">
//                     Admin Mode – You can edit but not change workflow
//                 </p>
//             )}

//             <h2 className="text-xl font-semibold">
//                 Seller Customer Acknowledgment and Fee Agreement
//             </h2>

//             <form onSubmit={handleSubmit} className="space-y-6">

//                 {/* AGREEMENT */}
//                 <div>
//                     <label className="text-sm">Agreement Number</label>
//                     <input
//                         name="agreementNumber"

//                         value={formData.agreementNumber}
//                         onChange={handleChange}
//                         className="input w-full"
//                     />
//                 </div>

//                 {/* BROKERAGE */}

//                 <div>

//                     {/* BUYER’S BROKERAGE */}
//                     <div>
//                         <h3 className="font-semibold">THE BUYER’S BROKERAGE (WE)</h3>

//                         <div className="grid md:grid-cols-2 gap-4">

//                             {/* Brokerage Name 1 */}
//                             <div className="flex flex-col">
//                                 <input
//                                     name="brokerageName1"
//                                     value={formData.brokerageName1}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "brokerageName1", value },
//                                         });
//                                     }}
//                                     className="input"

//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.brokerageName1?.length || 0}/80
//                                 </span>
//                             </div>

//                             {/* Brokerage Name 2 */}
//                             <div className="flex flex-col">
//                                 <input
//                                     name="brokerageName2"
//                                     value={formData.brokerageName2}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "brokerageName2", value },
//                                         });
//                                     }}
//                                     className="input"

//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.brokerageName2?.length || 0}/80
//                                 </span>
//                             </div>

//                         </div>
//                     </div>

//                     {/* SELLER */}
//                     <div className="mt-4">
//                         <h3 className="font-semibold">THE SELLER (YOU)</h3>

//                         <div className="grid md:grid-cols-2 gap-4">

//                             {/* Seller Name 1 */}
//                             <div className="flex flex-col">
//                                 <label htmlFor="">Seller Name</label>
//                                 <input
//                                     name="sellerName1"
//                                     value={formData.sellerName1}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "sellerName1", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.sellerName1?.length || 0}/80
//                                 </span>
//                             </div>

//                             {/* Seller Name 2 */}
//                             <div className="flex flex-col">
//                                 <label htmlFor="">Seller Name</label>
//                                 <input
//                                     name="sellerName2"
//                                     value={formData.sellerName2}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "sellerName2", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.sellerName2?.length || 0}/80
//                                 </span>
//                             </div>

//                         </div>
//                     </div>

//                 </div>

//                 {/* PROPERTY */}
//                 <div>
//                     <h3 className="font-semibold">1. THE PROPERTY</h3>

//                     <div>

//                         {/* Line 1 */}
//                         <div className="flex items-center gap-2">
//                             <span className="text-sm whitespace-nowrap">
//                                 The land and buildings at (municipal address):
//                             </span>

//                             {/* Unit Number - 10 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">Unit Number</label>
//                                 <input
//                                     name="propertyUnitNumber"
//                                     value={formData.propertyUnitNumber}
//                                     placeholder="Unit Number"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({ target: { name: "propertyUnitNumber", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.propertyUnitNumber?.length || 0}/10
//                                 </span>
//                             </div>

//                             {/* Street Number - 10 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">Street Number</label>
//                                 <input
//                                     name="streetNumber"
//                                     value={formData.streetNumber}
//                                     placeholder="Street Number"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({ target: { name: "streetNumber", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.streetNumber?.length || 0}/10
//                                 </span>
//                             </div>
//                         </div>

//                         {/* Line 2 */}
//                         <div className="flex items-center gap-2 mt-2">

//                             {/* Street - 60 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">Street</label>
//                                 <input
//                                     name="street"
//                                     value={formData.street}
//                                     placeholder="Street"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 60);
//                                         handleChange({ target: { name: "street", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.street?.length || 0}/60
//                                 </span>
//                             </div>

//                             {/* City - 40 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">City</label>
//                                 <input
//                                     name="city"
//                                     value={formData.city}
//                                     placeholder="City"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({ target: { name: "city", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.city?.length || 0}/40
//                                 </span>
//                             </div>
//                         </div>

//                         {/* Line 3 */}
//                         <div className="flex items-center gap-2 mt-2">

//                             {/* State - 2 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">State</label>
//                                 <input
//                                     name="state"
//                                     value={formData.state}
//                                     placeholder="State"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 2);
//                                         handleChange({ target: { name: "state", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.state?.length || 0}/2
//                                 </span>
//                             </div>

//                             {/* Zip Code - 10 */}
//                             <div className="flex flex-col flex-1">
//                                 <label htmlFor="">Zip Code</label>
//                                 <input
//                                     name="zipcode"
//                                     value={formData.zipcode}
//                                     placeholder="Zip Code"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({ target: { name: "zipcode", value } });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-right">
//                                     {formData.zipcode?.length || 0}/10
//                                 </span>
//                             </div>
//                         </div>

//                     </div>

//                     {/* LEGAL DESCRIPTION */}
//                     <div className="mt-3">
//                         <p className="text-sm font-medium">Legal Description:</p>

//                         <div className="flex items-center gap-2 mt-1">
//                             <span className="text-sm whitespace-nowrap">Non-Condominium:</span>

//                             {/* <input
//                                 name="plan"
//                                 value={formData.plan}
//                                 onChange={handleChange}
//                                 placeholder="Plan"
//                                 className="input w-24"
//                             /> */}
//                             <div className="flex flex-col">
//                                 <label htmlFor="">Plan</label>
//                                 <input
//                                     name="plan"
//                                     value={formData.plan}
//                                     placeholder="Plan"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "plan", value },
//                                         });
//                                     }}
//                                     className="input w-24"
//                                 />

//                                 <span className="text-xs text-center">
//                                     {formData.plan?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Block</label>
//                                 <input
//                                     name="block"
//                                     value={formData.block}
//                                     placeholder="Block"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "block", value },
//                                         });
//                                     }}
//                                     className="input w-24"
//                                 />

//                                 <span className="text-xs text-center">
//                                     {formData.block?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Lot</label>
//                                 <input
//                                     name="lot"
//                                     value={formData.lot}
//                                     placeholder="Lot"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 20);
//                                         handleChange({
//                                             target: { name: "lot", value },
//                                         });
//                                     }}
//                                     className="input w-24"
//                                 />

//                                 <span className="text-xs text-center">
//                                     {formData.lot?.length || 0}/20
//                                 </span>
//                             </div>
//                         </div>

//                         <p className="text-xs text-center my-1">OR</p>


//                         <div className="flex items-center gap-2">
//                             <span className="text-sm whitespace-nowrap">Condominium:</span>

//                             {/* Condo Plan - 40 */}
//                             <div className="flex flex-col">
//                                 <label htmlFor="">Plan</label>
//                                 <input
//                                     name="condoPlan"
//                                     value={formData.condoPlan}
//                                     placeholder="Plan"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "condoPlan", value },
//                                         });
//                                     }}
//                                     className="input w-40"
//                                 />

//                                 <span className="text-xs text-center">
//                                     {formData.condoPlan?.length || 0}/40
//                                 </span>
//                             </div>

//                             {/* Unit Number - 40 */}
//                             <div className="flex flex-col">
//                                 <label htmlFor="">Unit Number</label>
//                                 <input
//                                     name="unitNumber"
//                                     value={formData.unitNumber}
//                                     placeholder="Unit Number"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "unitNumber", value },
//                                         });
//                                     }}
//                                     className="input w-40"
//                                 />

//                                 <span className="text-xs text-center">
//                                     {formData.unitNumber?.length || 0}/40
//                                 </span>
//                             </div>
//                         </div>

//                         <p className="text-xs text-center my-1">OR</p>


//                         <div className="flex items-center gap-2 flex-wrap">
//                             <span className="text-sm whitespace-nowrap">
//                                 Alberta Township Survey (ATS)
//                             </span>

//                             <span className="text-sm">W. of</span>

//                             <input
//                                 name="meridian"
//                                 value={formData.meridian}
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 40);
//                                     handleChange({ target: { name: "meridian", value } });
//                                 }}
//                                 placeholder="Meridian"
//                                 className="input w-20"
//                             />

//                             <span className="text-sm">Range:</span>
//                             <input
//                                 name="range"
//                                 value={formData.range}
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 40);
//                                     handleChange({ target: { name: "range", value } });
//                                 }}
//                                 className="input w-20"
//                             />

//                             <span className="text-sm">Township:</span>
//                             <input
//                                 name="township"
//                                 value={formData.township}
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 30);
//                                     handleChange({ target: { name: "township", value } });
//                                 }}
//                                 className="input w-24"
//                             />

//                             <span className="text-sm">Section:</span>
//                             <input
//                                 name="section"
//                                 value={formData.section}
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 40);
//                                     handleChange({ target: { name: "section", value } });
//                                 }}
//                                 className="input w-20"
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {/* FEE */}
//                 <div>
//                     <h3 className="font-semibold">5. Fee</h3>

//                     <div className="flex flex-col">
//                         <label htmlFor="">Fee Amount</label>
//                         <input
//                             name="feeAmount"
//                             value={formData.feeAmount}
//                             onChange={handleChange}
//                             className="input w-40"
//                         />
//                     </div>


//                     <div className="grid grid-cols-2 gap-2 mt-2">
//                         <div className="flex flex-col">
//                             <label htmlFor="">Days (completion)</label>
//                             <input
//                                 name="feeDays1"
//                                 value={formData.feeDays1}
//                                 onChange={handleChange}
//                                 className="input w-40"
//                             />
//                         </div>

//                         <div className="flex flex-col">
//                             <label htmlFor="">Days (not completed)</label>
//                             <input
//                                 name="feeDays2"
//                                 value={formData.feeDays2}
//                                 onChange={handleChange}
//                                 className="input w-40"
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {/* DOWER */}
//                 <div>
//                     <h3 className="font-semibold">9. Dower Consent</h3>

//                     {/* Married */}
//                     <div className="flex items-center gap-4 mt-2">
//                         <span className="text-sm">Are you legally married?</span>

//                         <label className="flex items-center gap-1">
//                             <input
//                                 type="radio"
//                                 name="married"
//                                 value="yes"
//                                 checked={formData.married === "yes"}
//                                 onChange={handleChange}
//                                 className="accent-[#B8860B]"
//                             />
//                             Yes
//                         </label>

//                         <label className="flex items-center gap-1">
//                             <input
//                                 type="radio"
//                                 name="married"
//                                 value="no"
//                                 checked={formData.married === "no"}
//                                 onChange={handleChange}
//                                 className="accent-[#B8860B]"
//                             />
//                             No
//                         </label>
//                     </div>

//                     {/* Resided */}
//                     <div className="flex items-center gap-4 mt-2">
//                         <span className="text-sm">
//                             Have you or your spouse resided on the property?
//                         </span>

//                         <label className="flex items-center gap-1">
//                             <input
//                                 type="radio"
//                                 name="resided"
//                                 value="yes"
//                                 checked={formData.resided === "yes"}
//                                 onChange={handleChange}
//                                 className="accent-[#B8860B]"
//                             />
//                             Yes
//                         </label>

//                         <label className="flex items-center gap-1">
//                             <input
//                                 type="radio"
//                                 name="resided"
//                                 value="no"
//                                 checked={formData.resided === "no"}
//                                 onChange={handleChange}
//                                 className="accent-[#B8860B]"
//                             />
//                             No
//                         </label>
//                     </div>
//                 </div>

//                 {/* CONTACT */}
//                 <div>
//                     <h3 className="font-semibold">12. Contact Information</h3>

//                     <div className="grid grid-cols-2 gap-6">

//                         {/* SELLER 1 */}
//                         <div>
//                             <p className="font-medium mb-2">SELLER</p>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Seller Name</label>
//                                 <input
//                                     name="seller1Name"
//                                     value={formData.seller1Name}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "seller1Name", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1Name?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Street Number</label>
//                                 <input
//                                     name="seller1Streetnum"
//                                     value={formData.seller1Streetnum}
//                                     placeholder="Street Number"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({
//                                             target: { name: "seller1Streetnum", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1Streetnum?.length || 0}/10
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Street</label>
//                                 <input
//                                     name="seller1Street"
//                                     value={formData.seller1Street}
//                                     placeholder="Street"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 60);
//                                         handleChange({
//                                             target: { name: "seller1Street", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1Street?.length || 0}/60
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">City</label>
//                                 <input
//                                     name="seller1City"
//                                     value={formData.seller1City}
//                                     placeholder="City"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "seller1City", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1City?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">State</label>
//                                 <input
//                                     name="seller1State"
//                                     value={formData.seller1State}
//                                     placeholder="State"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 2);
//                                         handleChange({
//                                             target: { name: "seller1State", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1State?.length || 0}/2
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Zip Code</label>
//                                 <input
//                                     name="seller1Zipcode"
//                                     value={formData.seller1Zipcode}
//                                     placeholder="Zip Code"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "seller1Zipcode", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1Zipcode?.length || 0}/80
//                                 </span>
//                             </div>

//                             <div className="grid grid-cols-2 gap-2 mt-2">

//                                 <div className="flex flex-col">
//                                     <label htmlFor="">Phone</label>
//                                     <input
//                                         name="seller1Phone"
//                                         value={formData.seller1Phone}
//                                         placeholder="Phone"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 20);
//                                             handleChange({
//                                                 target: { name: "seller1Phone", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.seller1Phone?.length || 0}/20
//                                     </span>
//                                 </div>


//                                 <div className="flex flex-col">
//                                     <label htmlFor="">Fax</label>
//                                     <input
//                                         name="seller1Fax"
//                                         value="---------------"
//                                         placeholder="Fax"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 20);
//                                             handleChange({
//                                                 target: { name: "seller1Fax", value },
//                                             });
//                                         }}
//                                         className="input"
//                                         disabled
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.seller1Fax?.length || 0}/20
//                                     </span>
//                                 </div>
//                             </div>


//                             <div className="flex flex-col">
//                                 <label htmlFor="">Email</label>
//                                 <input
//                                     name="seller1Email"
//                                     value={formData.seller1Email}
//                                     placeholder="Email"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 60);
//                                         handleChange({
//                                             target: { name: "seller1Email", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller1Email?.length || 0}/60
//                                 </span>
//                             </div>
//                         </div>

//                         {/* SELLER 2 */}
//                         <div>
//                             <p className="font-medium mb-2 invisible">SELLER</p>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Seller Name</label>
//                                 <input
//                                     name="seller2Name"
//                                     value={formData.seller2Name}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "seller2Name", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2Name?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Street Number</label>
//                                 <input
//                                     name="seller2Streetnum"
//                                     value={formData.seller2Streetnum}
//                                     placeholder="Street Number"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({
//                                             target: { name: "seller2Streetnum", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2Streetnum?.length || 0}/10
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Strret</label>
//                                 <input
//                                     name="seller2Street"
//                                     value={formData.seller2Street}
//                                     placeholder="Street"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({
//                                             target: { name: "seller2Street", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2Street?.length || 0}/10
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">City</label>
//                                 <input
//                                     name="seller2City"
//                                     value={formData.seller2City}
//                                     placeholder="City"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 40);
//                                         handleChange({
//                                             target: { name: "seller2City", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2City?.length || 0}/40
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">State</label>
//                                 <input
//                                     name="seller2State"
//                                     value={formData.seller2State}
//                                     placeholder="State"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 2);
//                                         handleChange({
//                                             target: { name: "seller2State", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2State?.length || 0}/2
//                                 </span>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Zip Code</label>
//                                 <input
//                                     name="seller2Zipcode"
//                                     value={formData.seller2Zipcode}
//                                     placeholder="Zip Code"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 10);
//                                         handleChange({
//                                             target: { name: "seller2Zipcode", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2Zipcode?.length || 0}/10
//                                 </span>
//                             </div>

//                             <div className="grid grid-cols-2 gap-2 mt-2">
//                                 <div className="flex flex-col">
//                                     <label htmlFor="">Phone</label>
//                                     <input
//                                         name="seller2Phone"
//                                         value={formData.seller2Phone}
//                                         placeholder="Phone"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 20);
//                                             handleChange({
//                                                 target: { name: "seller2Phone", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.seller2Phone?.length || 0}/20
//                                     </span>
//                                 </div>

//                                 <div className="flex flex-col">
//                                     <label htmlFor="">Fax</label>
//                                     <input
//                                         name="seller2Fax"
//                                         value="---------------"
//                                         placeholder="Fax"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 20);
//                                             handleChange({
//                                                 target: { name: "seller2Fax", value },
//                                             });
//                                         }}
//                                         className="input"
//                                         disabled
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.seller2Fax?.length || 0}/20
//                                     </span>
//                                 </div>
//                             </div>

//                             <div className="flex flex-col">
//                                 <label htmlFor="">Email</label>
//                                 <input
//                                     name="seller2Email"
//                                     value={formData.seller2Email}
//                                     placeholder="Email"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 60);
//                                         handleChange({
//                                             target: { name: "seller2Email", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.seller2Email?.length || 0}/60
//                                 </span>
//                             </div>

//                         </div>

//                     </div>

//                     {/* BROKERAGE */}
//                     <div className="grid grid-cols-2 gap-6 mt-6">

//                         <div>
//                             <p className="font-medium mb-2">BROKERAGE</p>

//                             <input value={formData.brokerageName} className="input" name="brokerageName" onChange={handleChange} />
//                             <input value={formData.brokerageAddress} className="input mt-2" name="brokerageAddress" onChange={handleChange} />

//                             <div className="grid grid-cols-2 gap-2 mt-2">
//                                 <input value={formData.brokeragePhone} className="input" name="brokeragePhone" onChange={handleChange} />
//                                 <input placeholder="Fax" value="---------------" className="input" name="brokerageFax" onChange={handleChange} disabled />
//                             </div>

//                             <input placeholder="Email" value={formData.brokerageEmail} className="input mt-2" name="brokerageEmail" onChange={handleChange} />
//                         </div>

//                         {/* BROKERAGE REP */}
//                         <div>
//                             <p className="font-medium mb-2">BROKERAGE REPRESENTATIVE</p>

//                             <input value={formData.repName} className="input" readOnly />
//                             <input defaultValue="c/o the Brokerage" className="input mt-2" readOnly />

//                             <div className="grid grid-cols-2 gap-2 mt-2">
//                                 <input value={formData.repPhone} className="input" readOnly />
//                                 <input placeholder="Fax" className="input" name="repFax" value="---------------" onChange={handleChange} disabled />
//                             </div>

//                             <input value={formData.repEmail} className="input mt-2" readOnly />
//                         </div>

//                     </div>
//                 </div>


//                 <div>
//                     <h3 className="font-semibold">SIGNATURES</h3>

//                     {/* <div className="flex items-center gap-2 mt-2">
//                         <span>Signed and dated on</span>
//                         <input name="signedDate" type="date" value={formData.signedDate} onChange={handleChange} className="input" />
//                     </div> */}

//                     <div className="grid grid-cols-2 gap-6 mt-4">

//                         {/* LEFT */}
//                         <div>
//                             <input placeholder="Signature of Seller" className="input bg-gray-100" disabled />
//                             <input name="sellerPrint1" value={formData.sellerPrint1} placeholder="Print Name of Seller" className="input mt-2" onChange={handleChange} />

//                             <input placeholder="Signature of Witness" className="input mt-4 bg-gray-100" disabled />
//                             <input name="witnessPrint1" value={formData.witnessPrint1} placeholder="Print Name of Witness" className="input mt-2" onChange={handleChange} />
//                         </div>

//                         {/* RIGHT */}
//                         <div>
//                             <input placeholder="Signature of Seller" className="input bg-gray-100" disabled />
//                             <input name="sellerPrint2" value={formData.sellerPrint2} placeholder="Print Name of Seller" className="input mt-2" onChange={handleChange} />

//                             <input placeholder="Signature of Witness" className="input mt-4 bg-gray-100" disabled />
//                             <input name="witnessPrint2" value={formData.witnessPrint2} placeholder="Print Name of Witness" className="input mt-2" onChange={handleChange} />
//                         </div>

//                     </div>

//                     {/* BROKER REP */}
//                     <div className="mt-4">
//                         <input placeholder="Signature of Brokerage Representative" className="input bg-gray-100" disabled />
//                         <input name="repPrintName" value={formData.repName} placeholder="Print Name of Brokerage Representative" className="input mt-2" />
//                     </div>
//                 </div>


//                 <div className="mt-6">
//                     <h3 className="font-semibold">
//                         NON-OWNER SPOUSE SIGNATURE (when dower rights apply)
//                     </h3>

//                     <div className="grid grid-cols-3 gap-2 mt-2">
//                         <input name="spouseLocation" placeholder="Location" className="input" onChange={handleChange} disabled />
//                         <input name="spouseTime" placeholder="Time" className="input" onChange={handleChange} disabled />
//                         <input name="spouseDate" type="date" className="input" onChange={handleChange} disabled />
//                     </div>

//                     <div className="grid grid-cols-2 gap-4 mt-4">
//                         <input placeholder="Non-Owner Spouse Signature" className="input bg-gray-100" disabled />
//                         <input name="spouseName" value={formData.spouseName} placeholder="Spouse Name (print)" className="input" onChange={handleChange} />

//                         <input placeholder="Witness Signature" className="input bg-gray-100" disabled />
//                         <input name="spouseWitnessName" value={formData.spouseWitnessName} placeholder="Witness Name (print)" className="input" onChange={handleChange} />
//                     </div>
//                 </div>

//                 {/* BUTTONS */}
//                 {isAdmin && (
//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
//                         {/* Party Docs List */}
//                         <button
//                             type="button"
//                             onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//                             className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
//                         >
//                             Party Docs List
//                         </button>

//                         {/* Save */}
//                         <button
//                             type="button"
//                             onClick={(e) => handleSubmit(e, false)}
//                             className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//                         >
//                             Save
//                         </button>
//                     </div>
//                 )}

//             </form>
//         </div>
//     );