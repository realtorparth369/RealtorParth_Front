import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function CrgForm() {
  const navigate = useNavigate();
  const { id } = useParams(); // 🔥 partyId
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


  const [, setIsSaved] = useState(false);
  const [formData, setFormData] = useState({
    consumerPrintName1: "",
    consumerEmail1: "",

    consumerPrintName2: "",
    consumerEmail2: "",

    signedDateM: "",
    signedDateD: "",
    signedYear: ""
  });

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        const [partyRes, transactionRes, adminRes, crgRes] = await Promise.all([
          fetch(
            `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
            { signal: controller.signal }
          ),
          fetch(
            `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
            { signal: controller.signal }
          ),
          fetch(
            `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
            { signal: controller.signal }
          ),
          fetch(
            `https://realtorparth.ca/api/crgpdf/crg/user/${id}`,
            { signal: controller.signal }
          ),
        ]);

        clearTimeout(timeout);

        const parseJSON = async (res: Response) => {
          try {
            return await res.json();
          } catch {
            throw new Error("Invalid server response");
          }
        };

        const [partysettingsJson, , , crgJson] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(crgRes),
        ]);

        if (
          !partyRes.ok ||
          !transactionRes.ok ||
          !adminRes.ok ||
          !crgRes.ok
        ) {
          throw new Error("Failed to load data");
        }

        const partysettings = partysettingsJson?.data || {};
        const cleanData = crgJson?.data || {};

        // ===============================
        // Identity Data
        // ===============================

        const passport =
          partysettings?.identityData?.passport?.fullName
            ? partysettings.identityData.passport
            : null;

        const license =
          partysettings?.identityData?.license?.fullName
            ? partysettings.identityData.license
            : null;

        const fullName =
          passport?.fullName ||
          license?.fullName ||
          partysettings?.name ||
          "";

        setFormData((prev: any) => ({
          ...prev,

          consumerPrintName1:
            cleanData?.consumerPrintName1 ||
            prev.consumerPrintName1 ||
            fullName,

          consumerEmail1:
            cleanData?.consumerEmail1 ||
            prev.consumerEmail1 ||
            partysettings?.email ||
            "",

          ...cleanData,
        }));

        if (crgJson?.data) {
          setIsSaved(true);
        }
      } catch (err: any) {
        console.error("LOAD ERROR:", err);

        if (err.name === "AbortError") {
          toast.error("Request timed out");
        } else if (err.name === "TypeError") {
          toast.error("Server Down or Network error");
        } else {
          toast.error(err.message || "Failed to load data");
        }
      }
    };

    loadData();
  }, [id]);

  // useEffect(() => {
  //   if (!id) return;
  //   const loadData = async () => {
  //     try {
  //       const controller = new AbortController();
  //       const timeout = setTimeout(() => controller.abort(), 15000);
  //       const [partyRes, transactionRes, adminRes, crgRes] = await Promise.all([
  //         fetch(`https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`, { signal: controller.signal }),
  //         fetch(`https://realtorparth.ca/api/transactions/transaction/settings/${id}`, { signal: controller.signal }),
  //         fetch(`https://realtorparth.ca/api/admin/settings/by-party/${id}`, { signal: controller.signal }),
  //         fetch(`https://realtorparth.ca/api/crgpdf/crg/user/${id}`, { signal: controller.signal })
  //       ]);
  //       clearTimeout(timeout);
  //       const parseJSON = async (res: Response) => {
  //         try {
  //           return await res.json();
  //         } catch {
  //           throw new Error("Invalid server response");
  //         }
  //       };
  //       const [partysettingsJson, , , crgJson] =
  //         await Promise.all([
  //           parseJSON(partyRes),
  //           parseJSON(transactionRes),
  //           parseJSON(adminRes),
  //           parseJSON(crgRes)
  //         ]);
  //       if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !crgRes.ok) {
  //         throw new Error("Failed to load data");
  //       }
  //       const partysettings = partysettingsJson?.data || {};
  //       const cleanData = crgJson?.data || {};
  //       setFormData((prev: any) => ({
  //         ...prev,
  //         consumerPrintName1: prev.consumerPrintName1 || partysettings?.name || "",
  //         consumerEmail1: prev.consumerEmail1 || partysettings.email,
  //         ...cleanData
  //       }));
  //       if (crgJson?.data) {
  //         setIsSaved(true);
  //       }
  //     } catch (err: any) {
  //       console.error("LOAD ERROR:", err);
  //       if (err.name === "AbortError") {
  //         toast.error("Request timed out");
  //       } else if (err.name === "TypeError") {
  //         toast.error("Server Down or Network error");
  //       } else {
  //         toast.error(err.message || "Failed to load data");
  //       }
  //     }
  //   };
  //   loadData();
  // }, [id]);

  /* ===============================
     INPUT CHANGE
  =============================== */
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: any, sendEmail = false) => {
    e.preventDefault();
    if (!id) {
      toast.error("Party not found");
      return;
    }
    try {
      const payload = {
        ...formData,
        partyId: id,
        sendEmail,
        isAdmin
      };
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(
        "https://realtorparth.ca/api/crgpdf/generate-crg",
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
        throw new Error("Request failed");
      }
      const contentType = res.headers.get("content-type");
      /* ===============================
         🟡 ADMIN → PDF DOWNLOAD
      =============================== */
      if (contentType?.includes("application/pdf")) {
        const blob = await res.blob();
        if (!blob) throw new Error("Invalid PDF response");
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "CRG_Filled.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success("Updated successfully ✅");
        return;
      }

      /* ===============================
         🟢 NORMAL SAVE
      =============================== */
      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }
      toast.success("Customer Relationship Guide saved ✅");
    } catch (err: any) {
      console.error(err);
      if (err.name === "AbortError") {
        toast.error("Request timed out");
      } else if (err.name === "TypeError") {
        toast.error("Server Down or Network error");
      } else {
        toast.error(err.message || "Error processing request");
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
      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Consumer Relationships Guide
        </h2>
        <p className="text-sm text-gray-500">
          Real estate professionals must present and discuss this guide.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* ================= Consumer 1 ================= */}
          <div className="flex flex-col gap-4">
            {/* Name */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">
                Consumer 1 Print Name
              </label>
              <input
                type="text"
                name="consumerPrintName1"
                value={formData.consumerPrintName1}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "consumerPrintName1", value },
                  });
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.consumerPrintName1.length}/80
                </span>
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">
                Consumer 1 Email
              </label>
              <input
                type="email"
                name="consumerEmail1"
                value={formData.consumerEmail1}
                onChange={handleChange}
                placeholder="consumer1@example.com"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* ================= Consumer 2 ================= */}
          <div className="flex flex-col gap-4">
            {/* Name */}
            <div className="flex flex-col">
              <label className="text-sm text-gray-600">
                Consumer 2 Print Name (Optional)
              </label>
              <input
                type="text"
                name="consumerPrintName2"
                value={formData.consumerPrintName2}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "consumerPrintName2", value },
                  });
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.consumerPrintName2.length}/80
                </span>
              </div>
            </div>

            {/* Email (Only if Consumer 2 exists) */}
            {formData.consumerPrintName2.trim() && (
              <div className="flex flex-col">
                <label className="text-sm text-gray-600">
                  Consumer 2 Email
                </label>
                <input
                  type="email"
                  name="consumerEmail2"
                  value={formData.consumerEmail2}
                  onChange={handleChange}
                  placeholder="consumer2@example.com"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
        </div>
        {/* <div className="grid md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">
              Consumer Print Name
            </label>
            <input
              type="text"
              name="consumerPrintName1"
              value={formData.consumerPrintName1}
              onChange={(e) => {
                const value = e.target.value.slice(0, 80);
                handleChange({
                  target: { name: "consumerPrintName1", value },
                });
              }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.consumerPrintName1.length}/80
              </span>
            </div>
          </div>
          <div className="flex flex-col">
            <label className="text-sm text-gray-600">
              Consumer Print Name
            </label>
            <input
              type="text"
              name="consumerPrintName2"
              value={formData.consumerPrintName2}
              onChange={(e) => {
                const value = e.target.value.slice(0, 80);
                handleChange({
                  target: { name: "consumerPrintName2", value },
                });
              }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {formData.consumerPrintName2.length}/80
              </span>
            </div>
          </div>

        </div> */}
        {/* Signature placeholders */}
        <div className="grid md:grid-cols-2 gap-4">
          <input
            disabled
            className="w-full border rounded-lg px-3 py-2 bg-gray-100"
            placeholder="Signature will appear here"
          />
          <input
            disabled
            className="w-full border rounded-lg px-3 py-2 bg-gray-100"
            placeholder="Signature will appear here"
          />
        </div>

        {/* Buttons */}
        {/* ================= ADMIN ACTIONS ================= */}
        {isAdmin && (
          <div className="pt-6 border-t">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              {/* Party Docs List */}
              <button
                type="button"
                onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
                className="w-full sm:w-auto px-5 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200"
              >
                Party Docs List
              </button>
              {/* Save */}
              <button
                type="button"
                onClick={(e) => handleSubmit(e, false)}
                className="w-full sm:w-auto px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
