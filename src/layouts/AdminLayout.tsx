import { useEffect, useState } from "react";

import {
    Outlet,
    NavLink,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";
import SEOHead from "../components/SEOHead";
import { absoluteUrl } from "../constants/site";

import {
    LayoutDashboard,
    FileText,
    BookOpen,
    Home,
    Settings,
    LogOut,
    Menu,
    X,
    Users,
    Mail,
    MessageCircleQuestion,
    Star,
    FolderKanban,
    Calculator,
    Building2,
    ImagePlus,
    ChevronLeft,
    ChevronRight,
    Wand2,
} from "lucide-react";

import Login from "../pages/Login";

export default function AdminLayout() {

    const { user } = useAuth();

    const navigate = useNavigate();

    /* ================= STATES ================= */

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [sidebarCollapsed, setSidebarCollapsed] =
        useState(false);

    const [isAuthenticated, setIsAuthenticated] =
        useState<boolean | null>(null);

    /* ================= AUTH ================= */

    useEffect(() => {

        const email =
            localStorage.getItem("adminEmail");

        setIsAuthenticated(!!email);

    }, []);

    /* ================= SIGN OUT ================= */

    const handleSignOut = async () => {

        localStorage.removeItem("adminEmail");

        navigate("/");

    };

    /* ================= LOADING ================= */

    if (isAuthenticated === null) {

        return (
            <div className="
                min-h-screen
                flex items-center justify-center
                bg-gray-100
            ">
                <p className="text-gray-500">
                    Checking authentication...
                </p>
            </div>
        );

    }

    /* ================= LOGIN ================= */

    if (!isAuthenticated) {

        return <Login />;

    }

    /* ================= NAV ITEMS ================= */

    const navItems = [

        {
            icon: LayoutDashboard,
            label: "Dashboard",
            path: "/admin",
        },

        {
            icon: FolderKanban,
            label: "Transactions",
            path: "/admin/transactions",
        },

        {
            icon: FileText,
            label: "Blog Posts",
            path: "/admin/blogs",
        },

        {
            icon: Building2,
            label: "Neighborhoods",
            path: "/admin/community-list",
        },

        {
            icon: BookOpen,
            label: "Resources",
            path: "/admin/resources",
        },

        {
            icon: Home,
            label: "Listings",
            path: "/admin/listings",
        },

        {
            icon: Users,
            label: "Leads",
            path: "/admin/leads",
        },

        {
            icon: Calculator,
            label: "Home Valuations",
            path: "/admin/home-valuations",
        },

        {
            icon: MessageCircleQuestion,
            label: "FAQs",
            path: "/admin/faqs",
        },

        {
            icon: Star,
            label: "Testimonials",
            path: "/admin/testimonials",
        },

        {
            icon: ImagePlus,
            label: "Social Post",
            path: "/admin/socialpost",
        },

        {
            icon: Wand2,
            label: "Image Design",
            path: "/admin/createimage",
        },
        {
            icon: Mail,
            label: "Newsletter",
            path: "/admin/subscriptions",
        },

        {
            icon: Settings,
            label: "Settings",
            path: "/admin/settings",
        },

    ];

    return (
        <>
        <SEOHead
            title="Admin | Realtor Parth"
            description="Private admin area for realtorparth.ca."
            url={absoluteUrl('/admin')}
            robots="noindex, nofollow"
        />
        <div className="
        h-screen
        bg-gray-100
        flex
        overflow-hidden
    ">
            {/* ================= MOBILE OVERLAY ================= */}
            {sidebarOpen && (
                <div
                    className="
                    fixed inset-0
                    bg-black/50
                    backdrop-blur-sm
                    z-40
                    lg:hidden
                "
                    onClick={() =>
                        setSidebarOpen(false)
                    }
                />
            )}

            {/* ================= SIDEBAR ================= */}
            <aside
                className={`
                fixed lg:sticky lg:top-0
                inset-y-0 left-0 z-50
                h-screen
                bg-charcoal-dark
                text-white
                shadow-2xl
                transition-all duration-300 ease-in-out
                flex-shrink-0
                overflow-hidden
                ${sidebarCollapsed
                        ? "lg:w-[92px] w-72 sm:w-64"
                        : "w-72 sm:w-64"
                    }
                ${sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                    }
            `}
            >
                <div className="
                h-full
                flex flex-col
                overflow-hidden
            ">
                    {/* ================= HEADER ================= */}
                    <div
                        className={`
                        border-b border-white/10
                        flex items-center
                        flex-shrink-0
                        ${sidebarCollapsed
                                ? "lg:justify-center justify-between p-4"
                                : "justify-between p-5 sm:p-6"
                            }
                    `}
                    >
                        {(!sidebarCollapsed || typeof window !== "undefined" && window.innerWidth < 1024) && (
                            <div className="min-w-0">
                                <h1 className="
                                text-xl font-bold
                                tracking-wider
                                truncate
                            ">
                                    ADMIN
                                </h1>

                                <p className="
                                text-xs text-gray-400 mt-1
                            ">
                                    Dashboard Panel
                                </p>
                            </div>
                        )}

                        {/* DESKTOP COLLAPSE */}
                        <button
                            onClick={() =>
                                setSidebarCollapsed(
                                    !sidebarCollapsed
                                )
                            }
                            className="
                            hidden lg:flex
                            w-10 h-10
                            rounded-xl
                            hover:bg-white/10
                            transition-colors
                            items-center justify-center
                            flex-shrink-0
                        "
                        >
                            {sidebarCollapsed ? (
                                <ChevronRight className="w-5 h-5" />
                            ) : (
                                <ChevronLeft className="w-5 h-5" />
                            )}
                        </button>

                        {/* MOBILE CLOSE */}
                        <button
                            onClick={() =>
                                setSidebarOpen(false)
                            }
                            className="
                            lg:hidden
                            w-9 h-9
                            rounded-lg
                            hover:bg-white/10
                            flex items-center justify-center
                        "
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* ================= NAVIGATION ================= */}
                    <div className="
                    flex-1
                    overflow-y-auto
                    overflow-x-hidden
                    custom-scrollbar
                ">
                        <nav
                            className={`
                            py-5 space-y-1.5
                            overflow-x-hidden
                            ${sidebarCollapsed
                                    ? "lg:px-2 px-3 sm:px-4"
                                    : "px-3 sm:px-4"
                                }
                        `}
                        >
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={
                                        item.path === "/admin"
                                    }
                                    onClick={() =>
                                        setSidebarOpen(false)
                                    }
                                    className={({ isActive }) =>
                                        `
                                        relative
                                        flex items-center
                                        rounded-2xl
                                        transition-all duration-200
                                        group
                                        overflow-hidden
                                        ${sidebarCollapsed
                                            ? "lg:justify-center lg:px-3 lg:py-4 gap-3 px-4 py-3"
                                            : "gap-3 px-4 py-3"
                                        }
                                        ${isActive
                                            ? "bg-bronze text-white shadow-lg"
                                            : "text-gray-400 hover:bg-white/5 hover:text-white"
                                        }
                                    `
                                    }
                                >
                                    <item.icon className="
                                    w-5 h-5
                                    flex-shrink-0
                                " />

                                    {(!sidebarCollapsed || typeof window !== "undefined" && window.innerWidth < 1024) && (
                                        <span className="
                                        font-medium
                                        text-sm sm:text-base
                                        truncate
                                    ">
                                            {item.label}
                                        </span>
                                    )}

                                    {/* TOOLTIP */}
                                    {sidebarCollapsed && (
                                        <div
                                            className="
                                            hidden lg:block
                                            fixed
                                            left-[100px]
                                            whitespace-nowrap
                                            bg-black
                                            text-white
                                            text-sm
                                            px-3 py-2
                                            rounded-xl
                                            opacity-0
                                            pointer-events-none
                                            group-hover:opacity-100
                                            transition-opacity
                                            z-[9999]
                                        "
                                        >
                                            {item.label}
                                        </div>
                                    )}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    {/* ================= FOOTER ================= */}
                    <div className="
                    p-4
                    border-t border-white/10
                    bg-black/10
                    flex-shrink-0
                ">
                        {/* USER */}
                        <div
                            className={`
                            rounded-2xl
                            bg-white/5
                            mb-3
                            overflow-hidden
                            ${sidebarCollapsed
                                    ? "lg:p-3 lg:flex lg:justify-center flex items-center gap-3 px-3 py-3"
                                    : "flex items-center gap-3 px-3 py-3"
                                }
                        `}
                        >
                            <div className="
                            w-10 h-10
                            rounded-full
                            bg-bronze/20
                            flex items-center justify-center
                            text-bronze
                            font-bold
                            text-sm
                            flex-shrink-0
                        ">
                                {user?.email?.[0]?.toUpperCase() || "A"}
                            </div>

                            {(!sidebarCollapsed || typeof window !== "undefined" && window.innerWidth < 1024) && (
                                <div className="
                                overflow-hidden min-w-0
                            ">
                                    <p className="
                                    text-sm font-medium
                                    truncate text-white
                                ">
                                        {user?.email}
                                    </p>

                                    <p className="
                                    text-xs text-gray-400
                                ">
                                        Administrator
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* SIGN OUT */}
                        <button
                            onClick={handleSignOut}
                            className={`
                            w-full
                            text-red-400
                            hover:bg-red-500/10
                            rounded-2xl
                            transition-all duration-200
                            overflow-hidden
                            ${sidebarCollapsed
                                    ? "lg:flex lg:justify-center lg:p-3 flex items-center gap-3 px-4 py-3"
                                    : "flex items-center gap-3 px-4 py-3"
                                }
                        `}
                        >
                            <LogOut className="
                            w-5 h-5
                            flex-shrink-0
                        " />

                            {(!sidebarCollapsed || typeof window !== "undefined" && window.innerWidth < 1024) && (
                                <span className="font-medium">
                                    Sign Out
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </aside>

            {/* ================= MAIN ================= */}
            <div className="
            flex-1
            flex flex-col
            h-screen
            min-w-0
            overflow-hidden
        ">
                {/* ================= MOBILE HEADER ================= */}
                <header className="
                lg:hidden
                sticky top-0 z-30
                bg-white/95
                backdrop-blur-md
                border-b border-gray-200
                px-4 py-3
                flex items-center justify-between
                shadow-sm
            ">
                    <button
                        onClick={() =>
                            setSidebarOpen(true)
                        }
                        className="
                        w-10 h-10
                        rounded-xl
                        hover:bg-gray-100
                        flex items-center justify-center
                        transition-colors
                        text-charcoal-dark
                    "
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div className="text-center">
                        <h2 className="
                        font-bold
                        text-charcoal-dark
                        text-sm sm:text-base
                    ">
                            Admin Dashboard
                        </h2>
                    </div>

                    <div className="w-10" />
                </header>

                {/* ================= CONTENT ================= */}
                <main className="
                flex-1
                h-screen
                overflow-y-auto
                overflow-x-hidden
                main-scrollbar
            ">
                    <div className="
                    p-4 sm:p-5 lg:p-8
                    max-w-full
                ">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
        </>
    );
}
