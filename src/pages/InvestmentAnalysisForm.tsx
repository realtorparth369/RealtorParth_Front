import React, {
    useEffect,
    useState,
} from "react";

import axios from "axios";
import toast from "react-hot-toast";

import {
    useNavigate,
} from "react-router-dom";
import SEOHead from "../components/SEOHead";
import { absoluteUrl } from "../constants/site";

interface PropertyData {
    ListingId?: string;
    ListingKey?: string;
    UnparsedAddress?: string;
    City?: string;
    StateOrProvince?: string;
    Province?: string;
    PostalCode?: string;
    ListPrice?: number;
    Price?: number;
    BedroomsTotal?: number;
    BathroomsTotalInteger?: number;
    PropertyType?: string;
    PropertySubType?: string;
    ParkingTotal?: number;
    ParkingSpaceTotal?: number;
    YearBuilt?: number;
    PublicRemarks?: string;
    LivingArea?: number;
    LivingAreaUnits?: string;
    TaxAnnualAmount?: number;
    Latitude?: number;
    Longitude?: number;
    Media?: {
        MediaURL?: string;
        MediaType?: string;
    }[];
    Photo?: {
        HighResPath?: string;
    };
    Building?: {
        Bedrooms?: number;
        BathroomTotal?: number;
        SizeInterior?: string;
        Type?: string;
    };
}

interface InvestmentInputs {
    rentPerUnit: string;
    downPayment: string;
    downPaymentAmount: string;
    mortgageRate: string;
    vacancyRate: string;
    units: string;
    pricePerDoor: string;
}

const InvestmentAnalysisForm: React.FC = () => {

    const navigate = useNavigate();
    const [mls, setMls] = useState("");
    const [loading, setLoading] = useState(false);
    const [property, setProperty] = useState<PropertyData | null>(null);
    const [selected, setSelected] = useState(false);
    const [inputs, setInputs] =
        useState<InvestmentInputs>({
            rentPerUnit: "1650",
            downPayment: "25",
            downPaymentAmount: "250000",
            mortgageRate: "6",
            vacancyRate: "5",
            units: "4",
            pricePerDoor: "0",
        });
    const API_URL = "https://realtorparth.ca";
    // PROPERTY PRICE
    const propertyPrice =
        Number(
            property?.ListPrice ||
            property?.Price ||
            0
        );

    // AUTO UPDATE DOWN PAYMENT WHEN PROPERTY CHANGES
    useEffect(() => {
        if (!propertyPrice) return;
        const percent =
            Number(
                inputs.downPayment
            );
        const amount =
            Math.round(
                (propertyPrice *
                    percent) /
                100
            );
        const units = Number(inputs.units) || 1;
        const ppd =
            Math.round(
                propertyPrice / units
            );
        setInputs((prev) => ({
            ...prev,
            downPaymentAmount:
                String(amount),

            pricePerDoor:
                ppd.toLocaleString(),
        }));
    }, [
        propertyPrice,
        inputs.downPayment,
        inputs.units,
    ]);

    const handleSearch = async () => {

        if (!mls.trim()) {

            toast.error(
                "Please enter an MLS® number"
            );

            return;
        }

        try {

            setLoading(true);

            const res =
                await axios.get(
                    `${API_URL}/api/properties/analysis/${mls}`
                );

            const propertyData =
                res.data.property;

            // PROPERTY NOT FOUND
            if (!propertyData) {

                toast.error(
                    "Property not found"
                );

                return;
            }

            // NOT IN ALBERTA
            const province =
                propertyData?.StateOrProvince ||
                propertyData?.Province ||
                "";

            if (
                province.toLowerCase() !==
                "ab" &&
                province.toLowerCase() !==
                "alberta"
            ) {

                toast.error(
                    "Only Alberta properties are supported"
                );

                return;
            }

            setProperty(propertyData);

            const units = 4;

            const propertyPrice =
                Number(
                    propertyData?.ListPrice ||
                    propertyData?.Price ||
                    0
                );

            const downPercent =
                Number(
                    inputs.downPayment
                );

            const downAmount =
                Math.round(
                    (propertyPrice *
                        downPercent) /
                    100
                );

            const ppd =
                propertyPrice
                    ? Math.round(
                        propertyPrice /
                        units
                    )
                    : 0;

            setInputs((prev) => ({
                ...prev,

                units:
                    String(units),

                downPaymentAmount:
                    String(
                        downAmount
                    ),

                pricePerDoor:
                    ppd.toLocaleString(),
            }));

            setSelected(false);

            // toast.success(
            //     "Property loaded successfully"
            // );

        } catch (err: any) {

            console.error(err);

            // API ERROR MESSAGE
            const message =
                err?.response?.data?.message;

            toast.error(
                message ||
                "Property not found or unavailable"
            );

        } finally {

            setLoading(false);
        }
    };

    // SELECT PROPERTY
    const handleSelect = () => {
        setSelected(true);
    };

    // NORMAL INPUTS
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const {
            name,
            value,
        } = e.target;

        // UNITS AUTO UPDATE PPD
        if (name === "units") {

            const units =
                Number(value) || 1;

            const ppd =
                propertyPrice
                    ? Math.round(
                        propertyPrice /
                        units
                    )
                    : 0;

            setInputs((prev) => ({
                ...prev,
                units: value,
                pricePerDoor:
                    ppd.toLocaleString(),
            }));

            return;
        }

        setInputs((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // % → $
    const handleDownPaymentPercent =
        (
            e: React.ChangeEvent<HTMLInputElement>
        ) => {

            const percent =
                e.target.value;

            const amount =
                propertyPrice
                    ? Math.round(
                        (propertyPrice *
                            Number(
                                percent || 0
                            )) /
                        100
                    )
                    : 0;

            setInputs((prev) => ({
                ...prev,

                downPayment:
                    percent,

                downPaymentAmount:
                    String(amount),
            }));
        };

    // $ → %
    const handleDownPaymentAmount =
        (
            e: React.ChangeEvent<HTMLInputElement>
        ) => {

            const amount =
                e.target.value;

            const percent =
                propertyPrice
                    ? (
                        (Number(
                            amount || 0
                        ) /
                            propertyPrice) *
                        100
                    ).toFixed(1)
                    : "0";

            setInputs((prev) => ({
                ...prev,

                downPaymentAmount:
                    amount,

                downPayment:
                    percent,
            }));
        };

    // GENERATE REPORT
    const handleGenerate = () => {

        if (!property) return;

        const params =
            new URLSearchParams({

                propertyAddress:
                    property.UnparsedAddress ||
                    "",

                city:
                    property.City || "",

                province:
                    property.StateOrProvince ||
                    property.Province ||
                    "",

                postalCode:
                    property.PostalCode ||
                    "",

                mls:
                    property.ListingId ||
                    mls,

                propertyType:
                    property.PropertyType ||
                    property.PropertySubType ||
                    property.Building
                        ?.Type ||
                    "",

                askingPrice:
                    String(
                        property.ListPrice ||
                        property.Price ||
                        ""
                    ),

                beds:
                    String(
                        property.BedroomsTotal ||
                        property.Building
                            ?.Bedrooms ||
                        ""
                    ),

                baths:
                    String(
                        property.BathroomsTotalInteger ||
                        property.Building
                            ?.BathroomTotal ||
                        ""
                    ),

                parking:
                    String(
                        property.ParkingTotal ||
                        property.ParkingSpaceTotal ||
                        ""
                    ),

                yearBuilt:
                    String(
                        property.YearBuilt ||
                        ""
                    ),

                sqft:
                    String(
                        property.LivingArea ||
                        ""
                    ),

                taxes:
                    String(
                        property.TaxAnnualAmount ||
                        ""
                    ),

                image:
                    property.Media?.[0]
                        ?.MediaURL ||
                    property.Photo
                        ?.HighResPath ||
                    "",

                description:
                    property.PublicRemarks ||
                    "",

                ...inputs,
            }).toString();

        window.open(
            `/investmentanalysis?${params}`,
            "_blank"
        );
    };



    return (
        <div className="min-h-screen bg-gradient-to-b from-[#fafaf9] to-[#f3f4f6] text-[#111827] pt-36 px-4 md:px-6 py-12 font-['DM_Sans',sans-serif]">
            <SEOHead
                title="Investment Analysis Form | Realtor Parth"
                description="Private investment analysis form for realtorparth.ca."
                url={absoluteUrl('/investanalysisform')}
                robots="noindex, nofollow"
            />

            <div className="max-w-7xl mx-auto">

                {/* HERO */}
                <div className="relative overflow-hidden rounded-[36px] border border-[#ebe7df] bg-white shadow-[0_20px_70px_rgba(15,23,42,0.06)] mb-12">

                    {/* GOLD GLOW */}
                    <div className="absolute -top-24 -right-24 w-[280px] h-[280px] rounded-full bg-[#d4af37]/10 blur-3xl" />

                    <div className="relative px-8 md:px-14 py-14 md:py-16">

                        <div className="max-w-3xl">

                            <div className="inline-flex items-center gap-2 bg-[#faf7ef] border border-[#ead9ae] rounded-full px-5 py-2 mb-6">

                                <div className="w-2 h-2 rounded-full bg-[#b98a2f]" />

                                <span className="text-[11px] uppercase tracking-[0.18em] text-[#b98a2f] font-semibold">
                                    Realtor Investment Tools
                                </span>
                            </div>

                            <h1 className="text-[52px] md:text-[72px] leading-[0.95] font-['Cormorant_Garamond',serif] text-[#111827] mb-6">
                                Investment Report
                                <br />
                                Generator
                            </h1>

                            <p className="text-[#6b7280] text-[17px] leading-[1.9] max-w-2xl">
                                Enter an MLS® number to instantly fetch
                                live Realtor.ca property data and generate
                                a luxury investment analysis report with
                                dynamic projections, cash flow modeling,
                                and professional investor insights.
                            </p>
                        </div>
                    </div>
                </div>

                {/* SEARCH CARD */}
                <div className="bg-white border border-[#ebe7df] rounded-[32px] shadow-[0_10px_40px_rgba(15,23,42,0.05)] p-6 md:p-8 mb-12">

                    <div className="flex flex-col lg:flex-row gap-5">

                        {/* INPUT */}
                        <div className="flex-1">

                            <label className="block text-[11px] uppercase tracking-[0.16em] text-[#b98a2f] mb-3">
                                MLS® Number
                            </label>

                            <div className="relative">

                                <input
                                    type="text"
                                    placeholder="Enter MLS® Number"
                                    value={mls}
                                    onChange={(e) =>
                                        setMls(
                                            e.target.value
                                        )
                                    }
                                    className="
                                w-full
                                bg-[#f9fafb]
                                border border-[#d1d5db]
                                rounded-2xl
                                px-6 py-5
                                text-[16px]
                                text-[#111827]
                                outline-none
                                transition-all
                                duration-300
                                focus:border-[#b98a2f]
                                focus:ring-4
                                focus:ring-[#b98a2f]/10
                            "
                                />

                                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9ca3af]">

                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M21 21l-4.35-4.35"
                                        />
                                        <circle
                                            cx="11"
                                            cy="11"
                                            r="6"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* BUTTON */}
                        <div className="lg:w-auto flex items-end">

                            <button
                                onClick={handleSearch}
                                disabled={loading}
                                className="
                            h-[62px]
                            px-10
                            rounded-2xl
                            bg-[#111827]
                            hover:bg-black
                            disabled:opacity-50
                            text-white
                            uppercase
                            tracking-[0.16em]
                            text-[11px]
                            font-semibold
                            transition-all
                            duration-300
                            shadow-lg
                            hover:shadow-xl
                            whitespace-nowrap
                        "
                            >
                                {loading
                                    ? "Searching..."
                                    : "Search Property"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* PROPERTY CARD */}
                {property && (

                    <div className="group relative overflow-hidden rounded-[36px] bg-white border border-[#ebe7df] shadow-[0_20px_60px_rgba(15,23,42,0.06)] hover:shadow-[0_30px_80px_rgba(15,23,42,0.10)] transition-all duration-500 mb-12">

                        {/* GOLD BAR */}
                        <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#b98a2f] via-[#d4af37] to-[#b98a2f]" />

                        <div className="grid xl:grid-cols-[440px_1fr]">

                            {/* IMAGE */}
                            <div className="relative h-[340px] xl:h-full overflow-hidden bg-[#f3f4f6]">

                                <img
                                    src={
                                        property.Media?.[0]
                                            ?.MediaURL ||
                                        property.Photo
                                            ?.HighResPath
                                    }
                                    alt="Property"
                                    className="
                                w-full h-full object-cover
                                transition-transform duration-[1400ms]
                                group-hover:scale-105
                            "
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent" />

                                {/* MLS */}
                                <div className="absolute top-6 left-6">

                                    <div className="
                                backdrop-blur-md
                                bg-white/90
                                border border-white/40
                                rounded-full
                                px-5 py-2.5
                                shadow-lg
                            ">

                                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#b98a2f] mb-1">
                                            MLS® Number
                                        </div>

                                        <div className="text-[15px] font-semibold text-[#111827]">
                                            {property.ListingId}
                                        </div>
                                    </div>
                                </div>

                                {/* PRICE */}
                                <div className="absolute bottom-6 left-6">

                                    <div className="
                                backdrop-blur-xl
                                bg-black/60
                                border border-white/10
                                rounded-2xl
                                px-6 py-4
                            ">

                                        <div className="text-[10px] uppercase tracking-[0.18em] text-white/60 mb-2">
                                            Asking Price
                                        </div>

                                        <div className="text-white text-[42px] leading-none font-['Cormorant_Garamond',serif]">
                                            $
                                            {Number(
                                                property.ListPrice ||
                                                property.Price
                                            ).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CONTENT */}
                            <div className="p-8 md:p-10 flex flex-col justify-between">

                                <div>

                                    {/* TYPE */}
                                    <div className="inline-flex items-center gap-2 bg-[#faf7ef] border border-[#ead9ae] rounded-full px-5 py-2 mb-6">

                                        <div className="w-2 h-2 rounded-full bg-[#b98a2f]" />

                                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#b98a2f] font-semibold">
                                            {property.PropertyType ||
                                                property.PropertySubType}
                                        </span>
                                    </div>

                                    {/* ADDRESS */}
                                    <h2 className="text-[44px] md:text-[58px] leading-[0.95] font-['Cormorant_Garamond',serif] text-[#111827] mb-5">
                                        {property.UnparsedAddress}
                                    </h2>

                                    {/* CITY */}
                                    <div className="flex items-center gap-3 text-[#6b7280] text-[16px] mb-8">

                                        <svg
                                            className="w-5 h-5 text-[#b98a2f]"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                                            />

                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                            />
                                        </svg>

                                        <span>
                                            {property.City},{" "}
                                            {property.StateOrProvince}
                                        </span>
                                    </div>

                                    {/* FEATURES */}
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

                                        {[
                                            {
                                                label: "Bedrooms",
                                                value:
                                                    property.BedroomsTotal ||
                                                    property.Building?.Bedrooms ||
                                                    "—",
                                            },
                                            {
                                                label: "Bathrooms",
                                                value:
                                                    property.BathroomsTotalInteger ||
                                                    property.Building?.BathroomTotal ||
                                                    "—",
                                            },
                                            {
                                                label: "Sq Ft",
                                                value:
                                                    property.LivingArea
                                                        ? Number(
                                                            property.LivingArea
                                                        ).toLocaleString()
                                                        : "—",
                                            },
                                            {
                                                label: "Year Built",
                                                value:
                                                    property.YearBuilt ||
                                                    "—",
                                            },
                                        ].map((item) => (

                                            <div
                                                key={item.label}
                                                className="bg-[#f9fafb] border border-[#ececec] rounded-2xl p-5"
                                            >

                                                <div className="text-[11px] uppercase tracking-[0.12em] text-[#9ca3af] mb-3">
                                                    {item.label}
                                                </div>

                                                <div className="text-[30px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                                    {item.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                </div>

                                {/* ACTIONS */}
                                <div className="mt-10 flex flex-col sm:flex-row gap-4">

                                    <button
                                        onClick={handleSelect}
                                        className="
                                    flex-1
                                    bg-[#111827]
                                    hover:bg-black
                                    text-white
                                    py-5
                                    rounded-2xl
                                    uppercase
                                    tracking-[0.16em]
                                    text-[11px]
                                    font-semibold
                                    transition-all
                                    duration-300
                                    shadow-lg
                                    hover:shadow-xl
                                "
                                    >
                                        Select Property
                                    </button>

                                    <button
                                        onClick={() =>
                                            navigate(`/listings/${property.ListingKey || mls}`)
                                            // navigate(`/listings/${mls}`)
                                        }
                                        className="
        px-8
        py-5
        rounded-2xl
        border border-[#d1d5db]
        text-[#111827]
        hover:bg-[#f9fafb]
        uppercase
        tracking-[0.16em]
        text-[11px]
        font-semibold
        transition-all
        duration-300
    "
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* INVESTMENT ASSUMPTIONS */}
                {selected && (

                    <div className="bg-white border border-[#ebe7df] rounded-[36px] shadow-[0_20px_60px_rgba(15,23,42,0.06)] overflow-hidden">

                        {/* TOP HEADER */}
                        <div className="relative px-8 md:px-10 py-10 border-b border-[#f1ece2] bg-gradient-to-br from-[#fffdf8] to-[#faf7ef]">

                            <div className="absolute top-0 right-0 w-[240px] h-[240px] bg-[#b98a2f]/[0.04] rounded-full blur-3xl" />

                            <div className="relative z-10">

                                <div className="inline-flex items-center gap-2 bg-white border border-[#ead9ae] rounded-full px-5 py-2 mb-6 shadow-sm">

                                    <div className="w-2 h-2 rounded-full bg-[#b98a2f]" />

                                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#b98a2f] font-semibold">
                                        Investment Assumptions
                                    </span>
                                </div>

                                <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-8">

                                    <div>

                                        <h3 className="text-[44px] md:text-[52px] leading-none font-['Cormorant_Garamond',serif] text-[#111827] mb-4">
                                            Customize Analysis
                                        </h3>

                                        <p className="text-[#6b7280] text-[15px] leading-[1.9] max-w-2xl">
                                            Adjust your investment assumptions before generating
                                            the final premium investment analysis report.
                                        </p>
                                    </div>

                                    {/* QUICK STATS */}
                                    <div className="grid grid-cols-2 gap-4 min-w-[320px]">

                                        <div className="bg-white border border-[#ebe7df] rounded-2xl p-5 shadow-sm">

                                            <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-2">
                                                Property Price
                                            </div>

                                            <div className="text-[28px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                                $
                                                {propertyPrice.toLocaleString()}
                                            </div>
                                        </div>

                                        <div className="bg-white border border-[#ebe7df] rounded-2xl p-5 shadow-sm">

                                            <div className="text-[10px] uppercase tracking-[0.14em] text-[#9ca3af] mb-2">
                                                Price / Door
                                            </div>

                                            <div className="text-[28px] leading-none font-['Cormorant_Garamond',serif] text-[#111827]">
                                                $
                                                {inputs.pricePerDoor}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BODY */}
                        <div className="p-8 md:p-10">

                            {/* SECTION TITLE */}
                            <div className="flex items-center justify-between gap-5 mb-8">

                                <div>
                                    <h4 className="text-[22px] font-semibold text-[#111827] mb-1">
                                        Financial Inputs
                                    </h4>

                                    <p className="text-[#6b7280] text-[14px]">
                                        Configure financing assumptions and rental projections.
                                    </p>
                                </div>

                                {/* <div className="hidden md:flex items-center gap-2 text-[#b98a2f] text-[12px] uppercase tracking-[0.14em] font-semibold">
                    <div className="w-2 h-2 rounded-full bg-[#b98a2f]" />
                    Live calculations enabled
                </div> */}
                            </div>

                            {/* FORM GRID */}
                            <div className="grid xl:grid-cols-2 gap-10">

                                {/* LEFT SIDE */}
                                <div className="space-y-6">

                                    {/* RENT */}
                                    <div className="bg-[#fcfcfb] border border-[#ebe7df] rounded-3xl p-6">

                                        <label className="block text-[11px] uppercase tracking-[0.14em] text-[#b98a2f] mb-4 font-semibold">
                                            Rent Per Unit / Month
                                        </label>

                                        <div className="relative">

                                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[#6b7280] text-[15px]">
                                                $
                                            </span>

                                            <input
                                                type="number"
                                                name="rentPerUnit"
                                                value={inputs.rentPerUnit}
                                                onChange={handleChange}
                                                className="
                                    w-full
                                    bg-white
                                    border border-[#d8dde5]
                                    rounded-2xl
                                    pl-10 pr-5 py-5
                                    text-[16px]
                                    font-medium
                                    text-[#111827]
                                    outline-none
                                    transition-all
                                    duration-300
                                    focus:border-[#b98a2f]
                                    focus:ring-4
                                    focus:ring-[#b98a2f]/10
                                "
                                            />
                                        </div>
                                    </div>

                                    {/* DOWN PAYMENT */}
                                    <div className="bg-[#fcfcfb] border border-[#ebe7df] rounded-3xl p-6">

                                        <div className="flex items-center justify-between mb-4">

                                            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#b98a2f] font-semibold">
                                                Down Payment
                                            </label>

                                            <div className="text-[13px] text-[#6b7280]">
                                                Auto synchronized
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                            {/* PERCENT */}
                                            <div>

                                                <div className="text-[12px] text-[#6b7280] mb-2">
                                                    Percentage
                                                </div>

                                                <div className="relative">

                                                    <input
                                                        type="number"
                                                        value={inputs.downPayment}
                                                        onChange={handleDownPaymentPercent}
                                                        className="
                                            w-full
                                            bg-white
                                            border border-[#d8dde5]
                                            rounded-2xl
                                            px-5 py-5
                                            pr-12
                                            text-[16px]
                                            font-medium
                                            text-[#111827]
                                            outline-none
                                            transition-all
                                            duration-300
                                            focus:border-[#b98a2f]
                                            focus:ring-4
                                            focus:ring-[#b98a2f]/10
                                        "
                                                    />

                                                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[#6b7280] text-[15px]">
                                                        %
                                                    </span>
                                                </div>
                                            </div>

                                            {/* AMOUNT */}
                                            <div>

                                                <div className="text-[12px] text-[#6b7280] mb-2">
                                                    Dollar Amount
                                                </div>

                                                <div className="relative">

                                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[#6b7280] text-[15px]">
                                                        $
                                                    </span>

                                                    <input
                                                        type="number"
                                                        value={inputs.downPaymentAmount}
                                                        onChange={handleDownPaymentAmount}
                                                        className="
                                            w-full
                                            bg-white
                                            border border-[#d8dde5]
                                            rounded-2xl
                                            pl-10 pr-5 py-5
                                            text-[16px]
                                            font-medium
                                            text-[#111827]
                                            outline-none
                                            transition-all
                                            duration-300
                                            focus:border-[#b98a2f]
                                            focus:ring-4
                                            focus:ring-[#b98a2f]/10
                                        "
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT SIDE */}
                                <div className="space-y-6">

                                    {[
                                        {
                                            label: "Mortgage Rate",
                                            name: "mortgageRate",
                                            suffix: "%",
                                        },
                                        {
                                            label: "Vacancy Rate",
                                            name: "vacancyRate",
                                            suffix: "%",
                                        },
                                        {
                                            label: "Number of Units",
                                            name: "units",
                                            suffix: "Units",
                                        },
                                    ].map((field) => (

                                        <div
                                            key={field.name}
                                            className="bg-[#fcfcfb] border border-[#ebe7df] rounded-3xl p-6"
                                        >

                                            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#b98a2f] mb-4 font-semibold">
                                                {field.label}
                                            </label>

                                            <div className="relative">

                                                <input
                                                    type="number"
                                                    name={field.name}
                                                    value={
                                                        inputs[
                                                        field.name as keyof InvestmentInputs
                                                        ]
                                                    }
                                                    onChange={handleChange}
                                                    className="
                                        w-full
                                        bg-white
                                        border border-[#d8dde5]
                                        rounded-2xl
                                        px-5 py-5
                                        pr-20
                                        text-[16px]
                                        font-medium
                                        text-[#111827]
                                        outline-none
                                        transition-all
                                        duration-300
                                        focus:border-[#b98a2f]
                                        focus:ring-4
                                        focus:ring-[#b98a2f]/10
                                    "
                                                />

                                                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[#6b7280] text-[14px]">
                                                    {field.suffix}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* FOOTER */}
                            <div className="mt-12 pt-8 border-t border-[#f1ece2] flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                                <div>

                                    <div className="text-[13px] text-[#6b7280] mb-2">
                                        Ready to generate your investment report?
                                    </div>

                                    <div className="text-[15px] text-[#111827] font-medium">
                                        All calculations update automatically based on your assumptions.
                                    </div>
                                </div>

                                <button
                                    onClick={handleGenerate}
                                    className="
                        bg-[#111827]
                        hover:bg-black
                        text-white
                        px-12
                        py-5
                        rounded-2xl
                        uppercase
                        tracking-[0.16em]
                        text-[11px]
                        font-semibold
                        transition-all
                        duration-300
                        shadow-[0_12px_30px_rgba(17,24,39,0.18)]
                        hover:shadow-[0_18px_40px_rgba(17,24,39,0.22)]
                        hover:-translate-y-[2px]
                    "
                                >
                                    Generate Report
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InvestmentAnalysisForm;