import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function ESRAA() {
  const navigate = useNavigate();
  const { id } = useParams(); // 🔥 partyId
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode"); // "admin" or null
  const isAdmin = mode === "admin";
  const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

  useEffect(() => {
    // Normal user mode does not require transaction login
    if (!isAdmin) {
      setCheckingTransactionAuth(false);
      return;
    }
    const transactionUser = localStorage.getItem("transactionUser");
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
      if (!parsedUser || typeof parsedUser !== "object") {
        localStorage.removeItem("transactionUser");
        navigate("/admin/transactions/login", {
          replace: true,
        });
        return;
      }
      // Transaction account exists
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
    sellerName1: "",
    sellerName2: "",
    listingNumber: "",
    exclusiveselleragreement: "",
    unitNum: "",
    streetNum: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    effectiveTime: "",
    effectiveDate: "",
    endTime: "",
    endDate: "",
    price: "",
    otherAmendments: "",
    signedDate: "",
    sellerPrint1: "",
    sellerPrint2: "",
    witnessPrint1: "",
    witnessPrint2: "",
    repPrintName: "",
    sellerSignatureEmail1: "",
    sellerSignatureEmail2: "",
    witnessEmail1: "",
    witnessEmail2: "",
    brokerEmail: "",
  });
  /* ===============================
     LOAD DATA (BY PARTY ID)
  =============================== */
  useEffect(() => {
    if (!id) return;
    const loadData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const [partyRes, transactionRes, adminRes, esraaRes] =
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
              `https://realtorparth.ca/api/esraa/user/${id}`,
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
          partyJson,
          transactionJson,
          adminJson,
          esraaJson,
        ] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(esraaRes),
        ]);

        if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !esraaRes.ok) {
          throw new Error("Failed to load data");
        }
        const partysettings = partyJson?.data || {};
        const transactionsettings = transactionJson?.data || {};
        const settings = adminJson?.data || {};
        const cleanData = esraaJson?.data || {};
        // ===============================
        // Identity Data
        // ===============================
        const passport = partysettings?.identityData?.passport?.fullName ? partysettings.identityData.passport : null;
        const license = partysettings?.identityData?.license?.fullName ? partysettings.identityData.license : null;
        const sellerFullName = passport?.fullName || license?.fullName || partysettings?.name || "";
        setFormData((prev: any) => {
          const pick = (...values: any[]) =>
            values.find(
              (v) =>
                v !== undefined &&
                v !== null &&
                v !== ""
            );

          return {
            ...cleanData,
            agreementNumber: pick(
              cleanData?.agreementNumber,
              prev.agreementNumber,
              transactionsettings?.agreementnumber,
              ""
            ),
            brokerageName1: pick(
              cleanData?.brokerageName1,
              prev.brokerageName1,
              settings?.brokerageName,
              ""
            ),
            brokerageName2: pick(
              cleanData?.brokerageName2,
              prev.brokerageName2,
              settings?.repName,
              ""
            ),
            repPrintName: pick(
              cleanData?.repPrintName,
              prev.repPrintName,
              settings?.repName,
              ""
            ),
            sellerName1: pick(
              cleanData?.sellerName1,
              prev.sellerName1,
              sellerFullName,
              ""
            ),
            sellerName2: pick(
              cleanData?.sellerName2,
              prev.sellerName2,
              ""
            ),
            sellerPrint1: pick(
              cleanData?.sellerPrint1,
              prev.sellerPrint1,
              sellerFullName,
              ""
            ),
            sellerPrint2: pick(
              cleanData?.sellerPrint2,
              prev.sellerPrint2,
              cleanData?.sellerName2,
              ""
            ),
            exclusiveselleragreement: pick(
              cleanData?.exclusiveselleragreement,
              prev.exclusiveselleragreement,
              transactionsettings?.agreementnumber,
              ""
            ),
            sellerSignatureEmail1: pick(
              cleanData?.sellerSignatureEmail1,
              prev.sellerSignatureEmail1,
              partysettings?.email,
              ""
            ),
            sellerSignatureEmail2: pick(
              cleanData?.sellerSignatureEmail2,
              prev.sellerSignatureEmail2,
              ""
            ),
            witnessEmail1: pick(
              cleanData?.witnessEmail1,
              prev.witnessEmail1,
              ""
            ),
            witnessEmail2: pick(
              cleanData?.witnessEmail2,
              prev.witnessEmail2,
              ""
            ),
            brokerEmail: pick(
              cleanData?.brokerEmail,
              prev.brokerEmail,
              settings?.repEmail,
              ""
            ),
          };
        });
        if (esraaJson?.data) {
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

  /* ===============================
     HANDLE INPUT
  =============================== */
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  /* ===============================
    SUBMIT (PDF + SIGNING FLOW)
  =============================== */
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
        "https://realtorparth.ca/api/esraa/generate-pdf",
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
        link.download = "Exclusive_Seller_Representation_Agreement_Amendment.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        setIsSaved(true);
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
      toast.success(
        "Exclusive Seller Representation Agreement Amendment saved ✅"
      );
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
        Exclusive Seller Representation Agreement Amendment
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* AGREEMENT */}
        <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Agreement Number
          </label>
          <input
            name="agreementNumber"
            value={formData.agreementNumber}
            onChange={(e) => {
              const value = e.target.value.slice(0, 40);
              handleChange({
                target: {
                  name: "agreementNumber",
                  value,
                },
              });
            }}
            className="input w-full"
          />
          <span className="mt-1 text-xs text-right text-gray-400">
            {formData.agreementNumber?.length || 0}/40
          </span>
        </div>

        {/* BROKERAGE */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            THE BROKERAGE (WE)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Brokerage Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Name - The Brokerage (We)
              </label>
              <input
                name="brokerageName1"
                value="Diamond Realty & Associates Ltd"
                className="input w-full bg-gray-100"
                readOnly
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {"Diamond Realty & Associates Ltd".length}/100
              </span>
            </div>

            {/* Brokerage Representative */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Brokerage Representative Name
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
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.brokerageName2?.length || 0}/100
              </span>
            </div>
          </div>
        </div>

        {/* SELLER */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            THE SELLER (YOU)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Seller Name 1 */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Name - The First Seller (You)
              </label>
              <input
                name="sellerName1"
                value={formData.sellerName1}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: {
                      name: "sellerName1",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerName1?.length || 0}/80
              </span>
            </div>

            {/* Seller Name 2 */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Name - The Second Seller (You)
              </label>
              <input
                name="sellerName2"
                value={formData.sellerName2}
                placeholder="Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: {
                      name: "sellerName2",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerName2?.length || 0}/80
              </span>
            </div>
          </div>
        </div>

        {/* LISTING + AGREEMENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Listing Number */}
          <div className="flex flex-col w-full">
            <label className="mb-1 text-sm font-medium">
              Listing Number
            </label>
            <input
              name="listingNumber"
              value={formData.listingNumber}
              onChange={(e) => {
                const value = e.target.value.slice(0, 10);
                handleChange({
                  target: {
                    name: "listingNumber",
                    value,
                  },
                });
              }}
              className="input w-full"
            />
            <span className="mt-1 text-xs text-right text-gray-400">
              {formData.listingNumber?.length || 0}/10
            </span>
          </div>

          {/* Agreement Number */}
          <div className="flex flex-col w-full">
            <label className="mb-1 text-sm font-medium">
              Exclusive Seller Representation Agreement #
            </label>
            <input
              name="exclusiveselleragreement"
              value={formData.exclusiveselleragreement}
              onChange={(e) => {
                const value = e.target.value.slice(0, 40);
                handleChange({
                  target: {
                    name: "exclusiveselleragreement",
                    value,
                  },
                });
              }}
              className="input w-full"
            />
            <span className="mt-1 text-xs text-right text-gray-400">
              {formData.exclusiveselleragreement?.length || 0}/40
            </span>
          </div>
        </div>

        {/* PROPERTY */}
        <div>
          <label className="mb-3 block text-sm font-medium">
            Property (municipal address or legal description)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Unit Number */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Unit Number
              </label>
              <input
                name="unitNum"
                value={formData.unitNum}
                placeholder="Unit Number"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "unitNum", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.unitNum?.length || 0}/10
              </span>
            </div>

            {/* Street Number */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Street Number
              </label>
              <input
                name="streetNum"
                value={formData.streetNum}
                placeholder="Street Number"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "streetNum", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.streetNum?.length || 0}/10
              </span>
            </div>

            {/* Street */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Street
              </label>
              <input
                name="street"
                value={formData.street}
                placeholder="Street"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: { name: "street", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.street?.length || 0}/60
              </span>
            </div>

            {/* City */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                City
              </label>
              <input
                name="city"
                value={formData.city}
                placeholder="City"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "city", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.city?.length || 0}/40
              </span>
            </div>

            {/* State */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Province
              </label>
              <input
                name="state"
                value={formData.state}
                placeholder="Province"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 2);
                  handleChange({
                    target: { name: "state", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.state?.length || 0}/2
              </span>
            </div>

            {/* Zip Code */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Postal Code
              </label>
              <input
                name="zipcode"
                value={formData.zipcode}
                placeholder="Postal Code"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "zipcode", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.zipcode?.length || 0}/10
              </span>
            </div>

          </div>
        </div>

        {/* EFFECTIVE DATE */}
        {/* <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            Amendment Effective Time & Date
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Effective Time
              </label>
              <input
                type="time"
                name="effectiveTime"
                value={formData.effectiveTime}
                onChange={handleChange}
                className="input w-full"
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Effective Date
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
        </div> */}

        <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            Amendment Effective Time & Date
          </h3>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3 mt-4 text-sm">
            <span>
              This amendment is effective as of
            </span>

            <input
              type="time"
              name="effectiveTime"
              value={formData.effectiveTime}
              onChange={handleChange}
              className="!w-[125px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />

            <span>on</span>

            <input
              type="date"
              name="effectiveDate"
              value={formData.effectiveDate}
              onChange={handleChange}
              className="!w-[165px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />
          </div>
        </div>


        {/* END DATE */}
        {/* <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            1. End Time & Date
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                End Time
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="input w-full"
              />
            </div>
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                End Date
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
        </div> */}

        <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            1. End Date
          </h3>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3 mt-4 text-sm">
            <span>
              The end date of the Exclusive Seller Representation Agreement is amended to
            </span>

            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="!w-[125px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />

            <span>on</span>

            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="!w-[165px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />
            <span>.</span>
          </div>
        </div>

        {/* PRICE */}
        <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            2. Price Change
          </h3>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3 mt-4 text-sm">
            <span>
              The asking price for the property is amended to $
            </span>

            <input
              name="price"
              value={formData.price}
              placeholder="Enter amended asking price"
              onChange={(e) => {
                const value = e.target.value.slice(0, 16);
                handleChange({
                  target: { name: "price", value },
                });
              }}
              className="!w-[220px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />

            <span>.</span>
          </div>

          <span className="block mt-1 text-xs text-right text-gray-400">
            {formData.price?.length || 0}/16
          </span>
        </div>

        {/* OTHER */}
        <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            3. Other Amendments
          </h3>
          <div className="flex flex-col w-full mt-4">
            <label className="mb-1 text-sm font-medium">
              Other Amendments (if any)
            </label>
            <textarea
              name="otherAmendments"
              value={formData.otherAmendments}
              className="input w-full min-h-[120px]"
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "otherAmendments", value },
                });
              }}
            />
            <span className="mt-1 text-xs text-right text-gray-400">
              {formData.otherAmendments?.length || 0}/1000
            </span>
          </div>
        </div>

        {/* SIGNATURES */}
        <div>
          <h3 className="font-semibold text-lg border-b pb-2">
            Signatures
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
            {/* Seller 1 */}
            <div>
              <input
                placeholder="Signature of Seller 1"
                className="input w-full bg-gray-100"
                disabled
              />

              <div className="flex flex-col gap-2 mt-3">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Seller 1
                </label>

                <input
                  name="sellerName1"
                  value={formData.sellerName1}
                  placeholder="Print Name of Seller"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "sellerName1",
                        value,
                      },
                    });
                  }}
                  className="input"
                />

                <span className="text-xs text-right text-gray-400">
                  {formData.sellerName1?.length || 0}/80
                </span>

                {/* {formData.sellerName1.trim() && ( */}
                {formData.sellerName1?.trim() && (
                  <input
                    type="email"
                    name="sellerSignatureEmail1"
                    value={formData.sellerSignatureEmail1}
                    onChange={handleChange}
                    className="input"
                    placeholder="Seller 1 Email"
                  />
                )}
              </div>

              <input
                placeholder="Signature of Witness 1"
                className="input w-full mt-5 bg-gray-100"
                disabled
              />

              <div className="flex flex-col gap-2 mt-3">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Witness 1
                </label>

                <input
                  name="witnessPrint1"
                  value={formData.witnessPrint1}
                  placeholder="Print Name of Witness"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "witnessPrint1",
                        value,
                      },
                    });
                  }}
                  className="input"
                />

                <span className="text-xs text-right text-gray-400">
                  {formData.witnessPrint1?.length || 0}/80
                </span>

                {/* {formData.witnessPrint1.trim() && ( */}
                {formData.witnessPrint1?.trim() && (
                  <input
                    type="email"
                    name="witnessEmail1"
                    value={formData.witnessEmail1}
                    onChange={handleChange}
                    className="input"
                    placeholder="Witness 1 Email"
                  />
                )}
              </div>
            </div>

            {/* Seller 2 */}
            <div>
              <input
                placeholder="Signature of Seller 2"
                className="input w-full bg-gray-100"
                disabled
              />

              <div className="flex flex-col gap-2 mt-3">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Seller 2
                </label>

                <input
                  name="sellerName2"
                  value={formData.sellerName2}
                  placeholder="Print Name of Seller"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "sellerName2",
                        value,
                      },
                    });
                  }}
                  className="input"
                />

                <span className="text-xs text-right text-gray-400">
                  {formData.sellerName2?.length || 0}/80
                </span>

                {/* {formData.sellerName2.trim() && ( */}
                {formData.sellerName2?.trim() && (
                  <input
                    type="email"
                    name="sellerSignatureEmail2"
                    value={formData.sellerSignatureEmail2}
                    onChange={handleChange}
                    className="input"
                    placeholder="Seller 2 Email"
                  />
                )}
              </div>

              <input
                placeholder="Signature of Witness 2"
                className="input w-full mt-5 bg-gray-100"
                disabled
              />

              <div className="flex flex-col gap-2 mt-3">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Witness 2
                </label>

                <input
                  name="witnessPrint2"
                  value={formData.witnessPrint2}
                  placeholder="Print Name of Witness"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "witnessPrint2",
                        value,
                      },
                    });
                  }}
                  className="input"
                />

                <span className="text-xs text-right text-gray-400">
                  {formData.witnessPrint2?.length || 0}/80
                </span>

                {/* {formData.witnessPrint2.trim() && ( */}
                {formData.witnessPrint2?.trim() && (
                  <input
                    type="email"
                    name="witnessEmail2"
                    value={formData.witnessEmail2}
                    onChange={handleChange}
                    className="input"
                    placeholder="Witness 2 Email"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Brokerage Representative */}
          <div className="mt-8">
            <input
              placeholder="Signature of Brokerage Representative"
              className="input w-full bg-gray-100"
              disabled
            />
            <div className="flex flex-col w-full mt-3">
              <label className="mb-1 text-sm font-medium">
                Print Name of Brokerage Representative
              </label>
              <input
                name="repPrintName"
                value={formData.repPrintName}
                placeholder="Print Name of Brokerage Representative"
                onChange={handleChange}
                className="input w-full"
              />
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        {isAdmin && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
            {/* Party Docs List */}
            <button
              type="button"
              onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
              className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
            >
              Party Docs List
            </button>
            {/* Save */}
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































// return (

//   <div className="max-w-4xl mx-auto space-y-8">

//     {isAdmin && (
//       <p className="text-sm text-blue-600 font-medium mb-2">
//         Admin Mode – You can edit but not change workflow
//       </p>
//     )}

//     <h2 className="text-xl font-semibold">
//       Exclusive Seller Representation Agreement Amendment
//     </h2>

//     <form onSubmit={handleSubmit} className="space-y-6">

//       {/* AGREEMENT */}
//       <div>
//         <label className="text-sm">Agreement Number</label>
//         <input
//           name="agreementNumber"
//           value={formData.agreementNumber}
//           onChange={handleChange}
//           className="input w-full"

//         />
//       </div>

//       {/* BROKERAGE */}
//       <div>
//         <h3 className="font-semibold">THE BROKERAGE (WE)</h3>

//         <div className="grid grid-cols-2 gap-4">

//           {/* Brokerage Name 1 - 100 (disabled) */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Brokerage Name</label>
//             <input
//               name="brokerageName1"
//               defaultValue="Diamond Realty & Associates Ltd"
//               placeholder="Name"
//               className="input"

//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {"Diamond Realty & Associates Ltd".length}/100
//             </span>
//           </div>

//           {/* Brokerage Name 2 - 100 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Brokerage Representative Name</label>
//             <input
//               name="brokerageName2"
//               value={formData.brokerageName2}
//               placeholder="Name"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 100);
//                 handleChange({
//                   target: { name: "brokerageName2", value },
//                 });
//               }}
//               className="input"

//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.brokerageName2?.length || 0}/100
//             </span>
//           </div>

//         </div>
//       </div>

//       {/* SELLER */}
//       <div>
//         <h3 className="font-semibold">THE SELLER (YOU)</h3>

//         <div className="grid grid-cols-2 gap-4">

//           {/* Seller Name 1 - 80 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Seller Name</label>
//             <input
//               name="sellerName1"
//               value={formData.sellerName1}
//               placeholder="Name"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 80);
//                 handleChange({
//                   target: { name: "sellerName1", value },
//                 });
//               }}
//               className="input"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.sellerName1?.length || 0}/80
//             </span>
//           </div>

//           {/* Seller Name 2 - 80 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Seller Name</label>
//             <input
//               name="sellerName2"
//               value={formData.sellerName2}
//               placeholder="Name"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 80);
//                 handleChange({
//                   target: { name: "sellerName2", value },
//                 });
//               }}
//               className="input"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.sellerName2?.length || 0}/80
//             </span>
//           </div>

//         </div>
//       </div>


//       {/* LISTING + AGREEMENT */}

//       <div className="grid grid-cols-2 gap-4">

//         {/* Listing Number - 10 */}
//         <div className="flex flex-col">
//           <label className="text-sm">Listing Number</label>

//           <input
//             name="listingNumber"
//             value={formData.listingNumber}
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 10);
//               handleChange({
//                 target: { name: "listingNumber", value },
//               });
//             }}
//             className="input w-full"
//           />

//           <span className="text-xs text-gray-400 mt-1 text-right">
//             {formData.listingNumber?.length || 0}/10
//           </span>
//         </div>

//         {/* Agreement # - 40 */}
//         <div className="flex flex-col">
//           <label className="text-sm">
//             Exclusive Seller Representation Agreement #
//           </label>

//           <input
//             name="exclusiveselleragreement"
//             value={formData.exclusiveselleragreement}
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 40);
//               handleChange({
//                 target: { name: "exclusiveselleragreement", value },
//               });
//             }}
//             className="input w-full"

//           />

//           <span className="text-xs text-gray-400 mt-1 text-right">
//             {formData.exclusiveselleragreement?.length || 0}/40
//           </span>
//         </div>

//       </div>

//       {/* PROPERTY */}
//       <div>
//         <label className="text-sm">
//           Property (municipal address or legal description)
//         </label>
//         <div className="flex gap-4 mt-2">

//           {/* Unit Number - 10 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Unit Number</label>
//             <input
//               name="unitNum"
//               value={formData.unitNum}
//               placeholder="Unit Number"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({
//                   target: { name: "unitNum", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.unitNum?.length || 0}/10
//             </span>
//           </div>

//           {/* Street Number - 10 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Street Number</label>
//             <input
//               name="streetNum"
//               value={formData.streetNum}
//               placeholder="Street Number"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({
//                   target: { name: "streetNum", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.streetNum?.length || 0}/10
//             </span>
//           </div>

//         </div>

//         <div className="flex gap-4 mt-2">

//           {/* Street - 60 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Street</label>
//             <input
//               name="street"
//               value={formData.street}
//               placeholder="Street"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 60);
//                 handleChange({
//                   target: { name: "street", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.street?.length || 0}/60
//             </span>
//           </div>

//           {/* City - 40 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">City</label>
//             <input
//               name="city"
//               value={formData.city}
//               placeholder="City"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 40);
//                 handleChange({
//                   target: { name: "city", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.city?.length || 0}/40
//             </span>
//           </div>

//         </div>

//         <div className="flex gap-4 mt-2">

//           {/* State - 2 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">State</label>
//             <input
//               name="state"
//               value={formData.state}
//               placeholder="State"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 2);
//                 handleChange({
//                   target: { name: "state", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.state?.length || 0}/2
//             </span>
//           </div>

//           {/* Zip Code - 10 */}
//           <div className="flex flex-col w-full">
//             <label htmlFor="">Zip Code</label>
//             <input
//               name="zipcode"
//               value={formData.zipcode}
//               placeholder="Zip Code"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({
//                   target: { name: "zipcode", value },
//                 });
//               }}
//               className="input w-full"
//             />

//             <span className="text-xs text-gray-400 mt-1 text-right">
//               {formData.zipcode?.length || 0}/10
//             </span>
//           </div>

//         </div>
//       </div>

//       {/* EFFECTIVE DATE */}
//       <div>
//         <h3 className="font-semibold">Amendment Effective Time & Date</h3>

//         <div className="grid grid-cols-2 gap-4">
//           <input type="time" name="effectiveTime" value={formData.effectiveTime} className="input" onChange={handleChange} />
//           <input type="date" name="effectiveDate" value={formData.effectiveDate} className="input" onChange={handleChange} />
//         </div>
//       </div>

//       {/* END DATE */}
//       <div>
//         <h3 className="font-semibold">1. End Time & Date</h3>

//         <div className="grid grid-cols-2 gap-4">
//           <input type="time" name="endTime" value={formData.endTime} className="input" onChange={handleChange} />
//           <input type="date" name="endDate" value={formData.endDate} className="input" onChange={handleChange} />
//         </div>
//       </div>

//       {/* PRICE */}

//       <div>
//         <h3 className="font-semibold">2. Price Change</h3>

//         <div className="flex flex-col w-full mt-2">
//           <input
//             name="price"
//             value={formData.price}
//             placeholder="New Asking Price"
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 16);
//               handleChange({
//                 target: { name: "price", value },
//               });
//             }}
//             className="input w-full"
//           />

//           <span className="text-xs text-gray-400 mt-1 text-right">
//             {formData.price?.length || 0}/16
//           </span>
//         </div>
//       </div>

//       {/* OTHER */}

//       <div>
//         <h3 className="font-semibold">3. Other Amendments</h3>

//         <div className="flex flex-col w-full mt-2">
//           <textarea
//             name="otherAmendments"
//             value={formData.otherAmendments}
//             className="input w-full min-h-[120px]"
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 1000);
//               handleChange({
//                 target: { name: "otherAmendments", value },
//               });
//             }}
//           />

//           <span className="text-xs text-gray-400 mt-1 text-right">
//             {formData.otherAmendments?.length || 0}/1000
//           </span>
//         </div>
//       </div>

//       {/* SIGN DATE */}
//       {/* <div>
//         <label className="text-sm">Signed Date</label>
//         <input type="date" name="signedDate" value={formData.signedDate} className="input" onChange={handleChange} />
//       </div> */}

//       {/* SIGNATURES */}
//       <div>
//         <h3 className="font-semibold">Signatures</h3>

//         <div className="grid grid-cols-2 gap-6 mt-4">

//           <div>
//             <input placeholder="Signature of Seller" className="input bg-gray-100" disabled />
//             {/* <input name="sellerPrint1" value={formData.sellerPrint1} placeholder="Print Name of Seller" className="input mt-2" onChange={handleChange} /> */}
//             <div className="flex flex-col w-full mt-2">
//               <input
//                 name="sellerPrint1"
//                 value={formData.sellerPrint1}
//                 placeholder="Print Name of Seller"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "sellerPrint1", value },
//                   });
//                 }}
//                 className="input"
//               />

//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerPrint1?.length || 0}/80
//               </span>
//             </div>

//             <input placeholder="Signature of Witness" className="input mt-4 bg-gray-100" disabled />
//             <div className="flex flex-col w-full mt-2">
//               <input
//                 name="witnessPrint1"
//                 value={formData.witnessPrint1}
//                 placeholder="Print Name of Witness"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "witnessPrint1", value },
//                   });
//                 }}
//                 className="input"
//               />

//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.witnessPrint1?.length || 0}/80
//               </span>
//             </div>
//           </div>

//           <div>
//             <input placeholder="Signature of Seller" className="input bg-gray-100" disabled />
//             <div className="flex flex-col w-full mt-2">
//               <input
//                 name="sellerPrint2"
//                 value={formData.sellerPrint2}
//                 placeholder="Print Name of Seller"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "sellerPrint2", value },
//                   });
//                 }}
//                 className="input"
//               />

//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerPrint2?.length || 0}/80
//               </span>
//             </div>

//             <input placeholder="Signature of Witness" className="input mt-4 bg-gray-100" disabled />
//             <div className="flex flex-col w-full mt-2">
//               <input
//                 name="witnessPrint2"
//                 value={formData.witnessPrint2}
//                 placeholder="Print Name of Witness"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "witnessPrint2", value },
//                   });
//                 }}
//                 className="input"
//               />

//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.witnessPrint2?.length || 0}/80
//               </span>
//             </div>
//           </div>

//         </div>

//         <div className="mt-4">
//           <input placeholder="Signature of Brokerage Representative" className="input bg-gray-100" disabled />
//           <input name="repPrintName" value={formData.repPrintName} placeholder="Print Name of Brokerage Representative" className="input mt-2" onChange={handleChange} />
//         </div>
//       </div>

//       {/* BUTTONS */}
//       {isAdmin && (
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
//           {/* Party Docs List */}
//           <button
//             type="button"
//             onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//             className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
//           >
//             Party Docs List
//           </button>

//           {/* Save */}
//           <button
//             type="button"
//             onClick={(e) => handleSubmit(e, false)}
//             className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//           >
//             Save
//           </button>
//         </div>
//       )}

//     </form>
//   </div>
// );