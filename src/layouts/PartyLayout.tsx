import {
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PartyLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [searchParams] = useSearchParams();
  const isAdmin = searchParams.get("mode") === "admin";

  const isOnboarding =
    location.pathname === `/party/onboarding/${id}`;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">

      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between">

        {/* LEFT */}
        <div className="flex items-center gap-3">
          {!isOnboarding && (
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-gray-500 hover:text-black transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <h1 className="text-base sm:text-lg font-semibold text-gray-800">
            {isAdmin
              ? "Transaction Document Review"
              : "Complete Your Verification"}
          </h1>
        </div>

        {/* RIGHT */}
        <div className="hidden md:block text-sm text-gray-500">
          {isAdmin
            ? "Admin Review Mode"
            : "Secure Verification"}
        </div>

      </header>

      {/* CONTENT */}
      <main className="flex-1 px-3 sm:px-6 py-6 sm:py-10 overflow-y-auto">

        <div className="max-w-4xl mx-auto bg-white shadow-sm border border-gray-200 rounded-xl p-4 sm:p-6 lg:p-8">

          <div className="w-full overflow-x-auto">
            <Outlet />
          </div>

        </div>

      </main>

    </div>
  );
}
