import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function EBRAA() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  const isAdmin = mode === "admin";
  const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);
  const [, setIsSaved] = useState(false);

  const [formData, setFormData] = useState({
    agreementNumber: "",
    brokerageName1: "",
    brokerageName2: "",
    buyerName1: "",
    buyerName2: "",
    agreementRef: "",
    effectiveTime: "",
    effectiveDate: "",
    endTime: "",
    endDate: "",
    propertyType: "",
    marketAreas: "",
    otherAmendments: "",
    signedDate: "",
    buyerPrint1: "",
    buyerPrint2: "",
    witnessPrint1: "",
    witnessPrint2: "",
    repPrintName: "",
    buyerEmail1: "",
    buyerEmail2: "",
    witnessEmail1: "",
    witnessEmail2: "",
    repEmail: "",
  });

  useEffect(() => {
    if (!isAdmin) {
      setCheckingTransactionAuth(false);
      return;
    }

    const transactionUser = localStorage.getItem("transactionUser");

    if (!transactionUser) {
      navigate("/admin/transactions/login", {
        replace: true,
      });
      return;
    }

    try {
      const parsedUser = JSON.parse(transactionUser);

      if (!parsedUser || typeof parsedUser !== "object") {
        localStorage.removeItem("transactionUser");

        navigate("/admin/transactions/login", {
          replace: true,
        });

        return;
      }

      setCheckingTransactionAuth(false);
    } catch (error) {
      console.error("Invalid transaction user:", error);

      localStorage.removeItem("transactionUser");

      navigate("/admin/transactions/login", {
        replace: true,
      });
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        const [partyRes, transactionRes, adminRes, ebraaRes] =
          await Promise.all([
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
              `https://realtorparth.ca/api/ebraapdf/buyer-amendment/user/${id}`,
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

        const [
          partysettingsJson,
          transactionJson,
          adminJson,
          ebraaJson,
        ] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(ebraaRes),
        ]);

        if (
          !partyRes.ok ||
          !transactionRes.ok ||
          !adminRes.ok ||
          !ebraaRes.ok
        ) {
          throw new Error("Failed to load data");
        }

        const partysettings = partysettingsJson?.data || {};
        const transactionsettings = transactionJson?.data || {};
        const settings = adminJson?.data || {};
        const cleanData = ebraaJson?.data || {};

        const passport =
          partysettings?.identityData?.passport?.fullName
            ? partysettings.identityData.passport
            : null;

        const license =
          partysettings?.identityData?.license?.fullName
            ? partysettings.identityData.license
            : null;

        const buyerFullName =
          passport?.fullName ||
          license?.fullName ||
          partysettings?.name ||
          "";

        setFormData((prev: any) => ({
          ...prev,

          buyerName1:
            cleanData?.buyerName1 ||
            prev.buyerName1 ||
            buyerFullName,

          buyerPrint1:
            cleanData?.buyerPrint1 ||
            prev.buyerPrint1 ||
            buyerFullName,

          buyerEmail1:
            cleanData?.buyerEmail1 ||
            prev.buyerEmail1 ||
            partysettings?.email ||
            "",

          buyerName2:
            cleanData?.buyerName2 ||
            prev.buyerName2 ||
            "",

          buyerEmail2:
            cleanData?.buyerEmail2 ||
            prev.buyerEmail2 ||
            "",

          agreementNumber:
            cleanData?.agreementNumber ||
            prev.agreementNumber ||
            transactionsettings?.agreementnumber ||
            "",

          agreementRef:
            cleanData?.agreementRef ||
            prev.agreementRef ||
            transactionsettings?.agreementnumber ||
            "",

          brokerageName1:
            cleanData?.brokerageName1 ||
            prev.brokerageName1 ||
            settings?.brokerageName ||
            "",

          brokerageName2:
            cleanData?.brokerageName2 ||
            prev.brokerageName2 ||
            settings?.repName ||
            "",

          repPrintName:
            cleanData?.repPrintName ||
            prev.repPrintName ||
            settings?.repName ||
            "",

          repEmail:
            cleanData?.repEmail ||
            prev.repEmail ||
            settings?.repEmail ||
            "",

          witnessEmail1:
            cleanData?.witnessEmail1 ||
            prev.witnessEmail1 ||
            "",

          witnessEmail2:
            cleanData?.witnessEmail2 ||
            prev.witnessEmail2 ||
            "",

          ...cleanData,
        }));

        if (ebraaJson?.data) {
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

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setFormData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!id) {
      toast.error("Party not found");
      return;
    }

    try {
      const payload = {
        ...formData,
        partyId: id,
        isAdmin,
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      const res = await fetch(
        "https://realtorparth.ca/api/ebraapdf/generate-buyer-amendment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error("Request failed");
      }

      const data = await res.json();

      if (isAdmin) {
        toast.success(
          "Exclusive Buyer Representation Agreement Amendment saved ✅"
        );
        return;
      }

      if (data?.signingUrl) {
        window.location.href = data.signingUrl;
        return;
      }

      throw new Error("No signing URL received.");
    } catch (err: any) {
      console.error(err);

      if (err.name === "AbortError") {
        toast.error("Request timed out");
      } else if (err.name === "TypeError") {
        toast.error("Server Down or Network error");
      } else {
        toast.error(err.message || "Error starting signing process");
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
    <div className="max-w-4xl mx-auto space-y-8">
      {isAdmin && (
        <p className="text-sm text-blue-600 font-medium mb-2">
          Admin Mode – You can edit but not change workflow
        </p>
      )}

      <h2 className="text-xl font-semibold">
        EXCLUSIVE BUYER REPRESENTATION AGREEMENT AMENDMENT
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="font-semibold">THE BROKERAGE (WE)</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="w-full md:max-w-[260px]">
                <label className="block text-sm mb-1">
                  Agreement Number
                </label>

                <input
                  type="text"
                  name="agreementNumber"
                  value={formData.agreementNumber}
                  onChange={handleChange}
                  className="input w-full"
                />
              </div>
            </div>

            <hr />

            <div className="flex flex-col">
              <label className="block text-sm mb-1">Name</label>

              <input
                name="brokerageName1"
                value={formData.brokerageName1}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);
                  handleChange({
                    target: { name: "brokerageName1", value },
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.brokerageName1.length}/100
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <label className="block text-sm mb-1">Name</label>

              <input
                name="brokerageName2"
                value={formData.brokerageName2}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);
                  handleChange({
                    target: { name: "brokerageName2", value },
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.brokerageName2.length}/100
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">THE BUYER (YOU)</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="block text-sm mb-1">Name</label>

              <input
                name="buyerName1"
                value={formData.buyerName1}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "buyerName1", value },
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.buyerName1.length}/80
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <label className="block text-sm mb-1">Name</label>

              <input
                name="buyerName2"
                value={formData.buyerName2}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "buyerName2", value },
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex justify-end mt-1">
                <span className="text-xs text-gray-400">
                  {formData.buyerName2.length}/80
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col w-full">
          <label className="text-sm text-gray-600">
            We and you wish to amend the Exclusive Buyer Representation Agreement #
          </label>

          <input
            name="agreementRef"
            value={formData.agreementRef}
            onChange={(e) => {
              const value = e.target.value.slice(0, 40);
              handleChange({
                target: { name: "agreementRef", value },
              });
            }}
            className="border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">
              {formData.agreementRef.length}/40
            </span>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">
            This amendment is effective as of
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">
                Time
              </label>

              <input
                type="time"
                name="effectiveTime"
                value={formData.effectiveTime}
                onChange={handleChange}
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Date
              </label>

              <input
                type="date"
                name="effectiveDate"
                value={formData.effectiveDate}
                onChange={handleChange}
                className="input w-full"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">1. End Date</h3>

          <p className="text-sm mb-2">
            The end date of the Exclusive Buyer Representation Agreement is amended to:
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">
                Time
              </label>

              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Date
              </label>

              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="input w-full"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="font-semibold">2. Search Criteria</h3>

          <p className="text-sm">
            The search criteria is amended to:
          </p>

          <div className="flex flex-col">
            <label>Property Type:</label>

            <input
              name="propertyType"
              value={formData.propertyType}
              placeholder="Property Type"
              onChange={(e) => {
                const value = e.target.value.slice(0, 100);
                handleChange({
                  target: { name: "propertyType", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <span className="text-xs text-gray-400 mt-1 text-right">
              {formData.propertyType.length}/100
            </span>
          </div>

          <div className="flex flex-col">
            <label>Market Area(s):</label>

            <input
              name="marketAreas"
              value={formData.marketAreas}
              placeholder="Market Area(s)"
              onChange={(e) => {
                const value = e.target.value.slice(0, 100);
                handleChange({
                  target: { name: "marketAreas", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <span className="text-xs text-gray-400 mt-1 text-right">
              {formData.marketAreas.length}/100
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold">
            3. Other Amendments (if any)
          </h3>

          <div className="flex flex-col">
            <textarea
              name="otherAmendments"
              value={formData.otherAmendments}
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "otherAmendments", value },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <span className="text-xs text-gray-400 mt-1 text-right">
              {formData.otherAmendments.length}/1000
            </span>
          </div>
        </div>

        <p className="text-sm">
          All other terms of the Exclusive Buyer Representation Agreement remain the same.
        </p>

        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">
            SIGNED AND DATED on
          </h3>

          <input
            type="date"
            name="signedDate"
            value={formData.signedDate}
            onChange={handleChange}
            className="input w-full"
          />
        </div>

        <div>
          <h3 className="font-semibold">Buyer Signatures</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              disabled
              className="input bg-gray-100"
              placeholder="Signature of Buyer 1"
            />

            <input
              disabled
              className="input bg-gray-100"
              placeholder="Signature of Buyer 2"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <input
                name="buyerPrint1"
                value={formData.buyerPrint1}
                onChange={handleChange}
                className="input mt-2"
                placeholder="Print Name of Buyer 1"
              />

              <input
                type="email"
                name="buyerEmail1"
                value={formData.buyerEmail1}
                onChange={handleChange}
                className="input"
                placeholder="Email of Buyer 1"
              />
            </div>

            <div className="flex flex-col gap-2">
              <input
                name="buyerPrint2"
                value={formData.buyerPrint2}
                onChange={handleChange}
                className="input mt-2"
                placeholder="Print Name of Buyer 2"
              />

              {formData.buyerName2.trim() && (
                <input
                  type="email"
                  name="buyerEmail2"
                  value={formData.buyerEmail2}
                  onChange={handleChange}
                  className="input"
                  placeholder="Email of Buyer 2"
                />
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Witness</h3>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              disabled
              className="input bg-gray-100"
              placeholder="Signature of Witness 1"
            />

            <input
              disabled
              className="input bg-gray-100"
              placeholder="Signature of Witness 2"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <input
                name="witnessPrint1"
                value={formData.witnessPrint1}
                placeholder="Print Name of Witness 1"
                onChange={handleChange}
                className="input mt-2"
              />

              {formData.witnessPrint1.trim() && (
                <input
                  type="email"
                  name="witnessEmail1"
                  value={formData.witnessEmail1}
                  onChange={handleChange}
                  className="input"
                  placeholder="Email of Witness 1"
                />
              )}
            </div>

            <div className="flex flex-col gap-2">
              <input
                name="witnessPrint2"
                value={formData.witnessPrint2}
                placeholder="Print Name of Witness 2"
                onChange={handleChange}
                className="input mt-2"
              />

              {formData.witnessPrint2.trim() && (
                <input
                  type="email"
                  name="witnessEmail2"
                  value={formData.witnessEmail2}
                  onChange={handleChange}
                  className="input"
                  placeholder="Email of Witness 2"
                />
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">
            Brokerage Representative
          </h3>

          <input
            disabled
            className="input bg-gray-100"
            placeholder="Signature of Brokerage Representative"
          />

          <input
            name="repPrintName"
            value={formData.repPrintName}
            placeholder="Print Name of Brokerage Representative"
            onChange={handleChange}
            className="input mt-2"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
          <button
            type="button"
            onClick={() =>
              navigate(`/admin/transactions/partypdfdata/${id}`)
            }
            className="w-full sm:w-auto btn-secondary"
          >
            ← Party Docs List
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}



























// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function EBRAA() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // 🔥 partyId
//   const [searchParams] = useSearchParams();
//   const mode = searchParams.get("mode"); // "admin" or null
//   // const isAdmin = mode === "admin";

  
//   const isAdmin = mode === "admin";
//   const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

//   useEffect(() => {
//     // Normal user mode does not require transaction login
//     if (!isAdmin) {
//       setCheckingTransactionAuth(false);
//       return;
//     }

//     const transactionUser =
//       localStorage.getItem("transactionUser");

//     // No transaction account is logged in
//     if (!transactionUser) {
//       navigate("/admin/transactions/login", {
//         replace: true,
//       });
//       return;
//     }

//     // Make sure transactionUser is valid JSON
//     try {
//       const parsedUser = JSON.parse(transactionUser);

//       // Invalid/empty transaction user
//       if (
//         !parsedUser ||
//         typeof parsedUser !== "object"
//       ) {
//         localStorage.removeItem("transactionUser");

//         navigate("/admin/transactions/login", {
//           replace: true,
//         });

//         return;
//       }

//       // Transaction account exists
//       setCheckingTransactionAuth(false);
//     } catch (error) {
//       console.error(
//         "Invalid transaction user:",
//         error
//       );

//       localStorage.removeItem("transactionUser");

//       navigate("/admin/transactions/login", {
//         replace: true,
//       });
//     }
//   }, [isAdmin, navigate]);

  
//   const [, setIsSaved] = useState(false);
//   const [formData, setFormData] = useState({
//     agreementNumber: "",
//     brokerageName1: "",
//     brokerageName2: "",
//     buyerName1: "",
//     buyerName2: "",
//     agreementRef: "",
//     effectiveTime: "",
//     effectiveDate: "",
//     endTime: "",
//     endDate: "",
//     propertyType: "",
//     marketAreas: "",
//     otherAmendments: "",
//     signedDate: "",
//     buyerPrint1: "",
//     buyerPrint2: "",
//     witnessPrint1: "",
//     witnessPrint2: "",
//     repPrintName: "", 
    
//     buyerEmail1: "",
//     buyerEmail2: "",

//     witnessEmail1: "",
//     witnessEmail2: "",

//     repEmail: "",
//   });
//   /* ===============================
//      LOAD SAVED DATA (BY PARTY)
//   =============================== */

//   useEffect(() => {
//   if (!id) return;

//   const loadData = async () => {
//     try {
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 15000);

//       const [partyRes, transactionRes, adminRes, ebraaRes] =
//         await Promise.all([
//           fetch(
//             `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
//             { signal: controller.signal }
//           ),
//           fetch(
//             `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
//             { signal: controller.signal }
//           ),
//           fetch(
//             `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
//             { signal: controller.signal }
//           ),
//           fetch(
//             `https://realtorparth.ca/api/ebraapdf/buyer-amendment/user/${id}`,
//             { signal: controller.signal }
//           ),
//         ]);

//       clearTimeout(timeout);

//       const parseJSON = async (res: Response) => {
//         try {
//           return await res.json();
//         } catch {
//           throw new Error("Invalid server response");
//         }
//       };

//       const [
//         partysettingsJson,
//         transactionJson,
//         adminJson,
//         ebraaJson,
//       ] = await Promise.all([
//         parseJSON(partyRes),
//         parseJSON(transactionRes),
//         parseJSON(adminRes),
//         parseJSON(ebraaRes),
//       ]);

//       if (
//         !partyRes.ok ||
//         !transactionRes.ok ||
//         !adminRes.ok ||
//         !ebraaRes.ok
//       ) {
//         throw new Error("Failed to load data");
//       }

//       const partysettings = partysettingsJson?.data || {};
//       const transactionsettings = transactionJson?.data || {};
//       const settings = adminJson?.data || {};
//       const cleanData = ebraaJson?.data || {};

//       // ===============================
//       // Identity Data
//       // ===============================

//       const passport =
//         partysettings?.identityData?.passport?.fullName
//           ? partysettings.identityData.passport
//           : null;

//       const license =
//         partysettings?.identityData?.license?.fullName
//           ? partysettings.identityData.license
//           : null;

//       const buyerFullName =
//         passport?.fullName ||
//         license?.fullName ||
//         partysettings?.name ||
//         "";

//       setFormData((prev: any) => ({
//         ...prev,

//         buyerName1:
//           cleanData?.buyerName1 ||
//           prev.buyerName1 ||
//           buyerFullName,

//         buyerPrint1:
//           cleanData?.buyerPrint1 ||
//           prev.buyerPrint1 ||
//           buyerFullName,

//         buyerEmail1:
//           cleanData?.buyerEmail1 ||
//           prev.buyerEmail1 ||
//           partysettings?.email ||
//           "",

//         buyerName2:
//           cleanData?.buyerName2 ||
//           prev.buyerName2 ||
//           "",

//         buyerEmail2:
//           cleanData?.buyerEmail2 ||
//           prev.buyerEmail2 ||
//           "",

//         agreementNumber:
//           cleanData?.agreementNumber ||
//           prev.agreementNumber ||
//           transactionsettings?.agreementnumber ||
//           "",

//         agreementRef:
//           cleanData?.agreementRef ||
//           prev.agreementRef ||
//           transactionsettings?.agreementnumber ||
//           "",

//         brokerageName1:
//           cleanData?.brokerageName1 ||
//           prev.brokerageName1 ||
//           settings?.brokerageName ||
//           "",

//         brokerageName2:
//           cleanData?.brokerageName2 ||
//           prev.brokerageName2 ||
//           settings?.repName ||
//           "",

//         repPrintName:
//           cleanData?.repPrintName ||
//           prev.repPrintName ||
//           settings?.repName ||
//           "",

//         repEmail:
//           cleanData?.repEmail ||
//           prev.repEmail ||
//           settings?.repEmail ||
//           "",

//         witnessEmail1:
//           cleanData?.witnessEmail1 ||
//           prev.witnessEmail1 ||
//           "",

//         witnessEmail2:
//           cleanData?.witnessEmail2 ||
//           prev.witnessEmail2 ||
//           "",

//         ...cleanData,
//       }));

//       if (ebraaJson?.data) {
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

//   // useEffect(() => {
//   //   if (!id) return;
//   //   const loadData = async () => {
//   //     try {
//   //       const controller = new AbortController();
//   //       const timeout = setTimeout(() => controller.abort(), 15000);
//   //       const [partyRes, transactionRes, adminRes, ebraaRes] = await Promise.all([
//   //         fetch(`https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`, { signal: controller.signal }),
//   //         fetch(`https://realtorparth.ca/api/transactions/transaction/settings/${id}`, { signal: controller.signal }),
//   //         fetch(`https://realtorparth.ca/api/admin/settings/by-party/${id}`, { signal: controller.signal }),
//   //         fetch(`https://realtorparth.ca/api/ebraapdf/buyer-amendment/user/${id}`, { signal: controller.signal })
//   //       ]);
//   //       clearTimeout(timeout);
//   //       const parseJSON = async (res: Response) => {
//   //         try {
//   //           return await res.json();
//   //         } catch {
//   //           throw new Error("Invalid server response");
//   //         }
//   //       };
//   //       const [partysettingsJson, transactionJson, adminJson, ebraaJson] =
//   //         await Promise.all([
//   //           parseJSON(partyRes),
//   //           parseJSON(transactionRes),
//   //           parseJSON(adminRes),
//   //           parseJSON(ebraaRes)
//   //         ]);
//   //       if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !ebraaRes.ok) {
//   //         throw new Error("Failed to load data");
//   //       }
//   //       const partysettings = partysettingsJson?.data || {};
//   //       const transactionsettings = transactionJson?.data || {};
//   //       const settings = adminJson?.data || {};
//   //       const cleanData = ebraaJson?.data || {};
//   //       setFormData((prev: any) => ({
//   //         ...prev,

//   //         buyerName1: prev.buyerName1 || partysettings?.name || "",
//   //         buyerPrint1: prev.buyerPrint1 || partysettings?.name || "",
//   //         buyerEmail1: prev.buyerEmail1 || partysettings?.email || "",
//   //         buyerName2: prev.buyerName2 || cleanData?.buyerName2 || "",
//   //         buyerEmail2: prev.buyerEmail2 || cleanData?.buyerEmail2 || "",
//   //         agreementNumber: prev.agreementNumber || transactionsettings?.agreementnumber || "",
//   //         agreementRef: prev.agreementRef || transactionsettings?.agreementnumber || "",
//   //         brokerageName1: prev.brokerageName1 || settings?.brokerageName || "",
//   //         brokerageName2: prev.brokerageName2 || settings?.repName || "",
//   //         repPrintName: prev.repPrintName || settings?.repName || "",
//   //         repEmail: prev.repEmail || settings?.repEmail || "",
//   //         witnessEmail1: prev.witnessEmail1 || cleanData?.witnessEmail1 || "",
//   //         witnessEmail2: prev.witnessEmail2 || cleanData?.witnessEmail2 || "",
//   //         ...cleanData
//   //       }));
//   //       if (ebraaJson?.data) {
//   //         setIsSaved(true);
//   //       }
//   //     } catch (err: any) {
//   //       console.error("LOAD ERROR:", err);
//   //       if (err.name === "AbortError") {
//   //         toast.error("Request timed out");
//   //       } else if (err.name === "TypeError") {
//   //         toast.error("Server Down or Network error");
//   //       } else {
//   //         toast.error(err.message || "Failed to load data");
//   //       }
//   //     }
//   //   };
//   //   loadData();
//   // }, [id]);

//   /* ===============================
//      HANDLE INPUT
//   =============================== */
//   const handleChange = (e: any) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   /* ===============================
//      SUBMIT (ONLY PARTY ID)
//   =============================== */
//   const handleSubmit = async (e: any) => {
//     e.preventDefault();
//     if (!id) {
//       toast.error("Party not found");
//       return;
//     }
//     try {
//       const payload = {
//         ...formData,
//         partyId: id,
//         isAdmin
//       };
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 20000);
//       const res = await fetch(
//         "https://realtorparth.ca/api/ebraapdf/generate-buyer-amendment",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify(payload),
//           signal: controller.signal
//         }
//       );
//       clearTimeout(timeout);
//       if (!res.ok) {
//         throw new Error("Request failed");
//       }
//       const data = await res.json();
//       /* ===============================
//          ADMIN SAVE
//       =============================== */
//       if (isAdmin) {
//         toast.success("Exclusive Buyer Representation Agreement Amendment saved ✅");
//         return;
//       }
//       /* ===============================
//          EMBEDDED SIGNING
//       =============================== */
//       if (data?.signingUrl) {
//         window.location.href = data.signingUrl;
//         return;
//       }
//       throw new Error("No signing URL received.");
//     } catch (err: any) {
//       console.error(err);
//       if (err.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (err.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(err.message || "Error starting signing process");
//       }
//     }
//   };


  
//   if (isAdmin && checkingTransactionAuth) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <p className="text-slate-500">
//           Checking transaction authentication...
//         </p>
//       </div>
//     );
//   }


//   return (
//     <div className="max-w-4xl mx-auto space-y-8">
//       {isAdmin && (
//         <p className="text-sm text-blue-600 font-medium mb-2">
//           Admin Mode – You can edit but not change workflow
//         </p>
//       )}
//       <h2 className="text-xl font-semibold">
//         Exclusive Buyer Representation Agreement Amendment
//       </h2>
//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* BROKERAGE */}
//         <div>
//           <h3 className="font-semibold">THE BROKERAGE (WE)</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div className="flex flex-col md:flex-row justify-between gap-4">
//               <div className="w-full md:max-w-[260px]">
//                 <label className="block text-sm mb-1">
//                   Agreement Number
//                 </label>
//                 <input
//                   type="text"
//                   name="agreementNumber"
//                   value={formData.agreementNumber}
//                   onChange={handleChange}
//                   className="input w-full"
//                 />
//               </div>
//             </div>
//             <hr />
//             {/* Brokerage 1 */}
//             <div className="flex flex-col">
//               <input
//                 name="brokerageName1"
//                 value={formData.brokerageName1}
//                 placeholder="Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 100);
//                   handleChange({
//                     target: { name: "brokerageName1", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.brokerageName1.length}/100
//                 </span>
//               </div>
//             </div>
//             {/* Brokerage 2 */}
//             <div className="flex flex-col">
//               <input
//                 name="brokerageName2"
//                 value={formData.brokerageName2}
//                 placeholder="Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 100);
//                   handleChange({
//                     target: { name: "brokerageName2", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.brokerageName2.length}/100
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//         {/* BUYER */}
//         <div>
//           <h3 className="font-semibold">THE BUYER (YOU)</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             {/* Buyer 1 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Buyer Name</label>
//               <input
//                 name="buyerName1"
//                 value={formData.buyerName1}
//                 placeholder="Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "buyerName1", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.buyerName1.length}/80
//                 </span>
//               </div>
//             </div>
//             {/* Buyer 2 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Buyer Name</label>
//               <input
//                 name="buyerName2"
//                 value={formData.buyerName2}
//                 placeholder="Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "buyerName2", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.buyerName2.length}/80
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//         {/* AGREEMENT REF */}
//         <div className="flex flex-col w-full">
//           <label className="text-sm text-gray-600">
//             Agreement # Being Amended
//           </label>
//           <input
//             name="agreementRef"
//             value={formData.agreementRef}
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 40);
//               handleChange({
//                 target: { name: "agreementRef", value },
//               });
//             }}
//             className="border border-gray-300 rounded-lg px-3 py-2 mt-1 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//           />
//           <div className="flex justify-end mt-1">
//             <span className="text-xs text-gray-400">
//               {formData.agreementRef.length}/40
//             </span>
//           </div>
//         </div>
//         {/* EFFECTIVE DATE */}
//         <div>
//           <h3 className="font-semibold">Amendment Effective Time & Date</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input
//               type="time"
//               name="effectiveTime"
//               value={formData.effectiveTime}
//               onChange={handleChange}
//               className="input"
//             />
//             <input
//               type="date"
//               name="effectiveDate"
//               value={formData.effectiveDate}
//               onChange={handleChange}
//               className="input"
//             />
//           </div>
//         </div>
//         {/* END DATE */}
//         <div>
//           <h3 className="font-semibold">1. End Time & Date</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input
//               type="time"
//               name="endTime"
//               value={formData.endTime}
//               onChange={handleChange}
//               className="input"
//             />
//             <input
//               type="date"
//               name="endDate"
//               value={formData.endDate}
//               onChange={handleChange}
//               className="input"
//             />
//           </div>
//         </div>
//         {/* SEARCH CRITERIA */}
//         <div className="flex flex-col gap-4">
//           <h3 className="font-semibold">2. Search Criteria</h3>
//           {/* Property Type */}
//           <div className="flex flex-col">
//             <label htmlFor="">Propert Type</label>
//             <input
//               name="propertyType"
//               value={formData.propertyType}
//               placeholder="Property Type"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 100);
//                 handleChange({
//                   target: { name: "propertyType", value },
//                 });
//               }}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.propertyType.length}/100
//             </span>
//           </div>
//           {/* Market Areas */}
//           <div className="flex flex-col">
//             <label htmlFor="">Market Areas</label>
//             <input
//               name="marketAreas"
//               value={formData.marketAreas}
//               placeholder="Market Areas"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 100);
//                 handleChange({
//                   target: { name: "marketAreas", value },
//                 });
//               }}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.marketAreas.length}/100
//             </span>
//           </div>
//         </div>
//         {/* OTHER AMENDMENTS */}
//         <div className="flex flex-col gap-3">
//           <h3 className="font-semibold">3. Other Amendments</h3>
//           <div className="flex flex-col">
//             <label htmlFor="">Other Amendments</label>
//             <textarea
//               name="otherAmendments"
//               value={formData.otherAmendments}
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 1000);
//                 handleChange({
//                   target: { name: "otherAmendments", value },
//                 });
//               }}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.otherAmendments.length}/1000
//             </span>
//           </div>
//         </div>
//         {/* BUYER */}
//         <div>
//           <h3 className="font-semibold">Buyer Signatures</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input disabled className="input bg-gray-100" placeholder="Signature of Buyer" />
//             <input disabled className="input bg-gray-100" placeholder="Signature of Buyer" />
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             {/* <input
//               name="buyerPrint1"
//               value={formData.buyerPrint1}
//               placeholder="Print Name"
//               onChange={handleChange}
//               className="input"
//             /> */}
//             <div className="flex flex-col gap-2">
//               <input
//                 name="buyerPrint1"
//                 value={formData.buyerName1}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Buyer Name"
//               />

//               <input
//                 type="email"
//                 name="buyerEmail1"
//                 value={formData.buyerEmail1}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Buyer 1 Email"
//               />
//             </div>
//             {/* <input
//               name="buyerPrint2"
//               value={formData.buyerPrint2}
//               placeholder="Print Name"
//               onChange={handleChange}
//               className="input"
//             /> */}
//             <div className="flex flex-col gap-2">
//               <input
//                 name="buyerPrint2"
//                 value={formData.buyerName2}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Buyer Name"
//               />

//               {formData.buyerName2.trim() && (
//                 <input
//                   type="email"
//                   name="buyerEmail2"
//                   value={formData.buyerEmail2}
//                   onChange={handleChange}
//                   className="input"
//                   placeholder="Buyer 2 Email"
//                 />
//               )}
//             </div>
//           </div>
//         </div>
//         {/* WITNESS */}
//         <div>
//           <h3 className="font-semibold">Witness</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input disabled className="input bg-gray-100" placeholder="Signature of Witness" />
//             <input disabled className="input bg-gray-100" placeholder="Signature of Witness" />
//           </div>
//           {/* <div className="grid md:grid-cols-2 gap-4">
//             <input
//               name="witnessPrint1"
//               value={formData.witnessPrint1}
//               placeholder="Print Name"
//               onChange={handleChange}
//               className="input"
//             />
//             <input
//               name="witnessPrint2"
//               value={formData.witnessPrint2}
//               placeholder="Print Name"
//               onChange={handleChange}
//               className="input"
//             />
//           </div> */}
//           <div className="grid md:grid-cols-2 gap-4">
//             <div className="flex flex-col gap-2">
//               <input
//                 name="witnessPrint1"
//                 value={formData.witnessPrint1}
//                 placeholder="Witness 1"
//                 onChange={handleChange}
//                 className="input"
//               />

//               {formData.witnessPrint1.trim() && (
//                 <input
//                   type="email"
//                   name="witnessEmail1"
//                   value={formData.witnessEmail1}
//                   onChange={handleChange}
//                   className="input"
//                   placeholder="Witness 1 Email"
//                 />
//               )}
//             </div>

//             <div className="flex flex-col gap-2">
//               <input
//                 name="witnessPrint2"
//                 value={formData.witnessPrint2}
//                 placeholder="Witness 2"
//                 onChange={handleChange}
//                 className="input"
//               />

//               {formData.witnessPrint2.trim() && (
//                 <input
//                   type="email"
//                   name="witnessEmail2"
//                   value={formData.witnessEmail2}
//                   onChange={handleChange}
//                   className="input"
//                   placeholder="Witness 2 Email"
//                 />
//               )}
//             </div>
//           </div>
//         </div>
//         {/* BROKERAGE REPRESENTATIVE */}
//         <div>
//           <h3 className="font-semibold">Brokerage Representative</h3>
//           <input disabled className="input bg-gray-100" placeholder="Signature" />
//           <input
//             name="repPrintName"
//             value={formData.repPrintName}
//             placeholder="Print Name"
//             onChange={handleChange}
//             className="input"
//           />
//         </div>
//         {/* BUTTONS */}
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
//           <button
//             type="button"
//             onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//             className="w-full sm:w-auto btn-secondary"
//           >
//             ← Party Docs List
//           </button>
//           {/* Save */}
//           <button
//             type="button"
//             onClick={handleSubmit}
//             className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//           >
//             Save
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }
