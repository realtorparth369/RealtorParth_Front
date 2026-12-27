import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import axios from 'axios';
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";

import {
    Chart,
    BarController,
    BarElement,
    CategoryScale,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Filler,
    Tooltip,
    Legend,
} from "chart.js";

Chart.register(
    BarController,
    BarElement,
    CategoryScale,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Filler,
    Tooltip,
    Legend
);

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
const FIXED_EXP = 18_000;
const AMO = 300;
const LETHBRIDGE_3BED_RENT = 1650;

type Scenario = "investor" | "owner";

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
const fmtC = (n: number) => {
    const abs = Math.abs(Math.round(n));

    return `${n < 0 ? "–$" : "$"}${abs.toLocaleString(
        "en-CA"
    )}`;
};

const calcAds = (
    principal: number,
    annualRate: number
) => {
    if (annualRate === 0) return 0;

    const r = annualRate / 12 / 100;

    return (
        principal *
        ((r * Math.pow(1 + r, AMO)) /
            (Math.pow(1 + r, AMO) - 1)) *
        12
    );
};

// ─────────────────────────────────────────────────────────────
// SUB COMPONENTS
// ─────────────────────────────────────────────────────────────
// const SectionLabel: React.FC<{
//     children: React.ReactNode;
// }> = ({ children }) => (
//     <div className="flex items-center gap-4 mb-6 text-[11px] uppercase tracking-[0.18em] text-amber-400">
//         {children}

//         <div className="flex-1 h-px bg-amber-900/25" />
//     </div>
// );
const SectionLabel: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <div className="flex items-center gap-4 mb-6">

        <span className="
            text-[11px]
            uppercase
            tracking-[0.18em]
            text-amber-400
            font-semibold
            whitespace-nowrap
        ">
            {children}
        </span>

        <div className="
            flex-1
            h-[1px]
            bg-gradient-to-r
            from-amber-400/60
            via-amber-300/20
            to-transparent
        " />
    </div>
);

const PanelHead: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => (
    <div className="bg-[#131f40]/90 px-5 py-[18px] border-b border-amber-900/20 text-[12px] uppercase tracking-[0.16em] text-amber-400">
        {children}
    </div>
);

interface LineRowProps {
    label: string;
    value: string;
    labelBold?: boolean;
    valueColor?: string;
    mt?: string;
}

const LineRow: React.FC<LineRowProps> = ({
    label,
    value,
    labelBold,
    valueColor = "text-[#f5f0e8]",
    mt = "",
}) => (
    <div
        className={`flex items-center justify-between gap-4 py-3.5 border-b border-amber-900/10 last:border-b-0 ${mt}`}
    >
        {/* <span
            className={`text-[15px] ${labelBold
                ? "text-[#f5f0e8] font-semibold"
                : "text-[#f5f0e8]/58"
                }`}
        >
            {label}
        </span> */}
        <span
            className={`text-[15px] ${labelBold
                ? "text-[#111827] font-semibold"
                : "text-[#6b7280]"
                }`}
        >
            {label}
        </span>

        <span
            className={`font-semibold text-[15px] ${valueColor}`}
        >
            {value}
        </span>
    </div>
);

interface SliderGroupProps {
    label: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (v: number) => void;
    displayValue: string;
    hintLeft: string;
    hintCenter?: {
        label: string;
        className?: string;
    };
    hintRight: string;
}

const SliderGroup: React.FC<SliderGroupProps> = ({
    label,
    min,
    max,
    step,
    value,
    onChange,
    displayValue,
    hintLeft,
    hintCenter,
    hintRight,
}) => (
    <div className="mb-7">

        <div className="flex justify-between mb-3.5">
            <span className="text-[#f5f0e8]/62 text-[15px]">
                {label}
            </span>

            <span className="text-amber-400 text-[16px] font-semibold">
                {displayValue}
            </span>
        </div>

        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) =>
                onChange(Number(e.target.value))
            }
            className="
                w-full h-[2px]
                appearance-none
                bg-amber-900/30
                outline-none
                cursor-pointer

                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-[14px]
                [&::-webkit-slider-thumb]:h-[14px]
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-amber-400
                [&::-webkit-slider-thumb]:border-2
                [&::-webkit-slider-thumb]:border-[#071427]
                [&::-webkit-slider-thumb]:shadow-[0_0_0_2px_#c9a55a]
            "
        />

        <div className="mt-3 flex justify-between text-[12px] text-[#f5f0e8]/42">

            <span>{hintLeft}</span>

            {hintCenter && (
                <span
                    className={
                        hintCenter.className ??
                        "text-amber-400"
                    }
                >
                    {hintCenter.label}
                </span>
            )}

            <span>{hintRight}</span>
        </div>
    </div>
);

interface BreakEvenBoxProps {
    title: string;
    value: string;
    note: string;
    valueClass?: string;
}

const BreakEvenBox: React.FC<
    BreakEvenBoxProps
> = ({
    title,
    value,
    note,
    valueClass = "text-amber-400",
}) => (
        <div className="border-t border-amber-900/25 pt-5 mt-5">

            <div className="text-[#f5f0e8]/34 uppercase tracking-[0.12em] text-[11px] mb-4">
                {title}
            </div>

            <div
                className={`text-[42px] font-['Cormorant_Garamond',serif] leading-none ${valueClass}`}
            >
                {value}
            </div>

            <div className="mt-3 text-[#f5f0e8]/48 text-[13px]">
                {note}
            </div>
        </div>
    );

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
const InvestmentAnalysis: React.FC = () => {

    const [searchParams] =
        useSearchParams();

    // ─────────────────────────────────────────────────────────
    // DYNAMIC PROPERTY DATA
    // ─────────────────────────────────────────────────────────
    const PRICE =
        Number(
            searchParams.get("askingPrice")
        ) || 500000;

    const propertyAddress =
        searchParams.get(
            "propertyAddress"
        ) || "Airdrie property";

    const city =
        searchParams.get("city") ||
        "Airdrie";

    const province =
        searchParams.get("province") ||
        "AB";

    const postalCode =
        searchParams.get("postalCode") ||
        "";

    const mls =
        searchParams.get("mls") ||
        "";

    const propertyType =
        searchParams.get(
            "propertyType"
        ) || "Fourplex";

    const beds =
        searchParams.get("beds") || "3";

    const baths =
        searchParams.get("baths") || "2";

    const parking =
        searchParams.get("parking") || "6";

    const units =
        Number(
            searchParams.get("units")
        ) || 4;

    const yearBuilt =
        searchParams.get(
            "yearBuilt"
        ) || "2003";

    const sqft =
        searchParams.get("sqft") || "";

    // ─────────────────────────────────────────────────────────
    // STATE
    // ─────────────────────────────────────────────────────────
    const [scenario, setScenario] =
        useState<Scenario>("investor");

    const [rent, setRent] = useState(
        Number(
            searchParams.get(
                "rentPerUnit"
            )
        ) || 1650
    );

    const [downPct, setDownPct] =
        useState(
            Number(
                searchParams.get(
                    "downPayment"
                )
            ) || 25
        );

    const [rate, setRate] = useState(
        Number(
            searchParams.get(
                "mortgageRate"
            )
        ) || 6
    );

    const [vacPct, setVacPct] =
        useState(
            Number(
                searchParams.get(
                    "vacancyRate"
                )
            ) || 5
        );

    // ─────────────────────────────────────────────────────────
    // REFS
    // ─────────────────────────────────────────────────────────
    const rentChartRef =
        useRef<HTMLCanvasElement | null>(
            null
        );

    const appreciationChartRef =
        useRef<HTMLCanvasElement | null>(
            null
        );

    const equityChartRef =
        useRef<HTMLCanvasElement | null>(
            null
        );

    const isOO =
        scenario === "owner";

    const API_URL = "https://realtorparth.ca";
    // ─────────────────────────────────────────────────────────
    // FONTS
    // ─────────────────────────────────────────────────────────
    useEffect(() => {

        const l1 =
            document.createElement("link");

        l1.rel = "preconnect";
        l1.href =
            "https://fonts.googleapis.com";

        const l2 =
            document.createElement("link");

        l2.rel = "preconnect";
        l2.href =
            "https://fonts.gstatic.com";

        l2.crossOrigin = "true";

        const l3 =
            document.createElement("link");

        l3.href =
            "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=DM+Sans:wght@300;400;500;700&display=swap";

        l3.rel = "stylesheet";

        document.head.append(
            l1,
            l2,
            l3
        );

        return () => {
            [l1, l2, l3].forEach((l) =>
                document.head.removeChild(l)
            );
        };

    }, []);

    // ─────────────────────────────────────────────────────────
    // CALCULATIONS
    // ─────────────────────────────────────────────────────────

    const calculations = useMemo(() => {

        // dynamic unit count
        const totalUnits =
            Number(
                searchParams.get("units")
            ) || 4;

        // owner occupied logic
        const rentableUnits =
            isOO
                ? Math.max(
                    totalUnits - 1,
                    1
                )
                : totalUnits;

        // down payment
        const dp =
            (PRICE * downPct) / 100;

        // loan amount
        const loanAmt =
            PRICE - dp;

        // annual debt service
        const ads = calcAds(
            loanAmt,
            rate
        );

        // monthly mortgage
        const monthlyMortgage =
            ads / 12;

        // gross potential rent
        const gpr =
            rent *
            rentableUnits *
            12;

        // vacancy
        const vacLoss =
            (gpr * vacPct) / 100;

        // effective gross income
        const egi =
            gpr - vacLoss;

        // management fee
        const mgmt =
            isOO
                ? 0
                : egi * 0.08;

        // expenses
        const totalExp =
            FIXED_EXP + mgmt;

        // NOI
        const noi =
            egi - totalExp;

        // cap rate
        const cap =
            (noi / PRICE) * 100;

        // GRM
        const grm =
            PRICE /
            (
                rent *
                totalUnits *
                12
            );

        // cash flow
        const cf =
            noi - ads;

        // cash-on-cash
        const coc =
            dp > 0
                ? (cf / dp) * 100
                : 0;

        // DSCR
        const dscr =
            ads > 0
                ? noi / ads
                : 999;

        // break-even rent
        const breakEvenRent =
            isOO
                ? Math.ceil(
                    (
                        (
                            ads +
                            FIXED_EXP
                        ) /
                        (
                            1 -
                            vacPct / 100
                        )
                    ) /
                    (
                        rentableUnits * 12
                    )
                )

                : Math.ceil(
                    (
                        (
                            (
                                ads +
                                FIXED_EXP
                            ) / 0.92
                        ) /
                        (
                            1 -
                            vacPct / 100
                        )
                    ) /
                    (
                        totalUnits * 12
                    )
                );

        // monthly income
        const monthlyRentalIncome =
            egi / 12;

        // mortgage coverage
        const coverPct =
            monthlyMortgage > 0
                ? Math.min(
                    100,
                    (
                        monthlyRentalIncome /
                        monthlyMortgage
                    ) * 100
                )
                : 100;

        // shortfall
        const monthlyShortfall =
            Math.max(
                0,
                -cf / 12
            );

        // rent comparison
        const saving =
            LETHBRIDGE_3BED_RENT -
            monthlyShortfall;

        return {
            totalUnits,
            rentableUnits,

            dp,
            loanAmt,
            ads,
            monthlyMortgage,

            gpr,
            vacLoss,
            egi,
            mgmt,
            totalExp,
            noi,

            cap,
            grm,
            cf,
            coc,
            dscr,

            breakEvenRent,

            monthlyRentalIncome,
            coverPct,
            monthlyShortfall,
            saving,
        };

    }, [
        PRICE,
        rent,
        downPct,
        rate,
        vacPct,
        isOO,
        searchParams,
    ]);

    // ─────────────────────────────────────────────────────────
    // CHARTS
    // ─────────────────────────────────────────────────────────

    useEffect(() => {

        // GLOBAL CHART STYLING
        Chart.defaults.color = "#6b7280";

        Chart.defaults.font.family =
            "'DM Sans', sans-serif";

        Chart.defaults.borderColor =
            "rgba(17,24,39,0.08)";

        // RENT CHART
        const rentChart =
            new Chart(
                rentChartRef.current!,
                {
                    type: "bar",

                    data: {
                        labels: [
                            "1-bedroom",
                            "2-bedroom",
                            "3-bedroom",
                        ],

                        datasets: [
                            {
                                data: [
                                    14.6,
                                    10.7,
                                    24,
                                ],

                                backgroundColor: [
                                    "#d4a547",
                                    "#c9982f",
                                    "#b98a2f",
                                ],

                                borderRadius: 8,
                            },
                        ],
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,

                        plugins: {
                            legend: {
                                display: false,
                            },

                            tooltip: {
                                backgroundColor:
                                    "#111827",

                                titleColor:
                                    "#ffffff",

                                bodyColor:
                                    "#ffffff",

                                borderColor:
                                    "#e5e7eb",

                                borderWidth: 1,
                            },
                        },

                        scales: {
                            x: {
                                grid: {
                                    display: false,
                                },

                                ticks: {
                                    color: "#6b7280",
                                },
                            },

                            y: {
                                grid: {
                                    color:
                                        "rgba(17,24,39,0.06)",
                                },

                                ticks: {
                                    color: "#6b7280",

                                    callback: (
                                        v
                                    ) => `${v}%`,
                                },
                            },
                        },
                    },
                }
            );

        // APPRECIATION CHART
        const appreciationChart =
            new Chart(
                appreciationChartRef.current!,
                {
                    type: "bar",

                    data: {
                        labels: [
                            "1-year",
                            "5-year",
                        ],

                        datasets: [
                            {
                                data: [
                                    8.99,
                                    43.82,
                                ],

                                backgroundColor: [
                                    "#d4a547",
                                    "#b98a2f",
                                ],

                                borderRadius: 8,
                            },
                        ],
                    },

                    options: {
                        responsive: true,
                        maintainAspectRatio: false,

                        plugins: {
                            legend: {
                                display: false,
                            },

                            tooltip: {
                                backgroundColor:
                                    "#111827",

                                titleColor:
                                    "#ffffff",

                                bodyColor:
                                    "#ffffff",

                                borderColor:
                                    "#e5e7eb",

                                borderWidth: 1,
                            },
                        },

                        scales: {
                            x: {
                                grid: {
                                    display: false,
                                },

                                ticks: {
                                    color: "#6b7280",
                                },
                            },

                            y: {
                                grid: {
                                    color:
                                        "rgba(17,24,39,0.06)",
                                },

                                ticks: {
                                    color: "#6b7280",

                                    callback: (
                                        v
                                    ) => `${v}%`,
                                },
                            },
                        },
                    },
                }
            );

        // EQUITY CHART
        const years = [
            0, 1, 2, 3, 4, 5,
        ];

        const purchasePrice =
            PRICE;

        const dp0 =
            downPct / 100;

        const rate0 =
            rate / 100 / 12;

        const loan0 =
            purchasePrice *
            (1 - dp0);

        const outstandingBalance =
            (months: number) =>
                loan0 *
                ((Math.pow(
                    1 + rate0,
                    AMO
                ) -
                    Math.pow(
                        1 + rate0,
                        months
                    )) /
                    (Math.pow(
                        1 + rate0,
                        AMO
                    ) -
                        1));

        const values =
            years.map((y) =>
                Math.round(
                    purchasePrice *
                    Math.pow(
                        1.07,
                        y
                    )
                )
            );

        const equities =
            years.map((y) =>
                Math.round(
                    values[y] -
                    outstandingBalance(
                        y * 12
                    )
                )
            );

        const equityChart =
            new Chart(
                equityChartRef.current!,
                {
                    type: "line",

                    data: {
                        labels:
                            years.map(
                                (y) =>
                                    y === 0
                                        ? "Today"
                                        : `Year ${y}`
                            ),

                        datasets: [
                            {
                                label:
                                    "Property Value",

                                data: values,

                                borderColor:
                                    "#b98a2f",

                                backgroundColor:
                                    "rgba(185,138,47,0.08)",

                                fill: true,

                                tension: 0.4,

                                borderWidth: 3,

                                pointBackgroundColor:
                                    "#b98a2f",

                                pointRadius: 4,
                            },

                            {
                                label:
                                    "Equity",

                                data: equities,

                                borderColor:
                                    "#10b981",

                                backgroundColor:
                                    "rgba(16,185,129,0.08)",

                                fill: true,

                                tension: 0.4,

                                borderDash: [
                                    6, 6,
                                ],

                                borderWidth: 3,

                                pointBackgroundColor:
                                    "#10b981",

                                pointRadius: 4,
                            },
                        ],
                    },

                    options: {
                        responsive: true,

                        maintainAspectRatio:
                            false,

                        plugins: {
                            // legend: {
                            //     labels: {
                            //         color:
                            //             "#6b7280",
                            //     },
                            // },
                            legend: {
                                display: false,
                            },

                            tooltip: {
                                backgroundColor:
                                    "#111827",

                                titleColor:
                                    "#ffffff",

                                bodyColor:
                                    "#ffffff",

                                borderColor:
                                    "#e5e7eb",

                                borderWidth: 1,
                            },
                        },

                        scales: {
                            x: {
                                grid: {
                                    display: false,
                                },

                                ticks: {
                                    color:
                                        "#6b7280",
                                },
                            },

                            y: {
                                grid: {
                                    color:
                                        "rgba(17,24,39,0.06)",
                                },

                                ticks: {
                                    color:
                                        "#6b7280",

                                    callback: (
                                        v
                                    ) =>
                                        `$${(
                                            Number(
                                                v
                                            ) / 1000
                                        ).toFixed(
                                            0
                                        )}K`,
                                },
                            },
                        },
                    },
                }
            );

        return () => {

            rentChart.destroy();

            appreciationChart.destroy();

            equityChart.destroy();
        };

    }, [
        PRICE,
        downPct,
        rate,
    ]);

    // ─────────────────────────────────────────────────────────
    // COLORS
    // ─────────────────────────────────────────────────────────
    const capColor =
        calculations.cap >= 6
            ? "text-emerald-400"
            : calculations.cap >= 5
                ? "text-amber-400"
                : "text-red-400";

    const cfColor =
        calculations.cf >= 0
            ? "text-emerald-400"
            : calculations.cf > -5000
                ? "text-amber-400"
                : "text-red-400";

    const cocColor =
        calculations.coc >= 5
            ? "text-emerald-400"
            : calculations.coc >= 0
                ? "text-amber-400"
                : "text-red-400";

    const dscrColor =
        calculations.dscr >= 1.2
            ? "text-emerald-400"
            : calculations.dscr >= 1
                ? "text-amber-400"
                : "text-red-400";

    const cfPositive =
        calculations.cf >= 0;




    const handleShare = async () => {

        try {

            const res =
                await axios.post(
                    `${API_URL}/api/share/create-share`,
                    {
                        reportUrl:
                            `https://realtorparth.ca${location.pathname}${location.search}`
                    }
                );

            const shortUrl =
                res.data.shortUrl;

            // SHARE
            if (navigator.share) {

                await navigator.share({
                    title:
                        "Investment Analysis Report",

                    text:
                        `Investment analysis for ${propertyAddress}`,

                    url: shortUrl,
                });

            } else {

                // FALLBACK COPY
                await navigator.clipboard.writeText(
                    shortUrl
                );

                toast.success(
                    "Sharable link copied to clipboard"
                );
            }

            // SUCCESS TOAST
            toast.success(
                "Sharable link created • expires in 7 days",
                {
                    duration: 5000,
                }
            );

        } catch (err) {

            console.error(err);

            toast.error(
                "Failed to share report"
            );
        }
    };


    // ── render ─────────────────────────────────────────────────────────────────
    return (
        <div
            className="
        min-h-screen
        font-['DM_Sans',sans-serif]
        text-[#111827]
        leading-[1.65]
        relative
        overflow-hidden
        bg-[##F9FAFB]
    "
            style={{
                background: `
            radial-gradient(
                circle at top right,
                rgba(185,138,47,0.08),
                transparent 30%
            ),
            linear-gradient(
                to bottom,
                #fdfcf9 0%,
                #F9FAFB 40%,
                #f5f7fa 100%
            )
        `,
            }}
        >
            {/* Watermark */}
            <div
                className="fixed bottom-10 -right-8 text-[82px] font-['Cormorant_Garamond',serif]
          text-amber-400/[0.03] pointer-events-none -rotate-12 select-none z-0 whitespace-nowrap"
            >
                The Real Estate Realist
            </div>

            {/* ── HEADER ── */}
            <header
                className="
        sticky
        top-0
        z-50
        border-b
        border-[#e7dcc3]
        backdrop-blur-[14px]
        bg-[rgba(249,250,251,0.92)]
    "
            >
                <div
                    className="
            max-w-[1120px]
            mx-auto
            px-4
            sm:px-6
            lg:px-8
            min-h-[78px]
            sm:min-h-[82px]
            flex
            items-center
            justify-between
            gap-4
        "
                >

                    {/* LEFT */}
                    <a
                        href="https://realtorparth.ca"
                        target="_blank"
                        rel="noreferrer"
                        className="
                flex
                items-center
                gap-3
                sm:gap-4
                no-underline
                min-w-0
            "
                    >

                        {/* IMAGE */}
                        <div
                            className="
                    w-[44px]
                    h-[44px]
                    sm:w-[50px]
                    sm:h-[50px]
                    rounded-full
                    overflow-hidden
                    border
                    border-[#d9c59a]
                    bg-[#f8f6f1]
                    shadow-sm
                    flex-shrink-0
                "
                        >
                            <img
                                src="parth_black_suite-removebg-preview.png"
                                alt="Parth Brahmbhatt"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* TEXT */}
                        <div className="min-w-0">

                            <span
                                className="
                        block
                        text-[17px]
                        sm:text-[20px]
                        font-['Cormorant_Garamond',serif]
                        text-[#111827]
                        leading-[1.05]
                        truncate
                    "
                            >
                                Parth Brahmbhatt
                            </span>

                            <span
                                className="
                        block
                        text-[9px]
                        sm:text-[10px]
                        uppercase
                        tracking-[0.14em]
                        sm:tracking-[0.16em]
                        text-[#b98a2f]
                        mt-[3px]
                        sm:mt-[4px]
                        font-semibold
                        whitespace-nowrap
                    "
                            >
                                REALTOR® · Diamond Realty
                            </span>
                        </div>
                    </a>

                    {/* BUTTON */}
                    <a
                        href="https://realtorparth.ca"
                        target="_blank"
                        rel="noreferrer"
                        className="
                no-underline
                px-4
                sm:px-6
                py-2.5
                sm:py-3
                rounded-full
                border
                border-[#e7dcc3]
                bg-white
                text-[#b98a2f]
                text-[9px]
                sm:text-[11px]
                uppercase
                tracking-[0.12em]
                sm:tracking-[0.14em]
                font-semibold
                transition-all
                duration-300
                hover:bg-[#faf7ef]
                hover:border-[#d9c59a]
                hover:shadow-sm
                whitespace-nowrap
                flex-shrink-0
            "
                    >
                        <span className="hidden sm:inline">
                            Book a Consultation
                        </span>

                        <span className="sm:hidden">
                            Consult
                        </span>
                    </a>
                </div>
            </header>


            {/* ── HERO ── */}

            <section className="px-4 sm:px-6 lg:px-8 pt-[110px] sm:pt-[120px] lg:pt-[78px] pb-14 lg:pb-16 border-b border-[#e7dcc3] bg-[#F9FAFB]">

                <div
                    className="
            max-w-[1120px]
            mx-auto
            grid
            grid-cols-1
            xl:grid-cols-[1fr_auto]
            gap-10
            xl:gap-12
            items-start
            xl:items-end
        "
                >

                    {/* LEFT */}
                    <div className="min-w-0">

                        {/* LABEL */}
                        <div
                            className="
                    inline-flex
                    items-center
                    gap-2
                    bg-[#faf7ef]
                    border
                    border-[#ead9ae]
                    rounded-full
                    px-4
                    sm:px-5
                    py-2
                    mb-5
                    max-w-full
                "
                        >

                            <div className="w-2 h-2 rounded-full bg-[#b98a2f] flex-shrink-0" />

                            <span
                                className="
                        text-[10px]
                        sm:text-[11px]
                        tracking-[0.16em]
                        text-[#b98a2f]
                        uppercase
                        font-semibold
                        whitespace-nowrap
                    "
                            >
                                Investment Analysis Report
                            </span>
                        </div>

                        {/* TITLE */}
                        <h1
                            className="
                    font-['Cormorant_Garamond',serif]
                    font-medium
                    leading-[1.02]
                    text-[#111827]
                    mb-5
                    break-words
                "
                            style={{
                                fontSize:
                                    "clamp(34px, 7vw, 64px)",
                            }}
                        >
                            {propertyAddress}

                            <br />

                            <span className="text-[#4b5563]">
                                {city}, {province}{" "}
                                {postalCode}
                            </span>
                        </h1>

                        {/* META */}
                        <p
                            className="
                    text-[#6b7280]
                    mb-8
                    text-[14px]
                    sm:text-[15px]
                    leading-[1.8]
                "
                        >

                            {propertyType}

                            {mls && (
                                <>
                                    {" "}
                                    · MLS® {mls}
                                </>
                            )}

                            {yearBuilt && (
                                <>
                                    {" "}
                                    · Built{" "}
                                    {yearBuilt}
                                </>
                            )}

                            {sqft && (
                                <>
                                    {" "}
                                    · {sqft} SqFt
                                </>
                            )}
                        </p>

                        {/* TAGS */}
                        <div className="flex flex-wrap gap-3">

                            {beds && (
                                <span
                                    className="
                            bg-[#f8f6f1]
                            border
                            border-[#e7d6af]
                            text-[#b98a2f]
                            px-4
                            py-2
                            rounded-full
                            text-[10px]
                            sm:text-[11px]
                            tracking-[0.12em]
                            uppercase
                            font-semibold
                        "
                                >
                                    {beds} Beds
                                </span>
                            )}

                            {baths && (
                                <span
                                    className="
                            bg-[#f8f6f1]
                            border
                            border-[#e7d6af]
                            text-[#b98a2f]
                            px-4
                            py-2
                            rounded-full
                            text-[10px]
                            sm:text-[11px]
                            tracking-[0.12em]
                            uppercase
                            font-semibold
                        "
                                >
                                    {baths} Baths
                                </span>
                            )}

                            {parking && (
                                <span
                                    className="
                            bg-[#f8f6f1]
                            border
                            border-[#e7d6af]
                            text-[#b98a2f]
                            px-4
                            py-2
                            rounded-full
                            text-[10px]
                            sm:text-[11px]
                            tracking-[0.12em]
                            uppercase
                            font-semibold
                        "
                                >
                                    {parking} Parking
                                </span>
                            )}

                            {propertyType && (
                                <span
                                    className="
                            bg-[#f8f6f1]
                            border
                            border-[#e7d6af]
                            text-[#b98a2f]
                            px-4
                            py-2
                            rounded-full
                            text-[10px]
                            sm:text-[11px]
                            tracking-[0.12em]
                            uppercase
                            font-semibold
                        "
                                >
                                    {propertyType}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div
                        className="
                bg-white
                border
                border-[#ebe7df]
                rounded-[30px]
                px-6
                sm:px-8
                lg:px-10
                py-7
                sm:py-8
                lg:py-9
                shadow-[0_20px_60px_rgba(15,23,42,0.06)]
                w-full
                xl:w-auto
                xl:min-w-[320px]
            "
                    >

                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#9ca3af] mb-3">
                            Asking Price
                        </p>

                        <p
                            className="
                    leading-none
                    font-['Cormorant_Garamond',serif]
                    text-[#111827]
                    break-words
                "
                            style={{
                                fontSize:
                                    "clamp(42px, 8vw, 64px)",
                            }}
                        >
                            $
                            {PRICE.toLocaleString(
                                "en-CA"
                            )}
                        </p>

                        <div className="mt-6 pt-6 border-t border-[#f1f1f1]">

                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#9ca3af] mb-2">
                                Investment Snapshot
                            </p>

                            <p className="text-[#b98a2f] text-[14px] sm:text-[15px] font-medium leading-[1.7]">

                                {Number(beds) > 0
                                    ? `$${Math.round(
                                        PRICE /
                                        Number(beds)
                                    ).toLocaleString()} per bedroom`
                                    : "Premium Investment Opportunity"}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── MAIN ── */}
            <main className="max-w-[1120px] mx-auto px-8 py-[60px] pb-[90px] relative z-10">

                {/* KEY METRICS */}
                <SectionLabel>Key Metrics</SectionLabel>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 mb-16">

                    {[
                        {
                            label: "Cap Rate",
                            value: `${calculations.cap.toFixed(1)}%`,
                            color: capColor,
                            note: "Market avg ~5–6%",
                        },
                        {
                            label: "Net Operating Income",
                            value: fmtC(calculations.noi),
                            color: "text-[#111827]",
                            note: "Annual NOI after expenses",
                        },
                        {
                            label: "Annual Cash Flow",
                            value: fmtC(calculations.cf),
                            color: cfColor,
                            note: `At ${downPct}% down · ${rate.toFixed(2)}% rate`,
                        },
                        {
                            label: "Cash-on-Cash Return",
                            value: `${calculations.coc.toFixed(1)}%`,
                            color: cocColor,
                            note: "Return on invested equity",
                        },
                        {
                            label: "Debt Service Coverage",
                            value: calculations.dscr.toFixed(2),
                            color: dscrColor,
                            note: "Lenders typically require ≥ 1.20",
                        },
                        {
                            label: "Gross Rent Multiplier",
                            value: `${calculations.grm.toFixed(1)}×`,
                            color: "text-[#111827]",
                            note: "Purchase price ÷ gross rent",
                        },
                    ].map((s, i) => (

                        <div
                            key={i}
                            className="
                group
                relative
                overflow-hidden
                bg-white
                border
                border-[#ebe7df]
                rounded-[30px]
                p-8
                shadow-[0_20px_60px_rgba(15,23,42,0.05)]
                hover:shadow-[0_25px_70px_rgba(15,23,42,0.08)]
                transition-all
                duration-300
            "
                        >

                            {/* TOP ACCENT */}
                            <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#b98a2f] to-[#e7d6af]" />

                            {/* LABEL */}
                            <div className="text-[11px] uppercase tracking-[0.18em] text-[#9ca3af] mb-5 font-semibold">
                                {s.label}
                            </div>

                            {/* VALUE */}
                            <div
                                className={`
                    text-[44px]
                    leading-none
                    font-['Cormorant_Garamond',serif]
                    mb-5
                    ${s.color}
                `}
                            >
                                {s.value}
                            </div>

                            {/* NOTE */}
                            <div className="flex items-start gap-3">

                                <div className="w-2 h-2 rounded-full bg-[#b98a2f] mt-[7px] flex-shrink-0" />

                                <p className="text-[#6b7280] text-[14px] leading-[1.7]">
                                    {s.note}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* SCENARIO TOGGLE */}
                <div className="flex mb-[34px] gap-4 flex-wrap">

                    {[
                        {
                            id: "investor" as Scenario,
                            icon: "◢",
                            label: `Full Investment (${units} units rented)`,
                        },
                        {
                            id: "owner" as Scenario,
                            icon: "⌂",
                            label: `Owner-Occupied (live in 1, rent ${Math.max(
                                units - 1,
                                1
                            )})`,
                        },
                    ].map((s) => (

                        <button
                            key={s.id}
                            onClick={() => setScenario(s.id)}
                            className={`
                flex items-center gap-2.5
                border
                px-[22px]
                py-[13px]
                rounded-2xl
                text-[14px]
                cursor-pointer
                transition-all
                duration-200

                ${scenario === s.id
                                    ? `
                        bg-[#111827]
                        border-[#111827]
                        text-white
                        shadow-[0_10px_30px_rgba(17,24,39,0.12)]
                    `
                                    : `
                        bg-white
                        border-[#e5e7eb]
                        text-[#6b7280]
                        hover:border-[#b98a2f]
                        hover:text-[#111827]
                    `
                                }
            `}
                        >

                            <span
                                className={`
                    ${scenario === s.id
                                        ? "text-[#d4a547]"
                                        : "text-[#b98a2f]"
                                    }
                `}
                            >
                                {s.icon}
                            </span>

                            {s.label}
                        </button>
                    ))}
                </div>

                {/* TWO COLUMN */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 mb-14">

                    {/* LEFT — income & expenses */}
                    <div className="min-w-0">

                        <SectionLabel>
                            Income &amp; Expenses
                        </SectionLabel>

                        <div
                            className="
            bg-white
            border
            border-[#ebe7df]
            rounded-[24px]
            sm:rounded-[28px]
            lg:rounded-[32px]
            overflow-hidden
            shadow-[0_20px_60px_rgba(15,23,42,0.06)]
        "
                        >

                            <PanelHead>
                                Annual proforma —{" "}
                                {isOO
                                    ? "owner-occupied"
                                    : "full investment"}
                            </PanelHead>

                            <div className="p-5 sm:p-6 lg:p-8 text-[#111827]">

                                <LineRow
                                    label={`Gross potential rent (${isOO ? "3" : "4"} units)`}
                                    value={fmtC(calculations.gpr)}
                                    valueColor="text-[#b98a2f]"
                                />

                                <LineRow
                                    label="Less vacancy allowance"
                                    value={`–${fmtC(calculations.vacLoss)}`}
                                    valueColor="text-red-500"
                                />

                                <LineRow
                                    label="Effective gross income"
                                    value={fmtC(calculations.egi)}
                                    valueColor="text-[#b98a2f]"
                                />

                                <LineRow
                                    label="Property taxes (est.)"
                                    value="–$8,000"
                                    valueColor="text-red-500"
                                />

                                <LineRow
                                    label="Insurance (est.)"
                                    value="–$4,000"
                                    valueColor="text-red-500"
                                />

                                <LineRow
                                    label="Maintenance & repairs (est.)"
                                    value="–$6,000"
                                    valueColor="text-red-500"
                                />

                                <LineRow
                                    label="Property management (8%)"
                                    value={
                                        isOO
                                            ? "$0"
                                            : `–${fmtC(calculations.mgmt)}`
                                    }
                                    valueColor={
                                        isOO
                                            ? "text-[#111827]"
                                            : "text-red-500"
                                    }
                                />

                                <LineRow
                                    label="Net operating income"
                                    value={fmtC(calculations.noi)}
                                    labelBold
                                    valueColor="text-[#b98a2f]"
                                    mt="pt-1"
                                />

                                <LineRow
                                    label="Annual debt service"
                                    value={`–${fmtC(calculations.ads)}`}
                                    valueColor="text-red-500"
                                    mt="mt-3"
                                />

                                {/* CASH FLOW */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 pb-4">

                                    <span className="text-[15px] text-[#111827] font-semibold">

                                        {isOO
                                            ? "Annual out-of-pocket"
                                            : "Annual cash flow"}
                                    </span>

                                    <div className="flex flex-wrap items-center gap-3">

                                        <span
                                            className={`px-3 py-1.5 rounded-full text-[10px] tracking-[0.14em] border font-semibold

                        ${cfPositive
                                                    ? "text-emerald-600 border-emerald-200 bg-emerald-50"
                                                    : isOO &&
                                                        calculations.cf > -800 * 12
                                                        ? "text-[#b98a2f] border-[#ead9ae] bg-[#faf7ef]"
                                                        : "text-red-500 border-red-200 bg-red-50"
                                                }
                    `}
                                        >

                                            {isOO
                                                ? cfPositive
                                                    ? "SURPLUS"
                                                    : calculations.cf >
                                                        -800 * 12
                                                        ? "LOW COST"
                                                        : "OUT-OF-POCKET"
                                                : cfPositive
                                                    ? "POSITIVE"
                                                    : calculations.cf >
                                                        -5000
                                                        ? "MARGINAL"
                                                        : "NEGATIVE"}
                                        </span>

                                        <span
                                            className={`text-[20px] sm:text-[22px] font-['Cormorant_Garamond',serif]

                        ${cfPositive
                                                    ? "text-emerald-600"
                                                    : isOO &&
                                                        calculations.cf > -800 * 12
                                                        ? "text-[#b98a2f]"
                                                        : "text-red-500"
                                                }
                    `}
                                        >
                                            {fmtC(calculations.cf)}
                                        </span>
                                    </div>
                                </div>

                                {/* PROGRESS BAR */}
                                <div className="w-full h-2 bg-[#eef1f5] overflow-hidden rounded-full">

                                    <div
                                        className={`
                        h-full
                        rounded-full
                        transition-all
                        duration-500

                        ${cfPositive
                                                ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                                                : isOO &&
                                                    calculations.cf > -800 * 12
                                                    ? "bg-gradient-to-r from-[#d4a547] to-[#b98a2f]"
                                                    : "bg-gradient-to-r from-red-400 to-red-500"
                                            }
                    `}
                                        style={{
                                            width: isOO
                                                ? cfPositive
                                                    ? "88%"
                                                    : calculations.cf >
                                                        -800 * 12
                                                        ? "78%"
                                                        : "100%"
                                                : cfPositive
                                                    ? "72%"
                                                    : calculations.cf >
                                                        -5000
                                                        ? "64%"
                                                        : "57%",
                                        }}
                                    />
                                </div>

                                {/* OWNER OCCUPIED */}
                                {isOO && (

                                    <div
                                        className="
                        mt-8
                        border
                        border-[#ead9ae]
                        bg-[#faf7ef]
                        rounded-[20px]
                        sm:rounded-[24px]
                        p-5
                        sm:p-6
                    "
                                    >

                                        <div className="text-[12px] uppercase tracking-[0.14em] text-[#b98a2f] mb-5 font-semibold">
                                            Owner-occupier perspective
                                        </div>

                                        {[
                                            {
                                                label:
                                                    "Monthly mortgage payment",

                                                val: `–$${Math.round(
                                                    calculations.monthlyMortgage
                                                ).toLocaleString()}/mo`,

                                                cls: "text-red-500",
                                            },

                                            {
                                                label:
                                                    "Monthly rental income (3 units)",

                                                val: `+$${Math.round(
                                                    calculations.monthlyRentalIncome
                                                ).toLocaleString()}/mo`,

                                                cls: "text-emerald-600",
                                            },

                                            {
                                                label:
                                                    "Monthly out-of-pocket",

                                                val:
                                                    calculations.cf >= 0
                                                        ? `+$${Math.round(
                                                            calculations.cf / 12
                                                        ).toLocaleString()}/mo surplus`
                                                        : `–$${Math.round(
                                                            Math.abs(
                                                                calculations.cf
                                                            ) / 12
                                                        ).toLocaleString()}/mo`,

                                                cls:
                                                    calculations.cf >= 0
                                                        ? "text-emerald-600"
                                                        : "text-red-500",
                                            },

                                            {
                                                label:
                                                    "Tenants cover % of mortgage",

                                                val: `${Math.round(
                                                    calculations.coverPct
                                                )}% of mortgage covered`,

                                                cls: "text-[#b98a2f]",
                                            },

                                            {
                                                label:
                                                    "vs. renting a 3-bed in Airdrie",

                                                val:
                                                    calculations.saving > 0
                                                        ? `Save ~$${Math.round(
                                                            calculations.saving
                                                        ).toLocaleString()}/mo vs renting`
                                                        : `~$${Math.round(
                                                            Math.abs(
                                                                calculations.saving
                                                            )
                                                        ).toLocaleString()}/mo more than renting`,

                                                cls:
                                                    calculations.saving > 0
                                                        ? "text-red-500"
                                                        : "text-emerald-600",
                                            },

                                            {
                                                label:
                                                    "Owner-occ. mortgage rate advantage",

                                                val:
                                                    "~0.5–1% lower rate possible",

                                                cls: "text-[#b98a2f]",
                                            },
                                        ].map((row) => (

                                            <div
                                                key={row.label}
                                                className="
                                flex
                                flex-col
                                sm:flex-row
                                sm:items-center
                                justify-between
                                gap-2
                                sm:gap-5
                                py-3
                                border-b
                                border-[#eadfca]
                                last:border-b-0
                            "
                                            >

                                                <span className="text-[13px] text-[#6b7280]">
                                                    {row.label}
                                                </span>

                                                <strong
                                                    className={`text-[13px] font-semibold sm:text-right ${row.cls}`}
                                                >
                                                    {row.val}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT — sliders */}

                    <div className="min-w-0">

                        <SectionLabel>
                            Adjust Assumptions
                        </SectionLabel>

                        <div
                            className="
            bg-white
            border
            border-[#ebe7df]
            rounded-[24px]
            sm:rounded-[28px]
            lg:rounded-[32px]
            overflow-hidden
            shadow-[0_20px_60px_rgba(15,23,42,0.06)]
        "
                        >

                            <PanelHead>
                                Interactive calculator
                            </PanelHead>

                            <div className="p-5 sm:p-6 lg:p-8">

                                <SliderGroup
                                    label="Rent per unit / month"
                                    min={1000}
                                    max={2000}
                                    step={25}
                                    value={rent}
                                    onChange={setRent}
                                    displayValue={`$${rent.toLocaleString()}`}
                                    hintLeft="$1,000"
                                    hintCenter={{
                                        label:
                                            "▲ CMHC avg $1,682",
                                        className:
                                            "text-[#b98a2f]",
                                    }}
                                    hintRight="$2,000"
                                />

                                <SliderGroup
                                    label="Down payment"
                                    min={0}
                                    max={50}
                                    step={5}
                                    value={downPct}
                                    onChange={setDownPct}
                                    displayValue={`${downPct}% · $${Math.round(
                                        (PRICE * downPct) / 100
                                    ).toLocaleString()}`}
                                    hintLeft="0%"
                                    hintRight="50%"
                                />

                                <SliderGroup
                                    label="Mortgage rate"
                                    min={2}
                                    max={8}
                                    step={0.25}
                                    value={rate}
                                    onChange={setRate}
                                    displayValue={`${rate.toFixed(
                                        2
                                    )}%`}
                                    hintLeft="2.00%"
                                    hintRight="8.00%"
                                />

                                <SliderGroup
                                    label="Vacancy rate"
                                    min={2}
                                    max={12}
                                    step={1}
                                    value={vacPct}
                                    onChange={setVacPct}
                                    displayValue={`${vacPct}%`}
                                    hintLeft="2%"
                                    hintRight="12%"
                                />

                                <BreakEvenBox
                                    title="Break-even rent to achieve positive cash flow"
                                    value={`$${calculations.breakEvenRent.toLocaleString()}/unit/mo`}
                                    note="at current down payment & rate assumptions"
                                />

                                <BreakEvenBox
                                    title="Break-even purchase price at $1,650/unit/mo"
                                    value="~$870,000"
                                    note="suggested negotiation floor for cash flow neutrality"
                                    valueClass="text-[#111827]"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* MARKET CONTEXT */}
                <SectionLabel>
                    {city} market context
                </SectionLabel>

                <div className="grid lg:grid-cols-2 gap-10 mb-14">

                    {/* RENTAL GROWTH */}
                    <div className="bg-white border border-[#ebe7df] rounded-[32px] overflow-hidden shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                        <PanelHead>
                            Rental rate growth — {city}
                        </PanelHead>

                        <div className="p-8">

                            <div className="relative w-full h-[240px]">
                                <canvas ref={rentChartRef} />
                            </div>

                            <div className="mt-6 flex flex-wrap gap-3">

                                <div className="bg-[#faf7ef] border border-[#ead9ae] px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.12em] text-[#b98a2f] font-semibold">
                                    {units} Units
                                </div>

                                <div className="bg-[#faf7ef] border border-[#ead9ae] px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.12em] text-[#b98a2f] font-semibold">
                                    {beds} Bed Units
                                </div>

                                <div className="bg-[#faf7ef] border border-[#ead9ae] px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.12em] text-[#b98a2f] font-semibold">
                                    Rent: ${Number(rent).toLocaleString()}/mo
                                </div>
                            </div>

                            <p className="mt-[22px] text-[14px] leading-[1.9] text-[#6b7280]">

                                Rental demand in{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    {city}
                                </span>{" "}

                                continues to remain stable for{" "}
                                {beds}-bedroom rental inventory.

                                Based on the current projected rent of{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    ${Number(rent).toLocaleString()}/month
                                </span>{" "}

                                across{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    {units} units
                                </span>,

                                this property demonstrates strong
                                long-term rental positioning for an
                                income-focused investor.
                            </p>
                        </div>
                    </div>

                    {/* APPRECIATION */}
                    <div className="bg-white border border-[#ebe7df] rounded-[32px] overflow-hidden shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                        <PanelHead>
                            Property value appreciation
                        </PanelHead>

                        <div className="p-8">

                            <div className="relative w-full h-[240px]">
                                <canvas ref={appreciationChartRef} />
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-4">

                                <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                    <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                        Current Asking
                                    </div>

                                    <div className="text-[32px] font-['Cormorant_Garamond',serif] text-[#b98a2f] leading-none">
                                        ${PRICE.toLocaleString()}
                                    </div>
                                </div>

                                <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                    <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                        Price Per Door
                                    </div>

                                    <div className="text-[32px] font-['Cormorant_Garamond',serif] text-[#111827] leading-none">
                                        $
                                        {Math.round(
                                            PRICE / Number(units)
                                        ).toLocaleString()}
                                    </div>
                                </div>
                            </div>

                            <p className="mt-[22px] text-[14px] leading-[1.9] text-[#6b7280]">

                                Historical appreciation trends in{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    {city}, {province}
                                </span>{" "}

                                suggest continued long-term upside
                                potential for well-located multi-family
                                properties.

                                At an asking price of{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    ${PRICE.toLocaleString()}
                                </span>,

                                this asset may provide both equity
                                growth and rental income expansion
                                over time.
                            </p>
                        </div>
                    </div>
                </div>

                {/* EQUITY PROJECTION */}
                <SectionLabel>
                    5-year equity projection
                </SectionLabel>

                <div className="bg-white border border-[#ebe7df] rounded-[32px] overflow-hidden mb-14 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                    <PanelHead>
                        Estimated equity at sale
                        (assuming 7% annual appreciation)
                    </PanelHead>

                    <div className="p-8">

                        <div className="grid md:grid-cols-3 gap-4 mb-8">

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Purchase Price
                                </div>

                                <div className="text-[34px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                    ${PRICE.toLocaleString()}
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Estimated Appreciation
                                </div>

                                <div className="text-[34px] leading-none font-['Cormorant_Garamond',serif] text-[#b98a2f]">
                                    7% / year
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    5-Year Strategy
                                </div>

                                <div className="text-[34px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                    Long-Term Hold
                                </div>
                            </div>
                        </div>

                        {/* CHART */}
                        <div className="relative w-full h-[320px] bg-[#fcfcfc] border border-[#ebe7df] rounded-[26px] p-5">
                            <canvas ref={equityChartRef} />
                        </div>

                        {/* FOOTER TEXT */}
                        <p className="mt-[24px] text-[14px] leading-[1.9] text-[#6b7280]">

                            This projection illustrates estimated equity
                            growth assuming a conservative annual appreciation
                            rate of{" "}

                            <span className="text-[#b98a2f] font-medium">
                                7%
                            </span>.

                            Equity is calculated using projected property
                            appreciation combined with mortgage principal
                            paydown over time.

                            While market conditions can vary,
                            well-positioned multi-family assets in{" "}

                            <span className="text-[#b98a2f] font-medium">
                                {city}
                            </span>{" "}

                            may continue benefiting from long-term demand,
                            population growth, and rental supply constraints.
                        </p>
                    </div>
                </div>

                {/* VERDICT */}
                <SectionLabel>
                    Investment verdict
                </SectionLabel>

                <div className="bg-white border border-[#ebe7df] rounded-[32px] overflow-hidden mb-14 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                    <div className="px-8 pt-8 pb-5 border-b border-[#f1ece2]">

                        <div className="inline-flex items-center gap-2 bg-[#faf7ef] border border-[#ead9ae] rounded-full px-4 py-2 mb-5">

                            <div className="w-2 h-2 rounded-full bg-[#b98a2f]" />

                            <span className="text-[11px] uppercase tracking-[0.18em] text-[#b98a2f] font-semibold">
                                Professional Assessment
                            </span>
                        </div>

                        <h2 className="text-[44px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                            Our assessment —
                            {" "}
                            {propertyAddress}
                        </h2>
                    </div>

                    <div className="p-8">

                        {/* TOP SUMMARY */}
                        <div className="grid md:grid-cols-3 gap-5 mb-10">

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Investment Style
                                </div>

                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                    Appreciation
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Market Position
                                </div>

                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#b98a2f]">
                                    Multi-Family
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Cash Flow Status
                                </div>

                                <div
                                    className={`text-[30px] leading-none font-['Cormorant_Garamond',serif]
                    ${cfPositive
                                            ? "text-emerald-500"
                                            : "text-red-500"
                                        }`}
                                >
                                    {cfPositive
                                        ? "Positive"
                                        : "Negative"}
                                </div>
                            </div>
                        </div>

                        {/* STRENGTHS + CONCERNS */}
                        <div className="grid lg:grid-cols-2 gap-8 mb-10">

                            {[
                                {
                                    title: "Strengths",
                                    titleColor: "text-emerald-500",
                                    bg: "bg-emerald-50",
                                    border: "border-emerald-100",
                                    marker: "+",
                                    markerColor: "text-emerald-500",

                                    items: [
                                        "Turn-key multi-family asset with strong long-term rental positioning",
                                        "Separately metered utilities reduce landlord operating exposure",
                                        `${beds}-bedroom rental inventory remains in demand across ${city}`,
                                        "Opportunity to optimize future rents toward market levels",
                                        `${city} continues showing strong population and rental growth`,
                                        "Off-street parking and functional layout improve tenant retention",
                                        "Long-term appreciation potential supports equity accumulation",
                                    ],
                                },

                                {
                                    title: "Concerns",
                                    titleColor: "text-red-500",
                                    bg: "bg-red-50",
                                    border: "border-red-100",
                                    marker: "–",
                                    markerColor: "text-red-500",

                                    items: [
                                        "Current financing environment pressures near-term cash flow",
                                        "Debt coverage may fall below ideal lender thresholds",
                                        "Price per door remains elevated relative to some competing inventory",
                                        "Vacancy or tenant turnover could temporarily impact returns",
                                        "Operating expenses may increase over time with inflation",
                                        "Strong performance depends on maintaining market-level rents",
                                    ],
                                },
                            ].map((col) => (

                                <div
                                    key={col.title}
                                    className={`border ${col.border} ${col.bg} rounded-[26px] p-7`}
                                >

                                    <div
                                        className={`uppercase tracking-[0.16em] text-[12px] mb-6 font-semibold ${col.titleColor}`}
                                    >
                                        {col.title}
                                    </div>

                                    <ul className="list-none p-0 m-0 space-y-4">

                                        {col.items.map((item) => (

                                            <li
                                                key={item}
                                                className="relative pl-6 text-[14px] leading-[1.9] text-[#4b5563]"
                                            >

                                                <span
                                                    className={`absolute left-0 top-0 font-semibold ${col.markerColor}`}
                                                >
                                                    {col.marker}
                                                </span>

                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        {/* BOTTOM LINE */}
                        <div className="border border-[#ebe7df] rounded-[28px] p-7 bg-[#fafafa]">

                            <div className="text-[11px] uppercase tracking-[0.16em] text-[#b98a2f] mb-4">
                                Bottom Line
                            </div>

                            <p className="text-[15px] leading-[2] text-[#4b5563]">

                                This property appears best suited for an investor focused on{" "}

                                <span className="text-[#111827] font-semibold">
                                    long-term appreciation and equity growth
                                </span>{" "}

                                rather than immediate aggressive cash flow.

                                Based on the current assumptions,
                                the asset may require moderate monthly support
                                under conventional financing terms,
                                particularly at today’s interest rates.

                                However, continued rental demand in{" "}

                                <span className="text-[#b98a2f] font-semibold">
                                    {city}
                                </span>{" "}

                                combined with future rent growth,
                                mortgage paydown,
                                and appreciation potential could improve
                                long-term overall returns significantly.

                                Investors should verify current lease amounts,
                                operating expenses,
                                and tenant turnover opportunities before final acquisition decisions.
                            </p>
                        </div>
                    </div>
                </div>


                {/* DUE DILIGENCE */}
                <SectionLabel>
                    Due diligence checklist
                </SectionLabel>

                <div className="bg-white border border-[#ebe7df] rounded-[32px] overflow-hidden mb-14 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                    <PanelHead>
                        Questions to ask the listing agent
                    </PanelHead>

                    <div className="p-8">

                        {/* TOP INFO */}
                        <div className="grid md:grid-cols-3 gap-4 mb-8">

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Property Type
                                </div>

                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                    {propertyType}
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    Market
                                </div>

                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#b98a2f]">
                                    {city}
                                </div>
                            </div>

                            <div className="border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]">

                                <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-3">
                                    MLS® Reference
                                </div>

                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                    {mls}
                                </div>
                            </div>
                        </div>

                        {/* CHECKLIST */}
                        <div className="grid md:grid-cols-2 gap-5">

                            {[
                                "Current monthly rents for all occupied units",
                                "Reason and duration for any current vacancy",
                                "Lease expiry dates and tenant renewal history",
                                "Actual annual property tax and utility costs",
                                "Recent repairs, renovations, or deferred maintenance",
                                "Roof, furnace, plumbing, and electrical condition",
                                "Tenant payment history or arrears concerns",
                                "Historical vacancy trends in the building",
                                "Insurance claims or prior property damage",
                                "Any planned condo, zoning, or municipal changes",
                            ].map((item, index) => (

                                <div
                                    key={item}
                                    className="flex items-start gap-4 border border-[#ebe7df] rounded-[22px] p-5 bg-[#fafafa]"
                                >

                                    <div className="w-8 h-8 rounded-full bg-[#faf7ef] border border-[#ead9ae] flex items-center justify-center flex-shrink-0">

                                        <span className="text-[11px] font-semibold text-[#b98a2f]">
                                            {index + 1}
                                        </span>
                                    </div>

                                    <div className="text-[14px] leading-[1.9] text-[#4b5563]">
                                        {item}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* FOOTER */}
                        <div className="mt-8 border border-[#ebe7df] rounded-[24px] p-6 bg-[#fafafa]">

                            <div className="text-[11px] uppercase tracking-[0.16em] text-[#b98a2f] mb-4">
                                Why this matters
                            </div>

                            <p className="text-[14px] leading-[2] text-[#6b7280]">

                                Performing thorough due diligence before submitting
                                an offer can significantly reduce investment risk.

                                Reviewing lease agreements,
                                operating expenses,
                                tenant quality,
                                maintenance history,
                                and vacancy trends provides a clearer understanding
                                of the property's true income potential and long-term stability.

                                For multi-family investments in{" "}

                                <span className="text-[#b98a2f] font-medium">
                                    {city}
                                </span>,

                                verifying actual rent rolls and expense statements
                                is especially important when evaluating projected returns.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* ── FOOTER ── */}

            <footer className="bg-white border border-[#ebe7df] rounded-[36px] overflow-hidden shadow-[0_20px_60px_rgba(15,23,42,0.06)]">

                {/* TOP */}
                <div className="max-w-[1120px] mx-auto p-8 md:p-10">

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">

                        {/* LEFT */}
                        <div className="flex items-center gap-6">

                            <div className="w-[82px] h-[82px] rounded-full overflow-hidden border-4 border-[#f3e4bf] shadow-md flex-shrink-0 bg-[#fafafa]">

                                <img
                                    src="parth_black_suite-removebg-preview.png"
                                    alt="Parth Brahmbhatt"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div>

                                <div className="text-[34px] leading-none font-['Cormorant_Garamond',serif] text-[#111827] mb-2">
                                    Parth Brahmbhatt
                                </div>

                                <div className="text-[#b98a2f] text-[14px] mb-3">
                                    REALTOR® · Diamond Realty & Associates Ltd. · Airdrie & Calgary
                                </div>

                                <a
                                    href="https://realtorparth.ca"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#6b7280] text-[14px] no-underline hover:text-[#111827] transition-colors"
                                >
                                    realtorparth.ca
                                </a>
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="flex flex-col sm:flex-row gap-4">

                            <a
                                href="https://realtorparth.ca"
                                target="_blank"
                                rel="noreferrer"
                                className="
                        no-underline
                        px-8
                        py-4
                        rounded-2xl
                        bg-[#111827]
                        hover:bg-black
                        text-white
                        uppercase
                        tracking-[0.16em]
                        text-[11px]
                        font-semibold
                        transition-all
                        duration-300
                        text-center
                        shadow-lg
                    "
                            >
                                Work With Parth
                            </a>

                            <button
                                onClick={handleShare}
                                className="
        px-8
        py-4
        rounded-2xl
        border border-[#d1d5db]
        bg-white
        hover:bg-[#fafafa]
        text-[#111827]
        uppercase
        tracking-[0.16em]
        text-[11px]
        font-semibold
        transition-all
        duration-300
        cursor-pointer
    "
                            >
                                Share This Report
                            </button>
                        </div>
                    </div>
                </div>

                {/* DISCLAIMER */}
                <div className="border-t border-[#ebe7df] bg-[#fafafa]">

                    <div className="max-w-[1120px] mx-auto px-8 md:px-10 py-7">

                        <div className="text-[11px] uppercase tracking-[0.16em] text-[#b98a2f] mb-4">
                            Disclaimer
                        </div>

                        <p className="text-[13px] leading-[2] text-[#6b7280]">

                            This report was prepared by{" "}

                            <span className="text-[#111827] font-medium">
                                Parth Brahmbhatt, REALTOR®
                            </span>{" "}

                            using publicly available market data,
                            estimated financial assumptions,
                            and projected investment performance models.

                            All figures,
                            rental projections,
                            appreciation estimates,
                            financing assumptions,
                            and operating costs are illustrative only
                            and should not be considered financial,
                            legal,
                            accounting,
                            or investment advice.

                            Buyers and investors should independently verify
                            all information and consult licensed professionals
                            before making any purchasing or financing decisions.

                            REALTOR®,
                            REALTORS®,
                            and the REALTOR® logo are trademarks
                            controlled by CREA.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default InvestmentAnalysis;
