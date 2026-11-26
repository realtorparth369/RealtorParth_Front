// TransactionRegister.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function TransactionRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e:any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e:any) => {
    e.preventDefault();

    const { name, email, password } = form;

    // ✅ FRONTEND VALIDATION
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.error("All fields are required");
      return;
    }

    if (name.length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const res = await fetch(
        "https://realtorparth.ca/api/transactions/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      // ✅ HANDLE INVALID JSON RESPONSE
      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      // ✅ HANDLE HTTP ERRORS
      if (!res.ok) {
        throw new Error(data?.message || `Error ${res.status}`);
      }

      // ✅ BUSINESS LOGIC
      if (!data.success) {
        throw new Error(data.message || "Registration failed");
      }

      // ✅ SUCCESS
      toast.success("Account created successfully 🎉");

      // optional: clear form
      setForm({
        name: "",
        email: "",
        password: "",
      });

      setTimeout(() => {
        navigate("/admin/transactions/login");
      }, 800);

    } catch (error:any) {
      console.error("Register Error:", error);

      if (error.name === "AbortError") {
        toast.error("Request timed out. Try again.");
      } else if (error.name === "TypeError") {
        toast.error("Server is Down or Network error. Check your internet.");
      } else {
        toast.error(error.message || "Something went wrong");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow-md w-[400px] space-y-6">

        <h2 className="text-xl font-semibold text-center">
          Transaction Portal Register
        </h2>

        <form onSubmit={handleRegister} className="space-y-4">

          {/* NAME */}
          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-bronze"
          />

          {/* EMAIL */}
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-bronze"
          />

          {/* PASSWORD */}
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full border rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-bronze"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bronze text-white py-2 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? "Creating account..." : "Register"}
          </button>

        </form>

        {/* FOOTER */}
        <p className="text-sm text-center">
          Already have an account?{" "}
          <Link
            to="/admin/transactions/login"
            className="text-bronze hover:underline"
          >
            Login
          </Link>
        </p>

      </div>

    </div>
  );
}
