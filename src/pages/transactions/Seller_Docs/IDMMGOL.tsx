import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

export default function IDMMGOL() {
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
    agreementNumber: "",
    listingContractNumber: "",
    sellerLastName1: "",
    sellerFirstName1: "",
    sellerLastName2: "",
    sellerFirstName2: "",
    brokerageName: "",
    brokerageRepName: "",
    streetNum: "",
    street: "",
    unitNum: "",
    city: "",
    state: "",
    zipCode: "",
    plan: "",
    block: "",
    lotUnit: "",
    sellerSignDate: "",
    sellerPrint1: "",
    sellerPrint2: "",
    witness1: "",
    witness2: "",
    brokerageSignDate: "",
    repPrintName: "",

    sellerSignatureEmail1: "",
    sellerSignatureEmail2: "",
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

        const [partyRes, transactionRes, adminRes, idmmgolRes] =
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
              `https://realtorparth.ca/api/idmmgol/user/${id}`,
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
          idmmgolJson,
        ] = await Promise.all([
          parseJSON(partyRes),
          parseJSON(transactionRes),
          parseJSON(adminRes),
          parseJSON(idmmgolRes),
        ]);

        if (
          !partyRes.ok ||
          !transactionRes.ok ||
          !adminRes.ok ||
          !idmmgolRes.ok
        ) {
          throw new Error("Failed to load data");
        }

        const partysettings = partyJson?.data || {};
        const transactionsettings = transactionJson?.data || {};
        const settings = adminJson?.data || {};
        const cleanData = idmmgolJson?.data || {};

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

        const sellerFullName =
          passport?.fullName ||
          license?.fullName ||
          partysettings?.name ||
          "";

        const nameParts = sellerFullName.trim().split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        setFormData((prev: any) => {
          const pick = (...values: any[]) =>
            values.find(
              (v) => v !== undefined && v !== null && v !== ""
            );

          return {
            ...cleanData,

            brokerageName: pick(
              cleanData?.brokerageName,
              prev.brokerageName,
              settings?.brokerageName,
              ""
            ),

            brokerageRepName: pick(
              cleanData?.brokerageRepName,
              prev.brokerageRepName,
              settings?.repName,
              ""
            ),

            repPrintName: pick(
              cleanData?.repPrintName,
              prev.repPrintName,
              settings?.repName,
              ""
            ),

            sellerFirstName1: pick(
              cleanData?.sellerFirstName1,
              prev.sellerFirstName1,
              firstName,
              ""
            ),

            sellerLastName1: pick(
              cleanData?.sellerLastName1,
              prev.sellerLastName1,
              lastName,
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
              `${prev.sellerFirstName2 || cleanData?.sellerFirstName2 || ""} ${prev.sellerLastName2 || cleanData?.sellerLastName2 || ""}`.trim(),
              ""
            ),

            agreementNumber: pick(
              cleanData?.agreementNumber,
              prev.agreementNumber,
              transactionsettings?.agreementnumber,
              ""
            ),

            listingContractNumber: pick(
              cleanData?.listingContractNumber,
              prev.listingContractNumber,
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

        if (idmmgolJson?.data) {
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

    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "sellerFirstName2" || name === "sellerLastName2") {
        updated.sellerPrint2 = `${updated.sellerFirstName2} ${updated.sellerLastName2}`.trim();
      }

      return updated;
    });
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
        "https://realtorparth.ca/api/idmmgol/generate-pdf",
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
        link.download = "Illegal_Drug_Manufacture_Marijuana_Grow_Operation_Addendum.pdf";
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
        "Illegal Drug Manufacture / Marijuana Grow Operation Addendum saved ✅"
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
        ILLEGAL DRUG MANUFACTURE / MARIJUANA GROW OPERATION ADDENDUM TO THE REAL ESTATE LISTING CONTRACT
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

        {/* CONTRACT */}
        {/* <div className="flex flex-col w-full">
          <label className="mb-1 text-sm font-medium">
            Real Estate Listing Contract #
          </label>
          <input
            name="listingContractNumber"
            value={formData.listingContractNumber}
            onChange={(e) => {
              const value = e.target.value.slice(0, 40);
              handleChange({
                target: {
                  name: "listingContractNumber",
                  value,
                },
              });
            }}
            className="input w-full"
          />
          <span className="mt-1 text-xs text-right text-gray-400">
            {formData.listingContractNumber?.length || 0}/40
          </span>
        </div> */}

        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3 text-sm">
            <span>
              This Addendum is attached to and forms part of the Real Estate Listing Contract #
            </span>

            <input
              name="listingContractNumber"
              value={formData.listingContractNumber}
              onChange={(e) => {
                const value = e.target.value.slice(0, 40);
                handleChange({
                  target: {
                    name: "listingContractNumber",
                    value,
                  },
                });
              }}
              className="!w-[220px] border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-1 focus:ring-0 focus:border-black"
            />
          </div>

          <span className="block mt-1 text-xs text-right text-gray-400">
            {formData.listingContractNumber?.length || 0}/40
          </span>
        </div>

        {/* SELLER */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            THE SELLER
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Seller 1 First Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                First Name - Seller 1
              </label>
              <input
                name="sellerFirstName1"
                value={formData.sellerFirstName1}
                placeholder="First Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: {
                      name: "sellerFirstName1",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerFirstName1?.length || 0}/60
              </span>
            </div>
            {/* Seller 1 Last Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Last Name - Seller 1
              </label>
              <input
                name="sellerLastName1"
                value={formData.sellerLastName1}
                placeholder="Last Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: {
                      name: "sellerLastName1",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerLastName1?.length || 0}/60
              </span>
            </div>

            {/* Seller 2 First Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                First Name - Seller 2
              </label>
              <input
                name="sellerFirstName2"
                value={formData.sellerFirstName2}
                placeholder="First Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: {
                      name: "sellerFirstName2",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerFirstName2?.length || 0}/60
              </span>
            </div>

            {/* Seller 2 Last Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Last Name - Seller 2
              </label>
              <input
                name="sellerLastName2"
                value={formData.sellerLastName2}
                placeholder="Last Name"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: {
                      name: "sellerLastName2",
                      value,
                    },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.sellerLastName2?.length || 0}/60
              </span>
            </div>
          </div>
        </div>

        {/* BROKERAGE */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            BROKERAGE
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Brokerage Name */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Brokerage Name
              </label>
              <input
                name="brokerageName"
                value={formData.brokerageName}
                placeholder="Brokerage Name"
                className="input w-full"
                readOnly
              />
            </div>

            {/* Brokerage Representative */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                {/* Brokerage Representative Name */}
                Broker, Associate Broker or Agent Authorized to Represent the Brokerage
              </label>
              <input
                name="brokerageRepName"
                value={formData.brokerageRepName}
                placeholder="Broker / Agent Name"
                className="input w-full"
                readOnly
              />
            </div>
          </div>
        </div>

        {/* PROPERTY */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            Property
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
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
                Street Name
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
                name="zipCode"
                value={formData.zipCode}
                placeholder="Postal Code"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 10);
                  handleChange({
                    target: { name: "zipCode", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.zipCode?.length || 0}/10
              </span>
            </div>
          </div>

          {/* Plan / Block / Lot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {/* Plan */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Plan
              </label>
              <input
                name="plan"
                value={formData.plan}
                placeholder="Plan"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 60);
                  handleChange({
                    target: { name: "plan", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.plan?.length || 0}/60
              </span>
            </div>

            {/* Block */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Block
              </label>
              <input
                name="block"
                value={formData.block}
                placeholder="Block"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "block", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.block?.length || 0}/40
              </span>
            </div>

            {/* Lot / Unit */}
            <div className="flex flex-col w-full">
              <label className="mb-1 text-sm font-medium">
                Lot / Unit
              </label>
              <input
                name="lotUnit"
                value={formData.lotUnit}
                placeholder="Lot / Unit"
                onChange={(e) => {
                  const value = e.target.value.slice(0, 40);
                  handleChange({
                    target: { name: "lotUnit", value },
                  });
                }}
                className="input w-full"
              />
              <span className="mt-1 text-xs text-right text-gray-400">
                {formData.lotUnit?.length || 0}/40
              </span>
            </div>

          </div>
        </div>

        {/* DECLARATION */}
        <div className="text-sm text-gray-700">
          In addition to any other warranty or representation implied or expressed in the above referenced Real Estate Listing Contract, I/we hereby express, to the best of my/our knowledge and belief, the premises or property have not been used for the manufacture of illegal drugs or used as a marijuana grow operation.
        </div>

        {/* SELLER SIGNATURE */}
        <div>
          <h3 className="text-lg font-semibold border-b pb-2">
            Seller Signatures
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Seller 1 */}
            <div className="space-y-4">
              {/* Seller Signature */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Signature of Seller 1
                </label>

                <input
                  className="input bg-gray-100 w-full"
                  placeholder="Signature od Seller 1"
                  disabled
                />
              </div>

              {/* Seller Print Name */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Seller 1
                </label>

                <input
                  name="sellerPrint1"
                  value={formData.sellerPrint1}
                  placeholder="Print Name of Seller 1"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "sellerPrint1",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-xs text-right text-gray-400">
                  {formData.sellerPrint1?.length || 0}/80
                </span>
              </div>

              {/* Seller Email */}
              {formData.sellerPrint1?.trim() && (
                <div className="flex flex-col w-full">
                  <label className="mb-1 text-sm font-medium">
                    Email of Seller 1
                  </label>

                  <input
                    type="email"
                    name="sellerSignatureEmail1"
                    value={formData.sellerSignatureEmail1}
                    placeholder="Email of Seller 1"
                    onChange={handleChange}
                    className="input w-full"
                  />
                </div>
              )}

              {/* Witness Signature */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Signature of Witness 1
                </label>

                <input
                  className="input bg-gray-100 w-full"
                  placeholder="Signature of Witness 1"
                  disabled
                />
              </div>

              {/* Witness Name */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Witness 1
                </label>

                <input
                  name="witness1"
                  value={formData.witness1}
                  placeholder="Print Name of Witness 1"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "witness1",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-xs text-right text-gray-400">
                  {formData.witness1?.length || 0}/80
                </span>
              </div>

              {/* Witness Email */}
              {formData.witness1?.trim() && (
                <div className="flex flex-col w-full">
                  <label className="mb-1 text-sm font-medium">
                    Email of Witness 1
                  </label>

                  <input
                    type="email"
                    name="witnessEmail1"
                    value={formData.witnessEmail1}
                    placeholder="Email of Witness 1"
                    onChange={handleChange}
                    className="input w-full"
                  />
                </div>
              )}
            </div>

            {/* Seller 2 */}
            <div className="space-y-4">
              {/* Seller Signature */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Signature of Seller 2
                </label>

                <input
                  className="input bg-gray-100 w-full"
                  placeholder="Signature of Seller 2"
                  disabled
                />
              </div>

              {/* Seller Print Name */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Seller 2
                </label>

                <input
                  name="sellerPrint2"
                  value={formData.sellerPrint2}
                  placeholder="Print Name of Seller 2"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "sellerPrint2",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-xs text-right text-gray-400">
                  {formData.sellerPrint2?.length || 0}/80
                </span>
              </div>

              {/* Seller Email */}
              {formData.sellerPrint2?.trim() && (
                <div className="flex flex-col w-full">
                  <label className="mb-1 text-sm font-medium">
                    Email of Seller 2
                  </label>

                  <input
                    type="email"
                    name="sellerSignatureEmail2"
                    value={formData.sellerSignatureEmail2}
                    placeholder="Email of Seller 2"
                    onChange={handleChange}
                    className="input w-full"
                  />
                </div>
              )}

              {/* Witness Signature */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Signature of Witness 2
                </label>

                <input
                  className="input bg-gray-100 w-full"
                  placeholder="Signature of Witness 2"
                  disabled
                />
              </div>

              {/* Witness Name */}
              <div className="flex flex-col w-full">
                <label className="mb-1 text-sm font-medium">
                  Print Name of Witness 2
                </label>

                <input
                  name="witness2"
                  value={formData.witness2}
                  placeholder="Print Name of Witness 2"
                  onChange={(e) => {
                    const value = e.target.value.slice(0, 80);
                    handleChange({
                      target: {
                        name: "witness2",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-xs text-right text-gray-400">
                  {formData.witness2?.length || 0}/80
                </span>
              </div>

              {/* Witness Email */}
              {formData.witness2?.trim() && (
                <div className="flex flex-col w-full">
                  <label className="mb-1 text-sm font-medium">
                    Email of Witness 2
                  </label>

                  <input
                    type="email"
                    name="witnessEmail2"
                    value={formData.witnessEmail2}
                    placeholder="Email of Witness 2"
                    onChange={handleChange}
                    className="input w-full"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BROKERAGE SIGNATURE */}
        <div>
          <h3 className="font-semibold">Brokerage Representative</h3>
          <input className="input bg-gray-100 mt-2" placeholder="Signature of Brokerage Representative" disabled />
          <input
            name="repPrintName"
            value={formData.repPrintName}
            placeholder="Broker Name"
            className="input mt-2"
          />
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

//     <div className="max-w-4xl mx-auto space-y-8">

//       {isAdmin && (
//         <p className="text-sm text-blue-600 font-medium mb-2">
//           Admin Mode – You can edit but not change workflow
//         </p>
//       )}

//       <h2 className="text-xl font-semibold">
//         Illegal Drug Manufacture / Marijuana Grow Operation Addendum
//       </h2>

//       <form onSubmit={handleSubmit} className="space-y-6">

//         {/* AGREEMENT */}
//         <div>
//           <label className="text-sm">Agreement Number</label>
//           <input
//             name="agreementNumber"
//             value={formData.agreementNumber}
//             onChange={handleChange}
//             className="input w-full"

//           />
//         </div>

//         {/* CONTRACT */}
//         <div className="flex flex-col w-full">
//           <label className="text-sm">
//             Real Estate Listing Contract #
//           </label>

//           <input
//             name="listingContractNumber"
//             value={formData.listingContractNumber}
//             onChange={(e) => {
//               const value = e.target.value.slice(0, 40);
//               handleChange({
//                 target: { name: "listingContractNumber", value },
//               });
//             }}
//             className="input w-full"

//           />

//           <span className="text-xs text-gray-400 mt-1 text-right">
//             {formData.listingContractNumber?.length || 0}/40
//           </span>
//         </div>

//         {/* SELLER */}


//         <div>
//           <h3 className="font-semibold">THE SELLER</h3>

//           <div className="grid grid-cols-2 gap-4">

//             {/* First Name 1 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Seler First Name</label>
//               <input
//                 name="sellerFirstName1"
//                 value={formData.sellerFirstName1}
//                 placeholder="First Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "sellerFirstName1", value },
//                   });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerFirstName1?.length || 0}/60
//               </span>
//             </div>

//             {/* Last Name 1 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Seler Last Name</label>
//               <input
//                 name="sellerLastName1"
//                 value={formData.sellerLastName1}
//                 placeholder="Last Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "sellerLastName1", value },
//                   });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerLastName1?.length || 0}/60
//               </span>
//             </div>

//             {/* First Name 2 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Seler First Name</label>
//               <input
//                 name="sellerFirstName2"
//                 value={formData.sellerFirstName2}
//                 placeholder="First Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "sellerFirstName2", value },
//                   });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerFirstName2?.length || 0}/60
//               </span>
//             </div>

//             {/* Last Name 2 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Seler Last Name</label>
//               <input
//                 name="sellerLastName2"
//                 value={formData.sellerLastName2}
//                 placeholder="Last Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "sellerLastName2", value },
//                   });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.sellerLastName2?.length || 0}/60
//               </span>
//             </div>

//           </div>
//         </div>

//         {/* BROKERAGE */}
//         <div>
//           <h3 className="font-semibold">BROKERAGE</h3>
//           <div className="flex gap-4">
//             <div>
//               <span>Borkerage Name</span>
//               <input
//                 name="brokerageName"
//                 value={formData.brokerageName}
//                 placeholder="Brokerage Name"
//                 className="input w-full mt-2"

//               />
//             </div>
//             <div>
//               <span>Brokerage Representative Name</span>
//               <input
//                 name="brokerageRepName"
//                 value={formData.brokerageRepName}
//                 placeholder="Broker / Agent Name"
//                 className="input w-full mt-2"

//               />
//             </div>
//           </div>
//         </div>

//         {/* PROPERTY */}
//         <div>
//           <h3 className="font-semibold">Property</h3>

//           {/* Street Number - 10 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">Street Number</label>
//             <input
//               name="streetNum"
//               value={formData.streetNum}
//               placeholder="Street Number"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({ target: { name: "streetNum", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.streetNum?.length || 0}/10</span>
//           </div>

//           {/* Street - 60 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">Street</label>
//             <input
//               name="street"
//               value={formData.street}
//               placeholder="Street"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 60);
//                 handleChange({ target: { name: "street", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.street?.length || 0}/60</span>
//           </div>

//           {/* Unit Number - 10 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">Unit Number</label>
//             <input
//               name="unitNum"
//               value={formData.unitNum}
//               placeholder="Unit Number"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({ target: { name: "unitNum", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.unitNum?.length || 0}/10</span>
//           </div>

//           {/* City - 40 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">City</label>
//             <input
//               name="city"
//               value={formData.city}
//               placeholder="City"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 40);
//                 handleChange({ target: { name: "city", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.city?.length || 0}/40</span>
//           </div>

//           {/* State - 2 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">State</label>
//             <input
//               name="state"
//               value={formData.state}
//               placeholder="State"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 2);
//                 handleChange({ target: { name: "state", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.state?.length || 0}/2</span>
//           </div>

//           {/* Zip Code - 10 */}
//           <div className="flex flex-col mt-2">
//             <label htmlFor="">Zip Code</label>
//             <input
//               name="zipCode"
//               value={formData.zipCode}
//               placeholder="Zip Code"
//               onChange={(e) => {
//                 const value = e.target.value.slice(0, 10);
//                 handleChange({ target: { name: "zipCode", value } });
//               }}
//               className="input w-full"
//             />
//             <span className="text-xs text-right">{formData.zipCode?.length || 0}/10</span>
//           </div>

//           {/* Plan / Block / Lot */}
//           <div className="grid grid-cols-3 gap-2 mt-2">

//             {/* Plan - 60 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Plan</label>
//               <input
//                 name="plan"
//                 value={formData.plan}
//                 placeholder="Plan"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({ target: { name: "plan", value } });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-right">{formData.plan?.length || 0}/60</span>
//             </div>

//             {/* Block - 40 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Block</label>
//               <input
//                 name="block"
//                 value={formData.block}
//                 placeholder="Block"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 40);
//                   handleChange({ target: { name: "block", value } });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-right">{formData.block?.length || 0}/40</span>
//             </div>

//             {/* Lot / Unit - 40 */}
//             <div className="flex flex-col">
//               <label htmlFor="">Lot / Unit</label>
//               <input
//                 name="lotUnit"
//                 value={formData.lotUnit}
//                 placeholder="Lot / Unit"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 40);
//                   handleChange({ target: { name: "lotUnit", value } });
//                 }}
//                 className="input"
//               />
//               <span className="text-xs text-right">{formData.lotUnit?.length || 0}/40</span>
//             </div>

//           </div>
//         </div>

//         {/* DECLARATION */}
//         <div className="text-sm text-gray-700">
//           I/We hereby declare that, to the best of my/our knowledge and belief,
//           the property has not been used for the manufacture of illegal drugs
//           or as a marijuana grow operation.
//         </div>

//         {/* SELLER SIGNATURE */}
//         <div>
//           <h3 className="font-semibold">Seller Signatures</h3>

//           {/* <input
//             type="date"
//             name="sellerSignDate"
//             value={formData.sellerSignDate}
//             className="input"
//             onChange={handleChange}
//           /> */}

//           <div className="grid grid-cols-2 gap-4 mt-4">

//             <div>
//               <input className="input bg-gray-100" placeholder="Seller Signature" disabled />

//               <div className="flex flex-col w-full mt-2">
//                 <input
//                   name="sellerPrint1"
//                   value={formData.sellerPrint1}
//                   placeholder="Print Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);
//                     handleChange({
//                       target: { name: "sellerPrint1", value },
//                     });
//                   }}
//                   className="input"
//                 />

//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.sellerPrint1?.length || 0}/80
//                 </span>
//               </div>

//               <input className="input bg-gray-100 mt-4" placeholder="Witness Signature" disabled />

//               <div className="flex flex-col w-full mt-2">
//                 <input
//                   name="witness1"
//                   value={formData.witness1}
//                   placeholder="Witness Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);
//                     handleChange({
//                       target: { name: "witness1", value },
//                     });
//                   }}
//                   className="input"
//                 />

//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.witness1?.length || 0}/80
//                 </span>
//               </div>

//             </div>

//             <div>
//               <input className="input bg-gray-100" placeholder="Seller Signature" disabled />

//               <div className="flex flex-col w-full mt-2">
//                 <input
//                   name="sellerPrint2"
//                   value={formData.sellerPrint2}
//                   placeholder="Print Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);
//                     handleChange({
//                       target: { name: "sellerPrint2", value },
//                     });
//                   }}
//                   className="input"
//                 />

//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.sellerPrint2?.length || 0}/80
//                 </span>
//               </div>


//               <input className="input bg-gray-100 mt-4" placeholder="Witness Signature" disabled />

//               <div className="flex flex-col w-full mt-2">
//                 <input
//                   name="witness2"
//                   value={formData.witness2}
//                   placeholder="Witness Name"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 80);
//                     handleChange({
//                       target: { name: "witness2", value },
//                     });
//                   }}
//                   className="input"
//                 />

//                 <span className="text-xs text-gray-400 mt-1 text-right">
//                   {formData.witness2?.length || 0}/80
//                 </span>
//               </div>
//             </div>

//           </div>
//         </div>

//         {/* BROKERAGE SIGNATURE */}
//         <div>
//           <h3 className="font-semibold">Brokerage Representative</h3>

//           {/* <input
//             type="date"
//             name="brokerageSignDate"
//             value={formData.brokerageSignDate}
//             className="input"
//             onChange={handleChange}
//           /> */}

//           <input className="input bg-gray-100 mt-2" placeholder="Signature" disabled />

//           <input
//             name="repPrintName"
//             value={formData.repPrintName}
//             placeholder="Broker Name"
//             className="input mt-2"

//           />
//         </div>

//         {/* BUTTONS */}

//         {isAdmin && (
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-6 border-t">
//             {/* Party Docs List */}
//             <button
//               type="button"
//               onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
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