import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function TransactionLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ PREVENT PAGE FLICKER
  const [checkingAdmin, setCheckingAdmin] =
    useState(true);

  // ✅ AUTO CHECK SUPER ADMIN
  useEffect(() => {

    const checkSuperAdmin = async () => {

      try {

        const adminEmail =
          localStorage.getItem("adminEmail");

        // ❌ NO ADMIN LOGIN
        if (!adminEmail) {
          setCheckingAdmin(false);
          return;
        }

        // ✅ VERIFY FROM BACKEND
        const res = await fetch(
          `https://realtorparth.ca/api/transactions/check-super-admin/${adminEmail}`
        );

        const data = await res.json();

        // ❌ NOT SUPER ADMIN
        if (
          !data.success ||
          !data.isSuperAdmin
        ) {
          setCheckingAdmin(false);
          return;
        }

        // ✅ SAVE TRANSACTION ACCESS
        localStorage.setItem(
          "transactionUser",
          JSON.stringify({
            ...data.user,
            isSuperAdmin:
              data.isSuperAdmin,
            role: data.role,
          })
        );

        // ✅ REDIRECT
        navigate("/admin/transactions", {
          replace: true,
        });

      } catch (error) {

        console.log(
          "Check Admin Error:",
          error
        );

        setCheckingAdmin(false);

      }
    };

    checkSuperAdmin();

  }, [navigate]);

  // ✅ WAIT WHILE CHECKING
  if (checkingAdmin) {
    return null;
  }

  // ✅ NORMAL USER LOGIN
  const handleLogin = async (e: any) => {

    e.preventDefault();

    // VALIDATION
    if (!email.trim() || !password.trim()) {
      toast.error(
        "Email and password are required"
      );
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error(
        "Please enter a valid email"
      );
      return;
    }

    setLoading(true);

    try {

      const controller =
        new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 10000);

      const res = await fetch(
        "https://realtorparth.ca/api/transactions/login",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      let data;

      try {

        data = await res.json();

      } catch {

        throw new Error(
          "Invalid server response"
        );
      }

      // ❌ HTTP ERROR
      if (!res.ok) {

        throw new Error(
          data?.message ||
          `Error ${res.status}`
        );
      }

      // ❌ LOGIN FAILED
      if (!data.success) {

        throw new Error(
          data.message ||
          "Login failed"
        );
      }

      // ✅ SAVE USER
      localStorage.setItem(
        "transactionUser",
        JSON.stringify(data.user)
      );

      toast.success(
        "Login successful 🚀"
      );

      // ✅ REDIRECT
      setTimeout(() => {

        navigate(
          "/admin/transactions",
          {
            replace: true,
          }
        );

      }, 800);

    } catch (error: any) {

      console.error(
        "Login Error:",
        error
      );

      // ❌ TIMEOUT
      if (
        error.name === "AbortError"
      ) {

        toast.error(
          "Request timed out. Please try again."
        );

      }
      // ❌ NETWORK ERROR
      else if (
        error.name === "TypeError"
      ) {

        toast.error(
          "Server is down or network error."
        );

      }
      // ❌ OTHER ERROR
      else {

        toast.error(
          error.message ||
          "Something went wrong"
        );
      }

    } finally {

      setLoading(false);

    }
  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow-md w-[380px] space-y-6">

        {/* TITLE */}
        <h2 className="text-xl font-semibold text-center">
          Transaction Portal Login
        </h2>

        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="space-y-4"
        >

          {/* EMAIL */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            required
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-bronze"
          />

          {/* PASSWORD */}
          <div className="relative">

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Password"
              value={password}
              required
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              className="w-full border rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-bronze"
            />

            {/* TOGGLE PASSWORD */}
            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />
              }
            </button>

          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bronze text-white py-2 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>

        </form>

        {/* FOOTER */}
        <p className="text-sm text-center">

          Don't have an account?{" "}

          <Link
            to="/admin/transactions/register"
            className="text-bronze hover:underline"
          >
            Register
          </Link>

        </p>

      </div>

    </div>
  );
}
