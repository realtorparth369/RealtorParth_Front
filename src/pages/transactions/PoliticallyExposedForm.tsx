import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function PoliticallyExposedForm() {
  const navigate = useNavigate();
  const { id } = useParams(); // 🔥 partyId
  const [isSaved, setIsSaved] = useState(false);
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode"); // "admin" or null
  // const isAdmin = mode === "admin";

  const isAdmin = mode === "admin";
  const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

  useEffect(() => {
    // Normal user mode does not require transaction login
    if (!isAdmin) {
      setCheckingTransactionAuth(false);
      return;
    }

    const transactionUser =
      localStorage.getItem("transactionUser");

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
      if (
        !parsedUser ||
        typeof parsedUser !== "object"
      ) {
        localStorage.removeItem("transactionUser");

        navigate("/admin/transactions/login", {
          replace: true,
        });

        return;
      }

      // Transaction account exists
      setCheckingTransactionAuth(false);
    } catch (error) {
      console.error(
        "Invalid transaction user:",
        error
      );

      localStorage.removeItem("transactionUser");

      navigate("/admin/transactions/login", {
        replace: true,
      });
    }
  }, [isAdmin, navigate]);

  const [formData, setFormData] = useState<any>({
    txtIndividual: "",
    chkOpt_Determine1: false,
    chkOpt_Determine2: false,
    chkOpt_Determine3: false,
    chkOpt_Determine4: false,
    chkOpt_Determination1: false,
    chkOpt_Determination2: false,
    chkOpt_Determination3: false,
    chkOpt_Determination4: false,
    txtDeterminationOther: "",
    txtDetermineDate: "",
    txtPEP: "",
    txtOrganization: "",
    chkOpt_Risk: "",
    txtSource: "",
    chkOpt_Completed: false,
    radio_group_27zujm: "",
    txtCashSource: "",
    txtWealthSource: "",
    txtManagement: "",
    txtManagementDate: ""
  });

  /* ===============================
     LOAD SAVED DATA (BY PARTY ID)
  =============================== */


  // useEffect(() => {
  //   if (!id) return;

  //   const fetchData = async () => {
  useEffect(() => {
    if (!id) return;

    // Don't load admin data until transaction authentication is checked
    if (isAdmin && checkingTransactionAuth) return;

    const fetchData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(
          `https://realtorparth.ca/api/fintracpeppdf/pep/user/${id}`,
          { signal: controller.signal }
        );

        clearTimeout(timeout);

        let data;
        try {
          data = await res.json();
        } catch {
          throw new Error("Invalid server response");
        }

        if (!res.ok) {
          throw new Error(data?.message || `Error ${res.status}`);
        }

        if (data?.data) {
          setFormData((prev: any) => ({
            ...prev,
            ...data.data
          }));
          setIsSaved(true);
        }

      } catch (err: any) {
        console.error(err);

        if (err.name === "AbortError") {
          toast.error("Request timed out");
        } else if (err.name === "TypeError") {
          toast.error("Server Down or Network error");
        } else {
          toast.error(err.message || "Failed to load data");
        }
      }
    };

    fetchData();
    // }, [id]);
  }, [id, isAdmin, checkingTransactionAuth]);

  /* ===============================
     INPUT CHANGE
  =============================== */

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  /* ===============================
     SUBMIT FORM (ONLY PARTY ID)
  =============================== */

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!id) {
      toast.error("Party not found");
      return;
    }

    try {
      const payload = {
        ...formData,
        partyId: id
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      const res = await fetch(
        "https://realtorparth.ca/api/fintracpeppdf/generate-pep",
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
        throw new Error("Failed to generate PDF");
      }

      const blob = await res.blob();

      if (!blob) {
        throw new Error("Invalid PDF response");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "PEP_Filled.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      if (mode === "admin") {
        toast.success("Updated successfully ✅");
      } else {
        toast.success("Politically Exposed form saved ✅");
        navigate(`/party/crg/${id}`);
      }

    } catch (err: any) {
      console.error(err);

      if (err.name === "AbortError") {
        toast.error("Request timed out");
      } else if (err.name === "TypeError") {
        toast.error("Server Down or Network error");
      } else {
        toast.error(err.message || "Error generating PEP PDF");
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
    <div className="space-y-8">
      {isAdmin && (
        <p className="text-sm text-blue-600 font-medium mb-2">
          Admin Mode – You can edit but not change workflow
        </p>
      )}

      <h2 className="text-xl font-semibold text-gray-800">
        Politically Exposed Person / Head of International Organization Checklist
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1 Name */}
        <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Name of individual under review
          </label>
          <input
            type="text"
            name="txtIndividual"
            value={formData.txtIndividual}
            onChange={(e) => {
              const value = e.target.value.slice(0, 100); // max 100 chars
              handleChange({
                target: { name: "txtIndividual", value },
              });
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">
              {formData.txtIndividual.length}/100
            </span>
          </div>
        </div>
        {/* 2A */}
        <div>
          <p className="font-medium">2A. Determine whether the individual is:</p>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determine1"
              checked={formData.chkOpt_Determine1}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Politically exposed foreign person
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determine2"
              checked={formData.chkOpt_Determine2}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Politically exposed domestic person
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determine3"
              checked={formData.chkOpt_Determine3}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Head of international organization
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determine4"
              checked={formData.chkOpt_Determine4}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            None of the above
          </label>
        </div>
        {/* 2B */}
        <div>
          <p className="font-medium">2B. How was this determination made?</p>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determination1"
              checked={formData.chkOpt_Determination1}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Asked individual
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determination2"
              checked={formData.chkOpt_Determination2}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Internet search
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determination3"
              checked={formData.chkOpt_Determination3}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Commercial PEP/HIO database
          </label>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Determination4"
              checked={formData.chkOpt_Determination4}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Other
          </label>
          <div className="flex flex-col w-full">
            <input
              type="text"
              name="txtDeterminationOther"
              value={formData.txtDeterminationOther}
              placeholder="Explain..."
              onChange={(e) => {
                const value = e.target.value.slice(0, 80); // max 80 chars
                handleChange({
                  target: { name: "txtDeterminationOther", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.txtDeterminationOther.length}/80
              </span>
            </div>
          </div>
        </div>
        {/* Date */}
        <div>
          <label>Determination Date</label>
          <input
            type="date"
            name="txtDetermineDate"
            value={formData.txtDetermineDate}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2"
          />
        </div>
        {/* Position */}
        <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Position held by PEP/HIO
          </label>
          <input
            type="text"
            name="txtPEP"
            value={formData.txtPEP}
            onChange={(e) => {
              const value = e.target.value.slice(0, 100); // max 100 chars
              handleChange({
                target: { name: "txtPEP", value },
              });
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">
              {formData.txtPEP.length}/100
            </span>
          </div>
        </div>

        {/* Organization */}
        <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Organization Name
          </label>
          <input
            type="text"
            name="txtOrganization"
            value={formData.txtOrganization}
            onChange={(e) => {
              const value = e.target.value.slice(0, 80); // max 80 chars

              handleChange({
                target: { name: "txtOrganization", value },
              });
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">
              {formData.txtOrganization.length}/80
            </span>
          </div>
        </div>
        {/* Risk */}
        <div className="space-y-2 mt-4">
          <p className="text-sm font-medium text-gray-700">
            6A. Is client high risk according to brokerage policies?
          </p>
          <div className="flex gap-6 mt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="chkOpt_Risk"
                value="yes"
                checked={formData.chkOpt_Risk === "yes"}
                onChange={handleChange}
                className="accent-[#B8860B]"
              />
              Yes
            </label>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="chkOpt_Risk"
                value="no"
                checked={formData.chkOpt_Risk === "no"}
                onChange={handleChange}
                className="accent-[#B8860B]"
              />
              No
            </label>
          </div>
        </div>

        <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Source of individual’s wealth
          </label>
          <input
            type="text"
            name="txtSource"
            value={formData.txtSource}
            onChange={(e) => {
              const value = e.target.value.slice(0, 180); // max 180 chars
              handleChange({
                target: { name: "txtSource", value },
              });
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">
              {formData.txtSource.length}/180
            </span>
          </div>
        </div>
        {/* Completed */}
        <div>
          <label className="flex gap-2">
            <input
              type="checkbox"
              name="chkOpt_Completed"
              checked={formData.chkOpt_Completed}
              onChange={handleChange}
              className="accent-[#B8860B]"
            />
            Enhanced measures completed
          </label>
        </div>
        {/* 7A */}
        <div className="space-y-2 mt-4">
          <p className="text-sm font-medium text-gray-700">
            If $100,000 received — Is individual high risk?
          </p>
          <div className="flex gap-6 mt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="radio_group_27zujm"
                value="yes"
                checked={formData.radio_group_27zujm === "yes"}
                onChange={handleChange}
                className="accent-[#B8860B]"
              />
              Yes
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="radio_group_27zujm"
                value="no"
                checked={formData.radio_group_27zujm === "no"}
                onChange={handleChange}
                className="accent-[#B8860B]"
              />
              No
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Cash Source */}
          <div className="flex flex-col">
            <label htmlFor="">Cash Source</label>
            <input
              type="text"
              name="txtCashSource"
              value={formData.txtCashSource}
              placeholder="Cash Source"
              onChange={(e) => {
                const value = e.target.value.slice(0, 100);
                handleChange({
                  target: { name: "txtCashSource", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.txtCashSource.length}/100
              </span>
            </div>
          </div>
          {/* Wealth Source */}
          <div className="flex flex-col">
            <label htmlFor="">Wealth Source</label>
            <input
              type="text"
              name="txtWealthSource"
              value={formData.txtWealthSource}
              placeholder="Wealth Source"
              onChange={(e) => {
                const value = e.target.value.slice(0, 100);
                handleChange({
                  target: { name: "txtWealthSource", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.txtWealthSource.length}/100
              </span>
            </div>
          </div>
          {/* Management */}
          <div className="flex flex-col">
            <label htmlFor="">Management</label>
            <input
              type="text"
              name="txtManagement"
              value={formData.txtManagement}
              placeholder="Management"
              onChange={(e) => {
                const value = e.target.value.slice(0, 100);

                handleChange({
                  target: { name: "txtManagement", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.txtManagement.length}/100
              </span>
            </div>
          </div>

        </div>


        <div className="flex flex-col">
          <label htmlFor="">Management Date</label>
          <input
            type="date"
            name="txtManagementDate"
            value={formData.txtManagementDate}
            onChange={handleChange}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>


        {/* ================= ADMIN ACTIONS ================= */}
        {isAdmin && (
          <div className="flex flex-col sm:flex-row justify-between gap-3 pt-6 border-t">
            {/* Party Docs List */}
            <button
              type="button"
              onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
              className="w-full sm:w-auto px-5 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200"
            >
              Party Docs List
            </button>

            {/* Generate PDF */}
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-bronze text-white rounded-lg"
            >
              Generate PDF
            </button>
          </div>
        )}

      </form>
    </div>
  );
}
