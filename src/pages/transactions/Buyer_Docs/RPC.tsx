import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function RPC() {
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

  const [formData, setFormData] = useState({
    agreementNumber: "",
    sellerName1: "",
    sellerName2: "",
    buyerName1: "",
    buyerName2: "",
    // ===============================
    // SIGNATURE EMAILS
    // ===============================
    buyerSignatureEmail1: "",
    buyerSignatureEmail2: "",
    sellerSignatureEmail1: "",
    sellerSignatureEmail2: "",
    buyerWitnessEmail1: "",
    buyerWitnessEmail2: "",
    sellerWitnessEmail1: "",
    sellerWitnessEmail2: "",
    spouseSignatureEmail: "",
    spouseWitnessEmail: "",
    unitnumber: "",
    streetnumber: "",
    streetname: "",
    city: "",
    postalCode: "",
    plan: "",
    block: "",
    lot: "",
    legalOther: "",
    unattachedGoods: "",
    attachedGoods: "",
    purchasePrice: "",
    completionDay: "",
    hidbrokerage: "",
    depositTrustee: "",
    depositAmount1: "",
    depositMethod1: "",
    depositTime1: "",
    depositDate1: "",
    depositAmount2: "",
    depositMethod2: "",
    depositTime2: "",
    depositDate2: "",
    altertime3: "",
    alterdate3: "",
    downPaymentPercent: "",
    financingConditionTime: "",
    financingConditionDay: "",
    inspectionConditionTime: "",
    inspectionConditionDay: "",
    buyerPropertySaleTime: "",
    buyerPropertySaleDay: "",
    buyerConditions: "",
    buyCondTime: "",
    buyCondDate: "",
    sellerConditions: "",
    sellerCondTime: "",
    sellerCondDate: "",
    financingSchedule: false,
    tenancySchedule: false,
    manufacturedHomeSchedule: false,
    saleOfBuyerPropertySchedule: false,
    addendum: false,
    otherAttachment: "",
    otherTerms: "",
    sellerBrokerage: "",
    sellerRepAddr: "",
    sellerRepCity: "",
    sellerRepState: "",
    sellerRepcode: "",
    brksellerRepName: "",
    brksellerRepPhone: "",
    brksellerRepFax: "",
    brksellerRepEmail: "",
    buyerBrokerage: "",
    buyerRepAddr: "",
    buyerRepCity: "",
    buyerRepState: "",
    buyerRepcode: "",
    brkbuyerRepName: "",
    brkbuyerRepPhone: "",
    brkbuyerRepFax: "",
    brkbuyerRepEmail: "",
    sellerAuthorizedPerson: "",
    buyerAuthorizedPerson: "",
    offerExpiryTime: "",
    offerExpiryDate: "",
    buyerSignedTime1: "",
    buyerSignedDate1: "",
    buyerWitnessName1: "",
    buyerSignedTime2: "",
    buyerSignedDate2: "",
    buyerWitnessName2: "",
    sellerSignedTime1: "",
    sellerSignedDate1: "",
    sellerWitnessName1: "",
    sellerSignedTime2: "",
    sellerSignedDate2: "",
    sellerWitnessName2: "",
    spouseSignedTime: "",
    spouseSignedDate: "",
    spouseName: "",
    spouseWitnessName: "",
    rejectionDateSeller: "",
    rejectionDateBuyer: "",
    rejectionSellerName: "",
    rejectionBuyerName: "",
    sellerRepstreetnum: "",
    sellerRepstreet: "",
    sellerCity: "",
    sellerState: "",
    sellercode: "",
    sellerRepphone: "",
    sellerRepfax: "",
    brksellerRepLName: "",
    brksellerRepLfirm: "",
    brksellerRepLaddr: "",
    brksellerRepLcity: "",
    brksellerRepLstate: "",
    brksellerRepLcode: "",
    brksellerRepLPhone: "",
    brksellerRepLFax: "",
    brksellerRepLEmail: "",
    buyerRepstreetNum: "",
    buyerRepStreet: "",
    buyerRepCity2: "",
    buyerRepState2: "",
    buyerRepcode2: "",
    buyerRepPhone: "",
    brkbuyerRepLName: "",
    brkbuyerRepLFirm: "",
    brkbuyerRepLAddr: "",
    brkbuyerRepLCity: "",
    brkbuyerRepLstate: "",
    brkbuyerRepLZip: "",
    brkbuyerRepLPhone: "",
    brkbuyerRepLFax: "",
    brkbuyerRepLEmail: ""
  });
  const [, setIsSaved] = useState(false);
  /* ===============================
     LOAD SAVED DATA (BY PARTY)
  =============================== */
  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const [partyRes, transactionRes, adminRes, rpcRes] =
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
              `https://realtorparth.ca/api/rpcpdf/rpc/user/${id}`,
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
          rpcJson,
        ] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(rpcRes),
        ]);

        if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !rpcRes.ok) {
          throw new Error("Failed to load data");
        }
        const partysettings = partysettingsJson?.data || {};
        const transactionsettings = transactionJson?.data || {};
        const settings = adminJson?.data || {};
        const cleanData = rpcJson?.data || {};

        // ===============================
        // Identity Data
        // ===============================
        const passport = partysettings?.identityData?.passport?.fullName ? partysettings.identityData.passport : null;
        const license = partysettings?.identityData?.license?.fullName ? partysettings.identityData.license : null;
        const buyerFullName = passport?.fullName || license?.fullName || partysettings?.name || "";
        setFormData((prev: any) => {
          const pick = (...values: any[]) =>
            values.find(
              (v) => v !== undefined && v !== null && v !== ""
            );

          return {
            ...prev,

            buyerName1: pick(
              cleanData?.buyerName1,
              prev.buyerName1,
              buyerFullName,
              ""
            ),

            buyerSignatureEmail1: pick(
              cleanData?.buyerSignatureEmail1,
              prev.buyerSignatureEmail1,
              partysettings?.email,
              ""
            ),

            agreementNumber: pick(
              cleanData?.agreementNumber,
              prev.agreementNumber,
              transactionsettings?.agreementnumber,
              ""
            ),

            sellerBrokerage: pick(
              cleanData?.sellerBrokerage,
              prev.sellerBrokerage,
              settings?.brokerageName,
              ""
            ),

            buyerBrokerage: pick(
              cleanData?.buyerBrokerage,
              prev.buyerBrokerage,
              settings?.brokerageName,
              ""
            ),

            brksellerRepName: pick(
              cleanData?.brksellerRepName,
              prev.brksellerRepName,
              settings?.repName,
              ""
            ),

            brkbuyerRepName: pick(
              cleanData?.brkbuyerRepName,
              prev.brkbuyerRepName,
              settings?.repName,
              ""
            ),

            sellerRepAddr: pick(
              cleanData?.sellerRepAddr,
              prev.sellerRepAddr,
              `${settings?.brokerageStreetNum || ""} ${settings?.brokerageStreet || ""}`,
              ""
            ),

            sellerRepCity: pick(
              cleanData?.sellerRepCity,
              prev.sellerRepCity,
              settings?.brokerageCity,
              ""
            ),

            sellerRepState: pick(
              cleanData?.sellerRepState,
              prev.sellerRepState,
              settings?.brokerageState,
              ""
            ),

            sellerRepcode: pick(
              cleanData?.sellerRepcode,
              prev.sellerRepcode,
              settings?.brokeragePostalCode,
              ""
            ),

            buyerRepAddr: pick(
              cleanData?.buyerRepAddr,
              prev.buyerRepAddr,
              `${settings?.brokerageStreetNum || ""} ${settings?.brokerageStreet || ""}`,
              ""
            ),

            buyerRepCity: pick(
              cleanData?.buyerRepCity,
              prev.buyerRepCity,
              settings?.brokerageCity,
              ""
            ),

            buyerRepState: pick(
              cleanData?.buyerRepState,
              prev.buyerRepState,
              settings?.brokerageState,
              ""
            ),

            buyerRepcode: pick(
              cleanData?.buyerRepcode,
              prev.buyerRepcode,
              settings?.brokeragePostalCode,
              ""
            ),

            brksellerRepPhone: pick(
              cleanData?.brksellerRepPhone,
              prev.brksellerRepPhone,
              settings?.repPhone,
              ""
            ),

            brksellerRepEmail: pick(
              cleanData?.brksellerRepEmail,
              prev.brksellerRepEmail,
              settings?.repEmail,
              ""
            ),

            brkbuyerRepPhone: pick(
              cleanData?.brkbuyerRepPhone,
              prev.brkbuyerRepPhone,
              settings?.repPhone,
              ""
            ),

            brkbuyerRepEmail: pick(
              cleanData?.brkbuyerRepEmail,
              prev.brkbuyerRepEmail,
              settings?.repEmail,
              ""
            ),

            // Signature emails

            buyerSignatureEmail2: pick(
              cleanData?.buyerSignatureEmail2,
              prev.buyerSignatureEmail2,
              ""
            ),

            sellerSignatureEmail1: pick(
              cleanData?.sellerSignatureEmail1,
              prev.sellerSignatureEmail1,
              ""
            ),

            sellerSignatureEmail2: pick(
              cleanData?.sellerSignatureEmail2,
              prev.sellerSignatureEmail2,
              ""
            ),

            buyerWitnessEmail1: pick(
              cleanData?.buyerWitnessEmail1,
              prev.buyerWitnessEmail1,
              ""
            ),

            buyerWitnessEmail2: pick(
              cleanData?.buyerWitnessEmail2,
              prev.buyerWitnessEmail2,
              ""
            ),

            sellerWitnessEmail1: pick(
              cleanData?.sellerWitnessEmail1,
              prev.sellerWitnessEmail1,
              ""
            ),

            sellerWitnessEmail2: pick(
              cleanData?.sellerWitnessEmail2,
              prev.sellerWitnessEmail2,
              ""
            ),

            spouseSignatureEmail: pick(
              cleanData?.spouseSignatureEmail,
              prev.spouseSignatureEmail,
              ""
            ),

            spouseWitnessEmail: pick(
              cleanData?.spouseWitnessEmail,
              prev.spouseWitnessEmail,
              ""
            ),

            ...cleanData,
          };
        });

        if (rpcJson?.data) {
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
    const { name, value, type, checked } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };
  /* ===============================
    SUBMIT (PDF + SIGNING FLOW)
  =============================== */
  const handleSubmit = async (
    e: React.FormEvent,
    sendEmail = false
  ) => {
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
      const timeout = setTimeout(
        () => controller.abort(),
        20000
      );
      const res = await fetch(
        "https://realtorparth.ca/api/rpcpdf/generate-rpc",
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
        if (!blob) {
          throw new Error("Invalid PDF response");
        }
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Residential_Purchase_Contract.pdf";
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
        "Residential Purchase Contract saved ✅"
      );
    } catch (err: any) {
      console.error(err);
      if (err.name === "AbortError") {
        toast.error("Request timed out");
      } else if (err.name === "TypeError") {
        toast.error("Server Down or Network error");
      } else {
        toast.error(
          err.message || "Error processing request"
        );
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
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {isAdmin && (
        <p className="text-sm text-blue-600 font-medium mb-2">
          Admin Mode – You can edit but not change workflow
        </p>
      )}
      <h1 className="text-2xl font-bold text-center">
        RESIDENTIAL PURCHASE CONTRACT
      </h1>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SELLER */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            THE SELLER (Person(s) who own the property and are selling it)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Seller 1 */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words">
                Full Legal Name of Seller
              </label>
              <input
                name="sellerName1"
                value={formData.sellerName1 || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "sellerName1", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.sellerName1?.length || 0}/80
              </span>
            </div>
            {/* Seller 2 */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words">
                Full Legal Name of Additional Seller (if applicable)
              </label>
              <input
                name="sellerName2"
                value={formData.sellerName2 || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "sellerName2", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.sellerName2?.length || 0}/80
              </span>
            </div>
          </div>
        </div>
        {/* BUYER */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            THE BUYER (Person(s) purchasing the property)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Buyer 1 */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words">
                Full Legal Name of Buyer
              </label>
              <input
                name="buyerName1"
                value={formData.buyerName1 || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "buyerName1", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.buyerName1?.length || 0}/80
              </span>
            </div>
            {/* Buyer 2 */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words">
                Full Legal Name of Additional Buyer (if applicable)
              </label>
              <input
                name="buyerName2"
                value={formData.buyerName2 || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "buyerName2", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.buyerName2?.length || 0}/80
              </span>
            </div>
          </div>
        </div>

        {/* PROPERTY */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            1. THE PROPERTY (Description of the property being purchased)
          </h3>
          <label className="block mt-4 mb-2 text-sm font-medium text-gray-700 break-words">
            Municipal Address – Street Number and Street Name
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Unit Number */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Unit Number
              </label>
              <input
                name="unitnumber"
                value={formData.unitnumber || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "unitnumber", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.unitnumber?.length || 0}/10
              </span>
            </div>
            {/* Street Number */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Street Number
              </label>
              <input
                name="streetnumber"
                value={formData.streetnumber || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "streetnumber", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.streetnumber?.length || 0}/10
              </span>
            </div>
            {/* Street Name */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Street Name
              </label>
              <input
                name="streetname"
                value={formData.streetname || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: { name: "streetname", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.streetname?.length || 0}/60
              </span>
            </div>
            {/* City */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                City
              </label>
              <input
                name="city"
                value={formData.city || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "city", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.city?.length || 0}/40
              </span>
            </div>
            {/* Postal Code */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Postal Code
              </label>
              <input
                name="postalCode"
                value={formData.postalCode || ""}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "postalCode", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.postalCode?.length || 0}/10
              </span>
            </div>
          </div>
        </div>

        {/* LEGAL DESCRIPTION OF THE PROPERTY */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            Legal Description of the Property
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Plan */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Plan
              </label>
              <input
                name="plan"
                value={formData.plan || ""}
                placeholder="Registered Land Plan Number"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "plan", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.plan?.length || 0}/40
              </span>
            </div>
            {/* Block */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Block
              </label>
              <input
                name="block"
                value={formData.block || ""}
                placeholder="Registered Land Block Number"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "block", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.block?.length || 0}/40
              </span>
            </div>
            {/* Lot */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Lot
              </label>
              <input
                name="lot"
                value={formData.lot || ""}
                placeholder="Registered Land Lot Number"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 20);
                  handleChange({
                    target: { name: "lot", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.lot?.length || 0}/20
              </span>
            </div>
            {/* Legal Other */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Legal Other
              </label>
              <input
                name="legalOther"
                value={formData.legalOther || ""}
                placeholder="Other Legal Description Information"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "legalOther", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.legalOther?.length || 0}/40
              </span>
            </div>
          </div>
          {/* Unattached Goods */}
          <div className="flex flex-col w-full min-w-0 mt-5">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Unattached Goods
            </label>
            <textarea
              name="unattachedGoods"
              value={formData.unattachedGoods || ""}
              placeholder="Unattached Goods Included"
              onChange={(e) => {
                const value = e.target.value.slice(0, 500);
                handleChange({
                  target: { name: "unattachedGoods", value },
                });
              }}
              className="input w-full min-h-[120px] text-sm sm:text-base resize-y"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.unattachedGoods?.length || 0}/500
            </span>
          </div>
          {/* Attached Goods */}
          <div className="flex flex-col w-full min-w-0 mt-5">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Attached Goods
            </label>
            <textarea
              name="attachedGoods"
              value={formData.attachedGoods || ""}
              placeholder="Attached Goods Included"
              onChange={(e) => {
                const value = e.target.value.slice(0, 300);
                handleChange({
                  target: { name: "attachedGoods", value },
                });
              }}
              className="input w-full min-h-[120px] text-sm sm:text-base resize-y"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.attachedGoods?.length || 0}/300
            </span>
          </div>
        </div>

        {/* PURCHASE PRICE & COMPLETION DAY */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            2. PURCHASE PRICE AND COMPLETION DAY
          </h3>
          <div className="mt-4 space-y-4">
            {/* Purchase Price */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Purchase Price
              </label>
              <input
                name="purchasePrice"
                value={formData.purchasePrice || ""}
                placeholder="Purchase Price"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);
                  handleChange({
                    target: { name: "purchasePrice", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.purchasePrice?.length || 0}/100
              </span>
            </div>
            {/* Completion Day */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Completion Day
              </label>
              <input
                type="date"
                name="completionDay"
                value={formData.completionDay || ""}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
          </div>
        </div>

        {/* GENERAL TERMS */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            3. GENERAL TERMS
          </h3>
          <label className="block mt-4 mb-2 text-sm font-medium text-gray-700 break-words leading-relaxed">
            The brokerage will provide this contract and related documents (seller's or
            buyer's) to the appointed lawyers for the purpose of closing this contract.
          </label>
          <div className="flex flex-col w-full min-w-0">
            <input
              name="hidbrokerage"
              value={formData.hidbrokerage}
              onChange={(e) => {
                const value = e.target.value.slice(0, 20);
                handleChange({
                  target: { name: "hidbrokerage", value },
                });
              }}
              className="input w-full text-sm sm:text-base"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.hidbrokerage?.length || 0}/20
            </span>
          </div>
        </div>

        {/* DEPOSITS */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            4. DEPOSITS
          </h3>
          {/* Deposit Trustee */}
          <div className="flex flex-col w-full min-w-0 mt-4">
            <label className="mb-1 text-sm font-medium text-gray-700">
              The Seller and Buyer Appoint the Following as Trustee for the Deposit Money
            </label>
            <input
              name="depositTrustee"
              value={formData.depositTrustee}
              placeholder="Enter trustee name"
              onChange={(e) => {
                const value = e.target.value.slice(0, 80);
                handleChange({
                  target: { name: "depositTrustee", value },
                });
              }}
              className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
            />
          </div>
          {/* <div className="flex flex-col w-full min-w-0 mt-4">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Deposit Trustee
            </label>
            <input
              name="depositTrustee"
              value={formData.depositTrustee}
              placeholder="Name of the Brokerage or Party Holding the Deposit as Trustee"
              onChange={(e) => {
                const value = e.target.value.slice(0, 80);
                handleChange({
                  target: { name: "depositTrustee", value },
                });
              }}
              className="input w-full text-sm sm:text-base"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.depositTrustee?.length || 0}/80
            </span>
          </div> */}

          {/* INITIAL DEPOSIT */}
          <h5 className="mt-6 mb-3 text-base sm:text-lg font-semibold">
            Initial Deposit Payment
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Initial Deposit Amount */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Initial Deposit Amount ($)
              </label>
              <input
                name="depositAmount1"
                value={formData.depositAmount1}
                placeholder="Enter Initial Deposit Amount"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 16);
                  handleChange({
                    target: { name: "depositAmount1", value },
                  });
                }}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Method of Payment */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Method of Payment to the Trustee
              </label>
              <input
                name="depositMethod1"
                value={formData.depositMethod1}
                placeholder="Enter Method of Payment"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "depositMethod1", value },
                  });
                }}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Payment Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Payment Deadline Time
              </label>
              <input
                type="time"
                name="depositTime1"
                value={formData.depositTime1}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Payment Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Payment Deadline Date
              </label>
              <input
                type="date"
                name="depositDate1"
                value={formData.depositDate1}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>
          </div>

          {/* <h5 className="mt-6 mb-3 text-base sm:text-lg font-semibold">
            Initial Deposit Payment
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Amount
              </label>
              <input
                name="depositAmount1"
                value={formData.depositAmount1}
                placeholder="Amount Paid by the Buyer"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 16);
                  handleChange({
                    target: { name: "depositAmount1", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.depositAmount1?.length || 0}/16
              </span>
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Method
              </label>
              <input
                name="depositMethod1"
                value={formData.depositMethod1}
                placeholder="Method of Payment"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "depositMethod1", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.depositMethod1?.length || 0}/80
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:col-span-2">
              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-sm font-medium text-gray-700">
                  Deposit Time
                </label>
                <input
                  type="time"
                  name="depositTime1"
                  value={formData.depositTime1}
                  onChange={handleChange}
                  className="input w-full text-sm sm:text-base"
                />
              </div>
              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-sm font-medium text-gray-700">
                  Deposit Date
                </label>
                <input
                  type="date"
                  name="depositDate1"
                  value={formData.depositDate1}
                  onChange={handleChange}
                  className="input w-full text-sm sm:text-base"
                />
              </div>
            </div>
          </div> */}






          {/* ADDITIONAL DEPOSIT */}

          <h5 className="mt-8 mb-3 text-base sm:text-lg font-semibold">
            Additional Deposit Payment
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Additional Deposit Amount */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Additional Deposit Amount ($)
              </label>
              <input
                name="depositAmount2"
                value={formData.depositAmount2}
                placeholder="Enter Additional Deposit Amount"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 16);
                  handleChange({
                    target: { name: "depositAmount2", value },
                  });
                }}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Method of Payment */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Method of Payment to the Trustee
              </label>
              <input
                name="depositMethod2"
                value={formData.depositMethod2}
                placeholder="Enter Method of Payment"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "depositMethod2", value },
                  });
                }}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Deposit Payment Deadline Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Additional Deposit Payment Deadline Time
              </label>
              <input
                type="time"
                name="depositTime2"
                value={formData.depositTime2}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Deposit Payment Deadline Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Additional Deposit Payment Deadline Date
              </label>
              <input
                type="date"
                name="depositDate2"
                value={formData.depositDate2}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>
          </div>

          {/* <h5 className="mt-8 mb-3 text-base sm:text-lg font-semibold">
            Additional Deposit Payment
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Amount
              </label>
              <input
                name="depositAmount2"
                value={formData.depositAmount2}
                placeholder="Amount"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 16);
                  handleChange({
                    target: { name: "depositAmount2", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.depositAmount2?.length || 0}/16
              </span>
            </div>

            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deposit Method
              </label>
              <input
                name="depositMethod2"
                value={formData.depositMethod2}
                placeholder="Method of Payment"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);
                  handleChange({
                    target: { name: "depositMethod2", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.depositMethod2?.length || 0}/80
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:col-span-2">

              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-sm font-medium text-gray-700">
                  Deposit Time
                </label>
                <input
                  type="time"
                  name="depositTime2"
                  value={formData.depositTime2}
                  onChange={handleChange}
                  className="input w-full text-sm sm:text-base"
                />
              </div>
              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-sm font-medium text-gray-700">
                  Deposit Date
                </label>
                <input
                  type="date"
                  name="depositDate2"
                  value={formData.depositDate2}
                  onChange={handleChange}
                  className="input w-full text-sm sm:text-base"
                />
              </div>
            </div>
          </div> */}
        </div>

        {/* DOWER */}
        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            7. DOWER
          </h3>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dower Consent Deadline Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words leading-relaxed">
                Deadline Time for Providing the Completed Dower Consent and Acknowledgement Form
              </label>
              <input
                type="time"
                name="altertime3"
                value={formData.altertime3}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Dower Consent Deadline Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words leading-relaxed">
                Deadline Date for Providing the Completed Dower Consent and Acknowledgement Form
              </label>
              <input
                type="date"
                name="alterdate3"
                value={formData.alterdate3}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>
          </div>
        </div>
        {/* <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            7. DOWER
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700 break-words leading-relaxed">
                Provide a completed Dower Consent and Acknowledgement form part of this
                contract on or before
              </label>
              <input
                type="time"
                name="altertime3"
                value={formData.altertime3}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                name="alterdate3"
                value={formData.alterdate3}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
          </div>
        </div> */}





        <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            8. CONDITIONS
          </h3>

          {/* Buyer Conditions */}
          <h5 className="mt-5 mb-3 text-base sm:text-lg font-semibold">
            8.2 Buyer's Conditions
          </h5>

          <p className="text-sm text-gray-700 mb-4">
            The buyer's conditions are for the benefit of the buyer and are:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Financing Down Payment */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Intended Down Payment as a Percentage of the Purchase Price (%)
              </label>
              <input
                name="downPaymentPercent"
                value={formData.downPaymentPercent}
                placeholder="Enter Down Payment Percentage"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "downPaymentPercent", value },
                  });
                }}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Financing Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Financing Condition Deadline Time
              </label>
              <input
                type="time"
                name="financingConditionTime"
                value={formData.financingConditionTime}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Financing Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Financing Condition Deadline Date
              </label>
              <input
                type="date"
                name="financingConditionDay"
                value={formData.financingConditionDay}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Inspection Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Property Inspection Condition Deadline Time
              </label>
              <input
                type="time"
                name="inspectionConditionTime"
                value={formData.inspectionConditionTime}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Inspection Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Property Inspection Condition Deadline Date
              </label>
              <input
                type="date"
                name="inspectionConditionDay"
                value={formData.inspectionConditionDay}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Buyer Property Sale Time */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deadline Time for Sale of Buyer's Property
              </label>
              <input
                type="time"
                name="buyerPropertySaleTime"
                value={formData.buyerPropertySaleTime}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>

            {/* Buyer Property Sale Date */}
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Deadline Date for Sale of Buyer's Property
              </label>
              <input
                type="date"
                name="buyerPropertySaleDay"
                value={formData.buyerPropertySaleDay}
                onChange={handleChange}
                className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>
          </div>

          {/* Additional Buyer Conditions */}
          <div className="mt-6 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Additional Conditions Required by the Buyer
            </label>
            <textarea
              name="buyerConditions"
              value={formData.buyerConditions}
              placeholder="Enter any additional conditions required by the buyer"
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "buyerConditions", value },
                });
              }}
              className="w-full min-h-[140px] border border-gray-400 rounded-md bg-transparent px-3 py-2 text-sm sm:text-base resize-y focus:outline-none focus:ring-1 focus:ring-gray-500"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.buyerConditions?.length || 0}/1000
            </span>
          </div>

          {/* Buyer Condition Deadline */}
          <div className="mt-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Additional Buyer's Conditions Deadline (Condition Day)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-xs text-gray-600">
                  Deadline Time
                </label>
                <input
                  type="time"
                  name="buyCondTime"
                  value={formData.buyCondTime}
                  onChange={handleChange}
                  className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
                />
              </div>

              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-xs text-gray-600">
                  Deadline Date
                </label>
                <input
                  type="date"
                  name="buyCondDate"
                  value={formData.buyCondDate}
                  onChange={handleChange}
                  className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* Seller Conditions */}
          <h5 className="mt-8 mb-3 text-base sm:text-lg font-semibold">
            8.3 Seller's Conditions
          </h5>

          <p className="text-sm text-gray-700 mb-4">
            The seller's conditions are for the benefit of the seller and are:
          </p>

          <div className="mt-4 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Conditions Required by the Seller
            </label>
            <textarea
              name="sellerConditions"
              value={formData.sellerConditions}
              placeholder="Enter any conditions required by the seller"
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "sellerConditions", value },
                });
              }}
              className="w-full min-h-[140px] border border-gray-400 rounded-md bg-transparent px-3 py-2 text-sm sm:text-base resize-y focus:outline-none focus:ring-1 focus:ring-gray-500"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.sellerConditions?.length || 0}/1000
            </span>
          </div>

          {/* Seller Condition Deadline */}
          <div className="mt-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Seller's Conditions Deadline (Condition Day)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-xs text-gray-600">
                  Deadline Time
                </label>
                <input
                  type="time"
                  name="sellerCondTime"
                  value={formData.sellerCondTime}
                  onChange={handleChange}
                  className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
                />
              </div>

              <div className="flex flex-col w-full min-w-0">
                <label className="mb-1 text-xs text-gray-600">
                  Deadline Date
                </label>
                <input
                  type="date"
                  name="sellerCondDate"
                  value={formData.sellerCondDate}
                  onChange={handleChange}
                  className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
                />
              </div>
            </div>
          </div>
        </div>
        {/* <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            8. CONDITIONS
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Required Down Payment %
              </label>
              <input
                name="downPaymentPercent"
                value={formData.downPaymentPercent}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "downPaymentPercent", value },
                  });
                }}
                className="input w-full text-sm sm:text-base"
              />
              <span className="mt-1 text-right text-xs text-gray-400">
                {formData.downPaymentPercent?.length || 0}/10
              </span>
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Financing Time
              </label>
              <input
                type="time"
                name="financingConditionTime"
                value={formData.financingConditionTime}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Financing Date
              </label>
              <input
                type="date"
                name="financingConditionDay"
                value={formData.financingConditionDay}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Inspection Time
              </label>
              <input
                type="time"
                name="inspectionConditionTime"
                value={formData.inspectionConditionTime}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Inspection Date
              </label>
              <input
                type="date"
                name="inspectionConditionDay"
                value={formData.inspectionConditionDay}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Buyer Property Sale Time
              </label>
              <input
                type="time"
                name="buyerPropertySaleTime"
                value={formData.buyerPropertySaleTime}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
            <div className="flex flex-col w-full min-w-0">
              <label className="mb-1 text-sm font-medium text-gray-700">
                Buyer Property Sale Date
              </label>
              <input
                type="date"
                name="buyerPropertySaleDay"
                value={formData.buyerPropertySaleDay}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
          </div>
          <div className="mt-6 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Additional Buyer Conditions
            </label>
            <textarea
              name="buyerConditions"
              value={formData.buyerConditions}
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "buyerConditions", value },
                });
              }}
              className="input w-full min-h-[140px] text-sm sm:text-base resize-y"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.buyerConditions?.length || 0}/1000
            </span>
          </div>
          <div className="mt-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Deadline Time & Date
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="time"
                name="buyCondTime"
                value={formData.buyCondTime}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
              <input
                type="date"
                name="buyCondDate"
                value={formData.buyCondDate}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
          </div>
          <div className="mt-6 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Seller Conditions
            </label>
            <textarea
              name="sellerConditions"
              value={formData.sellerConditions}
              onChange={(e) => {
                const value = e.target.value.slice(0, 1000);
                handleChange({
                  target: { name: "sellerConditions", value },
                });
              }}
              className="input w-full min-h-[140px] text-sm sm:text-base resize-y"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.sellerConditions?.length || 0}/1000
            </span>
          </div>
          <div className="mt-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Deadline Time & Date
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="time"
                name="sellerCondTime"
                value={formData.sellerCondTime}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
              <input
                type="date"
                name="sellerCondDate"
                value={formData.sellerCondDate}
                onChange={handleChange}
                className="input w-full text-sm sm:text-base"
              />
            </div>
          </div>
        </div> */}

        {/* ATTACHMENTS */}
        
        <div className="w-full">
  <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
    9. ATTACHMENTS
  </h3>

  {/* 9.1 Selected Documents */}
  <h5 className="mt-4 mb-3 text-base sm:text-lg font-semibold">
    9.1 Documents Attached to and Forming Part of This Contract
  </h5>

  <p className="text-sm text-gray-700 mb-4">
    Select all documents that are attached to and form part of this contract:
  </p>

  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
    <label className="flex items-start gap-3 text-sm text-gray-700">
      <input
        type="checkbox"
        name="financingSchedule"
        checked={formData.financingSchedule}
        onChange={handleChange}
        className="mt-1 accent-[#B8860B] shrink-0"
      />
      <span>
        Financing Schedule (Seller Financing, Mortgage Assumption, Other Value)
      </span>
    </label>

    <label className="flex items-start gap-3 text-sm text-gray-700">
      <input
        type="checkbox"
        name="tenancySchedule"
        checked={formData.tenancySchedule}
        onChange={handleChange}
        className="mt-1 accent-[#B8860B] shrink-0"
      />
      <span>Tenancy Schedule</span>
    </label>

    <label className="flex items-start gap-3 text-sm text-gray-700">
      <input
        type="checkbox"
        name="manufacturedHomeSchedule"
        checked={formData.manufacturedHomeSchedule}
        onChange={handleChange}
        className="mt-1 accent-[#B8860B] shrink-0"
      />
      <span>Manufactured Home Schedule</span>
    </label>

    <label className="flex items-start gap-3 text-sm text-gray-700">
      <input
        type="checkbox"
        name="saleOfBuyerPropertySchedule"
        checked={formData.saleOfBuyerPropertySchedule}
        onChange={handleChange}
        className="mt-1 accent-[#B8860B] shrink-0"
      />
      <span>Sale of Buyer's Property Schedule</span>
    </label>

    <label className="flex items-start gap-3 text-sm text-gray-700 sm:col-span-2">
      <input
        type="checkbox"
        name="addendum"
        checked={formData.addendum}
        onChange={handleChange}
        className="mt-1 accent-[#B8860B] shrink-0"
      />
      <span>Addendum</span>
    </label>
  </div>

  {/* Other Attachment */}
  <div className="mt-6 flex flex-col w-full min-w-0">
    <label className="mb-1 text-sm font-medium text-gray-700">
      Other Documents Attached to This Contract
    </label>
    <input
      name="otherAttachment"
      value={formData.otherAttachment}
      placeholder="Enter Other Attached Document Name"
      onChange={(e) => {
        const value = e.target.value.slice(0, 80);
        handleChange({
          target: { name: "otherAttachment", value },
        });
      }}
      className="w-full border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-2 text-sm sm:text-base focus:outline-none focus:ring-0 focus:border-black"
    />
  </div>

  {/* 9.2 Other Terms */}
  <h5 className="mt-8 mb-3 text-base sm:text-lg font-semibold">
    9.2 Other Terms
  </h5>

  <div className="flex flex-col w-full min-w-0">
    <label className="mb-1 text-sm font-medium text-gray-700">
      Additional Terms and Conditions Forming Part of This Contract
    </label>
    <textarea
      name="otherTerms"
      value={formData.otherTerms}
      placeholder="Enter any other terms agreed upon by the buyer and seller"
      onChange={(e) => {
        const value = e.target.value.slice(0, 700);
        handleChange({
          target: { name: "otherTerms", value },
        });
      }}
      className="input w-full min-h-[140px] text-sm sm:text-base resize-y"
    />
    <span className="mt-1 text-right text-xs text-gray-400">
      {formData.otherTerms?.length || 0}/700
    </span>
  </div>
</div>
        
        {/* <div className="w-full">
          <h3 className="text-base sm:text-lg font-semibold border-b pb-2 break-words">
            9. ATTACHMENTS
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="financingSchedule"
                checked={formData.financingSchedule}
                onChange={handleChange}
                className="mt-1 accent-[#B8860B] shrink-0"
              />
              <span>Financing Schedule</span>
            </label>
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="tenancySchedule"
                checked={formData.tenancySchedule}
                onChange={handleChange}
                className="mt-1 accent-[#B8860B] shrink-0"
              />
              <span>Tenancy Schedule</span>
            </label>
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="manufacturedHomeSchedule"
                checked={formData.manufacturedHomeSchedule}
                onChange={handleChange}
                className="mt-1 accent-[#B8860B] shrink-0"
              />
              <span>Manufactured Home</span>
            </label>
            <label className="flex items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                name="saleOfBuyerPropertySchedule"
                checked={formData.saleOfBuyerPropertySchedule}
                onChange={handleChange}
                className="mt-1 accent-[#B8860B] shrink-0"
              />
              <span>Sale of Buyer Property</span>
            </label>
            <label className="flex items-start gap-3 text-sm text-gray-700 sm:col-span-2">
              <input
                type="checkbox"
                name="addendum"
                checked={formData.addendum}
                onChange={handleChange}
                className="mt-1 accent-[#B8860B] shrink-0"
              />
              <span>Addendum</span>
            </label>
          </div>
          <div className="mt-6 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Other Attachments
            </label>
            <input
              name="otherAttachment"
              value={formData.otherAttachment}
              onChange={(e) => {
                const value = e.target.value.slice(0, 80);
                handleChange({
                  target: { name: "otherAttachment", value },
                });
              }}
              className="input w-full text-sm sm:text-base"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.otherAttachment?.length || 0}/80
            </span>
          </div>
          <div className="mt-6 flex flex-col w-full min-w-0">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Other Additional Terms
            </label>
            <textarea
              name="otherTerms"
              value={formData.otherTerms}
              onChange={(e) => {
                const value = e.target.value.slice(0, 700);
                handleChange({
                  target: { name: "otherTerms", value },
                });
              }}
              className="input w-full min-h-[140px] text-sm sm:text-base resize-y"
            />
            <span className="mt-1 text-right text-xs text-gray-400">
              {formData.otherTerms?.length || 0}/700
            </span>
          </div>
        </div> */}

        {/* AUTHORIZATION */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            14. AUTHORIZATION
          </h3>
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            {/* SELLER SIDE */}
            <div className="space-y-2">
              <h4 className="font-semibold">Seller Brokerage</h4>
              <div className="flex flex-col gap-3">
                {/* Brokerage Name - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Brokerage Name</label>
                  <input
                    name="sellerBrokerage"
                    value={formData.sellerBrokerage}
                    placeholder="Name"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "sellerBrokerage", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerBrokerage?.length || 0}/100
                  </span>
                </div>
                {/* Address - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Brokerage Address</label>
                  <input
                    name="sellerRepAddr"
                    value={formData.sellerRepAddr}
                    placeholder="Seller Brokerage Address"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "sellerRepAddr", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerRepAddr?.length || 0}/100
                  </span>
                </div>
                {/* City - 40 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Brokerage City</label>
                  <input
                    name="sellerRepCity"
                    value={formData.sellerRepCity}
                    placeholder="Seller Brokerage City"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 40);
                      handleChange({
                        target: { name: "sellerRepCity", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerRepCity?.length || 0}/40
                  </span>
                </div>
                {/* State - 2 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Brokerage Province</label>
                  <input
                    name="sellerRepState"
                    value={formData.sellerRepState}
                    placeholder="Seller Brokerage Province"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 2);
                      handleChange({
                        target: { name: "sellerRepState", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerRepState?.length || 0}/2
                  </span>
                </div>
                {/* Zip - 10 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Brokerage Postal Code</label>
                  <input
                    name="sellerRepcode"
                    value={formData.sellerRepcode}
                    placeholder="Seller Brokerage Postal Code"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 10);
                      handleChange({
                        target: { name: "sellerRepcode", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerRepcode?.length || 0}/10
                  </span>
                </div>
              </div>
              <h4 className="font-semibold">Brokerage Representative</h4>
              <div className="flex flex-col gap-3">
                {/* Name - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Representative Name</label>
                  <input
                    name="brksellerRepName"
                    value={formData.brksellerRepName}
                    placeholder="Seller Representative Name"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "brksellerRepName", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brksellerRepName?.length || 0}/100
                  </span>
                </div>
                {/* Phone - 20 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Representative Phone</label>
                  <input
                    name="brksellerRepPhone"
                    value={formData.brksellerRepPhone}
                    placeholder="Seller Representative Phone"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 20);
                      handleChange({
                        target: { name: "brksellerRepPhone", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brksellerRepPhone?.length || 0}/20
                  </span>
                </div>
                {/* Fax - 20 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Representative Fax</label>
                  <input
                    name="brksellerRepFax"
                    value="---------------------"
                    placeholder="Fax"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 20);
                      handleChange({
                        target: { name: "brksellerRepFax", value },
                      });
                    }}
                    className="input"
                    disabled
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brksellerRepFax?.length || 0}/20
                  </span>
                </div>
                {/* Email - 80 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Seller Representative Email</label>
                  <input
                    name="brksellerRepEmail"
                    value={formData.brksellerRepEmail}
                    placeholder="Seller Representative Email"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 80);
                      handleChange({
                        target: { name: "brksellerRepEmail", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brksellerRepEmail?.length || 0}/80
                  </span>
                </div>
              </div>
            </div>

            {/* BUYER SIDE */}
            <div className="space-y-2">
              <h4 className="font-semibold">Buyer Brokerage</h4>
              <div className="flex flex-col gap-3">
                {/* Brokerage Name - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Brokerage Name</label>
                  <input
                    name="buyerBrokerage"
                    value={formData.buyerBrokerage}
                    placeholder="Name"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "buyerBrokerage", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerBrokerage?.length || 0}/100
                  </span>
                </div>

                {/* Address - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Brokerage Address</label>
                  <input
                    name="buyerRepAddr"
                    value={formData.buyerRepAddr}
                    placeholder="Buyer Brokerage Address"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "buyerRepAddr", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerRepAddr?.length || 0}/100
                  </span>
                </div>

                {/* City - 40 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Brokerage City</label>
                  <input
                    name="buyerRepCity"
                    value={formData.buyerRepCity}
                    placeholder="Buyer Brokerage City"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 40);
                      handleChange({
                        target: { name: "buyerRepCity", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerRepCity?.length || 0}/40
                  </span>
                </div>

                {/* State - 2 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Brokerage Province</label>
                  <input
                    name="buyerRepState"
                    value={formData.buyerRepState}
                    placeholder="Buyer Brokerage Province"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 2);
                      handleChange({
                        target: { name: "buyerRepState", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerRepState?.length || 0}/2
                  </span>
                </div>

                {/* Zip - 10 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Brokerage Postal Code</label>
                  <input
                    name="buyerRepcode"
                    value={formData.buyerRepcode}
                    placeholder="Buyer Brokerage Postal Code"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 10);
                      handleChange({
                        target: { name: "buyerRepcode", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerRepcode?.length || 0}/10
                  </span>
                </div>
              </div>
              <h4 className="font-semibold">Brokerage Representative</h4>
              <div className="flex flex-col gap-3">
                {/* Name - 100 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Representative Name</label>
                  <input
                    name="brkbuyerRepName"
                    value={formData.brkbuyerRepName}
                    placeholder="Buyer Representative Name"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 100);
                      handleChange({
                        target: { name: "brkbuyerRepName", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brkbuyerRepName?.length || 0}/100
                  </span>
                </div>

                {/* Phone - 20 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Representative Phone</label>
                  <input
                    name="brkbuyerRepPhone"
                    value={formData.brkbuyerRepPhone}
                    placeholder="Buyer Representative Phone"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 20);
                      handleChange({
                        target: { name: "brkbuyerRepPhone", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brkbuyerRepPhone?.length || 0}/20
                  </span>
                </div>

                {/* Fax - 20 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Representative Fax</label>
                  <input
                    name="brkbuyerRepFax"
                    value="----------------------"
                    placeholder="Buyer Representative Fax"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 20);
                      handleChange({
                        target: { name: "brkbuyerRepFax", value },
                      });
                    }}
                    className="input"
                    disabled
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brkbuyerRepFax?.length || 0}/20
                  </span>
                </div>

                {/* Email - 80 */}
                <div className="flex flex-col w-full">
                  <label htmlFor="">Buyer Representative Email</label>
                  <input
                    name="brkbuyerRepEmail"
                    value={formData.brkbuyerRepEmail}
                    placeholder="Buyer Representative Email"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 80);
                      handleChange({
                        target: { name: "brkbuyerRepEmail", value },
                      });
                    }}
                    className="input"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.brkbuyerRepEmail?.length || 0}/80
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {/* Seller Authorized Person */}
            <div className="flex flex-col w-full">
              <label>
                If no brokerage is authorized, enter the Seller's Authorized Representative
              </label>
              <input
                name="sellerAuthorizedPerson"
                value={formData.sellerAuthorizedPerson}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);
                  handleChange({
                    target: { name: "sellerAuthorizedPerson", value },
                  });
                }}
                className="input w-full"
              />
              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.sellerAuthorizedPerson?.length || 0}/100
              </span>
            </div>

            {/* Buyer Authorized Person */}
            <div className="flex flex-col w-full">
              <label>
                If no brokerage is authorized, enter the Buyer's Authorized Representative
              </label>
              <input
                name="buyerAuthorizedPerson"
                value={formData.buyerAuthorizedPerson}
                onChange={(e) => {
                  const value = e.target.value.slice(0, 100);
                  handleChange({
                    target: { name: "buyerAuthorizedPerson", value },
                  });
                }}
                className="input w-full"
              />
              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.buyerAuthorizedPerson?.length || 0}/100
              </span>
            </div>
          </div>
        </div>

        {/* OFFER */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            17. OFFER
          </h3>

          {/* Offer Expiry */}
          <div className="mt-6">
            <h4>Offer Expiry Time & Date</h4>

            <div className="grid md:grid-cols-2 gap-4 mt-2">
              <input
                type="time"
                name="offerExpiryTime"
                value={formData.offerExpiryTime}
                onChange={handleChange}
                className="input"
              />

              <input
                type="date"
                name="offerExpiryDate"
                value={formData.offerExpiryDate}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          {/* ================= BUYER 1 ================= */}

          <div className="grid md:grid-cols-3 gap-4 mt-6">

            <input
              disabled
              placeholder="Buyer Signature"
              className="input bg-gray-100"
            />

            <div className="flex flex-col">

              <input
                value={formData.buyerName1}
                readOnly
                className="input bg-gray-100"
                placeholder="Buyer Name"
              />

              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.buyerName1?.length || 0}/80
              </span>

            </div>

            <div className="flex flex-col">

              <input
                type="email"
                name="buyerSignatureEmail1"
                value={formData.buyerSignatureEmail1 || ""}
                placeholder="Buyer Email"
                className="input"
                onChange={handleChange}
              />

            </div>

          </div>

          {/* Buyer 1 Witness */}

          <div className="grid md:grid-cols-3 gap-4 mt-4">

            <input
              disabled
              placeholder="Witness Signature"
              className="input bg-gray-100"
            />

            <div className="flex flex-col">

              <input
                name="buyerWitnessName1"
                value={formData.buyerWitnessName1}
                placeholder="Witness Name"
                className="input"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);

                  handleChange({
                    target: {
                      name: "buyerWitnessName1",
                      value
                    }
                  });
                }}
              />

              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.buyerWitnessName1?.length || 0}/80
              </span>

            </div>

            {formData.buyerWitnessName1 && (

              <div className="flex flex-col">

                <input
                  type="email"
                  name="buyerWitnessEmail1"
                  value={formData.buyerWitnessEmail1 || ""}
                  placeholder="Witness Email"
                  className="input"
                  onChange={handleChange}
                />

              </div>

            )}

          </div>

          {/* ================= BUYER 2 ================= */}

          {formData.buyerName2 && (
            <>
              <div className="grid md:grid-cols-3 gap-4 mt-6">

                <input
                  disabled
                  placeholder="Buyer Signature"
                  className="input bg-gray-100"
                />

                <div className="flex flex-col">

                  <input
                    value={formData.buyerName2}
                    readOnly
                    className="input bg-gray-100"
                    placeholder="Buyer Name"
                  />

                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerName2?.length || 0}/80
                  </span>

                </div>

                <div className="flex flex-col">

                  <input
                    type="email"
                    name="buyerSignatureEmail2"
                    value={formData.buyerSignatureEmail2 || ""}
                    placeholder="Buyer Email"
                    className="input"
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* Buyer 2 Witness */}

              <div className="grid md:grid-cols-3 gap-4 mt-4">

                <input
                  disabled
                  placeholder="Witness Signature"
                  className="input bg-gray-100"
                />

                <div className="flex flex-col">

                  <input
                    name="buyerWitnessName2"
                    value={formData.buyerWitnessName2}
                    placeholder="Witness Name"
                    className="input"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 80);

                      handleChange({
                        target: {
                          name: "buyerWitnessName2",
                          value
                        }
                      });
                    }}
                  />

                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.buyerWitnessName2?.length || 0}/80
                  </span>

                </div>

                {formData.buyerWitnessName2 && (

                  <div className="flex flex-col">

                    <input
                      type="email"
                      name="buyerWitnessEmail2"
                      value={formData.buyerWitnessEmail2 || ""}
                      placeholder="Witness Email"
                      className="input"
                      onChange={handleChange}
                    />

                  </div>

                )}

              </div>
            </>
          )}
        </div>

        {/* ACCEPTANCE */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            18. ACCEPTANCE
          </h3>

          {/* ================= SELLER 1 ================= */}

          <div className="grid md:grid-cols-3 gap-4 mt-6">

            <input
              disabled
              placeholder="Seller Signature"
              className="input bg-gray-100"
            />

            <div className="flex flex-col">

              <input
                value={formData.sellerName1}
                readOnly
                className="input bg-gray-100"
                placeholder="Seller Name"
              />

              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.sellerName1?.length || 0}/80
              </span>

            </div>
            <div className="flex flex-col">
              <input
                type="email"
                name="sellerSignatureEmail1"
                value={formData.sellerSignatureEmail1 || ""}
                placeholder="Seller Email"
                className="input"
                onChange={handleChange}
              />
            </div>
          </div>
          {/* Seller 1 Witness */}

          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <input
              disabled
              placeholder="Witness Signature"
              className="input bg-gray-100"
            />
            <div className="flex flex-col">
              <input
                name="sellerWitnessName1"
                value={formData.sellerWitnessName1}
                placeholder="Witness Name"
                className="input"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);

                  handleChange({
                    target: {
                      name: "sellerWitnessName1",
                      value,
                    },
                  });
                }}
              />
              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.sellerWitnessName1?.length || 0}/80
              </span>
            </div>

            {formData.sellerWitnessName1 && (
              <div className="flex flex-col">
                <input
                  type="email"
                  name="sellerWitnessEmail1"
                  value={formData.sellerWitnessEmail1 || ""}
                  placeholder="Witness Email"
                  className="input"
                  onChange={handleChange}
                />
              </div>
            )}
          </div>

          {/* ================= SELLER 2 ================= */}

          {formData.sellerName2 && (
            <>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <input
                  disabled
                  placeholder="Seller Signature"
                  className="input bg-gray-100"
                />
                <div className="flex flex-col">
                  <input
                    value={formData.sellerName2}
                    readOnly
                    className="input bg-gray-100"
                    placeholder="Seller Name"
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerName2?.length || 0}/80
                  </span>
                </div>
                <div className="flex flex-col">
                  <input
                    type="email"
                    name="sellerSignatureEmail2"
                    value={formData.sellerSignatureEmail2 || ""}
                    placeholder="Seller Email"
                    className="input"
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Seller 2 Witness */}

              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <input
                  disabled
                  placeholder="Witness Signature"
                  className="input bg-gray-100"
                />
                <div className="flex flex-col">
                  <input
                    name="sellerWitnessName2"
                    value={formData.sellerWitnessName2}
                    placeholder="Witness Name"
                    className="input"
                    onChange={(e) => {
                      const value = e.target.value.slice(0, 80);

                      handleChange({
                        target: {
                          name: "sellerWitnessName2",
                          value,
                        },
                      });
                    }}
                  />
                  <span className="text-xs text-gray-400 mt-1 text-right">
                    {formData.sellerWitnessName2?.length || 0}/80
                  </span>
                </div>

                {formData.sellerWitnessName2 && (
                  <div className="flex flex-col">
                    <input
                      type="email"
                      name="sellerWitnessEmail2"
                      value={formData.sellerWitnessEmail2 || ""}
                      placeholder="Witness Email"
                      className="input"
                      onChange={handleChange}
                    />

                  </div>
                )}
              </div>
            </>
          )}
        </div>


        {/* SPOUSE */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            Non-Owner Spouse Signature
          </h3>
          <div className="grid md:grid-cols-4 gap-4 mt-4">
            {/* Spouse Signature */}
            <input
              disabled
              placeholder="Spouse Signature"
              className="input bg-gray-100"
            />
            {/* Spouse Name */}
            <div className="flex flex-col w-full">
              <input
                name="spouseName"
                value={formData.spouseName}
                placeholder="Spouse Name"
                className="input"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);

                  handleChange({
                    target: {
                      name: "spouseName",
                      value,
                    },
                  });
                }}
              />
              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.spouseName?.length || 0}/80
              </span>
            </div>

            {/* Spouse Email */}
            {formData.spouseName && (
              <div className="flex flex-col w-full">

                <input
                  type="email"
                  name="spouseSignatureEmail"
                  value={formData.spouseSignatureEmail || ""}
                  placeholder="Spouse Email"
                  className="input"
                  onChange={handleChange}
                />
              </div>
            )}
          </div>

          {/* ================= SPOUSE WITNESS ================= */}

          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <input
              disabled
              placeholder="Witness Signature"
              className="input bg-gray-100"
            />
            <div className="flex flex-col w-full">
              <input
                name="spouseWitnessName"
                value={formData.spouseWitnessName}
                placeholder="Witness Name"
                className="input"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 80);

                  handleChange({
                    target: {
                      name: "spouseWitnessName",
                      value,
                    },
                  });
                }}
              />
              <span className="text-xs text-gray-400 mt-1 text-right">
                {formData.spouseWitnessName?.length || 0}/80
              </span>
            </div>

            {formData.spouseWitnessName && (
              <div className="flex flex-col">
                <input
                  type="email"
                  name="spouseWitnessEmail"
                  value={formData.spouseWitnessEmail || ""}
                  placeholder="Witness Email"
                  className="input"
                  onChange={handleChange}
                />

              </div>
            )}

          </div>
        </div>


        {/* CONVEYANCING */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            CONVEYANCING INFORMATION
          </h3>
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            {/* SELLER */}
            <div className="space-y-2">
              <h4 className="font-semibold">Seller Info</h4>
              {/* Street Number - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Street Number</label>
                <input
                  name="sellerRepstreetnum"
                  value={formData.sellerRepstreetnum}
                  placeholder="Seller Street Number"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "sellerRepstreetnum", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerRepstreetnum?.length || 0}/10</span>
              </div>

              {/* Street - 60 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Street</label>
                <input
                  name="sellerRepstreet"
                  value={formData.sellerRepstreet}
                  placeholder="Seller Street"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 60);
                    handleChange({ target: { name: "sellerRepstreet", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerRepstreet?.length || 0}/60</span>
              </div>

              {/* City - 40 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller City</label>
                <input
                  name="sellerCity"
                  value={formData.sellerCity}
                  placeholder="Seller City"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 40);
                    handleChange({ target: { name: "sellerCity", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerCity?.length || 0}/40</span>
              </div>

              {/* State - 2 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Province</label>
                <input
                  name="sellerState"
                  value={formData.sellerState}
                  placeholder="Seller Province"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 2);
                    handleChange({ target: { name: "sellerState", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerState?.length || 0}/2</span>
              </div>

              {/* Zip - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Postal Code</label>
                <input
                  name="sellercode"
                  value={formData.sellercode}
                  placeholder="Seller Postal Code"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "sellercode", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellercode?.length || 0}/10</span>
              </div>

              {/* Phone - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Phone</label>
                <input
                  name="sellerRepphone"
                  value={formData.sellerRepphone}
                  placeholder="Seller Phone"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "sellerRepphone", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerRepphone?.length || 0}/20</span>
              </div>

              {/* Fax - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Fax</label>
                <input
                  name="sellerRepfax"
                  value={formData.sellerRepfax}
                  placeholder="Seller Fax"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "sellerRepfax", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.sellerRepfax?.length || 0}/20</span>
              </div>

              {/* Lawyer Name - 100 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Name</label>
                <input
                  name="brksellerRepLName"
                  value={formData.brksellerRepLName}
                  placeholder="Seller Lawyer Name"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 100);
                    handleChange({ target: { name: "brksellerRepLName", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLName?.length || 0}/100</span>
              </div>

              {/* Firm - 80 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Firm</label>
                <input
                  name="brksellerRepLfirm"
                  value={formData.brksellerRepLfirm}
                  placeholder="Seller Lawyer Firm"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({ target: { name: "brksellerRepLfirm", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLfirm?.length || 0}/80</span>
              </div>

              {/* Lawyer Address - 100 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Address</label>
                <input
                  name="brksellerRepLaddr"
                  value={formData.brksellerRepLaddr}
                  placeholder="Lawyer Address"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 100);
                    handleChange({ target: { name: "brksellerRepLaddr", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLaddr?.length || 0}/100</span>
              </div>

              {/* Lawyer City - 40 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer City</label>
                <input
                  name="brksellerRepLcity"
                  value={formData.brksellerRepLcity}
                  placeholder="Seller Lawyer City"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 40);
                    handleChange({ target: { name: "brksellerRepLcity", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLcity?.length || 0}/40</span>
              </div>

              {/* Lawyer State - 2 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Province</label>
                <input
                  name="brksellerRepLstate"
                  value={formData.brksellerRepLstate}
                  placeholder="Seller Lawyer Province"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 2);
                    handleChange({ target: { name: "brksellerRepLstate", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLstate?.length || 0}/2</span>
              </div>

              {/* Lawyer Zip - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Postal Code</label>
                <input
                  name="brksellerRepLcode"
                  value={formData.brksellerRepLcode}
                  placeholder="Seller Lawyer Postal Code"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "brksellerRepLcode", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLcode?.length || 0}/10</span>
              </div>

              {/* Lawyer Phone - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Phone</label>
                <input
                  name="brksellerRepLPhone"
                  value={formData.brksellerRepLPhone}
                  placeholder="Seller Lawyer Phone"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "brksellerRepLPhone", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLPhone?.length || 0}/20</span>
              </div>

              {/* Lawyer Fax - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Fax</label>
                <input
                  name="brksellerRepLFax"
                  value={formData.brksellerRepLFax}
                  placeholder="Seller Lawyer Fax"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "brksellerRepLFax", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLFax?.length || 0}/20</span>
              </div>

              {/* Lawyer Email - 80 */}
              <div className="flex flex-col">
                <label htmlFor="">Seller Lawyer Email</label>
                <input
                  name="brksellerRepLEmail"
                  value={formData.brksellerRepLEmail}
                  placeholder="Seller Lawyer Email"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({ target: { name: "brksellerRepLEmail", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brksellerRepLEmail?.length || 0}/80</span>
              </div>

            </div>

            {/* BUYER */}
            <div className="space-y-2">
              <h4 className="font-semibold">Buyer Info</h4>

              {/* Street Number - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Street Number</label>
                <input
                  name="buyerRepstreetNum"
                  value={formData.buyerRepstreetNum}
                  placeholder="Buyer Street Number"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "buyerRepstreetNum", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepstreetNum?.length || 0}/10</span>
              </div>

              {/* Street - 60 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Street</label>
                <input
                  name="buyerRepStreet"
                  value={formData.buyerRepStreet}
                  placeholder="Buyer Street"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 60);
                    handleChange({ target: { name: "buyerRepStreet", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepStreet?.length || 0}/60</span>
              </div>

              {/* City - 40 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer City</label>
                <input
                  name="buyerRepCity2"
                  value={formData.buyerRepCity2}
                  placeholder="Buyer City"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 40);
                    handleChange({ target: { name: "buyerRepCity2", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepCity2?.length || 0}/40</span>
              </div>

              {/* State - 2 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Province</label>
                <input
                  name="buyerRepState2"
                  value={formData.buyerRepState2}
                  placeholder="Buyer Province"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 2);
                    handleChange({ target: { name: "buyerRepState2", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepState2?.length || 0}/2</span>
              </div>

              {/* Zip - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Postal Code</label>
                <input
                  name="buyerRepcode2"
                  value={formData.buyerRepcode2}
                  placeholder="Buyer Postal Code"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "buyerRepcode2", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepcode2?.length || 0}/10</span>
              </div>

              {/* Phone - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Phone</label>
                <input
                  name="buyerRepPhone"
                  value={formData.buyerRepPhone}
                  placeholder="Phone"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "buyerRepPhone", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.buyerRepPhone?.length || 0}/20</span>
              </div>

              {/* Fax - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Fax</label>
                <input
                  name="brkbuyerRepFax"
                  value={formData.brkbuyerRepFax}
                  placeholder="Buyer Fax"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "brkbuyerRepFax", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepFax?.length || 0}/20</span>
              </div>

              {/* Lawyer Name - 100 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Name</label>
                <input
                  name="brkbuyerRepLName"
                  value={formData.brkbuyerRepLName}
                  placeholder="Buyer Lawyer Name"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 100);
                    handleChange({ target: { name: "brkbuyerRepLName", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLName?.length || 0}/100</span>
              </div>

              {/* Firm - 80 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Firm</label>
                <input
                  name="brkbuyerRepLFirm"
                  value={formData.brkbuyerRepLFirm}
                  placeholder="Firm"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({ target: { name: "brkbuyerRepLFirm", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLFirm?.length || 0}/80</span>
              </div>

              {/* Address - 100 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Address</label>
                <input
                  name="brkbuyerRepLAddr"
                  value={formData.brkbuyerRepLAddr}
                  placeholder="Buyer Lawyer Address"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 100);
                    handleChange({ target: { name: "brkbuyerRepLAddr", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLAddr?.length || 0}/100</span>
              </div>

              {/* City - 40 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer City</label>
                <input
                  name="brkbuyerRepLCity"
                  value={formData.brkbuyerRepLCity}
                  placeholder="Buyer Lawyer City"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 40);
                    handleChange({ target: { name: "brkbuyerRepLCity", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLCity?.length || 0}/40</span>
              </div>

              {/* State - 2 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Province</label>
                <input
                  name="brkbuyerRepLstate"
                  value={formData.brkbuyerRepLstate}
                  placeholder="Buyer Lawyer Province"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 2);
                    handleChange({ target: { name: "brkbuyerRepLstate", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLstate?.length || 0}/2</span>
              </div>

              {/* Zip - 10 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Postal Code</label>
                <input
                  name="brkbuyerRepLZip"
                  value={formData.brkbuyerRepLZip}
                  placeholder="Buyer Lawyer Postal Code"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 10);
                    handleChange({ target: { name: "brkbuyerRepLZip", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLZip?.length || 0}/10</span>
              </div>

              {/* Phone - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Phone</label>
                <input
                  name="brkbuyerRepLPhone"
                  value={formData.brkbuyerRepLPhone}
                  placeholder="Lawyer Phone"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "brkbuyerRepLPhone", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLPhone?.length || 0}/20</span>
              </div>

              {/* Fax - 20 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Fax</label>
                <input
                  name="brkbuyerRepLFax"
                  value={formData.brkbuyerRepLFax}
                  placeholder="Buyer Lawyer Fax"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 20);
                    handleChange({ target: { name: "brkbuyerRepLFax", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLFax?.length || 0}/20</span>
              </div>

              {/* Email - 80 */}
              <div className="flex flex-col">
                <label htmlFor="">Buyer Lawyer Email</label>

                <input
                  name="brkbuyerRepLEmail"
                  value={formData.brkbuyerRepLEmail}
                  placeholder="Buyer Lawyer Email"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({ target: { name: "brkbuyerRepLEmail", value } });
                  }}
                  className="input"
                />
                <span className="text-xs text-right">{formData.brkbuyerRepLEmail?.length || 0}/80</span>
              </div>

            </div>

          </div>
        </div>

        {/* SUBMIT */}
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
