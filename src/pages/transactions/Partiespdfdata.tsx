import {
    FileText,
    ChevronDown,
    CheckCircle2,
    Clock3,
    ShieldCheck,
    ShieldAlert,
    UserRound,
    CreditCard,
    ScanFace,
    Image as ImageIcon,
    CalendarDays,
    Globe2,
    MapPin,
    Hash,
    RefreshCw,
    ExternalLink,
    Download,
    AlertTriangle,
    Search,
    Shield,
} from "lucide-react";

import {
    useEffect,
    useLayoutEffect,
    useState,
    useRef,
} from "react";

import {
    useParams,
    useNavigate,
} from "react-router-dom";

import DocumentCard from "./DocumentCard";
import PreviewModal from "./PreviewModal";
import toast from "react-hot-toast";
import axios from "axios";

import Portal from "../../components/Portal";

// const API_BASE_URL = (
//     import.meta.env.VITE_API_URL ||
//     window.location.origin
// ).replace(/\/+$/, "");
const API_BASE_URL = "https://www.realtorparth.ca"

/* ============================================================
   TYPES
============================================================ */

interface SignerStatus {
    role: string;
    signed: boolean;

    email?: string;
    name?: string;

    recipientId?: string;
    routingOrder?: string;
    clientUserId?: string;
}

interface DocItem {
    name: string;
    key?: string;
    status?: "Filled" | "Not Filled";

    envelopeId?: string;

    signingStatus?: {
        completed: number;
        total: number;
        allSigned: boolean;
        signers: SignerStatus[];
    };
}

/* ============================================================
   IDENTITY VERIFICATION TYPES
============================================================ */

interface DocumentVerificationStatus {
    uploaded?: boolean;
    verified?: boolean;
    confidence?: number;
    verifiedAt?: string | null;
}

interface ExtractedDocumentData {
    documentType?: string;

    fullName?: string;
    firstName?: string;
    lastName?: string;

    documentNumber?: string;

    dateOfBirth?: string;
    issueDate?: string;
    expiryDate?: string;

    nationality?: string;

    issuingCountry?: string;
    issuingProvince?: string;

    address?: string;

    sex?: string;
    placeOfBirth?: string;

    class?: string;
    restrictions?: string;

    raw?: any;
}

interface SelfieComparison {
    documentNumberMatch?: boolean;
    nameMatch?: boolean;
    dateOfBirthMatch?: boolean;
    expiryDateMatch?: boolean;
    documentTypeMatch?: boolean;
    issuingCountryMatch?: boolean;
    nationalityMatch?: boolean;
    faceMatch?: boolean;
}

interface SelfieVerification {
    selfieImage?: string;

    uploaded?: boolean;
    verified?: boolean;

    documentType?: "license" | "passport" | null;

    faceDetected?: boolean;
    documentDetected?: boolean;
    documentHeld?: boolean;

    documentTypeMatches?: boolean;
    documentDataMatches?: boolean;

    faceVisuallyConsistent?: boolean;
    imageQualityGood?: boolean;

    confidence?: number;

    extractedDocumentData?: ExtractedDocumentData;

    comparison?: SelfieComparison;

    verifiedAt?: string | null;
}

interface IdentityVerification {
    status?:
        | "pending"
        | "document_verified"
        | "selfie_pending"
        | "verified"
        | "failed";

    documents?: {
        license?: DocumentVerificationStatus;
        passport?: DocumentVerificationStatus;
    };

    selfie?: SelfieVerification;

    failureReason?: string;

    verifiedAt?: string | null;
}

interface PartyIdentityData {
    license?: ExtractedDocumentData;
    passport?: ExtractedDocumentData;
}

interface PartyData {
    licenseImage?: string;
    passportImage?: string;

    identityData?: PartyIdentityData;

    identityVerification?: IdentityVerification;
}

/* ============================================================
   AML / DILISENSE TYPES
============================================================ */

/*
 * These are application-side AML fields.
 *
 * The backend can populate these from the AML provider.
 *
 * They intentionally remain optional so the admin does not
 * break if the provider returns only part of the information.
 */

interface AmlHit {
    name?: string;
    matchType?: string;
    category?: string;
    source?: string;
    status?: string;
    score?: number;
    details?: string;
}

interface AmlScreening {
    required?: boolean;

    status?:
        | "not_required"
        | "pending"
        | "processing"
        | "screened"
        | "completed"
        | "matched"
        | "hits_found"
        | "failed"
        | string;

    provider?: string;

    requestId?: string;

    screeningId?: string;

    searchedName?: string;

    searchedDob?: string;

    searchedGender?: string;

    totalHits?: number;

    matched?: boolean;

    matchFound?: boolean;

    result?: string;

    riskLevel?: string;

    screenedAt?: string | null;

    completedAt?: string | null;

    generatedAt?: string | null;

    error?: string;

    hits?: AmlHit[];

    reportAvailable?: boolean;

    reportUrl?: string;

    reportPdf?: string;
}

/*
 * Keep DiliSense report information because your current
 * backend stores the PDF in dilisenseReport.
 */

interface DiliSenseReport {
    generated?: boolean;
    status?:
        | "not_required"
        | "pending"
        | "generated"
        | "failed"
        | string;
    triggeredBy?: string[];
    searchedName?: string;
    searchedDob?: string;
    searchedGender?: string;
    generatedAt?: string | null;
    error?: string;
    /*
     * Report URL generated/provided by the backend.
     * Optional because the frontend can fall back
     * to the DiliSense report API endpoint.
     */
    reportUrl?: string;
    /*
     * Optional AML information if backend starts returning it
     * inside dilisenseReport.
     */
    provider?: string;
    requestId?: string;
    screeningId?: string;
    totalHits?: number;
    matched?: boolean;
    matchFound?: boolean;
    result?: string;
    riskLevel?: string;
    screenedAt?: string | null;
    completedAt?: string | null;
    hits?: AmlHit[];
    reportAvailable?: boolean;
}

/* ============================================================
   CLIENT FINTRAC TYPES
============================================================ */

interface ClientFintracData {
    clientPoliticallyExposed?: "yes" | "no" | "";

    clientFamilyGovernment?: "yes" | "no" | "";

    clientThirdParty?: "yes" | "no" | "";

    dilisenseReport?: DiliSenseReport | null;

    /*
     * New preferred AML field.
     *
     * If your backend stores AML directly here, the admin
     * will use this.
     */
    amlScreening?: AmlScreening | null;

    /*
     * Alternative naming supported for compatibility.
     */
    aml?: AmlScreening | null;
}

/* ============================================================
   DATA
============================================================ */

const generalDocs: DocItem[] = [
    {
        name: "FINTRAC - Individual Identification Information Record Form",
        key: "fintrac",
    },
    {
        name: "FINTRAC - Politically Exposed Person Checklist Form",
        key: "pep",
    },
    {
        name: "Consumer Relationships Guide (Print Friendly)",
        key: "crg",
    },
];

const buyingDocsDefault: DocItem[] = [
    {
        name: "Exclusive Buyer Representation Agreement (Designated Agency)",
        key: "EBRADA",
    },
    {
        name: "Exclusive Buyer Representation Agreement Amendment",
        key: "EBRAA",
    },
    {
        name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)",
        key: "EBRATDA",
    },
    {
        name: "Residential Purchase Contract",
        key: "RPC",
    },
];

const sellingDocsDefault: DocItem[] = [
    {
        name: "Seller Customer Status Acknowledgment and Fee Agreement",
        key: "SCSAAFA",
    },
    {
        name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing",
        key: "IDMMGOL",
    },
    {
        name: "Exclusive Seller Representation Agreement Amendment",
        key: "ESRAA",
    },
];

/* ============================================================
   STATUS BADGE
============================================================ */

const StatusBadge = ({
    status,
}: {
    status: string;
}) => {
    const isFilled =
        status === "Filled";

    return (
        <div
            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${
                isFilled
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-yellow-50 text-red-700 border-red-200"
            }`}
        >
            <span
                className={`w-2 h-2 rounded-full ${
                    isFilled
                        ? "bg-green-500"
                        : "bg-red-500"
                }`}
            />

            {status}
        </div>
    );
};

/* ============================================================
   SIGNATURE STATUS
============================================================ */

const SignatureStatus = ({
    doc,
    partyId,
}: {
    doc: DocItem;
    partyId: string;
}) => {
    const signingStatus =
        doc.signingStatus;

    const [open, setOpen] =
        useState(false);

    const badgeRef =
        useRef<HTMLDivElement>(null);

    const popupRef =
        useRef<HTMLDivElement>(null);

    const closeTimeout =
        useRef<ReturnType<typeof setTimeout> | null>(
            null
        );

    const [popupPos, setPopupPos] =
        useState({
            top: 0,
            left: 0,
        });

    if (!signingStatus) {
        return null;
    }

    const showPopup = () => {
        cancelClose();
        setOpen(true);
    };

    const scheduleClose = () => {
        closeTimeout.current =
            setTimeout(() => {
                setOpen(false);
            }, 250);
    };

    const cancelClose = () => {
        if (closeTimeout.current) {
            clearTimeout(
                closeTimeout.current
            );

            closeTimeout.current = null;
        }
    };

    useLayoutEffect(() => {
        if (!open) return;
        if (!badgeRef.current) return;
        if (!popupRef.current) return;

        const rect =
            badgeRef.current.getBoundingClientRect();

        const popupRect =
            popupRef.current.getBoundingClientRect();

        const popupHeight =
            popupRect.height;

        const popupWidth =
            popupRect.width;

        let left = rect.left;

        if (
            left + popupWidth >
            window.innerWidth - 10
        ) {
            left =
                window.innerWidth -
                popupWidth -
                10;
        }

        if (left < 10) {
            left = 10;
        }

        const openUp =
            window.innerHeight -
                rect.bottom <
            popupHeight + 16;

        let top = openUp
            ? rect.top -
              popupHeight -
              4
            : rect.bottom + 4;

        if (top < 10) {
            top = 10;
        }

        if (
            top + popupHeight >
            window.innerHeight - 10
        ) {
            top =
                window.innerHeight -
                popupHeight -
                10;
        }

        setPopupPos({
            left,
            top,
        });
    }, [open]);

    const resendReminder = async (
        signer: SignerStatus
    ) => {
        try {
            if (!partyId) {
                toast.error(
                    "Party ID not found."
                );
                return;
            }

            if (!signer.recipientId) {
                toast.error(
                    "Recipient ID not found."
                );
                return;
            }

            const res =
                await fetch(`${API_BASE_URL}/api/docusign/remind-signer`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type":
                                "application/json",
                        },
                        body: JSON.stringify({
                            partyId,
                            documentType:
                                doc.key,
                            recipientId:
                                signer.recipientId,
                        }),
                    }
                );

            const data =
                await res.json();

            if (!res.ok) {
                throw new Error(
                    data.message ||
                        "Failed to send reminder."
                );
            }

            toast.success(
                data.message ||
                    "Reminder email sent successfully."
            );
        } catch (err: any) {
            console.error(err);

            toast.error(
                err.message ||
                    "Unable to send reminder."
            );
        }
    };

    return (
        <div
            ref={badgeRef}
            onMouseEnter={() => {
                cancelClose();
                showPopup();
            }}
            onMouseLeave={
                scheduleClose
            }
            className="inline-block"
        >
            <button
                type="button"
                className="
                    flex items-center gap-2
                    px-3 py-2
                    rounded-xl
                    bg-slate-50
                    border border-slate-200
                    hover:bg-white
                    transition-all
                "
            >
                <span className="text-sm font-semibold text-gray-700">
                    {
                        signingStatus.completed
                    }
                    /
                    {
                        signingStatus.total
                    }{" "}
                    Signed
                </span>

                <ChevronDown className="w-4 h-4 text-gray-500" />
            </button>

            {open && (
                <Portal>
                    <div
                        ref={popupRef}
                        onMouseEnter={
                            cancelClose
                        }
                        onMouseLeave={
                            scheduleClose
                        }
                        style={{
                            position:
                                "fixed",
                            top: popupPos.top,
                            left: popupPos.left,
                            zIndex: 99999,
                        }}
                        className="
                            w-80
                            rounded-2xl
                            border border-gray-200
                            bg-white
                            shadow-2xl
                            p-5
                        "
                    >
                        <div className="flex items-center justify-between mb-5">
                            <h4 className="font-semibold text-gray-800">
                                Signature Progress
                            </h4>

                            <span className="font-bold text-[#B8860B]">
                                {
                                    signingStatus.completed
                                }
                                /
                                {
                                    signingStatus.total
                                }
                            </span>
                        </div>

                        <div className="space-y-3">
                            {signingStatus.signers.map(
                                (
                                    signer
                                ) => (
                                    <div
                                        key={
                                            signer.role
                                        }
                                        className="
                                            rounded-xl
                                            border
                                            border-gray-200
                                            p-3
                                        "
                                    >
                                        <div className="flex justify-between items-start gap-3">
                                            <div className="flex gap-3">
                                                {signer.signed ? (
                                                    <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
                                                ) : (
                                                    <Clock3 className="w-5 h-5 text-yellow-500 mt-0.5" />
                                                )}

                                                <div>
                                                    <div className="font-medium text-sm">
                                                        {
                                                            signer.role
                                                        }
                                                    </div>

                                                    {signer.name && (
                                                        <div className="text-xs text-gray-600">
                                                            {
                                                                signer.name
                                                            }
                                                        </div>
                                                    )}

                                                    {signer.email && (
                                                        <div className="text-xs text-gray-500 break-all">
                                                            {
                                                                signer.email
                                                            }
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <span
                                                className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                                    signer.signed
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {signer.signed
                                                    ? "Signed"
                                                    : "Pending"}
                                            </span>
                                        </div>

                                        {!signer.signed &&
                                            (signer.recipientId ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        resendReminder(
                                                            signer
                                                        )
                                                    }
                                                    className="
                                                        mt-3
                                                        w-full
                                                        rounded-lg
                                                        bg-blue-600
                                                        hover:bg-blue-700
                                                        text-white
                                                        text-xs
                                                        font-semibold
                                                        py-2
                                                        transition
                                                    "
                                                >
                                                    Send Reminder
                                                </button>
                                            ) : (
                                                <div
                                                    className="
                                                        mt-3
                                                        rounded-lg
                                                        border
                                                        border-amber-200
                                                        bg-amber-50
                                                        px-3
                                                        py-2
                                                        text-center
                                                        text-xs
                                                        font-medium
                                                        text-amber-700
                                                    "
                                                >
                                                    You haven't sent this document for signature yet.
                                                </div>
                                            ))}
                                    </div>
                                )
                            )}
                        </div>

                        <div className="mt-5">
                            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-green-500"
                                    style={{
                                        width: `${
                                            (signingStatus.completed /
                                                Math.max(
                                                    signingStatus.total,
                                                    1
                                                )) *
                                            100
                                        }%`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </Portal>
            )}
        </div>
    );
};

/* ============================================================
   VERIFICATION HELPERS
============================================================ */

const formatDate = (
    value?: string | null
) => {
    if (!value) return "-";

    try {
        const date =
            new Date(value);

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return value;
        }

        return date.toLocaleString();
    } catch {
        return value;
    }
};

/* ============================================================
   VERIFICATION PILL
============================================================ */

const VerificationPill = ({
    value,
    trueText = "Verified",
    falseText = "Not Verified",
}: {
    value?: boolean;
    trueText?: string;
    falseText?: string;
}) => {
    const passed =
        value === true;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                passed
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
            }`}
        >
            {passed ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
            )}

            {passed
                ? trueText
                : falseText}
        </span>
    );
};

/* ============================================================
   INFO ROW
============================================================ */

const InfoRow = ({
    icon,
    label,
    value,
}: {
    icon?: React.ReactNode;
    label: string;
    value?: React.ReactNode;
}) => {
    return (
        <div
            className="
                flex
                flex-col
                sm:flex-row
                sm:items-start
                gap-2
                py-2.5
                border-b
                border-gray-100
                last:border-b-0
            "
        >
            <div className="flex items-center gap-2 sm:w-44 flex-shrink-0">
                {icon && (
                    <span className="text-gray-400">
                        {icon}
                    </span>
                )}

                <span className="text-xs font-semibold text-gray-500">
                    {label}
                </span>
            </div>

            <div className="text-sm font-medium text-gray-800 break-words min-w-0">
                {value || "-"}
            </div>
        </div>
    );
};

/* ============================================================
   VERIFICATION SECTION
============================================================ */

const VerificationSection = ({
    title,
    icon,
    children,
}: {
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
}) => {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
                <div className="w-9 h-9 rounded-xl bg-[#B8860B]/10 flex items-center justify-center text-[#B8860B]">
                    {icon}
                </div>

                <h3 className="font-bold text-gray-800">
                    {title}
                </h3>
            </div>

            <div className="p-5">
                {children}
            </div>
        </div>
    );
};

/* ============================================================
   DOCUMENT VERIFICATION PANEL
============================================================ */

const DocumentVerificationPanel = ({
    title,
    type,
    verification,
    data,
}: {
    title: string;
    type: "license" | "passport";
    verification?: DocumentVerificationStatus;
    data?: ExtractedDocumentData;
}) => {
    const verified =
        verification?.verified === true;

    return (
        <VerificationSection
            title={`${title} Verification`}
            icon={
                <CreditCard className="w-5 h-5" />
            }
        >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Document Type
                    </div>

                    <div className="mt-1 text-base font-bold text-gray-800">
                        {type ===
                        "license"
                            ? "Driving Licence"
                            : "Passport"}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                            verified
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                        {verified ? (
                            <CheckCircle2 className="w-4 h-4" />
                        ) : (
                            <ShieldAlert className="w-4 h-4" />
                        )}

                        {verified
                            ? "AI Verified"
                            : "Not Verified"}
                    </span>

                    {verification?.uploaded && (
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                            Uploaded
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <InfoRow
                    icon={
                        <ShieldCheck className="w-4 h-4" />
                    }
                    label="AI Confidence"
                    value={
                        verification?.confidence !==
                        undefined
                            ? `${verification.confidence}%`
                            : "-"
                    }
                />

                <InfoRow
                    icon={
                        <CalendarDays className="w-4 h-4" />
                    }
                    label="Verified At"
                    value={formatDate(
                        verification?.verifiedAt
                    )}
                />

                <InfoRow
                    icon={
                        <UserRound className="w-4 h-4" />
                    }
                    label="Full Name"
                    value={
                        data?.fullName
                    }
                />

                <InfoRow
                    icon={
                        <Hash className="w-4 h-4" />
                    }
                    label="Document Number"
                    value={
                        data?.documentNumber
                    }
                />

                <InfoRow
                    icon={
                        <CalendarDays className="w-4 h-4" />
                    }
                    label="Date of Birth"
                    value={
                        data?.dateOfBirth
                    }
                />

                <InfoRow
                    icon={
                        <CalendarDays className="w-4 h-4" />
                    }
                    label="Issue Date"
                    value={
                        data?.issueDate
                    }
                />

                <InfoRow
                    icon={
                        <CalendarDays className="w-4 h-4" />
                    }
                    label="Expiry Date"
                    value={
                        data?.expiryDate
                    }
                />

                <InfoRow
                    icon={
                        <Globe2 className="w-4 h-4" />
                    }
                    label="Nationality"
                    value={
                        data?.nationality
                    }
                />

                <InfoRow
                    icon={
                        <Globe2 className="w-4 h-4" />
                    }
                    label="Issuing Country"
                    value={
                        data?.issuingCountry
                    }
                />

                {type ===
                    "license" && (
                    <InfoRow
                        icon={
                            <MapPin className="w-4 h-4" />
                        }
                        label="Issuing Province"
                        value={
                            data?.issuingProvince
                        }
                    />
                )}

                <InfoRow
                    label="Sex"
                    value={
                        data?.sex
                    }
                />

                <InfoRow
                    label="Place of Birth"
                    value={
                        data?.placeOfBirth
                    }
                />

                {type ===
                    "license" && (
                    <>
                        <InfoRow
                            label="Class"
                            value={
                                data?.class
                            }
                        />

                        <InfoRow
                            label="Restrictions"
                            value={
                                data?.restrictions
                            }
                        />
                    </>
                )}

                <InfoRow
                    icon={
                        <MapPin className="w-4 h-4" />
                    }
                    label="Address"
                    value={
                        data?.address
                    }
                />
            </div>
        </VerificationSection>
    );
};

/* ============================================================
   SELFIE VERIFICATION PANEL
============================================================ */

const SelfieVerificationPanel = ({
    selfie,
}: {
    selfie?: SelfieVerification;
}) => {
    if (!selfie) {
        return (
            <VerificationSection
                title="Selfie Verification"
                icon={
                    <ScanFace className="w-5 h-5" />
                }
            >
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
                    <ScanFace className="w-10 h-10 mx-auto text-gray-300" />

                    <p className="mt-3 text-sm font-semibold text-gray-600">
                        No selfie verification has been submitted yet.
                    </p>
                </div>
            </VerificationSection>
        );
    }

    const verified =
        selfie.verified === true;

    const comparison =
        selfie.comparison || {};

    return (
        <VerificationSection
            title="Selfie Verification"
            icon={
                <ScanFace className="w-5 h-5" />
            }
        >
            <div className="space-y-6">

                {selfie.selfieImage ? (
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <div>
                                <h4 className="font-bold text-gray-800">
                                    Submitted Selfie
                                </h4>

                                <p className="text-xs text-gray-500 mt-1">
                                    Actual selfie stored during identity verification.
                                </p>
                            </div>

                            <ImageIcon className="w-5 h-5 text-gray-400" />
                        </div>

                        <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white flex justify-center">
                            <img
                                src={
                                    selfie.selfieImage
                                }
                                alt="Submitted identity verification selfie"
                                className="
                                    max-h-[500px]
                                    w-full
                                    object-contain
                                    bg-gray-100
                                "
                            />
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                        <ImageIcon className="w-10 h-10 mx-auto text-gray-300" />

                        <p className="mt-3 text-sm font-semibold text-gray-600">
                            Selfie image is not available.
                        </p>
                    </div>
                )}

                <div
                    className={`rounded-2xl border p-5 ${
                        verified
                            ? "border-green-200 bg-green-50"
                            : "border-red-200 bg-red-50"
                    }`}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                        <div className="flex items-center gap-3">

                            {verified ? (
                                <CheckCircle2 className="w-7 h-7 text-green-600" />
                            ) : (
                                <ShieldAlert className="w-7 h-7 text-red-600" />
                            )}

                            <div>
                                <h4
                                    className={`font-bold ${
                                        verified
                                            ? "text-green-800"
                                            : "text-red-800"
                                    }`}
                                >
                                    {verified
                                        ? "Selfie Verified"
                                        : "Selfie Verification Failed"}
                                </h4>

                                <p className="text-xs text-gray-600 mt-1">
                                    {selfie.documentType ===
                                    "license"
                                        ? "Verified against Driving Licence"
                                        : selfie.documentType ===
                                          "passport"
                                        ? "Verified against Passport"
                                        : "Verification document not selected"}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-bold text-gray-700">
                                Confidence:{" "}
                                {selfie.confidence ??
                                    0}
                                %
                            </span>

                            {selfie.verifiedAt && (
                                <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold text-gray-600">
                                    {formatDate(
                                        selfie.verifiedAt
                                    )}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-3">
                        Verification Checks
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Face Detected
                            </div>

                            <VerificationPill
                                value={
                                    selfie.faceDetected
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Detected
                            </div>

                            <VerificationPill
                                value={
                                    selfie.documentDetected
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Held
                            </div>

                            <VerificationPill
                                value={
                                    selfie.documentHeld
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Type
                            </div>

                            <VerificationPill
                                value={
                                    selfie.documentTypeMatches
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Data
                            </div>

                            <VerificationPill
                                value={
                                    selfie.documentDataMatches
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Face Consistency
                            </div>

                            <VerificationPill
                                value={
                                    selfie.faceVisuallyConsistent
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Image Quality
                            </div>

                            <VerificationPill
                                value={
                                    selfie.imageQualityGood
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Submitted
                            </div>

                            <VerificationPill
                                value={
                                    selfie.uploaded
                                }
                                trueText="Yes"
                                falseText="No"
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                    <h4 className="text-sm font-bold text-gray-800 mb-4">
                        Document Used for Selfie
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <InfoRow
                            label="Document Type"
                            value={
                                selfie.documentType ===
                                "license"
                                    ? "Driving Licence"
                                    : selfie.documentType ===
                                      "passport"
                                    ? "Passport"
                                    : "-"
                            }
                        />

                        <InfoRow
                            label="Selfie Confidence"
                            value={`${selfie.confidence ?? 0}%`}
                        />
                    </div>
                </div>

                <div>
                    <h4 className="text-sm font-bold text-gray-800 mb-3">
                        Document Comparison
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Number
                            </div>

                            <VerificationPill
                                value={
                                    comparison.documentNumberMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Name
                            </div>

                            <VerificationPill
                                value={
                                    comparison.nameMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Date of Birth
                            </div>

                            <VerificationPill
                                value={
                                    comparison.dateOfBirthMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Expiry Date
                            </div>

                            <VerificationPill
                                value={
                                    comparison.expiryDateMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Document Type
                            </div>

                            <VerificationPill
                                value={
                                    comparison.documentTypeMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Issuing Country
                            </div>

                            <VerificationPill
                                value={
                                    comparison.issuingCountryMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Nationality
                            </div>

                            <VerificationPill
                                value={
                                    comparison.nationalityMatch
                                }
                            />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-3">
                            <div className="text-xs text-gray-500 mb-2">
                                Face Match
                            </div>

                            <VerificationPill
                                value={
                                    comparison.faceMatch
                                }
                            />
                        </div>
                    </div>
                </div>

                {selfie.extractedDocumentData && (
                    <div className="rounded-2xl border border-gray-200 overflow-hidden">

                        <div className="px-5 py-4 bg-gray-50 border-b border-gray-200">

                            <h4 className="font-bold text-gray-800">
                                OCR Data From Document in Selfie
                            </h4>

                            <p className="text-xs text-gray-500 mt-1">
                                Information detected from the physical document visible in the submitted selfie.
                            </p>

                        </div>

                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6">

                            <InfoRow
                                label="Document Type"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .documentType
                                }
                            />

                            <InfoRow
                                label="Full Name"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .fullName
                                }
                            />

                            <InfoRow
                                label="Document Number"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .documentNumber
                                }
                            />

                            <InfoRow
                                label="Date of Birth"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .dateOfBirth
                                }
                            />

                            <InfoRow
                                label="Issue Date"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .issueDate
                                }
                            />

                            <InfoRow
                                label="Expiry Date"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .expiryDate
                                }
                            />

                            <InfoRow
                                label="Nationality"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .nationality
                                }
                            />

                            <InfoRow
                                label="Issuing Country"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .issuingCountry
                                }
                            />

                            <InfoRow
                                label="Issuing Province"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .issuingProvince
                                }
                            />

                            <InfoRow
                                label="Sex"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .sex
                                }
                            />

                            <InfoRow
                                label="Place of Birth"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .placeOfBirth
                                }
                            />

                            <InfoRow
                                label="Class"
                                value={
                                    selfie
                                        .extractedDocumentData
                                        .class
                                }
                            />
                        </div>
                    </div>
                )}
            </div>
        </VerificationSection>
    );
};

/* ============================================================
   SAFE API HELPER
============================================================ */

const fetchJson = async (
    endpoint: string,
    options?: RequestInit
): Promise<any> => {
    const response = await fetch(
        endpoint,
        options
    );

    const contentType =
        response.headers.get("content-type") || "";

    const text = await response.text();

    let data: any = null;

    if (text.trim()) {
        try {
            data = JSON.parse(text);
        } catch {
            if (!response.ok) {
                throw new Error(
                    `${endpoint} returned HTTP ${response.status}`
                );
            }

            throw new Error(
                `${endpoint} returned a non-JSON response`
            );
        }
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
                `Request failed with HTTP ${response.status}`
        );
    }

    if (
        !contentType.includes("application/json") &&
        data === null
    ) {
        throw new Error(
            `${endpoint} returned an empty/non-JSON response`
        );
    }

    return data;
};

const getFintracAmlTriggers = (
    data?: ClientFintracData | null
): string[] => {
    if (!data) {
        return [];
    }

    const triggers: string[] = [];

    if (
        String(
            data.clientPoliticallyExposed || ""
        ).toLowerCase() === "yes"
    ) {
        triggers.push(
            "politicallyExposed"
        );
    }

    if (
        String(
            data.clientFamilyGovernment || ""
        ).toLowerCase() === "yes"
    ) {
        triggers.push(
            "familyPoliticallyExposed"
        );
    }

    if (
        String(
            data.clientThirdParty || ""
        ).toLowerCase() === "yes"
    ) {
        triggers.push(
            "thirdPartyConducted"
        );
    }

    return triggers;
};

const normalizeClientFintracData = (
    ...sources: any[]
): ClientFintracData | null => {
    const candidates: any[] = [];

    const addCandidate = (value: any) => {
        if (!value) return;

        candidates.push(value);

        if (value.data) {
            candidates.push(value.data);
        }

        if (value.fintrac) {
            candidates.push(value.fintrac);
        }

        if (value.clientFintrac) {
            candidates.push(value.clientFintrac);
        }

        if (value.clientFINTRAC) {
            candidates.push(value.clientFINTRAC);
        }

        if (value.fintracData) {
            candidates.push(value.fintracData);
        }
    };

    sources.forEach(addCandidate);

    const readValue = (
        keys: string[]
    ): any => {
        for (const candidate of candidates) {
            for (const key of keys) {
                const value =
                    candidate?.[key];

                if (
                    value !== undefined &&
                    value !== null &&
                    value !== ""
                ) {
                    return value;
                }
            }
        }

        return "";
    };

    const politicallyExposed =
        String(
            readValue([
                "clientPoliticallyExposed",
                "politicallyExposed",
                "politicallyExposedIndividual",
                "politically_exposed",
                "isPoliticallyExposed",
            ])
        ).toLowerCase();

    const familyGovernment =
        String(
            readValue([
                "clientFamilyGovernment",
                "familyPoliticallyExposed",
                "familyGovernment",
                "familyMemberGovernment",
                "familyPoliticallyExposedIndividual",
                "isFamilyPoliticallyExposed",
            ])
        ).toLowerCase();

    const thirdParty =
        String(
            readValue([
                "clientThirdParty",
                "thirdPartyConducted",
                "thirdParty",
                "actingOnBehalfOfThirdParty",
                "isThirdParty",
            ])
        ).toLowerCase();

    const hasAnyAnswer =
        Boolean(
            politicallyExposed ||
            familyGovernment ||
            thirdParty
        );

    if (!hasAnyAnswer) {
        return null;
    }

    const normalizeYesNo = (
        value: string
    ): "yes" | "no" | "" => {
        if (
            value === "yes" ||
            value === "true" ||
            value === "1"
        ) {
            return "yes";
        }

        if (
            value === "no" ||
            value === "false" ||
            value === "0"
        ) {
            return "no";
        }

        return "";
    };

    return {
        clientPoliticallyExposed:
            normalizeYesNo(
                politicallyExposed
            ),

        clientFamilyGovernment:
            normalizeYesNo(
                familyGovernment
            ),

        clientThirdParty:
            normalizeYesNo(
                thirdParty
            ),

        /*
         * Preserve AML fields when the dedicated client endpoint
         * actually returned them.
         */
        dilisenseReport:
            candidates.find(
                (candidate) =>
                    candidate?.dilisenseReport
            )?.dilisenseReport ||
            null,

        amlScreening:
            candidates.find(
                (candidate) =>
                    candidate?.amlScreening
            )?.amlScreening ||
            null,

        aml:
            candidates.find(
                (candidate) =>
                    candidate?.aml
            )?.aml ||
            null,
    };
};

const normalizeAmlStatus = (
    screening?: AmlScreening | null,
    report?: DiliSenseReport | null,
    amlRequired = false
): string => {
    const screeningStatus =
        String(
            screening?.status || ""
        ).trim().toLowerCase();

    const reportStatus =
        String(
            report?.status || ""
        ).trim().toLowerCase();

    /*
     * A generated flag is enough to identify a completed
     * DiliSense report even if an older backend response
     * does not contain status: "generated".
     */
    if (
        report?.generated === true ||
        reportStatus === "generated"
    ) {
        return "generated";
    }

    if (screeningStatus) {
        return screeningStatus;
    }

    if (reportStatus) {
        return reportStatus;
    }

    /*
     * Most important fallback:
     *
     * FINTRAC says YES -> AML is required.
     * If the provider record has not arrived yet, show
     * Pending instead of incorrectly showing Not Required.
     */
    return amlRequired
        ? "pending"
        : "not_required";
};

/* ============================================================
   AML STATUS HELPERS
============================================================ */

const getAmlStatusLabel = (
    status?: string
) => {
    switch (
        String(status || "").toLowerCase()
    ) {
        case "generated":
            return "Report Generated";

        case "screened":
            return "Screening Completed";

        case "completed":
            return "Screening Completed";

        case "matched":
            return "Potential Match Found";

        case "hits_found":
            return "Potential Matches Found";

        case "processing":
            return "Screening Processing";

        case "pending":
            return "Screening Pending";

        case "failed":
            return "Screening Failed";

        case "not_required":
            return "Not Required";

        default:
            return status || "Unknown";
    }
};

const isAmlCompleted = (
    screening?: AmlScreening | null,
    report?: DiliSenseReport | null
) => {
    const status =
        String(
            screening?.status ||
                report?.status ||
                ""
        ).toLowerCase();

    return (
        status === "screened" ||
        status === "completed" ||
        status === "generated" ||
        status === "matched" ||
        status === "hits_found" ||
        report?.generated === true
    );
};

const getAmlHitCount = (
    screening?: AmlScreening | null,
    report?: DiliSenseReport | null
) => {
    if (
        typeof screening?.totalHits ===
        "number"
    ) {
        return screening.totalHits;
    }

    if (
        typeof report?.totalHits ===
        "number"
    ) {
        return report.totalHits;
    }

    if (
        Array.isArray(
            screening?.hits
        )
    ) {
        return screening.hits.length;
    }

    if (
        Array.isArray(report?.hits)
    ) {
        return report.hits.length;
    }

    return 0;
};

/* ============================================================
   AML SCREENING PANEL
============================================================ */

const AmlScreeningPanel = ({
    screening,
    report,
    partyId,
    fintracTriggers = [],
    onRegenerateReport,
    regeneratingAmlReport = false,
}: {
    screening?: AmlScreening | null;
    report?: DiliSenseReport | null;
    partyId?: string;
    fintracTriggers?: string[];
    onRegenerateReport?: () => void;
    regeneratingAmlReport?: boolean;
}) => {
    /*
     * Support both:
     *
     * clientFintrac.amlScreening
     *
     * and:
     *
     * clientFintrac.aml
     *
     * and existing:
     *
     * clientFintrac.dilisenseReport
     */

    const requiredByFintrac =
        fintracTriggers.length > 0;

    const effectiveStatus =
        normalizeAmlStatus(
            screening,
            report,
            requiredByFintrac
        );

    const status =
        String(
            effectiveStatus
        ).toLowerCase();

    const required =
        requiredByFintrac ||
        screening?.required === true ||
        Boolean(
            report?.triggeredBy &&
            report.triggeredBy.length > 0
        ) ||
        Boolean(
            report?.generated === true
        ) ||
        status !==
            "not_required";

    const completed =
        isAmlCompleted(
            screening,
            report
        );

    const failed =
        status ===
        "failed";

    const pending =
        status ===
            "pending" ||
        status ===
            "processing";

    const hitCount =
        getAmlHitCount(
            screening,
            report
        );

    const matchFound =
        screening?.matched === true ||
        screening?.matchFound === true ||
        report?.matched === true ||
        report?.matchFound === true ||
        hitCount > 0;

    const rawSearchedName =
        screening?.searchedName ||
        report?.searchedName ||
        "";

    /*
     * DiliSense/provider responses from some older flows may contain
     * the complete search syntax instead of only the person's name,
     * for example:
     *
     *   name: DHRUVIT H SONI - entityType: INDIVIDUAL - dob: ...
     *
     * The admin UI should show only the actual searched name.
     */
    const searchedName = String(
        rawSearchedName || ""
    )
        .replace(/^\s*name\s*:\s*/i, "")
        .split(/\s+-\s+(?:entityType|dob|gender|fuzzy(?:[_ ]search)?|entity)/i)[0]
        .trim();

    const searchedDob =
        screening?.searchedDob ||
        report?.searchedDob ||
        "";

    const searchedGender =
        screening?.searchedGender ||
        report?.searchedGender ||
        "";

    const generatedAt =
        screening?.completedAt ||
        screening?.screenedAt ||
        screening?.generatedAt ||
        report?.completedAt ||
        report?.screenedAt ||
        report?.generatedAt ||
        null;

    const reportAvailable =
        screening?.reportAvailable ===
            true ||
        report?.reportAvailable ===
            true ||
        report?.generated ===
            true;

    const reportUrl =
        screening?.reportUrl ||
        report?.reportUrl ||
        (
            partyId
                ? `${API_BASE_URL}/api/fintracpdf/client/${partyId}/dilisense-report`
                : ""
        );

    const openReport = () => {
        if (!reportUrl) {
            toast.error(
                "AML report is not available."
            );
            return;
        }

        if (
            !completed &&
            !reportAvailable
        ) {
            toast.error(
                "AML report is not available yet."
            );
            return;
        }

        const absoluteReportUrl =
            /^https?:\/\//i.test(reportUrl)
                ? reportUrl
                : `${API_BASE_URL}${reportUrl}`;

        window.open(
            absoluteReportUrl,
            "_blank",
            "noopener,noreferrer"
        );
    };

    const downloadReport =
        async () => {
            if (!reportUrl) {
                toast.error(
                    "AML report is not available."
                );
                return;
            }

            if (
                !completed &&
                !reportAvailable
            ) {
                toast.error(
                    "AML report is not available yet."
                );
                return;
            }

            try {
                const absoluteReportUrl =
                    /^https?:\/\//i.test(
                        reportUrl
                    )
                        ? reportUrl
                        : `${API_BASE_URL}${reportUrl}`;

                const response =
                    await axios.get(
                        absoluteReportUrl,
                        {
                            responseType:
                                "blob",
                            timeout: 120000,
                        }
                    );

                const blob =
                    response.data;

                /*
                 * Make sure the server really returned a PDF.
                 */
                if (
                    !blob ||
                    blob.size === 0
                ) {
                    throw new Error(
                        "The AML report PDF is empty."
                    );
                }

                const contentType = String(
                    response.headers?.[
                        "content-type"
                    ] || ""
                ).toLowerCase();

                if (
                    contentType &&
                    !contentType.includes(
                        "application/pdf"
                    )
                ) {
                    /*
                     * If the server returned JSON as a blob,
                     * try to read the error message.
                     */
                    try {
                        const errorText =
                            await blob.text();

                        const errorJson =
                            JSON.parse(
                                errorText
                            );

                        throw new Error(
                            errorJson?.message ||
                                "Server did not return a PDF report."
                        );
                    } catch (
                        parseError
                    ) {
                        if (
                            parseError instanceof
                            Error &&
                            parseError.message !==
                                "Server did not return a PDF report."
                        ) {
                            throw parseError;
                        }

                        throw new Error(
                            "Server did not return a PDF report."
                        );
                    }
                }

                const objectUrl =
                    window.URL.createObjectURL(
                        blob
                    );

                const link =
                    document.createElement(
                        "a"
                    );

                link.href =
                    objectUrl;

                link.download =
                    `DiliSense_AML_Report_${partyId || "client"}.pdf`;

                document.body.appendChild(
                    link
                );

                link.click();

                link.remove();

                window.setTimeout(
                    () => {
                        window.URL.revokeObjectURL(
                            objectUrl
                        );
                    },
                    1000
                );

                toast.success(
                    "AML report downloaded successfully."
                );
            } catch (error: any) {
                console.error(
                    "AML report download error:",
                    error
                );

                let message =
                    error?.response?.data
                        ?.message ||
                    error?.message ||
                    "Unable to download AML report.";

                /*
                 * Axios returns a Blob when responseType is blob,
                 * including for many HTTP error responses.
                 */
                if (
                    error?.response?.data instanceof
                    Blob
                ) {
                    try {
                        const errorText =
                            await error.response.data.text();

                        const errorJson =
                            JSON.parse(
                                errorText
                            );

                        message =
                            errorJson?.message ||
                            message;
                    } catch {
                        // Keep the existing message.
                    }
                }

                toast.error(
                    message
                );
            }
        };

    const triggeredBy =
        report?.triggeredBy &&
        report.triggeredBy.length > 0
            ? report.triggeredBy
            : fintracTriggers;

    return (
        <VerificationSection
            title="AML Screening"
            icon={
                <Shield className="w-5 h-5" />
            }
        >
            <div className="space-y-6">

                {/* ==================================================
                    STATUS
                ================================================== */}

                <div
                    className={`rounded-2xl border p-5 ${
                        !required
                            ? "border-gray-200 bg-gray-50"
                            : failed
                            ? "border-red-200 bg-red-50"
                            : pending
                            ? "border-blue-200 bg-blue-50"
                            : matchFound
                            ? "border-amber-200 bg-amber-50"
                            : completed
                            ? "border-green-200 bg-green-50"
                            : "border-gray-200 bg-gray-50"
                    }`}
                >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                        <div className="flex items-start gap-4">

                            <div
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                                    !required
                                        ? "bg-gray-100 text-gray-500"
                                        : failed
                                        ? "bg-red-100 text-red-600"
                                        : pending
                                        ? "bg-blue-100 text-blue-600"
                                        : matchFound
                                        ? "bg-amber-100 text-amber-600"
                                        : "bg-green-100 text-green-600"
                                }`}
                            >
                                {!required ? (
                                    <Shield className="w-6 h-6" />
                                ) : failed ? (
                                    <ShieldAlert className="w-6 h-6" />
                                ) : pending ? (
                                    <RefreshCw className="w-6 h-6 animate-spin" />
                                ) : matchFound ? (
                                    <AlertTriangle className="w-6 h-6" />
                                ) : (
                                    <CheckCircle2 className="w-6 h-6" />
                                )}
                            </div>

                            <div>

                                <h4 className="text-lg font-bold text-gray-800">
                                    AML Screening Status
                                </h4>

                                <p className="mt-1 text-sm text-gray-600">
                                    {getAmlStatusLabel(
                                        effectiveStatus
                                    )}
                                </p>

                            </div>
                        </div>

                        <span
                            className={`w-fit inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${
                                !required
                                    ? "bg-gray-100 text-gray-600"
                                    : failed
                                    ? "bg-red-100 text-red-700"
                                    : pending
                                    ? "bg-blue-100 text-blue-700"
                                    : matchFound
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-green-100 text-green-700"
                            }`}
                        >
                            {getAmlStatusLabel(
                                effectiveStatus
                            )}
                        </span>

                    </div>
                </div>


                {/* ==================================================
                    NOT REQUIRED
                ================================================== */}

                {!required && (
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6">

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                            <div className="flex items-start gap-3">

                                <Shield className="w-10 h-10 text-gray-300 flex-shrink-0" />

                                <div>
                                    <h4 className="font-bold text-gray-700">
                                        AML Screening Not Required by FINTRAC Answers
                                    </h4>

                                    <p className="mt-2 text-sm text-gray-500">
                                        All FINTRAC AML-trigger questions are currently answered No.
                                        An administrator can still manually request DiliSense screening when
                                        additional AML due diligence is required.
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>
                )}


                {/* ==================================================
                    SCREENING DETAILS
                ================================================== */}

                {required && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">

                        <InfoRow
                            icon={
                                <UserRound className="w-4 h-4" />
                            }
                            label="Searched Name"
                            value={
                                searchedName
                            }
                        />

                        <InfoRow
                            icon={
                                <CalendarDays className="w-4 h-4" />
                            }
                            label="Searched DOB"
                            value={
                                searchedDob
                            }
                        />

                        {searchedGender && (
                            <InfoRow
                                label="Gender"
                                value={
                                    searchedGender
                                }
                            />
                        )}

                        <InfoRow
                            label="Provider"
                            value={
                                screening?.provider ||
                                report?.provider ||
                                "DiliSense"
                            }
                        />

                        {(screening?.requestId ||
                            report?.requestId) && (
                            <InfoRow
                                label="Request ID"
                                value={
                                    screening?.requestId ||
                                    report?.requestId ||
                                    ""
                                }
                            />
                        )}

                        {(screening?.screeningId ||
                            report?.screeningId) && (
                            <InfoRow
                                label="Screening ID"
                                value={
                                    screening?.screeningId ||
                                    report?.screeningId ||
                                    ""
                                }
                            />
                        )}

                        {(screening?.riskLevel ||
                            report?.riskLevel) && (
                            <InfoRow
                                label="Risk Level"
                                value={
                                    screening?.riskLevel ||
                                    report?.riskLevel ||
                                    ""
                                }
                            />
                        )}

                        {generatedAt && (
                            <InfoRow
                                label="Completed At"
                                value={formatDate(
                                    generatedAt
                                )}
                            />
                        )}

                    </div>
                )}


                {/* ==================================================
                    RESULT
                ================================================== */}

                {required &&
                    completed && (
                        <div
                            className={`rounded-2xl border p-5 ${
                                matchFound
                                    ? "border-amber-200 bg-amber-50"
                                    : "border-green-200 bg-green-50"
                            }`}
                        >

                            <div className="flex items-center justify-between gap-4">

                                <div className="flex items-center gap-3">

                                    {matchFound ? (
                                        <AlertTriangle className="w-6 h-6 text-amber-600" />
                                    ) : (
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    )}

                                    <div>

                                        <h4
                                            className={`font-bold ${
                                                matchFound
                                                    ? "text-amber-800"
                                                    : "text-green-800"
                                            }`}
                                        >
                                            {matchFound
                                                ? "Potential AML Match Found"
                                                : "No Match Indicated"}
                                        </h4>

                                        <p
                                            className={`text-sm mt-1 ${
                                                matchFound
                                                    ? "text-amber-700"
                                                    : "text-green-700"
                                            }`}
                                        >
                                            Screening records returned:{" "}
                                            <strong>
                                                {
                                                    hitCount
                                                }
                                            </strong>
                                        </p>

                                    </div>

                                </div>

                                <div className="text-2xl font-bold text-gray-800">
                                    {
                                        hitCount
                                    }
                                </div>

                            </div>

                            {(
                                screening?.result ||
                                report?.result
                            ) && (
                                <div className="mt-4 pt-4 border-t border-black/10">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Provider Result
                                    </p>

                                    <p className="mt-1 text-sm font-medium text-gray-800">
                                        {
                                            screening?.result ||
                                            report?.result
                                        }
                                    </p>

                                </div>
                            )}

                        </div>
                    )}


                {/* ==================================================
                    TRIGGERED BY
                ================================================== */}

                {triggeredBy.length >
                    0 && (
                    <div>

                        <h4 className="text-sm font-bold text-gray-800 mb-3">
                            Screening Triggered By
                        </h4>

                        <div className="flex flex-wrap gap-2">

                            {triggeredBy.map(
                                (
                                    trigger
                                ) => (
                                    <span
                                        key={
                                            trigger
                                        }
                                        className="
                                            inline-flex
                                            items-center
                                            gap-2
                                            px-3
                                            py-2
                                            rounded-xl
                                            bg-red-50
                                            border
                                            border-red-100
                                            text-red-700
                                            text-xs
                                            font-bold
                                        "
                                    >
                                        <AlertTriangle className="w-4 h-4" />

                                        {trigger ===
                                        "politicallyExposed"
                                            ? "Politically Exposed Individual"
                                            : trigger ===
                                              "familyPoliticallyExposed"
                                            ? "Family Member in Government / Politics"
                                            : trigger ===
                                              "thirdPartyConducted"
                                            ? "Acting on Behalf of a Third Party"
                                            : trigger}
                                    </span>
                                )
                            )}

                        </div>

                    </div>
                )}


                {/* ==================================================
                    AML HITS
                ================================================== */}

                {completed &&
                    (
                        screening?.hits ||
                        report?.hits
                    ) &&
                    (
                        screening?.hits ||
                        report?.hits ||
                        []
                    ).length > 0 && (
                        <div>

                            <h4 className="text-sm font-bold text-gray-800 mb-3">
                                Screening Matches
                            </h4>

                            <div className="space-y-3">

                                {(
                                    screening?.hits ||
                                    report?.hits ||
                                    []
                                ).map(
                                    (
                                        hit,
                                        index
                                    ) => (
                                        <div
                                            key={
                                                index
                                            }
                                            className="rounded-2xl border border-amber-200 bg-amber-50 p-4"
                                        >

                                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">

                                                <div>

                                                    <p className="font-bold text-gray-800">
                                                        {hit.name ||
                                                            "Potential Match"}
                                                    </p>

                                                    {hit.category && (
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            Category:{" "}
                                                            {
                                                                hit.category
                                                            }
                                                        </p>
                                                    )}

                                                    {hit.source && (
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            Source:{" "}
                                                            {
                                                                hit.source
                                                            }
                                                        </p>
                                                    )}

                                                    {hit.matchType && (
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            Match Type:{" "}
                                                            {
                                                                hit.matchType
                                                            }
                                                        </p>
                                                    )}

                                                    {hit.details && (
                                                        <p className="text-sm text-gray-700 mt-2">
                                                            {
                                                                hit.details
                                                            }
                                                        </p>
                                                    )}

                                                </div>

                                                {typeof hit.score ===
                                                    "number" && (
                                                    <span className="px-3 py-1.5 rounded-full bg-white text-gray-700 text-xs font-bold">
                                                        Score:{" "}
                                                        {
                                                            hit.score
                                                        }
                                                    </span>
                                                )}

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>

                        </div>
                    )}


                {/* ==================================================
                    FAILED
                ================================================== */}

                {failed && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-5">

                        <div className="flex items-start gap-3">

                            <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0" />

                            <div>

                                <h4 className="font-bold text-red-800">
                                    AML Screening Failed
                                </h4>

                                <p className="text-sm text-red-700 mt-1">
                                    The FINTRAC declaration was saved, but AML screening could not be completed.
                                </p>

                                {(screening?.error ||
                                    report?.error) && (
                                    <div className="mt-3 rounded-xl bg-white/70 border border-red-200 p-3">

                                        <p className="text-xs font-semibold text-red-800">
                                            Error
                                        </p>

                                        <p className="mt-1 text-xs text-red-700 break-words">
                                            {
                                                screening?.error ||
                                                report?.error
                                            }
                                        </p>

                                    </div>
                                )}

                            </div>

                        </div>

                    </div>
                )}


                {/* ==================================================
                    REPORT
                ================================================== */}

                {reportAvailable && (
                    <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                            <div className="flex items-start gap-3">

                                <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">

                                    <FileText className="w-5 h-5 text-green-600" />

                                </div>

                                <div>

                                    <h4 className="font-bold text-green-800">
                                        AML Report Available
                                    </h4>

                                    <p className="text-sm text-green-700 mt-1">
                                        The screening report is available for administrative review.
                                    </p>

                                </div>

                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">

                                <button
                                    type="button"
                                    onClick={
                                        openReport
                                    }
                                    className="
                                        inline-flex
                                        items-center
                                        justify-center
                                        gap-2
                                        px-4
                                        py-2.5
                                        rounded-xl
                                        bg-[#1f3a56]
                                        hover:bg-[#162c44]
                                        text-white
                                        text-sm
                                        font-semibold
                                    "
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    View Report
                                </button>

                                <button
                                    type="button"
                                    onClick={
                                        onRegenerateReport
                                    }
                                    disabled={
                                        regeneratingAmlReport
                                    }
                                    className="
                                        inline-flex
                                        items-center
                                        justify-center
                                        gap-2
                                        px-4
                                        py-2.5
                                        rounded-xl
                                        bg-[#b8860b]
                                        hover:bg-[#9a7008]
                                        disabled:bg-gray-400
                                        disabled:cursor-not-allowed
                                        text-white
                                        text-sm
                                        font-semibold
                                    "
                                >
                                    {regeneratingAmlReport ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            Regenerating...
                                        </>
                                    ) : (
                                        <>
                                            <RefreshCw className="w-4 h-4" />
                                            Regenerate Report
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={
                                        downloadReport
                                    }
                                    className="
                                        inline-flex
                                        items-center
                                        justify-center
                                        gap-2
                                        px-4
                                        py-2.5
                                        rounded-xl
                                        bg-green-600
                                        hover:bg-green-700
                                        text-white
                                        text-sm
                                        font-semibold
                                    "
                                >
                                    <Download className="w-4 h-4" />
                                    Download PDF
                                </button>

                            </div>

                        </div>

                    </div>
                )}

            </div>
        </VerificationSection>
    );
};

/* ============================================================
   MAIN COMPONENT
============================================================ */

export default function Partiespdfdata() {
    const { id } = useParams();

    const navigate =
        useNavigate();

    const [general, setGeneral] =
        useState<DocItem[]>(
            generalDocs
        );

    const [buying, setBuying] =
        useState<DocItem[]>(
            buyingDocsDefault
        );

    const [selling, setSelling] =
        useState<DocItem[]>(
            sellingDocsDefault
        );

    const [clientFintrac, setClientFintrac] =
        useState<ClientFintracData | null>(
            null
        );

    const [previewImage, setPreviewImage] =
        useState<string | null>(
            null
        );

    const [sendingDoc, setSendingDoc] =
        useState<string | null>(
            null
        );

    const [
        generatingAmlReport,
        setGeneratingAmlReport,
    ] = useState(false);

    const [docs, setDocs] =
        useState<{
            licenseImage?: string;
            passportImage?: string;
        }>({});

    const [
        identityVerification,
        setIdentityVerification,
    ] =
        useState<IdentityVerification | null>(
            null
        );

    const [
        identityData,
        setIdentityData,
    ] =
        useState<PartyIdentityData | null>(
            null
        );

    const [
        openModal,
        setOpenModal,
    ] = useState(false);

    /* ========================================================
       FETCH ALL DATA
    ======================================================== */

    useEffect(() => {
        if (!id) return;

        let timeoutId:
            ReturnType<
                typeof setTimeout
            >;

        let cancelled = false;

        const fetchData =
            async () => {
                try {
                    const [
                        fintracRes,
                        pepRes,
                        crgRes,
                        docsRes,
                        clientFintracRes,
                        partyRes,
                    ] =
                        await Promise.all([
                            fetch(
                                `${API_BASE_URL}/api/fintracpdf/fintrac/user/${id}`
                            ),

                            fetch(
                                `${API_BASE_URL}/api/fintracpeppdf/pep/user/${id}`
                            ),

                            fetch(
                                `${API_BASE_URL}/api/crgpdf/crg/user/${id}`
                            ),

                            fetch(
                                `${API_BASE_URL}/api/statuspdf/document-status/${id}`
                            ),

                            fetch(
                                `${API_BASE_URL}/api/fintracpdf/client/${id}`
                            ),

                            fetch(
                                `${API_BASE_URL}/api/transactions/parties/party/${id}`
                            ),
                        ]);

                    const [
                        fintracData,
                        pepData,
                        crgData,
                        docsData,
                        clientFintracJson,
                        partyData,
                    ] =
                        await Promise.all([
                            fintracRes.ok
                                ? fintracRes.json()
                                : null,
                            pepRes.ok
                                ? pepRes.json()
                                : null,
                            crgRes.ok
                                ? crgRes.json()
                                : null,
                            docsRes.ok
                                ? docsRes.json()
                                : null,
                            clientFintracRes.ok
                                ? clientFintracRes.json()
                                : null,
                            partyRes.ok
                                ? partyRes.json()
                                : null,
                        ]);

                    if (cancelled)
                        return;

                    console.log(
                        "Document Status:",
                        docsData
                    );

                    console.log(
                        "Party Identity Verification:",
                        partyData?.party
                            ?.identityVerification
                    );

                    console.log(
                        "Client FINTRAC:",
                        clientFintracJson
                    );

                    console.log(
                        "AML Screening:",
                        clientFintracJson
                            ?.data
                            ?.amlScreening ||
                            clientFintracJson
                                ?.data
                                ?.aml ||
                            clientFintracJson
                                ?.data
                                ?.dilisenseReport
                    );

                    /* =========================================
                       CLIENT FINTRAC
                    ========================================= */

                    /*
                     * IMPORTANT:
                     *
                     * The FINTRAC questions/answers must be shown even
                     * when AML is not required.
                     *
                     * Some backend responses return the FINTRAC record
                     * without success=true when there is no AML record.
                     * Therefore we do NOT require clientFintracJson.success.
                     *
                     * We first try the dedicated client endpoint and then
                     * fall back to the normal FINTRAC endpoint.
                     */
                    const rawClientFintrac =
                        normalizeClientFintracData(
                            clientFintracJson?.data,
                            clientFintracJson,
                            fintracData?.data,
                            fintracData
                        );

                    if (rawClientFintrac) {
                        const fintracTriggers =
                            getFintracAmlTriggers(
                                rawClientFintrac
                            );

                        const existingReport =
                            rawClientFintrac.dilisenseReport ||
                            null;

                        const existingScreening =
                            rawClientFintrac.amlScreening ||
                            rawClientFintrac.aml ||
                            null;

                        /*
                         * Keep the backend values untouched, but make the
                         * AML state reliable for older/incomplete responses.
                         */
                        const normalizedReport =
                            existingReport
                                ? {
                                      ...existingReport,
                                      status:
                                          existingReport.status ||
                                          (existingReport.generated ===
                                          true
                                              ? "generated"
                                              : fintracTriggers.length >
                                                0
                                              ? "pending"
                                              : "not_required"),
                                      triggeredBy:
                                          existingReport.triggeredBy &&
                                          existingReport.triggeredBy.length >
                                              0
                                              ? existingReport.triggeredBy
                                              : fintracTriggers,
                                  }
                                : fintracTriggers.length > 0
                                ? {
                                      status: "pending",
                                      generated: false,
                                      triggeredBy:
                                          fintracTriggers,
                                  }
                                : null;

                        const normalizedScreening =
                            existingScreening
                                ? {
                                      ...existingScreening,
                                      required:
                                          existingScreening.required ===
                                          true
                                              ? true
                                              : fintracTriggers.length >
                                                0,
                                  }
                                : fintracTriggers.length > 0
                                ? {
                                      required: true,
                                      status: "pending",
                                  }
                                : null;

                        setClientFintrac({
                            ...rawClientFintrac,
                            dilisenseReport:
                                normalizedReport,
                            amlScreening:
                                normalizedScreening,
                            aml:
                                normalizedScreening,
                        });
                    }

                    /* =========================================
                       GENERAL
                    ========================================= */

                    setGeneral(
                        (prev) =>
                            prev.map(
                                (doc) => {
                                    if (
                                        doc.key ===
                                        "fintrac"
                                    ) {
                                        return {
                                            ...doc,
                                            status:
                                                fintracData?.data
                                                    ? "Filled"
                                                    : "Not Filled",
                                        };
                                    }

                                    if (
                                        doc.key ===
                                        "pep"
                                    ) {
                                        return {
                                            ...doc,
                                            status:
                                                pepData?.data
                                                    ? "Filled"
                                                    : "Not Filled",
                                        };
                                    }

                                    if (
                                        doc.key ===
                                        "crg"
                                    ) {
                                        return {
                                            ...doc,
                                            status:
                                                docsData?.data?.crg?.filled
                                                    ? "Filled"
                                                    : "Not Filled",

                                            signingStatus:
                                                docsData
                                                    ?.data
                                                    ?.crg
                                                    ?.signing ||
                                                undefined,

                                            envelopeId:
                                                docsData
                                                    ?.data
                                                    ?.crg
                                                    ?.envelopeId ||
                                                undefined,
                                        };
                                    }

                                    return doc;
                                }
                            )
                    );

                    /* =========================================
                       BUYING
                    ========================================= */

                    if (
                        docsData?.data
                    ) {
                        setBuying(
                            (prev) =>
                                prev.map(
                                    (
                                        doc
                                    ) => ({
                                        ...doc,

                                        status:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.filled
                                                ? "Filled"
                                                : "Not Filled",

                                        signingStatus:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.signing ||
                                            undefined,

                                        envelopeId:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.envelopeId ||
                                            undefined,
                                    })
                                )
                        );

                        setSelling(
                            (prev) =>
                                prev.map(
                                    (
                                        doc
                                    ) => ({
                                        ...doc,

                                        status:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.filled
                                                ? "Filled"
                                                : "Not Filled",

                                        signingStatus:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.signing ||
                                            undefined,

                                        envelopeId:
                                            docsData
                                                .data[
                                                doc.key!
                                            ]
                                                ?.envelopeId ||
                                            undefined,
                                    })
                                )
                        );
                    }

                    /* =========================================
                       PARTY / IDENTITY VERIFICATION
                    ========================================= */

                    if (
                        partyData?.party
                    ) {
                        const party =
                            partyData.party;

                        setDocs({
                            licenseImage:
                                party.licenseImage ||
                                "",

                            passportImage:
                                party.passportImage ||
                                "",
                        });

                        setIdentityData(
                            party.identityData ||
                                null
                        );

                        setIdentityVerification(
                            party.identityVerification ||
                                null
                        );
                    }
                } catch (err) {
                    console.error(
                        "Failed to fetch party data:",
                        err
                    );
                } finally {
                    if (!cancelled) {
                        timeoutId =
                            setTimeout(
                                fetchData,
                                3000
                            );
                    }
                }
            };

        fetchData();

        return () => {
            cancelled = true;

            clearTimeout(
                timeoutId
            );
        };
    }, [id]);

    /* ============================================================
       ADMIN MANUAL AML REPORT
    ============================================================ */

    const handleGenerateAmlReport =
        async (regenerate = false) => {
            if (!id) {
                toast.error(
                    "Party ID not found."
                );
                return;
            }

            if (generatingAmlReport) {
                return;
            }

            const confirmed =
                window.confirm(
                    regenerate
                        ? "Regenerate the DiliSense AML screening report for this client?\n\n" +
                          "A new screening will be performed using the client's verified identity information, and the existing report will be replaced with the newly generated report."
                        : "Generate AML screening manually for this client?\n\n" +
                          "The client answered No to the FINTRAC AML-trigger questions, " +
                          "but additional AML due diligence may be required."
                );

            if (!confirmed) {
                return;
            }

            try {
                setGeneratingAmlReport(
                    true
                );

                const response =
                    await axios.post(
                        `${API_BASE_URL}/api/fintracpdf/client/${id}/dilisense-admin-generate`,
                        {
                            reason:
                                regenerate
                                    ? "Administrator manually regenerated the DiliSense AML screening report"
                                    : "Administrator manually requested AML screening",
                        },
                        {
                            headers: {
                                "Content-Type":
                                    "application/json",
                            },
                            timeout: 120000,
                        }
                    );

                toast.success(
                    response.data?.message ||
                        (regenerate
                            ? "AML report regenerated successfully."
                            : "AML screening completed successfully.")
                );

                /*
                 * Existing polling will refresh the page state
                 * automatically. The backend should save:
                 *
                 * status: "generated"
                 * generated: true
                 * pdf: Buffer
                 */
            } catch (error: any) {
                console.error(
                    "Manual DiliSense AML generation error:",
                    error
                );

                const message =
                    error?.response?.data
                        ?.message ||
                    error?.message ||
                    "Unable to generate AML report.";

                toast.error(
                    message
                );
            } finally {
                setGeneratingAmlReport(
                    false
                );
            }
        };

    /* ============================================================
       SEND FOR SIGN
    ============================================================ */

    const canSendForSign = (
        doc: DocItem
    ) =>
        ![
            "fintrac",
            "pep",
        ].includes(
            doc.key ?? ""
        );

    /* ============================================================
       OPEN DOCUMENT
    ============================================================ */

    const handleOpen = (
        doc: DocItem,
        mode = "party"
    ) => {
        if (!id) return;

        try {
            if (
                doc.key ===
                "fintrac"
            ) {
                navigate(
                    `/party/fintrac/${id}?mode=${mode}`
                );
                return;
            }

            if (
                doc.key ===
                "pep"
            ) {
                navigate(
                    `/party/politically-exposed/${id}?mode=${mode}`
                );
                return;
            }

            if (
                doc.key ===
                "crg"
            ) {
                navigate(
                    `/party/crg/${id}?mode=${mode}`
                );
                return;
            }

            if (
                [
                    "EBRADA",
                    "EBRAA",
                    "EBRATDA",
                    "RPC",
                    "SCSAAFA",
                    "IDMMGOL",
                    "ESRAA",
                ].includes(
                    doc.key || ""
                )
            ) {
                navigate(
                    `/party/forms/${doc.key}/${id}?mode=${mode}`
                );
            }
        } catch (err) {
            console.error(err);
        }
    };

    /* ============================================================
       SEND DOCUMENT FOR SIGNATURE
    ============================================================ */

    const handleSendForSign =
        async (
            doc: DocItem
        ) => {
            try {
                if (!id) {
                    toast.error(
                        "Party ID not found."
                    );
                    return;
                }

                setSendingDoc(
                    doc.name
                );

                let endpoint =
                    "";

                switch (
                    doc.key
                ) {
                    case "crg":
                        endpoint =
                            "/api/crgpdf/send-crg-for-signature";
                        break;

                    case "EBRAA":
                        endpoint =
                            "/api/ebraapdf/send-buyer-amendment-for-signature";
                        break;

                    case "EBRADA":
                        endpoint =
                            "/api/ebradapdf/send-buyer-representation-for-signature";
                        break;

                    case "EBRATDA":
                        endpoint =
                            "/api/ebratdapdf/send-buyer-termination-for-signature";
                        break;

                    case "RPC":
                        endpoint =
                            "/api/rpcpdf/send-rpc-for-signature";
                        break;

                    case "SCSAAFA":
                        endpoint =
                            "/api/scsaafa/send-scsaafa-for-signature";
                        break;

                    case "ESRAA":
                        endpoint =
                            "/api/esraa/send-esraa-for-signature";
                        break;

                    case "IDMMGOL":
                        endpoint =
                            "/api/idmmgol/send-idmmgol-for-signature";
                        break;

                    default:
                        toast.error(
                            "This document cannot be sent for signature."
                        );
                        return;
                }

                const res =
                    await fetch(
                        endpoint,
                        {
                            method:
                                "POST",

                            headers: {
                                "Content-Type":
                                    "application/json",
                            },

                            body: JSON.stringify(
                                {
                                    partyId:
                                        id,
                                }
                            ),
                        }
                    );

                const data =
                    await res.json();

                if (!res.ok) {
                    throw new Error(
                        data.message ||
                            "Failed"
                    );
                }

                toast.success(
                    data.message ||
                        "Email sent successfully."
                );
            } catch (err: any) {
                console.error(err);

                toast.error(
                    err.message ||
                        "Something went wrong."
                );
            } finally {
                setSendingDoc(
                    null
                );
            }
        };

    /* ============================================================
       TABLE
    ============================================================ */

    const Table = ({
        title,
        data,
    }: {
        title: string;
        data: DocItem[];
    }) => (
        <div className="space-y-4 w-full">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div className="min-w-0">

                    <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                        {title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Document status and actions
                    </p>

                </div>

                <div className="w-full sm:w-auto bg-[#B8860B]/10 text-[#B8860B] px-4 py-2 rounded-xl text-sm font-semibold text-center whitespace-nowrap">
                    {data.length} Documents
                </div>

            </div>

            {/* MOBILE */}

            <div className="md:hidden space-y-4">

                {data.map(
                    (
                        doc,
                        index
                    ) => (
                        <div
                            key={
                                index
                            }
                            className="
                                bg-white
                                border border-gray-200
                                rounded-2xl
                                p-4 sm:p-5
                                shadow-sm
                            "
                        >

                            <div className="flex flex-col gap-3">

                                <div className="min-w-0">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
                                        Document Name
                                    </p>

                                    <h3 className="font-semibold text-gray-800 break-words">
                                        {
                                            doc.name
                                        }
                                    </h3>

                                </div>

                                <div className="flex items-center justify-between gap-2">

                                    <StatusBadge
                                        status={
                                            doc.status ||
                                            "Not Filled"
                                        }
                                    />

                                    <SignatureStatus
                                        doc={
                                            doc
                                        }
                                        partyId={
                                            id || ""
                                        }
                                    />

                                </div>

                            </div>

                            <div className="mt-5 flex flex-col xs:flex-row gap-3">

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleOpen(
                                            doc,
                                            "admin"
                                        )
                                    }
                                    className="
                                        w-full
                                        bg-[#B8860B]
                                        hover:bg-[#996515]
                                        text-white
                                        font-semibold
                                        px-4 py-3
                                        rounded-xl
                                        transition-all
                                    "
                                >
                                    Open
                                </button>

                                {canSendForSign(
                                    doc
                                ) && (
                                    <button
                                        type="button"
                                        disabled={
                                            doc.status !==
                                                "Filled" ||
                                            sendingDoc ===
                                                doc.name
                                        }
                                        onClick={() =>
                                            handleSendForSign(
                                                doc
                                            )
                                        }
                                        className={`w-full px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                                            doc.status ===
                                            "Filled"
                                                ? "bg-blue-600 hover:bg-blue-700"
                                                : "bg-gray-300 cursor-not-allowed"
                                        }`}
                                    >
                                        {sendingDoc ===
                                        doc.name ? (
                                            <>
                                                <RefreshCw
                                                    className="w-4 h-4 animate-spin"
                                                />
                                                Sending...
                                            </>
                                        ) : (
                                            "Send for Sign"
                                        )}
                                    </button>
                                )}

                            </div>
                        </div>
                    )
                )}

            </div>

            {/* DESKTOP */}

            <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200 shadow-sm">

                <div className="min-w-[850px] bg-white">

                    <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">

                        <div className="col-span-5 px-6 py-5">
                            Document Name
                        </div>

                        <div className="col-span-3 px-6 py-5 text-center">
                            Status
                        </div>

                        <div className="col-span-4 px-6 py-5 text-center">
                            Action
                        </div>

                    </div>

                    {data.map(
                        (
                            doc,
                            index
                        ) => (
                            <div
                                key={
                                    index
                                }
                                className="
                                    grid grid-cols-12
                                    border-b border-gray-100
                                    hover:bg-gray-50
                                    transition-all
                                    group
                                "
                            >

                                <div className="col-span-5 px-6 py-5 flex items-center">

                                    <p className="font-medium text-gray-700 break-words group-hover:text-[#B8860B] transition-colors">
                                        {
                                            doc.name
                                        }
                                    </p>

                                </div>

                                <div className="col-span-3 px-6 py-5 flex items-center justify-center gap-3">

                                    <StatusBadge
                                        status={
                                            doc.status ||
                                            "Not Filled"
                                        }
                                    />

                                    <SignatureStatus
                                        doc={
                                            doc
                                        }
                                        partyId={
                                            id || ""
                                        }
                                    />

                                </div>

                                <div className="col-span-4 px-6 py-5 flex justify-center">

                                    <div className="flex flex-wrap justify-center gap-2">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleOpen(
                                                    doc,
                                                    "admin"
                                                )
                                            }
                                            className="
                                                bg-[#B8860B]
                                                hover:bg-[#996515]
                                                text-white
                                                text-sm
                                                font-semibold
                                                px-5 py-2.5
                                                rounded-xl
                                                transition-all
                                            "
                                        >
                                            Open
                                        </button>

                                        {canSendForSign(
                                            doc
                                        ) && (
                                            <button
                                                type="button"
                                                disabled={
                                                    doc.status !==
                                                        "Filled" ||
                                                    sendingDoc ===
                                                        doc.name
                                                }
                                                onClick={() =>
                                                    handleSendForSign(
                                                        doc
                                                    )
                                                }
                                                className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 ${
                                                    doc.status ===
                                                    "Filled"
                                                        ? "bg-blue-600 hover:bg-blue-700"
                                                        : "bg-gray-300 cursor-not-allowed"
                                                }`}
                                            >
                                                {sendingDoc ===
                                                doc.name ? (
                                                    <>
                                                        <RefreshCw
                                                            className="w-4 h-4 animate-spin"
                                                        />
                                                        Sending...
                                                    </>
                                                ) : (
                                                    "Send for Sign"
                                                )}
                                            </button>
                                        )}

                                    </div>

                                </div>

                            </div>
                        )
                    )}

                </div>

            </div>

        </div>
    );

    /* ============================================================
       DOCUMENT EXISTENCE
    ============================================================ */

    const hasDocs =
        Boolean(
            docs.licenseImage ||
                docs.passportImage
        );

    /* ============================================================
       VERIFICATION SUMMARY
    ============================================================ */

    const licenseVerified =
        identityVerification
            ?.documents
            ?.license
            ?.verified === true;

    const passportVerified =
        identityVerification
            ?.documents
            ?.passport
            ?.verified === true;

    const selfieVerified =
        identityVerification
            ?.selfie
            ?.verified === true;

    const identityFullyVerified =
        identityVerification
            ?.status ===
            "verified" &&
        selfieVerified;

    /* ============================================================
       AML SUMMARY
    ============================================================ */

    const amlScreening =
        clientFintrac
            ?.amlScreening ||
        clientFintrac
            ?.aml ||
        null;

    const diliSenseReport =
        clientFintrac
            ?.dilisenseReport ||
        null;

    /*
     * FINTRAC itself is the source of truth for whether AML
     * screening was triggered.
     *
     * Any YES answer means AML is required.
     */
    const amlTriggeredBy =
        getFintracAmlTriggers(
            clientFintrac
        );

    const amlRequired =
        amlTriggeredBy.length > 0;

    /*
     * Never show "Not Required" while FINTRAC has triggered
     * AML but the provider response has not arrived yet.
     */
    const effectiveAmlStatus =
        normalizeAmlStatus(
            amlScreening,
            diliSenseReport,
            amlRequired
        );

    const amlHitCount =
        getAmlHitCount(
            amlScreening,
            diliSenseReport
        );

    /*
     * Manual admin screening is available when:
     *
     * 1. FINTRAC exists, and
     * 2. all three answers are "no", and
     * 3. a report is not currently being generated.
     *
     * The admin can still run screening manually for a
     * client who does not trigger AML from the questionnaire.
     */
    const canManuallyGenerateAml =
        Boolean(clientFintrac) &&
        !amlRequired &&
        !(diliSenseReport?.generated === true ||
          diliSenseReport?.reportAvailable === true) &&
        effectiveAmlStatus.toLowerCase() !==
            "pending" &&
        effectiveAmlStatus.toLowerCase() !==
            "processing" &&
        !generatingAmlReport;

    const amlMatchFound =
        amlScreening?.matched === true ||
        amlScreening?.matchFound === true ||
        diliSenseReport?.matched === true ||
        diliSenseReport?.matchFound === true ||
        amlHitCount > 0;

    const amlCompleted =
        isAmlCompleted(
            amlScreening,
            diliSenseReport
        );

    return (
        <div className="min-h-screen flex justify-center p-8 bg-white">

            <div className="w-full max-w-7xl mx-auto space-y-8 sm:space-y-10">

                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6 lg:p-7">

                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">

                        <div className="flex-1 min-w-0">

                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">

                                <div className="w-14 h-14 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center flex-shrink-0">

                                    <FileText className="w-7 h-7 text-[#B8860B]" />

                                </div>

                                <div className="min-w-0 text-center sm:text-left">

                                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
                                        Party Documents
                                    </h1>

                                    <p className="mt-1 text-sm sm:text-base text-gray-500">
                                        View, manage, and track all transaction documents.
                                    </p>

                                </div>

                            </div>


                            {/* STATS */}

                            <div className="mt-6 flex flex-wrap justify-center sm:justify-start gap-3">

                                <div className="min-w-[110px] rounded-2xl bg-gray-100 px-4 py-3 text-center">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        General
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-gray-800">
                                        {
                                            general.length
                                        }
                                    </p>

                                </div>


                                <div className="min-w-[110px] rounded-2xl bg-blue-50 px-4 py-3 text-center">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                                        Buying
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-blue-700">
                                        {
                                            buying.length
                                        }
                                    </p>

                                </div>


                                <div className="min-w-[110px] rounded-2xl bg-green-50 px-4 py-3 text-center">

                                    <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                                        Selling
                                    </p>

                                    <p className="mt-1 text-lg font-bold text-green-700">
                                        {
                                            selling.length
                                        }
                                    </p>

                                </div>


                                {/* IDENTITY */}

                                <div
                                    className={`min-w-[150px] rounded-2xl px-4 py-3 text-center ${
                                        identityFullyVerified
                                            ? "bg-green-50"
                                            : "bg-amber-50"
                                    }`}
                                >

                                    <p
                                        className={`text-xs font-semibold uppercase tracking-wide ${
                                            identityFullyVerified
                                                ? "text-green-600"
                                                : "text-amber-600"
                                        }`}
                                    >
                                        Identity
                                    </p>

                                    <p
                                        className={`mt-1 text-sm font-bold ${
                                            identityFullyVerified
                                                ? "text-green-700"
                                                : "text-amber-700"
                                        }`}
                                    >
                                        {identityFullyVerified
                                            ? "Verified"
                                            : identityVerification
                                                  ?.status ||
                                              "Pending"}
                                    </p>

                                </div>


                                {/* AML */}

                                <div
                                    className={`min-w-[160px] rounded-2xl px-4 py-3 text-center ${
                                        amlMatchFound
                                            ? "bg-amber-50"
                                            : effectiveAmlStatus ===
                                              "failed"
                                            ? "bg-red-50"
                                            : effectiveAmlStatus ===
                                              "pending" ||
                                              effectiveAmlStatus ===
                                                  "processing"
                                            ? "bg-blue-50"
                                            : amlCompleted
                                            ? "bg-green-50"
                                            : "bg-gray-50"
                                    }`}
                                >

                                    <p
                                        className={`text-xs font-semibold uppercase tracking-wide ${
                                            amlMatchFound
                                                ? "text-amber-600"
                                                : effectiveAmlStatus ===
                                                  "failed"
                                                ? "text-red-600"
                                                : effectiveAmlStatus ===
                                                      "pending" ||
                                                  effectiveAmlStatus ===
                                                      "processing"
                                                ? "text-blue-600"
                                                : amlCompleted
                                                ? "text-green-600"
                                                : "text-gray-500"
                                        }`}
                                    >
                                        AML Screening
                                    </p>

                                    <p
                                        className={`mt-1 text-sm font-bold ${
                                            amlMatchFound
                                                ? "text-amber-700"
                                                : effectiveAmlStatus ===
                                                  "failed"
                                                ? "text-red-700"
                                                : effectiveAmlStatus ===
                                                      "pending" ||
                                                  effectiveAmlStatus ===
                                                      "processing"
                                                ? "text-blue-700"
                                                : amlCompleted
                                                ? "text-green-700"
                                                : "text-gray-600"
                                        }`}
                                    >
                                        {amlMatchFound
                                            ? `${amlHitCount} Match${amlHitCount === 1 ? "" : "es"}`
                                            : getAmlStatusLabel(
                                                  effectiveAmlStatus
                                              )}
                                    </p>

                                </div>

                            </div>

                        </div>


                        {/* RIGHT */}

                        <div className="w-full xl:w-auto">

                            <button
                                type="button"
                                onClick={() =>
                                    setOpenModal(
                                        true
                                    )
                                }
                                disabled={
                                    !hasDocs
                                }
                                className={`w-full xl:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all shadow-sm ${
                                    hasDocs
                                        ? "bg-[#1f3a56] hover:bg-[#162c44] text-white"
                                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                }`}
                            >
                                View Uploaded Docs
                            </button>

                        </div>

                    </div>

                </div>


                {/* ==================================================
                    CLIENT FINTRAC
                ================================================== */}

                {clientFintrac !== null && (
                    <div className="mt-6 w-full space-y-6">

                        {/* CLIENT FINTRAC QUESTIONS + ANSWERS
                            This section is ALWAYS shown when the client FINTRAC
                            record exists. It must not disappear just because
                            AML screening is not required or was manually generated.
                        */}

                        <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6">

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">

                                <div>

                                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                                        Client FINTRAC Declaration
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Responses submitted by the client. These answers are always retained and shown to the administrator.
                                    </p>

                                </div>


                                <div className="flex flex-wrap items-center justify-end gap-2">

                                    {/* ADMIN MANUAL AML SCREENING */}

                                    {canManuallyGenerateAml && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleGenerateAmlReport(false)
                                            }
                                            disabled={
                                                generatingAmlReport
                                            }
                                            className="
                                                inline-flex
                                                items-center
                                                justify-center
                                                gap-2
                                                px-4
                                                py-2
                                                rounded-xl
                                                bg-[#1f3a56]
                                                hover:bg-[#162c44]
                                                disabled:bg-gray-400
                                                disabled:cursor-not-allowed
                                                text-white
                                                text-xs
                                                sm:text-sm
                                                font-bold
                                                transition-all
                                                shadow-sm
                                            "
                                        >
                                            {generatingAmlReport ? (
                                                <>
                                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                                    Starting AML...
                                                </>
                                            ) : (
                                                <>
                                                    <Search className="w-4 h-4" />
                                                    Generate AML Report
                                                </>
                                            )}
                                        </button>
                                    )}

                                    {/* AML STATUS BADGE */}

                                    <span
                                        className={`w-fit inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
                                            amlMatchFound
                                                ? "bg-amber-100 text-amber-700"
                                                : effectiveAmlStatus.toLowerCase() ===
                                                      "generated" ||
                                                  effectiveAmlStatus.toLowerCase() ===
                                                      "screened" ||
                                                  effectiveAmlStatus.toLowerCase() ===
                                                      "completed"
                                                ? "bg-green-100 text-green-700"
                                                : effectiveAmlStatus.toLowerCase() ===
                                                      "pending" ||
                                                  effectiveAmlStatus.toLowerCase() ===
                                                      "processing"
                                                ? "bg-blue-100 text-blue-700"
                                                : effectiveAmlStatus.toLowerCase() ===
                                                      "failed"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        <Shield className="w-3.5 h-3.5" />

                                        AML:{" "}
                                        {getAmlStatusLabel(
                                            effectiveAmlStatus
                                        )}
                                    </span>

                                </div>

                            </div>


                            <div className="space-y-5">

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">

                                    <span className="font-medium text-gray-700">
                                        Politically Exposed Individual
                                    </span>

                                    <span
                                        className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
                                            clientFintrac.clientPoliticallyExposed ===
                                            "yes"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-green-100 text-green-700"
                                        }`}
                                    >
                                        {clientFintrac.clientPoliticallyExposed
                                            ? clientFintrac.clientPoliticallyExposed.toUpperCase()
                                            : "-"}
                                    </span>

                                </div>


                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">

                                    <span className="font-medium text-gray-700">
                                        Family Member in Government / Politics
                                    </span>

                                    <span
                                        className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
                                            clientFintrac.clientFamilyGovernment ===
                                            "yes"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-green-100 text-green-700"
                                        }`}
                                    >
                                        {clientFintrac.clientFamilyGovernment
                                            ? clientFintrac.clientFamilyGovernment.toUpperCase()
                                            : "-"}
                                    </span>

                                </div>


                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                                    <span className="font-medium text-gray-700">
                                        Acting on Behalf of Third Party
                                    </span>

                                    <span
                                        className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
                                            clientFintrac.clientThirdParty ===
                                            "yes"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-green-100 text-green-700"
                                        }`}
                                    >
                                        {clientFintrac.clientThirdParty
                                            ? clientFintrac.clientThirdParty.toUpperCase()
                                            : "-"}
                                    </span>

                                </div>

                            </div>

                        </div>


                        {/* ==================================================
                            AML SCREENING
                            Separate from the FINTRAC questions above.
                            The questions/answers remain visible regardless
                            of whether AML is required.
                        ================================================== */}

                        <AmlScreeningPanel
                            screening={
                                amlScreening
                            }
                            report={
                                diliSenseReport
                            }
                            partyId={
                                id
                            }
                            fintracTriggers={
                                amlTriggeredBy
                            }
                            onRegenerateReport={() =>
                                handleGenerateAmlReport(true)
                            }
                            regeneratingAmlReport={
                                generatingAmlReport
                            }
                        />

                    </div>
                )}


                {/* ==================================================
                    DOCUMENT TABLES
                ================================================== */}

                <div className="space-y-8">

                    <Table
                        title="PDF Templates"
                        data={general}
                    />

                    <Table
                        title="Buying Documents"
                        data={buying}
                    />

                    <Table
                        title="Selling Documents"
                        data={selling}
                    />

                </div>

            </div>


            {/* ======================================================
                UPLOADED DOCUMENTS + IDENTITY VERIFICATION MODAL
            ====================================================== */}

            {openModal && (
                <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">

                    <div className="relative w-full max-w-7xl max-h-[94vh] overflow-y-auto bg-gray-50 rounded-3xl shadow-2xl border border-gray-200">

                        {/* HEADER */}

                        <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-5 sm:px-7 py-5">

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                                <div>

                                    <div className="flex items-center gap-3">

                                        <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">

                                            <ShieldCheck className="w-6 h-6 text-[#B8860B]" />

                                        </div>

                                        <div>

                                            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                                                Identity Verification
                                            </h2>

                                            <p className="text-sm text-gray-500 mt-1">
                                                Uploaded documents and AI verification details.
                                            </p>

                                        </div>

                                    </div>

                                </div>


                                <div className="flex items-center gap-2">

                                    {identityVerification && (
                                        <span
                                            className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
                                                identityFullyVerified
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-amber-100 text-amber-700"
                                            }`}
                                        >
                                            {identityFullyVerified ? (
                                                <CheckCircle2 className="w-4 h-4" />
                                            ) : (
                                                <Clock3 className="w-4 h-4" />
                                            )}

                                            {identityVerification.status ||
                                                "pending"}
                                        </span>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenModal(
                                                false
                                            )
                                        }
                                        className="
                                            w-11 h-11
                                            rounded-2xl
                                            bg-gray-100
                                            hover:bg-gray-200
                                            text-gray-600
                                            transition
                                        "
                                    >
                                        ✕
                                    </button>

                                </div>

                            </div>

                        </div>


                        {/* MODAL BODY */}

                        <div className="p-4 sm:p-6 lg:p-7 space-y-7">

                            {/* OVERALL VERIFICATION SUMMARY */}

                            <div
                                className={`rounded-3xl border p-5 sm:p-6 ${
                                    identityFullyVerified
                                        ? "bg-green-50 border-green-200"
                                        : identityVerification?.status ===
                                          "failed"
                                        ? "bg-red-50 border-red-200"
                                        : "bg-amber-50 border-amber-200"
                                }`}
                            >

                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                                    <div className="flex items-start gap-4">

                                        <div
                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                                identityFullyVerified
                                                    ? "bg-green-100 text-green-600"
                                                    : identityVerification?.status ===
                                                      "failed"
                                                    ? "bg-red-100 text-red-600"
                                                    : "bg-amber-100 text-amber-600"
                                            }`}
                                        >
                                            {identityFullyVerified ? (
                                                <CheckCircle2 className="w-6 h-6" />
                                            ) : identityVerification?.status ===
                                              "failed" ? (
                                                <ShieldAlert className="w-6 h-6" />
                                            ) : (
                                                <Clock3 className="w-6 h-6" />
                                            )}
                                        </div>

                                        <div>

                                            <h3 className="text-lg font-bold text-gray-800">
                                                Identity Verification Status
                                            </h3>

                                            <p className="text-sm text-gray-600 mt-1">
                                                {identityFullyVerified
                                                    ? "Document verification and the required selfie verification have been completed."
                                                    : identityVerification?.failureReason ||
                                                      "Identity verification is not fully completed yet."}
                                            </p>

                                        </div>

                                    </div>


                                    <div className="flex flex-wrap gap-2">

                                        <span
                                            className={`px-4 py-2 rounded-xl text-sm font-bold ${
                                                identityFullyVerified
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-white text-gray-700"
                                            }`}
                                        >
                                            Status:{" "}
                                            {identityVerification?.status ||
                                                "pending"}
                                        </span>

                                        {identityVerification?.verifiedAt && (
                                            <span className="px-4 py-2 rounded-xl bg-white text-gray-600 text-xs font-semibold">
                                                Verified:{" "}
                                                {formatDate(
                                                    identityVerification.verifiedAt
                                                )}
                                            </span>
                                        )}

                                    </div>

                                </div>

                            </div>


                            {/* DOCUMENT IMAGES */}

                            <VerificationSection
                                title="Uploaded Identity Documents"
                                icon={
                                    <FileText className="w-5 h-5" />
                                }
                            >

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                                    <DocumentCard
                                        title="Driving License"
                                        image={
                                            docs.licenseImage
                                        }
                                        emptyText="Driving license not uploaded yet."
                                        onPreview={
                                            setPreviewImage
                                        }
                                    />

                                    <DocumentCard
                                        title="Passport"
                                        image={
                                            docs.passportImage
                                        }
                                        emptyText="Passport not uploaded yet."
                                        onPreview={
                                            setPreviewImage
                                        }
                                    />

                                </div>

                            </VerificationSection>


                            {/* DOCUMENT VERIFICATION DETAILS */}

                            {docs.licenseImage && (
                                <DocumentVerificationPanel
                                    title="Driving Licence"
                                    type="license"
                                    verification={
                                        identityVerification
                                            ?.documents
                                            ?.license
                                    }
                                    data={
                                        identityData?.license
                                    }
                                />
                            )}

                            {docs.passportImage && (
                                <DocumentVerificationPanel
                                    title="Passport"
                                    type="passport"
                                    verification={
                                        identityVerification
                                            ?.documents
                                            ?.passport
                                    }
                                    data={
                                        identityData?.passport
                                    }
                                />
                            )}


                            {/* SELFIE */}

                            <SelfieVerificationPanel
                                selfie={
                                    identityVerification
                                        ?.selfie
                                }
                            />


                            {/* PROGRESS */}

                            <div className="rounded-2xl border border-gray-200 bg-white p-5">

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                                    <div className="flex items-center gap-3">

                                        <RefreshCw className="w-5 h-5 text-gray-400" />

                                        <div>

                                            <h4 className="font-bold text-gray-800">
                                                Verification Progress
                                            </h4>

                                            <p className="text-xs text-gray-500 mt-1">
                                                This information refreshes automatically.
                                            </p>

                                        </div>

                                    </div>


                                    <div className="flex flex-wrap gap-2">

                                        <span
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                                                licenseVerified
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-500"
                                            }`}
                                        >
                                            Licence{" "}
                                            {licenseVerified
                                                ? "✓"
                                                : "Pending"}
                                        </span>

                                        <span
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                                                passportVerified
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-500"
                                            }`}
                                        >
                                            Passport{" "}
                                            {passportVerified
                                                ? "✓"
                                                : "Pending"}
                                        </span>

                                        <span
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                                                selfieVerified
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-500"
                                            }`}
                                        >
                                            Selfie{" "}
                                            {selfieVerified
                                                ? "✓"
                                                : "Pending"}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* IMAGE PREVIEW */}

                    <PreviewModal
                        image={
                            previewImage
                        }
                        onClose={() =>
                            setPreviewImage(
                                null
                            )
                        }
                    />

                </div>
            )}
        </div>
    );
}









































// import {
//     FileText,
//     ChevronDown,
//     CheckCircle2,
//     Clock3,
//     ShieldCheck,
//     ShieldAlert,
//     UserRound,
//     CreditCard,
//     ScanFace,
//     Image as ImageIcon,
//     CalendarDays,
//     Globe2,
//     MapPin,
//     Hash,
//     RefreshCw,
//     ExternalLink,
//     Download,
//     AlertTriangle,
//     Search,
//     Shield,
// } from "lucide-react";

// import {
//     useEffect,
//     useLayoutEffect,
//     useState,
//     useRef,
// } from "react";

// import {
//     useParams,
//     useNavigate,
// } from "react-router-dom";

// import DocumentCard from "./DocumentCard";
// import PreviewModal from "./PreviewModal";
// import toast from "react-hot-toast";
// import axios from "axios";

// import Portal from "../../components/Portal";

// const API_BASE_URL = (
//     import.meta.env.VITE_API_URL ||
//     window.location.origin
// ).replace(/\/+$/, "");

// /* ============================================================
//    TYPES
// ============================================================ */

// interface SignerStatus {
//     role: string;
//     signed: boolean;

//     email?: string;
//     name?: string;

//     recipientId?: string;
//     routingOrder?: string;
//     clientUserId?: string;
// }

// interface DocItem {
//     name: string;
//     key?: string;
//     status?: "Filled" | "Not Filled";

//     envelopeId?: string;

//     signingStatus?: {
//         completed: number;
//         total: number;
//         allSigned: boolean;
//         signers: SignerStatus[];
//     };
// }

// /* ============================================================
//    IDENTITY VERIFICATION TYPES
// ============================================================ */

// interface DocumentVerificationStatus {
//     uploaded?: boolean;
//     verified?: boolean;
//     confidence?: number;
//     verifiedAt?: string | null;
// }

// interface ExtractedDocumentData {
//     documentType?: string;

//     fullName?: string;
//     firstName?: string;
//     lastName?: string;

//     documentNumber?: string;

//     dateOfBirth?: string;
//     issueDate?: string;
//     expiryDate?: string;

//     nationality?: string;

//     issuingCountry?: string;
//     issuingProvince?: string;

//     address?: string;

//     sex?: string;
//     placeOfBirth?: string;

//     class?: string;
//     restrictions?: string;

//     raw?: any;
// }

// interface SelfieComparison {
//     documentNumberMatch?: boolean;
//     nameMatch?: boolean;
//     dateOfBirthMatch?: boolean;
//     expiryDateMatch?: boolean;
//     documentTypeMatch?: boolean;
//     issuingCountryMatch?: boolean;
//     nationalityMatch?: boolean;
//     faceMatch?: boolean;
// }

// interface SelfieVerification {
//     selfieImage?: string;

//     uploaded?: boolean;
//     verified?: boolean;

//     documentType?: "license" | "passport" | null;

//     faceDetected?: boolean;
//     documentDetected?: boolean;
//     documentHeld?: boolean;

//     documentTypeMatches?: boolean;
//     documentDataMatches?: boolean;

//     faceVisuallyConsistent?: boolean;
//     imageQualityGood?: boolean;

//     confidence?: number;

//     extractedDocumentData?: ExtractedDocumentData;

//     comparison?: SelfieComparison;

//     verifiedAt?: string | null;
// }

// interface IdentityVerification {
//     status?:
//         | "pending"
//         | "document_verified"
//         | "selfie_pending"
//         | "verified"
//         | "failed";

//     documents?: {
//         license?: DocumentVerificationStatus;
//         passport?: DocumentVerificationStatus;
//     };

//     selfie?: SelfieVerification;

//     failureReason?: string;

//     verifiedAt?: string | null;
// }

// interface PartyIdentityData {
//     license?: ExtractedDocumentData;
//     passport?: ExtractedDocumentData;
// }

// interface PartyData {
//     licenseImage?: string;
//     passportImage?: string;

//     identityData?: PartyIdentityData;

//     identityVerification?: IdentityVerification;
// }

// /* ============================================================
//    AML / DILISENSE TYPES
// ============================================================ */

// /*
//  * These are application-side AML fields.
//  *
//  * The backend can populate these from the AML provider.
//  *
//  * They intentionally remain optional so the admin does not
//  * break if the provider returns only part of the information.
//  */

// interface AmlHit {
//     name?: string;
//     matchType?: string;
//     category?: string;
//     source?: string;
//     status?: string;
//     score?: number;
//     details?: string;
// }

// interface AmlScreening {
//     required?: boolean;

//     status?:
//         | "not_required"
//         | "pending"
//         | "processing"
//         | "screened"
//         | "completed"
//         | "matched"
//         | "hits_found"
//         | "failed"
//         | string;

//     provider?: string;

//     requestId?: string;

//     screeningId?: string;

//     searchedName?: string;

//     searchedDob?: string;

//     searchedGender?: string;

//     totalHits?: number;

//     matched?: boolean;

//     matchFound?: boolean;

//     result?: string;

//     riskLevel?: string;

//     screenedAt?: string | null;

//     completedAt?: string | null;

//     generatedAt?: string | null;

//     error?: string;

//     hits?: AmlHit[];

//     reportAvailable?: boolean;

//     reportUrl?: string;

//     reportPdf?: string;
// }

// /*
//  * Keep DiliSense report information because your current
//  * backend stores the PDF in dilisenseReport.
//  */

// interface DiliSenseReport {
//     generated?: boolean;
//     status?:
//         | "not_required"
//         | "pending"
//         | "generated"
//         | "failed"
//         | string;
//     triggeredBy?: string[];
//     searchedName?: string;
//     searchedDob?: string;
//     searchedGender?: string;
//     generatedAt?: string | null;
//     error?: string;
//     /*
//      * Report URL generated/provided by the backend.
//      * Optional because the frontend can fall back
//      * to the DiliSense report API endpoint.
//      */
//     reportUrl?: string;
//     /*
//      * Optional AML information if backend starts returning it
//      * inside dilisenseReport.
//      */
//     provider?: string;
//     requestId?: string;
//     screeningId?: string;
//     totalHits?: number;
//     matched?: boolean;
//     matchFound?: boolean;
//     result?: string;
//     riskLevel?: string;
//     screenedAt?: string | null;
//     completedAt?: string | null;
//     hits?: AmlHit[];
//     reportAvailable?: boolean;
// }

// /* ============================================================
//    CLIENT FINTRAC TYPES
// ============================================================ */

// interface ClientFintracData {
//     clientPoliticallyExposed?: "yes" | "no" | "";

//     clientFamilyGovernment?: "yes" | "no" | "";

//     clientThirdParty?: "yes" | "no" | "";

//     dilisenseReport?: DiliSenseReport | null;

//     /*
//      * New preferred AML field.
//      *
//      * If your backend stores AML directly here, the admin
//      * will use this.
//      */
//     amlScreening?: AmlScreening | null;

//     /*
//      * Alternative naming supported for compatibility.
//      */
//     aml?: AmlScreening | null;
// }

// /* ============================================================
//    DATA
// ============================================================ */

// const generalDocs: DocItem[] = [
//     {
//         name: "FINTRAC - Individual Identification Information Record Form",
//         key: "fintrac",
//     },
//     {
//         name: "FINTRAC - Politically Exposed Person Checklist Form",
//         key: "pep",
//     },
//     {
//         name: "Consumer Relationships Guide (Print Friendly)",
//         key: "crg",
//     },
// ];

// const buyingDocsDefault: DocItem[] = [
//     {
//         name: "Exclusive Buyer Representation Agreement (Designated Agency)",
//         key: "EBRADA",
//     },
//     {
//         name: "Exclusive Buyer Representation Agreement Amendment",
//         key: "EBRAA",
//     },
//     {
//         name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)",
//         key: "EBRATDA",
//     },
//     {
//         name: "Residential Purchase Contract",
//         key: "RPC",
//     },
// ];

// const sellingDocsDefault: DocItem[] = [
//     {
//         name: "Seller Customer Status Acknowledgment and Fee Agreement",
//         key: "SCSAAFA",
//     },
//     {
//         name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing",
//         key: "IDMMGOL",
//     },
//     {
//         name: "Exclusive Seller Representation Agreement Amendment",
//         key: "ESRAA",
//     },
// ];

// /* ============================================================
//    STATUS BADGE
// ============================================================ */

// const StatusBadge = ({
//     status,
// }: {
//     status: string;
// }) => {
//     const isFilled =
//         status === "Filled";

//     return (
//         <div
//             className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${
//                 isFilled
//                     ? "bg-green-50 text-green-700 border-green-200"
//                     : "bg-yellow-50 text-red-700 border-red-200"
//             }`}
//         >
//             <span
//                 className={`w-2 h-2 rounded-full ${
//                     isFilled
//                         ? "bg-green-500"
//                         : "bg-red-500"
//                 }`}
//             />

//             {status}
//         </div>
//     );
// };

// /* ============================================================
//    SIGNATURE STATUS
// ============================================================ */

// const SignatureStatus = ({
//     doc,
//     partyId,
// }: {
//     doc: DocItem;
//     partyId: string;
// }) => {
//     const signingStatus =
//         doc.signingStatus;

//     const [open, setOpen] =
//         useState(false);

//     const badgeRef =
//         useRef<HTMLDivElement>(null);

//     const popupRef =
//         useRef<HTMLDivElement>(null);

//     const closeTimeout =
//         useRef<ReturnType<typeof setTimeout> | null>(
//             null
//         );

//     const [popupPos, setPopupPos] =
//         useState({
//             top: 0,
//             left: 0,
//         });

//     if (!signingStatus) {
//         return null;
//     }

//     const showPopup = () => {
//         cancelClose();
//         setOpen(true);
//     };

//     const scheduleClose = () => {
//         closeTimeout.current =
//             setTimeout(() => {
//                 setOpen(false);
//             }, 250);
//     };

//     const cancelClose = () => {
//         if (closeTimeout.current) {
//             clearTimeout(
//                 closeTimeout.current
//             );

//             closeTimeout.current = null;
//         }
//     };

//     useLayoutEffect(() => {
//         if (!open) return;
//         if (!badgeRef.current) return;
//         if (!popupRef.current) return;

//         const rect =
//             badgeRef.current.getBoundingClientRect();

//         const popupRect =
//             popupRef.current.getBoundingClientRect();

//         const popupHeight =
//             popupRect.height;

//         const popupWidth =
//             popupRect.width;

//         let left = rect.left;

//         if (
//             left + popupWidth >
//             window.innerWidth - 10
//         ) {
//             left =
//                 window.innerWidth -
//                 popupWidth -
//                 10;
//         }

//         if (left < 10) {
//             left = 10;
//         }

//         const openUp =
//             window.innerHeight -
//                 rect.bottom <
//             popupHeight + 16;

//         let top = openUp
//             ? rect.top -
//               popupHeight -
//               4
//             : rect.bottom + 4;

//         if (top < 10) {
//             top = 10;
//         }

//         if (
//             top + popupHeight >
//             window.innerHeight - 10
//         ) {
//             top =
//                 window.innerHeight -
//                 popupHeight -
//                 10;
//         }

//         setPopupPos({
//             left,
//             top,
//         });
//     }, [open]);

//     const resendReminder = async (
//         signer: SignerStatus
//     ) => {
//         try {
//             if (!partyId) {
//                 toast.error(
//                     "Party ID not found."
//                 );
//                 return;
//             }

//             if (!signer.recipientId) {
//                 toast.error(
//                     "Recipient ID not found."
//                 );
//                 return;
//             }

//             const res =
//                 await fetch(`${API_BASE_URL}/api/docusign/remind-signer`,
//                     {
//                         method: "POST",
//                         headers: {
//                             "Content-Type":
//                                 "application/json",
//                         },
//                         body: JSON.stringify({
//                             partyId,
//                             documentType:
//                                 doc.key,
//                             recipientId:
//                                 signer.recipientId,
//                         }),
//                     }
//                 );

//             const data =
//                 await res.json();

//             if (!res.ok) {
//                 throw new Error(
//                     data.message ||
//                         "Failed to send reminder."
//                 );
//             }

//             toast.success(
//                 data.message ||
//                     "Reminder email sent successfully."
//             );
//         } catch (err: any) {
//             console.error(err);

//             toast.error(
//                 err.message ||
//                     "Unable to send reminder."
//             );
//         }
//     };

//     return (
//         <div
//             ref={badgeRef}
//             onMouseEnter={() => {
//                 cancelClose();
//                 showPopup();
//             }}
//             onMouseLeave={
//                 scheduleClose
//             }
//             className="inline-block"
//         >
//             <button
//                 type="button"
//                 className="
//                     flex items-center gap-2
//                     px-3 py-2
//                     rounded-xl
//                     bg-slate-50
//                     border border-slate-200
//                     hover:bg-white
//                     transition-all
//                 "
//             >
//                 <span className="text-sm font-semibold text-gray-700">
//                     {
//                         signingStatus.completed
//                     }
//                     /
//                     {
//                         signingStatus.total
//                     }{" "}
//                     Signed
//                 </span>

//                 <ChevronDown className="w-4 h-4 text-gray-500" />
//             </button>

//             {open && (
//                 <Portal>
//                     <div
//                         ref={popupRef}
//                         onMouseEnter={
//                             cancelClose
//                         }
//                         onMouseLeave={
//                             scheduleClose
//                         }
//                         style={{
//                             position:
//                                 "fixed",
//                             top: popupPos.top,
//                             left: popupPos.left,
//                             zIndex: 99999,
//                         }}
//                         className="
//                             w-80
//                             rounded-2xl
//                             border border-gray-200
//                             bg-white
//                             shadow-2xl
//                             p-5
//                         "
//                     >
//                         <div className="flex items-center justify-between mb-5">
//                             <h4 className="font-semibold text-gray-800">
//                                 Signature Progress
//                             </h4>

//                             <span className="font-bold text-[#B8860B]">
//                                 {
//                                     signingStatus.completed
//                                 }
//                                 /
//                                 {
//                                     signingStatus.total
//                                 }
//                             </span>
//                         </div>

//                         <div className="space-y-3">
//                             {signingStatus.signers.map(
//                                 (
//                                     signer
//                                 ) => (
//                                     <div
//                                         key={
//                                             signer.role
//                                         }
//                                         className="
//                                             rounded-xl
//                                             border
//                                             border-gray-200
//                                             p-3
//                                         "
//                                     >
//                                         <div className="flex justify-between items-start gap-3">
//                                             <div className="flex gap-3">
//                                                 {signer.signed ? (
//                                                     <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
//                                                 ) : (
//                                                     <Clock3 className="w-5 h-5 text-yellow-500 mt-0.5" />
//                                                 )}

//                                                 <div>
//                                                     <div className="font-medium text-sm">
//                                                         {
//                                                             signer.role
//                                                         }
//                                                     </div>

//                                                     {signer.name && (
//                                                         <div className="text-xs text-gray-600">
//                                                             {
//                                                                 signer.name
//                                                             }
//                                                         </div>
//                                                     )}

//                                                     {signer.email && (
//                                                         <div className="text-xs text-gray-500 break-all">
//                                                             {
//                                                                 signer.email
//                                                             }
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             <span
//                                                 className={`text-xs font-semibold px-2 py-1 rounded-full ${
//                                                     signer.signed
//                                                         ? "bg-green-100 text-green-700"
//                                                         : "bg-yellow-100 text-yellow-700"
//                                                 }`}
//                                             >
//                                                 {signer.signed
//                                                     ? "Signed"
//                                                     : "Pending"}
//                                             </span>
//                                         </div>

//                                         {!signer.signed &&
//                                             (signer.recipientId ? (
//                                                 <button
//                                                     type="button"
//                                                     onClick={() =>
//                                                         resendReminder(
//                                                             signer
//                                                         )
//                                                     }
//                                                     className="
//                                                         mt-3
//                                                         w-full
//                                                         rounded-lg
//                                                         bg-blue-600
//                                                         hover:bg-blue-700
//                                                         text-white
//                                                         text-xs
//                                                         font-semibold
//                                                         py-2
//                                                         transition
//                                                     "
//                                                 >
//                                                     Send Reminder
//                                                 </button>
//                                             ) : (
//                                                 <div
//                                                     className="
//                                                         mt-3
//                                                         rounded-lg
//                                                         border
//                                                         border-amber-200
//                                                         bg-amber-50
//                                                         px-3
//                                                         py-2
//                                                         text-center
//                                                         text-xs
//                                                         font-medium
//                                                         text-amber-700
//                                                     "
//                                                 >
//                                                     You haven't sent this document for signature yet.
//                                                 </div>
//                                             ))}
//                                     </div>
//                                 )
//                             )}
//                         </div>

//                         <div className="mt-5">
//                             <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
//                                 <div
//                                     className="h-full rounded-full bg-green-500"
//                                     style={{
//                                         width: `${
//                                             (signingStatus.completed /
//                                                 Math.max(
//                                                     signingStatus.total,
//                                                     1
//                                                 )) *
//                                             100
//                                         }%`,
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                 </Portal>
//             )}
//         </div>
//     );
// };

// /* ============================================================
//    VERIFICATION HELPERS
// ============================================================ */

// const formatDate = (
//     value?: string | null
// ) => {
//     if (!value) return "-";

//     try {
//         const date =
//             new Date(value);

//         if (
//             Number.isNaN(
//                 date.getTime()
//             )
//         ) {
//             return value;
//         }

//         return date.toLocaleString();
//     } catch {
//         return value;
//     }
// };

// /* ============================================================
//    VERIFICATION PILL
// ============================================================ */

// const VerificationPill = ({
//     value,
//     trueText = "Verified",
//     falseText = "Not Verified",
// }: {
//     value?: boolean;
//     trueText?: string;
//     falseText?: string;
// }) => {
//     const passed =
//         value === true;

//     return (
//         <span
//             className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
//                 passed
//                     ? "bg-green-100 text-green-700"
//                     : "bg-red-100 text-red-700"
//             }`}
//         >
//             {passed ? (
//                 <CheckCircle2 className="w-3.5 h-3.5" />
//             ) : (
//                 <ShieldAlert className="w-3.5 h-3.5" />
//             )}

//             {passed
//                 ? trueText
//                 : falseText}
//         </span>
//     );
// };

// /* ============================================================
//    INFO ROW
// ============================================================ */

// const InfoRow = ({
//     icon,
//     label,
//     value,
// }: {
//     icon?: React.ReactNode;
//     label: string;
//     value?: React.ReactNode;
// }) => {
//     return (
//         <div
//             className="
//                 flex
//                 flex-col
//                 sm:flex-row
//                 sm:items-start
//                 gap-2
//                 py-2.5
//                 border-b
//                 border-gray-100
//                 last:border-b-0
//             "
//         >
//             <div className="flex items-center gap-2 sm:w-44 flex-shrink-0">
//                 {icon && (
//                     <span className="text-gray-400">
//                         {icon}
//                     </span>
//                 )}

//                 <span className="text-xs font-semibold text-gray-500">
//                     {label}
//                 </span>
//             </div>

//             <div className="text-sm font-medium text-gray-800 break-words min-w-0">
//                 {value || "-"}
//             </div>
//         </div>
//     );
// };

// /* ============================================================
//    VERIFICATION SECTION
// ============================================================ */

// const VerificationSection = ({
//     title,
//     icon,
//     children,
// }: {
//     title: string;
//     icon?: React.ReactNode;
//     children: React.ReactNode;
// }) => {
//     return (
//         <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
//             <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
//                 <div className="w-9 h-9 rounded-xl bg-[#B8860B]/10 flex items-center justify-center text-[#B8860B]">
//                     {icon}
//                 </div>

//                 <h3 className="font-bold text-gray-800">
//                     {title}
//                 </h3>
//             </div>

//             <div className="p-5">
//                 {children}
//             </div>
//         </div>
//     );
// };

// /* ============================================================
//    DOCUMENT VERIFICATION PANEL
// ============================================================ */

// const DocumentVerificationPanel = ({
//     title,
//     type,
//     verification,
//     data,
// }: {
//     title: string;
//     type: "license" | "passport";
//     verification?: DocumentVerificationStatus;
//     data?: ExtractedDocumentData;
// }) => {
//     const verified =
//         verification?.verified === true;

//     return (
//         <VerificationSection
//             title={`${title} Verification`}
//             icon={
//                 <CreditCard className="w-5 h-5" />
//             }
//         >
//             <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
//                 <div>
//                     <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//                         Document Type
//                     </div>

//                     <div className="mt-1 text-base font-bold text-gray-800">
//                         {type ===
//                         "license"
//                             ? "Driving Licence"
//                             : "Passport"}
//                     </div>
//                 </div>

//                 <div className="flex flex-wrap items-center gap-2">
//                     <span
//                         className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
//                             verified
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-red-100 text-red-700"
//                         }`}
//                     >
//                         {verified ? (
//                             <CheckCircle2 className="w-4 h-4" />
//                         ) : (
//                             <ShieldAlert className="w-4 h-4" />
//                         )}

//                         {verified
//                             ? "AI Verified"
//                             : "Not Verified"}
//                     </span>

//                     {verification?.uploaded && (
//                         <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
//                             Uploaded
//                         </span>
//                     )}
//                 </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
//                 <InfoRow
//                     icon={
//                         <ShieldCheck className="w-4 h-4" />
//                     }
//                     label="AI Confidence"
//                     value={
//                         verification?.confidence !==
//                         undefined
//                             ? `${verification.confidence}%`
//                             : "-"
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Verified At"
//                     value={formatDate(
//                         verification?.verifiedAt
//                     )}
//                 />

//                 <InfoRow
//                     icon={
//                         <UserRound className="w-4 h-4" />
//                     }
//                     label="Full Name"
//                     value={
//                         data?.fullName
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Hash className="w-4 h-4" />
//                     }
//                     label="Document Number"
//                     value={
//                         data?.documentNumber
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Date of Birth"
//                     value={
//                         data?.dateOfBirth
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Issue Date"
//                     value={
//                         data?.issueDate
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Expiry Date"
//                     value={
//                         data?.expiryDate
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Globe2 className="w-4 h-4" />
//                     }
//                     label="Nationality"
//                     value={
//                         data?.nationality
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Globe2 className="w-4 h-4" />
//                     }
//                     label="Issuing Country"
//                     value={
//                         data?.issuingCountry
//                     }
//                 />

//                 {type ===
//                     "license" && (
//                     <InfoRow
//                         icon={
//                             <MapPin className="w-4 h-4" />
//                         }
//                         label="Issuing Province"
//                         value={
//                             data?.issuingProvince
//                         }
//                     />
//                 )}

//                 <InfoRow
//                     label="Sex"
//                     value={
//                         data?.sex
//                     }
//                 />

//                 <InfoRow
//                     label="Place of Birth"
//                     value={
//                         data?.placeOfBirth
//                     }
//                 />

//                 {type ===
//                     "license" && (
//                     <>
//                         <InfoRow
//                             label="Class"
//                             value={
//                                 data?.class
//                             }
//                         />

//                         <InfoRow
//                             label="Restrictions"
//                             value={
//                                 data?.restrictions
//                             }
//                         />
//                     </>
//                 )}

//                 <InfoRow
//                     icon={
//                         <MapPin className="w-4 h-4" />
//                     }
//                     label="Address"
//                     value={
//                         data?.address
//                     }
//                 />
//             </div>
//         </VerificationSection>
//     );
// };

// /* ============================================================
//    SELFIE VERIFICATION PANEL
// ============================================================ */

// const SelfieVerificationPanel = ({
//     selfie,
// }: {
//     selfie?: SelfieVerification;
// }) => {
//     if (!selfie) {
//         return (
//             <VerificationSection
//                 title="Selfie Verification"
//                 icon={
//                     <ScanFace className="w-5 h-5" />
//                 }
//             >
//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
//                     <ScanFace className="w-10 h-10 mx-auto text-gray-300" />

//                     <p className="mt-3 text-sm font-semibold text-gray-600">
//                         No selfie verification has been submitted yet.
//                     </p>
//                 </div>
//             </VerificationSection>
//         );
//     }

//     const verified =
//         selfie.verified === true;

//     const comparison =
//         selfie.comparison || {};

//     return (
//         <VerificationSection
//             title="Selfie Verification"
//             icon={
//                 <ScanFace className="w-5 h-5" />
//             }
//         >
//             <div className="space-y-6">

//                 {selfie.selfieImage ? (
//                     <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
//                         <div className="flex items-center justify-between gap-3 mb-4">
//                             <div>
//                                 <h4 className="font-bold text-gray-800">
//                                     Submitted Selfie
//                                 </h4>

//                                 <p className="text-xs text-gray-500 mt-1">
//                                     Actual selfie stored during identity verification.
//                                 </p>
//                             </div>

//                             <ImageIcon className="w-5 h-5 text-gray-400" />
//                         </div>

//                         <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white flex justify-center">
//                             <img
//                                 src={
//                                     selfie.selfieImage
//                                 }
//                                 alt="Submitted identity verification selfie"
//                                 className="
//                                     max-h-[500px]
//                                     w-full
//                                     object-contain
//                                     bg-gray-100
//                                 "
//                             />
//                         </div>
//                     </div>
//                 ) : (
//                     <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
//                         <ImageIcon className="w-10 h-10 mx-auto text-gray-300" />

//                         <p className="mt-3 text-sm font-semibold text-gray-600">
//                             Selfie image is not available.
//                         </p>
//                     </div>
//                 )}

//                 <div
//                     className={`rounded-2xl border p-5 ${
//                         verified
//                             ? "border-green-200 bg-green-50"
//                             : "border-red-200 bg-red-50"
//                     }`}
//                 >
//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                         <div className="flex items-center gap-3">

//                             {verified ? (
//                                 <CheckCircle2 className="w-7 h-7 text-green-600" />
//                             ) : (
//                                 <ShieldAlert className="w-7 h-7 text-red-600" />
//                             )}

//                             <div>
//                                 <h4
//                                     className={`font-bold ${
//                                         verified
//                                             ? "text-green-800"
//                                             : "text-red-800"
//                                     }`}
//                                 >
//                                     {verified
//                                         ? "Selfie Verified"
//                                         : "Selfie Verification Failed"}
//                                 </h4>

//                                 <p className="text-xs text-gray-600 mt-1">
//                                     {selfie.documentType ===
//                                     "license"
//                                         ? "Verified against Driving Licence"
//                                         : selfie.documentType ===
//                                           "passport"
//                                         ? "Verified against Passport"
//                                         : "Verification document not selected"}
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="flex flex-wrap gap-2">
//                             <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-bold text-gray-700">
//                                 Confidence:{" "}
//                                 {selfie.confidence ??
//                                     0}
//                                 %
//                             </span>

//                             {selfie.verifiedAt && (
//                                 <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold text-gray-600">
//                                     {formatDate(
//                                         selfie.verifiedAt
//                                     )}
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 <div>
//                     <h4 className="text-sm font-bold text-gray-800 mb-3">
//                         Verification Checks
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Detected
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.faceDetected
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Detected
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentDetected
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Held
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentHeld
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Type
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentTypeMatches
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Data
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentDataMatches
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Consistency
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.faceVisuallyConsistent
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Image Quality
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.imageQualityGood
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Submitted
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.uploaded
//                                 }
//                                 trueText="Yes"
//                                 falseText="No"
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
//                     <h4 className="text-sm font-bold text-gray-800 mb-4">
//                         Document Used for Selfie
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

//                         <InfoRow
//                             label="Document Type"
//                             value={
//                                 selfie.documentType ===
//                                 "license"
//                                     ? "Driving Licence"
//                                     : selfie.documentType ===
//                                       "passport"
//                                     ? "Passport"
//                                     : "-"
//                             }
//                         />

//                         <InfoRow
//                             label="Selfie Confidence"
//                             value={`${selfie.confidence ?? 0}%`}
//                         />
//                     </div>
//                 </div>

//                 <div>
//                     <h4 className="text-sm font-bold text-gray-800 mb-3">
//                         Document Comparison
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Number
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.documentNumberMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Name
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.nameMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Date of Birth
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.dateOfBirthMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Expiry Date
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.expiryDateMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Type
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.documentTypeMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Issuing Country
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.issuingCountryMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Nationality
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.nationalityMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Match
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.faceMatch
//                                 }
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {selfie.extractedDocumentData && (
//                     <div className="rounded-2xl border border-gray-200 overflow-hidden">

//                         <div className="px-5 py-4 bg-gray-50 border-b border-gray-200">

//                             <h4 className="font-bold text-gray-800">
//                                 OCR Data From Document in Selfie
//                             </h4>

//                             <p className="text-xs text-gray-500 mt-1">
//                                 Information detected from the physical document visible in the submitted selfie.
//                             </p>

//                         </div>

//                         <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6">

//                             <InfoRow
//                                 label="Document Type"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .documentType
//                                 }
//                             />

//                             <InfoRow
//                                 label="Full Name"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .fullName
//                                 }
//                             />

//                             <InfoRow
//                                 label="Document Number"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .documentNumber
//                                 }
//                             />

//                             <InfoRow
//                                 label="Date of Birth"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .dateOfBirth
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issue Date"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issueDate
//                                 }
//                             />

//                             <InfoRow
//                                 label="Expiry Date"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .expiryDate
//                                 }
//                             />

//                             <InfoRow
//                                 label="Nationality"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .nationality
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issuing Country"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issuingCountry
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issuing Province"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issuingProvince
//                                 }
//                             />

//                             <InfoRow
//                                 label="Sex"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .sex
//                                 }
//                             />

//                             <InfoRow
//                                 label="Place of Birth"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .placeOfBirth
//                                 }
//                             />

//                             <InfoRow
//                                 label="Class"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .class
//                                 }
//                             />
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </VerificationSection>
//     );
// };

// /* ============================================================
//    SAFE API HELPER
// ============================================================ */

// const fetchJson = async (
//     endpoint: string,
//     options?: RequestInit
// ): Promise<any> => {
//     const response = await fetch(
//         endpoint,
//         options
//     );

//     const contentType =
//         response.headers.get("content-type") || "";

//     const text = await response.text();

//     let data: any = null;

//     if (text.trim()) {
//         try {
//             data = JSON.parse(text);
//         } catch {
//             if (!response.ok) {
//                 throw new Error(
//                     `${endpoint} returned HTTP ${response.status}`
//                 );
//             }

//             throw new Error(
//                 `${endpoint} returned a non-JSON response`
//             );
//         }
//     }

//     if (!response.ok) {
//         throw new Error(
//             data?.message ||
//                 `Request failed with HTTP ${response.status}`
//         );
//     }

//     if (
//         !contentType.includes("application/json") &&
//         data === null
//     ) {
//         throw new Error(
//             `${endpoint} returned an empty/non-JSON response`
//         );
//     }

//     return data;
// };

// const getFintracAmlTriggers = (
//     data?: ClientFintracData | null
// ): string[] => {
//     if (!data) {
//         return [];
//     }

//     const triggers: string[] = [];

//     if (
//         String(
//             data.clientPoliticallyExposed || ""
//         ).toLowerCase() === "yes"
//     ) {
//         triggers.push(
//             "politicallyExposed"
//         );
//     }

//     if (
//         String(
//             data.clientFamilyGovernment || ""
//         ).toLowerCase() === "yes"
//     ) {
//         triggers.push(
//             "familyPoliticallyExposed"
//         );
//     }

//     if (
//         String(
//             data.clientThirdParty || ""
//         ).toLowerCase() === "yes"
//     ) {
//         triggers.push(
//             "thirdPartyConducted"
//         );
//     }

//     return triggers;
// };

// const normalizeClientFintracData = (
//     ...sources: any[]
// ): ClientFintracData | null => {
//     const candidates: any[] = [];

//     const addCandidate = (value: any) => {
//         if (!value) return;

//         candidates.push(value);

//         if (value.data) {
//             candidates.push(value.data);
//         }

//         if (value.fintrac) {
//             candidates.push(value.fintrac);
//         }

//         if (value.clientFintrac) {
//             candidates.push(value.clientFintrac);
//         }

//         if (value.clientFINTRAC) {
//             candidates.push(value.clientFINTRAC);
//         }

//         if (value.fintracData) {
//             candidates.push(value.fintracData);
//         }
//     };

//     sources.forEach(addCandidate);

//     const readValue = (
//         keys: string[]
//     ): any => {
//         for (const candidate of candidates) {
//             for (const key of keys) {
//                 const value =
//                     candidate?.[key];

//                 if (
//                     value !== undefined &&
//                     value !== null &&
//                     value !== ""
//                 ) {
//                     return value;
//                 }
//             }
//         }

//         return "";
//     };

//     const politicallyExposed =
//         String(
//             readValue([
//                 "clientPoliticallyExposed",
//                 "politicallyExposed",
//                 "politicallyExposedIndividual",
//                 "politically_exposed",
//                 "isPoliticallyExposed",
//             ])
//         ).toLowerCase();

//     const familyGovernment =
//         String(
//             readValue([
//                 "clientFamilyGovernment",
//                 "familyPoliticallyExposed",
//                 "familyGovernment",
//                 "familyMemberGovernment",
//                 "familyPoliticallyExposedIndividual",
//                 "isFamilyPoliticallyExposed",
//             ])
//         ).toLowerCase();

//     const thirdParty =
//         String(
//             readValue([
//                 "clientThirdParty",
//                 "thirdPartyConducted",
//                 "thirdParty",
//                 "actingOnBehalfOfThirdParty",
//                 "isThirdParty",
//             ])
//         ).toLowerCase();

//     const hasAnyAnswer =
//         Boolean(
//             politicallyExposed ||
//             familyGovernment ||
//             thirdParty
//         );

//     if (!hasAnyAnswer) {
//         return null;
//     }

//     const normalizeYesNo = (
//         value: string
//     ): "yes" | "no" | "" => {
//         if (
//             value === "yes" ||
//             value === "true" ||
//             value === "1"
//         ) {
//             return "yes";
//         }

//         if (
//             value === "no" ||
//             value === "false" ||
//             value === "0"
//         ) {
//             return "no";
//         }

//         return "";
//     };

//     return {
//         clientPoliticallyExposed:
//             normalizeYesNo(
//                 politicallyExposed
//             ),

//         clientFamilyGovernment:
//             normalizeYesNo(
//                 familyGovernment
//             ),

//         clientThirdParty:
//             normalizeYesNo(
//                 thirdParty
//             ),

//         /*
//          * Preserve AML fields when the dedicated client endpoint
//          * actually returned them.
//          */
//         dilisenseReport:
//             candidates.find(
//                 (candidate) =>
//                     candidate?.dilisenseReport
//             )?.dilisenseReport ||
//             null,

//         amlScreening:
//             candidates.find(
//                 (candidate) =>
//                     candidate?.amlScreening
//             )?.amlScreening ||
//             null,

//         aml:
//             candidates.find(
//                 (candidate) =>
//                     candidate?.aml
//             )?.aml ||
//             null,
//     };
// };

// const normalizeAmlStatus = (
//     screening?: AmlScreening | null,
//     report?: DiliSenseReport | null,
//     amlRequired = false
// ): string => {
//     const screeningStatus =
//         String(
//             screening?.status || ""
//         ).trim().toLowerCase();

//     const reportStatus =
//         String(
//             report?.status || ""
//         ).trim().toLowerCase();

//     /*
//      * A generated flag is enough to identify a completed
//      * DiliSense report even if an older backend response
//      * does not contain status: "generated".
//      */
//     if (
//         report?.generated === true ||
//         reportStatus === "generated"
//     ) {
//         return "generated";
//     }

//     if (screeningStatus) {
//         return screeningStatus;
//     }

//     if (reportStatus) {
//         return reportStatus;
//     }

//     /*
//      * Most important fallback:
//      *
//      * FINTRAC says YES -> AML is required.
//      * If the provider record has not arrived yet, show
//      * Pending instead of incorrectly showing Not Required.
//      */
//     return amlRequired
//         ? "pending"
//         : "not_required";
// };

// /* ============================================================
//    AML STATUS HELPERS
// ============================================================ */

// const getAmlStatusLabel = (
//     status?: string
// ) => {
//     switch (
//         String(status || "").toLowerCase()
//     ) {
//         case "generated":
//             return "High Risk Individual";

//         case "screened":
//             return "Screening Completed";

//         case "completed":
//             return "Screening Completed";

//         case "matched":
//             return "Potential Match Found";

//         case "hits_found":
//             return "Potential Matches Found";

//         case "processing":
//             return "Screening Processing";

//         case "pending":
//             return "Screening Pending";

//         case "failed":
//             return "Screening Failed";

//         case "not_required":
//             return "Not Required";

//         default:
//             return status || "Unknown";
//     }
// };

// const isAmlCompleted = (
//     screening?: AmlScreening | null,
//     report?: DiliSenseReport | null
// ) => {
//     const status =
//         String(
//             screening?.status ||
//                 report?.status ||
//                 ""
//         ).toLowerCase();

//     return (
//         status === "screened" ||
//         status === "completed" ||
//         status === "generated" ||
//         status === "matched" ||
//         status === "hits_found" ||
//         report?.generated === true
//     );
// };

// const getAmlHitCount = (
//     screening?: AmlScreening | null,
//     report?: DiliSenseReport | null
// ) => {
//     if (
//         typeof screening?.totalHits ===
//         "number"
//     ) {
//         return screening.totalHits;
//     }

//     if (
//         typeof report?.totalHits ===
//         "number"
//     ) {
//         return report.totalHits;
//     }

//     if (
//         Array.isArray(
//             screening?.hits
//         )
//     ) {
//         return screening.hits.length;
//     }

//     if (
//         Array.isArray(report?.hits)
//     ) {
//         return report.hits.length;
//     }

//     return 0;
// };

// /* ============================================================
//    AML SCREENING PANEL
// ============================================================ */

// const AmlScreeningPanel = ({
//     screening,
//     report,
//     partyId,
//     fintracTriggers = [],
// }: {
//     screening?: AmlScreening | null;
//     report?: DiliSenseReport | null;
//     partyId?: string;
//     fintracTriggers?: string[];
// }) => {
//     /*
//      * Support both:
//      *
//      * clientFintrac.amlScreening
//      *
//      * and:
//      *
//      * clientFintrac.aml
//      *
//      * and existing:
//      *
//      * clientFintrac.dilisenseReport
//      */

//     const requiredByFintrac =
//         fintracTriggers.length > 0;

//     const effectiveStatus =
//         normalizeAmlStatus(
//             screening,
//             report,
//             requiredByFintrac
//         );

//     const status =
//         String(
//             effectiveStatus
//         ).toLowerCase();

//     const required =
//         requiredByFintrac ||
//         screening?.required === true ||
//         Boolean(
//             report?.triggeredBy &&
//             report.triggeredBy.length > 0
//         ) ||
//         Boolean(
//             report?.generated === true
//         ) ||
//         status !==
//             "not_required";

//     const completed =
//         isAmlCompleted(
//             screening,
//             report
//         );

//     const failed =
//         status ===
//         "failed";

//     const pending =
//         status ===
//             "pending" ||
//         status ===
//             "processing";

//     const hitCount =
//         getAmlHitCount(
//             screening,
//             report
//         );

//     const matchFound =
//         screening?.matched === true ||
//         screening?.matchFound === true ||
//         report?.matched === true ||
//         report?.matchFound === true ||
//         hitCount > 0;

//     const searchedName =
//         screening?.searchedName ||
//         report?.searchedName ||
//         "";

//     const searchedDob =
//         screening?.searchedDob ||
//         report?.searchedDob ||
//         "";

//     const searchedGender =
//         screening?.searchedGender ||
//         report?.searchedGender ||
//         "";

//     const generatedAt =
//         screening?.completedAt ||
//         screening?.screenedAt ||
//         screening?.generatedAt ||
//         report?.completedAt ||
//         report?.screenedAt ||
//         report?.generatedAt ||
//         null;

//     const reportAvailable =
//         screening?.reportAvailable ===
//             true ||
//         report?.reportAvailable ===
//             true ||
//         report?.generated ===
//             true;

//     const reportUrl =
//         screening?.reportUrl ||
//         report?.reportUrl ||
//         (
//             partyId
//                 ? `${API_BASE_URL}/api/fintracpdf/client/${partyId}/dilisense-report`
//                 : ""
//         );

//     const openReport = () => {
//         if (!reportUrl) {
//             toast.error(
//                 "AML report is not available."
//             );
//             return;
//         }

//         if (
//             !completed &&
//             !reportAvailable
//         ) {
//             toast.error(
//                 "AML report is not available yet."
//             );
//             return;
//         }

//         const absoluteReportUrl =
//             /^https?:\/\//i.test(reportUrl)
//                 ? reportUrl
//                 : `${API_BASE_URL}${reportUrl}`;

//         window.open(
//             absoluteReportUrl,
//             "_blank",
//             "noopener,noreferrer"
//         );
//     };

//     const downloadReport =
//         async () => {
//             if (!reportUrl) {
//                 toast.error(
//                     "AML report is not available."
//                 );
//                 return;
//             }

//             if (
//                 !completed &&
//                 !reportAvailable
//             ) {
//                 toast.error(
//                     "AML report is not available yet."
//                 );
//                 return;
//             }

//             try {
//                 const absoluteReportUrl =
//                     /^https?:\/\//i.test(
//                         reportUrl
//                     )
//                         ? reportUrl
//                         : `${API_BASE_URL}${reportUrl}`;

//                 const response =
//                     await axios.get(
//                         absoluteReportUrl,
//                         {
//                             responseType:
//                                 "blob",
//                             timeout: 120000,
//                         }
//                     );

//                 const blob =
//                     response.data;

//                 /*
//                  * Make sure the server really returned a PDF.
//                  */
//                 if (
//                     !blob ||
//                     blob.size === 0
//                 ) {
//                     throw new Error(
//                         "The AML report PDF is empty."
//                     );
//                 }

//                 const contentType = String(
//                     response.headers?.[
//                         "content-type"
//                     ] || ""
//                 ).toLowerCase();

//                 if (
//                     contentType &&
//                     !contentType.includes(
//                         "application/pdf"
//                     )
//                 ) {
//                     /*
//                      * If the server returned JSON as a blob,
//                      * try to read the error message.
//                      */
//                     try {
//                         const errorText =
//                             await blob.text();

//                         const errorJson =
//                             JSON.parse(
//                                 errorText
//                             );

//                         throw new Error(
//                             errorJson?.message ||
//                                 "Server did not return a PDF report."
//                         );
//                     } catch (
//                         parseError
//                     ) {
//                         if (
//                             parseError instanceof
//                             Error &&
//                             parseError.message !==
//                                 "Server did not return a PDF report."
//                         ) {
//                             throw parseError;
//                         }

//                         throw new Error(
//                             "Server did not return a PDF report."
//                         );
//                     }
//                 }

//                 const objectUrl =
//                     window.URL.createObjectURL(
//                         blob
//                     );

//                 const link =
//                     document.createElement(
//                         "a"
//                     );

//                 link.href =
//                     objectUrl;

//                 link.download =
//                     `DiliSense_AML_Report_${partyId || "client"}.pdf`;

//                 document.body.appendChild(
//                     link
//                 );

//                 link.click();

//                 link.remove();

//                 window.setTimeout(
//                     () => {
//                         window.URL.revokeObjectURL(
//                             objectUrl
//                         );
//                     },
//                     1000
//                 );

//                 toast.success(
//                     "AML report downloaded successfully."
//                 );
//             } catch (error: any) {
//                 console.error(
//                     "AML report download error:",
//                     error
//                 );

//                 let message =
//                     error?.response?.data
//                         ?.message ||
//                     error?.message ||
//                     "Unable to download AML report.";

//                 /*
//                  * Axios returns a Blob when responseType is blob,
//                  * including for many HTTP error responses.
//                  */
//                 if (
//                     error?.response?.data instanceof
//                     Blob
//                 ) {
//                     try {
//                         const errorText =
//                             await error.response.data.text();

//                         const errorJson =
//                             JSON.parse(
//                                 errorText
//                             );

//                         message =
//                             errorJson?.message ||
//                             message;
//                     } catch {
//                         // Keep the existing message.
//                     }
//                 }

//                 toast.error(
//                     message
//                 );
//             }
//         };

//     const triggeredBy =
//         report?.triggeredBy &&
//         report.triggeredBy.length > 0
//             ? report.triggeredBy
//             : fintracTriggers;

//     return (
//         <VerificationSection
//             title="AML Screening"
//             icon={
//                 <Shield className="w-5 h-5" />
//             }
//         >
//             <div className="space-y-6">

//                 {/* ==================================================
//                     STATUS
//                 ================================================== */}

//                 <div
//                     className={`rounded-2xl border p-5 ${
//                         !required
//                             ? "border-gray-200 bg-gray-50"
//                             : failed
//                             ? "border-red-200 bg-red-50"
//                             : pending
//                             ? "border-blue-200 bg-blue-50"
//                             : matchFound
//                             ? "border-amber-200 bg-amber-50"
//                             : completed
//                             ? "border-green-200 bg-green-50"
//                             : "border-gray-200 bg-gray-50"
//                     }`}
//                 >
//                     <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

//                         <div className="flex items-start gap-4">

//                             <div
//                                 className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
//                                     !required
//                                         ? "bg-gray-100 text-gray-500"
//                                         : failed
//                                         ? "bg-red-100 text-red-600"
//                                         : pending
//                                         ? "bg-blue-100 text-blue-600"
//                                         : matchFound
//                                         ? "bg-amber-100 text-amber-600"
//                                         : "bg-green-100 text-green-600"
//                                 }`}
//                             >
//                                 {!required ? (
//                                     <Shield className="w-6 h-6" />
//                                 ) : failed ? (
//                                     <ShieldAlert className="w-6 h-6" />
//                                 ) : pending ? (
//                                     <RefreshCw className="w-6 h-6 animate-spin" />
//                                 ) : matchFound ? (
//                                     <AlertTriangle className="w-6 h-6" />
//                                 ) : (
//                                     <CheckCircle2 className="w-6 h-6" />
//                                 )}
//                             </div>

//                             <div>

//                                 <h4 className="text-lg font-bold text-gray-800">
//                                     AML Screening Status
//                                 </h4>

//                                 <p className="mt-1 text-sm text-gray-600">
//                                     {getAmlStatusLabel(
//                                         effectiveStatus
//                                     )}
//                                 </p>

//                             </div>
//                         </div>

//                         <span
//                             className={`w-fit inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${
//                                 !required
//                                     ? "bg-gray-100 text-gray-600"
//                                     : failed
//                                     ? "bg-red-100 text-red-700"
//                                     : pending
//                                     ? "bg-blue-100 text-blue-700"
//                                     : matchFound
//                                     ? "bg-amber-100 text-amber-700"
//                                     : "bg-green-100 text-green-700"
//                             }`}
//                         >
//                             {getAmlStatusLabel(
//                                 effectiveStatus
//                             )}
//                         </span>

//                     </div>
//                 </div>


//                 {/* ==================================================
//                     NOT REQUIRED
//                 ================================================== */}

//                 {!required && (
//                     <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6">

//                         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                             <div className="flex items-start gap-3">

//                                 <Shield className="w-10 h-10 text-gray-300 flex-shrink-0" />

//                                 <div>
//                                     <h4 className="font-bold text-gray-700">
//                                         AML Screening Not Required by FINTRAC Answers
//                                     </h4>

//                                     <p className="mt-2 text-sm text-gray-500">
//                                         All FINTRAC AML-trigger questions are currently answered No.
//                                         An administrator can still manually request DiliSense screening when
//                                         additional AML due diligence is required.
//                                     </p>
//                                 </div>

//                             </div>

//                         </div>

//                     </div>
//                 )}


//                 {/* ==================================================
//                     SCREENING DETAILS
//                 ================================================== */}

//                 {required && (
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">

//                         <InfoRow
//                             icon={
//                                 <UserRound className="w-4 h-4" />
//                             }
//                             label="Searched Name"
//                             value={
//                                 searchedName
//                             }
//                         />

//                         <InfoRow
//                             icon={
//                                 <CalendarDays className="w-4 h-4" />
//                             }
//                             label="Searched DOB"
//                             value={
//                                 searchedDob
//                             }
//                         />

//                         <InfoRow
//                             label="Gender"
//                             value={
//                                 searchedGender
//                             }
//                         />

//                         <InfoRow
//                             label="Provider"
//                             value={
//                                 screening?.provider ||
//                                 report?.provider ||
//                                 "DiliSense"
//                             }
//                         />

//                         <InfoRow
//                             label="Request ID"
//                             value={
//                                 screening?.requestId ||
//                                 report?.requestId
//                             }
//                         />

//                         <InfoRow
//                             label="Screening ID"
//                             value={
//                                 screening?.screeningId ||
//                                 report?.screeningId
//                             }
//                         />

//                         <InfoRow
//                             label="Risk Level"
//                             value={
//                                 screening?.riskLevel ||
//                                 report?.riskLevel
//                             }
//                         />

//                         <InfoRow
//                             label="Completed At"
//                             value={formatDate(
//                                 generatedAt
//                             )}
//                         />

//                     </div>
//                 )}


//                 {/* ==================================================
//                     RESULT
//                 ================================================== */}

//                 {required &&
//                     completed && (
//                         <div
//                             className={`rounded-2xl border p-5 ${
//                                 matchFound
//                                     ? "border-amber-200 bg-amber-50"
//                                     : "border-green-200 bg-green-50"
//                             }`}
//                         >

//                             <div className="flex items-center justify-between gap-4">

//                                 <div className="flex items-center gap-3">

//                                     {matchFound ? (
//                                         <AlertTriangle className="w-6 h-6 text-amber-600" />
//                                     ) : (
//                                         <CheckCircle2 className="w-6 h-6 text-green-600" />
//                                     )}

//                                     <div>

//                                         <h4
//                                             className={`font-bold ${
//                                                 matchFound
//                                                     ? "text-amber-800"
//                                                     : "text-green-800"
//                                             }`}
//                                         >
//                                             {matchFound
//                                                 ? "Potential AML Match Found"
//                                                 : "No Match Indicated"}
//                                         </h4>

//                                         <p
//                                             className={`text-sm mt-1 ${
//                                                 matchFound
//                                                     ? "text-amber-700"
//                                                     : "text-green-700"
//                                             }`}
//                                         >
//                                             Screening records returned:{" "}
//                                             <strong>
//                                                 {
//                                                     hitCount
//                                                 }
//                                             </strong>
//                                         </p>

//                                     </div>

//                                 </div>

//                                 <div className="text-2xl font-bold text-gray-800">
//                                     {
//                                         hitCount
//                                     }
//                                 </div>

//                             </div>

//                             {(
//                                 screening?.result ||
//                                 report?.result
//                             ) && (
//                                 <div className="mt-4 pt-4 border-t border-black/10">

//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                         Provider Result
//                                     </p>

//                                     <p className="mt-1 text-sm font-medium text-gray-800">
//                                         {
//                                             screening?.result ||
//                                             report?.result
//                                         }
//                                     </p>

//                                 </div>
//                             )}

//                         </div>
//                     )}


//                 {/* ==================================================
//                     TRIGGERED BY
//                 ================================================== */}

//                 {triggeredBy.length >
//                     0 && (
//                     <div>

//                         <h4 className="text-sm font-bold text-gray-800 mb-3">
//                             Screening Triggered By
//                         </h4>

//                         <div className="flex flex-wrap gap-2">

//                             {triggeredBy.map(
//                                 (
//                                     trigger
//                                 ) => (
//                                     <span
//                                         key={
//                                             trigger
//                                         }
//                                         className="
//                                             inline-flex
//                                             items-center
//                                             gap-2
//                                             px-3
//                                             py-2
//                                             rounded-xl
//                                             bg-red-50
//                                             border
//                                             border-red-100
//                                             text-red-700
//                                             text-xs
//                                             font-bold
//                                         "
//                                     >
//                                         <AlertTriangle className="w-4 h-4" />

//                                         {trigger ===
//                                         "politicallyExposed"
//                                             ? "Politically Exposed Individual"
//                                             : trigger ===
//                                               "familyPoliticallyExposed"
//                                             ? "Family Member in Government / Politics"
//                                             : trigger ===
//                                               "thirdPartyConducted"
//                                             ? "Acting on Behalf of a Third Party"
//                                             : trigger}
//                                     </span>
//                                 )
//                             )}

//                         </div>

//                     </div>
//                 )}


//                 {/* ==================================================
//                     AML HITS
//                 ================================================== */}

//                 {completed &&
//                     (
//                         screening?.hits ||
//                         report?.hits
//                     ) &&
//                     (
//                         screening?.hits ||
//                         report?.hits ||
//                         []
//                     ).length > 0 && (
//                         <div>

//                             <h4 className="text-sm font-bold text-gray-800 mb-3">
//                                 Screening Matches
//                             </h4>

//                             <div className="space-y-3">

//                                 {(
//                                     screening?.hits ||
//                                     report?.hits ||
//                                     []
//                                 ).map(
//                                     (
//                                         hit,
//                                         index
//                                     ) => (
//                                         <div
//                                             key={
//                                                 index
//                                             }
//                                             className="rounded-2xl border border-amber-200 bg-amber-50 p-4"
//                                         >

//                                             <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">

//                                                 <div>

//                                                     <p className="font-bold text-gray-800">
//                                                         {hit.name ||
//                                                             "Potential Match"}
//                                                     </p>

//                                                     {hit.category && (
//                                                         <p className="text-xs text-gray-600 mt-1">
//                                                             Category:{" "}
//                                                             {
//                                                                 hit.category
//                                                             }
//                                                         </p>
//                                                     )}

//                                                     {hit.source && (
//                                                         <p className="text-xs text-gray-600 mt-1">
//                                                             Source:{" "}
//                                                             {
//                                                                 hit.source
//                                                             }
//                                                         </p>
//                                                     )}

//                                                     {hit.matchType && (
//                                                         <p className="text-xs text-gray-600 mt-1">
//                                                             Match Type:{" "}
//                                                             {
//                                                                 hit.matchType
//                                                             }
//                                                         </p>
//                                                     )}

//                                                     {hit.details && (
//                                                         <p className="text-sm text-gray-700 mt-2">
//                                                             {
//                                                                 hit.details
//                                                             }
//                                                         </p>
//                                                     )}

//                                                 </div>

//                                                 {typeof hit.score ===
//                                                     "number" && (
//                                                     <span className="px-3 py-1.5 rounded-full bg-white text-gray-700 text-xs font-bold">
//                                                         Score:{" "}
//                                                         {
//                                                             hit.score
//                                                         }
//                                                     </span>
//                                                 )}

//                                             </div>

//                                         </div>
//                                     )
//                                 )}

//                             </div>

//                         </div>
//                     )}


//                 {/* ==================================================
//                     FAILED
//                 ================================================== */}

//                 {failed && (
//                     <div className="rounded-2xl border border-red-200 bg-red-50 p-5">

//                         <div className="flex items-start gap-3">

//                             <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0" />

//                             <div>

//                                 <h4 className="font-bold text-red-800">
//                                     AML Screening Failed
//                                 </h4>

//                                 <p className="text-sm text-red-700 mt-1">
//                                     The FINTRAC declaration was saved, but AML screening could not be completed.
//                                 </p>

//                                 {(screening?.error ||
//                                     report?.error) && (
//                                     <div className="mt-3 rounded-xl bg-white/70 border border-red-200 p-3">

//                                         <p className="text-xs font-semibold text-red-800">
//                                             Error
//                                         </p>

//                                         <p className="mt-1 text-xs text-red-700 break-words">
//                                             {
//                                                 screening?.error ||
//                                                 report?.error
//                                             }
//                                         </p>

//                                     </div>
//                                 )}

//                             </div>

//                         </div>

//                     </div>
//                 )}


//                 {/* ==================================================
//                     REPORT
//                 ================================================== */}

//                 {reportAvailable && (
//                     <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

//                         <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

//                             <div className="flex items-start gap-3">

//                                 <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">

//                                     <FileText className="w-5 h-5 text-green-600" />

//                                 </div>

//                                 <div>

//                                     <h4 className="font-bold text-green-800">
//                                         AML Report Available
//                                     </h4>

//                                     <p className="text-sm text-green-700 mt-1">
//                                         The screening report is available for administrative review.
//                                     </p>

//                                 </div>

//                             </div>

//                             <div className="flex flex-col sm:flex-row gap-2">

//                                 <button
//                                     type="button"
//                                     onClick={
//                                         openReport
//                                     }
//                                     className="
//                                         inline-flex
//                                         items-center
//                                         justify-center
//                                         gap-2
//                                         px-4
//                                         py-2.5
//                                         rounded-xl
//                                         bg-[#1f3a56]
//                                         hover:bg-[#162c44]
//                                         text-white
//                                         text-sm
//                                         font-semibold
//                                     "
//                                 >
//                                     <ExternalLink className="w-4 h-4" />
//                                     View Report
//                                 </button>

//                                 <button
//                                     type="button"
//                                     onClick={
//                                         downloadReport
//                                     }
//                                     className="
//                                         inline-flex
//                                         items-center
//                                         justify-center
//                                         gap-2
//                                         px-4
//                                         py-2.5
//                                         rounded-xl
//                                         bg-green-600
//                                         hover:bg-green-700
//                                         text-white
//                                         text-sm
//                                         font-semibold
//                                     "
//                                 >
//                                     <Download className="w-4 h-4" />
//                                     Download PDF
//                                 </button>

//                             </div>

//                         </div>

//                     </div>
//                 )}

//             </div>
//         </VerificationSection>
//     );
// };

// /* ============================================================
//    MAIN COMPONENT
// ============================================================ */

// export default function Partiespdfdata() {
//     const { id } = useParams();

//     const navigate =
//         useNavigate();

//     const [general, setGeneral] =
//         useState<DocItem[]>(
//             generalDocs
//         );

//     const [buying, setBuying] =
//         useState<DocItem[]>(
//             buyingDocsDefault
//         );

//     const [selling, setSelling] =
//         useState<DocItem[]>(
//             sellingDocsDefault
//         );

//     const [clientFintrac, setClientFintrac] =
//         useState<ClientFintracData | null>(
//             null
//         );

//     const [previewImage, setPreviewImage] =
//         useState<string | null>(
//             null
//         );

//     const [sendingDoc, setSendingDoc] =
//         useState<string | null>(
//             null
//         );

//     const [
//         generatingAmlReport,
//         setGeneratingAmlReport,
//     ] = useState(false);

//     const [docs, setDocs] =
//         useState<{
//             licenseImage?: string;
//             passportImage?: string;
//         }>({});

//     const [
//         identityVerification,
//         setIdentityVerification,
//     ] =
//         useState<IdentityVerification | null>(
//             null
//         );

//     const [
//         identityData,
//         setIdentityData,
//     ] =
//         useState<PartyIdentityData | null>(
//             null
//         );

//     const [
//         openModal,
//         setOpenModal,
//     ] = useState(false);

//     /* ========================================================
//        FETCH ALL DATA
//     ======================================================== */

//     useEffect(() => {
//         if (!id) return;

//         let timeoutId:
//             ReturnType<
//                 typeof setTimeout
//             >;

//         let cancelled = false;

//         const fetchData =
//             async () => {
//                 try {
//                     const [
//                         fintracRes,
//                         pepRes,
//                         crgRes,
//                         docsRes,
//                         clientFintracRes,
//                         partyRes,
//                     ] =
//                         await Promise.all([
//                             fetch(
//                                 `${API_BASE_URL}/api/fintracpdf/fintrac/user/${id}`
//                             ),

//                             fetch(
//                                 `${API_BASE_URL}/api/fintracpeppdf/pep/user/${id}`
//                             ),

//                             fetch(
//                                 `${API_BASE_URL}/api/crgpdf/crg/user/${id}`
//                             ),

//                             fetch(
//                                 `${API_BASE_URL}/api/statuspdf/document-status/${id}`
//                             ),

//                             fetch(
//                                 `${API_BASE_URL}/api/fintracpdf/client/${id}`
//                             ),

//                             fetch(
//                                 `${API_BASE_URL}/api/transactions/parties/party/${id}`
//                             ),
//                         ]);

//                     const [
//                         fintracData,
//                         pepData,
//                         crgData,
//                         docsData,
//                         clientFintracJson,
//                         partyData,
//                     ] =
//                         await Promise.all([
//                             fintracRes.ok
//                                 ? fintracRes.json()
//                                 : null,
//                             pepRes.ok
//                                 ? pepRes.json()
//                                 : null,
//                             crgRes.ok
//                                 ? crgRes.json()
//                                 : null,
//                             docsRes.ok
//                                 ? docsRes.json()
//                                 : null,
//                             clientFintracRes.ok
//                                 ? clientFintracRes.json()
//                                 : null,
//                             partyRes.ok
//                                 ? partyRes.json()
//                                 : null,
//                         ]);

//                     if (cancelled)
//                         return;

//                     console.log(
//                         "Document Status:",
//                         docsData
//                     );

//                     console.log(
//                         "Party Identity Verification:",
//                         partyData?.party
//                             ?.identityVerification
//                     );

//                     console.log(
//                         "Client FINTRAC:",
//                         clientFintracJson
//                     );

//                     console.log(
//                         "AML Screening:",
//                         clientFintracJson
//                             ?.data
//                             ?.amlScreening ||
//                             clientFintracJson
//                                 ?.data
//                                 ?.aml ||
//                             clientFintracJson
//                                 ?.data
//                                 ?.dilisenseReport
//                     );

//                     /* =========================================
//                        CLIENT FINTRAC
//                     ========================================= */

//                     /*
//                      * IMPORTANT:
//                      *
//                      * The FINTRAC questions/answers must be shown even
//                      * when AML is not required.
//                      *
//                      * Some backend responses return the FINTRAC record
//                      * without success=true when there is no AML record.
//                      * Therefore we do NOT require clientFintracJson.success.
//                      *
//                      * We first try the dedicated client endpoint and then
//                      * fall back to the normal FINTRAC endpoint.
//                      */
//                     const rawClientFintrac =
//                         normalizeClientFintracData(
//                             clientFintracJson?.data,
//                             clientFintracJson,
//                             fintracData?.data,
//                             fintracData
//                         );

//                     if (rawClientFintrac) {
//                         const fintracTriggers =
//                             getFintracAmlTriggers(
//                                 rawClientFintrac
//                             );

//                         const existingReport =
//                             rawClientFintrac.dilisenseReport ||
//                             null;

//                         const existingScreening =
//                             rawClientFintrac.amlScreening ||
//                             rawClientFintrac.aml ||
//                             null;

//                         /*
//                          * Keep the backend values untouched, but make the
//                          * AML state reliable for older/incomplete responses.
//                          */
//                         const normalizedReport =
//                             existingReport
//                                 ? {
//                                       ...existingReport,
//                                       status:
//                                           existingReport.status ||
//                                           (existingReport.generated ===
//                                           true
//                                               ? "generated"
//                                               : fintracTriggers.length >
//                                                 0
//                                               ? "pending"
//                                               : "not_required"),
//                                       triggeredBy:
//                                           existingReport.triggeredBy &&
//                                           existingReport.triggeredBy.length >
//                                               0
//                                               ? existingReport.triggeredBy
//                                               : fintracTriggers,
//                                   }
//                                 : fintracTriggers.length > 0
//                                 ? {
//                                       status: "pending",
//                                       generated: false,
//                                       triggeredBy:
//                                           fintracTriggers,
//                                   }
//                                 : null;

//                         const normalizedScreening =
//                             existingScreening
//                                 ? {
//                                       ...existingScreening,
//                                       required:
//                                           existingScreening.required ===
//                                           true
//                                               ? true
//                                               : fintracTriggers.length >
//                                                 0,
//                                   }
//                                 : fintracTriggers.length > 0
//                                 ? {
//                                       required: true,
//                                       status: "pending",
//                                   }
//                                 : null;

//                         setClientFintrac({
//                             ...rawClientFintrac,
//                             dilisenseReport:
//                                 normalizedReport,
//                             amlScreening:
//                                 normalizedScreening,
//                             aml:
//                                 normalizedScreening,
//                         });
//                     }

//                     /* =========================================
//                        GENERAL
//                     ========================================= */

//                     setGeneral(
//                         (prev) =>
//                             prev.map(
//                                 (doc) => {
//                                     if (
//                                         doc.key ===
//                                         "fintrac"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 fintracData?.data
//                                                     ? "Filled"
//                                                     : "Not Filled",
//                                         };
//                                     }

//                                     if (
//                                         doc.key ===
//                                         "pep"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 pepData?.data
//                                                     ? "Filled"
//                                                     : "Not Filled",
//                                         };
//                                     }

//                                     if (
//                                         doc.key ===
//                                         "crg"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 docsData?.data?.crg?.filled
//                                                     ? "Filled"
//                                                     : "Not Filled",

//                                             signingStatus:
//                                                 docsData
//                                                     ?.data
//                                                     ?.crg
//                                                     ?.signing ||
//                                                 undefined,

//                                             envelopeId:
//                                                 docsData
//                                                     ?.data
//                                                     ?.crg
//                                                     ?.envelopeId ||
//                                                 undefined,
//                                         };
//                                     }

//                                     return doc;
//                                 }
//                             )
//                     );

//                     /* =========================================
//                        BUYING
//                     ========================================= */

//                     if (
//                         docsData?.data
//                     ) {
//                         setBuying(
//                             (prev) =>
//                                 prev.map(
//                                     (
//                                         doc
//                                     ) => ({
//                                         ...doc,

//                                         status:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.filled
//                                                 ? "Filled"
//                                                 : "Not Filled",

//                                         signingStatus:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.signing ||
//                                             undefined,

//                                         envelopeId:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.envelopeId ||
//                                             undefined,
//                                     })
//                                 )
//                         );

//                         setSelling(
//                             (prev) =>
//                                 prev.map(
//                                     (
//                                         doc
//                                     ) => ({
//                                         ...doc,

//                                         status:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.filled
//                                                 ? "Filled"
//                                                 : "Not Filled",

//                                         signingStatus:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.signing ||
//                                             undefined,

//                                         envelopeId:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.envelopeId ||
//                                             undefined,
//                                     })
//                                 )
//                         );
//                     }

//                     /* =========================================
//                        PARTY / IDENTITY VERIFICATION
//                     ========================================= */

//                     if (
//                         partyData?.party
//                     ) {
//                         const party =
//                             partyData.party;

//                         setDocs({
//                             licenseImage:
//                                 party.licenseImage ||
//                                 "",

//                             passportImage:
//                                 party.passportImage ||
//                                 "",
//                         });

//                         setIdentityData(
//                             party.identityData ||
//                                 null
//                         );

//                         setIdentityVerification(
//                             party.identityVerification ||
//                                 null
//                         );
//                     }
//                 } catch (err) {
//                     console.error(
//                         "Failed to fetch party data:",
//                         err
//                     );
//                 } finally {
//                     if (!cancelled) {
//                         timeoutId =
//                             setTimeout(
//                                 fetchData,
//                                 3000
//                             );
//                     }
//                 }
//             };

//         fetchData();

//         return () => {
//             cancelled = true;

//             clearTimeout(
//                 timeoutId
//             );
//         };
//     }, [id]);

//     /* ============================================================
//        ADMIN MANUAL AML REPORT
//     ============================================================ */

//     const handleGenerateAmlReport =
//         async () => {
//             if (!id) {
//                 toast.error(
//                     "Party ID not found."
//                 );
//                 return;
//             }

//             if (generatingAmlReport) {
//                 return;
//             }

//             const confirmed =
//                 window.confirm(
//                     "Generate AML screening manually for this client?\n\n" +
//                         "The client answered No to the FINTRAC AML-trigger questions, " +
//                         "but additional AML due diligence may be required."
//                 );

//             if (!confirmed) {
//                 return;
//             }

//             try {
//                 setGeneratingAmlReport(
//                     true
//                 );

//                 const response =
//                     await axios.post(
//                         `${API_BASE_URL}/api/fintracpdf/client/${id}/dilisense-admin-generate`,
//                         {
//                             reason:
//                                 "Administrator manually requested AML screening",
//                         },
//                         {
//                             headers: {
//                                 "Content-Type":
//                                     "application/json",
//                             },
//                             timeout: 120000,
//                         }
//                     );

//                 toast.success(
//                     response.data?.message ||
//                         "AML screening completed successfully."
//                 );

//                 /*
//                  * Existing polling will refresh the page state
//                  * automatically. The backend should save:
//                  *
//                  * status: "generated"
//                  * generated: true
//                  * pdf: Buffer
//                  */
//             } catch (error: any) {
//                 console.error(
//                     "Manual DiliSense AML generation error:",
//                     error
//                 );

//                 const message =
//                     error?.response?.data
//                         ?.message ||
//                     error?.message ||
//                     "Unable to generate AML report.";

//                 toast.error(
//                     message
//                 );
//             } finally {
//                 setGeneratingAmlReport(
//                     false
//                 );
//             }
//         };

//     /* ============================================================
//        SEND FOR SIGN
//     ============================================================ */

//     const canSendForSign = (
//         doc: DocItem
//     ) =>
//         ![
//             "fintrac",
//             "pep",
//         ].includes(
//             doc.key ?? ""
//         );

//     /* ============================================================
//        OPEN DOCUMENT
//     ============================================================ */

//     const handleOpen = (
//         doc: DocItem,
//         mode = "party"
//     ) => {
//         if (!id) return;

//         try {
//             if (
//                 doc.key ===
//                 "fintrac"
//             ) {
//                 navigate(
//                     `/party/fintrac/${id}?mode=${mode}`
//                 );
//                 return;
//             }

//             if (
//                 doc.key ===
//                 "pep"
//             ) {
//                 navigate(
//                     `/party/politically-exposed/${id}?mode=${mode}`
//                 );
//                 return;
//             }

//             if (
//                 doc.key ===
//                 "crg"
//             ) {
//                 navigate(
//                     `/party/crg/${id}?mode=${mode}`
//                 );
//                 return;
//             }

//             if (
//                 [
//                     "EBRADA",
//                     "EBRAA",
//                     "EBRATDA",
//                     "RPC",
//                     "SCSAAFA",
//                     "IDMMGOL",
//                     "ESRAA",
//                 ].includes(
//                     doc.key || ""
//                 )
//             ) {
//                 navigate(
//                     `/party/forms/${doc.key}/${id}?mode=${mode}`
//                 );
//             }
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     /* ============================================================
//        SEND DOCUMENT FOR SIGNATURE
//     ============================================================ */

//     const handleSendForSign =
//         async (
//             doc: DocItem
//         ) => {
//             try {
//                 if (!id) {
//                     toast.error(
//                         "Party ID not found."
//                     );
//                     return;
//                 }

//                 setSendingDoc(
//                     doc.name
//                 );

//                 let endpoint =
//                     "";

//                 switch (
//                     doc.key
//                 ) {
//                     case "crg":
//                         endpoint =
//                             "/api/crgpdf/send-crg-for-signature";
//                         break;

//                     case "EBRAA":
//                         endpoint =
//                             "/api/ebraapdf/send-buyer-amendment-for-signature";
//                         break;

//                     case "EBRADA":
//                         endpoint =
//                             "/api/ebradapdf/send-buyer-representation-for-signature";
//                         break;

//                     case "EBRATDA":
//                         endpoint =
//                             "/api/ebratdapdf/send-buyer-termination-for-signature";
//                         break;

//                     case "RPC":
//                         endpoint =
//                             "/api/rpcpdf/send-rpc-for-signature";
//                         break;

//                     case "SCSAAFA":
//                         endpoint =
//                             "/api/scsaafa/send-scsaafa-for-signature";
//                         break;

//                     case "ESRAA":
//                         endpoint =
//                             "/api/esraa/send-esraa-for-signature";
//                         break;

//                     case "IDMMGOL":
//                         endpoint =
//                             "/api/idmmgol/send-idmmgol-for-signature";
//                         break;

//                     default:
//                         toast.error(
//                             "This document cannot be sent for signature."
//                         );
//                         return;
//                 }

//                 const res =
//                     await fetch(
//                         endpoint,
//                         {
//                             method:
//                                 "POST",

//                             headers: {
//                                 "Content-Type":
//                                     "application/json",
//                             },

//                             body: JSON.stringify(
//                                 {
//                                     partyId:
//                                         id,
//                                 }
//                             ),
//                         }
//                     );

//                 const data =
//                     await res.json();

//                 if (!res.ok) {
//                     throw new Error(
//                         data.message ||
//                             "Failed"
//                     );
//                 }

//                 toast.success(
//                     data.message ||
//                         "Email sent successfully."
//                 );
//             } catch (err: any) {
//                 console.error(err);

//                 toast.error(
//                     err.message ||
//                         "Something went wrong."
//                 );
//             } finally {
//                 setSendingDoc(
//                     null
//                 );
//             }
//         };

//     /* ============================================================
//        TABLE
//     ============================================================ */

//     const Table = ({
//         title,
//         data,
//     }: {
//         title: string;
//         data: DocItem[];
//     }) => (
//         <div className="space-y-4 w-full">

//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                 <div className="min-w-0">

//                     <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                         {title}
//                     </h2>

//                     <p className="mt-1 text-sm text-gray-500">
//                         Document status and actions
//                     </p>

//                 </div>

//                 <div className="w-full sm:w-auto bg-[#B8860B]/10 text-[#B8860B] px-4 py-2 rounded-xl text-sm font-semibold text-center whitespace-nowrap">
//                     {data.length} Documents
//                 </div>

//             </div>

//             {/* MOBILE */}

//             <div className="md:hidden space-y-4">

//                 {data.map(
//                     (
//                         doc,
//                         index
//                     ) => (
//                         <div
//                             key={
//                                 index
//                             }
//                             className="
//                                 bg-white
//                                 border border-gray-200
//                                 rounded-2xl
//                                 p-4 sm:p-5
//                                 shadow-sm
//                             "
//                         >

//                             <div className="flex flex-col gap-3">

//                                 <div className="min-w-0">

//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
//                                         Document Name
//                                     </p>

//                                     <h3 className="font-semibold text-gray-800 break-words">
//                                         {
//                                             doc.name
//                                         }
//                                     </h3>

//                                 </div>

//                                 <div className="flex items-center justify-between gap-2">

//                                     <StatusBadge
//                                         status={
//                                             doc.status ||
//                                             "Not Filled"
//                                         }
//                                     />

//                                     <SignatureStatus
//                                         doc={
//                                             doc
//                                         }
//                                         partyId={
//                                             id || ""
//                                         }
//                                     />

//                                 </div>

//                             </div>

//                             <div className="mt-5 flex flex-col xs:flex-row gap-3">

//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         handleOpen(
//                                             doc,
//                                             "admin"
//                                         )
//                                     }
//                                     className="
//                                         w-full
//                                         bg-[#B8860B]
//                                         hover:bg-[#996515]
//                                         text-white
//                                         font-semibold
//                                         px-4 py-3
//                                         rounded-xl
//                                         transition-all
//                                     "
//                                 >
//                                     Open
//                                 </button>

//                                 {canSendForSign(
//                                     doc
//                                 ) && (
//                                     <button
//                                         type="button"
//                                         disabled={
//                                             doc.status !==
//                                                 "Filled" ||
//                                             sendingDoc ===
//                                                 doc.name
//                                         }
//                                         onClick={() =>
//                                             handleSendForSign(
//                                                 doc
//                                             )
//                                         }
//                                         className={`w-full px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
//                                             doc.status ===
//                                             "Filled"
//                                                 ? "bg-blue-600 hover:bg-blue-700"
//                                                 : "bg-gray-300 cursor-not-allowed"
//                                         }`}
//                                     >
//                                         {sendingDoc ===
//                                         doc.name ? (
//                                             <>
//                                                 <RefreshCw
//                                                     className="w-4 h-4 animate-spin"
//                                                 />
//                                                 Sending...
//                                             </>
//                                         ) : (
//                                             "Send for Sign"
//                                         )}
//                                     </button>
//                                 )}

//                             </div>
//                         </div>
//                     )
//                 )}

//             </div>

//             {/* DESKTOP */}

//             <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200 shadow-sm">

//                 <div className="min-w-[850px] bg-white">

//                     <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">

//                         <div className="col-span-5 px-6 py-5">
//                             Document Name
//                         </div>

//                         <div className="col-span-3 px-6 py-5 text-center">
//                             Status
//                         </div>

//                         <div className="col-span-4 px-6 py-5 text-center">
//                             Action
//                         </div>

//                     </div>

//                     {data.map(
//                         (
//                             doc,
//                             index
//                         ) => (
//                             <div
//                                 key={
//                                     index
//                                 }
//                                 className="
//                                     grid grid-cols-12
//                                     border-b border-gray-100
//                                     hover:bg-gray-50
//                                     transition-all
//                                     group
//                                 "
//                             >

//                                 <div className="col-span-5 px-6 py-5 flex items-center">

//                                     <p className="font-medium text-gray-700 break-words group-hover:text-[#B8860B] transition-colors">
//                                         {
//                                             doc.name
//                                         }
//                                     </p>

//                                 </div>

//                                 <div className="col-span-3 px-6 py-5 flex items-center justify-center gap-3">

//                                     <StatusBadge
//                                         status={
//                                             doc.status ||
//                                             "Not Filled"
//                                         }
//                                     />

//                                     <SignatureStatus
//                                         doc={
//                                             doc
//                                         }
//                                         partyId={
//                                             id || ""
//                                         }
//                                     />

//                                 </div>

//                                 <div className="col-span-4 px-6 py-5 flex justify-center">

//                                     <div className="flex flex-wrap justify-center gap-2">

//                                         <button
//                                             type="button"
//                                             onClick={() =>
//                                                 handleOpen(
//                                                     doc,
//                                                     "admin"
//                                                 )
//                                             }
//                                             className="
//                                                 bg-[#B8860B]
//                                                 hover:bg-[#996515]
//                                                 text-white
//                                                 text-sm
//                                                 font-semibold
//                                                 px-5 py-2.5
//                                                 rounded-xl
//                                                 transition-all
//                                             "
//                                         >
//                                             Open
//                                         </button>

//                                         {canSendForSign(
//                                             doc
//                                         ) && (
//                                             <button
//                                                 type="button"
//                                                 disabled={
//                                                     doc.status !==
//                                                         "Filled" ||
//                                                     sendingDoc ===
//                                                         doc.name
//                                                 }
//                                                 onClick={() =>
//                                                     handleSendForSign(
//                                                         doc
//                                                     )
//                                                 }
//                                                 className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 ${
//                                                     doc.status ===
//                                                     "Filled"
//                                                         ? "bg-blue-600 hover:bg-blue-700"
//                                                         : "bg-gray-300 cursor-not-allowed"
//                                                 }`}
//                                             >
//                                                 {sendingDoc ===
//                                                 doc.name ? (
//                                                     <>
//                                                         <RefreshCw
//                                                             className="w-4 h-4 animate-spin"
//                                                         />
//                                                         Sending...
//                                                     </>
//                                                 ) : (
//                                                     "Send for Sign"
//                                                 )}
//                                             </button>
//                                         )}

//                                     </div>

//                                 </div>

//                             </div>
//                         )
//                     )}

//                 </div>

//             </div>

//         </div>
//     );

//     /* ============================================================
//        DOCUMENT EXISTENCE
//     ============================================================ */

//     const hasDocs =
//         Boolean(
//             docs.licenseImage ||
//                 docs.passportImage
//         );

//     /* ============================================================
//        VERIFICATION SUMMARY
//     ============================================================ */

//     const licenseVerified =
//         identityVerification
//             ?.documents
//             ?.license
//             ?.verified === true;

//     const passportVerified =
//         identityVerification
//             ?.documents
//             ?.passport
//             ?.verified === true;

//     const selfieVerified =
//         identityVerification
//             ?.selfie
//             ?.verified === true;

//     const identityFullyVerified =
//         identityVerification
//             ?.status ===
//             "verified" &&
//         selfieVerified;

//     /* ============================================================
//        AML SUMMARY
//     ============================================================ */

//     const amlScreening =
//         clientFintrac
//             ?.amlScreening ||
//         clientFintrac
//             ?.aml ||
//         null;

//     const diliSenseReport =
//         clientFintrac
//             ?.dilisenseReport ||
//         null;

//     /*
//      * FINTRAC itself is the source of truth for whether AML
//      * screening was triggered.
//      *
//      * Any YES answer means AML is required.
//      */
//     const amlTriggeredBy =
//         getFintracAmlTriggers(
//             clientFintrac
//         );

//     const amlRequired =
//         amlTriggeredBy.length > 0;

//     /*
//      * Never show "Not Required" while FINTRAC has triggered
//      * AML but the provider response has not arrived yet.
//      */
//     const effectiveAmlStatus =
//         normalizeAmlStatus(
//             amlScreening,
//             diliSenseReport,
//             amlRequired
//         );

//     const amlHitCount =
//         getAmlHitCount(
//             amlScreening,
//             diliSenseReport
//         );

//     /*
//      * Manual admin screening is available when:
//      *
//      * 1. FINTRAC exists, and
//      * 2. all three answers are "no", and
//      * 3. a report is not currently being generated.
//      *
//      * The admin can still run screening manually for a
//      * client who does not trigger AML from the questionnaire.
//      */
//     const canManuallyGenerateAml =
//         Boolean(clientFintrac) &&
//         !amlRequired &&
//         effectiveAmlStatus.toLowerCase() !==
//             "pending" &&
//         effectiveAmlStatus.toLowerCase() !==
//             "processing" &&
//         !generatingAmlReport;

//     const amlMatchFound =
//         amlScreening?.matched === true ||
//         amlScreening?.matchFound === true ||
//         diliSenseReport?.matched === true ||
//         diliSenseReport?.matchFound === true ||
//         amlHitCount > 0;

//     const amlCompleted =
//         isAmlCompleted(
//             amlScreening,
//             diliSenseReport
//         );

//     return (
//         <div className="min-h-screen flex justify-center p-8 bg-white">

//             <div className="w-full max-w-7xl mx-auto space-y-8 sm:space-y-10">

//                 {/* ==================================================
//                     HEADER
//                 ================================================== */}

//                 <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6 lg:p-7">

//                     <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">

//                         <div className="flex-1 min-w-0">

//                             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">

//                                 <div className="w-14 h-14 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center flex-shrink-0">

//                                     <FileText className="w-7 h-7 text-[#B8860B]" />

//                                 </div>

//                                 <div className="min-w-0 text-center sm:text-left">

//                                     <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
//                                         Party Documents
//                                     </h1>

//                                     <p className="mt-1 text-sm sm:text-base text-gray-500">
//                                         View, manage, and track all transaction documents.
//                                     </p>

//                                 </div>

//                             </div>


//                             {/* STATS */}

//                             <div className="mt-6 flex flex-wrap justify-center sm:justify-start gap-3">

//                                 <div className="min-w-[110px] rounded-2xl bg-gray-100 px-4 py-3 text-center">

//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                         General
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-gray-800">
//                                         {
//                                             general.length
//                                         }
//                                     </p>

//                                 </div>


//                                 <div className="min-w-[110px] rounded-2xl bg-blue-50 px-4 py-3 text-center">

//                                     <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
//                                         Buying
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-blue-700">
//                                         {
//                                             buying.length
//                                         }
//                                     </p>

//                                 </div>


//                                 <div className="min-w-[110px] rounded-2xl bg-green-50 px-4 py-3 text-center">

//                                     <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
//                                         Selling
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-green-700">
//                                         {
//                                             selling.length
//                                         }
//                                     </p>

//                                 </div>


//                                 {/* IDENTITY */}

//                                 <div
//                                     className={`min-w-[150px] rounded-2xl px-4 py-3 text-center ${
//                                         identityFullyVerified
//                                             ? "bg-green-50"
//                                             : "bg-amber-50"
//                                     }`}
//                                 >

//                                     <p
//                                         className={`text-xs font-semibold uppercase tracking-wide ${
//                                             identityFullyVerified
//                                                 ? "text-green-600"
//                                                 : "text-amber-600"
//                                         }`}
//                                     >
//                                         Identity
//                                     </p>

//                                     <p
//                                         className={`mt-1 text-sm font-bold ${
//                                             identityFullyVerified
//                                                 ? "text-green-700"
//                                                 : "text-amber-700"
//                                         }`}
//                                     >
//                                         {identityFullyVerified
//                                             ? "Verified"
//                                             : identityVerification
//                                                   ?.status ||
//                                               "Pending"}
//                                     </p>

//                                 </div>


//                                 {/* AML */}

//                                 <div
//                                     className={`min-w-[160px] rounded-2xl px-4 py-3 text-center ${
//                                         amlMatchFound
//                                             ? "bg-amber-50"
//                                             : effectiveAmlStatus ===
//                                               "failed"
//                                             ? "bg-red-50"
//                                             : effectiveAmlStatus ===
//                                               "pending" ||
//                                               effectiveAmlStatus ===
//                                                   "processing"
//                                             ? "bg-blue-50"
//                                             : amlCompleted
//                                             ? "bg-green-50"
//                                             : "bg-gray-50"
//                                     }`}
//                                 >

//                                     <p
//                                         className={`text-xs font-semibold uppercase tracking-wide ${
//                                             amlMatchFound
//                                                 ? "text-amber-600"
//                                                 : effectiveAmlStatus ===
//                                                   "failed"
//                                                 ? "text-red-600"
//                                                 : effectiveAmlStatus ===
//                                                       "pending" ||
//                                                   effectiveAmlStatus ===
//                                                       "processing"
//                                                 ? "text-blue-600"
//                                                 : amlCompleted
//                                                 ? "text-green-600"
//                                                 : "text-gray-500"
//                                         }`}
//                                     >
//                                         AML Screening
//                                     </p>

//                                     <p
//                                         className={`mt-1 text-sm font-bold ${
//                                             amlMatchFound
//                                                 ? "text-amber-700"
//                                                 : effectiveAmlStatus ===
//                                                   "failed"
//                                                 ? "text-red-700"
//                                                 : effectiveAmlStatus ===
//                                                       "pending" ||
//                                                   effectiveAmlStatus ===
//                                                       "processing"
//                                                 ? "text-blue-700"
//                                                 : amlCompleted
//                                                 ? "text-green-700"
//                                                 : "text-gray-600"
//                                         }`}
//                                     >
//                                         {amlMatchFound
//                                             ? `${amlHitCount} Match${amlHitCount === 1 ? "" : "es"}`
//                                             : getAmlStatusLabel(
//                                                   effectiveAmlStatus
//                                               )}
//                                     </p>

//                                 </div>

//                             </div>

//                         </div>


//                         {/* RIGHT */}

//                         <div className="w-full xl:w-auto">

//                             <button
//                                 type="button"
//                                 onClick={() =>
//                                     setOpenModal(
//                                         true
//                                     )
//                                 }
//                                 disabled={
//                                     !hasDocs
//                                 }
//                                 className={`w-full xl:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all shadow-sm ${
//                                     hasDocs
//                                         ? "bg-[#1f3a56] hover:bg-[#162c44] text-white"
//                                         : "bg-gray-300 text-gray-500 cursor-not-allowed"
//                                 }`}
//                             >
//                                 View Uploaded Docs
//                             </button>

//                         </div>

//                     </div>

//                 </div>


//                 {/* ==================================================
//                     CLIENT FINTRAC
//                 ================================================== */}

//                 {clientFintrac !== null && (
//                     <div className="mt-6 w-full space-y-6">

//                         {/* CLIENT FINTRAC QUESTIONS + ANSWERS
//                             This section is ALWAYS shown when the client FINTRAC
//                             record exists. It must not disappear just because
//                             AML screening is not required or was manually generated.
//                         */}

//                         <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6">

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">

//                                 <div>

//                                     <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
//                                         Client FINTRAC Declaration
//                                     </h2>

//                                     <p className="text-sm text-gray-500 mt-1">
//                                         Responses submitted by the client. These answers are always retained and shown to the administrator.
//                                     </p>

//                                 </div>


//                                 <div className="flex flex-wrap items-center justify-end gap-2">

//                                     {/* ADMIN MANUAL AML SCREENING */}

//                                     {canManuallyGenerateAml && (
//                                         <button
//                                             type="button"
//                                             onClick={
//                                                 handleGenerateAmlReport
//                                             }
//                                             disabled={
//                                                 generatingAmlReport
//                                             }
//                                             className="
//                                                 inline-flex
//                                                 items-center
//                                                 justify-center
//                                                 gap-2
//                                                 px-4
//                                                 py-2
//                                                 rounded-xl
//                                                 bg-[#1f3a56]
//                                                 hover:bg-[#162c44]
//                                                 disabled:bg-gray-400
//                                                 disabled:cursor-not-allowed
//                                                 text-white
//                                                 text-xs
//                                                 sm:text-sm
//                                                 font-bold
//                                                 transition-all
//                                                 shadow-sm
//                                             "
//                                         >
//                                             {generatingAmlReport ? (
//                                                 <>
//                                                     <RefreshCw className="w-4 h-4 animate-spin" />
//                                                     Starting AML...
//                                                 </>
//                                             ) : (
//                                                 <>
//                                                     <Search className="w-4 h-4" />
//                                                     Generate AML Report
//                                                 </>
//                                             )}
//                                         </button>
//                                     )}

//                                     {/* AML STATUS BADGE */}

//                                     <span
//                                         className={`w-fit inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
//                                             amlMatchFound
//                                                 ? "bg-amber-100 text-amber-700"
//                                                 : effectiveAmlStatus.toLowerCase() ===
//                                                       "generated" ||
//                                                   effectiveAmlStatus.toLowerCase() ===
//                                                       "screened" ||
//                                                   effectiveAmlStatus.toLowerCase() ===
//                                                       "completed"
//                                                 ? "bg-green-100 text-green-700"
//                                                 : effectiveAmlStatus.toLowerCase() ===
//                                                       "pending" ||
//                                                   effectiveAmlStatus.toLowerCase() ===
//                                                       "processing"
//                                                 ? "bg-blue-100 text-blue-700"
//                                                 : effectiveAmlStatus.toLowerCase() ===
//                                                       "failed"
//                                                 ? "bg-red-100 text-red-700"
//                                                 : "bg-gray-100 text-gray-600"
//                                         }`}
//                                     >
//                                         <Shield className="w-3.5 h-3.5" />

//                                         AML:{" "}
//                                         {getAmlStatusLabel(
//                                             effectiveAmlStatus
//                                         )}
//                                     </span>

//                                 </div>

//                             </div>


//                             <div className="space-y-5">

//                                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">

//                                     <span className="font-medium text-gray-700">
//                                         Politically Exposed Individual
//                                     </span>

//                                     <span
//                                         className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                             clientFintrac.clientPoliticallyExposed ===
//                                             "yes"
//                                                 ? "bg-red-100 text-red-700"
//                                                 : "bg-green-100 text-green-700"
//                                         }`}
//                                     >
//                                         {clientFintrac.clientPoliticallyExposed
//                                             ? clientFintrac.clientPoliticallyExposed.toUpperCase()
//                                             : "-"}
//                                     </span>

//                                 </div>


//                                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">

//                                     <span className="font-medium text-gray-700">
//                                         Family Member in Government / Politics
//                                     </span>

//                                     <span
//                                         className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                             clientFintrac.clientFamilyGovernment ===
//                                             "yes"
//                                                 ? "bg-red-100 text-red-700"
//                                                 : "bg-green-100 text-green-700"
//                                         }`}
//                                     >
//                                         {clientFintrac.clientFamilyGovernment
//                                             ? clientFintrac.clientFamilyGovernment.toUpperCase()
//                                             : "-"}
//                                     </span>

//                                 </div>


//                                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

//                                     <span className="font-medium text-gray-700">
//                                         Acting on Behalf of Third Party
//                                     </span>

//                                     <span
//                                         className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                             clientFintrac.clientThirdParty ===
//                                             "yes"
//                                                 ? "bg-red-100 text-red-700"
//                                                 : "bg-green-100 text-green-700"
//                                         }`}
//                                     >
//                                         {clientFintrac.clientThirdParty
//                                             ? clientFintrac.clientThirdParty.toUpperCase()
//                                             : "-"}
//                                     </span>

//                                 </div>

//                             </div>

//                         </div>


//                         {/* ==================================================
//                             AML SCREENING
//                             Separate from the FINTRAC questions above.
//                             The questions/answers remain visible regardless
//                             of whether AML is required.
//                         ================================================== */}

//                         <AmlScreeningPanel
//                             screening={
//                                 amlScreening
//                             }
//                             report={
//                                 diliSenseReport
//                             }
//                             partyId={
//                                 id
//                             }
//                             fintracTriggers={
//                                 amlTriggeredBy
//                             }
//                         />

//                     </div>
//                 )}


//                 {/* ==================================================
//                     DOCUMENT TABLES
//                 ================================================== */}

//                 <div className="space-y-8">

//                     <Table
//                         title="PDF Templates"
//                         data={general}
//                     />

//                     <Table
//                         title="Buying Documents"
//                         data={buying}
//                     />

//                     <Table
//                         title="Selling Documents"
//                         data={selling}
//                     />

//                 </div>

//             </div>


//             {/* ======================================================
//                 UPLOADED DOCUMENTS + IDENTITY VERIFICATION MODAL
//             ====================================================== */}

//             {openModal && (
//                 <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">

//                     <div className="relative w-full max-w-7xl max-h-[94vh] overflow-y-auto bg-gray-50 rounded-3xl shadow-2xl border border-gray-200">

//                         {/* HEADER */}

//                         <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-5 sm:px-7 py-5">

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                                 <div>

//                                     <div className="flex items-center gap-3">

//                                         <div className="w-11 h-11 rounded-2xl bg-[#B8860B]/10 flex items-center justify-center">

//                                             <ShieldCheck className="w-6 h-6 text-[#B8860B]" />

//                                         </div>

//                                         <div>

//                                             <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
//                                                 Identity Verification
//                                             </h2>

//                                             <p className="text-sm text-gray-500 mt-1">
//                                                 Uploaded documents and AI verification details.
//                                             </p>

//                                         </div>

//                                     </div>

//                                 </div>


//                                 <div className="flex items-center gap-2">

//                                     {identityVerification && (
//                                         <span
//                                             className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-amber-100 text-amber-700"
//                                             }`}
//                                         >
//                                             {identityFullyVerified ? (
//                                                 <CheckCircle2 className="w-4 h-4" />
//                                             ) : (
//                                                 <Clock3 className="w-4 h-4" />
//                                             )}

//                                             {identityVerification.status ||
//                                                 "pending"}
//                                         </span>
//                                     )}

//                                     <button
//                                         type="button"
//                                         onClick={() =>
//                                             setOpenModal(
//                                                 false
//                                             )
//                                         }
//                                         className="
//                                             w-11 h-11
//                                             rounded-2xl
//                                             bg-gray-100
//                                             hover:bg-gray-200
//                                             text-gray-600
//                                             transition
//                                         "
//                                     >
//                                         ✕
//                                     </button>

//                                 </div>

//                             </div>

//                         </div>


//                         {/* MODAL BODY */}

//                         <div className="p-4 sm:p-6 lg:p-7 space-y-7">

//                             {/* OVERALL VERIFICATION SUMMARY */}

//                             <div
//                                 className={`rounded-3xl border p-5 sm:p-6 ${
//                                     identityFullyVerified
//                                         ? "bg-green-50 border-green-200"
//                                         : identityVerification?.status ===
//                                           "failed"
//                                         ? "bg-red-50 border-red-200"
//                                         : "bg-amber-50 border-amber-200"
//                                 }`}
//                             >

//                                 <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

//                                     <div className="flex items-start gap-4">

//                                         <div
//                                             className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-600"
//                                                     : identityVerification?.status ===
//                                                       "failed"
//                                                     ? "bg-red-100 text-red-600"
//                                                     : "bg-amber-100 text-amber-600"
//                                             }`}
//                                         >
//                                             {identityFullyVerified ? (
//                                                 <CheckCircle2 className="w-6 h-6" />
//                                             ) : identityVerification?.status ===
//                                               "failed" ? (
//                                                 <ShieldAlert className="w-6 h-6" />
//                                             ) : (
//                                                 <Clock3 className="w-6 h-6" />
//                                             )}
//                                         </div>

//                                         <div>

//                                             <h3 className="text-lg font-bold text-gray-800">
//                                                 Identity Verification Status
//                                             </h3>

//                                             <p className="text-sm text-gray-600 mt-1">
//                                                 {identityFullyVerified
//                                                     ? "Document verification and the required selfie verification have been completed."
//                                                     : identityVerification?.failureReason ||
//                                                       "Identity verification is not fully completed yet."}
//                                             </p>

//                                         </div>

//                                     </div>


//                                     <div className="flex flex-wrap gap-2">

//                                         <span
//                                             className={`px-4 py-2 rounded-xl text-sm font-bold ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-white text-gray-700"
//                                             }`}
//                                         >
//                                             Status:{" "}
//                                             {identityVerification?.status ||
//                                                 "pending"}
//                                         </span>

//                                         {identityVerification?.verifiedAt && (
//                                             <span className="px-4 py-2 rounded-xl bg-white text-gray-600 text-xs font-semibold">
//                                                 Verified:{" "}
//                                                 {formatDate(
//                                                     identityVerification.verifiedAt
//                                                 )}
//                                             </span>
//                                         )}

//                                     </div>

//                                 </div>

//                             </div>


//                             {/* DOCUMENT IMAGES */}

//                             <VerificationSection
//                                 title="Uploaded Identity Documents"
//                                 icon={
//                                     <FileText className="w-5 h-5" />
//                                 }
//                             >

//                                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//                                     <DocumentCard
//                                         title="Driving License"
//                                         image={
//                                             docs.licenseImage
//                                         }
//                                         emptyText="Driving license not uploaded yet."
//                                         onPreview={
//                                             setPreviewImage
//                                         }
//                                     />

//                                     <DocumentCard
//                                         title="Passport"
//                                         image={
//                                             docs.passportImage
//                                         }
//                                         emptyText="Passport not uploaded yet."
//                                         onPreview={
//                                             setPreviewImage
//                                         }
//                                     />

//                                 </div>

//                             </VerificationSection>


//                             {/* DOCUMENT VERIFICATION DETAILS */}

//                             {docs.licenseImage && (
//                                 <DocumentVerificationPanel
//                                     title="Driving Licence"
//                                     type="license"
//                                     verification={
//                                         identityVerification
//                                             ?.documents
//                                             ?.license
//                                     }
//                                     data={
//                                         identityData?.license
//                                     }
//                                 />
//                             )}

//                             {docs.passportImage && (
//                                 <DocumentVerificationPanel
//                                     title="Passport"
//                                     type="passport"
//                                     verification={
//                                         identityVerification
//                                             ?.documents
//                                             ?.passport
//                                     }
//                                     data={
//                                         identityData?.passport
//                                     }
//                                 />
//                             )}


//                             {/* SELFIE */}

//                             <SelfieVerificationPanel
//                                 selfie={
//                                     identityVerification
//                                         ?.selfie
//                                 }
//                             />


//                             {/* PROGRESS */}

//                             <div className="rounded-2xl border border-gray-200 bg-white p-5">

//                                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                                     <div className="flex items-center gap-3">

//                                         <RefreshCw className="w-5 h-5 text-gray-400" />

//                                         <div>

//                                             <h4 className="font-bold text-gray-800">
//                                                 Verification Progress
//                                             </h4>

//                                             <p className="text-xs text-gray-500 mt-1">
//                                                 This information refreshes automatically.
//                                             </p>

//                                         </div>

//                                     </div>


//                                     <div className="flex flex-wrap gap-2">

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 licenseVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Licence{" "}
//                                             {licenseVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 passportVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Passport{" "}
//                                             {passportVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 selfieVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Selfie{" "}
//                                             {selfieVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                     </div>

//                                 </div>

//                             </div>

//                         </div>

//                     </div>


//                     {/* IMAGE PREVIEW */}

//                     <PreviewModal
//                         image={
//                             previewImage
//                         }
//                         onClose={() =>
//                             setPreviewImage(
//                                 null
//                             )
//                         }
//                     />

//                 </div>
//             )}
//         </div>
//     );
// }
















































// import {
//     FileText,
//     ChevronDown,
//     CheckCircle2,
//     Clock3,
//     ShieldCheck,
//     ShieldAlert,
//     UserRound,
//     CreditCard,
//     ScanFace,
//     Image as ImageIcon,
//     CalendarDays,
//     Globe2,
//     MapPin,
//     Hash,
//     RefreshCw,
// } from "lucide-react";

// import {
//     useEffect,
//     useLayoutEffect,
//     useState,
//     useRef,
// } from "react";

// import {
//     useParams,
//     useNavigate,
// } from "react-router-dom";

// import DocumentCard from "./DocumentCard";
// import PreviewModal from "./PreviewModal";
// import toast from "react-hot-toast";

// import Portal from "../../components/Portal";

// /* ============================================================
//    TYPES
// ============================================================ */

// interface SignerStatus {
//     role: string;
//     signed: boolean;

//     email?: string;
//     name?: string;

//     recipientId?: string;
//     routingOrder?: string;
//     clientUserId?: string;
// }

// interface DocItem {
//     name: string;
//     key?: string;
//     status?: "Filled" | "Not Filled";

//     envelopeId?: string;

//     signingStatus?: {
//         completed: number;
//         total: number;
//         allSigned: boolean;
//         signers: SignerStatus[];
//     };
// }

// /* ============================================================
//    IDENTITY VERIFICATION TYPES
// ============================================================ */

// interface DocumentVerificationStatus {
//     uploaded?: boolean;
//     verified?: boolean;
//     confidence?: number;
//     verifiedAt?: string | null;
// }

// interface ExtractedDocumentData {
//     documentType?: string;

//     fullName?: string;
//     firstName?: string;
//     lastName?: string;

//     documentNumber?: string;

//     dateOfBirth?: string;
//     issueDate?: string;
//     expiryDate?: string;

//     nationality?: string;

//     issuingCountry?: string;
//     issuingProvince?: string;

//     address?: string;

//     sex?: string;
//     placeOfBirth?: string;

//     class?: string;
//     restrictions?: string;

//     raw?: any;
// }

// interface SelfieComparison {
//     documentNumberMatch?: boolean;
//     nameMatch?: boolean;
//     dateOfBirthMatch?: boolean;
//     expiryDateMatch?: boolean;
//     documentTypeMatch?: boolean;
//     issuingCountryMatch?: boolean;
//     nationalityMatch?: boolean;
//     faceMatch?: boolean;
// }

// interface SelfieVerification {
//     selfieImage?: string;

//     uploaded?: boolean;
//     verified?: boolean;

//     documentType?: "license" | "passport" | null;

//     faceDetected?: boolean;
//     documentDetected?: boolean;
//     documentHeld?: boolean;

//     documentTypeMatches?: boolean;
//     documentDataMatches?: boolean;

//     faceVisuallyConsistent?: boolean;
//     imageQualityGood?: boolean;

//     confidence?: number;

//     extractedDocumentData?: ExtractedDocumentData;

//     comparison?: SelfieComparison;

//     verifiedAt?: string | null;
// }

// interface IdentityVerification {
//     status?:
//         | "pending"
//         | "document_verified"
//         | "selfie_pending"
//         | "verified"
//         | "failed";

//     documents?: {
//         license?: DocumentVerificationStatus;
//         passport?: DocumentVerificationStatus;
//     };

//     selfie?: SelfieVerification;

//     failureReason?: string;

//     verifiedAt?: string | null;
// }

// interface PartyIdentityData {
//     license?: ExtractedDocumentData;
//     passport?: ExtractedDocumentData;
// }

// interface PartyData {
//     licenseImage?: string;
//     passportImage?: string;

//     identityData?: PartyIdentityData;

//     identityVerification?: IdentityVerification;
// }

// /* ============================================================
//    DATA
// ============================================================ */

// const generalDocs: DocItem[] = [
//     {
//         name: "FINTRAC - Individual Identification Information Record Form",
//         key: "fintrac",
//     },
//     {
//         name: "FINTRAC - Politically Exposed Person Checklist Form",
//         key: "pep",
//     },
//     {
//         name: "Consumer Relationships Guide (Print Friendly)",
//         key: "crg",
//     },
// ];

// const buyingDocsDefault: DocItem[] = [
//     {
//         name: "Exclusive Buyer Representation Agreement (Designated Agency)",
//         key: "EBRADA",
//     },
//     {
//         name: "Exclusive Buyer Representation Agreement Amendment",
//         key: "EBRAA",
//     },
//     {
//         name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)",
//         key: "EBRATDA",
//     },
//     {
//         name: "Residential Purchase Contract",
//         key: "RPC",
//     },
// ];

// const sellingDocsDefault: DocItem[] = [
//     {
//         name: "Seller Customer Status Acknowledgment and Fee Agreement",
//         key: "SCSAAFA",
//     },
//     {
//         name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing",
//         key: "IDMMGOL",
//     },
//     {
//         name: "Exclusive Seller Representation Agreement Amendment",
//         key: "ESRAA",
//     },
// ];

// /* ============================================================
//    STATUS BADGE
// ============================================================ */

// const StatusBadge = ({
//     status,
// }: {
//     status: string;
// }) => {
//     const isFilled =
//         status === "Filled";

//     return (
//         <div
//             className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm
//             ${
//                 isFilled
//                     ? "bg-green-50 text-yellow-700 border-yellow-200"
//                     : "bg-yellow-50 text-red-700 border-red-200"
//             }`}
//         >
//             <span
//                 className={`w-2 h-2 rounded-full ${
//                     isFilled
//                         ? "bg-yellow-500"
//                         : "bg-red-500"
//                 }`}
//             />

//             {status}
//         </div>
//     );
// };

// /* ============================================================
//    SIGNATURE STATUS
// ============================================================ */

// const SignatureStatus = ({
//     doc,
//     partyId,
// }: {
//     doc: DocItem;
//     partyId: string;
// }) => {
//     const signingStatus =
//         doc.signingStatus;

//     if (!signingStatus) return null;

//     const [open, setOpen] =
//         useState(false);

//     const badgeRef =
//         useRef<HTMLDivElement>(null);

//     const popupRef =
//         useRef<HTMLDivElement>(null);

//     const closeTimeout =
//         useRef<ReturnType<typeof setTimeout> | null>(
//             null
//         );

//     const [popupPos, setPopupPos] =
//         useState({
//             top: 0,
//             left: 0,
//         });

//     const showPopup = () => {
//         cancelClose();
//         setOpen(true);
//     };

//     useLayoutEffect(() => {
//         if (!open) return;
//         if (!badgeRef.current) return;
//         if (!popupRef.current) return;

//         const rect =
//             badgeRef.current.getBoundingClientRect();

//         const popupRect =
//             popupRef.current.getBoundingClientRect();

//         const popupHeight =
//             popupRect.height;

//         const popupWidth =
//             popupRect.width;

//         let left = rect.left;

//         if (
//             left + popupWidth >
//             window.innerWidth - 10
//         ) {
//             left =
//                 window.innerWidth -
//                 popupWidth -
//                 10;
//         }

//         if (left < 10) {
//             left = 10;
//         }

//         const openUp =
//             window.innerHeight -
//                 rect.bottom <
//             popupHeight + 16;

//         let top = openUp
//             ? rect.top -
//               popupHeight -
//               4
//             : rect.bottom + 4;

//         if (top < 10) {
//             top = 10;
//         }

//         if (
//             top + popupHeight >
//             window.innerHeight - 10
//         ) {
//             top =
//                 window.innerHeight -
//                 popupHeight -
//                 10;
//         }

//         setPopupPos({
//             left,
//             top,
//         });
//     }, [open]);

//     const scheduleClose = () => {
//         closeTimeout.current =
//             setTimeout(() => {
//                 setOpen(false);
//             }, 250);
//     };

//     const cancelClose = () => {
//         if (closeTimeout.current) {
//             clearTimeout(
//                 closeTimeout.current
//             );
//         }
//     };

//     const resendReminder = async (
//         signer: SignerStatus
//     ) => {
//         try {
//             if (!partyId) {
//                 toast.error(
//                     "Party ID not found."
//                 );
//                 return;
//             }

//             if (!signer.recipientId) {
//                 toast.error(
//                     "Recipient ID not found."
//                 );
//                 return;
//             }

//             const res =
//                 await fetch(
//                     "https://realtorparth.ca/api/docusign/remind-signer",
//                     {
//                         method: "POST",
//                         headers: {
//                             "Content-Type":
//                                 "application/json",
//                         },
//                         body: JSON.stringify({
//                             partyId,
//                             documentType:
//                                 doc.key,
//                             recipientId:
//                                 signer.recipientId,
//                         }),
//                     }
//                 );

//             const data =
//                 await res.json();

//             if (!res.ok) {
//                 throw new Error(
//                     data.message ||
//                         "Failed to send reminder."
//                 );
//             }

//             toast.success(
//                 data.message ||
//                     "Reminder email sent successfully."
//             );
//         } catch (err: any) {
//             console.error(err);

//             toast.error(
//                 err.message ||
//                     "Unable to send reminder."
//             );
//         }
//     };

//     return (
//         <div
//             ref={badgeRef}
//             onMouseEnter={() => {
//                 cancelClose();
//                 showPopup();
//             }}
//             onMouseLeave={
//                 scheduleClose
//             }
//             className="inline-block"
//         >
//             <button
//                 className="
//                     flex items-center gap-2
//                     px-3 py-2
//                     rounded-xl
//                     bg-slate-50
//                     border border-slate-200
//                     hover:bg-white
//                     hover:border-bronze
//                     transition-all
//                 "
//             >
//                 <span className="text-sm font-semibold text-gray-700">
//                     {
//                         signingStatus.completed
//                     }
//                     /
//                     {
//                         signingStatus.total
//                     }{" "}
//                     Signed
//                 </span>

//                 <ChevronDown className="w-4 h-4 text-gray-500" />
//             </button>

//             {open && (
//                 <Portal>
//                     <div
//                         ref={popupRef}
//                         onMouseEnter={
//                             cancelClose
//                         }
//                         onMouseLeave={
//                             scheduleClose
//                         }
//                         style={{
//                             position:
//                                 "fixed",
//                             top: popupPos.top,
//                             left: popupPos.left,
//                             zIndex: 99999,
//                         }}
//                         className="
//                             w-80
//                             rounded-2xl
//                             border border-gray-200
//                             bg-white
//                             shadow-2xl
//                             p-5
//                         "
//                     >
//                         <div className="flex items-center justify-between mb-5">
//                             <h4 className="font-semibold text-gray-800">
//                                 Signature Progress
//                             </h4>

//                             <span className="text-bronze font-bold">
//                                 {
//                                     signingStatus.completed
//                                 }
//                                 /
//                                 {
//                                     signingStatus.total
//                                 }
//                             </span>
//                         </div>

//                         <div className="space-y-3">
//                             {signingStatus.signers.map(
//                                 (
//                                     signer: SignerStatus
//                                 ) => (
//                                     <div
//                                         key={
//                                             signer.role
//                                         }
//                                         className="
//                                             rounded-xl
//                                             border
//                                             border-gray-200
//                                             p-3
//                                         "
//                                     >
//                                         <div className="flex justify-between items-start gap-3">
//                                             <div className="flex gap-3">
//                                                 {signer.signed ? (
//                                                     <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
//                                                 ) : (
//                                                     <Clock3 className="w-5 h-5 text-yellow-500 mt-0.5" />
//                                                 )}

//                                                 <div>
//                                                     <div className="font-medium text-sm">
//                                                         {
//                                                             signer.role
//                                                         }
//                                                     </div>

//                                                     {signer.name && (
//                                                         <div className="text-xs text-gray-600">
//                                                             {
//                                                                 signer.name
//                                                             }
//                                                         </div>
//                                                     )}

//                                                     {signer.email && (
//                                                         <div className="text-xs text-gray-500 break-all">
//                                                             {
//                                                                 signer.email
//                                                             }
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             <span
//                                                 className={`text-xs font-semibold px-2 py-1 rounded-full ${
//                                                     signer.signed
//                                                         ? "bg-green-100 text-green-700"
//                                                         : "bg-yellow-100 text-yellow-700"
//                                                 }`}
//                                             >
//                                                 {signer.signed
//                                                     ? "Signed"
//                                                     : "Pending"}
//                                             </span>
//                                         </div>

//                                         {!signer.signed &&
//                                             (signer.recipientId ? (
//                                                 <button
//                                                     onClick={() =>
//                                                         resendReminder(
//                                                             signer
//                                                         )
//                                                     }
//                                                     className="
//                                                         mt-3
//                                                         w-full
//                                                         rounded-lg
//                                                         bg-blue-600
//                                                         hover:bg-blue-700
//                                                         text-white
//                                                         text-xs
//                                                         font-semibold
//                                                         py-2
//                                                         transition
//                                                     "
//                                                 >
//                                                     Send Reminder
//                                                 </button>
//                                             ) : (
//                                                 <div
//                                                     className="
//                                                         mt-3
//                                                         rounded-lg
//                                                         border
//                                                         border-amber-200
//                                                         bg-amber-50
//                                                         px-3
//                                                         py-2
//                                                         text-center
//                                                         text-xs
//                                                         font-medium
//                                                         text-amber-700
//                                                     "
//                                                 >
//                                                     📧 You haven't sent this document for signature yet.
//                                                 </div>
//                                             ))}
//                                     </div>
//                                 )
//                             )}
//                         </div>

//                         <div className="mt-5">
//                             <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
//                                 <div
//                                     className="h-full rounded-full bg-green-500"
//                                     style={{
//                                         width: `${
//                                             (signingStatus.completed /
//                                                 Math.max(
//                                                     signingStatus.total,
//                                                     1
//                                                 )) *
//                                             100
//                                         }%`,
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                 </Portal>
//             )}
//         </div>
//     );
// };

// /* ============================================================
//    VERIFICATION HELPERS
// ============================================================ */

// const formatDate = (
//     value?: string | null
// ) => {
//     if (!value) return "-";

//     try {
//         const date =
//             new Date(value);

//         if (
//             Number.isNaN(
//                 date.getTime()
//             )
//         ) {
//             return value;
//         }

//         return date.toLocaleString();
//     } catch {
//         return value;
//     }
// };

// const VerificationPill = ({
//     value,
//     trueText = "Verified",
//     falseText = "Not Verified",
// }: {
//     value?: boolean;
//     trueText?: string;
//     falseText?: string;
// }) => {
//     const passed =
//         value === true;

//     return (
//         <span
//             className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
//                 passed
//                     ? "bg-green-100 text-green-700"
//                     : "bg-red-100 text-red-700"
//             }`}
//         >
//             {passed ? (
//                 <CheckCircle2 className="w-3.5 h-3.5" />
//             ) : (
//                 <ShieldAlert className="w-3.5 h-3.5" />
//             )}

//             {passed
//                 ? trueText
//                 : falseText}
//         </span>
//     );
// };

// const InfoRow = ({
//     icon,
//     label,
//     value,
// }: {
//     icon?: React.ReactNode;
//     label: string;
//     value?: React.ReactNode;
// }) => {
//     return (
//         <div
//             className="
//                 flex
//                 flex-col
//                 sm:flex-row
//                 sm:items-start
//                 gap-2
//                 py-2.5
//                 border-b
//                 border-gray-100
//                 last:border-b-0
//             "
//         >
//             <div className="flex items-center gap-2 sm:w-44 flex-shrink-0">
//                 {icon && (
//                     <span className="text-gray-400">
//                         {icon}
//                     </span>
//                 )}

//                 <span className="text-xs font-semibold text-gray-500">
//                     {label}
//                 </span>
//             </div>

//             <div className="text-sm font-medium text-gray-800 break-words min-w-0">
//                 {value || "-"}
//             </div>
//         </div>
//     );
// };

// const VerificationSection = ({
//     title,
//     icon,
//     children,
// }: {
//     title: string;
//     icon?: React.ReactNode;
//     children: React.ReactNode;
// }) => {
//     return (
//         <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
//             <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
//                 <div className="w-9 h-9 rounded-xl bg-bronze/10 flex items-center justify-center text-bronze">
//                     {icon}
//                 </div>

//                 <h3 className="font-bold text-gray-800">
//                     {title}
//                 </h3>
//             </div>

//             <div className="p-5">
//                 {children}
//             </div>
//         </div>
//     );
// };

// /* ============================================================
//    DOCUMENT VERIFICATION PANEL
// ============================================================ */

// const DocumentVerificationPanel = ({
//     title,
//     type,
//     verification,
//     data,
// }: {
//     title: string;
//     type: "license" | "passport";
//     verification?: DocumentVerificationStatus;
//     data?: ExtractedDocumentData;
// }) => {
//     const verified =
//         verification?.verified === true;

//     return (
//         <VerificationSection
//             title={`${title} Verification`}
//             icon={
//                 <CreditCard className="w-5 h-5" />
//             }
//         >
//             <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
//                 <div>
//                     <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
//                         Document Type
//                     </div>

//                     <div className="mt-1 text-base font-bold text-gray-800">
//                         {type ===
//                         "license"
//                             ? "Driving Licence"
//                             : "Passport"}
//                     </div>
//                 </div>

//                 <div className="flex flex-wrap items-center gap-2">
//                     <span
//                         className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
//                             verified
//                                 ? "bg-green-100 text-green-700"
//                                 : "bg-red-100 text-red-700"
//                         }`}
//                     >
//                         {verified ? (
//                             <CheckCircle2 className="w-4 h-4" />
//                         ) : (
//                             <ShieldAlert className="w-4 h-4" />
//                         )}

//                         {verified
//                             ? "AI Verified"
//                             : "Not Verified"}
//                     </span>

//                     {verification?.uploaded && (
//                         <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
//                             Uploaded
//                         </span>
//                     )}
//                 </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
//                 <InfoRow
//                     icon={
//                         <ShieldCheck className="w-4 h-4" />
//                     }
//                     label="AI Confidence"
//                     value={
//                         verification?.confidence !==
//                         undefined
//                             ? `${verification.confidence}%`
//                             : "-"
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Verified At"
//                     value={formatDate(
//                         verification?.verifiedAt
//                     )}
//                 />

//                 <InfoRow
//                     icon={
//                         <UserRound className="w-4 h-4" />
//                     }
//                     label="Full Name"
//                     value={
//                         data?.fullName
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Hash className="w-4 h-4" />
//                     }
//                     label="Document Number"
//                     value={
//                         data?.documentNumber
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Date of Birth"
//                     value={
//                         data?.dateOfBirth
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Issue Date"
//                     value={
//                         data?.issueDate
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <CalendarDays className="w-4 h-4" />
//                     }
//                     label="Expiry Date"
//                     value={
//                         data?.expiryDate
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Globe2 className="w-4 h-4" />
//                     }
//                     label="Nationality"
//                     value={
//                         data?.nationality
//                     }
//                 />

//                 <InfoRow
//                     icon={
//                         <Globe2 className="w-4 h-4" />
//                     }
//                     label="Issuing Country"
//                     value={
//                         data?.issuingCountry
//                     }
//                 />

//                 {type ===
//                     "license" && (
//                     <InfoRow
//                         icon={
//                             <MapPin className="w-4 h-4" />
//                         }
//                         label="Issuing Province"
//                         value={
//                             data?.issuingProvince
//                         }
//                     />
//                 )}

//                 <InfoRow
//                     label="Sex"
//                     value={
//                         data?.sex
//                     }
//                 />

//                 <InfoRow
//                     label="Place of Birth"
//                     value={
//                         data?.placeOfBirth
//                     }
//                 />

//                 {type ===
//                     "license" && (
//                     <>
//                         <InfoRow
//                             label="Class"
//                             value={
//                                 data?.class
//                             }
//                         />

//                         <InfoRow
//                             label="Restrictions"
//                             value={
//                                 data?.restrictions
//                             }
//                         />
//                     </>
//                 )}

//                 <InfoRow
//                     icon={
//                         <MapPin className="w-4 h-4" />
//                     }
//                     label="Address"
//                     value={
//                         data?.address
//                     }
//                 />
//             </div>
//         </VerificationSection>
//     );
// };

// /* ============================================================
//    SELFIE VERIFICATION PANEL
// ============================================================ */

// const SelfieVerificationPanel = ({
//     selfie,
// }: {
//     selfie?: SelfieVerification;
// }) => {
//     if (!selfie) {
//         return (
//             <VerificationSection
//                 title="Selfie Verification"
//                 icon={
//                     <ScanFace className="w-5 h-5" />
//                 }
//             >
//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
//                     <ScanFace className="w-10 h-10 mx-auto text-gray-300" />

//                     <p className="mt-3 text-sm font-semibold text-gray-600">
//                         No selfie verification
//                         has been submitted yet.
//                     </p>
//                 </div>
//             </VerificationSection>
//         );
//     }

//     const verified =
//         selfie.verified === true;

//     const comparison =
//         selfie.comparison || {};

//     return (
//         <VerificationSection
//             title="Selfie Verification"
//             icon={
//                 <ScanFace className="w-5 h-5" />
//             }
//         >
//             <div className="space-y-6">
//                 {/* ==================================================
//                     SELFIE IMAGE
//                 ================================================== */}

//                 {selfie.selfieImage ? (
//                     <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
//                         <div className="flex items-center justify-between gap-3 mb-4">
//                             <div>
//                                 <h4 className="font-bold text-gray-800">
//                                     Submitted Selfie
//                                 </h4>

//                                 <p className="text-xs text-gray-500 mt-1">
//                                     Actual selfie stored
//                                     during identity
//                                     verification.
//                                 </p>
//                             </div>

//                             <ImageIcon className="w-5 h-5 text-gray-400" />
//                         </div>

//                         <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white flex justify-center">
//                             <img
//                                 src={
//                                     selfie.selfieImage
//                                 }
//                                 alt="Submitted identity verification selfie"
//                                 className="
//                                     max-h-[500px]
//                                     w-full
//                                     object-contain
//                                     bg-gray-100
//                                 "
//                             />
//                         </div>
//                     </div>
//                 ) : (
//                     <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
//                         <ImageIcon className="w-10 h-10 mx-auto text-gray-300" />

//                         <p className="mt-3 text-sm font-semibold text-gray-600">
//                             Selfie image is not
//                             available.
//                         </p>
//                     </div>
//                 )}

//                 {/* ==================================================
//                     OVERALL STATUS
//                 ================================================== */}

//                 <div
//                     className={`rounded-2xl border p-5 ${
//                         verified
//                             ? "border-green-200 bg-green-50"
//                             : "border-red-200 bg-red-50"
//                     }`}
//                 >
//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                         <div className="flex items-center gap-3">
//                             {verified ? (
//                                 <CheckCircle2 className="w-7 h-7 text-green-600" />
//                             ) : (
//                                 <ShieldAlert className="w-7 h-7 text-red-600" />
//                             )}

//                             <div>
//                                 <h4
//                                     className={`font-bold ${
//                                         verified
//                                             ? "text-green-800"
//                                             : "text-red-800"
//                                     }`}
//                                 >
//                                     {verified
//                                         ? "Selfie Verified"
//                                         : "Selfie Verification Failed"}
//                                 </h4>

//                                 <p className="text-xs text-gray-600 mt-1">
//                                     {selfie.documentType ===
//                                     "license"
//                                         ? "Verified against Driving Licence"
//                                         : selfie.documentType ===
//                                           "passport"
//                                         ? "Verified against Passport"
//                                         : "Verification document not selected"}
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="flex flex-wrap gap-2">
//                             <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-bold text-gray-700">
//                                 Confidence:{" "}
//                                 {selfie.confidence ??
//                                     0}
//                                 %
//                             </span>

//                             {selfie.verifiedAt && (
//                                 <span className="px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold text-gray-600">
//                                     {formatDate(
//                                         selfie.verifiedAt
//                                     )}
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {/* ==================================================
//                     BASIC SELFIE CHECKS
//                 ================================================== */}

//                 <div>
//                     <h4 className="text-sm font-bold text-gray-800 mb-3">
//                         Verification Checks
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Detected
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.faceDetected
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Detected
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentDetected
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Held
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentHeld
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Type
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentTypeMatches
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Data
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.documentDataMatches
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Consistency
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.faceVisuallyConsistent
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Image Quality
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.imageQualityGood
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Submitted
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     selfie.uploaded
//                                 }
//                                 trueText="Yes"
//                                 falseText="No"
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {/* ==================================================
//                     DOCUMENT USED
//                 ================================================== */}

//                 <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
//                     <h4 className="text-sm font-bold text-gray-800 mb-4">
//                         Document Used for Selfie
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                         <InfoRow
//                             label="Document Type"
//                             value={
//                                 selfie.documentType ===
//                                 "license"
//                                     ? "Driving Licence"
//                                     : selfie.documentType ===
//                                       "passport"
//                                     ? "Passport"
//                                     : "-"
//                             }
//                         />

//                         <InfoRow
//                             label="Selfie Confidence"
//                             value={`${selfie.confidence ?? 0}%`}
//                         />
//                     </div>
//                 </div>

//                 {/* ==================================================
//                     DOCUMENT COMPARISON
//                 ================================================== */}

//                 <div>
//                     <h4 className="text-sm font-bold text-gray-800 mb-3">
//                         Document Comparison
//                     </h4>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Number
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.documentNumberMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Name
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.nameMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Date of Birth
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.dateOfBirthMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Expiry Date
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.expiryDateMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Document Type
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.documentTypeMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Issuing Country
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.issuingCountryMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Nationality
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.nationalityMatch
//                                 }
//                             />
//                         </div>

//                         <div className="rounded-xl border border-gray-200 p-3">
//                             <div className="text-xs text-gray-500 mb-2">
//                                 Face Match
//                             </div>

//                             <VerificationPill
//                                 value={
//                                     comparison.faceMatch
//                                 }
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {/* ==================================================
//                     OCR FROM SELFIE DOCUMENT
//                 ================================================== */}

//                 {selfie.extractedDocumentData && (
//                     <div className="rounded-2xl border border-gray-200 overflow-hidden">
//                         <div className="px-5 py-4 bg-gray-50 border-b border-gray-200">
//                             <h4 className="font-bold text-gray-800">
//                                 OCR Data From Document in Selfie
//                             </h4>

//                             <p className="text-xs text-gray-500 mt-1">
//                                 Information detected from the
//                                 physical document visible in
//                                 the submitted selfie.
//                             </p>
//                         </div>

//                         <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6">
//                             <InfoRow
//                                 label="Document Type"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .documentType
//                                 }
//                             />

//                             <InfoRow
//                                 label="Full Name"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .fullName
//                                 }
//                             />

//                             <InfoRow
//                                 label="Document Number"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .documentNumber
//                                 }
//                             />

//                             <InfoRow
//                                 label="Date of Birth"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .dateOfBirth
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issue Date"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issueDate
//                                 }
//                             />

//                             <InfoRow
//                                 label="Expiry Date"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .expiryDate
//                                 }
//                             />

//                             <InfoRow
//                                 label="Nationality"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .nationality
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issuing Country"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issuingCountry
//                                 }
//                             />

//                             <InfoRow
//                                 label="Issuing Province"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .issuingProvince
//                                 }
//                             />

//                             <InfoRow
//                                 label="Sex"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .sex
//                                 }
//                             />

//                             <InfoRow
//                                 label="Place of Birth"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .placeOfBirth
//                                 }
//                             />

//                             <InfoRow
//                                 label="Class"
//                                 value={
//                                     selfie
//                                         .extractedDocumentData
//                                         .class
//                                 }
//                             />
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </VerificationSection>
//     );
// };

// /* ============================================================
//    MAIN COMPONENT
// ============================================================ */

// export default function Partiespdfdata() {
//     const { id } = useParams();

//     const navigate =
//         useNavigate();

//     const [general, setGeneral] =
//         useState<DocItem[]>(
//             generalDocs
//         );

//     const [buying, setBuying] =
//         useState<DocItem[]>(
//             buyingDocsDefault
//         );

//     const [selling, setSelling] =
//         useState<DocItem[]>(
//             sellingDocsDefault
//         );

//     const [clientFintrac, setClientFintrac] =
//         useState<any>(null);

//     const [previewImage, setPreviewImage] =
//         useState<string | null>(
//             null
//         );

//     const [sendingDoc, setSendingDoc] =
//         useState<string | null>(
//             null
//         );

//     /* ========================================================
//        UPLOADED DOCS
//     ======================================================== */

//     const [docs, setDocs] =
//         useState<{
//             licenseImage?: string;
//             passportImage?: string;
//         }>({});

//     /* ========================================================
//        PARTY IDENTITY DATA
//     ======================================================== */

//     const [
//         identityVerification,
//         setIdentityVerification,
//     ] =
//         useState<IdentityVerification | null>(
//             null
//         );

//     const [
//         identityData,
//         setIdentityData,
//     ] =
//         useState<PartyIdentityData | null>(
//             null
//         );

//     const [
//         openModal,
//         setOpenModal,
//     ] = useState(false);

//     /* ========================================================
//        FETCH ALL DATA
//     ======================================================== */

//     useEffect(() => {
//         if (!id) return;

//         let timeoutId:
//             ReturnType<
//                 typeof setTimeout
//             >;

//         let cancelled = false;

//         const fetchData =
//             async () => {
//                 try {
//                     const [
//                         fintracRes,
//                         pepRes,
//                         crgRes,
//                         docsRes,
//                         clientFintracRes,
//                         partyRes,
//                     ] =
//                         await Promise.all([
//                             fetch(
//                                 `https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`
//                             ),

//                             fetch(
//                                 `https://realtorparth.ca/api/fintracpeppdf/pep/user/${id}`
//                             ),

//                             fetch(
//                                 `https://realtorparth.ca/api/crgpdf/crg/user/${id}`
//                             ),

//                             fetch(
//                                 `https://realtorparth.ca/api/statuspdf/document-status/${id}`
//                             ),

//                             fetch(
//                                 `https://realtorparth.ca/api/fintracpdf/client/${id}`
//                             ),

//                             fetch(
//                                 `https://realtorparth.ca/api/transactions/parties/party/${id}`
//                             ),
//                         ]);

//                     const [
//                         fintracData,
//                         pepData,
//                         crgData,
//                         docsData,
//                         clientFintracJson,
//                         partyData,
//                     ] =
//                         await Promise.all([
//                             fintracRes.json(),
//                             pepRes.json(),
//                             crgRes.json(),
//                             docsRes.json(),
//                             clientFintracRes.json(),
//                             partyRes.json(),
//                         ]);

//                     if (cancelled)
//                         return;

//                     console.log(
//                         "Document Status:",
//                         docsData
//                     );

//                     console.log(
//                         "Party Identity Data:",
//                         partyData?.party
//                             ?.identityVerification
//                     );

//                     /* =========================================
//                        CLIENT FINTRAC
//                     ========================================= */

//                     if (
//                         clientFintracJson?.success
//                     ) {
//                         setClientFintrac(
//                             clientFintracJson.data
//                         );
//                     }

//                     /* =========================================
//                        GENERAL
//                     ========================================= */

//                     setGeneral(
//                         (prev) =>
//                             prev.map(
//                                 (doc) => {
//                                     if (
//                                         doc.key ===
//                                         "fintrac"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 fintracData?.data
//                                                     ? "Filled"
//                                                     : "Not Filled",
//                                         };
//                                     }

//                                     if (
//                                         doc.key ===
//                                         "pep"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 pepData?.data
//                                                     ? "Filled"
//                                                     : "Not Filled",
//                                         };
//                                     }

//                                     if (
//                                         doc.key ===
//                                         "crg"
//                                     ) {
//                                         return {
//                                             ...doc,
//                                             status:
//                                                 docsData?.data?.crg?.filled
//                                                     ? "Filled"
//                                                     : "Not Filled",

//                                             signingStatus:
//                                                 docsData
//                                                     ?.data
//                                                     ?.crg
//                                                     ?.signing ||
//                                                 null,

//                                             envelopeId:
//                                                 docsData
//                                                     ?.data
//                                                     ?.crg
//                                                     ?.envelopeId ||
//                                                 null,
//                                         };
//                                     }

//                                     return doc;
//                                 }
//                             )
//                     );

//                     /* =========================================
//                        BUYING
//                     ========================================= */

//                     if (
//                         docsData?.data
//                     ) {
//                         setBuying(
//                             (prev) =>
//                                 prev.map(
//                                     (
//                                         doc
//                                     ) => ({
//                                         ...doc,

//                                         status:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.filled
//                                                 ? "Filled"
//                                                 : "Not Filled",

//                                         signingStatus:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.signing ||
//                                             null,

//                                         envelopeId:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.envelopeId ||
//                                             null,
//                                     })
//                                 )
//                         );

//                         /* =====================================
//                            SELLING
//                         ===================================== */

//                         setSelling(
//                             (prev) =>
//                                 prev.map(
//                                     (
//                                         doc
//                                     ) => ({
//                                         ...doc,

//                                         status:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.filled
//                                                 ? "Filled"
//                                                 : "Not Filled",

//                                         signingStatus:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.signing ||
//                                             null,

//                                         envelopeId:
//                                             docsData
//                                                 .data[
//                                                 doc.key!
//                                             ]
//                                                 ?.envelopeId ||
//                                             null,
//                                     })
//                                 )
//                         );
//                     }

//                     /* =========================================
//                        PARTY / IDENTITY VERIFICATION
//                     ========================================= */

//                     if (
//                         partyData?.party
//                     ) {
//                         const party =
//                             partyData.party;

//                         setDocs({
//                             licenseImage:
//                                 party.licenseImage ||
//                                 "",

//                             passportImage:
//                                 party.passportImage ||
//                                 "",
//                         });

//                         setIdentityData(
//                             party.identityData ||
//                                 null
//                         );

//                         setIdentityVerification(
//                             party.identityVerification ||
//                                 null
//                         );
//                     }
//                 } catch (err) {
//                     console.error(
//                         "Failed to fetch party data:",
//                         err
//                     );
//                 } finally {
//                     if (!cancelled) {
//                         timeoutId =
//                             setTimeout(
//                                 fetchData,
//                                 3000
//                             );
//                     }
//                 }
//             };

//         fetchData();

//         return () => {
//             cancelled = true;
//             clearTimeout(
//                 timeoutId
//             );
//         };
//     }, [id]);

//     /* ============================================================
//        SEND FOR SIGN
//     ============================================================ */

//     const canSendForSign = (
//         doc: DocItem
//     ) =>
//         ![
//             "fintrac",
//             "pep",
//         ].includes(
//             doc.key ?? ""
//         );

//     /* ============================================================
//        OPEN DOCUMENT
//     ============================================================ */

//     const handleOpen = async (
//         doc: any,
//         mode = "party"
//     ) => {
//         if (!id) return;

//         try {
//             if (
//                 doc.key ===
//                 "fintrac"
//             ) {
//                 navigate(
//                     `/party/fintrac/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "pep"
//             ) {
//                 navigate(
//                     `/party/politically-exposed/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "crg"
//             ) {
//                 navigate(
//                     `/party/crg/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "EBRADA"
//             ) {
//                 navigate(
//                     `/party/forms/EBRADA/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "EBRAA"
//             ) {
//                 navigate(
//                     `/party/forms/EBRAA/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "EBRATDA"
//             ) {
//                 navigate(
//                     `/party/forms/EBRATDA/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "RPC"
//             ) {
//                 navigate(
//                     `/party/forms/RPC/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "SCSAAFA"
//             ) {
//                 navigate(
//                     `/party/forms/SCSAAFA/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "IDMMGOL"
//             ) {
//                 navigate(
//                     `/party/forms/IDMMGOL/${id}?mode=${mode}`
//                 );
//             }

//             if (
//                 doc.key ===
//                 "ESRAA"
//             ) {
//                 navigate(
//                     `/party/forms/ESRAA/${id}?mode=${mode}`
//                 );
//             }
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     /* ============================================================
//        SEND DOCUMENT FOR SIGNATURE
//     ============================================================ */

//     const handleSendForSign =
//         async (
//             doc: DocItem
//         ) => {
//             try {
//                 setSendingDoc(
//                     doc.name
//                 );

//                 if (!id) return;

//                 let endpoint =
//                     "";

//                 switch (
//                     doc.key
//                 ) {
//                     case "crg":
//                         endpoint =
//                             "/api/crgpdf/send-crg-for-signature";
//                         break;

//                     case "EBRAA":
//                         endpoint =
//                             "/api/ebraapdf/send-buyer-amendment-for-signature";
//                         break;

//                     case "EBRADA":
//                         endpoint =
//                             "/api/ebradapdf/send-buyer-representation-for-signature";
//                         break;

//                     case "EBRATDA":
//                         endpoint =
//                             "/api/ebratdapdf/send-buyer-termination-for-signature";
//                         break;

//                     case "RPC":
//                         endpoint =
//                             "/api/rpcpdf/send-rpc-for-signature";
//                         break;

//                     case "SCSAAFA":
//                         endpoint =
//                             "/api/scsaafa/send-scsaafa-for-signature";
//                         break;

//                     case "ESRAA":
//                         endpoint =
//                             "/api/esraa/send-esraa-for-signature";
//                         break;

//                     case "IDMMGOL":
//                         endpoint =
//                             "/api/idmmgol/send-idmmgol-for-signature";
//                         break;

//                     default:
//                         alert(
//                             "This document cannot be sent for signature."
//                         );

//                         return;
//                 }

//                 const res =
//                     await fetch(
//                         `https://realtorparth.ca${endpoint}`,
//                         {
//                             method:
//                                 "POST",

//                             headers: {
//                                 "Content-Type":
//                                     "application/json",
//                             },

//                             body: JSON.stringify(
//                                 {
//                                     partyId:
//                                         id,
//                                 }
//                             ),
//                         }
//                     );

//                 const data =
//                     await res.json();

//                 if (!res.ok) {
//                     throw new Error(
//                         data.message ||
//                             "Failed"
//                     );
//                 }

//                 toast.success(
//                     data.message ||
//                         "Email sent successfully."
//                 );
//             } catch (err: any) {
//                 console.error(err);

//                 toast.error(
//                     err.message ||
//                         "Something went wrong."
//                 );
//             } finally {
//                 setSendingDoc(
//                     null
//                 );
//             }
//         };

//     /* ============================================================
//        TABLE
//     ============================================================ */

//     const Table = ({
//         title,
//         data,
//     }: {
//         title: string;
//         data: DocItem[];
//     }) => (
//         <div className="space-y-4 w-full">
//             {/* HEADER */}

//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                 <div className="min-w-0">
//                     <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                         {title}
//                     </h2>

//                     <p className="mt-1 text-sm text-gray-500">
//                         Document status and actions
//                     </p>
//                 </div>

//                 <div className="w-full sm:w-auto bg-bronze/10 text-bronze px-4 py-2 rounded-xl text-sm font-semibold text-center whitespace-nowrap">
//                     {data.length}{" "}
//                     Documents
//                 </div>
//             </div>

//             {/* MOBILE */}

//             <div className="md:hidden space-y-4">
//                 {data.map(
//                     (
//                         doc,
//                         index
//                     ) => (
//                         <div
//                             key={
//                                 index
//                             }
//                             className="
//                                 bg-white
//                                 border border-gray-200
//                                 rounded-2xl
//                                 p-4 sm:p-5
//                                 shadow-sm
//                             "
//                         >
//                             <div className="flex flex-col gap-3">
//                                 <div className="min-w-0">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
//                                         Document Name
//                                     </p>

//                                     <h3 className="font-semibold text-gray-800 break-words">
//                                         {
//                                             doc.name
//                                         }
//                                     </h3>
//                                 </div>

//                                 <div className="flex items-center justify-between">
//                                     <StatusBadge
//                                         status={
//                                             doc.status ||
//                                             "Not Filled"
//                                         }
//                                     />

//                                     <SignatureStatus
//                                         doc={
//                                             doc
//                                         }
//                                         partyId={
//                                             id!
//                                         }
//                                     />
//                                 </div>
//                             </div>

//                             <div className="mt-5 flex flex-col xs:flex-row gap-3">
//                                 <button
//                                     onClick={() =>
//                                         handleOpen(
//                                             doc,
//                                             "admin"
//                                         )
//                                     }
//                                     className="
//                                         w-full
//                                         bg-bronze
//                                         hover:bg-bronze-dark
//                                         text-white
//                                         font-semibold
//                                         px-4 py-3
//                                         rounded-xl
//                                         transition-all
//                                     "
//                                 >
//                                     Open
//                                 </button>

//                                 {canSendForSign(
//                                     doc
//                                 ) && (
//                                     <button
//                                         disabled={
//                                             doc.status !==
//                                                 "Filled" ||
//                                             sendingDoc ===
//                                                 doc.name
//                                         }
//                                         onClick={() =>
//                                             handleSendForSign(
//                                                 doc
//                                             )
//                                         }
//                                         className={`w-full px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
//                                             doc.status ===
//                                             "Filled"
//                                                 ? "bg-blue-600 hover:bg-blue-700"
//                                                 : "bg-gray-300 cursor-not-allowed"
//                                         }`}
//                                     >
//                                         {sendingDoc ===
//                                         doc.name ? (
//                                             <>
//                                                 <svg
//                                                     className="w-4 h-4 animate-spin"
//                                                     viewBox="0 0 24 24"
//                                                     fill="none"
//                                                 >
//                                                     <circle
//                                                         cx="12"
//                                                         cy="12"
//                                                         r="10"
//                                                         stroke="currentColor"
//                                                         strokeWidth="4"
//                                                         className="opacity-25"
//                                                     />

//                                                     <path
//                                                         fill="currentColor"
//                                                         className="opacity-75"
//                                                         d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                                                     />
//                                                 </svg>

//                                                 Sending...
//                                             </>
//                                         ) : (
//                                             "Send for Sign"
//                                         )}
//                                     </button>
//                                 )}
//                             </div>
//                         </div>
//                     )
//                 )}
//             </div>

//             {/* DESKTOP TABLE */}

//             <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200 shadow-sm">
//                 <div className="min-w-[850px] bg-white">
//                     <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">
//                         <div className="col-span-5 px-6 py-5">
//                             Document Name
//                         </div>

//                         <div className="col-span-3 px-6 py-5 text-center">
//                             Status
//                         </div>

//                         <div className="col-span-4 px-6 py-5 text-center">
//                             Action
//                         </div>
//                     </div>

//                     {data.map(
//                         (
//                             doc,
//                             index
//                         ) => (
//                             <div
//                                 key={
//                                     index
//                                 }
//                                 className="
//                                     grid grid-cols-12
//                                     border-b border-gray-100
//                                     hover:bg-gray-50
//                                     transition-all
//                                     group
//                                 "
//                             >
//                                 <div className="col-span-5 px-6 py-5 flex items-center">
//                                     <p className="font-medium text-gray-700 break-words group-hover:text-bronze transition-colors">
//                                         {
//                                             doc.name
//                                         }
//                                     </p>
//                                 </div>

//                                 <div className="col-span-3 px-6 py-5 flex items-center justify-center gap-3">
//                                     <StatusBadge
//                                         status={
//                                             doc.status ||
//                                             "Not Filled"
//                                         }
//                                     />

//                                     <SignatureStatus
//                                         doc={
//                                             doc
//                                         }
//                                         partyId={
//                                             id!
//                                         }
//                                     />
//                                 </div>

//                                 <div className="col-span-4 px-6 py-5 flex justify-center">
//                                     <div className="flex flex-wrap justify-center gap-2">
//                                         <button
//                                             onClick={() =>
//                                                 handleOpen(
//                                                     doc,
//                                                     "admin"
//                                                 )
//                                             }
//                                             className="
//                                                 bg-bronze
//                                                 hover:bg-bronze-dark
//                                                 text-white
//                                                 text-sm
//                                                 font-semibold
//                                                 px-5 py-2.5
//                                                 rounded-xl
//                                                 transition-all
//                                             "
//                                         >
//                                             Open
//                                         </button>

//                                         {canSendForSign(
//                                             doc
//                                         ) && (
//                                             <button
//                                                 disabled={
//                                                     doc.status !==
//                                                         "Filled" ||
//                                                     sendingDoc ===
//                                                         doc.name
//                                                 }
//                                                 onClick={() =>
//                                                     handleSendForSign(
//                                                         doc
//                                                     )
//                                                 }
//                                                 className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 ${
//                                                     doc.status ===
//                                                     "Filled"
//                                                         ? "bg-blue-600 hover:bg-blue-700"
//                                                         : "bg-gray-300 cursor-not-allowed"
//                                                 }`}
//                                             >
//                                                 {sendingDoc ===
//                                                 doc.name ? (
//                                                     <>
//                                                         <svg
//                                                             className="w-4 h-4 animate-spin"
//                                                             viewBox="0 0 24 24"
//                                                             fill="none"
//                                                         >
//                                                             <circle
//                                                                 className="opacity-25"
//                                                                 cx="12"
//                                                                 cy="12"
//                                                                 r="10"
//                                                                 stroke="currentColor"
//                                                                 strokeWidth="4"
//                                                             />

//                                                             <path
//                                                                 className="opacity-75"
//                                                                 fill="currentColor"
//                                                                 d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                                                             />
//                                                         </svg>

//                                                         Sending...
//                                                     </>
//                                                 ) : (
//                                                     "Send for Sign"
//                                                 )}
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                         )
//                     )}
//                 </div>
//             </div>
//         </div>
//     );

//     /* ============================================================
//        DOCUMENT EXISTENCE
//     ============================================================ */

//     const hasDocs =
//         Boolean(
//             docs.licenseImage ||
//                 docs.passportImage
//         );

//     /* ============================================================
//        VERIFICATION SUMMARY
//     ============================================================ */

//     const licenseVerified =
//         identityVerification
//             ?.documents
//             ?.license
//             ?.verified === true;

//     const passportVerified =
//         identityVerification
//             ?.documents
//             ?.passport
//             ?.verified === true;

//     const selfieVerified =
//         identityVerification
//             ?.selfie
//             ?.verified === true;

//     const identityFullyVerified =
//         identityVerification
//             ?.status ===
//             "verified" &&
//         selfieVerified;

//     return (
//         <div className="min-h-screen flex justify-center p-8 bg-white">
//             <div className="w-full max-w-7xl mx-auto space-y-8 sm:space-y-10">

//                 {/* ==================================================
//                     HEADER
//                 ================================================== */}

//                 <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6 lg:p-7">
//                     <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">

//                         {/* LEFT */}

//                         <div className="flex-1 min-w-0">
//                             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">

//                                 <div className="w-14 h-14 rounded-2xl bg-bronze/10 flex items-center justify-center flex-shrink-0">
//                                     <FileText className="w-7 h-7 text-bronze" />
//                                 </div>

//                                 <div className="min-w-0 text-center sm:text-left">
//                                     <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
//                                         Party Documents
//                                     </h1>

//                                     <p className="mt-1 text-sm sm:text-base text-gray-500">
//                                         View, manage, and track all transaction documents.
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* STATS */}

//                             <div className="mt-6 flex flex-wrap justify-center sm:justify-start gap-3">

//                                 <div className="min-w-[110px] rounded-2xl bg-gray-100 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                         General
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-gray-800">
//                                         {
//                                             general.length
//                                         }
//                                     </p>
//                                 </div>

//                                 <div className="min-w-[110px] rounded-2xl bg-blue-50 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
//                                         Buying
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-blue-700">
//                                         {
//                                             buying.length
//                                         }
//                                     </p>
//                                 </div>

//                                 <div className="min-w-[110px] rounded-2xl bg-green-50 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
//                                         Selling
//                                     </p>

//                                     <p className="mt-1 text-lg font-bold text-green-700">
//                                         {
//                                             selling.length
//                                         }
//                                     </p>
//                                 </div>

//                                 {/* IDENTITY STATUS */}

//                                 <div
//                                     className={`min-w-[150px] rounded-2xl px-4 py-3 text-center ${
//                                         identityFullyVerified
//                                             ? "bg-green-50"
//                                             : "bg-amber-50"
//                                     }`}
//                                 >
//                                     <p
//                                         className={`text-xs font-semibold uppercase tracking-wide ${
//                                             identityFullyVerified
//                                                 ? "text-green-600"
//                                                 : "text-amber-600"
//                                         }`}
//                                     >
//                                         Identity
//                                     </p>

//                                     <p
//                                         className={`mt-1 text-sm font-bold ${
//                                             identityFullyVerified
//                                                 ? "text-green-700"
//                                                 : "text-amber-700"
//                                         }`}
//                                     >
//                                         {identityFullyVerified
//                                             ? "Verified"
//                                             : identityVerification
//                                                   ?.status ||
//                                               "Pending"}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* RIGHT */}

//                         <div className="w-full xl:w-auto">
//                             <button
//                                 onClick={() =>
//                                     setOpenModal(
//                                         true
//                                     )
//                                 }
//                                 disabled={
//                                     !hasDocs
//                                 }
//                                 className={`w-full xl:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all shadow-sm ${
//                                     hasDocs
//                                         ? "bg-[#1f3a56] hover:bg-[#162c44] text-white"
//                                         : "bg-gray-300 text-gray-500 cursor-not-allowed"
//                                 }`}
//                             >
//                                 View Uploaded Docs
//                             </button>
//                         </div>
//                     </div>
//                 </div>

//                 {/* ==================================================
//                     CLIENT FINTRAC
//                 ================================================== */}

//                 {clientFintrac && (
//                     <div className="mt-6 w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6">
//                         <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-5">
//                             Client FINTRAC Declaration
//                         </h2>

//                         <div className="space-y-5">

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Politically Exposed Individual
//                                 </span>

//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                         clientFintrac.clientPoliticallyExposed ===
//                                         "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                     }`}
//                                 >
//                                     {clientFintrac.clientPoliticallyExposed ||
//                                         "-"}
//                                 </span>
//                             </div>

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Family Member in Government / Politics
//                                 </span>

//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                         clientFintrac.clientFamilyGovernment ===
//                                         "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                     }`}
//                                 >
//                                     {clientFintrac.clientFamilyGovernment ||
//                                         "-"}
//                                 </span>
//                             </div>

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
//                                 <span className="font-medium text-gray-700">
//                                     Acting on Behalf of Third Party
//                                 </span>

//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${
//                                         clientFintrac.clientThirdParty ===
//                                         "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                     }`}
//                                 >
//                                     {clientFintrac.clientThirdParty ||
//                                         "-"}
//                                 </span>
//                             </div>

//                         </div>
//                     </div>
//                 )}

//                 {/* ==================================================
//                     DOCUMENT TABLES
//                 ================================================== */}

//                 <div className="space-y-8">

//                     <Table
//                         title="PDF Templates"
//                         data={general}
//                     />

//                     <Table
//                         title="Buying Documents"
//                         data={buying}
//                     />

//                     <Table
//                         title="Selling Documents"
//                         data={selling}
//                     />

//                 </div>
//             </div>

//             {/* ======================================================
//                 UPLOADED DOCUMENTS + IDENTITY VERIFICATION MODAL
//             ====================================================== */}

//             {openModal && (
//                 <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">

//                     <div className="relative w-full max-w-7xl max-h-[94vh] overflow-y-auto bg-gray-50 rounded-3xl shadow-2xl border border-gray-200">

//                         {/* ==================================================
//                             MODAL HEADER
//                         ================================================== */}

//                         <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-5 sm:px-7 py-5">

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                                 <div>
//                                     <div className="flex items-center gap-3">
//                                         <div className="w-11 h-11 rounded-2xl bg-bronze/10 flex items-center justify-center">
//                                             <ShieldCheck className="w-6 h-6 text-bronze" />
//                                         </div>

//                                         <div>
//                                             <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
//                                                 Identity Verification
//                                             </h2>

//                                             <p className="text-sm text-gray-500 mt-1">
//                                                 Uploaded documents and AI verification details.
//                                             </p>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <div className="flex items-center gap-2">

//                                     {identityVerification && (
//                                         <span
//                                             className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-amber-100 text-amber-700"
//                                             }`}
//                                         >
//                                             {identityFullyVerified ? (
//                                                 <CheckCircle2 className="w-4 h-4" />
//                                             ) : (
//                                                 <Clock3 className="w-4 h-4" />
//                                             )}

//                                             {identityVerification.status ||
//                                                 "pending"}
//                                         </span>
//                                     )}

//                                     <button
//                                         onClick={() =>
//                                             setOpenModal(
//                                                 false
//                                             )
//                                         }
//                                         className="
//                                             w-11 h-11
//                                             rounded-2xl
//                                             bg-gray-100
//                                             hover:bg-gray-200
//                                             text-gray-600
//                                             transition
//                                         "
//                                     >
//                                         ✕
//                                     </button>

//                                 </div>
//                             </div>
//                         </div>

//                         {/* ==================================================
//                             MODAL BODY
//                         ================================================== */}

//                         <div className="p-4 sm:p-6 lg:p-7 space-y-7">

//                             {/* ==================================================
//                                 OVERALL VERIFICATION SUMMARY
//                             ================================================== */}

//                             <div
//                                 className={`rounded-3xl border p-5 sm:p-6 ${
//                                     identityFullyVerified
//                                         ? "bg-green-50 border-green-200"
//                                         : identityVerification?.status ===
//                                           "failed"
//                                         ? "bg-red-50 border-red-200"
//                                         : "bg-amber-50 border-amber-200"
//                                 }`}
//                             >
//                                 <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

//                                     <div className="flex items-start gap-4">

//                                         <div
//                                             className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-600"
//                                                     : identityVerification?.status ===
//                                                       "failed"
//                                                     ? "bg-red-100 text-red-600"
//                                                     : "bg-amber-100 text-amber-600"
//                                             }`}
//                                         >
//                                             {identityFullyVerified ? (
//                                                 <CheckCircle2 className="w-6 h-6" />
//                                             ) : identityVerification?.status ===
//                                               "failed" ? (
//                                                 <ShieldAlert className="w-6 h-6" />
//                                             ) : (
//                                                 <Clock3 className="w-6 h-6" />
//                                             )}
//                                         </div>

//                                         <div>
//                                             <h3 className="text-lg font-bold text-gray-800">
//                                                 Identity Verification Status
//                                             </h3>

//                                             <p className="text-sm text-gray-600 mt-1">
//                                                 {identityFullyVerified
//                                                     ? "Document verification and the required selfie verification have been completed."
//                                                     : identityVerification?.failureReason ||
//                                                       "Identity verification is not fully completed yet."}
//                                             </p>
//                                         </div>

//                                     </div>

//                                     <div className="flex flex-wrap gap-2">

//                                         <span
//                                             className={`px-4 py-2 rounded-xl text-sm font-bold ${
//                                                 identityFullyVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-white text-gray-700"
//                                             }`}
//                                         >
//                                             Status:{" "}
//                                             {identityVerification?.status ||
//                                                 "pending"}
//                                         </span>

//                                         {identityVerification?.verifiedAt && (
//                                             <span className="px-4 py-2 rounded-xl bg-white text-gray-600 text-xs font-semibold">
//                                                 Verified:{" "}
//                                                 {formatDate(
//                                                     identityVerification.verifiedAt
//                                                 )}
//                                             </span>
//                                         )}

//                                     </div>
//                                 </div>
//                             </div>

//                             {/* ==================================================
//                                 DOCUMENT IMAGES
//                             ================================================== */}

//                             <VerificationSection
//                                 title="Uploaded Identity Documents"
//                                 icon={
//                                     <FileText className="w-5 h-5" />
//                                 }
//                             >
//                                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//                                     <DocumentCard
//                                         title="Driving License"
//                                         image={
//                                             docs.licenseImage
//                                         }
//                                         emptyText="Driving license not uploaded yet."
//                                         onPreview={
//                                             setPreviewImage
//                                         }
//                                     />

//                                     <DocumentCard
//                                         title="Passport"
//                                         image={
//                                             docs.passportImage
//                                         }
//                                         emptyText="Passport not uploaded yet."
//                                         onPreview={
//                                             setPreviewImage
//                                         }
//                                     />

//                                 </div>
//                             </VerificationSection>

//                             {/* ==================================================
//                                 DOCUMENT VERIFICATION DETAILS
//                             ================================================== */}

//                             {docs.licenseImage && (
//                                 <DocumentVerificationPanel
//                                     title="Driving Licence"
//                                     type="license"
//                                     verification={
//                                         identityVerification
//                                             ?.documents
//                                             ?.license
//                                     }
//                                     data={
//                                         identityData?.license
//                                     }
//                                 />
//                             )}

//                             {docs.passportImage && (
//                                 <DocumentVerificationPanel
//                                     title="Passport"
//                                     type="passport"
//                                     verification={
//                                         identityVerification
//                                             ?.documents
//                                             ?.passport
//                                     }
//                                     data={
//                                         identityData?.passport
//                                     }
//                                 />
//                             )}

//                             {/* ==================================================
//                                 SELFIE VERIFICATION
//                             ================================================== */}

//                             <SelfieVerificationPanel
//                                 selfie={
//                                     identityVerification
//                                         ?.selfie
//                                 }
//                             />

//                             {/* ==================================================
//                                 NEXT STEP
//                             ================================================== */}

//                             <div className="rounded-2xl border border-gray-200 bg-white p-5">

//                                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

//                                     <div className="flex items-center gap-3">
//                                         <RefreshCw className="w-5 h-5 text-gray-400" />

//                                         <div>
//                                             <h4 className="font-bold text-gray-800">
//                                                 Verification Progress
//                                             </h4>

//                                             <p className="text-xs text-gray-500 mt-1">
//                                                 This information refreshes automatically.
//                                             </p>
//                                         </div>
//                                     </div>

//                                     <div className="flex flex-wrap gap-2">

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 licenseVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Licence{" "}
//                                             {licenseVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 passportVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Passport{" "}
//                                             {passportVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                         <span
//                                             className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
//                                                 selfieVerified
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-gray-100 text-gray-500"
//                                             }`}
//                                         >
//                                             Selfie{" "}
//                                             {selfieVerified
//                                                 ? "✓"
//                                                 : "Pending"}
//                                         </span>

//                                     </div>
//                                 </div>

//                             </div>

//                         </div>
//                     </div>

//                     {/* ==================================================
//                         IMAGE PREVIEW MODAL
//                     ================================================== */}

//                     <PreviewModal
//                         image={
//                             previewImage
//                         }
//                         onClose={() =>
//                             setPreviewImage(
//                                 null
//                             )
//                         }
//                     />
//                 </div>
//             )}
//         </div>
//     );
// }







































// import {
//     FileText,
//     ChevronDown,
//     CheckCircle2,
//     Clock3,
// } from "lucide-react";
// import {
//     useEffect,
//     useLayoutEffect,
//     useState,
//     useRef,
// } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import DocumentCard from "./DocumentCard";
// import PreviewModal from "./PreviewModal";
// import toast from "react-hot-toast";

// import Portal from "../../components/Portal";

// /* ===============================
//    TYPES
// =============================== */

// interface SignerStatus {
//     role: string;
//     signed: boolean;

//     email?: string;
//     name?: string;

//     recipientId?: string;
//     routingOrder?: string;
//     clientUserId?: string;
// }

// interface DocItem {
//     name: string;
//     key?: string;
//     status?: "Filled" | "Not Filled";

//     envelopeId?: string;

//     signingStatus?: {
//         completed: number;
//         total: number;
//         allSigned: boolean;
//         signers: SignerStatus[];
//     };
// }

// /* ===============================
//    DATA
// =============================== */
// const generalDocs: DocItem[] = [
//     { name: "FINTRAC - Individual Identification Information Record Form", key: "fintrac" },
//     { name: "FINTRAC - Politically Exposed Person Checklist Form", key: "pep" },
//     { name: "Consumer Relationships Guide (Print Friendly)", key: "crg" }
// ];
// const buyingDocsDefault: DocItem[] = [
//     { name: "Exclusive Buyer Representation Agreement (Designated Agency)", key: "EBRADA" },
//     { name: "Exclusive Buyer Representation Agreement Amendment", key: "EBRAA" },
//     { name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)", key: "EBRATDA" },
//     { name: "Residential Purchase Contract", key: "RPC" }
// ];
// const sellingDocsDefault: DocItem[] = [
//     { name: "Seller Customer Status Acknowledgment and Fee Agreement", key: "SCSAAFA" },
//     { name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing", key: "IDMMGOL" },
//     { name: "Exclusive Seller Representation Agreement Amendment", key: "ESRAA" }
// ];

// /* ===============================
//    STATUS BADGE
// =============================== */
// const StatusBadge = ({ status }: { status: string }) => {
//     const isFilled = status === "Filled";
//     return (
//         <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm
//       ${isFilled
//                 // ? "bg-green-50 text-green-700 border-green-200"
//                 ? "bg-green-50 text-yellow-700 border-yellow-200"
//                 : "bg-yellow-50 text-red-700 border-red-200"
//             }`}>
//             {/* <span className={`w-2 h-2 rounded-full ${isFilled ? "bg-green-500" : "bg-yellow-500"}`} /> */}
//             <span className={`w-2 h-2 rounded-full ${isFilled ? "bg-yellow-500" : "bg-red-500"}`} />
//             {status}
//         </div>
//     );
// };

// // const SignatureStatus = ({ doc }: { doc: DocItem }) => {
// const SignatureStatus = ({
//     doc,
//     partyId,
// }: {
//     doc: DocItem;
//     partyId: string;
// }) => {
//     const signingStatus = doc.signingStatus;

//     if (!signingStatus) return null;

//     const [open, setOpen] = useState(false);

//     const badgeRef = useRef<HTMLDivElement>(null);
//     const popupRef = useRef<HTMLDivElement>(null);
//     const closeTimeout = useRef<NodeJS.Timeout | null>(null);

//     const [popupPos, setPopupPos] = useState({
//         top: 0,
//         left: 0,
//     });
//     const showPopup = () => {
//         cancelClose();
//         setOpen(true);
//     };

//     useLayoutEffect(() => {
//         if (!open) return;
//         if (!badgeRef.current) return;
//         if (!popupRef.current) return;

//         const rect = badgeRef.current.getBoundingClientRect();

//         const popupRect = popupRef.current.getBoundingClientRect();
//         const popupHeight = popupRect.height;
//         const popupWidth = popupRect.width;
//         let left = rect.left;
//         if (left + popupWidth > window.innerWidth - 10) {
//             left = window.innerWidth - popupWidth - 10;
//         }
//         if (left < 10) {
//             left = 10;
//         }
//         const openUp =
//             window.innerHeight - rect.bottom <
//             popupHeight + 16;

//         let top = openUp
//             ? rect.top - popupHeight - 4
//             : rect.bottom + 4;

//         if (top < 10) {
//             top = 10;
//         }

//         if (top + popupHeight > window.innerHeight - 10) {
//             top = window.innerHeight - popupHeight - 10;
//         }

//         setPopupPos({
//             left,
//             top,
//         });
//     }, [open]);

//     const scheduleClose = () => {
//         closeTimeout.current = setTimeout(() => {
//             setOpen(false);
//         }, 250);
//     };

//     const cancelClose = () => {
//         if (closeTimeout.current) {
//             clearTimeout(closeTimeout.current);
//         }
//     };

//     const resendReminder = async (
//         signer: SignerStatus
//     ) => {
//         console.log("Signer:", signer);
//         console.log("Signing Status:", signingStatus);
//         console.log("Doc:", doc);
//         try {
//             if (!partyId) {
//                 toast.error("Party ID not found.");
//                 return;
//             }
//             console.log("party id ", partyId)
//             console.log("signer id ", signer)
//             if (!signer.recipientId) {
//                 toast.error("Recipient ID not found.");
//                 return;
//             }

//             const res = await fetch(
//                 "https://realtorparth.ca/api/docusign/remind-signer",
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json",
//                     },
//                     body: JSON.stringify({
//                         partyId,
//                         documentType: doc.key,
//                         recipientId: signer.recipientId,
//                     }),
//                 }
//             );

//             const data = await res.json();

//             if (!res.ok) {
//                 throw new Error(
//                     data.message || "Failed to send reminder."
//                 );
//             }

//             toast.success(
//                 data.message || "Reminder email sent successfully."
//             );
//         } catch (err: any) {
//             console.error(err);
//             toast.error(
//                 err.message || "Unable to send reminder."
//             );
//         }
//     };

//     return (
//         <div
//             ref={badgeRef}
//             onMouseEnter={() => {
//                 cancelClose();
//                 showPopup();
//             }}
//             onMouseLeave={scheduleClose}
//             className="inline-block"
//         >
//             <button
//                 className="
//                 flex items-center gap-2
//                 px-3 py-2
//                 rounded-xl
//                 bg-slate-50
//                 border border-slate-200
//                 hover:bg-white
//                 hover:border-bronze
//                 transition-all
//                 "
//             >
//                 <span className="text-sm font-semibold text-gray-700">
//                     {signingStatus.completed}/{signingStatus.total} Signed
//                 </span>

//                 <ChevronDown className="w-4 h-4 text-gray-500" />
//             </button>

//             {open && (
//                 <Portal>
//                     <div
//                         ref={popupRef}
//                         onMouseEnter={cancelClose}
//                         onMouseLeave={scheduleClose}
//                         style={{
//                             position: "fixed",
//                             top: popupPos.top,
//                             left: popupPos.left,
//                             zIndex: 99999,
//                         }}
//                         className="w-80 rounded-2xl border border-gray-200 bg-white shadow-2xl p-5"
//                     >
//                         <div className="flex items-center justify-between mb-5">
//                             <h4 className="font-semibold text-gray-800">
//                                 Signature Progress
//                             </h4>

//                             <span className="text-bronze font-bold">
//                                 {signingStatus.completed}/
//                                 {signingStatus.total}
//                             </span>
//                         </div>

//                         <div className="space-y-3">
//                             {signingStatus.signers.map(
//                                 (signer: SignerStatus) => (
//                                     <div
//                                         key={signer.role}
//                                         className="
//                                         rounded-xl
//                                         border
//                                         border-gray-200
//                                         p-3
//                                         "
//                                     >
//                                         <div className="flex justify-between items-start gap-3">
//                                             <div className="flex gap-3">
//                                                 {signer.signed ? (
//                                                     <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5" />
//                                                 ) : (
//                                                     <Clock3 className="w-5 h-5 text-yellow-500 mt-0.5" />
//                                                 )}

//                                                 <div>
//                                                     <div className="font-medium text-sm">
//                                                         {signer.role}
//                                                     </div>

//                                                     {signer.name && (
//                                                         <div className="text-xs text-gray-600">
//                                                             {signer.name}
//                                                         </div>
//                                                     )}

//                                                     {signer.email && (
//                                                         <div className="text-xs text-gray-500 break-all">
//                                                             {signer.email}
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             <span
//                                                 className={`text-xs font-semibold px-2 py-1 rounded-full ${signer.signed
//                                                     ? "bg-green-100 text-green-700"
//                                                     : "bg-yellow-100 text-yellow-700"
//                                                     }`}
//                                             >
//                                                 {signer.signed
//                                                     ? "Signed"
//                                                     : "Pending"}
//                                             </span>
//                                         </div>

//                                         {/* {!signer.signed && (
//                                             <button
//                                                 onClick={() =>
//                                                     resendReminder(
//                                                         signer
//                                                     )
//                                                 }
//                                                 className="
//                                                 mt-3
//                                                 w-full
//                                                 rounded-lg
//                                                 bg-blue-600
//                                                 hover:bg-blue-700
//                                                 text-white
//                                                 text-xs
//                                                 font-semibold
//                                                 py-2
//                                                 transition
//                                                 "
//                                             >
//                                                 Send Reminder
//                                             </button>
//                                         )} */}

//                                         {!signer.signed && (
//                                             signer.recipientId ? (
//                                                 <button
//                                                     onClick={() => resendReminder(signer)}
//                                                     className="
//                                                         mt-3
//                                                         w-full
//                                                         rounded-lg
//                                                         bg-blue-600
//                                                         hover:bg-blue-700
//                                                         text-white
//                                                         text-xs
//                                                         font-semibold
//                                                         py-2
//                                                         transition
//                                                     "
//                                                 >
//                                                     Send Reminder
//                                                 </button>
//                                             ) : (
//                                                 <div
//                                                     className="
//                                                         mt-3
//                                                         rounded-lg
//                                                         border
//                                                         border-amber-200
//                                                         bg-amber-50
//                                                         px-3
//                                                         py-2
//                                                         text-center
//                                                         text-xs
//                                                         font-medium
//                                                         text-amber-700
//                                                     "
//                                                 >
//                                                     📧 You haven't sent this document for signature yet.
//                                                 </div>
//                                             )
//                                         )}

//                                     </div>
//                                 )
//                             )}
//                         </div>

//                         <div className="mt-5">
//                             <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
//                                 <div
//                                     className="h-full rounded-full bg-green-500"
//                                     style={{
//                                         width: `${(signingStatus.completed /
//                                             Math.max(
//                                                 signingStatus.total,
//                                                 1
//                                             )) *
//                                             100
//                                             }%`,
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                 </Portal>
//             )}
//         </div>
//     );
// };


// export default function Partiespdfdata() {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const [general, setGeneral] = useState<DocItem[]>(generalDocs);
//     const [buying, setBuying] = useState<DocItem[]>(buyingDocsDefault);
//     const [selling, setSelling] = useState<DocItem[]>(sellingDocsDefault);
//     const [clientFintrac, setClientFintrac] = useState<any>(null);
//     const [previewImage, setPreviewImage] = useState<string | null>(null);

//     const [sendingDoc, setSendingDoc] = useState<string | null>(null);


//     // ✅ Uploaded Docs

//     const [docs, setDocs] = useState<{
//         licenseImage?: string;
//         passportImage?: string;
//     }>({});
//     const [openModal, setOpenModal] = useState(false);


//     useEffect(() => {
//         if (!id) return;

//         let timeoutId: ReturnType<typeof setTimeout>;
//         let cancelled = false;

//         const fetchData = async () => {
//             try {
//                 /* ===============================
//                    FETCH ALL DATA
//                 =============================== */
//                 const [
//                     fintracRes,
//                     pepRes,
//                     crgRes,
//                     docsRes,
//                     clientFintracRes,
//                     partyRes,
//                 ] = await Promise.all([
//                     fetch(`https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`),
//                     fetch(`https://realtorparth.ca/api/fintracpeppdf/pep/user/${id}`),
//                     fetch(`https://realtorparth.ca/api/crgpdf/crg/user/${id}`),
//                     fetch(`https://realtorparth.ca/api/statuspdf/document-status/${id}`),
//                     fetch(`https://realtorparth.ca/api/fintracpdf/client/${id}`),
//                     fetch(`https://realtorparth.ca/api/transactions/parties/party/${id}`),
//                 ]);

//                 const [
//                     fintracData,
//                     pepData,
//                     crgData,
//                     docsData,
//                     clientFintracJson,
//                     partyData,
//                 ] = await Promise.all([
//                     fintracRes.json(),
//                     pepRes.json(),
//                     crgRes.json(),
//                     docsRes.json(),
//                     clientFintracRes.json(),
//                     partyRes.json(),
//                 ]);

//                 if (cancelled) return;

//                 console.log("Document Status:", docsData);

//                 /* ===============================
//                    CLIENT FINTRAC
//                 =============================== */
//                 if (clientFintracJson?.success) {
//                     setClientFintrac(clientFintracJson.data);
//                 }

//                 /* ===============================
//                    GENERAL
//                 =============================== */
//                 setGeneral(prev =>
//                     prev.map(doc => {
//                         if (doc.key === "fintrac") {
//                             return {
//                                 ...doc,
//                                 status: fintracData?.data
//                                     ? "Filled"
//                                     : "Not Filled",
//                             };
//                         }

//                         if (doc.key === "pep") {
//                             return {
//                                 ...doc,
//                                 status: pepData?.data
//                                     ? "Filled"
//                                     : "Not Filled",
//                             };
//                         }

//                         if (doc.key === "crg") {
//                             return {
//                                 ...doc,
//                                 status: docsData?.data?.crg?.filled
//                                     ? "Filled"
//                                     : "Not Filled",
//                                 signingStatus:
//                                     docsData?.data?.crg?.signing || null,
//                                 envelopeId:
//                                     docsData?.data?.crg?.envelopeId || null,
//                             };
//                         }

//                         return doc;
//                     })
//                 );

//                 /* ===============================
//                    BUYING
//                 =============================== */
//                 if (docsData?.data) {
//                     setBuying(prev =>
//                         prev.map(doc => ({
//                             ...doc,
//                             status: docsData.data[doc.key!]?.filled
//                                 ? "Filled"
//                                 : "Not Filled",
//                             signingStatus:
//                                 docsData.data[doc.key!]?.signing || null,
//                             envelopeId:
//                                 docsData.data[doc.key!]?.envelopeId || null,
//                         }))
//                     );

//                     /* ===============================
//                        SELLING
//                     =============================== */
//                     setSelling(prev =>
//                         prev.map(doc => ({
//                             ...doc,
//                             status: docsData.data[doc.key!]?.filled
//                                 ? "Filled"
//                                 : "Not Filled",
//                             signingStatus:
//                                 docsData.data[doc.key!]?.signing || null,
//                             envelopeId:
//                                 docsData.data[doc.key!]?.envelopeId || null,
//                         }))
//                     );
//                 }

//                 /* ===============================
//                    UPLOADED DOCUMENTS
//                 =============================== */
//                 if (partyData?.party) {
//                     setDocs({
//                         licenseImage: partyData.party.licenseImage,
//                         passportImage: partyData.party.passportImage,
//                     });
//                 }

//             } catch (err) {
//                 console.error("Failed to fetch party data:", err);
//             } finally {
//                 if (!cancelled) {
//                     timeoutId = setTimeout(fetchData, 3000);
//                 }
//             }
//         };

//         // Initial fetch
//         fetchData();

//         // Cleanup
//         return () => {
//             cancelled = true;
//             clearTimeout(timeoutId);
//         };

//     }, [id]);


//     const canSendForSign = (doc: DocItem) => !["fintrac", "pep"].includes(doc.key ?? "");

//     const handleOpen = async (doc: any, mode = "party") => {
//         if (!id) return;
//         try {
//             /* ===============================
//                FINTRAC
//             =============================== */
//             if (doc.key === "fintrac") {
//                 navigate(`/party/fintrac/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                PEP
//             =============================== */
//             if (doc.key === "pep") {
//                 navigate(`/party/politically-exposed/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                 CRG
//             =============================== */
//             if (doc.key === "crg") {
//                 navigate(`/party/crg/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                EBRADA
//             =============================== */
//             if (doc.key === "EBRADA") {
//                 navigate(`/party/forms/EBRADA/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                EBRAA
//             =============================== */
//             if (doc.key === "EBRAA") {
//                 navigate(`/party/forms/EBRAA/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                EBRATDA
//             =============================== */
//             if (doc.key === "EBRATDA") {
//                 navigate(`/party/forms/EBRATDA/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                 RPC
//             =============================== */
//             if (doc.key === "RPC") {
//                 navigate(`/party/forms/RPC/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                SCSAAFA
//             =============================== */
//             if (doc.key === "SCSAAFA") {
//                 navigate(`/party/forms/SCSAAFA/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                IDMMGOL
//             =============================== */
//             if (doc.key === "IDMMGOL") {
//                 navigate(`/party/forms/IDMMGOL/${id}?mode=${mode}`);
//             }
//             /* ===============================
//                ESRAA
//             =============================== */
//             if (doc.key === "ESRAA") {
//                 navigate(`/party/forms/ESRAA/${id}?mode=${mode}`);
//             }
//         } catch (err) {
//             console.error(err);
//         }
//     };
//     const handleSendForSign = async (doc: DocItem) => {
//         try {
//             setSendingDoc(doc.name);
//             if (!id) return;
//             let endpoint = "";
//             switch (doc.key) {
//                 case "crg":
//                     endpoint = "/api/crgpdf/send-crg-for-signature";
//                     break;
//                 case "EBRAA":
//                     endpoint = "/api/ebraapdf/send-buyer-amendment-for-signature";
//                     break;
//                 case "EBRADA":
//                     endpoint = "/api/ebradapdf/send-buyer-representation-for-signature";
//                     break;
//                 case "EBRATDA":
//                     endpoint = "/api/ebratdapdf/send-buyer-termination-for-signature";
//                     break;
//                 case "RPC":
//                     endpoint = "/api/rpcpdf/send-rpc-for-signature";
//                     break;
//                 case "SCSAAFA":
//                     endpoint = "/api/scsaafa/send-scsaafa-for-signature";
//                     break;
//                 case "ESRAA":
//                     endpoint = "/api/esraa/send-esraa-for-signature";
//                     break;
//                 case "IDMMGOL":
//                     endpoint = "/api/idmmgol/send-idmmgol-for-signature";
//                     break;
//                 default:
//                     alert("This document cannot be sent for signature.");
//                     return;
//             }
//             const res = await fetch(
//                 `https://realtorparth.ca${endpoint}`,
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json",
//                     },
//                     body: JSON.stringify({
//                         partyId: id,
//                     }),
//                 }
//             );
//             const data = await res.json();
//             if (!res.ok) {
//                 throw new Error(data.message || "Failed");
//             }
//             toast.success(data.message || "Email sent successfully.");
//         } catch (err: any) {
//             console.error(err);
//             toast.error(err.message || "Something went wrong.");
//         } finally {
//             setSendingDoc(null);
//         }
//     };

//     /* ===============================
//        TABLE
//     =============================== */
//     const Table = ({
//         title,
//         data,
//     }: {
//         title: string;
//         data: DocItem[];
//     }) => (
//         <div className="space-y-4 w-full">
//             {/* HEADER */}
//             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                 <div className="min-w-0">
//                     <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                         {title}
//                     </h2>
//                     <p className="mt-1 text-sm text-gray-500">
//                         Document status and actions
//                     </p>
//                 </div>

//                 <div className="w-full sm:w-auto bg-bronze/10 text-bronze px-4 py-2 rounded-xl text-sm font-semibold text-center whitespace-nowrap">
//                     {data.length} Documents
//                 </div>
//             </div>

//             {/* MOBILE CARDS */}
//             <div className="md:hidden space-y-4">
//                 {data.map((doc, index) => (
//                     <div
//                         key={index}
//                         className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm"
//                     >
//                         <div className="flex flex-col gap-3">
//                             <div className="min-w-0">
//                                 <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
//                                     Document Name
//                                 </p>

//                                 <h3 className="font-semibold text-gray-800 break-words">
//                                     {doc.name}
//                                 </h3>
//                             </div>

//                             <div className="flex items-center justify-between">
//                                 <StatusBadge
//                                     status={doc.status || "Not Filled"}
//                                 />
//                                 <SignatureStatus
//                                     doc={doc}
//                                     partyId={id!}
//                                 />
//                             </div>
//                         </div>

//                         <div className="mt-5 flex flex-col xs:flex-row gap-3">
//                             <button
//                                 onClick={() => handleOpen(doc, "admin")}
//                                 className="w-full bg-bronze hover:bg-bronze-dark text-white font-semibold px-4 py-3 rounded-xl transition-all"
//                             >
//                                 Open
//                             </button>

//                             {canSendForSign(doc) && (
//                                 <button
//                                     disabled={doc.status !== "Filled" || sendingDoc === doc.name}
//                                     onClick={() => handleSendForSign(doc)}
//                                     className={`w-full px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${doc.status === "Filled"
//                                         ? "bg-blue-600 hover:bg-blue-700"
//                                         : "bg-gray-300 cursor-not-allowed"
//                                         }`}
//                                 >
//                                     {sendingDoc === doc.name ? (
//                                         <>
//                                             <svg
//                                                 className="w-4 h-4 animate-spin"
//                                                 viewBox="0 0 24 24"
//                                                 fill="none"
//                                             >
//                                                 <circle
//                                                     cx="12"
//                                                     cy="12"
//                                                     r="10"
//                                                     stroke="currentColor"
//                                                     strokeWidth="4"
//                                                     className="opacity-25"
//                                                 />
//                                                 <path
//                                                     fill="currentColor"
//                                                     className="opacity-75"
//                                                     d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                                                 />
//                                             </svg>
//                                             Sending...
//                                         </>
//                                     ) : (
//                                         "Send for Sign"
//                                     )}
//                                 </button>
//                             )}
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             {/* TABLE */}
//             <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200 shadow-sm">
//                 {/* <div className="hidden md:block overflow-visible rounded-3xl border border-gray-200 shadow-sm"> */}
//                 <div className="min-w-[850px] bg-white">
//                     {/* <div className="bg-white"> */}
//                     {/* HEADER */}
//                     <div className="grid grid-cols-12 bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">
//                         <div className="col-span-5 px-6 py-5">
//                             Document Name
//                         </div>
//                         <div className="col-span-3 px-6 py-5 text-center">
//                             Status
//                         </div>
//                         <div className="col-span-4 px-6 py-5 text-center">
//                             Action
//                         </div>
//                     </div>
//                     {/* ROWS */}
//                     {data.map((doc, index) => (
//                         <div
//                             key={index}
//                             className="grid grid-cols-12 border-b border-gray-100 hover:bg-gray-50 transition-all group"
//                         >
//                             <div className="col-span-5 px-6 py-5 flex items-center">
//                                 <p className="font-medium text-gray-700 break-words group-hover:text-bronze transition-colors">
//                                     {doc.name}
//                                 </p>
//                             </div>
//                             <div className="col-span-3 px-6 py-5 flex items-center justify-center gap-3">
//                                 <StatusBadge
//                                     status={doc.status || "Not Filled"}
//                                 />
//                                 <SignatureStatus
//                                     doc={doc}
//                                     partyId={id!}
//                                 />
//                             </div>

//                             <div className="col-span-4 px-6 py-5 flex justify-center">
//                                 <div className="flex flex-wrap justify-center gap-2">
//                                     <button
//                                         onClick={() => handleOpen(doc, "admin")}
//                                         className="bg-bronze hover:bg-bronze-dark text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all"
//                                     >
//                                         Open
//                                     </button>
//                                     {canSendForSign(doc) && (
//                                         <button
//                                             disabled={doc.status !== "Filled" || sendingDoc === doc.name}
//                                             onClick={() => handleSendForSign(doc)}
//                                             className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 ${doc.status === "Filled"
//                                                 ? "bg-blue-600 hover:bg-blue-700"
//                                                 : "bg-gray-300 cursor-not-allowed"
//                                                 }`}
//                                         >
//                                             {sendingDoc === doc.name ? (
//                                                 <>
//                                                     <svg
//                                                         className="w-4 h-4 animate-spin"
//                                                         viewBox="0 0 24 24"
//                                                         fill="none"
//                                                     >
//                                                         <circle
//                                                             className="opacity-25"
//                                                             cx="12"
//                                                             cy="12"
//                                                             r="10"
//                                                             stroke="currentColor"
//                                                             strokeWidth="4"
//                                                         />
//                                                         <path
//                                                             className="opacity-75"
//                                                             fill="currentColor"
//                                                             d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                                                         />
//                                                     </svg>
//                                                     Sending...
//                                                 </>
//                                             ) : (
//                                                 "Send for Sign"
//                                             )}
//                                         </button>
//                                     )}
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );

//     const hasDocs =
//         docs.licenseImage ||
//         docs.passportImage;
//     return (
//         <div className="min-h-screen flex justify-center p-8 bg-white">
//             <div className="w-full max-w-7xl mx-auto space-y-8 sm:space-y-10">
//                 {/* ================= HEADER ================= */}
//                 <div className="w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6 lg:p-7">
//                     <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
//                         {/* LEFT */}
//                         <div className="flex-1 min-w-0">
//                             <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
//                                 <div className="w-14 h-14 rounded-2xl bg-bronze/10 flex items-center justify-center flex-shrink-0">
//                                     <FileText className="w-7 h-7 text-bronze" />
//                                 </div>
//                                 <div className="min-w-0 text-center sm:text-left">
//                                     <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
//                                         Party Documents
//                                     </h1>
//                                     <p className="mt-1 text-sm sm:text-base text-gray-500">
//                                         View, manage, and track all transaction documents.
//                                     </p>
//                                 </div>
//                             </div>
//                             {/* STATS */}
//                             <div className="mt-6 flex flex-wrap justify-center sm:justify-start gap-3">
//                                 <div className="min-w-[110px] rounded-2xl bg-gray-100 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                         General
//                                     </p>
//                                     <p className="mt-1 text-lg font-bold text-gray-800">
//                                         {general.length}
//                                     </p>
//                                 </div>
//                                 <div className="min-w-[110px] rounded-2xl bg-blue-50 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
//                                         Buying
//                                     </p>
//                                     <p className="mt-1 text-lg font-bold text-blue-700">
//                                         {buying.length}
//                                     </p>
//                                 </div>
//                                 <div className="min-w-[110px] rounded-2xl bg-green-50 px-4 py-3 text-center">
//                                     <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
//                                         Selling
//                                     </p>
//                                     <p className="mt-1 text-lg font-bold text-green-700">
//                                         {selling.length}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                         {/* RIGHT */}
//                         <div className="w-full xl:w-auto">
//                             <button
//                                 onClick={() => setOpenModal(true)}
//                                 disabled={!hasDocs}
//                                 className={`w-full xl:w-auto px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all shadow-sm ${hasDocs
//                                     ? "bg-[#1f3a56] hover:bg-[#162c44] text-white"
//                                     : "bg-gray-300 text-gray-500 cursor-not-allowed"
//                                     }`}
//                             >
//                                 View Uploaded Docs
//                             </button>
//                         </div>
//                     </div>
//                 </div>

//                 {clientFintrac && (
//                     <div className="mt-6 w-full bg-white border border-gray-200 rounded-3xl shadow-sm p-4 sm:p-6">
//                         <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-5">
//                             Client FINTRAC Declaration
//                         </h2>
//                         <div className="space-y-5">
//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Politically Exposed Individual
//                                 </span>
//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${clientFintrac.clientPoliticallyExposed === "yes"
//                                         ? "bg-red-100 text-red-700"
//                                         : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientPoliticallyExposed || "-"}
//                                 </span>
//                             </div>
//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Family Member in Government / Politics
//                                 </span>
//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${clientFintrac.clientFamilyGovernment === "yes"
//                                         ? "bg-red-100 text-red-700"
//                                         : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientFamilyGovernment || "-"}
//                                 </span>
//                             </div>
//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
//                                 <span className="font-medium text-gray-700">
//                                     Acting on Behalf of Third Party
//                                 </span>
//                                 <span
//                                     className={`w-fit font-semibold px-3 py-1 rounded-full text-sm ${clientFintrac.clientThirdParty === "yes"
//                                         ? "bg-red-100 text-red-700"
//                                         : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientThirdParty || "-"}
//                                 </span>
//                             </div>
//                         </div>
//                     </div>
//                 )}

//                 {/* ================= DOCUMENT TABLES ================= */}
//                 <div className="space-y-8">
//                     <Table
//                         title="PDF Templates"
//                         data={general}
//                     />
//                     {/* BUYER */}
//                     <Table
//                         title="Buying Documents"
//                         data={buying}
//                     />
//                     <Table
//                         title="Selling Documents"
//                         data={selling}
//                     />
//                 </div>
//             </div>

//             {/* MODAL */}
//             {openModal && (
//                 <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
//                     <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-gray-200">
//                         {/* Header */}
//                         <div className="sticky top-0 bg-white border-b border-gray-100 px-5 sm:px-7 py-5 flex justify-between items-center">
//                             <div>
//                                 <h2 className="text-2xl font-bold text-gray-800">
//                                     Uploaded Documents
//                                 </h2>

//                                 <p className="text-sm text-gray-500 mt-1">
//                                     Preview uploaded identification documents.
//                                 </p>
//                             </div>
//                             <button
//                                 onClick={() => setOpenModal(false)}
//                                 className="w-11 h-11 rounded-2xl bg-gray-100 hover:bg-gray-200"
//                             >
//                                 ✕
//                             </button>
//                         </div>
//                         {/* Body */}
//                         <div className="p-5 sm:p-7">
//                             <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
//                                 <DocumentCard
//                                     title="Driving License"
//                                     image={docs.licenseImage}
//                                     emptyText="Driving license not uploaded yet."
//                                     onPreview={setPreviewImage}
//                                 />
//                                 <DocumentCard
//                                     title="Passport"
//                                     image={docs.passportImage}
//                                     emptyText="Passport not uploaded yet."
//                                     onPreview={setPreviewImage}
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                     <PreviewModal
//                         image={previewImage}
//                         onClose={() => setPreviewImage(null)}
//                     />
//                 </div>
//             )}

//         </div>
//     );
// }






































































// import { FileText } from "lucide-react";
// import { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";

// /* ===============================
//    TYPES
// =============================== */
// interface DocItem {
//     name: string;
//     key?: string;
//     status?: "Filled" | "Not Filled";
// }

// /* ===============================
//    DATA
// =============================== */
// const generalDocs: DocItem[] = [
//     { name: "FINTRAC - Individual Identification Information Record Form", key: "fintrac" },
//     { name: "FINTRAC - Politically Exposed Person Checklist Form", key: "pep" },
//     { name: "Consumer Relationships Guide (Print Friendly)", key: "crg" }
// ];

// const buyingDocsDefault: DocItem[] = [
//     { name: "Exclusive Buyer Representation Agreement (Designated Agency)", key: "EBRADA" },
//     { name: "Exclusive Buyer Representation Agreement Amendment", key: "EBRAA" },
//     { name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)", key: "EBRATDA" },
//     { name: "Residential Purchase Contract", key: "RPC" }
// ];

// const sellingDocsDefault: DocItem[] = [
//     { name: "Seller Customer Status Acknowledgment and Fee Agreement", key: "SCSAAFA" },
//     { name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing", key: "IDMMGOL" },
//     { name: "Exclusive Seller Representation Agreement Amendment", key: "ESRAA" }
// ];

// /* ===============================
//    STATUS BADGE
// =============================== */
// const StatusBadge = ({ status }: { status: string }) => {
//     const isFilled = status === "Filled";

//     return (
//         <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm
//       ${isFilled
//                 ? "bg-green-50 text-green-700 border-green-200"
//                 : "bg-yellow-50 text-yellow-700 border-yellow-200"
//             }`}>
//             <span className={`w-2 h-2 rounded-full ${isFilled ? "bg-green-500" : "bg-yellow-500"}`} />
//             {status}
//         </div>
//     );
// };

// export default function Partiespdfdata() {

//     const { id } = useParams();
//     const navigate = useNavigate();

//     const [general, setGeneral] = useState<DocItem[]>(generalDocs);
//     const [buying, setBuying] = useState<DocItem[]>(buyingDocsDefault);
//     const [selling, setSelling] = useState<DocItem[]>(sellingDocsDefault);

//     const [fintracData, setFintracData] = useState<any>(null);
//     const [openFintracModal, setOpenFintracModal] = useState(false);

//     const [pepData, setPepData] = useState<any>(null);
//     const [openPepModal, setOpenPepModal] = useState(false);

//     const [crgData, setCrgData] = useState<any>(null);
//     const [openCrgModal, setOpenCrgModal] = useState(false);

//     const [buyerAgreementData, setBuyerAgreementData] = useState<any>(null);
//     const [openBuyerModal, setOpenBuyerModal] = useState(false);

//     const [ebraaData, setEbraaData] = useState<any>(null);
//     const [openEbraaModal, setOpenEbraaModal] = useState(false);

//     const [ebratdaData, setEbratdaData] = useState<any>(null);
//     const [openEbratdaModal, setOpenEbratdaModal] = useState(false);

//     const [rpcData, setRpcData] = useState<any>(null);
//     const [openRpcModal, setOpenRpcModal] = useState(false);

//     const [scsaafaData, setScsaafaData] = useState<any>(null);
//     const [openScsaafaModal, setOpenScsaafaModal] = useState(false);

//     const [idmmgolData, setIdmmgolData] = useState<any>(null);
//     const [openIdmmgolModal, setOpenIdmmgolModal] = useState(false);

//     const [esraaData, setEsraaData] = useState<any>(null);
//     const [openEsraaModal, setOpenEsraaModal] = useState(false);

//     const [activeFlow, setActiveFlow] = useState<"buyer" | "seller" | null>(null);

//     const [clientFintrac, setClientFintrac] = useState<any>(null);

//     const [previewImage, setPreviewImage] = useState<string | null>(null);
//     // ✅ Uploaded Docs
//     const [docs, setDocs] = useState<{
//         licenseImage?: string;
//         passportImage?: string;
//     }>({});

//     const [openModal, setOpenModal] = useState(false);

//     /* ===============================
//        FETCH DATA
//     =============================== */
//     useEffect(() => {

//         if (!id) return;

//         const fetchData = async () => {
//             try {

//                 // GENERAL
//                 const [fintracRes, pepRes, crgRes] = await Promise.all([
//                     fetch(`https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`),
//                     fetch(`https://realtorparth.ca/api/fintracpeppdf/pep/user/${id}`),
//                     fetch(`https://realtorparth.ca/api/crgpdf/crg/user/${id}`)
//                 ]);


//                 const clientFintracRes = await fetch(
//                     `https://realtorparth.ca/api/fintracpdf/client/${id}`
//                 );

//                 const clientFintracJson = await clientFintracRes.json();

//                 if (clientFintracJson.success) {
//                     setClientFintrac(clientFintracJson.data);
//                 }

//                 const fintracData = await fintracRes.json();
//                 const pepData = await pepRes.json();
//                 const crgData = await crgRes.json();

//                 setGeneral(prev =>
//                     prev.map(doc => {
//                         if (doc.key === "fintrac") return { ...doc, status: fintracData?.data ? "Filled" : "Not Filled" };
//                         if (doc.key === "pep") return { ...doc, status: pepData?.data ? "Filled" : "Not Filled" };
//                         if (doc.key === "crg") return { ...doc, status: crgData?.data ? "Filled" : "Not Filled" };
//                         return doc;
//                     })
//                 );

//                 // BUYING / SELLING
//                 const docsRes = await fetch(`https://realtorparth.ca/api/statuspdf/document-status/${id}`);
//                 const docsData = await docsRes.json();

//                 if (docsData?.data) {
//                     setBuying(prev =>
//                         prev.map(doc => ({
//                             ...doc,
//                             status: docsData.data[doc.key!] ? "Filled" : "Not Filled"
//                         }))
//                     );

//                     setSelling(prev =>
//                         prev.map(doc => ({
//                             ...doc,
//                             status: docsData.data[doc.key!] ? "Filled" : "Not Filled"
//                         }))
//                     );
//                 }
//                 // REMOVABLE PART
//                 if (docsData?.data) {
//                     const d = docsData.data;

//                     const buyerDocs = [d.EBRAA, d.EBRATDA, d.RPC, d.EBRADA];
//                     const sellerDocs = [d.SCSAAFA, d.IDMMGOL, d.ESRAA];

//                     const buyerCompletion =
//                         buyerDocs.filter(Boolean).length / buyerDocs.length;

//                     const sellerCompletion =
//                         sellerDocs.filter(Boolean).length / sellerDocs.length;

//                     if (buyerCompletion > 0 || sellerCompletion > 0) {
//                         setActiveFlow(
//                             buyerCompletion >= sellerCompletion ? "buyer" : "seller"
//                         );
//                     }
//                 }

//                 // UPLOADED DOCS
//                 const partyRes = await fetch(
//                     `https://realtorparth.ca/api/transactions/parties/party/${id}`
//                 );

//                 const partyData = await partyRes.json();

//                 if (partyData?.party) {
//                     setDocs({
//                         licenseImage: partyData.party.licenseImage,
//                         passportImage: partyData.party.passportImage
//                     });
//                 }

//             } catch (err) {
//                 console.error(err);
//             }
//         };

//         fetchData();

//     }, [id]);


//     // const handleOpen = async (doc: any) => {
//     const handleOpen = async (doc: any, mode = "party") => {

//         if (!id) return;

//         try {

//             /* ===============================
//                FINTRAC
//             =============================== */
//             if (doc.key === "fintrac") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setFintracData(data.data);
//                     // setOpenFintracModal(true);
//                     navigate(`/party/fintrac/${id}?mode=${mode}`);
//                 }
//             }

//             /* ===============================
//                PEP
//             =============================== */
//             if (doc.key === "pep") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/fintracpeppdf/pep/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setPepData(data.data);
//                     // setOpenPepModal(true);
//                     navigate(`/party/politically-exposed/${id}?mode=${mode}`);
//                 } else {
//                     alert("No PEP data found");
//                 }
//             }

//             /* ===============================
//                CRG
//             =============================== */
//             if (doc.key === "crg") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/crgpdf/crg/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setCrgData(data.data);
//                     // setOpenCrgModal(true);
//                     navigate(`/party/crg/${id}?mode=${mode}`);
//                 } else {
//                     alert("No CRG data found");
//                 }
//             }

//             /* ===============================
//                EBRADA
//             =============================== */
//             if (doc.key === "EBRADA") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/ebradapdf/buyeragreement/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setBuyerAgreementData(data.data);
//                     // setOpenBuyerModal(true);
//                     navigate(`/party/forms/EBRADA/${id}?mode=${mode}`);
//                 } else {
//                     alert("No Buyer Agreement found");
//                 }
//             }

//             /* ===============================
//                EBRAA
//             =============================== */
//             if (doc.key === "EBRAA") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/ebraapdf/buyer-amendment/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setEbraaData(data.data);
//                     // setOpenEbraaModal(true);
//                     navigate(`/party/forms/EBRAA/${id}?mode=${mode}`);
//                 } else {
//                     alert("No Amendment found");
//                 }
//             }

//             /* ===============================
//                EBRATDA
//             =============================== */
//             if (doc.key === "EBRATDA") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/ebratdapdf/buyer-termination/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setEbratdaData(data.data);
//                     // setOpenEbratdaModal(true);
//                     navigate(`/party/forms/EBRATDA/${id}?mode=${mode}`);
//                 } else {
//                     alert("No Termination Agreement found");
//                 }
//             }

//             /* ===============================
//             RPC
//             =============================== */
//             if (doc.key === "RPC") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/rpcpdf/rpc/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setRpcData(data.data);
//                     // setOpenRpcModal(true);
//                     navigate(`/party/forms/RPC/${id}?mode=${mode}`);
//                 } else {
//                     alert("No RPC found");
//                 }
//             }

//             /* ===============================
//             SCSAAFA
//             =============================== */
//             if (doc.key === "SCSAAFA") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/scsaafa/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setScsaafaData(data.data);
//                     // setOpenScsaafaModal(true);
//                     navigate(`/party/forms/SCSAAFA/${id}?mode=${mode}`);
//                 } else {
//                     alert("No Seller Agreement found");
//                 }
//             }

//             /* ===============================
//             IDMMGOL
//             =============================== */
//             if (doc.key === "IDMMGOL") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/idmmgol/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setIdmmgolData(data.data);
//                     // setOpenIdmmgolModal(true);
//                     navigate(`/party/forms/IDMMGOL/${id}?mode=${mode}`);
//                 } else {
//                     alert("No IDMMGOL found");
//                 }
//             }

//             /* ===============================
//             ESRAA
//             =============================== */
//             if (doc.key === "ESRAA") {
//                 const res = await fetch(
//                     `https://realtorparth.ca/api/esraa/user/${id}`
//                 );
//                 const data = await res.json();

//                 if (data?.data) {
//                     setEsraaData(data.data);
//                     // setOpenEsraaModal(true);
//                     navigate(`/party/forms/ESRAA/${id}?mode=${mode}`);
//                 } else {
//                     alert("No ESRAA found");
//                 }
//             }

//         } catch (err) {
//             console.error(err);
//         }
//     };

//     const handleSendReminder = async (doc: DocItem) => {
//         try {
//             const res = await fetch(
//                 `https://realtorparth.ca/api/reminder/send`,
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json"
//                     },
//                     body: JSON.stringify({
//                         partyId: id, // from useParams
//                         documentKey: doc.key,
//                         documentName: doc.name
//                     })
//                 }
//             );

//             const data = await res.json();

//             if (data.success) {
//                 alert("Reminder email sent ✅");
//             } else {
//                 alert("Failed to send email");
//             }

//         } catch (err) {
//             console.error("Email error:", err);
//             alert("Server error");
//         }
//     };

//     /* ===============================
//        TABLE
//     =============================== */
//     const Table = ({
//         title,
//         data,
//     }: {
//         title: string;
//         data: DocItem[];
//     }) => (
//         <div className="space-y-4">
//             {/* HEADER */}
//             <div className="flex items-center justify-between gap-3">
//                 <div>
//                     <h2 className="text-xl font-bold text-gray-800">
//                         {title}
//                     </h2>

//                     <p className="text-sm text-gray-500 mt-1">
//                         Document status and actions
//                     </p>
//                 </div>

//                 <div className="bg-bronze/10 text-bronze px-4 py-2 rounded-xl text-sm font-semibold">
//                     {data.length} Documents
//                 </div>
//             </div>

//             {/* MOBILE CARDS */}
//             <div className="lg:hidden space-y-4">
//                 {data.map((doc, index) => (
//                     <div
//                         key={index}
//                         className="
//                         bg-white
//                         border border-gray-200
//                         rounded-2xl
//                         p-5
//                         shadow-sm
//                     "
//                     >
//                         <div className="flex items-start justify-between gap-3">
//                             <div className="min-w-0">
//                                 <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
//                                     Document Name
//                                 </p>

//                                 <h3 className="font-semibold text-gray-800 leading-relaxed">
//                                     {doc.name}
//                                 </h3>
//                             </div>

//                             <div className="flex-shrink-0">
//                                 <StatusBadge
//                                     status={
//                                         doc.status ||
//                                         "Not Filled"
//                                     }
//                                 />
//                             </div>
//                         </div>

//                         <div className="mt-5">
//                             {(doc.status ||
//                                 "Not Filled") ===
//                                 "Filled" && (
//                                     <button
//                                         onClick={() =>
//                                             handleOpen(
//                                                 doc,
//                                                 "admin"
//                                             )
//                                         }
//                                         className="
//                                     w-full
//                                     bg-bronze
//                                     hover:bg-bronze-dark
//                                     text-white
//                                     font-semibold
//                                     px-4 py-3
//                                     rounded-xl
//                                     transition-all
//                                 "
//                                     >
//                                         Open Document
//                                     </button>
//                                 )}

//                             {(doc.status ||
//                                 "Not Filled") ===
//                                 "Not Filled" && (
//                                     <button
//                                         onClick={() =>
//                                             handleSendReminder(
//                                                 doc
//                                             )
//                                         }
//                                         className="
//                                     w-full
//                                     bg-red-500
//                                     hover:bg-red-600
//                                     text-white
//                                     font-semibold
//                                     px-4 py-3
//                                     rounded-xl
//                                     transition-all
//                                 "
//                                     >
//                                         Send Reminder Email
//                                     </button>
//                                 )}
//                         </div>
//                     </div>
//                 ))}
//             </div>

//             {/* DESKTOP TABLE */}
//             <div
//                 className="
//                 hidden lg:block
//                 bg-white
//                 border border-gray-200
//                 rounded-3xl
//                 overflow-hidden
//                 shadow-sm
//             "
//             >
//                 {/* TABLE HEADER */}
//                 <div
//                     className="
//                     grid grid-cols-12
//                     bg-gray-50
//                     border-b border-gray-200
//                     text-xs font-bold
//                     uppercase tracking-wide
//                     text-gray-500
//                 "
//                 >
//                     <div className="col-span-5 px-6 py-5">
//                         Document Name
//                     </div>

//                     <div className="col-span-3 px-6 py-5 text-center">
//                         Status
//                     </div>

//                     <div className="col-span-4 px-6 py-5 text-center">
//                         Action
//                     </div>
//                 </div>

//                 {/* ROWS */}
//                 {data.map((doc, index) => (
//                     <div
//                         key={index}
//                         className="
//                         grid grid-cols-12
//                         border-b border-gray-100
//                         hover:bg-gray-50/70
//                         transition-all
//                         group
//                     "
//                     >
//                         {/* NAME */}
//                         <div
//                             className="
//                             col-span-5
//                             px-6 py-5
//                             flex items-center
//                         "
//                         >
//                             <p
//                                 className="
//                                 font-medium
//                                 text-gray-700
//                                 leading-relaxed
//                                 group-hover:text-bronze
//                                 transition-colors
//                             "
//                             >
//                                 {doc.name}
//                             </p>
//                         </div>

//                         {/* STATUS */}
//                         <div
//                             className="
//                             col-span-3
//                             px-6 py-5
//                             flex items-center justify-center
//                         "
//                         >
//                             <StatusBadge
//                                 status={
//                                     doc.status ||
//                                     "Not Filled"
//                                 }
//                             />
//                         </div>

//                         {/* ACTION */}
//                         <div
//                             className="
//                             col-span-4
//                             px-6 py-5
//                             flex items-center justify-center
//                         "
//                         >
//                             {(doc.status ||
//                                 "Not Filled") ===
//                                 "Filled" && (
//                                     <button
//                                         onClick={() =>
//                                             handleOpen(
//                                                 doc,
//                                                 "admin"
//                                             )
//                                         }
//                                         className="
//                                         bg-bronze
//                                         hover:bg-bronze-dark
//                                         text-white
//                                         text-sm
//                                         font-semibold
//                                         px-5 py-2.5
//                                         rounded-xl
//                                         transition-all
//                                         shadow-sm
//                                     "
//                                     >
//                                         Open
//                                     </button>
//                                 )}

//                             {(doc.status ||
//                                 "Not Filled") ===
//                                 "Not Filled" && (
//                                     <button
//                                         onClick={() =>
//                                             handleSendReminder(
//                                                 doc
//                                             )
//                                         }
//                                         className="
//                                         bg-red-500
//                                         hover:bg-red-600
//                                         text-white
//                                         text-sm
//                                         font-semibold
//                                         px-5 py-2.5
//                                         rounded-xl
//                                         transition-all
//                                         shadow-sm
//                                     "
//                                     >
//                                         Send Reminder
//                                     </button>
//                                 )}
//                         </div>
//                     </div>
//                 ))}
//             </div>
//         </div>
//     );

//     const hasDocs =
//         docs.licenseImage ||
//         docs.passportImage;

//     const Section = ({
//         title,
//         children,
//     }: any) => (
//         <div
//             className="
//             bg-white
//             border border-gray-200
//             rounded-3xl
//             p-5 sm:p-7
//             shadow-sm
//             mb-6
//         "
//         >
//             <div className="mb-6">
//                 <h3 className="text-lg sm:text-xl font-bold text-gray-800">
//                     {title}
//                 </h3>

//                 <div className="w-14 h-1 bg-bronze rounded-full mt-3" />
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 {children}
//             </div>
//         </div>
//     );

//     const Field = ({
//         label,
//         value,
//     }: any) => (
//         <div
//             className="
//             bg-gray-50
//             border border-gray-100
//             rounded-2xl
//             p-4
//             min-w-0
//         "
//         >
//             <p
//                 className="
//                 text-xs
//                 font-semibold
//                 uppercase
//                 tracking-wide
//                 text-gray-400
//                 mb-2
//             "
//             >
//                 {label}
//             </p>

//             <p
//                 className="
//                 font-semibold
//                 text-gray-800
//                 break-words
//             "
//             >
//                 {value || "-"}
//             </p>
//         </div>
//     );

//     const FieldLine = ({
//         label,
//         value,
//     }: any) => (
//         <div className="space-y-2">
//             <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
//                 {label}
//             </p>

//             <div
//                 className="
//                 min-h-[44px]
//                 border-b-2 border-gray-300
//                 flex items-end
//                 pb-1
//                 text-sm sm:text-base
//                 font-medium
//                 text-gray-800
//                 break-words
//             "
//             >
//                 {value || ""}
//             </div>
//         </div>
//     );

//     const Check = ({
//         label,
//         checked,
//     }: any) => (
//         <div className="flex items-center gap-3">
//             <div
//                 className="
//                 w-5 h-5
//                 rounded-md
//                 border-2 border-gray-400
//                 flex items-center justify-center
//                 flex-shrink-0
//                 bg-white
//             "
//             >
//                 {checked && (
//                     <div className="w-2.5 h-2.5 rounded-sm bg-bronze" />
//                 )}
//             </div>

//             <span className="text-sm font-medium text-gray-700">
//                 {label}
//             </span>
//         </div>
//     );

//     const CheckBox = ({
//         checked,
//     }: {
//         checked: boolean;
//     }) => (
//         <div
//             className="
//             w-5 h-5
//             rounded-md
//             border-2 border-gray-400
//             flex items-center justify-center
//             bg-white
//             mx-auto
//         "
//         >
//             {checked && (
//                 <div className="w-2.5 h-2.5 rounded-sm bg-bronze" />
//             )}
//         </div>
//     );

//     const DateBox = ({
//         label,
//         value,
//     }: any) => (
//         <div className="flex flex-col items-center">
//             <div
//                 className="
//                 w-16 sm:w-20
//                 h-12
//                 rounded-xl
//                 border-2 border-gray-300
//                 bg-white
//                 flex items-center justify-center
//                 text-sm font-semibold
//                 text-gray-800
//             "
//             >
//                 {value || ""}
//             </div>

//             <span className="text-[11px] font-medium text-gray-500 mt-2 uppercase tracking-wide">
//                 {label}
//             </span>
//         </div>
//     );

//     const SectionLine = ({
//         title,
//         children,
//     }: any) => (
//         <div
//             className="
//             mt-8
//             bg-white
//             border border-gray-200
//             rounded-3xl
//             p-5 sm:p-7
//             shadow-sm
//         "
//         >
//             <div className="mb-6">
//                 <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                     {title}
//                 </h2>

//                 <div className="w-14 h-1 bg-bronze rounded-full mt-3" />
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 {children}
//             </div>
//         </div>
//     );

//     const FieldBlock = ({
//         label,
//         value,
//     }: any) => (
//         <div className="mt-5">
//             <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
//                 {label}
//             </p>

//             <div
//                 className="
//                 border-2 border-gray-300
//                 rounded-2xl
//                 min-h-[120px]
//                 p-4
//                 bg-white
//                 text-sm
//                 text-gray-700
//                 leading-relaxed
//                 whitespace-pre-wrap
//                 break-words
//             "
//             >
//                 {value || ""}
//             </div>
//         </div>
//     );

//     const SignatureLine = ({
//         label,
//         value,
//     }: any) => (
//         <div className="space-y-2">
//             <div
//                 className="
//                 border-b-2 border-gray-400
//                 h-12
//                 flex items-end justify-center
//                 pb-1
//                 text-sm
//                 font-medium
//                 text-gray-800
//             "
//             >
//                 {value || ""}
//             </div>

//             <p className="text-center text-xs font-medium text-gray-500 uppercase tracking-wide">
//                 {label}
//             </p>
//         </div>
//     );

//     const questions = [
//         "Previously worked with client or personal relationship?",
//         "Client has criminal history?",
//         "Concern about money laundering location?",
//         "Within 10 km of international border/airport?",
//         "Is Canadian citizen or permanent resident?",
//         "Domestic PEP?",
//         "Foreign PEP or HIO?",
//         "Subject to Ministerial Directive?",
//         "Any other high-risk country connections?",
//         "Attempted to conceal identity?",
//         "Brokerage filed suspicious report before?",
//         "Transaction unusual for occupation?",
//         "Transaction involves third party?",
//         "Non face-to-face identification?",
//         "Deposit in cash?",
//         "Unusual transaction history?",
//         "Anything unusual about client?"
//     ];

//     const scoring: any = {
//         1: { yes: 0, no: 2, possibly: 0 },
//         2: { yes: 10, no: 0, possibly: 1 },
//         3: { yes: 2, no: 0, possibly: 1 },
//         4: { yes: 2, no: 0, possibly: 0 },
//         5: { yes: 0, no: 2, possibly: 1 },
//         6: { yes: 6, no: 0, possibly: 0 },
//         7: { yes: 10, no: 0, possibly: 0 },
//         8: { yes: 10, no: 0, possibly: 0 },
//         9: { yes: 5, no: 0, possibly: 1 },
//         10: { yes: 6, no: 0, possibly: 0 },
//         11: { yes: 10, no: 0, possibly: 0 },
//         12: { yes: 5, no: 0, possibly: 0 },
//         13: { yes: 2, no: 0, possibly: 1 },
//         14: { yes: 2, no: 0, possibly: 0 },
//         15: { yes: 3, no: 0, possibly: 0 },
//         16: { yes: 4, no: 0, possibly: 0 },
//         17: { yes: 4, no: 0, possibly: 0 }
//     };

//     return (
//         <div className="min-h-screen flex justify-center p-8 bg-white">


//             <div className="w-full max-w-7xl mx-auto space-y-8 sm:space-y-10">
//                 {/* ================= HEADER ================= */}
//                 <div
//                     className="
//                         bg-white
//                         border border-gray-200
//                         rounded-3xl
//                         shadow-sm
//                         p-5 sm:p-7
//                     "
//                 >
//                     <div
//                         className="
//                         flex flex-col lg:flex-row
//                         lg:items-center
//                         justify-between
//                         gap-5
//                     "
//                     >
//                         {/* LEFT */}
//                         <div className="min-w-0">
//                             <div className="flex items-center gap-4">
//                                 <div
//                                     className="
//                             w-14 h-14
//                             rounded-2xl
//                             bg-bronze/10
//                             flex items-center justify-center
//                             flex-shrink-0
//                         "
//                                 >
//                                     <FileText className="w-7 h-7 text-bronze" />
//                                 </div>

//                                 <div className="min-w-0">
//                                     <h1
//                                         className="
//                                 text-2xl sm:text-3xl
//                                 font-bold
//                                 text-gray-800
//                                 leading-tight
//                             "
//                                     >
//                                         Party Documents
//                                     </h1>

//                                     <p
//                                         className="
//                                 text-sm sm:text-base
//                                 text-gray-500
//                                 mt-1
//                             "
//                                     >
//                                         View, manage, and track all transaction documents.
//                                     </p>
//                                 </div>
//                             </div>

//                             {/* STATS */}
//                             <div
//                                 className="
//                         mt-5
//                         flex flex-wrap items-center gap-3
//                     "
//                             >
//                                 <div
//                                     className="
//                             bg-gray-100
//                             px-4 py-2.5
//                             rounded-2xl
//                         "
//                                 >
//                                     <p className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
//                                         General
//                                     </p>

//                                     <p className="text-lg font-bold text-gray-800 mt-1">
//                                         {general.length}
//                                     </p>
//                                 </div>

//                                 <div
//                                     className="
//                             bg-blue-50
//                             px-4 py-2.5
//                             rounded-2xl
//                         "
//                                 >
//                                     <p className="text-xs text-blue-600 uppercase font-semibold tracking-wide">
//                                         Buying
//                                     </p>

//                                     <p className="text-lg font-bold text-blue-700 mt-1">
//                                         {buying.length}
//                                     </p>
//                                 </div>

//                                 <div
//                                     className="
//                             bg-green-50
//                             px-4 py-2.5
//                             rounded-2xl
//                         "
//                                 >
//                                     <p className="text-xs text-green-600 uppercase font-semibold tracking-wide">
//                                         Selling
//                                     </p>

//                                     <p className="text-lg font-bold text-green-700 mt-1">
//                                         {selling.length}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* RIGHT */}
//                         <div
//                             className="
//                     flex flex-col sm:flex-row
//                     gap-3
//                     w-full lg:w-auto
//                 "
//                         >
//                             <button
//                                 onClick={() =>
//                                     setOpenModal(true)
//                                 }
//                                 disabled={!hasDocs}
//                                 className={`
//                         w-full sm:w-auto
//                         px-5 py-3.5
//                         rounded-2xl
//                         font-semibold
//                         text-sm
//                         transition-all
//                         shadow-sm
//                         whitespace-nowrap
//                         ${hasDocs
//                                         ? "bg-[#1f3a56] hover:bg-[#162c44] text-white"
//                                         : "bg-gray-300 text-gray-500 cursor-not-allowed"
//                                     }
//                     `}
//                             >
//                                 View Uploaded Docs
//                             </button>
//                         </div>
//                     </div>
//                 </div>

//                 {clientFintrac && (
//                     <div className="mt-6 bg-white border border-gray-200 rounded-3xl shadow-sm p-6">
//                         <h2 className="text-lg font-semibold text-gray-800 mb-5">
//                             Client FINTRAC Declaration
//                         </h2>

//                         <div className="space-y-5">

//                             <div className="flex justify-between items-center border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Politically Exposed Individual
//                                 </span>

//                                 <span
//                                     className={`font-semibold px-3 py-1 rounded-full text-sm
//                         ${clientFintrac.clientPoliticallyExposed === "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientPoliticallyExposed || "-"}
//                                 </span>
//                             </div>

//                             <div className="flex justify-between items-center border-b pb-3">
//                                 <span className="font-medium text-gray-700">
//                                     Family Member in Government / Politics
//                                 </span>

//                                 <span
//                                     className={`font-semibold px-3 py-1 rounded-full text-sm
//                         ${clientFintrac.clientFamilyGovernment === "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientFamilyGovernment || "-"}
//                                 </span>
//                             </div>

//                             <div className="flex justify-between items-center">
//                                 <span className="font-medium text-gray-700">
//                                     Acting on Behalf of Third Party
//                                 </span>

//                                 <span
//                                     className={`font-semibold px-3 py-1 rounded-full text-sm
//                         ${clientFintrac.clientThirdParty === "yes"
//                                             ? "bg-red-100 text-red-700"
//                                             : "bg-green-100 text-green-700"
//                                         }`}
//                                 >
//                                     {clientFintrac.clientThirdParty || "-"}
//                                 </span>
//                             </div>

//                         </div>
//                     </div>
//                 )}

//                 {/* ================= DOCUMENT TABLES ================= */}

//                 <div className="space-y-8">
//                     <Table
//                         title="PDF Templates"
//                         data={general}
//                     />

//                     {/* BUYER */}
//                     {activeFlow === "buyer" && (
//                         <Table
//                             title="Buying Documents"
//                             data={buying}
//                         />
//                     )}

//                     {/* SELLER */}
//                     {activeFlow === "seller" && (
//                         <Table
//                             title="Selling Documents"
//                             data={selling}
//                         />
//                     )}

//                     {/* BOTH */}
//                     {!activeFlow && (
//                         <>
//                             <Table
//                                 title="Buying Documents"
//                                 data={buying}
//                             />

//                             <Table
//                                 title="Selling Documents"
//                                 data={selling}
//                             />
//                         </>
//                     )}
//                 </div>
//             </div>

//             {/* MODAL */}


//             {openModal && (
//                 <div
//                     className="
//                         fixed inset-0
//                         z-[999]
//                         bg-black/60
//                         backdrop-blur-sm
//                         flex items-center justify-center
//                         p-4 sm:p-6
//                     "
//                 >
//                     <div
//                         className="
//                             relative
//                             w-full
//                             max-w-6xl
//                             max-h-[92vh]
//                             overflow-y-auto
//                             bg-white
//                             rounded-3xl
//                             shadow-2xl
//                             border border-gray-200
//                         "
//                     >
//                         {/* HEADER */}
//                         <div
//                             className="
//                                 sticky top-0 z-20
//                                 bg-white
//                                 border-b border-gray-100
//                                 px-5 sm:px-7 py-5
//                                 flex items-start sm:items-center
//                                 justify-between gap-4
//                                 rounded-t-3xl
//                             "
//                         >
//                             <div className="min-w-0">
//                                 <h2
//                                     className="
//                                         text-2xl sm:text-3xl
//                                         font-bold
//                                         text-gray-800
//                                     "
//                                 >
//                                     Uploaded Documents
//                                 </h2>

//                                 <p
//                                     className="
//                                         text-sm sm:text-base
//                                         text-gray-500
//                                         mt-1
//                                     "
//                                 >
//                                     Preview uploaded identification documents.
//                                 </p>
//                             </div>

//                             <button
//                                 onClick={() =>
//                                     setOpenModal(false)
//                                 }
//                                 className="
//                                     w-11 h-11
//                                     rounded-2xl
//                                     bg-gray-100
//                                     hover:bg-gray-200
//                                     text-gray-600
//                                     transition-all
//                                     flex items-center justify-center
//                                     flex-shrink-0
//                                 "
//                             >
//                                 ✕
//                             </button>
//                         </div>

//                         {/* BODY */}
//                         <div className="p-5 sm:p-7">
//                             <div
//                                 className="
//                                     grid
//                                     grid-cols-1
//                                     xl:grid-cols-2
//                                     gap-6 sm:gap-8
//                                 "
//                             >
//                                 {/* LICENSE */}
//                                 <div
//                                     className="
//                                         bg-white
//                                         border border-gray-200
//                                         rounded-3xl
//                                         overflow-hidden
//                                         shadow-sm
//                                     "
//                                 >
//                                     <div
//                                         className="
//                                             px-5 py-4
//                                             border-b border-gray-100
//                                             flex items-center justify-between
//                                         "
//                                     >
//                                         <div>
//                                             <h3 className="font-bold text-gray-800">
//                                                 Driving License
//                                             </h3>

//                                             <p className="text-sm text-gray-500 mt-1">
//                                                 Uploaded document preview
//                                             </p>
//                                         </div>

//                                         {docs.licenseImage && (
//                                             <span
//                                                 className="
//                                                     bg-green-100
//                                                     text-green-700
//                                                     text-xs
//                                                     font-semibold
//                                                     px-3 py-1
//                                                     rounded-full
//                                                 "
//                                             >
//                                                 Uploaded
//                                             </span>
//                                         )}
//                                     </div>

//                                     <div className="p-5">
//                                         {docs.licenseImage ? (
//                                             <div className="space-y-4">
//                                                 <div
//                                                     className="
//         w-full
//         h-[320px] sm:h-[420px]
//         rounded-2xl
//         border border-gray-200
//         overflow-hidden
//         bg-white
//         cursor-pointer
//     "
//                                                     onClick={() => {
//                                                         if (docs.licenseImage) {
//                                                             setPreviewImage(docs.licenseImage);
//                                                         }
//                                                     }}
//                                                 >
//                                                     <img
//                                                         src={docs.licenseImage}
//                                                         alt="License"
//                                                         className="
//             w-full
//             h-full
//             object-cover
//             block
//         "
//                                                     />
//                                                 </div>

//                                                 <button
//                                                     onClick={() => {
//                                                         if (docs.licenseImage) {
//                                                             setPreviewImage(docs.licenseImage);
//                                                         }
//                                                     }}
//                                                     className="
//                                                         w-full
//                                                         bg-bronze
//                                                         hover:bg-bronze-dark
//                                                         text-white
//                                                         font-semibold
//                                                         py-3
//                                                         rounded-2xl
//                                                         transition-all
//                                                     "
//                                                 >
//                                                     Open Full Image
//                                                 </button>
//                                             </div>
//                                         ) : (
//                                             <div
//                                                 className="
//                                                     h-[320px]
//                                                     rounded-2xl
//                                                     border-2 border-dashed
//                                                     border-gray-200
//                                                     flex flex-col
//                                                     items-center justify-center
//                                                     text-center
//                                                     px-6
//                                                 "
//                                             >
//                                                 <p className="text-lg font-semibold text-gray-500">
//                                                     No License Uploaded
//                                                 </p>

//                                                 <p className="text-sm text-gray-400 mt-2">
//                                                     Driving license not uploaded yet.
//                                                 </p>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>

//                                 {/* PASSPORT */}
//                                 <div
//                                     className="
//                                         bg-white
//                                         border border-gray-200
//                                         rounded-3xl
//                                         overflow-hidden
//                                         shadow-sm
//                                     "
//                                 >
//                                     <div
//                                         className="
//                                             px-5 py-4
//                                             border-b border-gray-100
//                                             flex items-center justify-between
//                                         "
//                                     >
//                                         <div>
//                                             <h3 className="font-bold text-gray-800">
//                                                 Passport
//                                             </h3>

//                                             <p className="text-sm text-gray-500 mt-1">
//                                                 Uploaded document preview
//                                             </p>
//                                         </div>

//                                         {docs.passportImage && (
//                                             <span
//                                                 className="
//                                                     bg-green-100
//                                                     text-green-700
//                                                     text-xs
//                                                     font-semibold
//                                                     px-3 py-1
//                                                     rounded-full
//                                                 "
//                                             >
//                                                 Uploaded
//                                             </span>
//                                         )}
//                                     </div>

//                                     <div className="p-5">
//                                         {docs.passportImage ? (
//                                             <div className="space-y-4">
//                                                 <div
//                                                     className="
//                                                         w-full
//                                                         rounded-2xl
//                                                         border border-gray-200
//                                                         overflow-hidden
//                                                         bg-white
//                                                         cursor-pointer
//                                                     "
//                                                     onClick={() => {
//                                                         if (docs.passportImage) {
//                                                             setPreviewImage(docs.passportImage);
//                                                         }
//                                                     }}
//                                                 >
//                                                     <img
//                                                         src={docs.passportImage}
//                                                         alt="Passport"
//                                                         className="
//                                                             w-full
//                                                             h-auto
//                                                             object-cover
//                                                             block
//                                                         "
//                                                     />
//                                                 </div>

//                                                 <button
//                                                     onClick={() => {
//                                                         if (docs.passportImage) {
//                                                             setPreviewImage(docs.passportImage);
//                                                         }
//                                                     }}
//                                                     className="
//                                                         w-full
//                                                         bg-bronze
//                                                         hover:bg-bronze-dark
//                                                         text-white
//                                                         font-semibold
//                                                         py-3
//                                                         rounded-2xl
//                                                         transition-all
//                                                     "
//                                                 >
//                                                     Open Full Image
//                                                 </button>
//                                             </div>
//                                         ) : (
//                                             <div
//                                                 className="
//                                                     h-[320px]
//                                                     rounded-2xl
//                                                     border-2 border-dashed
//                                                     border-gray-200
//                                                     flex flex-col
//                                                     items-center justify-center
//                                                     text-center
//                                                     px-6
//                                                 "
//                                             >
//                                                 <p className="text-lg font-semibold text-gray-500">
//                                                     No Passport Uploaded
//                                                 </p>

//                                                 <p className="text-sm text-gray-400 mt-2">
//                                                     Passport not uploaded yet.
//                                                 </p>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>

//                     {/* FULL IMAGE PREVIEW */}
//                     {previewImage && (
//                         <div
//                             className="
//                                 fixed inset-0
//                                 z-[1000]
//                                 bg-black/90
//                                 flex items-center justify-center
//                                 p-4
//                             "
//                         >
//                             <button
//                                 onClick={() =>
//                                     setPreviewImage(null)
//                                 }
//                                 className="
//                                     absolute
//                                     top-5 right-5
//                                     w-12 h-12
//                                     rounded-full
//                                     bg-white/10
//                                     hover:bg-white/20
//                                     text-white
//                                     text-2xl
//                                     flex items-center justify-center
//                                     transition-all
//                                 "
//                             >
//                                 ✕
//                             </button>

//                             <img
//                                 src={previewImage}
//                                 alt="Preview"
//                                 className="
//                                     max-w-full
//                                     max-h-full
//                                     object-contain
//                                     rounded-2xl
//                                     shadow-2xl
//                                     bg-white
//                                 "
//                             />
//                         </div>
//                     )}
//                 </div>
//             )}


//             {/* FINTRAC Modal */}
//             {openFintracModal && fintracData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
//                     <div className="bg-white w-[95%] max-w-5xl h-[95vh] overflow-y-auto p-8 text-[13px] leading-relaxed relative shadow-xl">
//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenFintracModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>
//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Individual Identification Information Record
//                         </h1>
//                         {/* PROPERTY */}
//                         <div className="mb-4">
//                             <p className="font-semibold">Transaction Property Address:</p>
//                             <div className="border-b border-black min-h-[20px]">
//                                 {fintracData.propertyStreetNum} {fintracData.propertyStreet}, {fintracData.propertyCity} {fintracData.propertyPostalCode}
//                             </div>
//                         </div>
//                         {/* REPRESENTATIVE */}
//                         <div className="grid grid-cols-2 gap-4 mb-4">
//                             <div>
//                                 <p>Sales Representative/Broker:</p>
//                                 <div className="border-b border-black">
//                                     {fintracData.representativeName}
//                                 </div>
//                             </div>
//                             <div>
//                                 <p>Sales Representative/Broker:</p>
//                                 <div className="border-b border-black">
//                                     {fintracData.brokerName}
//                                 </div>
//                             </div>
//                             <div>
//                                 <p>Date Verified:</p>
//                                 <div className="border-b border-black">
//                                     {fintracData.dateVerified}
//                                 </div>
//                             </div>
//                         </div>
//                         {/* SECTION A */}
//                         <h2 className="font-bold mt-6 mb-2">A. Verification of Individual</h2>
//                         <div className="grid grid-cols-2 gap-4 mb-4">
//                             <FieldLine label="Full Name" value={fintracData.fullName} />
//                             <FieldLine label="DOB" value={fintracData.dob} />
//                             <FieldLine label="Address" value={fintracData.address} />
//                             <FieldLine label="Occupation" value={fintracData.occupation} />
//                         </div>
//                         {/* ID CHECK */}
//                         <div className="mb-4">
//                             <p className="font-semibold mb-1">Identification Type:</p>
//                             <div className="flex gap-6">
//                                 <Check label="Driver License" checked={fintracData.idTypeDriver} />
//                                 <Check label="Passport" checked={fintracData.idTypePassport} />
//                                 <Check label="Other" checked={fintracData.idTypeOther} />
//                             </div>
//                         </div>
//                         {/* DOC DETAILS */}
//                         <div className="grid grid-cols-2 gap-4 mb-6">
//                             <FieldLine label="Document Number" value={fintracData.documentNumber} />
//                             <FieldLine label="Expiry Date" value={fintracData.expiryDate} />
//                             <FieldLine label="Country" value={fintracData.country} />
//                             <FieldLine label="Issuing Jurisdiction" value={fintracData.issuingJurisdiction} />
//                         </div>
//                         {/* CREDIT */}
//                         <h2 className="font-bold mt-6 mb-2">Credit File Method</h2>
//                         <div className="grid grid-cols-2 gap-4 mb-6">
//                             <FieldLine label="Credit Bureau" value={fintracData.creditBureauName} />
//                             <FieldLine label="Reference Number" value={fintracData.creditFileReferenceNumber} />
//                         </div>
//                         <div className="mb-4">
//                             <p className="font-semibold mb-1">Dual ID Process Method:</p>
//                             <div className="grid gap-4 grid-cols-3">
//                                 <Check label="Individual’s Name and DOB" checked={fintracData.idTypeDriver} />
//                                 <FieldLine label="Name of Source" value={fintracData.dobSourceName} />
//                                 <FieldLine label="Account Number" value={fintracData.dobAccountNumber} />
//                             </div>
//                             <div className="grid gap-4 grid-cols-3">
//                                 <Check label="Individual’s Name and Address" checked={fintracData.idTypePassport} />
//                                 <FieldLine label="Name of Source" value={fintracData.addressSourceName} />
//                                 <FieldLine label="Account Number" value={fintracData.addressAccountNumber} />
//                             </div>
//                             <div className="grid gap-4 grid-cols-4">
//                                 <Check label="Individual’s Name and Financial Account" checked={fintracData.idTypeOther} />
//                                 <FieldLine label="Name of SOurce" value={fintracData.financialSourceName} />
//                                 <FieldLine label="Financial Account Type" value={fintracData.financialAccountType} />
//                                 <FieldLine label="Account Number" value={fintracData.financialAccountNumber} />
//                             </div>
//                         </div>
//                         {/* THIRD PARTY */}
//                         <h2 className="font-bold mt-6 mb-2">B. Third Party</h2>
//                         <div className="grid grid-cols-2 gap-4 mb-6">
//                             <FieldLine label="Name of Third Party" value={fintracData.thirdPartyName} />
//                             <FieldLine label="Address" value={fintracData.thirdPartyAddress} />
//                             <FieldLine label="Phone" value={fintracData.thirdPartyPhone} />
//                             <FieldLine label="DOB" value={fintracData.thirdPartyDOB} />
//                             <FieldLine label="Business Or Occupation" value={fintracData.thirdPartyOccupation} />
//                             <FieldLine label="Registration Number" value={fintracData.thirdPartyRegistration} />
//                             <FieldLine label="Relationship" value={fintracData.thirdPartyRelationship} />
//                         </div>
//                         {/* RISK QUESTIONS */}
//                         <h2 className="font-bold mt-6 mb-2">C. Client Risk Questions</h2>
//                         <table className="w-full border border-black text-xs mt-4">
//                             <thead>
//                                 <tr className="bg-gray-100 border-b border-black">
//                                     <th className="p-2 border-r w-[40px]">#</th>
//                                     <th className="p-2 border-r text-left">Question</th>
//                                     <th className="p-2 border-r w-[70px]">Yes</th>
//                                     <th className="p-2 border-r w-[70px]">No</th>
//                                     <th className="p-2 w-[90px]">Possibly</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {questions.map((question, index) => {
//                                     const qNum = index + 1;
//                                     const answer = fintracData[`q${qNum}`]?.toLowerCase();
//                                     const showPossibly = scoring[qNum].possibly > 0;
//                                     const label = qNum === 5 ? "Unknown" : "Possibly";
//                                     return (
//                                         <tr key={qNum} className="border-t">
//                                             {/* NUMBER */}
//                                             <td className="p-2 border-r text-center">{qNum}</td>
//                                             {/* QUESTION */}
//                                             <td className="p-2 border-r">{question}</td>
//                                             {/* YES */}
//                                             <td className="p-2 border-r text-center">
//                                                 <CheckBox checked={answer === "yes"} />
//                                             </td>
//                                             {/* NO */}
//                                             <td className="p-2 border-r text-center">
//                                                 <CheckBox checked={answer === "no"} />
//                                             </td>
//                                             {/* POSSIBLY / UNKNOWN */}
//                                             <td className="p-2 text-center">
//                                                 {showPossibly && (
//                                                     <div className="flex flex-col items-center gap-1">
//                                                         <CheckBox checked={answer === "possibly"} />
//                                                         <span className="text-[10px]">{label}</span>
//                                                     </div>
//                                                 )}
//                                             </td>
//                                         </tr>
//                                     );
//                                 })}
//                             </tbody>
//                         </table>

//                         {/* RISK RESULT */}
//                         <div className="mt-6 grid grid-cols-2 gap-4">
//                             <FieldLine label="Total Risk Score" value={fintracData.totalRiskScore} />
//                             <FieldLine label="Risk Level" value={fintracData.riskLevel} />
//                         </div>

//                         <div className="mb-4 mt-6">
//                             <h2>Business Relationship</h2>
//                             <p className="font-semibold mb-1">Purpose and Intended Nature of the Business Relationship:</p>
//                             <div className="Grid grid-cols-2 gap-6">
//                                 <Check label="Residential Property" checked={fintracData.propertyTypeResidential} />
//                                 <Check label="Residential Property for income puposes" checked={fintracData.propertyTypeIncome} />
//                                 <Check label="Commercial Property" checked={fintracData.propertyTypeCommercial} />
//                                 <Check label="Land for Commercial Use" checked={fintracData.propertyTypeLand} />
//                                 <Check label="Other for Commercial Use" checked={fintracData.otherPropertyType} />
//                                 <FieldLine label="Other Property Type" value={fintracData.otherPropertyType} />
//                             </div>
//                         </div>
//                         <div className="mt-6  gap-4">
//                             <FieldLine label="Business Description" value={fintracData.businessDescription} />
//                         </div>
//                         <div className="mt-6  gap-4">
//                             <p>Measures Taken to Monitor Business Relationship and Keep Client Information Up-To-Date</p>
//                             <FieldLine label="Monitoring Measures" value={fintracData.monitoringMeasures} />
//                             <FieldLine label="Enhanced Measures" value={fintracData.enhancedMeasures} />
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* PEP Modal */}
//             {openPepModal && pepData && (
//                 <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//                     <div className="bg-white rounded-lg p-6 w-[95%] max-w-4xl relative overflow-y-auto max-h-[90vh]">
//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenPepModal(false)}
//                             className="absolute top-2 right-3 text-gray-500 text-lg"
//                         >
//                             ✕
//                         </button>
//                         {/* <h2 className="text-xl font-semibold mb-6"> */}
//                         <h1 className="text-center text-lg font-bold mb-6 border-b pb-2">
//                             Politically Exposed Person (PEP)
//                         </h1>
//                         {/* ================= BASIC ================= */}
//                         <Section title="Individual Information">
//                             <Field label="Individual Name" value={pepData.txtIndividual} />
//                             <Field label="PEP Name" value={pepData.txtPEP} />
//                             <Field label="Organization" value={pepData.txtOrganization} />
//                             <Field label="Determine Date" value={pepData.txtDetermineDate} />
//                         </Section>
//                         {/* ================= DETERMINE ================= */}
//                         <Section title="Determination whether the individual is:">
//                             <Check label="Politically exposed foreign person" checked={pepData.chkOpt_Determine1} />
//                             <Check label="Politically exposed domestic person" checked={pepData.chkOpt_Determine2} />
//                             <Check label="Head of international organization" checked={pepData.chkOpt_Determine3} />
//                             <Check label="None of the above" checked={pepData.chkOpt_Determine4} />
//                         </Section>

//                         {/* ================= FINAL DETERMINATION ================= */}
//                         <Section title="How was this determination made?">
//                             <Check label="Asked individual" checked={pepData.chkOpt_Determination1} />
//                             <Check label="Internet search" checked={pepData.chkOpt_Determination2} />
//                             <Check label="Commercial PEP/HIO database" checked={pepData.chkOpt_Determination3} />
//                             <Check label="Other" checked={pepData.chkOpt_Determination4} />
//                             <Field label="Other Explanation" value={pepData.txtDeterminationOther} />
//                         </Section>

//                         <Section title="">
//                             <Field label="Determination Date" value={pepData.txtDetermineDate} />
//                             <Field label="Position held by PEP/HIO" value={pepData.txtPEP} />
//                             <Field label="Organization Name" value={pepData.txtOrganization} />
//                         </Section>

//                         {/* ================= RISK ================= */}
//                         <Section title="Risk Assessment">
//                             <Field label="Risk Level" value={pepData.chkOpt_Risk} />
//                             <Field label="Source of Funds" value={pepData.txtSource} />
//                             <h2>6A. Is client high risk according to brokerage policies?</h2>
//                             <Field label="" value={pepData.chkOpt_Completed ? "Yes" : "No"} />
//                         </Section>

//                         {/* ================= FINANCIAL ================= */}
//                         <Section title="Financial Information">
//                             <Field label="If $100,000 received — Is individual high risk?" value={pepData.radio_group_27zujm} />
//                             <Field label="Cash Source" value={pepData.txtCashSource} />
//                             <Field label="Wealth Source" value={pepData.txtWealthSource} />
//                         </Section>

//                         {/* ================= MANAGEMENT ================= */}
//                         <Section title="Management Approval">
//                             <Field label="Management" value={pepData.txtManagement} />
//                             <Field label="Management Date" value={pepData.txtManagementDate} />
//                         </Section>

//                     </div>
//                 </div>
//             )}

//             {/* CRG Modal */}
//             {openCrgModal && crgData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-3xl p-8 relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenCrgModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* TITLE */}
//                         <h1 className="text-center text-lg font-bold mb-6 border-b pb-2">
//                             Consumer Relationships Guide Acknowledgement
//                         </h1>

//                         {/* DESCRIPTION */}
//                         <p className="text-sm mb-6 leading-relaxed text-gray-700">
//                             The undersigned acknowledges receipt of the Consumer Relationships Guide.
//                         </p>

//                         {/* NAMES */}
//                         <div className="space-y-6">

//                             {/* NAME 1 */}
//                             <div>
//                                 <p className="text-xs mb-1">Consumer Name (1)</p>
//                                 <div className="border-b border-black min-h-[24px] text-sm">
//                                     {crgData.consumerPrintName1 || ""}
//                                 </div>
//                             </div>

//                             {/* NAME 2 */}
//                             <div>
//                                 <p className="text-xs mb-1">Consumer Name (2)</p>
//                                 <div className="border-b border-black min-h-[24px] text-sm">
//                                     {crgData.consumerPrintName2 || ""}
//                                 </div>
//                             </div>

//                         </div>

//                         {/* DATE */}
//                         <div className="mt-8">

//                             <p className="text-xs mb-2">Date Signed</p>

//                             <div className="flex gap-4">

//                                 <DateBox label="Month" value={crgData.signedDateM} />
//                                 <DateBox label="Day" value={crgData.signedDateD} />
//                                 <DateBox label="Year" value={crgData.signedYear} />

//                             </div>

//                         </div>

//                         {/* SIGNATURE STYLE LINE */}
//                         <div className="mt-10">
//                             <div className="border-t border-black pt-2 text-xs text-gray-600">
//                                 Signature of Consumer(s)
//                             </div>
//                         </div>

//                     </div>
//                 </div>
//             )}


//             {/* EBRADA Modal */}
//             {openBuyerModal && buyerAgreementData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-6xl h-[95vh] overflow-y-auto p-8 text-[13px] relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenBuyerModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Exclusive Buyer Representation Agreement
//                         </h1>

//                         {/* AGREEMENT */}
//                         <FieldLine label="Agreement Number" value={buyerAgreementData.agreementNumber} />

//                         {/* BROKERAGE */}
//                         <SectionLine title="Brokerage">
//                             <FieldLine label="Brokerage 1" value={buyerAgreementData.brokerageName1} />
//                             <FieldLine label="Brokerage 2" value={buyerAgreementData.brokerageName2} />
//                         </SectionLine>

//                         {/* BUYERS */}
//                         <SectionLine title="Buyers">
//                             <FieldLine label="Buyer 1" value={buyerAgreementData.buyerName1} />
//                             <FieldLine label="Buyer 2" value={buyerAgreementData.buyerName2} />
//                         </SectionLine>

//                         {/* PROPERTY */}
//                         <SectionLine title="Property Details">
//                             <FieldLine label="Property Type" value={buyerAgreementData.propertyType} />
//                             <FieldLine label="Market Areas" value={buyerAgreementData.marketAreas} />
//                         </SectionLine>

//                         {/* AGENT */}
//                         <FieldLine label="Designated Agent" value={buyerAgreementData.designatedAgentName} />

//                         {/* TERM */}
//                         <SectionLine title="Agreement Term">
//                             <FieldLine
//                                 label="Start"
//                                 value={`${buyerAgreementData.startDate}/${buyerAgreementData.startYear} ${buyerAgreementData.startTime}`}
//                             />
//                             <FieldLine
//                                 label="End"
//                                 value={`${buyerAgreementData.endDate}/${buyerAgreementData.endYear} ${buyerAgreementData.endTime}`}
//                             />
//                         </SectionLine>

//                         {/* SERVICES */}
//                         <FieldBlock label="Agent Services" value={buyerAgreementData.agentServices} />
//                         <FieldLine label="Retainer Amount" value={buyerAgreementData.daysAfterAgreement} />

//                         {/* FEES */}
//                         <SectionLine title="Fees">
//                             <FieldLine label="Our Fee" value={buyerAgreementData.ourFee} />
//                             <FieldLine label="Retainer Amount" value={buyerAgreementData.retainerAmount} />
//                             <FieldLine
//                                 label="Retainer Date"
//                                 value={`${buyerAgreementData.retainerMonth}/${buyerAgreementData.retainerDay}/${buyerAgreementData.retainerYear}`}
//                             />
//                             <FieldLine label="Refund within" value={buyerAgreementData.refundDays} />
//                         </SectionLine>

//                         {/* PAYMENT TERMS */}
//                         <SectionLine title="Payment Terms">
//                             <FieldLine label="Within days agreement ends" value={buyerAgreementData.contractDaysAfterAgreement} />
//                             <FieldLine label="Pay within" value={buyerAgreementData.paymentAfterPurchaseDays} />
//                             <FieldLine label="Refund difference within" value={buyerAgreementData.refundDifferenceDays} />
//                             <FieldLine label="Pay remaining within" value={buyerAgreementData.differencePaymentDays} />
//                         </SectionLine>

//                         {/* ADDITIONAL */}
//                         <FieldBlock label="Reasonable Expenses" value={buyerAgreementData.reasonableExpenses} />
//                         <FieldBlock label="Additional Terms" value={buyerAgreementData.additionalTerms} />
//                         <FieldBlock label="THIS AGREEMENT INCLUDES THESE ATTACHED DOCUMENTS" value={buyerAgreementData.attachedDocuments} />

//                         {/* BUYER CONTACT */}
//                         <SectionLine title="Buyer 1 Contact Info">
//                             <FieldLine label="Name" value={buyerAgreementData.buyer1Name} />
//                             <FieldLine label="Adress" value={buyerAgreementData.buyer1Address} />
//                             <FieldLine label="Email" value={buyerAgreementData.buyer1Email} />
//                             <FieldLine label="Fax" value={buyerAgreementData.buyer1Fax} />
//                             <FieldLine label="Phone" value={buyerAgreementData.buyer1Phone} />
//                         </SectionLine>
//                         <SectionLine title="Buyer 2 Contact Info">
//                             <FieldLine label="Name" value={buyerAgreementData.buyer2Name} />
//                             <FieldLine label="Address" value={buyerAgreementData.buyer2Address} />
//                             <FieldLine label="Email" value={buyerAgreementData.buyer2Email} />
//                             <FieldLine label="Fax" value={buyerAgreementData.buyer2Fax} />
//                             <FieldLine label="Phone" value={buyerAgreementData.buyer2Phone} />
//                         </SectionLine>

//                         {/* BROKER CONTACT */}
//                         <SectionLine title="Brokerage Contact">
//                             <FieldLine label="Name" value={buyerAgreementData.brokerageName} />
//                             <FieldLine label="Address" value={buyerAgreementData.brokerageAddress} />
//                             <FieldLine label="Email" value={buyerAgreementData.brokerageEmail} />
//                             <FieldLine label="Fax" value={buyerAgreementData.brokerageFax} />
//                             <FieldLine label="Phone" value={buyerAgreementData.brokeragePhone} />
//                         </SectionLine>

//                         {/* REPRESENTATIVE CONTACT */}
//                         <SectionLine title="Representative Contact">
//                             <FieldLine label="Name" value={buyerAgreementData.repName} />
//                             <FieldLine label="Email" value={buyerAgreementData.repPhone} />
//                             <FieldLine label="Fax" value={buyerAgreementData.repFax} />
//                             <FieldLine label="Phone" value={buyerAgreementData.repEmail} />
//                         </SectionLine>

//                         {/* SIGNATURES */}
//                         <h2 className="font-semibold mt-8 mb-2">Signatures</h2>

//                         <div className="grid grid-cols-2 gap-6">

//                             <SignatureLine label="Buyer 1" value={buyerAgreementData.buyersig1} />
//                             <SignatureLine label="Buyer 2" value={buyerAgreementData.buyersig2} />
//                             <SignatureLine label="Witness 1" value={buyerAgreementData.witness1sig} />
//                             <SignatureLine label="Witness 2" value={buyerAgreementData.witness2sig} />
//                             <SignatureLine label="Agent" value={buyerAgreementData.agentsig} />

//                         </div>

//                         {/* DATE */}
//                         <div className="mt-6">
//                             <FieldLine
//                                 label="Signed Date"
//                                 value={`${buyerAgreementData.signedDateM}/${buyerAgreementData.signedDateD}/${buyerAgreementData.signedYear}`}
//                             />
//                         </div>

//                     </div>
//                 </div>
//             )}

//             {/* EBRAA Modal */}
//             {openEbraaModal && ebraaData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-5xl h-[95vh] overflow-y-auto p-8 text-[13px] leading-relaxed relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenEbraaModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Buyer Representation Agreement Amendment
//                         </h1>

//                         {/* BROKERAGE */}
//                         <SectionLine title="Brokerage">
//                             <FieldLine label="Brokerage 1" value={ebraaData.brokerageName1} />
//                             <FieldLine label="Brokerage 2" value={ebraaData.brokerageName2} />
//                         </SectionLine>

//                         {/* BUYERS */}
//                         <SectionLine title="Buyers">
//                             <FieldLine label="Buyer 1" value={ebraaData.buyerName1} />
//                             <FieldLine label="Buyer 2" value={ebraaData.buyerName2} />
//                         </SectionLine>

//                         {/* AGREEMENT REF */}
//                         <FieldLine label="Original Agreement Reference" value={ebraaData.agreementRef} />

//                         {/* EFFECTIVE */}
//                         <SectionLine title="Amendment Effective Date">
//                             <FieldLine label="Time" value={ebraaData.effectiveTime} />
//                             <FieldLine label="Date" value={ebraaData.effectiveDate} />
//                         </SectionLine>

//                         {/* END */}
//                         <SectionLine title="Amendment End Date">
//                             <FieldLine label="Time" value={ebraaData.endTime} />
//                             <FieldLine label="Date" value={ebraaData.endDate} />
//                         </SectionLine>

//                         {/* PROPERTY */}
//                         <SectionLine title="Property Details">
//                             <FieldLine label="Property Type" value={ebraaData.propertyType} />
//                             <FieldLine label="Market Areas" value={ebraaData.marketAreas} />
//                         </SectionLine>

//                         {/* AMENDMENTS */}
//                         <FieldBlock
//                             label="Other Amendments / Terms"
//                             value={ebraaData.otherAmendments}
//                         />

//                         {/* DATE */}
//                         <div className="mt-6">
//                             <FieldLine label="Signed Date" value={ebraaData.signedDate} />
//                         </div>

//                         {/* SIGNATURES */}
//                         <h2 className="font-semibold mt-8 mb-2">Signatures</h2>

//                         <div className="grid grid-cols-2 gap-6">

//                             <SignatureLine label="Buyer 1 (Print Name)" value={ebraaData.buyerPrint1} />
//                             <SignatureLine label="Buyer 2 (Print Name)" value={ebraaData.buyerPrint2} />

//                             <SignatureLine label="Witness 1" value={ebraaData.witnessPrint1} />
//                             <SignatureLine label="Witness 2" value={ebraaData.witnessPrint2} />

//                             <SignatureLine label="Representative" value={ebraaData.repPrintName} />

//                         </div>

//                     </div>
//                 </div>
//             )}

//             {/* EBRATDA Modal */}
//             {openEbratdaModal && ebratdaData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-5xl h-[95vh] overflow-y-auto p-8 text-[13px] leading-relaxed relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenEbratdaModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Buyer Representation Agreement Termination
//                         </h1>

//                         {/* BROKERAGE */}
//                         <SectionLine title="Brokerage">
//                             <FieldLine label="Brokerage 1" value={ebratdaData.brokerageName1} />
//                             <FieldLine label="Brokerage 2" value={ebratdaData.brokerageName2} />
//                         </SectionLine>

//                         {/* BUYERS */}
//                         <SectionLine title="Buyers">
//                             <FieldLine label="Buyer 1" value={ebratdaData.buyerName1} />
//                             <FieldLine label="Buyer 2" value={ebratdaData.buyerName2} />
//                         </SectionLine>

//                         {/* AGREEMENT */}
//                         <FieldLine
//                             label="Agreement Being Terminated"
//                             value={ebratdaData.terminateAgreement}
//                         />

//                         {/* TERMINATION DATE */}
//                         <SectionLine title="Termination Details">
//                             <FieldLine label="Time" value={ebratdaData.terminationTime} />
//                             <FieldLine label="Date" value={ebratdaData.terminationDate} />
//                             <FieldLine label="Termination Type" value={ebratdaData.terminationType} />
//                         </SectionLine>

//                         {/* TERMS */}
//                         <FieldBlock
//                             label="Additional Terms / Conditions"
//                             value={ebratdaData.additionalTerms}
//                         />

//                         {/* SIGNED DATE */}
//                         <div className="mt-6">
//                             <FieldLine label="Signed Date" value={ebratdaData.signedDate} />
//                         </div>

//                         {/* SIGNATURES */}
//                         <h2 className="font-semibold mt-8 mb-2">Signatures</h2>

//                         <div className="grid grid-cols-2 gap-6">

//                             <SignatureLine label="Buyer 1" value={ebratdaData.buyerPrint1} />
//                             <SignatureLine label="Buyer 2" value={ebratdaData.buyerPrint2} />

//                             <SignatureLine label="Witness 1" value={ebratdaData.witnessPrint1} />
//                             <SignatureLine label="Witness 2" value={ebratdaData.witnessPrint2} />

//                             <SignatureLine label="Broker" value={ebratdaData.brokerPrint} />

//                         </div>

//                     </div>
//                 </div>
//             )}


//             {/* RPC Modal */}
//             {openRpcModal && rpcData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[98%] max-w-7xl h-[95vh] overflow-y-auto p-8 text-[12px] leading-relaxed relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenRpcModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Residential Purchase Contract
//                         </h1>

//                         {/* SELLER / BUYER */}
//                         <Section title="Parties">
//                             <Field label="Seller 1" value={rpcData.sellerName1} />
//                             <Field label="Seller 2" value={rpcData.sellerName2} />
//                             <Field label="Buyer 1" value={rpcData.buyerName1} />
//                             <Field label="Buyer 2" value={rpcData.buyerName2} />
//                         </Section>

//                         {/* PROPERTY */}
//                         <Section title="Property">
//                             <Field label="Unit #" value={rpcData.unitnumber} />
//                             <Field label="Street #" value={rpcData.streetnumber} />
//                             <Field label="Street Name" value={rpcData.streetname} />
//                             <Field label="City" value={rpcData.city} />
//                             <Field label="Postal Code" value={rpcData.postalCode} />
//                         </Section>

//                         {/* LEGAL */}
//                         <Section title="Legal Description">
//                             <Field label="Plan" value={rpcData.plan} />
//                             <Field label="Block" value={rpcData.block} />
//                             <Field label="Lot" value={rpcData.lot} />
//                             <Field label="Other" value={rpcData.legalOther} />
//                         </Section>

//                         <FieldBlock
//                             label="Unattached goods included"
//                             value={rpcData.unattachedGoods}
//                         />
//                         <FieldBlock
//                             label="Attached goods included"
//                             value={rpcData.attachedGoods}
//                         />

//                         {/* PRICE */}
//                         <Section title="Purchase Price">
//                             <Field label="Price" value={rpcData.purchasePrice} />
//                             <Field label="Completion Day" value={rpcData.completionDay} />
//                         </Section>


//                         <Section title="General Terms">
//                             <Field label="Purpose of closing this contract" value={rpcData.hidbrokerage} />
//                         </Section>


//                         {/* DEPOSITS */}
//                         <Section title="Deposits">
//                             <Field label="Trustee" value={rpcData.depositTrustee} />
//                             <Field label="Amount paid by the buyer" value={rpcData.depositAmount1} />
//                             <Field label="Method of payment" value={rpcData.depositMethod1} />
//                             <Field label="Initial Payment Time" value={rpcData.depositTime1} />
//                             <Field label="Initial Payment Date" value={rpcData.depositDate1} />

//                             <Field label="Additional Payment Amount" value={rpcData.depositAmount2} />
//                             <Field label="Method of Payment" value={rpcData.depositMethod2} />
//                             <Field label="Additional Payment Time" value={rpcData.depositTime2} />
//                             <Field label="Additional Payment Date" value={rpcData.depositDate2} />
//                         </Section>

//                         <Section title="Dower">
//                             <Field label="Provide a completed Dower Consent and Acknowledgement form part of this contract on or before" value={rpcData.altertime3} />
//                             <Field label="Date" value={rpcData.alterdate3} />
//                         </Section>

//                         {/* CONDITIONS */}
//                         <Section title="Conditions">
//                             <Field label="Required Down Payment %" value={rpcData.downPaymentPercent} />

//                             <Field label="Financing Time" value={rpcData.financingConditionTime} />
//                             <Field label="Financing Date" value={rpcData.financingConditionDay} />

//                             <Field label="Inspection Time" value={rpcData.inspectionConditionTime} />
//                             <Field label="Inspection Date" value={rpcData.inspectionConditionDay} />

//                             <Field label="Buyer Property Sale Time" value={rpcData.buyerPropertySaleTime} />
//                             <Field label="Buyer Property Sale Date" value={rpcData.buyerPropertySaleDay} />

//                             <Field label="Buyer Conditions" value={rpcData.buyerConditions} />
//                             <Field label="Deadline Time" value={rpcData.buyCondTime} />
//                             <Field label="Deadline Date" value={rpcData.buyCondDate} />

//                             <Field label="Seller Conditions" value={rpcData.sellerConditions} />
//                             <Field label="Deadline Time" value={rpcData.sellerCondTime} />
//                             <Field label="Deadline Date" value={rpcData.sellerCondDate} />
//                         </Section>

//                         {/* ATTACHMENTS */}
//                         <Section title="Attachments">
//                             <Check label="Financing Schedule" checked={rpcData.financingSchedule} />
//                             <Check label="Tenancy Schedule" checked={rpcData.tenancySchedule} />
//                             <Check label="Manufactured Home" checked={rpcData.manufacturedHomeSchedule} />
//                             <Check label="Sale of Buyer Property" checked={rpcData.saleOfBuyerPropertySchedule} />
//                             <Check label="Addendum" checked={rpcData.addendum} />
//                         </Section>

//                         {/* TERMS */}
//                         <FieldBlock label="Other Attachments" value={rpcData.otherAttachment} />

//                         <FieldBlock label="Other Terms" value={rpcData.otherTerms} />

//                         {/* BROKERAGE */}
//                         <div className="mt-4 grid grid-cols-2">
//                             <Section title="SellerBrokerage" >
//                                 <div className="flex flex-col gap-2">
//                                     <FieldLine label="Name" value={rpcData.sellerBrokerage} />
//                                     <FieldLine label="Address" value={rpcData.sellerRepAddr} />
//                                     <FieldLine label="City" value={rpcData.sellerRepCity} />
//                                     <FieldLine label="State" value={rpcData.sellerRepState} />
//                                     <FieldLine label="Postal Code" value={rpcData.sellerRepcode} />

//                                     <h2>Brokerage Represntative</h2>
//                                     <FieldLine label="Name" value={rpcData.brksellerRepName} />
//                                     <FieldLine label="Phone" value={rpcData.brksellerRepPhone} />
//                                     <FieldLine label="Fax" value={rpcData.brksellerRepFax} />
//                                     <FieldLine label="Email" value={rpcData.brksellerRepEmail} />
//                                 </div>
//                             </Section>
//                             <Section title="Buyer Brokerage" >
//                                 <div className="flex flex-col gap-2">
//                                     <FieldLine label="Name" value={rpcData.buyerBrokerage} />
//                                     <FieldLine label="Address" value={rpcData.buyerRepAddr} />
//                                     <FieldLine label="City" value={rpcData.buyerRepCity} />
//                                     <FieldLine label="State" value={rpcData.buyerRepState} />
//                                     <FieldLine label="Postal Code" value={rpcData.buyerRepcode} />

//                                     <h2>Brokerage Represntative</h2>
//                                     <FieldLine label="Name" value={rpcData.brkbuyerRepName} />
//                                     <FieldLine label="Phone" value={rpcData.brkbuyerRepPhone} />
//                                     <FieldLine label="Fax" value={rpcData.brkbuyerRepFax} />
//                                     <FieldLine label="Email" value={rpcData.brkbuyerRepEmail} />
//                                 </div>
//                             </Section>
//                         </div>


//                         <FieldBlock label="If no brokerage is authorized, enter the Seller's Authorized Representative" value={rpcData.sellerAuthorizedPerson} />


//                         <FieldBlock label="If no brokerage is authorized, enter the Buyer's Authorized Representative" value={rpcData.buyerAuthorizedPerson} />

//                         {/* OFFER */}
//                         <div className="mt-6">
//                             <Section title="Offer">
//                                 <Field label="Offer Expiry Time" value={rpcData.offerExpiryTime} />
//                                 <Field label="Offer Expiry Date" value={rpcData.offerExpiryDate} />

//                                 <Field label="Buyer 1 Signed Time" value={rpcData.buyerSignedTime1} />
//                                 <Field label="Buyer 1 Signed Date" value={rpcData.buyerSignedDate1} />
//                                 <Field label="Witness Name" value={rpcData.buyerWitnessName1} />

//                                 <Field label="Buyer 2 Signed Time" value={rpcData.buyerSignedTime2} />
//                                 <Field label="Buyer 2 Signed Date" value={rpcData.buyerSignedDate2} />
//                                 <Field label="Witness Name" value={rpcData.buyerWitnessName2} />
//                             </Section>
//                         </div>

//                         {/* ACCEPTANSE */}
//                         <div className="mt-6">
//                             <Section title="Acceptanse">
//                                 <Field label="Seller 1 Signed Time" value={rpcData.sellerSignedTime1} />
//                                 <Field label="Seller 1 Signed Date" value={rpcData.sellerSignedDate1} />
//                                 <Field label="Witness Name" value={rpcData.sellerWitnessName1} />

//                                 <Field label="Seller 2 Signed Time" value={rpcData.sellerSignedTime2} />
//                                 <Field label="Seller 2 Signed Date" value={rpcData.sellerSignedDate2} />
//                                 <Field label="Witness Name" value={rpcData.sellerWitnessName2} />
//                             </Section>
//                         </div>

//                         {/* SPOUSE  */}
//                         <div className="mt-6">
//                             <Section title="Non-Owner Spouse Signature">
//                                 <Field label="Spouse Signed Time" value={rpcData.spouseSignedTime} />
//                                 <Field label="Spouse Signed Date" value={rpcData.spouseSignedDate} />
//                                 <Field label="Spouse Name" value={rpcData.spouseName} />
//                                 <Field label="Witness Name" value={rpcData.spouseWitnessName} />
//                             </Section>
//                         </div>

//                         <h3>CONVEYANCING INFORMATION</h3>
//                         <div className="mt-4 grid grid-cols-2">
//                             <Section title="Seller Info" >
//                                 <div className="flex flex-col gap-2">
//                                     <FieldLine label="Street Number" value={rpcData.sellerRepstreetnum} />
//                                     <FieldLine label="Street" value={rpcData.sellerRepstreet} />
//                                     <FieldLine label="City" value={rpcData.sellerCity} />
//                                     <FieldLine label="State" value={rpcData.sellerState} />
//                                     <FieldLine label="Postal Code" value={rpcData.sellercode} />
//                                     <FieldLine label="Phone" value={rpcData.sellerRepphone} />
//                                     <FieldLine label="Fax" value={rpcData.sellerRepfax} />

//                                     <h2>Lawyer Info</h2>
//                                     <FieldLine label="Lawyer Name" value={rpcData.brksellerRepLName} />
//                                     <FieldLine label="Firm" value={rpcData.brksellerRepLfirm} />
//                                     <FieldLine label="Address" value={rpcData.brksellerRepLaddr} />
//                                     <FieldLine label="City" value={rpcData.brksellerRepLcity} />
//                                     <FieldLine label="State" value={rpcData.brksellerRepLstate} />
//                                     <FieldLine label="Postal Code" value={rpcData.brksellerRepLcode} />
//                                     <FieldLine label="Phone" value={rpcData.brksellerRepLPhone} />
//                                     <FieldLine label="Fax" value={rpcData.brksellerRepLFax} />
//                                     <FieldLine label="Email" value={rpcData.brksellerRepLEmail} />
//                                 </div>
//                             </Section>
//                             <Section title="Buyer Info" >
//                                 <div className="flex flex-col gap-2">
//                                     <FieldLine label="Street Number" value={rpcData.buyerRepstreetNum} />
//                                     <FieldLine label="Street" value={rpcData.buyerRepStreet} />
//                                     <FieldLine label="City" value={rpcData.buyerRepCity2} />
//                                     <FieldLine label="State" value={rpcData.buyerRepState2} />
//                                     <FieldLine label="Postal Code" value={rpcData.buyerRepcode2} />
//                                     <FieldLine label="Phone" value={rpcData.brkbuyerRepPhone} />
//                                     <FieldLine label="Fax" value={rpcData.brkbuyerRepFax} />

//                                     <h2>Lawyer Info</h2>
//                                     <FieldLine label="Lawyer Name" value={rpcData.brkbuyerRepLName} />
//                                     <FieldLine label="Firm" value={rpcData.brkbuyerRepLFirm} />
//                                     <FieldLine label="Address" value={rpcData.brkbuyerRepLAddr} />
//                                     <FieldLine label="City" value={rpcData.brkbuyerRepLCity} />
//                                     <FieldLine label="State" value={rpcData.brkbuyerRepLstate} />
//                                     <FieldLine label="Postal Code" value={rpcData.brkbuyerRepLZip} />
//                                     <FieldLine label="Phone" value={rpcData.brkbuyerRepLPhone} />
//                                     <FieldLine label="Fax" value={rpcData.brkbuyerRepLFax} />
//                                     <FieldLine label="Email" value={rpcData.brkbuyerRepLEmail} />
//                                 </div>
//                             </Section>
//                         </div>

//                     </div>
//                 </div>
//             )}

//             {/* SCSAAFA Modal */}
//             {openScsaafaModal && scsaafaData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-6xl h-[95vh] overflow-y-auto p-8 text-[13px] relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenScsaafaModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Seller Customer Status Acknowledgment & Fee Agreement
//                         </h1>

//                         <FieldLine label="Agreement Number" value={scsaafaData.agreementNumber} />

//                         {/* BROKERAGE */}
//                         <div className="mt-6">
//                             <Section title="Brokerage">
//                                 <FieldLine label="Brokerage 1" value={scsaafaData.brokerageName1} />
//                                 <FieldLine label="Brokerage 2" value={scsaafaData.brokerageName2} />
//                             </Section>
//                         </div>

//                         {/* SELLER */}
//                         <Section title="Seller">
//                             <FieldLine label="Seller 1" value={scsaafaData.sellerName1} />
//                             <FieldLine label="Seller 2" value={scsaafaData.sellerName2} />
//                         </Section>

//                         {/* PROPERTY */}
//                         <Section title="Property">
//                             <FieldLine label="Unit #" value={scsaafaData.propertyUnitNumber} />
//                             <FieldLine label="Street #" value={scsaafaData.streetNumber} />
//                             <FieldLine label="Street" value={scsaafaData.street} />
//                             <FieldLine label="City" value={scsaafaData.city} />
//                             <FieldLine label="State" value={scsaafaData.state} />
//                             <FieldLine label="Zip" value={scsaafaData.zipcode} />
//                         </Section>

//                         {/* LEGAL */}
//                         <Section title="Legal Description">
//                             <FieldLine label="Plan" value={scsaafaData.plan} />
//                             <FieldLine label="Block" value={scsaafaData.block} />
//                             <FieldLine label="Lot" value={scsaafaData.lot} />
//                             <FieldLine label="Condo Plan" value={scsaafaData.condoPlan} />
//                             <FieldLine label="Unit Number" value={scsaafaData.unitNumber} />
//                         </Section>

//                         {/* ATS */}
//                         <Section title="ATS">
//                             <FieldLine label="Meridian" value={scsaafaData.meridian} />
//                             <FieldLine label="Range" value={scsaafaData.range} />
//                             <FieldLine label="Township" value={scsaafaData.township} />
//                             <FieldLine label="Section" value={scsaafaData.section} />
//                         </Section>

//                         {/* FEES */}
//                         <Section title="Fees">
//                             <FieldLine label="Fee Amount" value={scsaafaData.feeAmount} />
//                             <FieldLine label="Days 1" value={scsaafaData.feeDays1} />
//                             <FieldLine label="Days 2" value={scsaafaData.feeDays2} />
//                         </Section>

//                         {/* DOWER */}
//                         <Section title="Dower">
//                             <FieldLine label="Married" value={scsaafaData.married} />
//                             <FieldLine label="Resided" value={scsaafaData.resided} />
//                         </Section>

//                         {/* SELLER CONTACT */}
//                         <Section title="Seller 1 Contact">
//                             <FieldLine label="Name" value={scsaafaData.seller1Name} />
//                             <FieldLine label="Street Number" value={scsaafaData.seller1Streetnum} />
//                             <FieldLine label="Street" value={scsaafaData.seller1Street} />
//                             <FieldLine label="City" value={scsaafaData.seller1City} />
//                             <FieldLine label="State" value={scsaafaData.seller1State} />
//                             <FieldLine label="Zip Code" value={scsaafaData.seller1Zipcode} />
//                             <FieldLine label="Phone" value={scsaafaData.seller1Phone} />
//                             <FieldLine label="Fax" value={scsaafaData.seller1Fax} />
//                             <FieldLine label="Email" value={scsaafaData.seller1Email} />
//                         </Section>

//                         <Section title="Seller 2 Contact">
//                             <FieldLine label="Name" value={scsaafaData.seller2Name} />
//                             <FieldLine label="Street Number" value={scsaafaData.seller2Streetnum} />
//                             <FieldLine label="Street" value={scsaafaData.seller2Street} />
//                             <FieldLine label="City" value={scsaafaData.seller2City} />
//                             <FieldLine label="State" value={scsaafaData.seller2State} />
//                             <FieldLine label="Zip Code" value={scsaafaData.seller2Zipcode} />
//                             <FieldLine label="Phone" value={scsaafaData.seller2Phone} />
//                             <FieldLine label="Fax" value={scsaafaData.seller2Fax} />
//                             <FieldLine label="Email" value={scsaafaData.seller2Email} />
//                         </Section>

//                         {/* BROKERAGE CONTACT */}
//                         <Section title="Brokerage Contact">
//                             <FieldLine label="Address" value="Diamond Realty & Associates Ltd" />
//                             <FieldLine label="Address" value={scsaafaData.brokerageAddress} />
//                             <FieldLine label="Phone" value="(403) 453-8211" />
//                             <FieldLine label="Fax" value={scsaafaData.brokerageFax} />
//                             <FieldLine label="Email" value={scsaafaData.brokerageEmail} />
//                         </Section>

//                         {/* REP */}
//                         <Section title="Representative">
//                             <FieldLine label="Name" value="Parth Brahmbhatt" />
//                             <FieldLine label="Phone" value="(403) 453-8211" />
//                             <FieldLine label="Fax" value={scsaafaData.repFax} />
//                             <FieldLine label="Email" value="brahmbhattparthj@hotmail.com" />
//                         </Section>

//                         {/* SIGNATURE */}
//                         <h2 className="font-semibold mt-8 mb-2">Signatures</h2>

//                         <FieldLine label="Signed Date" value={scsaafaData.signedDate} />

//                         <div className="grid grid-cols-2 gap-6">
//                             <SignatureLine label="Seller 1" value={scsaafaData.sellerPrint1} />
//                             <SignatureLine label="Seller 2" value={scsaafaData.sellerPrint2} />
//                             <SignatureLine label="Witness 1" value={scsaafaData.witnessPrint1} />
//                             <SignatureLine label="Witness 2" value={scsaafaData.witnessPrint2} />
//                             <SignatureLine label="Representative" value="Parth Brahmbhatt" />
//                         </div>

//                         {/* SPOUSE */}
//                         <Section title="Spouse">
//                             <FieldLine label="SpouseName" value={scsaafaData.spouseName} />
//                             <FieldLine label="Witness Name" value={scsaafaData.spouseWitnessName} />
//                         </Section>

//                     </div>
//                 </div>
//             )}


//             {/* IDMMGOL Modal */}
//             {openIdmmgolModal && idmmgolData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-5xl h-[95vh] overflow-y-auto p-8 text-[13px] relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenIdmmgolModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Illegal Drug / Marijuana Grow Operation Listing Disclosure
//                         </h1>

//                         {/* AGREEMENT */}
//                         <Section title="Agreement Info">
//                             <Field label="Agreement Number" value={idmmgolData.agreementNumber} />
//                             <Field label="Listing Contract #" value={idmmgolData.listingContractNumber} />
//                         </Section>

//                         {/* SELLERS */}
//                         <Section title="Seller(s)">
//                             <Field label="Seller 1 First Name" value={idmmgolData.sellerFirstName1} />
//                             <Field label="Seller 1 Last Name" value={idmmgolData.sellerLastName1} />
//                             <Field label="Seller 2 First Name" value={idmmgolData.sellerFirstName2} />
//                             <Field label="Seller 2 Last Name" value={idmmgolData.sellerLastName2} />
//                         </Section>

//                         {/* BROKERAGE */}
//                         <Section title="Brokerage">
//                             <Field label="Brokerage Name" value="Diamond Realty & Associates Ltd" />
//                             <Field label="Representative Name" value="Parth Brahmbhatt" />
//                         </Section>

//                         {/* PROPERTY */}
//                         <Section title="Property Address">
//                             <Field label="Street Number" value={idmmgolData.streetNum} />
//                             <Field label="Street" value={idmmgolData.street} />
//                             <Field label="Unit Number" value={idmmgolData.unitNum} />
//                             <Field label="City" value={idmmgolData.city} />
//                             <Field label="State" value={idmmgolData.state} />
//                             <Field label="Zip Code" value={idmmgolData.zipCode} />
//                         </Section>

//                         {/* LEGAL */}
//                         <Section title="Legal Description">
//                             <Field label="Plan" value={idmmgolData.plan} />
//                             <Field label="Block" value={idmmgolData.block} />
//                             <Field label="Lot / Unit" value={idmmgolData.lotUnit} />
//                         </Section>

//                         {/* SELLER SIGN */}
//                         <Section title="Seller Signatures">
//                             <Field label="Sign Date" value={idmmgolData.sellerSignDate} />

//                             <SignatureLine label="Seller 1 Print Name" value={idmmgolData.sellerPrint1} />
//                             <SignatureLine label="Seller 2 Print Name" value={idmmgolData.sellerPrint2} />

//                             <SignatureLine label="Witness 1" value={idmmgolData.witness1} />
//                             <SignatureLine label="Witness 2" value={idmmgolData.witness2} />
//                         </Section>

//                         {/* BROKER SIGN */}
//                         <Section title="Brokerage Signature">
//                             <Field label="Sign Date" value={idmmgolData.brokerageSignDate} />
//                             <SignatureLine label="Representative Print Name" value="Parth Brahmbhatt" />
//                         </Section>

//                     </div>
//                 </div>
//             )}


//             {/* ESRAA Modal */}
//             {openEsraaModal && esraaData && (
//                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

//                     <div className="bg-white w-[95%] max-w-5xl h-[95vh] overflow-y-auto p-8 text-[13px] relative shadow-xl">

//                         {/* CLOSE */}
//                         <button
//                             onClick={() => setOpenEsraaModal(false)}
//                             className="absolute top-4 right-4 text-gray-600 text-lg"
//                         >
//                             ✕
//                         </button>

//                         {/* HEADER */}
//                         <h1 className="text-center font-bold text-lg border-b pb-2 mb-4">
//                             Exclusive Seller Representation Agreement Amendment
//                         </h1>

//                         {/* AGREEMENT */}
//                         <Section title="Agreement">
//                             <Field label="Agreement Number" value={esraaData.agreementNumber} />
//                             <Field label="Listing Number" value={esraaData.listingNumber} />
//                             <Field label="Original Agreement" value={esraaData.exclusiveselleragreement} />
//                         </Section>

//                         {/* BROKERAGE */}
//                         <Section title="Brokerage">
//                             <Field label="Brokerage 1" value="Diamond Realty & Associates Ltd" />
//                             <Field label="Brokerage 2" value={esraaData.brokerageName2} />
//                         </Section>

//                         {/* SELLER */}
//                         <Section title="Seller">
//                             <Field label="Seller 1" value={esraaData.sellerName1} />
//                             <Field label="Seller 2" value={esraaData.sellerName2} />
//                         </Section>

//                         {/* PROPERTY */}
//                         <Section title="Property">
//                             <Field label="Unit Number" value={esraaData.unitNum} />
//                             <Field label="Street Number" value={esraaData.streetNum} />
//                             <Field label="Street" value={esraaData.street} />
//                             <Field label="City" value={esraaData.city} />
//                             <Field label="State" value={esraaData.state} />
//                             <Field label="Zip Code" value={esraaData.zipcode} />
//                         </Section>

//                         {/* EFFECTIVE */}
//                         <Section title="Effective Date">
//                             <Field label="Time" value={esraaData.effectiveTime} />
//                             <Field label="Date" value={esraaData.effectiveDate} />
//                         </Section>

//                         {/* END */}
//                         <Section title="End Date">
//                             <Field label="Time" value={esraaData.endTime} />
//                             <Field label="Date" value={esraaData.endDate} />
//                         </Section>

//                         {/* PRICE */}
//                         <Section title="Price">
//                             <Field label="Listing Price" value={esraaData.price} />
//                         </Section>

//                         {/* AMENDMENTS */}
//                         <FieldBlock label="Other Amendments / Terms" value={esraaData.otherAmendments} />

//                         {/* SIGNED DATE */}
//                         <div className="mt-6">
//                             <Field label="Signed Date" value={esraaData.signedDate} />
//                         </div>

//                         {/* SIGNATURES */}
//                         <h2 className="font-semibold mt-8 mb-2">Signatures</h2>

//                         <div className="grid grid-cols-2 gap-6">

//                             <SignatureLine label="Seller 1" value={esraaData.sellerPrint1} />
//                             <SignatureLine label="Seller 2" value={esraaData.sellerPrint2} />

//                             <SignatureLine label="Witness 1" value={esraaData.witnessPrint1} />
//                             <SignatureLine label="Witness 2" value={esraaData.witnessPrint2} />

//                             <SignatureLine label="Representative" value={esraaData.repPrintName} />

//                         </div>

//                     </div>
//                 </div>
//             )}

//         </div>
//     );
// }
