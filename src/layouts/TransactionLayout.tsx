import { Outlet, useNavigate, useLocation, Navigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function TransactionLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = localStorage.getItem("transactionUser");
  const isAuthenticated = !!user;

  const isAuthPage =
    location.pathname === "/admin/transactions/login" ||
    location.pathname === "/admin/transactions/register";

  // 🔥 Detect Admin Transaction Pages
  const isAdminTransaction =
    location.pathname.startsWith("/admin/transactions");

  if (!isAuthenticated && !isAuthPage) {
    return <Navigate to="/admin/transactions/login" replace />;
  }

  if (isAuthenticated && isAuthPage) {
    return <Navigate to="/admin/transactions" replace />;
  }

  const steps = [
    {
      name: "Create Transactions",
      path: "/admin/transactions/create",
    },
    {
      name: "Add Parties",
      path: "/admin/transactions/parties",
    },
  ];

  const currentIndex = steps.findIndex((step) =>
    location.pathname.startsWith(step.path)
  );

  if (isAuthPage) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">

      {/* ================= HEADER (ADMIN ONLY) ================= */}
      {isAdminTransaction && (
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between">
          {/* LEFT */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin/transactions")}
              className="flex items-center gap-1 text-gray-500 hover:text-black"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <h1 className="text-base sm:text-lg font-semibold text-gray-800">
              Transaction Portal
            </h1>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-sm text-gray-500">
              Admin Workflow
            </div>

            <button
              onClick={() => navigate("/admin/transactions/adminaccount")}
              className="px-3 py-1.5 bg-bronze text-white text-xs rounded-md hover:opacity-90"
            >
              Transaction Admin Account
            </button>
          </div>
        </header>
      )}

      {/* ================= MOBILE STEP INDICATOR (ADMIN ONLY) ================= */}
      {isAdminTransaction &&
        currentIndex >= 0 && (
          <div className="sm:hidden bg-white border-b px-4 py-3 text-sm text-gray-600">
            Step {currentIndex + 1} of {steps.length} —{" "}
            {steps[currentIndex].name}
          </div>
        )}

      {/* ================= PAGE CONTENT ================= */}
      <main className="flex-1 px-3 sm:px-6 py-6 sm:py-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto bg-white shadow-sm border border-gray-200 rounded-xl p-4 sm:p-6 lg:p-8">
          <div className="w-full overflow-x-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
