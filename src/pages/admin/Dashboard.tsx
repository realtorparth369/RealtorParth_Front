import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";

import axios from 'axios';
import {
    Users,
    Home,
    FileText,
    TrendingUp,
    Mail,
    MessageCircleQuestion,
    ArrowRight,
    Activity,
    CircleDot,
    RefreshCw,
} from 'lucide-react';
// import { seedBlogs } from '../../utils/seedBlogs';

const API_URL = 'https://realtorparth.ca';
const OFFICE_KEY = '282923';

interface ActivityItem {
    type: 'Blog' | 'Listing' | 'FAQ' | 'Lead';
    text: string;
    date: string;
}

interface CountryStat {
    country: string;
    countryCode: string;
    visitors: number;
}

interface DeviceStat {
    device: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown';
    visitors: number;
}

interface VisitorStat {
    date: string;
    visitors: number;
}

export default function Dashboard() {
    const navigate = useNavigate();
    /* ================= STATE ================= */
    const [loading, setLoading] = useState(true);
    const [totalListings, setTotalListings] = useState(0);
    const [totalBlogs, setTotalBlogs] = useState(0);
    const [totalFaqs, setTotalFaqs] = useState(0);
    const [totalSubscribers, setTotalSubscribers] = useState(0);
    const [subscriberStatus, setSubscriberStatus] = useState<'Live' | 'Down'>('Live');
    const [leadStatus, setLeadStatus] = useState<'Live' | 'Down'>('Live');

    const [totalLeads, setTotalLeads] = useState(0);
    const [recentLeads, setRecentLeads] = useState<any[]>([]);
    const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
    const [dbStatus, setDbStatus] = useState<'Connected' | 'Down'>('Connected');
    const [marketApiStatus, setMarketApiStatus] = useState<'Live' | 'Down'>('Live');
    const [blogApiStatus, setBlogApiStatus] = useState<'Live' | 'Down'>('Live');
    const [lastUpdated, setLastUpdated] = useState('');
    const [activeSubscribers, setActiveSubscribers] = useState(0);
    const [unsubscribedSubscribers, setUnsubscribedSubscribers] = useState(0);
    const [publishedBlogs, setPublishedBlogs] = useState(0);
    const [draftBlogs, setDraftBlogs] = useState(0);
    const [selectedListings, setSelectedListings] = useState(0);
    const [showVisitorsModal, setShowVisitorsModal] = useState(false);
    // const [visitorStats, setVisitorStats] = useState([]);
    const [visitorSummary, setVisitorSummary] = useState<any>(null);
    const [visitorStats, setVisitorStats] = useState<VisitorStat[]>([]);

    const [topCountries, setTopCountries] = useState<CountryStat[]>([]);
    const [deviceStats, setDeviceStats] = useState<DeviceStat[]>([]);


    const getCountryFlag = (countryCode: string): string => {
        if (!countryCode || countryCode === 'UN') {
            return '🌐';
        }

        return countryCode
            .toUpperCase()
            .split('')
            .map((char) =>
                String.fromCodePoint(
                    127397 + char.charCodeAt(0)
                )
            )
            .join('');
    };
 
    const fetchDashboardData = async () => {
    try {
        setLoading(true);

        const [
            listingRes,
            blogRes,
            faqRes,
            leadRes,
            subscriberRes,
            analyticsRes,
            analyticsSummaryRes,
        ] = await Promise.all([
            // ================= LISTINGS =================
            axios.get(
                `${API_URL}/api/properties/office/admin/${OFFICE_KEY}`,
                {
                    timeout: 30000,
                }
            ),

            // ================= BLOGS =================
            axios.get(
                `${API_URL}/api/blogging/dashboard-stats`,
                {
                    timeout: 10000,
                }
            ),

            // ================= FAQS =================
            axios.get(
                `${API_URL}/api/faqs/dashboard-stats`,
                {
                    timeout: 10000,
                }
            ),

            // ================= LEADS =================
            axios.get(
                `${API_URL}/api/contact/dashboard-stats`,
                {
                    timeout: 10000,
                }
            ),

            // ================= SUBSCRIBERS =================
            axios.get(
                `${API_URL}/api/subscribe/dashboard-stats`,
                {
                    timeout: 10000,
                }
            ),

            // ================= MONTHLY VISITORS =================
            axios.get(
                `${API_URL}/api/analytics/dashboard-monthly-visitors`,
                {
                    timeout: 10000,
                }
            ),

            // ================= ANALYTICS SUMMARY =================
            axios.get(
                `${API_URL}/api/analytics/dashboard-summary`,
                {
                    timeout: 10000,
                }
            ),
        ]);

        /* =====================================================
           LISTINGS
        ===================================================== */

        const listingsArray =
            listingRes.data?.properties?.results ||
            listingRes.data?.properties ||
            [];

        console.log(
            "✅ Dashboard Listings:",
            listingsArray.length
        );

        setTotalListings(
            listingsArray.length
        );

        const selectedProps =
            listingsArray.filter(
                (listing: any) =>
                    listing.isSelected === true
            ).length;

        console.log(
            "✅ Selected Listings:",
            selectedProps
        );

        setSelectedListings(
            selectedProps
        );

        setMarketApiStatus("Live");


        /* =====================================================
           BLOGS
        ===================================================== */

        let recentBlogs: any[] = [];

        if (blogRes.data) {

            const blogData =
                blogRes.data;

            setTotalBlogs(
                blogData.totalBlogs ??
                blogData.total ??
                0
            );

            setPublishedBlogs(
                blogData.publishedBlogs ??
                blogData.published ??
                0
            );

            setDraftBlogs(
                blogData.draftBlogs ??
                blogData.drafts ??
                0
            );

            recentBlogs =
                blogData.recentBlogs || [];

            setBlogApiStatus("Live");
        }


        /* =====================================================
           FAQS
        ===================================================== */

        let recentFaqs: any[] = [];

        if (faqRes.data) {

            const faqData =
                faqRes.data;

            setTotalFaqs(
                faqData.totalFaqs ??
                faqData.total ??
                0
            );

            recentFaqs =
                faqData.recentFaqs || [];
        }


        /* =====================================================
           LEADS
        ===================================================== */

        let activityLeads: any[] = [];

        if (leadRes.data) {

            const leadData =
                leadRes.data;

            setTotalLeads(
                leadData.totalLeads ??
                leadData.total ??
                0
            );

            const recentLeadsData =
                leadData.recentLeads || [];

            activityLeads =
                leadData.activityLeads ||
                recentLeadsData ||
                [];

            setRecentLeads(
                recentLeadsData
            );

            setLeadStatus("Live");
        }


        /* =====================================================
           SUBSCRIBERS
        ===================================================== */

        if (subscriberRes.data) {

            const subscriberData =
                subscriberRes.data;

            setTotalSubscribers(
                subscriberData.totalSubscribers ??
                subscriberData.total ??
                0
            );

            setActiveSubscribers(
                subscriberData.activeSubscribers ??
                subscriberData.active ??
                0
            );

            setUnsubscribedSubscribers(
                subscriberData.unsubscribedSubscribers ??
                subscriberData.unsubscribed ??
                0
            );

            setSubscriberStatus("Live");
        }


        /* =====================================================
           MONTHLY VISITORS
        ===================================================== */

        const monthlyVisitors =
            analyticsRes.data?.data || [];

        setVisitorStats(
            monthlyVisitors.map(
                (item: any) => ({
                    date: item._id,
                    visitors: item.visitors,
                })
            )
        );


        /* =====================================================
           ANALYTICS SUMMARY
        ===================================================== */

        const analyticsSummary =
            analyticsSummaryRes.data?.data ||
            {};

        setVisitorSummary(
            analyticsSummary
        );

        setTopCountries(
            analyticsSummary.topCountries ||
            []
        );

        setDeviceStats(
            analyticsSummary.devices ||
            []);


        /* =====================================================
           RECENT ACTIVITY
        ===================================================== */

        const latestBlogs: ActivityItem[] =
            recentBlogs
                .slice(0, 2)
                .map((blog: any) => ({
                    type: "Blog",
                    text:
                        `New blog published: ${blog.title}`,
                    date:
                        blog.createdAt ||
                        new Date().toISOString(),
                }));


        const latestListings: ActivityItem[] =
            listingsArray
                .slice(0, 2)
                .map((listing: any) => ({
                    type: "Listing",
                    text:
                        `New listing added: ${
                            listing.UnparsedAddress ||
                            "Property"
                        }`,
                    date:
                        listing.ListingContractDate ||
                        new Date().toISOString(),
                }));


        const latestFaqs: ActivityItem[] =
            recentFaqs
                .slice(0, 2)
                .map((faq: any) => ({
                    type: "FAQ",
                    text:
                        `FAQ updated: ${faq.question}`,
                    date:
                        faq.updatedAt ||
                        faq.createdAt ||
                        new Date().toISOString(),
                }));


        const latestLeads: ActivityItem[] =
            activityLeads
                .slice(0, 2)
                .map((lead: any) => ({
                    type: "Lead",
                    text:
                        `New lead from ${lead.email}`,
                    date:
                        lead.createdAt ||
                        new Date().toISOString(),
                }));


        const combined = [
            ...latestBlogs,
            ...latestListings,
            ...latestFaqs,
            ...latestLeads,
        ]
            .filter(
                (item) => item.date
            )
            .sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            )
            .slice(0, 8);

        setRecentActivity(
            combined
        );


        /* =====================================================
           DATABASE STATUS
        ===================================================== */

        setDbStatus("Connected");

        setMarketApiStatus("Live");

        setBlogApiStatus("Live");

        setSubscriberStatus("Live");

        setLeadStatus("Live");


        /* =====================================================
           LAST UPDATED
        ===================================================== */

        setLastUpdated(
            new Date().toLocaleTimeString()
        );

    } catch (error) {

        console.error(
            "❌ Dashboard Error:",
            error
        );

        /*
         * Don't mark everything Down just because
         * one API failed.
         */

        if (
            axios.isAxiosError(error)
        ) {
            console.error(
                "URL:",
                error.config?.url
            );

            console.error(
                "Status:",
                error.response?.status
            );

            console.error(
                "Response:",
                error.response?.data
            );
        }

    } finally {

        setLoading(false);
    }
};

    /* ================= AUTO REFRESH ================= */

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(
            fetchDashboardData,
            30000
        );
        return () => clearInterval(interval);
    }, []);

    /* ================= STATS ================= */

    const stats = [
        {
            label: 'Listings',
            value: totalListings,
            subtext: `${selectedListings} Selected Properties`,
            icon: Home,
            color: 'bg-blue-500',
        },
        {
            label: 'Blogs',
            value: totalBlogs,
            subtext: `${publishedBlogs} Published • ${draftBlogs} Draft`,
            icon: FileText,
            color: 'bg-purple-500',
        },
        {
            label: 'Leads',
            value: totalLeads,
            subtext: 'Customer inquiries',
            icon: Users,
            color: 'bg-green-500',
        },
        {
            label: 'Subscribers',
            value: totalSubscribers,
            subtext: `${activeSubscribers} Active • ${unsubscribedSubscribers} Unsubscribed`,
            icon: Mail,
            color: 'bg-orange-500',
        },
        {
            label: 'FAQs',
            value: totalFaqs,
            subtext: 'Knowledge base',
            icon: MessageCircleQuestion,
            color: 'bg-pink-500',
        },
        {
            label: 'Market Status',
            value: marketApiStatus,
            subtext: 'MLS API Connected',
            icon: TrendingUp,
            color:
                marketApiStatus === 'Live'
                    ? 'bg-emerald-500'
                    : 'bg-red-500',
        },
    ];

    /* ================= RENDER ================= */

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* ================= HERO HEADER ================= */}
            <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                {/* BACKGROUND */}
                <div className="absolute inset-0 bg-gradient-to-br from-bronze/5 via-transparent to-transparent" />
                <div className="relative p-5 sm:p-7 lg:p-8">
                    <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-6">
                        {/* LEFT */}
                        <div className="min-w-0">
                            <div className="flex items-start sm:items-center gap-4">
                                <div className="
                                w-14 h-14 sm:w-16 sm:h-16
                                rounded-2xl
                                bg-bronze/10
                                flex items-center justify-center
                                flex-shrink-0
                            ">
                                    <Activity className="w-7 h-7 sm:w-8 sm:h-8 text-bronze" />
                                </div>
                                <div className="min-w-0">
                                    <h1 className="
                                    text-2xl sm:text-3xl lg:text-4xl
                                    font-bold
                                    text-charcoal-dark
                                    leading-tight
                                ">
                                        Dashboard Overview
                                    </h1>
                                    <p className="
                                    text-gray-500
                                    mt-1
                                    text-sm sm:text-base
                                ">
                                        Real-time analytics, activity monitoring,
                                        visitor tracking, and admin overview.
                                    </p>
                                </div>
                            </div>
                            {/* STATUS BAR */}
                            <div className="
                                mt-5
                                flex flex-wrap items-center gap-3 sm:gap-4
                            ">
                                {/* <div className="
                                    inline-flex items-center gap-2
                                    bg-gray-100
                                    px-3 py-2
                                    rounded-xl
                                    text-sm text-gray-600
                                ">
                                    <RefreshCw className="w-4 h-4" />
                                    Updated: {lastUpdated}
                                </div> */}
                                <div
                                    className="
        inline-flex items-center gap-2
        bg-gray-100
        px-3 py-2
        rounded-xl
        text-sm text-gray-600
    "
                                >
                                    <RefreshCw className="w-4 h-4 animate-spin" />

                                    <span className="font-medium">
                                        Auto Refresh:
                                    </span>

                                    <span>
                                        Every 30s • Updated: {lastUpdated}
                                    </span>
                                </div>

                                <div
                                    className={`
        inline-flex items-center gap-2
        px-3 py-2
        rounded-xl
        text-sm font-medium
        ${dbStatus === "Down"
                                            ? "bg-red-50 text-red-700"
                                            : "bg-green-50 text-green-700"
                                        }
    `}
                                >
                                    <CircleDot
                                        className={`
            w-3 h-3
            ${dbStatus === "Down"
                                                ? "fill-red-600 text-red-600"
                                                : "fill-green-600 text-green-600"
                                            }
        `}
                                    />

                                    {dbStatus === "Down"
                                        ? "System Offline"
                                        : "System Online"}
                                </div>
                            </div>
                        </div>
                        {/* RIGHT */}
                        <div className="
                        flex flex-col sm:flex-row
                        gap-3
                        w-full 2xl:w-auto
                    ">
                            <button
                                onClick={fetchDashboardData}
                                className="
                                w-full sm:w-auto
                                px-5 py-3
                                rounded-2xl
                                border border-gray-200
                                bg-white
                                hover:bg-gray-50
                                text-charcoal-dark
                                font-semibold
                                transition-all
                                shadow-sm
                                flex items-center justify-center gap-2
                            "
                            >
                                <RefreshCw className="w-4 h-4" />
                                Refresh Data
                            </button>
                            {/* <button
                                onClick={() => seedBlogs()}
                                className="
                                w-full sm:w-auto
                                px-5 py-3
                                rounded-2xl
                                bg-bronze
                                hover:bg-bronze-dark
                                text-white
                                font-semibold
                                transition-all
                                shadow-lg shadow-bronze/20
                                flex items-center justify-center gap-2
                            "
                            >
                                <Database className="w-5 h-5" />
                                Seed Blogs
                            </button> */}
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= QUICK ACTIONS ================= */}
            <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-4">
                <QuickAction
                    title="Manage Blogs"
                    onClick={() => navigate('/admin/blogs')}
                />
                <QuickAction
                    title="Manage Listings"
                    onClick={() => navigate('/admin/listings')}
                />
                <QuickAction
                    title="View Leads"
                    onClick={() => navigate('/admin/leads')}
                />
                <QuickAction
                    title="FAQs"
                    onClick={() => navigate('/admin/faqs')}
                />
                <QuickAction
                    title="Newsletter"
                    onClick={() => navigate('/admin/subscriptions')}
                />
                <QuickAction
                    title="Neighborhoods"
                    onClick={() => navigate('/admin/community-list')}
                />
            </div>

            {/* ================= STATS ================= */}
            <div className="
            grid
            sm:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-6
            gap-5
        ">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className="
                        relative overflow-hidden
                        bg-white
                        border border-gray-200
                        rounded-3xl
                        shadow-sm
                        hover:shadow-lg
                        transition-all duration-300
                        p-5 sm:p-6
                    "
                    >
                        {/* TOP */}
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                                <p className="
                                text-sm font-medium
                                text-gray-500
                                mb-2
                            ">
                                    {stat.label}
                                </p>
                                <h3 className="
                                text-3xl sm:text-4xl
                                font-bold
                                text-charcoal-dark
                                tracking-tight
                                leading-none
                            ">
                                    {loading ? '—' : stat.value}
                                </h3>
                            </div>
                            <div
                                className={`
                                w-14 h-14
                                rounded-2xl
                                flex items-center justify-center
                                text-white
                                shadow-md
                                flex-shrink-0
                                ${stat.color}
                            `}
                            >
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                        {/* SUBTEXT */}
                        <div className="
                        mt-5 pt-4
                        border-t border-gray-100
                    ">
                            <p className="
                            text-xs sm:text-sm
                            text-gray-500
                            leading-relaxed
                        ">
                                {stat.subtext}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* ================= VISITOR GRAPH ================= */}
            <div
                className="
                    bg-white
                    rounded-3xl
                    border border-gray-200
                    shadow-sm
                    overflow-hidden
                    w-full
                "
            >
                {/* HEADER */}
                <div
                    className="
                        px-4 sm:px-6 lg:px-7
                        py-5
                        border-b border-gray-100
                        flex flex-col
                        2xl:flex-row
                        2xl:items-center
                        justify-between
                        gap-5
                    "
                >

                    {/* LEFT */}
                    <div className="min-w-0">

                        <h2
                            className="
                                text-lg sm:text-2xl
                                font-bold
                                text-charcoal-dark
                                break-words
                            "
                        >
                            Website Visitors
                        </h2>

                        <p
                            className="
                            text-sm text-gray-500
                            mt-1
                            leading-relaxed
                        "
                        >
                            Last 30 days traffic overview
                        </p>

                    </div>

                    {/* RIGHT */}
                    <div
                        className="
                            w-full 2xl:w-auto
                            flex flex-col
                            sm:flex-row
                            sm:flex-wrap
                            items-stretch sm:items-center
                            gap-3
                        "
                    >

                        {/* TOTAL */}
                        <div
                            className="
                                flex-1 sm:flex-none
                                min-w-0 sm:min-w-[130px]
                                bg-gray-100
                                rounded-2xl
                                px-4 py-3
                            "
                        >

                            <p className="
                                text-[11px] sm:text-xs
                                text-gray-500
                                uppercase
                                font-semibold
                                tracking-wide
                            ">
                                Total
                            </p>
                            <p
                                className="
                                    text-lg sm:text-xl
                                    font-bold
                                    text-charcoal-dark
                                    mt-1
                                    truncate
                                "
                            >
                                {visitorSummary?.total || 0}
                            </p>
                        </div>
                        {/* TODAY */}
                        <div
                            className="
                                flex-1 sm:flex-none
                                min-w-0 sm:min-w-[130px]
                                bg-green-50
                                rounded-2xl
                                px-4 py-3
                            "
                        >
                            <p className="
                                text-[11px] sm:text-xs
                                text-green-600
                                uppercase
                                font-semibold
                                tracking-wide
                            ">
                                Today
                            </p>
                            <p
                                className="
                                    text-lg sm:text-xl
                                    font-bold
                                    text-green-700
                                    mt-1
                                    truncate
                                "
                            >
                                {visitorSummary?.today || 0}
                            </p>
                        </div>
                        {/* SHOW MORE */}
                        <button
                            onClick={() =>
                                setShowVisitorsModal(true)
                            }
                            className="
                                w-full sm:w-auto
                                h-[54px] sm:h-[58px]
                                px-5 sm:px-6
                                rounded-2xl
                                bg-bronze
                                hover:bg-bronze-dark
                                text-white
                                text-sm sm:text-base
                                font-semibold
                                transition-all
                                shadow-md
                                whitespace-nowrap
                                flex items-center justify-center
                                flex-shrink-0
                            "
                        >
                            Show More
                        </button>
                    </div>
                </div>

                {/* CHART */}
                <div className="p-3 sm:p-5 lg:p-6">
                    <div
                        className="
                            h-[260px]
                            sm:h-[320px]
                            lg:h-[360px]
                            w-full
                        "
                    >
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <LineChart
                                data={visitorStats}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="date"
                                    tick={{
                                        fontSize: 11,
                                    }}
                                    interval="preserveStartEnd"
                                />
                                <YAxis
                                    tick={{
                                        fontSize: 11,
                                    }}
                                    width={35}
                                />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="visitors"
                                    stroke="#b8860b"
                                    strokeWidth={3}
                                    dot={{
                                        r: 3,
                                    }}
                                    activeDot={{
                                        r: 6,
                                    }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                {/* ================= VISITOR MODAL ================= */}
                {showVisitorsModal && (

                    <div
                        className="
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/60 backdrop-blur-sm
            p-4
        "
                        onClick={() => setShowVisitorsModal(false)}
                    >

                        {/* MODAL */}
                        <div
                            className="
                w-full
                max-w-4xl
                max-h-[90vh]
                bg-white
                rounded-3xl
                shadow-2xl
                overflow-hidden
                animate-in
                fade-in
                zoom-in-95
                flex
                flex-col
            "
                            onClick={(e) => e.stopPropagation()}
                        >

                            {/* =====================================================
                HEADER
            ====================================================== */}

                            <div
                                className="
                    px-5 sm:px-6
                    py-5
                    border-b border-gray-100
                    flex items-center justify-between
                    gap-4
                    shrink-0
                "
                            >

                                <div>

                                    <h3
                                        className="
                            text-xl sm:text-2xl
                            font-bold
                            text-charcoal-dark
                        "
                                    >
                                        Visitor Analytics
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Website visitor overview
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowVisitorsModal(false)
                                    }
                                    className="
                        w-10 h-10
                        rounded-xl
                        hover:bg-gray-100
                        transition-colors
                        flex items-center
                        justify-center
                        text-gray-500
                        text-lg
                        shrink-0
                    "
                                >
                                    ✕
                                </button>

                            </div>


                            {/* =====================================================
                CONTENT
            ====================================================== */}

                            <div
                                className="
                    p-5 sm:p-6
                    overflow-y-auto
                "
                            >

                                {/* =================================================
                    SUMMARY CARDS
                ================================================== */}

                                <div
                                    className="
                        grid
                        grid-cols-1
                        sm:grid-cols-2
                        gap-4 sm:gap-5
                    "
                                >

                                    {/* TODAY */}

                                    <div
                                        className="
                            bg-gradient-to-br
                            from-green-50
                            to-green-100/50
                            border border-green-200
                            rounded-3xl
                            p-5
                        "
                                    >

                                        <p
                                            className="
                                text-sm
                                font-semibold
                                text-green-700
                                uppercase
                                tracking-wide
                            "
                                        >
                                            Today
                                        </p>

                                        <h4
                                            className="
                                text-4xl
                                font-bold
                                text-green-800
                                mt-3
                            "
                                        >
                                            {visitorSummary?.today || 0}
                                        </h4>

                                        <p
                                            className="
                                text-sm
                                text-green-700
                                mt-2
                            "
                                        >
                                            Visitors today
                                        </p>

                                    </div>


                                    {/* WEEK */}

                                    <div
                                        className="
                            bg-gradient-to-br
                            from-blue-50
                            to-blue-100/50
                            border border-blue-200
                            rounded-3xl
                            p-5
                        "
                                    >

                                        <p
                                            className="
                                text-sm
                                font-semibold
                                text-blue-700
                                uppercase
                                tracking-wide
                            "
                                        >
                                            This Week
                                        </p>

                                        <h4
                                            className="
                                text-4xl
                                font-bold
                                text-blue-800
                                mt-3
                            "
                                        >
                                            {visitorSummary?.week || 0}
                                        </h4>

                                        <p
                                            className="
                                text-sm
                                text-blue-700
                                mt-2
                            "
                                        >
                                            Last 7 days visitors
                                        </p>

                                    </div>


                                    {/* MONTH */}

                                    <div
                                        className="
                            bg-gradient-to-br
                            from-orange-50
                            to-orange-100/50
                            border border-orange-200
                            rounded-3xl
                            p-5
                        "
                                    >

                                        <p
                                            className="
                                text-sm
                                font-semibold
                                text-orange-700
                                uppercase
                                tracking-wide
                            "
                                        >
                                            This Month
                                        </p>

                                        <h4
                                            className="
                                text-4xl
                                font-bold
                                text-orange-800
                                mt-3
                            "
                                        >
                                            {visitorSummary?.month || 0}
                                        </h4>

                                        <p
                                            className="
                                text-sm
                                text-orange-700
                                mt-2
                            "
                                        >
                                            Monthly traffic
                                        </p>

                                    </div>


                                    {/* YEAR */}

                                    <div
                                        className="
                            bg-gradient-to-br
                            from-purple-50
                            to-purple-100/50
                            border border-purple-200
                            rounded-3xl
                            p-5
                        "
                                    >

                                        <p
                                            className="
                                text-sm
                                font-semibold
                                text-purple-700
                                uppercase
                                tracking-wide
                            "
                                        >
                                            This Year
                                        </p>

                                        <h4
                                            className="
                                text-4xl
                                font-bold
                                text-purple-800
                                mt-3
                            "
                                        >
                                            {visitorSummary?.year || 0}
                                        </h4>

                                        <p
                                            className="
                                text-sm
                                text-purple-700
                                mt-2
                            "
                                        >
                                            Yearly visitors
                                        </p>

                                    </div>

                                </div>


                                {/* =================================================
                    TOP COUNTRIES + DEVICES
                ================================================== */}

                                <div
                                    className="
                        grid
                        grid-cols-1
                        lg:grid-cols-2
                        gap-5
                        mt-5
                    "
                                >

                                    {/* =============================================
                        TOP COUNTRIES
                    ============================================== */}

                                    <div
                                        className="
                            border
                            border-gray-200
                            rounded-3xl
                            overflow-hidden
                            bg-white
                        "
                                    >

                                        {/* HEADER */}

                                        <div
                                            className="
                                px-5
                                py-4
                                border-b
                                border-gray-100
                                flex
                                items-center
                                justify-between
                                gap-3
                            "
                                        >

                                            <div>

                                                <h4
                                                    className="
                                        text-base
                                        font-bold
                                        text-charcoal-dark
                                    "
                                                >
                                                    Top Countries
                                                </h4>

                                                <p
                                                    className="
                                        text-xs
                                        text-gray-500
                                        mt-1
                                    "
                                                >
                                                    Most visits by country
                                                </p>

                                            </div>

                                            <div
                                                className="
                                    w-9
                                    h-9
                                    rounded-xl
                                    bg-bronze/10
                                    flex
                                    items-center
                                    justify-center
                                    text-lg
                                "
                                            >
                                                🌍
                                            </div>

                                        </div>


                                        {/* COUNTRY LIST */}

                                        <div className="p-5">

                                            {topCountries.length === 0 ? (

                                                <div
                                                    className="
                                        py-8
                                        text-center
                                    "
                                                >

                                                    <div className="text-3xl mb-2">
                                                        🌍
                                                    </div>

                                                    <p
                                                        className="
                                            text-sm
                                            text-gray-400
                                        "
                                                    >
                                                        No country data yet
                                                    </p>

                                                </div>

                                            ) : (

                                                <div className="space-y-4">

                                                    {topCountries.map(
                                                        (country, index) => {

                                                            const maxVisitors =
                                                                topCountries[0]
                                                                    ?.visitors || 1;

                                                            const percentage =
                                                                Math.min(
                                                                    100,
                                                                    Math.round(
                                                                        (
                                                                            country.visitors /
                                                                            maxVisitors
                                                                        ) * 100
                                                                    )
                                                                );

                                                            return (

                                                                <div
                                                                    key={`${country.countryCode}-${index}`}
                                                                    className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                    "
                                                                >

                                                                    {/* RANK */}

                                                                    <div
                                                                        className="
                                                            w-5
                                                            text-xs
                                                            font-bold
                                                            text-gray-400
                                                            text-center
                                                            shrink-0
                                                        "
                                                                    >
                                                                        {index + 1}
                                                                    </div>


                                                                    {/* FLAG */}

                                                                    <div
                                                                        className="
                                                            w-9
                                                            h-9
                                                            rounded-xl
                                                            bg-gray-50
                                                            border
                                                            border-gray-100
                                                            flex
                                                            items-center
                                                            justify-center
                                                            text-lg
                                                            shrink-0
                                                        "
                                                                    >
                                                                        {getCountryFlag(
                                                                            country.countryCode
                                                                        )}
                                                                    </div>


                                                                    {/* DATA */}

                                                                    <div
                                                                        className="
                                                            flex-1
                                                            min-w-0
                                                        "
                                                                    >

                                                                        <div
                                                                            className="
                                                                flex
                                                                items-center
                                                                justify-between
                                                                gap-3
                                                                mb-1.5
                                                            "
                                                                        >

                                                                            <p
                                                                                className="
                                                                    text-sm
                                                                    font-semibold
                                                                    text-gray-800
                                                                    truncate
                                                                "
                                                                            >
                                                                                {
                                                                                    country.country
                                                                                }
                                                                            </p>

                                                                            <p
                                                                                className="
                                                                    text-sm
                                                                    font-bold
                                                                    text-charcoal-dark
                                                                    shrink-0
                                                                "
                                                                            >
                                                                                {
                                                                                    country.visitors.toLocaleString()
                                                                                }
                                                                            </p>

                                                                        </div>


                                                                        {/* PROGRESS */}

                                                                        <div
                                                                            className="
                                                                h-1.5
                                                                w-full
                                                                bg-gray-100
                                                                rounded-full
                                                                overflow-hidden
                                                            "
                                                                        >

                                                                            <div
                                                                                className="
                                                                    h-full
                                                                    bg-bronze
                                                                    rounded-full
                                                                    transition-all
                                                                    duration-500
                                                                "
                                                                                style={{
                                                                                    width: `${percentage}%`,
                                                                                }}
                                                                            />

                                                                        </div>

                                                                    </div>

                                                                </div>

                                                            );
                                                        }
                                                    )}

                                                </div>

                                            )}

                                        </div>

                                    </div>


                                    {/* =============================================
                        DEVICES
                    ============================================== */}

                                    <div
                                        className="
                            border
                            border-gray-200
                            rounded-3xl
                            overflow-hidden
                            bg-white
                        "
                                    >

                                        {/* HEADER */}

                                        <div
                                            className="
                                px-5
                                py-4
                                border-b
                                border-gray-100
                                flex
                                items-center
                                justify-between
                                gap-3
                            "
                                        >

                                            <div>

                                                <h4
                                                    className="
                                        text-base
                                        font-bold
                                        text-charcoal-dark
                                    "
                                                >
                                                    Devices
                                                </h4>

                                                <p
                                                    className="
                                        text-xs
                                        text-gray-500
                                        mt-1
                                    "
                                                >
                                                    Devices used by visitors
                                                </p>

                                            </div>

                                            <div
                                                className="
                                    w-9
                                    h-9
                                    rounded-xl
                                    bg-bronze/10
                                    flex
                                    items-center
                                    justify-center
                                    text-lg
                                "
                                            >
                                                💻
                                            </div>

                                        </div>


                                        {/* DEVICE LIST */}

                                        <div className="p-5">

                                            {deviceStats.length === 0 ? (

                                                <div
                                                    className="
                                        py-8
                                        text-center
                                    "
                                                >

                                                    <div className="text-3xl mb-2">
                                                        💻
                                                    </div>

                                                    <p
                                                        className="
                                            text-sm
                                            text-gray-400
                                        "
                                                    >
                                                        No device data yet
                                                    </p>

                                                </div>

                                            ) : (

                                                <div className="space-y-5">

                                                    {deviceStats.map(
                                                        (item, index) => {

                                                            const totalVisitors =
                                                                deviceStats.reduce(
                                                                    (
                                                                        total,
                                                                        device
                                                                    ) =>
                                                                        total +
                                                                        device.visitors,
                                                                    0
                                                                );

                                                            const percentage =
                                                                totalVisitors > 0
                                                                    ? Math.round(
                                                                        (
                                                                            item.visitors /
                                                                            totalVisitors
                                                                        ) * 100
                                                                    )
                                                                    : 0;

                                                            let icon = '🌐';

                                                            if (
                                                                item.device ===
                                                                'Desktop'
                                                            ) {
                                                                icon = '💻';
                                                            } else if (
                                                                item.device ===
                                                                'Mobile'
                                                            ) {
                                                                icon = '📱';
                                                            } else if (
                                                                item.device ===
                                                                'Tablet'
                                                            ) {
                                                                icon = '📱';
                                                            }

                                                            return (

                                                                <div
                                                                    key={`${item.device}-${index}`}
                                                                    className="
                                                        flex
                                                        items-center
                                                        gap-4
                                                    "
                                                                >

                                                                    {/* ICON */}

                                                                    <div
                                                                        className="
                                                            w-11
                                                            h-11
                                                            rounded-2xl
                                                            bg-gray-50
                                                            border
                                                            border-gray-100
                                                            flex
                                                            items-center
                                                            justify-center
                                                            text-xl
                                                            shrink-0
                                                        "
                                                                    >
                                                                        {icon}
                                                                    </div>


                                                                    {/* DATA */}

                                                                    <div
                                                                        className="
                                                            flex-1
                                                            min-w-0
                                                        "
                                                                    >

                                                                        <div
                                                                            className="
                                                                flex
                                                                items-center
                                                                justify-between
                                                                gap-3
                                                                mb-1.5
                                                            "
                                                                        >

                                                                            <div>

                                                                                <p
                                                                                    className="
                                                                        text-sm
                                                                        font-semibold
                                                                        text-gray-800
                                                                    "
                                                                                >
                                                                                    {
                                                                                        item.device
                                                                                    }
                                                                                </p>

                                                                                <p
                                                                                    className="
                                                                        text-xs
                                                                        text-gray-400
                                                                        mt-0.5
                                                                    "
                                                                                >
                                                                                    {
                                                                                        percentage
                                                                                    }
                                                                                    % of visits
                                                                                </p>

                                                                            </div>

                                                                            <p
                                                                                className="
                                                                    text-sm
                                                                    font-bold
                                                                    text-charcoal-dark
                                                                    shrink-0
                                                                "
                                                                            >
                                                                                {
                                                                                    item.visitors.toLocaleString()
                                                                                }
                                                                            </p>

                                                                        </div>


                                                                        {/* PROGRESS */}

                                                                        <div
                                                                            className="
                                                                h-1.5
                                                                w-full
                                                                bg-gray-100
                                                                rounded-full
                                                                overflow-hidden
                                                            "
                                                                        >

                                                                            <div
                                                                                className="
                                                                    h-full
                                                                    bg-charcoal-dark
                                                                    rounded-full
                                                                    transition-all
                                                                    duration-500
                                                                "
                                                                                style={{
                                                                                    width: `${percentage}%`,
                                                                                }}
                                                                            />

                                                                        </div>

                                                                    </div>

                                                                </div>

                                                            );
                                                        }
                                                    )}

                                                </div>

                                            )}

                                        </div>

                                    </div>

                                </div>

                            </div>


                            {/* =====================================================
                FOOTER
            ====================================================== */}

                            <div
                                className="
                    px-5 sm:px-6
                    py-5
                    border-t border-gray-100
                    bg-gray-50/50
                    flex
                    justify-end
                    shrink-0
                "
                            >

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowVisitorsModal(false)
                                    }
                                    className="
                        px-6
                        py-3
                        rounded-2xl
                        bg-charcoal-dark
                        hover:bg-bronze
                        text-white
                        font-semibold
                        transition-colors
                    "
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>

                )}
            </div>



            {/* ================= CONTENT GRID ================= */}
            <div className="
                grid
                xl:grid-cols-3
                gap-6
            ">
                {/* ================= RECENT ACTIVITY ================= */}
                <div className="
                xl:col-span-2
                bg-white
                rounded-3xl
                border border-gray-200
                shadow-sm
                overflow-hidden
            ">
                    <div className="
                    px-5 sm:px-6 py-5
                    border-b border-gray-100
                    flex items-center justify-between
                    gap-4
                ">
                        <div>
                            <h2 className="
                            text-xl font-bold
                            text-charcoal-dark
                        ">
                                Recent Activity
                            </h2>
                            <p className="
                            text-sm text-gray-500 mt-1
                        ">
                                Latest updates across your system
                            </p>
                        </div>
                        <button
                            onClick={fetchDashboardData}
                            className="
                            text-sm font-semibold
                            text-bronze
                            hover:text-bronze-dark
                        "
                        >
                            Refresh
                        </button>
                    </div>

                    <div className="p-5 sm:p-6">
                        <div className="space-y-5">
                            {recentActivity.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="
                                    flex flex-col sm:flex-row
                                    sm:items-start
                                    justify-between
                                    gap-3
                                    border-l-4 border-bronze
                                    pl-4
                                "
                                >
                                    <div className="min-w-0">

                                        <div className="
                                        flex flex-wrap items-center gap-2
                                        mb-1
                                    ">
                                            <span className="
                                            text-xs font-bold
                                            uppercase tracking-wide
                                            text-bronze
                                            bg-bronze/10
                                            px-2 py-1
                                            rounded-lg
                                        ">
                                                {item.type}
                                            </span>
                                        </div>
                                        <p className="
                                        text-gray-700
                                        leading-relaxed
                                    ">
                                            {item.text}
                                        </p>
                                    </div>
                                    <span className="
                                    text-xs text-gray-400
                                    whitespace-nowrap
                                ">
                                        {new Date(
                                            item.date
                                        ).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ================= SYSTEM STATUS ================= */}
                <div className="
                bg-white
                rounded-3xl
                border border-gray-200
                shadow-sm
                overflow-hidden
            ">
                    <div className="
                    px-5 sm:px-6 py-5
                    border-b border-gray-100
                ">
                        <h2 className="
                        text-xl font-bold
                        text-charcoal-dark
                    ">
                            System Status
                        </h2>

                        <p className="
                        text-sm text-gray-500 mt-1
                    ">
                            Live backend service monitoring
                        </p>
                    </div>

                    <div className="p-5 sm:p-6 space-y-3">
                        <StatusItem
                            label="Database"
                            status={dbStatus}
                        />
                        <StatusItem
                            label="Market API"
                            status={marketApiStatus}
                        />
                        <StatusItem
                            label="Blog API"
                            status={blogApiStatus}
                        />
                        <StatusItem
                            label="Subscriber System"
                            status={subscriberStatus}
                        />

                        <StatusItem
                            label="Lead System"
                            status={leadStatus}
                        />
                    </div>
                </div>
            </div>

            {/* ================= RECENT LEADS ================= */}
            <div className="
            bg-white
            rounded-3xl
            border border-gray-200
            shadow-sm
            overflow-hidden
        ">
                {/* HEADER */}
                <div className="
                px-5 sm:px-6 py-5
                border-b border-gray-100
                flex flex-col sm:flex-row
                sm:items-center
                justify-between
                gap-4
            ">
                    <div>
                        <h2 className="
                        text-xl font-bold
                        text-charcoal-dark
                    ">
                            Recent Leads
                        </h2>
                        <p className="
                        text-sm text-gray-500 mt-1
                    ">
                            Latest customer inquiries and contact requests
                        </p>
                    </div>
                    <button
                        onClick={() =>
                            navigate('/admin/leads')
                        }
                        className="
                        inline-flex items-center gap-2
                        text-bronze font-semibold
                        hover:text-bronze-dark
                        transition-colors
                    "
                    >
                        View All
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
                {/* TABLE */}
                <div className="
                overflow-x-auto
                main-scrollbar
            ">
                    <table className="
                    w-full min-w-[760px]
                ">
                        <thead className="
                        bg-gray-50
                    ">
                            <tr>
                                <th className="
                                px-6 py-4
                                text-left
                                text-xs font-bold
                                uppercase
                                tracking-wide
                                text-gray-500
                            ">
                                    Email
                                </th>
                                <th className="
                                px-6 py-4
                                text-left
                                text-xs font-bold
                                uppercase
                                tracking-wide
                                text-gray-500
                            ">
                                    Phone
                                </th>
                                <th className="
                                px-6 py-4
                                text-left
                                text-xs font-bold
                                uppercase
                                tracking-wide
                                text-gray-500
                            ">
                                    Type
                                </th>
                                <th className="
                                px-6 py-4
                                text-left
                                text-xs font-bold
                                uppercase
                                tracking-wide
                                text-gray-500
                            ">
                                    Date
                                </th>
                            </tr>
                        </thead>
                        <tbody className="
                        divide-y divide-gray-100
                    ">
                            {recentLeads.map((lead, index) => (
                                <tr
                                    key={index}
                                    className="
                                    hover:bg-gray-50/60
                                    transition-colors
                                "
                                >
                                    <td className="
                                    px-6 py-5
                                    font-medium
                                    text-charcoal-dark
                                ">
                                        {lead.email}
                                    </td>
                                    <td className="
                                    px-6 py-5
                                    text-gray-500
                                ">
                                        {lead.phone || 'N/A'}
                                    </td>
                                    <td className="
                                    px-6 py-5
                                ">
                                        <span className="
                                        inline-flex items-center
                                        px-3 py-1
                                        rounded-full
                                        text-xs font-bold
                                        bg-bronze/10
                                        text-bronze
                                    ">
                                            {lead.classification_tag || 'Lead'}
                                        </span>
                                    </td>
                                    <td className="
                                    px-6 py-5
                                    text-sm text-gray-500
                                ">
                                        {new Date(
                                            lead.createdAt
                                        ).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

/* ================= QUICK ACTION ================= */
function QuickAction({
    title,
    onClick,
}: {
    title: string;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="
                bg-white
                border border-gray-200
                rounded-2xl
                p-5
                text-left
                hover:border-bronze
                hover:shadow-md
                transition-all
                group
            "
        >
            <div className="flex items-center justify-between">
                <span className="font-semibold text-charcoal-dark group-hover:text-bronze transition-colors">
                    {title}
                </span>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-bronze transition-colors" />
            </div>
        </button>
    );
}

/* ================= STATUS ================= */
function StatusItem({
    label,
    status,
}: {
    label: string;
    status: 'Connected' | 'Live' | 'Down';
}) {
    const isUp = status !== 'Down';
    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 mb-3">
            <span className="font-medium text-charcoal-dark">
                {label}
            </span>
            <span
                className={`
                    px-3 py-1 rounded-full
                    text-xs font-bold
                    ${isUp
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }
                `}
            >
                {status}
            </span>
        </div>
    );
}
















   /* ================= FETCH ================= */

    // const fetchDashboardData = async () => {
    //     try {
    //         // const [
    //         //     listingRes,
    //         //     blogRes,
    //         //     faqRes,
    //         //     leadRes,
    //         //     subscriberRes,
    //         // ] = await Promise.all([
    //         const [
    //             listingRes,
    //             blogRes,
    //             faqRes,
    //             leadRes,
    //             subscriberRes,
    //             analyticsRes,
    //             analyticsSummaryRes,
    //         ] = await Promise.all([
    //             axios.get(
    //                 `${API_URL}/api/properties/office/admin/${OFFICE_KEY}`
    //             ),
    //             axios.get(
    //                 `${API_URL}/api/blogging/blogs`
    //             ),
    //             axios.get(
    //                 `${API_URL}/api/faqs`
    //             ),
    //             axios.get(
    //                 `${API_URL}/api/contact`
    //             ),
    //             axios.get(
    //                 `${API_URL}/api/subscribe`
    //             ),
    //             axios.get(`${API_URL}/api/analytics/monthly-visitors`),
    //             axios.get(`${API_URL}/api/analytics/summary`),
    //         ]);
    //         /* ================= SAFE DATA ================= */
    //         const listingsArray =
    //             listingRes.data?.properties?.results ||
    //             listingRes.data?.properties ||
    //             [];
    //         const blogsArray =
    //             Array.isArray(blogRes.data)
    //                 ? blogRes.data
    //                 : blogRes.data?.blogs ||
    //                 blogRes.data?.data ||
    //                 [];
    //         const faqArray =
    //             Array.isArray(faqRes.data)
    //                 ? faqRes.data
    //                 : [];
    //         const leadsArray =
    //             leadRes.data?.data || [];
    //         const subscribersArray =
    //             subscriberRes.data?.data || [];
    //         /* ================= COUNTS ================= */
    //         setTotalListings(listingsArray.length || 0);
    //         const selectedProps = listingsArray.filter(
    //             (l: any) => l.isSelected === true
    //         ).length;

    //         setSelectedListings(selectedProps);
    //         setTotalBlogs(blogsArray.length || 0);

    //         const published = blogsArray.filter(
    //             (b: any) =>
    //                 (b.status || 'draft') === 'published'
    //         ).length;
    //         const drafts = blogsArray.filter(
    //             (b: any) =>
    //                 (b.status || 'draft') === 'draft'
    //         ).length;

    //         setPublishedBlogs(published);
    //         setDraftBlogs(drafts);

    //         setTotalFaqs(faqArray.length || 0);
    //         setTotalLeads(leadsArray.length || 0);
    //         setTotalSubscribers(
    //             subscriberRes.data?.total ||
    //             subscribersArray.length ||
    //             0
    //         );
    //         const activeSubs = subscribersArray.filter(
    //             (s: any) => s.status !== 'Unsubscribed'
    //         ).length;
    //         const unsubscribedSubs = subscribersArray.filter(
    //             (s: any) => s.status === 'Unsubscribed'
    //         ).length;
    //         setActiveSubscribers(activeSubs);
    //         setUnsubscribedSubscribers(unsubscribedSubs);
    //         /* ================= RECENT LEADS ================= */
    //         setRecentLeads(
    //             leadsArray.slice(0, 5)
    //         );

    //         setVisitorStats(
    //             analyticsRes.data.data.map((item: any) => ({
    //                 date: item._id,
    //                 visitors: item.visitors,
    //             }))
    //         );

    //         const analyticsSummary =
    //             analyticsSummaryRes.data?.data || {};

    //         setVisitorSummary(analyticsSummary);

    //         setTopCountries(
    //             analyticsSummary.topCountries || []
    //         );

    //         setDeviceStats(
    //             analyticsSummary.devices || []
    //         );

    //         // setVisitorSummary(
    //         //     analyticsSummaryRes.data.data
    //         // );

    //         /* ================= RECENT ACTIVITY ================= */
    //         const latestBlogs: ActivityItem[] = blogsArray
    //             .slice(0, 2)
    //             .map((b: any) => ({
    //                 type: 'Blog',
    //                 text: `New blog published: ${b.title}`,
    //                 date: b.createdAt,
    //             }));
    //         const latestListings: ActivityItem[] = listingsArray
    //             .slice(0, 2)
    //             .map((l: any) => ({
    //                 type: 'Listing',
    //                 text: `New listing added: ${l.UnparsedAddress || 'Property'
    //                     }`,
    //                 date:
    //                     l.ListingContractDate ||
    //                     new Date().toISOString(),
    //             }));
    //         const latestFaqs: ActivityItem[] = faqArray
    //             .slice(0, 2)
    //             .map((f: any) => ({
    //                 type: 'FAQ',
    //                 text: `FAQ updated: ${f.question}`,
    //                 date:
    //                     f.updatedAt ||
    //                     f.createdAt,
    //             }));
    //         const latestLeads: ActivityItem[] = leadsArray
    //             .slice(0, 2)
    //             .map((l: any) => ({
    //                 type: 'Lead',
    //                 text: `New lead from ${l.email}`,
    //                 date: l.createdAt,
    //             }));
    //         const combined = [
    //             ...latestBlogs,
    //             ...latestListings,
    //             ...latestFaqs,
    //             ...latestLeads,
    //         ]
    //             .sort(
    //                 (a, b) =>
    //                     new Date(b.date).getTime() -
    //                     new Date(a.date).getTime()
    //             )
    //             .slice(0, 8);
    //         setRecentActivity(combined);
    //         /* ================= STATUS ================= */
    //         setDbStatus('Connected');
    //         setMarketApiStatus('Live');
    //         setBlogApiStatus('Live');
    //         setSubscriberStatus('Live');
    //         setLeadStatus('Live');
    //         setLastUpdated(
    //             new Date().toLocaleTimeString()
    //         );
    //     } catch (error) {
    //         console.error(error);
    //         setDbStatus('Down');
    //         setMarketApiStatus('Down');
    //         setBlogApiStatus('Down');
    //         setSubscriberStatus('Down');
    //         setLeadStatus('Down');
    //     } finally {
    //         setLoading(false);
    //     }
    // };























    /* ================= FETCH ================= */
    // const fetchDashboardData = async () => {
    //     try {
    //         setLoading(true);

    //         /* =====================================================
    //            FETCH ALL DASHBOARD APIs
    //            Each API is handled independently.
    //            One failed API will NOT make the whole dashboard offline.
    //         ===================================================== */

    //         const results = await Promise.allSettled([
    //             // ================= LISTINGS =================
    //             axios.get(
    //                 `${API_URL}/api/properties/office/dashboard-stats/${OFFICE_KEY}`,
    //                 {
    //                     timeout: 60000,
    //                 }
    //             ),

    //             // ================= BLOGS =================
    //             axios.get(
    //                 `${API_URL}/api/blogging/dashboard-stats`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),

    //             // ================= FAQS =================
    //             axios.get(
    //                 `${API_URL}/api/faqs/dashboard-stats`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),

    //             // ================= LEADS =================
    //             axios.get(
    //                 `${API_URL}/api/contact/dashboard-stats`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),

    //             // ================= SUBSCRIBERS =================
    //             axios.get(
    //                 `${API_URL}/api/subscribe/dashboard-stats`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),

    //             // ================= MONTHLY VISITORS =================
    //             axios.get(
    //                 `${API_URL}/api/analytics/dashboard-monthly-visitors`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),

    //             // ================= ANALYTICS SUMMARY =================
    //             axios.get(
    //                 `${API_URL}/api/analytics/dashboard-summary`,
    //                 {
    //                     timeout: 10000,
    //                 }
    //             ),
    //         ]);


    //         /* =====================================================
    //            GET INDIVIDUAL RESULTS
    //         ===================================================== */

    //         const [
    //             listingResult,
    //             blogResult,
    //             faqResult,
    //             leadResult,
    //             subscriberResult,
    //             analyticsResult,
    //             analyticsSummaryResult,
    //         ] = results;


    //         /* =====================================================
    //            DEBUG - SHOW WHICH API IS FAILING
    //         ===================================================== */

    //         console.log(
    //             "========== DASHBOARD API STATUS =========="
    //         );

    //         console.log(
    //             "Listings:",
    //             listingResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             listingResult.status === "rejected"
    //                 ? listingResult.reason?.response?.data ||
    //                 listingResult.reason?.message
    //                 : listingResult.value.data
    //         );

    //         console.log(
    //             "Blogs:",
    //             blogResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             blogResult.status === "rejected"
    //                 ? blogResult.reason?.response?.data ||
    //                 blogResult.reason?.message
    //                 : blogResult.value.data
    //         );

    //         console.log(
    //             "FAQs:",
    //             faqResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             faqResult.status === "rejected"
    //                 ? faqResult.reason?.response?.data ||
    //                 faqResult.reason?.message
    //                 : faqResult.value.data
    //         );

    //         console.log(
    //             "Leads:",
    //             leadResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             leadResult.status === "rejected"
    //                 ? leadResult.reason?.response?.data ||
    //                 leadResult.reason?.message
    //                 : leadResult.value.data
    //         );

    //         console.log(
    //             "Subscribers:",
    //             subscriberResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             subscriberResult.status === "rejected"
    //                 ? subscriberResult.reason?.response?.data ||
    //                 subscriberResult.reason?.message
    //                 : subscriberResult.value.data
    //         );

    //         console.log(
    //             "Monthly Visitors:",
    //             analyticsResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             analyticsResult.status === "rejected"
    //                 ? analyticsResult.reason?.response?.data ||
    //                 analyticsResult.reason?.message
    //                 : analyticsResult.value.data
    //         );

    //         console.log(
    //             "Analytics Summary:",
    //             analyticsSummaryResult.status === "fulfilled"
    //                 ? "✅ SUCCESS"
    //                 : "❌ FAILED",
    //             analyticsSummaryResult.status === "rejected"
    //                 ? analyticsSummaryResult.reason?.response?.data ||
    //                 analyticsSummaryResult.reason?.message
    //                 : analyticsSummaryResult.value.data
    //         );

    //         console.log(
    //             "=========================================="
    //         );


    //         /* =====================================================
    //            LISTINGS
    //         ===================================================== */

    //         if (listingResult.status === "fulfilled") {

    //             const listingData =
    //                 listingResult.value.data || {};

    //             console.log(
    //                 "📊 Listing dashboard data:",
    //                 listingData
    //             );

    //             const totalListings =
    //                 listingData.totalListings ??
    //                 listingData.data?.totalListings ??
    //                 listingData.total ??
    //                 listingData.data?.total ??
    //                 0;

    //             const selectedListings =
    //                 listingData.selectedListings ??
    //                 listingData.data?.selectedListings ??
    //                 listingData.selected ??
    //                 listingData.data?.selected ??
    //                 0;

    //             setTotalListings(
    //                 Number(totalListings) || 0
    //             );

    //             setSelectedListings(
    //                 Number(selectedListings) || 0
    //             );

    //             setMarketApiStatus("Live");

    //         } else {

    //             console.error(
    //                 "❌ Listings API failed:",
    //                 listingResult.reason
    //             );

    //             setMarketApiStatus("Down");
    //         }


    //         /* =====================================================
    //            BLOGS
    //         ===================================================== */

    //         let recentBlogs: any[] = [];

    //         if (blogResult.status === "fulfilled") {

    //             const blogData =
    //                 blogResult.value.data || {};

    //             console.log(
    //                 "📝 Blog dashboard data:",
    //                 blogData
    //             );

    //             const totalBlogs =
    //                 blogData.totalBlogs ??
    //                 blogData.data?.totalBlogs ??
    //                 blogData.total ??
    //                 blogData.data?.total ??
    //                 0;

    //             const publishedBlogs =
    //                 blogData.publishedBlogs ??
    //                 blogData.data?.publishedBlogs ??
    //                 blogData.published ??
    //                 blogData.data?.published ??
    //                 0;

    //             const draftBlogs =
    //                 blogData.draftBlogs ??
    //                 blogData.data?.draftBlogs ??
    //                 blogData.drafts ??
    //                 blogData.data?.drafts ??
    //                 0;

    //             recentBlogs =
    //                 blogData.recentBlogs ||
    //                 blogData.data?.recentBlogs ||
    //                 [];

    //             setTotalBlogs(
    //                 Number(totalBlogs) || 0
    //             );

    //             setPublishedBlogs(
    //                 Number(publishedBlogs) || 0
    //             );

    //             setDraftBlogs(
    //                 Number(draftBlogs) || 0
    //             );

    //             setBlogApiStatus("Live");

    //         } else {

    //             console.error(
    //                 "❌ Blogs API failed:",
    //                 blogResult.reason
    //             );

    //             setBlogApiStatus("Down");
    //         }


    //         /* =====================================================
    //            FAQS
    //         ===================================================== */

    //         let recentFaqs: any[] = [];

    //         if (faqResult.status === "fulfilled") {

    //             const faqData =
    //                 faqResult.value.data || {};

    //             console.log(
    //                 "❓ FAQ dashboard data:",
    //                 faqData
    //             );

    //             const totalFaqs =
    //                 faqData.totalFaqs ??
    //                 faqData.data?.totalFaqs ??
    //                 faqData.total ??
    //                 faqData.data?.total ??
    //                 0;

    //             recentFaqs =
    //                 faqData.recentFaqs ||
    //                 faqData.data?.recentFaqs ||
    //                 [];

    //             setTotalFaqs(
    //                 Number(totalFaqs) || 0
    //             );

    //         } else {

    //             console.error(
    //                 "❌ FAQs API failed:",
    //                 faqResult.reason
    //             );
    //         }


    //         /* =====================================================
    //            LEADS
    //         ===================================================== */

    //         let activityLeads: any[] = [];

    //         if (leadResult.status === "fulfilled") {

    //             const leadData =
    //                 leadResult.value.data || {};

    //             console.log(
    //                 "👥 Lead dashboard data:",
    //                 leadData
    //             );

    //             const totalLeads =
    //                 leadData.totalLeads ??
    //                 leadData.data?.totalLeads ??
    //                 leadData.total ??
    //                 leadData.data?.total ??
    //                 0;

    //             const recentLeadsData =
    //                 leadData.recentLeads ||
    //                 leadData.data?.recentLeads ||
    //                 [];

    //             activityLeads =
    //                 leadData.activityLeads ||
    //                 leadData.data?.activityLeads ||
    //                 recentLeadsData ||
    //                 [];

    //             setTotalLeads(
    //                 Number(totalLeads) || 0
    //             );

    //             setRecentLeads(
    //                 recentLeadsData
    //             );

    //             setLeadStatus("Live");

    //         } else {

    //             console.error(
    //                 "❌ Leads API failed:",
    //                 leadResult.reason
    //             );

    //             setLeadStatus("Down");
    //         }


    //         /* =====================================================
    //            SUBSCRIBERS
    //         ===================================================== */

    //         if (subscriberResult.status === "fulfilled") {

    //             const subscriberData =
    //                 subscriberResult.value.data || {};

    //             console.log(
    //                 "📧 Subscriber dashboard data:",
    //                 subscriberData
    //             );

    //             const totalSubscribers =
    //                 subscriberData.totalSubscribers ??
    //                 subscriberData.data?.totalSubscribers ??
    //                 subscriberData.total ??
    //                 subscriberData.data?.total ??
    //                 0;

    //             const activeSubscribers =
    //                 subscriberData.activeSubscribers ??
    //                 subscriberData.data?.activeSubscribers ??
    //                 subscriberData.active ??
    //                 subscriberData.data?.active ??
    //                 0;

    //             const unsubscribedSubscribers =
    //                 subscriberData.unsubscribedSubscribers ??
    //                 subscriberData.data?.unsubscribedSubscribers ??
    //                 subscriberData.unsubscribed ??
    //                 subscriberData.data?.unsubscribed ??
    //                 0;

    //             setTotalSubscribers(
    //                 Number(totalSubscribers) || 0
    //             );

    //             setActiveSubscribers(
    //                 Number(activeSubscribers) || 0
    //             );

    //             setUnsubscribedSubscribers(
    //                 Number(unsubscribedSubscribers) || 0
    //             );

    //             setSubscriberStatus("Live");

    //         } else {

    //             console.error(
    //                 "❌ Subscribers API failed:",
    //                 subscriberResult.reason
    //             );

    //             setSubscriberStatus("Down");
    //         }


    //         /* =====================================================
    //            MONTHLY VISITORS
    //         ===================================================== */

    //         if (analyticsResult.status === "fulfilled") {

    //             const monthlyVisitors =
    //                 analyticsResult.value.data?.data ||
    //                 analyticsResult.value.data?.data?.data ||
    //                 [];

    //             console.log(
    //                 "📈 Monthly visitors:",
    //                 monthlyVisitors
    //             );

    //             setVisitorStats(
    //                 Array.isArray(monthlyVisitors)
    //                     ? monthlyVisitors.map(
    //                         (item: any) => ({
    //                             date: item._id,
    //                             visitors:
    //                                 item.visitors,
    //                         })
    //                     )
    //                     : []
    //             );

    //         } else {

    //             console.error(
    //                 "❌ Monthly Visitors API failed:",
    //                 analyticsResult.reason
    //             );
    //         }


    //         /* =====================================================
    //            ANALYTICS SUMMARY
    //         ===================================================== */

    //         if (
    //             analyticsSummaryResult.status ===
    //             "fulfilled"
    //         ) {

    //             const analyticsSummary =
    //                 analyticsSummaryResult.value.data?.data ||
    //                 {};

    //             console.log(
    //                 "📊 Analytics summary:",
    //                 analyticsSummary
    //             );

    //             setVisitorSummary(
    //                 analyticsSummary
    //             );

    //             setTopCountries(
    //                 analyticsSummary.topCountries ||
    //                 []
    //             );

    //             setDeviceStats(
    //                 analyticsSummary.devices ||
    //                 []
    //             );

    //         } else {

    //             console.error(
    //                 "❌ Analytics Summary API failed:",
    //                 analyticsSummaryResult.reason
    //             );
    //         }


    //         /* =====================================================
    //            RECENT ACTIVITY
    //         ===================================================== */

    //         const latestBlogs: ActivityItem[] =
    //             recentBlogs
    //                 .slice(0, 2)
    //                 .map((b: any) => ({
    //                     type: "Blog",

    //                     text:
    //                         `New blog published: ` +
    //                         `${b.title || "Untitled Blog"}`,

    //                     date:
    //                         b.createdAt ||
    //                         new Date().toISOString(),
    //                 }));


    //         const latestFaqs: ActivityItem[] =
    //             recentFaqs
    //                 .slice(0, 2)
    //                 .map((f: any) => ({
    //                     type: "FAQ",

    //                     text:
    //                         `FAQ updated: ` +
    //                         `${f.question || "FAQ"}`,

    //                     date:
    //                         f.updatedAt ||
    //                         f.createdAt ||
    //                         new Date().toISOString(),
    //                 }));


    //         const latestLeads: ActivityItem[] =
    //             activityLeads
    //                 .slice(0, 2)
    //                 .map((l: any) => ({
    //                     type: "Lead",

    //                     text:
    //                         `New lead from ` +
    //                         `${l.email || "customer"}`,

    //                     date:
    //                         l.createdAt ||
    //                         new Date().toISOString(),
    //                 }));


    //         const combined = [
    //             ...latestBlogs,
    //             ...latestFaqs,
    //             ...latestLeads,
    //         ]
    //             .filter(
    //                 (item) => item.date
    //             )
    //             .sort(
    //                 (a, b) =>
    //                     new Date(
    //                         b.date
    //                     ).getTime() -
    //                     new Date(
    //                         a.date
    //                     ).getTime()
    //             )
    //             .slice(0, 8);


    //         setRecentActivity(
    //             combined
    //         );


    //         /* =====================================================
    //            DATABASE STATUS
    
    //            If at least one MongoDB-backed API succeeds,
    //            the database/server is considered connected.
    //         ===================================================== */

    //         const databaseApisSucceeded =
    //             blogResult.status === "fulfilled" ||
    //             faqResult.status === "fulfilled" ||
    //             leadResult.status === "fulfilled" ||
    //             subscriberResult.status === "fulfilled" ||
    //             analyticsResult.status === "fulfilled" ||
    //             analyticsSummaryResult.status === "fulfilled";

    //         setDbStatus(
    //             databaseApisSucceeded
    //                 ? "Connected"
    //                 : "Down"
    //         );


    //         /* =====================================================
    //            LAST UPDATED
    //         ===================================================== */

    //         setLastUpdated(
    //             new Date().toLocaleTimeString()
    //         );


    //     } catch (error) {

    //         console.error(
    //             "❌ Dashboard unexpected error:",
    //             error
    //         );

    //     } finally {

    //         setLoading(false);
    //     }
    // };
