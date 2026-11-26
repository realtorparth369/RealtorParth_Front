
import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function EBRATDA() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");
  const isAdmin = mode === "admin";
  const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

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

  const [, setIsSaved] = useState(false);

  const [formData, setFormData] = useState({
    agreementNumber: "",
    brokerageName1: "",
    brokerageName2: "",
    buyerName1: "",
    buyerName2: "",
    terminateAgreement: "",
    terminationTime: "",
    terminationDate: "",
    terminationType: "",
    additionalTerms: "",
    signedDate: "",
    buyerPrint1: "",
    buyerPrint2: "",
    witnessPrint1: "",
    witnessPrint2: "",
    brokerPrint: "",
    buyerEmail1: "",
    buyerEmail2: "",
    witnessEmail1: "",
    witnessEmail2: "",
    brokerEmail: "",
  });

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        const [partyRes, transactionRes, adminRes, ebratdaRes] =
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
              `https://realtorparth.ca/api/ebratdapdf/buyer-termination/user/${id}`,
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
          ebratdaJson,
        ] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(ebratdaRes),
        ]);

        if (
          !partyRes.ok ||
          !transactionRes.ok ||
          !adminRes.ok ||
          !ebratdaRes.ok
        ) {
          throw new Error("Failed to load data");
        }

        const partysettings = partysettingsJson?.data || {};
        const transactionsettings = transactionJson?.data || {};
        const settings = adminJson?.data || {};
        const cleanData = ebratdaJson?.data || {};

        const passport = partysettings?.identityData?.passport?.fullName
          ? partysettings.identityData.passport
          : null;

        const license = partysettings?.identityData?.license?.fullName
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
          buyerName2:
            cleanData?.buyerName2 ||
            prev.buyerName2 ||
            "",
          buyerPrint2:
            cleanData?.buyerPrint2 ||
            prev.buyerPrint2 ||
            "",
          buyerEmail1:
            cleanData?.buyerEmail1 ||
            prev.buyerEmail1 ||
            partysettings?.email ||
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
          terminateAgreement:
            cleanData?.terminateAgreement ||
            prev.terminateAgreement ||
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
          brokerPrint:
            cleanData?.brokerPrint ||
            prev.brokerPrint ||
            settings?.repName ||
            "",
          brokerEmail:
            cleanData?.brokerEmail ||
            prev.brokerEmail ||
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

        if (ebratdaJson?.data) {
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

    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
        buyerPrint1: formData.buyerName1,
        buyerPrint2: formData.buyerName2,
        partyId: id,
        sendEmail,
        isAdmin,
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);

      const res = await fetch(
        "https://realtorparth.ca/api/ebratdapdf/generate-buyer-termination",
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

      const contentType = res.headers.get("content-type");

      if (contentType?.includes("application/pdf")) {
        const blob = await res.blob();

        if (!blob) {
          throw new Error("Invalid PDF response");
        }

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "Buyer_Termination.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(url);

        setIsSaved(true);
        toast.success("Updated successfully");
        return;
      }

      try {
        await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      setIsSaved(true);
      toast.success("Buyer Representation Termination saved");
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
    <div className="max-w-4xl mx-auto space-y-8">
      {isAdmin && (
        <p className="text-sm text-blue-600 font-medium mb-2">
          Admin Mode – You can edit but not change workflow
        </p>
      )}

      <h2 className="text-xl font-semibold">
        Exclusive Buyer Representation Agreement Termination
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col gap-3">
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
              <label className="text-sm text-gray-600 mb-1">
                Name of Brokerage
              </label>

              <input
                name="brokerageName1"
                value={formData.brokerageName1}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);

                  handleChange({
                    target: {
                      name: "brokerageName1",
                      value,
                    },
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.brokerageName1.length}/100
              </span>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="text-sm text-gray-600 mb-1">
                  Name of  Brokerage Representative
                </label>

                <input
                  name="brokerageName2"
                  value={formData.brokerageName2}
                  placeholder="Name"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 100);

                    handleChange({
                      target: {
                        name: "brokerageName2",
                        value,
                      },
                    });
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <span className="text-xs text-gray-400 mt-1 text-right">
                  {formData.brokerageName2.length}/100
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold">THE BUYER (YOU)</h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="text-sm text-gray-600">
                  Name of Buyer 1
                </label>

                <input
                  name="buyerName1"
                  value={formData.buyerName1}
                  placeholder="Name of Buyer 1"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);

                    handleChange({
                      target: {
                        name: "buyerName1",
                        value,
                      },
                    });
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <span className="text-xs text-gray-400 mt-1 text-right">
                  {formData.buyerName1.length}/80
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="text-sm text-gray-600">
                  Name of Buyer 2
                </label>

                <input
                  name="buyerName2"
                  value={formData.buyerName2}
                  placeholder="Name of Buyer 2"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);

                    handleChange({
                      target: {
                        name: "buyerName2",
                        value,
                      },
                    });
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <span className="text-xs text-gray-400 mt-1 text-right">
                  {formData.buyerName2.length}/80
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">
            We and you wish to terminate the Exclusive Buyer Representation Agreement #
          </h3>

          <div className="flex flex-col w-full">
            <input
              name="terminateAgreement"
              value={formData.terminateAgreement}
              placeholder="Agreement Number"
              onChange={(e) => {
                const value = e.target.value.slice(0, 40);

                handleChange({
                  target: {
                    name: "terminateAgreement",
                    value,
                  },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <span className="text-xs text-gray-400 mt-1 text-right">
              {formData.terminateAgreement.length}/40
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-2">
            <div className="flex flex-col w-full">
              <label>
                This termination is effective as of (time)
              </label>

              <input
                type="time"
                name="terminationTime"
                value={formData.terminationTime}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col w-full">
              <label>
                On (termination date)
              </label>

              <input
                type="date"
                name="terminationDate"
                value={formData.terminationDate}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-1">
            The termination date is the date on which this termination takes effect.
          </p>
        </div>

        <div>
          <h3 className="font-semibold">
            Select the applicable termination option
          </h3>

          <label className="flex gap-2 items-start">
            <input
              type="radio"
              name="terminationType"
              value="unconditional"
              checked={formData.terminationType === "unconditional"}
              onChange={handleChange}
              className="mt-1"
            />

            <span>
              <span className="font-medium">
                Unconditional Termination
              </span>
              <span className="block">
                We and you will have no further obligations under the Exclusive Buyer Representation Agreement as of the termination date.
              </span>
            </span>
          </label>

          <label className="flex gap-2 items-start mt-2">
            <input
              type="radio"
              name="terminationType"
              value="conditional"
              checked={formData.terminationType === "conditional"}
              onChange={handleChange}
              className="mt-1"
            />

            <span>
              <span className="font-medium">
                Conditional Termination
              </span>
              <span className="block">
                Your agreement will now end on the termination date but your obligations will continue under the terms of Section 8 of the Exclusive Buyer Representation Agreement.
              </span>
            </span>
          </label>

          <div className="flex flex-col w-full mt-3">
            <label>
              Additional terms:
            </label>

            <textarea
              name="additionalTerms"
              value={formData.additionalTerms}
              placeholder="Enter additional terms"
              onChange={(e) => {
                const value = e.target.value.slice(0, 500);

                handleChange({
                  target: {
                    name: "additionalTerms",
                    value,
                  },
                });
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <span className="text-xs text-gray-400 mt-1 text-right">
              {formData.additionalTerms.length}/500
            </span>
          </div>
        </div>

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

          <div className="flex flex-col gap-2">
            <input
              name="buyerPrint1"
              value={formData.buyerPrint1}
              onChange={handleChange}
              className="input"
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
              value={formData.buyerName2}
              onChange={handleChange}
              className="input"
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

          <div className="flex flex-col gap-2">
            <input
              name="witnessPrint1"
              value={formData.witnessPrint1}
              onChange={handleChange}
              className="input"
              placeholder="Print Name of Witness 1"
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
              onChange={handleChange}
              className="input"
              placeholder="Print Name of Witness 2"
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

          <input
            disabled
            className="input bg-gray-100 col-span-2"
            placeholder="Signature of Brokerage Representative"
          />

          <div className="col-span-2 flex flex-col gap-2">
            <input
              name="brokerPrint"
              value={formData.brokerPrint}
              onChange={handleChange}
              className="input"
              placeholder="Print Name of Brokerage Representative"
            />
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={() =>
                navigate(`/admin/transactions/partypdfdata/${id}`)
              }
              className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
            >
              Party Docs List
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, false)}
              className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Save
            </button>
          </div>
        )}
      </form>
    </div>
  );
}


























// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function EBRATDA() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // 🔥 partyId
//   const [searchParams] = useSearchParams();
//   const mode = searchParams.get("mode"); // "admin" or null
//   const isAdmin = mode === "admin";
//   const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

//   useEffect(() => {
//     // Normal user mode does not require transaction login
//     if (!isAdmin) {
//       setCheckingTransactionAuth(false);
//       return;
//     }

//     const transactionUser = localStorage.getItem("transactionUser");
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
//         !parsedUser || typeof parsedUser !== "object"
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
//       console.error("Invalid transaction user:", error);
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
//     terminateAgreement: "",
//     terminationTime: "",
//     terminationDate: "",
//     terminationType: "",
//     additionalTerms: "",
//     signedDate: "",
//     buyerPrint1: "",
//     buyerPrint2: "",
//     witnessPrint1: "",
//     witnessPrint2: "",
//     brokerPrint: "",
//     buyerEmail1: "",
//     buyerEmail2: "",
//     witnessEmail1: "",
//     witnessEmail2: "",
//     brokerEmail: "",
//   });
//   /* ===============================
//      LOAD SAVED DATA (BY PARTY)
//   =============================== */
//   useEffect(() => {
//     if (!id) return;
//     const loadData = async () => {
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 15000);
//         const [partyRes, transactionRes, adminRes, ebratdaRes] =
//           await Promise.all([
//             fetch(
//               `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
//               { signal: controller.signal }
//             ),
//             fetch(
//               `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
//               { signal: controller.signal }
//             ),
//             fetch(
//               `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
//               { signal: controller.signal }
//             ),
//             fetch(
//               `https://realtorparth.ca/api/ebratdapdf/buyer-termination/user/${id}`,
//               { signal: controller.signal }
//             ),
//           ]);
//         clearTimeout(timeout);
//         const parseJSON = async (res: Response) => {
//           try {
//             return await res.json();
//           } catch {
//             throw new Error("Invalid server response");
//           }
//         };

//         const [
//           partysettingsJson,
//           transactionJson,
//           adminJson,
//           ebratdaJson,
//         ] = await Promise.all([
//           parseJSON(partyRes),
//           parseJSON(transactionRes),
//           parseJSON(adminRes),
//           parseJSON(ebratdaRes),
//         ]);

//         if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !ebratdaRes.ok) {
//           throw new Error("Failed to load data");
//         }
//         const partysettings = partysettingsJson?.data || {};
//         const transactionsettings = transactionJson?.data || {};
//         const settings = adminJson?.data || {};
//         const cleanData = ebratdaJson?.data || {};
//         // ===============================
//         // Identity Data
//         // ===============================
//         const passport = partysettings?.identityData?.passport?.fullName ? partysettings.identityData.passport : null;
//         const license = partysettings?.identityData?.license?.fullName ? partysettings.identityData.license : null;
//         const buyerFullName = passport?.fullName || license?.fullName || partysettings?.name || "";
//         setFormData((prev: any) => ({
//           ...prev,
//           buyerName1: cleanData?.buyerName1 || prev.buyerName1 || buyerFullName,
//           buyerPrint1: cleanData?.buyerPrint1 || prev.buyerPrint1 || buyerFullName,
//           buyerName2: cleanData?.buyerName2 || prev.buyerName2 || "",
//           buyerPrint2: cleanData?.buyerPrint2 || prev.buyerPrint2 || "",
//           buyerEmail1: cleanData?.buyerEmail1 || prev.buyerEmail1 || partysettings?.email || "",
//           buyerEmail2: cleanData?.buyerEmail2 || prev.buyerEmail2 || "",
//           agreementNumber: cleanData?.agreementNumber || prev.agreementNumber || transactionsettings?.agreementnumber || "",
//           terminateAgreement: cleanData?.terminateAgreement || prev.terminateAgreement || transactionsettings?.agreementnumber || "",
//           brokerageName1: cleanData?.brokerageName1 || prev.brokerageName1 || settings?.brokerageName || "",
//           brokerageName2: cleanData?.brokerageName2 || prev.brokerageName2 || settings?.repName || "",
//           brokerPrint: cleanData?.brokerPrint || prev.brokerPrint || settings?.repName || "",
//           brokerEmail: cleanData?.brokerEmail || prev.brokerEmail || settings?.repEmail || "",
//           witnessEmail1: cleanData?.witnessEmail1 || prev.witnessEmail1 || "",
//           witnessEmail2: cleanData?.witnessEmail2 || prev.witnessEmail2 || "",
//           ...cleanData,
//         }));

//         if (ebratdaJson?.data) {
//           setIsSaved(true);
//         }
//       } catch (err: any) {
//         console.error("LOAD ERROR:", err);
//         if (err.name === "AbortError") {
//           toast.error("Request timed out");
//         } else if (err.name === "TypeError") {
//           toast.error("Server Down or Network error");
//         } else {
//           toast.error(err.message || "Failed to load data");
//         }
//       }
//     };

//     loadData();
//   }, [id]);
 
//   /* ===============================
//      HANDLE CHANGE
//   =============================== */
//   const handleChange = (e: any) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = async (e: any, sendEmail = false) => {
//     e.preventDefault();
//     if (!id) {
//       toast.error("Party not found");
//       return;
//     }
//     try {
//       const payload = {
//         ...formData,
//         buyerPrint1: formData.buyerName1,
//         buyerPrint2: formData.buyerName2,
//         partyId: id,
//         sendEmail,
//         isAdmin
//       };
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 20000);
//       const res = await fetch(
//         "https://realtorparth.ca/api/ebratdapdf/generate-buyer-termination",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(payload),
//           signal: controller.signal,
//         }
//       );
//       clearTimeout(timeout);
//       if (!res.ok) {
//         throw new Error("Request failed");
//       }
//       const contentType = res.headers.get("content-type");
//       /* ===============================
//          🟡 ADMIN → PDF DOWNLOAD
//       =============================== */
//       if (contentType?.includes("application/pdf")) {
//         const blob = await res.blob();
//         if (!blob) throw new Error("Invalid PDF response");
//         const url = window.URL.createObjectURL(blob);
//         const link = document.createElement("a");
//         link.href = url;
//         link.download = "Buyer_Termination.pdf";
//         document.body.appendChild(link);
//         link.click();
//         link.remove();
//         window.URL.revokeObjectURL(url);
//         setIsSaved(true);
//         toast.success("Updated successfully ✅");
//         return;
//       }
//       /* ===============================
//          🟢 NORMAL SAVE
//       =============================== */
//       let data;
//       try {
//         data = await res.json();
//       } catch {
//         throw new Error("Invalid server response");
//       }
//       setIsSaved(true);
//       toast.success("Buyer Representation Termination saved ✅");
//     } catch (err: any) {
//       console.error(err);
//       if (err.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (err.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(err.message || "Error processing request");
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
//         Buyer Representation Termination
//       </h2>
//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* ================= BROKERAGE ================= */}
//         <div className="flex flex-col gap-3">
//           <h3 className="font-semibold">THE BROKERAGE (WE)</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             {/* Agreement Number */}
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
//             {/* Brokerage Name */}
//             <div className="flex flex-col">
//               <label className="text-sm text-gray-600 mb-1">
//                 Brokerage Name
//               </label>
//               <input
//                 name="brokerageName1"
//                 value={formData.brokerageName1}
//                 placeholder="Brokerage Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 100);

//                   handleChange({
//                     target: {
//                       name: "brokerageName1",
//                       value
//                     }
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.brokerageName1.length}/100
//               </span>
//             </div>

//             {/* Brokerage Representative */}
//             <div className="flex flex-col gap-4">
//               <div className="flex flex-col">
//                 <label className="text-sm text-gray-600 mb-1">
//                   Brokerage Representative
//                 </label>
//                 <input
//                   name="brokerageName2"
//                   value={formData.brokerageName2}
//                   placeholder="Representative Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 100);

//                     handleChange({
//                       target: {
//                         name: "brokerageName2",
//                         value
//                       }
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.brokerageName2.length}/100
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ================= BUYER ================= */}

//         <div className="flex flex-col gap-3">
//           <h3 className="font-semibold">THE BUYER (YOU)</h3>
//           <div className="grid md:grid-cols-2 gap-6">
//             {/* ================= Buyer 1 ================= */}
//             <div className="flex flex-col gap-4">
//               {/* Buyer Name */}
//               <div className="flex flex-col">
//                 <label className="text-sm text-gray-600">
//                   Buyer Name
//                 </label>
//                 <input
//                   name="buyerName1"
//                   value={formData.buyerName1}
//                   placeholder="Buyer Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);
//                     handleChange({
//                       target: {
//                         name: "buyerName1",
//                         value
//                       }
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.buyerName1.length}/80
//                 </span>
//               </div>
//             </div>

//             {/* ================= Buyer 2 ================= */}
//             <div className="flex flex-col gap-4">
//               {/* Buyer Name */}
//               <div className="flex flex-col">
//                 <label className="text-sm text-gray-600">
//                   Buyer Name (Optional)
//                 </label>
//                 <input
//                   name="buyerName2"
//                   value={formData.buyerName2}
//                   placeholder="Buyer Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);

//                     handleChange({
//                       target: {
//                         name: "buyerName2",
//                         value
//                       }
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.buyerName2.length}/80
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ================= TERMINATION ================= */}
//         <div>
//           <h3 className="font-semibold">Agreement Termination</h3>
//           <div className="flex flex-col w-full">
//             <input
//               name="terminateAgreement"
//               value={formData.terminateAgreement}
//               placeholder="Agreement #"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 40);
//                 handleChange({
//                   target: { name: "terminateAgreement", value },
//                 });
//               }}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.terminateAgreement.length}/40
//             </span>
//           </div>

//           <div className="grid md:grid-cols-2 gap-4 mt-2">
//             <div className="flex flex-col w-full">
//               <label>Termination Time</label>
//               <input
//                 type="time"
//                 name="terminationTime"
//                 value={formData.terminationTime}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex flex-col w-full">
//               <label>Termination Date</label>
//               <input
//                 type="date"
//                 name="terminationDate"
//                 value={formData.terminationDate}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//           </div>
//         </div>

//         {/* ================= TERMINATION TYPE ================= */}
//         <div>
//           <h3 className="font-semibold">Termination Type</h3>
//           <label className="flex gap-2">
//             <input
//               type="radio"
//               name="terminationType"
//               value="unconditional"
//               checked={formData.terminationType === "unconditional"}
//               onChange={handleChange}
//             />
//             Unconditional Termination
//           </label>
//           <label className="flex gap-2">
//             <input
//               type="radio"
//               name="terminationType"
//               value="conditional"
//               checked={formData.terminationType === "conditional"}
//               onChange={handleChange}
//             />
//             Conditional Termination
//           </label>
//           <div className="flex flex-col w-full mt-2">
//             <label>Additional Terms</label>
//             <textarea
//               name="additionalTerms"
//               value={formData.additionalTerms}
//               placeholder="Additional terms"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 500);
//                 handleChange({
//                   target: { name: "additionalTerms", value },
//                 });
//               }}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.additionalTerms.length}/500
//             </span>
//           </div>
//         </div>

//         {/* ================= SIGNATURES ================= */}
//         <div className="grid md:grid-cols-2 gap-4">
//           {/* Buyer Signatures */}
//           <input
//             disabled
//             className="input bg-gray-100"
//             placeholder="Signature of Buyer"
//           />
//           <input
//             disabled
//             className="input bg-gray-100"
//             placeholder="Signature of Buyer"
//           />
//           {/* Buyer 1 */}
//           <div className="flex flex-col gap-2">
//             <input
//               name="buyerPrint1"
//               value={formData.buyerPrint1}
//               onChange={handleChange}
//               className="input"
//               placeholder="Buyer Name"
//             />
//             <input
//               type="email"
//               name="buyerEmail1"
//               value={formData.buyerEmail1}
//               onChange={handleChange}
//               className="input"
//               placeholder="Buyer Email"
//             />
//           </div>
//           {/* Buyer 2 */}
//           <div className="flex flex-col gap-2">
//             <input
//               name="buyerPrint2"
//               value={formData.buyerName2}
//               onChange={handleChange}
//               className="input"
//               placeholder="Buyer Name"
//             />
//             {formData.buyerName2.trim() && (
//               <input
//                 type="email"
//                 name="buyerEmail2"
//                 value={formData.buyerEmail2}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Buyer 2 Email"
//               />
//             )}
//           </div>
//           {/* Witness Signatures */}
//           <input
//             disabled
//             className="input bg-gray-100"
//             placeholder="Witness Signature"
//           />
//           <input
//             disabled
//             className="input bg-gray-100"
//             placeholder="Witness Signature"
//           />
//           {/* Witness 1 */}
//           <div className="flex flex-col gap-2">
//             <input
//               name="witnessPrint1"
//               value={formData.witnessPrint1}
//               onChange={handleChange}
//               className="input"
//               placeholder="Witness Name"
//             />
//             {formData.witnessPrint1.trim() && (
//               <input
//                 type="email"
//                 name="witnessEmail1"
//                 value={formData.witnessEmail1}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Witness Email"
//               />
//             )}
//           </div>
//           {/* Witness 2 */}
//           <div className="flex flex-col gap-2">
//             <input
//               name="witnessPrint2"
//               value={formData.witnessPrint2}
//               onChange={handleChange}
//               className="input"
//               placeholder="Witness Name"
//             />
//             {formData.witnessPrint2.trim() && (
//               <input
//                 type="email"
//                 name="witnessEmail2"
//                 value={formData.witnessEmail2}
//                 onChange={handleChange}
//                 className="input"
//                 placeholder="Witness 2 Email"
//               />
//             )}
//           </div>
//           {/* Broker Signature */}
//           <input
//             disabled
//             className="input bg-gray-100 col-span-2"
//             placeholder="Broker Signature"
//           />
//           <div className="col-span-2 flex flex-col gap-2">
//             <input
//               name="brokerPrint"
//               value={formData.brokerPrint}
//               onChange={handleChange}
//               className="input"
//               placeholder="Broker Name"
//             />
//           </div>
//         </div>

//         {/* ================= BUTTONS ================= */}
//         {isAdmin && (
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
//             {/* Party Docs List */}
//             <button
//               type="button"
//               onClick={() =>
//                 navigate(`/admin/transactions/partypdfdata/${id}`)
//               }
//               className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
//             >
//               Party Docs List
//             </button>

//             {/* Save */}
//             <button
//               type="button"
//               onClick={(e) => handleSubmit(e, false)}
//               className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//             >
//               Save
//             </button>
//           </div>
//         )}
//       </form>
//     </div>
//   );
// }
