import { useSearchParams } from "react-router-dom";

import AdminFintracForm from "./AdminFintracForm";
import ClientFintracForm from "./ClientFintracForm";

export default function FintracForm() {
  const [searchParams] = useSearchParams();

  const isAdmin = searchParams.get("mode") === "admin";

  return isAdmin ? (
    <AdminFintracForm />
  ) : (
    <ClientFintracForm />
  );
}





















// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function FintracForm() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // 🔥 this is partyId
//   const [searchParams] = useSearchParams();
//   const mode = searchParams.get("mode"); // "admin" or null
//   const isAdmin = mode === "admin";
//   // const [step, setStep] = useState(1);
//   const [step, setStep] = useState(isAdmin ? 1 : 2);
//   const [isSaved, setIsSaved] = useState(false);
//   const [formData, setFormData] = useState<any>({
//     propertyStreetNum: "",
//     propertyStreet: "",
//     propertyCity: "",
//     propertyPostalCode: "",
//     representativeName: "",
//     brokerName: "",
//     dateVerified: "",
//     fullName: "",
//     address: "",
//     dob: "",
//     occupation: "",
//     idTypeDriver: false,
//     idTypePassport: false,
//     idTypeOther: false,
//     idOtherExplain: "",
//     confrm_invdul_nm_bdt: false,
//     confrm_invdul_nm_addr: false,
//     confrm_invdul_nm_financial: false,
//     documentNumber: "",
//     issuingJurisdiction: "",
//     country: "",
//     expiryDate: "",
//     creditBureauName: "",
//     creditFileReferenceNumber: "",
//     dobSourceName: "",
//     dobAccountNumber: "",
//     addressSourceName: "",
//     addressAccountNumber: "",
//     financialSourceName: "",
//     financialAccountType: "",
//     financialAccountNumber: "",
//     thirdPartyConducted: "",
//     thirdPartyReason: "",
//     thirdPartyName: "",
//     thirdPartyAddress: "",
//     thirdPartyPhone: "",
//     thirdPartyDOB: "",
//     thirdPartyOccupation: "",
//     thirdPartyRegistration: "",
//     thirdPartyRelationship: "",
//     propertyTypeResidential: false,
//     propertyTypeIncome: false,
//     propertyTypeCommercial: false,
//     propertyTypeLand: false,
//     otherPropertyType: "",
//     businessDescription: "",
//     monitoringMeasures: "",
//     enhancedMeasures: ""
//   });
//   const [, setLoading] = useState(true);

//   /* ================= LOAD SETTINGS ================= */
//   useEffect(() => {
//     if (!id) {
//       setLoading(false);
//       return;
//     }

//     const loadData = async () => {
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 15000);
//         const [partyRes, settingsRes, fintracRes] = await Promise.all([
//           fetch(`https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`, { signal: controller.signal }),
//           fetch(`https://realtorparth.ca/api/admin/settings/by-party/${id}`, { signal: controller.signal }),
//           fetch(`https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`, { signal: controller.signal })
//         ]);
//         clearTimeout(timeout);
//         const parseJSON = async (res: Response) => {
//           try {
//             return await res.json();
//           } catch {
//             throw new Error("Invalid server response");
//           }
//         };
//         const [partysettingsJson, settingsJson, fintracJson] = await Promise.all([
//           parseJSON(partyRes),
//           parseJSON(settingsRes),
//           parseJSON(fintracRes)
//         ]);

//         if (!partyRes.ok || !settingsRes.ok || !fintracRes.ok) {
//           throw new Error("Failed to load data");
//         }

//         const partysettings = partysettingsJson?.data || {};
//         const settings = settingsJson?.data || {};
//         const cleanData = fintracJson?.data || {};
//         setFormData((prev: any) => ({
//           ...prev,

//           // ADMIN SETTINGS
//           fullName: prev.fullName || partysettings?.name || "",
//           propertyStreetNum: prev.propertyStreetNum || settings?.brokerageStreetNum || "",
//           propertyStreet: prev.propertyStreet || settings?.brokerageStreet || "",
//           propertyCity: prev.propertyCity || settings?.brokerageCity || "",
//           propertyPostalCode: prev.propertyPostalCode || settings?.brokeragePostalCode || "",
//           brokerName: prev.brokerName || settings?.brokerageName || "",
//           representativeName: prev.representativeName || settings?.repName || "",

//           // FINTRAC DATA
//           ...cleanData,

//           // BOOLEAN SAFETY
//           idTypeDriver: cleanData?.idTypeDriver ?? false,
//           idTypePassport: cleanData?.idTypePassport ?? false,
//           idTypeOther: cleanData?.idTypeOther ?? false,
//           confrm_invdul_nm_bdt: cleanData?.confrm_invdul_nm_bdt ?? false,
//           confrm_invdul_nm_addr: cleanData?.confrm_invdul_nm_addr ?? false,
//           confrm_invdul_nm_financial: cleanData?.confrm_invdul_nm_financial ?? false,
//           propertyTypeResidential: cleanData?.propertyTypeResidential ?? false,
//           propertyTypeIncome: cleanData?.propertyTypeIncome ?? false,
//           propertyTypeCommercial: cleanData?.propertyTypeCommercial ?? false,
//           propertyTypeLand: cleanData?.propertyTypeLand ?? false
//         }));
//         if (fintracJson?.data) {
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
//       } finally {
//         setLoading(false);
//       }
//     };
//     loadData();
//   }, [id]);


//   const handleChange = (e: any) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev: any) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value
//     }));
//   };

//   const nextStep = () => setStep((s) => s + 1);
//   const prevStep = () => setStep((s) => s - 1);
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!id) {
//       toast.error("Party not found");
//       return;
//     }
//     try {
//       const payload = {
//         ...formData,
//         partyId: id
//       };
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 20000);
//       const res = await fetch(
//         "https://realtorparth.ca/api/fintracpdf/generate-pdf",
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
//         throw new Error("Failed to generate PDF");
//       }

//       const blob = await res.blob();

//       if (!blob) {
//         throw new Error("Invalid PDF response");
//       }

//       if (isAdmin) {
//         const url = window.URL.createObjectURL(blob);

//         const link = document.createElement("a");
//         link.href = url;
//         link.download = "FINTRAC_Filled.pdf";
//         document.body.appendChild(link);
//         link.click();
//         link.remove();

//         toast.success("Updated successfully ✅");
//       } else {
//         toast.success("FINTRAC form saved ✅");
//         navigate(`/party/politically-exposed/${id}`);
//       }

//     } catch (err: any) {
//       console.error(err);
//       if (err.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (err.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(err.message || "Error generating FINTRAC PDF");
//       }
//     }
//   };

//   const questions = [
//     "Previously worked with client or personal relationship?",
//     "Client has criminal history?",
//     "Concern about money laundering location?",
//     "Within 10 km of international border/airport?",
//     "Is Canadian citizen or permanent resident?",
//     "Domestic PEP?",
//     "Foreign PEP or HIO?",
//     "Subject to Ministerial Directive?",
//     "Any other high-risk country connections?",
//     "Attempted to conceal identity?",
//     "Brokerage filed suspicious report before?",
//     "Transaction unusual for occupation?",
//     "Transaction involves third party?",
//     "Non face-to-face identification?",
//     "Deposit in cash?",
//     "Unusual transaction history?",
//     "Anything unusual about client?"
//   ];

//   const scoring: any = {
//     1: { yes: 0, no: 2, possibly: 0 },
//     2: { yes: 10, no: 0, possibly: 1 },
//     3: { yes: 2, no: 0, possibly: 1 },
//     4: { yes: 2, no: 0, possibly: 0 },
//     5: { yes: 0, no: 2, possibly: 1 },
//     6: { yes: 6, no: 0, possibly: 0 },
//     7: { yes: 10, no: 0, possibly: 0 },
//     8: { yes: 10, no: 0, possibly: 0 },
//     9: { yes: 5, no: 0, possibly: 1 },
//     10: { yes: 6, no: 0, possibly: 0 },
//     11: { yes: 10, no: 0, possibly: 0 },
//     12: { yes: 5, no: 0, possibly: 0 },
//     13: { yes: 2, no: 0, possibly: 1 },
//     14: { yes: 2, no: 0, possibly: 0 },
//     15: { yes: 3, no: 0, possibly: 0 },
//     16: { yes: 4, no: 0, possibly: 0 },
//     17: { yes: 4, no: 0, possibly: 0 }
//   };

//   const handleRiskChange = (q: number, value: string) => {
//     const updated = { ...formData, [`q${q}`]: value };
//     let total = 0;
//     for (let i = 1; i <= questions.length; i++) {
//       const ans = updated[`q${i}`];
//       if (ans) {
//         total += scoring[i][ans] || 0;
//       }
//     }
//     updated.totalRiskScore = total;
//     updated.riskLevel = total >= 10 ? "High Risk" : "Low Risk";
//     setFormData(updated);
//   };


//   return (
//     <div className="max-w-5xl mx-auto space-y-8">
//       {isAdmin && (
//         <p className="text-sm text-blue-600 font-medium mb-2">
//           Admin Mode – You can edit but not change workflow
//         </p>
//       )}
//       <h2 className="text-xl font-semibold">
//         FINTRAC - Individual Identification Information Record
//       </h2>

//       <div className="flex gap-3">
//         {(isAdmin ? ["A", "B", "C", "D"] : ["B", "C", "D"]).map((s, i) => (
//           <div
//             key={i}
//             className={`w-8 h-8 flex items-center justify-center rounded-full text-white
//       ${step === i + 1 ? "bg-bronze" : "bg-gray-400"}`}
//           >
//             {s}
//           </div>
//         ))}
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* STEP 1 */}
//         {/* {step === 1 && ( */}
//         {isAdmin && step === 1 && (
//           <>
//             <h3 className="font-semibold">Transaction Property Address</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <div className="flex flex-col">
//                 <input
//                   name="propertyStreetNum"
//                   value={formData.propertyStreetNum}
//                   placeholder="Street Number"
//                   disabled
//                   onChange={(e) => {
//                     let value = e.target.value.replace(/\D/g, ""); // only digits
//                     value = value.slice(0, 10); // max 10 digits
//                     handleChange({
//                       target: { name: "propertyStreetNum", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-between mt-1">
//                   <span className="text-xs text-gray-500">
//                     Max 10 digits (numbers only)
//                   </span>
//                   <span className="text-xs text-gray-400">
//                     {formData.propertyStreetNum.length}/10
//                   </span>
//                 </div>
//               </div>
//               <input
//                 name="propertyStreet"
//                 value={formData.propertyStreet}
//                 placeholder="Street"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//               <input
//                 name="propertyCity"
//                 value={formData.propertyCity}
//                 placeholder="City"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />

//               <div className="flex flex-col">
//                 <input
//                   name="propertyPostalCode"
//                   value={formData.propertyPostalCode}
//                   placeholder="Postal Code (e.g. A1A 1A1)"
//                   onChange={(e) => {
//                     let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
//                     // format as A1A 1A1
//                     if (value.length > 3) {
//                       value = value.slice(0, 3) + " " + value.slice(3, 6);
//                     }
//                     value = value.slice(0, 7); // max length
//                     handleChange({
//                       target: { name: "propertyPostalCode", value },
//                     });
//                   }}
//                   disabled
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />

//                 <div className="flex justify-between mt-1">
//                   <span className="text-xs text-gray-500">
//                     Format: A1A 1A1
//                   </span>
//                   <span className="text-xs text-gray-400">
//                     {formData.propertyPostalCode.length}/7
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <h3 className="font-semibold mt-4">Representative</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <input
//                 name="representativeName"
//                 value={formData.representativeName}
//                 placeholder="Representative Name"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//               <input
//                 name="brokerName"
//                 value={formData.brokerName}
//                 placeholder="Broker Name"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Date Verified</label>
//               <input
//                 type="date"
//                 name="dateVerified"
//                 value={formData.dateVerified}
//                 onChange={handleChange}
//                 className="input w-full"
//               />
//             </div>

//             <h3 className="font-semibold mt-6">Verification of Individual</h3>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Full Name</label>
//               <input
//                 name="fullName"
//                 value={formData.fullName}
//                 placeholder="Full Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "fullName", value },
//                   });
//                 }}
//                 className="input w-full"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.fullName?.length || 0}/60
//               </span>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address</label>
//               <input
//                 name="address"
//                 value={formData.address}
//                 placeholder="Address"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "address", value },
//                   });
//                 }}
//                 className="input w-full"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.address?.length || 0}/80
//               </span>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">D.O.B.</label>
//               <input
//                 type="date"
//                 name="dob"
//                 value={formData.dob}
//                 onChange={handleChange}
//                 className="input w-full"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label htmlFor="">Occupation</label>
//               <input
//                 name="occupation"
//                 value={formData.occupation}
//                 placeholder="Occupation"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120);

//                   handleChange({
//                     target: { name: "occupation", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <span className="text-xs text-gray-500 mt-1">
//                 {formData.occupation.length}/120 characters
//               </span>
//             </div>

//             <h3 className="font-semibold mt-6">Photo Identification</h3>
//             <div className="space-y-3">
//               <div className="flex gap-6">
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypeDriver"
//                     checked={formData.idTypeDriver}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Driver License
//                 </label>
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypePassport"
//                     checked={formData.idTypePassport}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Passport
//                 </label>
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypeOther"
//                     checked={formData.idTypeOther}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Other
//                 </label>
//               </div>

//               {/* 🔥 CONDITIONAL EXPLAIN FIELD */}
//               {formData.idTypeOther && (
//                 <div className="mt-2">
//                   <label htmlFor="">Explain</label>
//                   <input
//                     name="idOtherExplain"
//                     value={formData.idOtherExplain || ""}
//                     onChange={handleChange}
//                     placeholder="Please specify other ID type"
//                     className="input w-full"
//                   />
//                 </div>
//               )}
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Document Number</label>
//               <input
//                 name="documentNumber"
//                 value={formData.documentNumber}
//                 placeholder="Document Number"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "documentNumber", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.documentNumber.length}/120
//                 </span>
//               </div>
//             </div>

//             <div className="grid md:grid-cols-2 gap-4">
//               <div className="flex flex-col">
//                 <label htmlFor="">Issuing Jurisdiction</label>
//                 <input
//                   name="issuingJurisdiction"
//                   value={formData.issuingJurisdiction}
//                   placeholder="Issuing Jurisdiction"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 120); // max 120 chars

//                     handleChange({
//                       target: { name: "issuingJurisdiction", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-end mt-1">
//                   <span className="text-xs text-gray-400">
//                     {formData.issuingJurisdiction.length}/120
//                   </span>
//                 </div>
//               </div>

//               <div className="flex flex-col">
//                 <label htmlFor="">Country</label>
//                 <input
//                   name="country"
//                   value={formData.country}
//                   placeholder="Issuing Jurisdiction"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 20); // max 120 chars

//                     handleChange({
//                       target: { name: "country", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-end mt-1">
//                   <span className="text-xs text-gray-400">
//                     {formData.country.length}/20
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-col">
//               <label htmlFor="">Expiry Date</label>
//               <input
//                 type="date"
//                 name="expiryDate"
//                 value={formData.expiryDate}
//                 placeholder="Issuing Jurisdiction"
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* ================= A.2 CREDIT FILE ================= */}
//             <h3 className="font-semibold mt-6">Credit File Method</h3>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Bureau Name</label>
//               <input
//                 name="creditBureauName"
//                 value={formData.creditBureauName}
//                 placeholder="Canadian Credit Bureau Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "creditBureauName", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.creditBureauName.length}/120
//                 </span>
//               </div>
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">File Reference Number</label>
//               <input
//                 name="creditFileReferenceNumber"
//                 value={formData.creditFileReferenceNumber}
//                 placeholder="Credit File Reference Number"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "creditFileReferenceNumber", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />

//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.creditFileReferenceNumber.length}/120
//                 </span>
//               </div>
//             </div>

//             {/* ================= A.3 DUAL ID ================= */}
//             <h3 className="font-semibold mt-6">Dual ID Process Method</h3>
//             <p className="text-sm text-gray-500">
//               Complete two of the following three options.
//             </p>
//             {/* OPTION 1 */}
//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_bdt"
//                 checked={formData.confrm_invdul_nm_bdt}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and date of birth
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">DOB Source Name</label>
//               <input
//                 name="dobSourceName"
//                 value={formData.dobSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">DOB Account Number</label>
//               <input
//                 name="dobAccountNumber"
//                 value={formData.dobAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             {/* OPTION 2 */}

//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_addr"
//                 checked={formData.confrm_invdul_nm_addr}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and address
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address Source Name</label>
//               <input
//                 name="addressSourceName"
//                 value={formData.addressSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address Account Number</label>
//               <input
//                 name="addressAccountNumber"
//                 value={formData.addressAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* OPTION 3 */}
//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_financial"
//                 checked={formData.confrm_invdul_nm_financial}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and financial account
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Source Name</label>
//               <input
//                 name="financialSourceName"
//                 value={formData.financialSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Account Type</label>
//               <input
//                 name="financialAccountType"
//                 value={formData.financialAccountType}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Account Number</label>
//               <input
//                 name="financialAccountNumber"
//                 value={formData.financialAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//           </>
//         )}

//         {/* STEP 2 */}
//         {step === 2 && (
//           <>
//             {/* <h3 className="font-semibold">Third Party Verification</h3> */}
//             <h3 className="font-semibold">Are you dealing for third party?</h3>
//             <div className="flex gap-6">
//               <label>
//                 <input
//                   type="radio"
//                   name="thirdPartyConducted"
//                   value="yes"
//                   checked={formData.thirdPartyConducted === "yes"}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Yes
//               </label>

//               <label>
//                 <input
//                   type="radio"
//                   name="thirdPartyConducted"
//                   value="no"
//                   checked={formData.thirdPartyConducted === "no"}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 No
//               </label>
//             </div>

//             {formData.thirdPartyConducted === "yes" && (
//               <>
//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Reason</label>
//                   <textarea
//                     name="thirdPartyReason"
//                     value={formData.thirdPartyReason}
//                     placeholder="Explain reason"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 250); // max 250 chars

//                       handleChange({
//                         target: { name: "thirdPartyReason", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyReason.length}/250
//                     </span>
//                   </div>
//                 </div>


//                 <h4 className="font-semibold mt-4">Third Party Record</h4>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Name</label>
//                   <input
//                     name="thirdPartyName"
//                     value={formData.thirdPartyName}
//                     placeholder="Third Party Name"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyName", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyName.length}/120
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Address</label>
//                   <input
//                     name="thirdPartyAddress"
//                     value={formData.thirdPartyAddress}
//                     placeholder="Address"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyAddress", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyAddress.length}/120
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Phone</label>
//                   <input
//                     name="thirdPartyPhone"
//                     value={formData.thirdPartyPhone}
//                     placeholder="Third Party Phone"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 20); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyPhone", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyPhone.length}/20
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party DOB</label>
//                   <input
//                     type="date"
//                     name="thirdPartyDOB"
//                     value={formData.thirdPartyDOB}
//                     placeholder="Third Party DOB"
//                     onChange={handleChange}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                 </div>

//                 <div className="flex flex-col">
//                   <label htmlFor="">Third Party Occupation</label>
//                   <input
//                     name="thirdPartyOccupation"
//                     value={formData.thirdPartyOccupation}
//                     placeholder="Occupation"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyOccupation", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyOccupation.length}/120
//                     </span>
//                   </div>
//                 </div>


//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Registration</label>
//                   <input
//                     name="thirdPartyRegistration"
//                     value={formData.thirdPartyRegistration}
//                     placeholder="Registration or Incorporation Number"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyRegistration", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyRegistration.length}/120
//                     </span>
//                   </div>
//                 </div>


//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Relationship</label>
//                   <textarea
//                     name="thirdPartyRelationship"
//                     value={formData.thirdPartyRelationship}
//                     placeholder="Relationship"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 100); // max 100 chars

//                       handleChange({
//                         target: { name: "thirdPartyRelationship", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[80px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyRelationship.length}/100
//                     </span>
//                   </div>
//                 </div>
//               </>
//             )}
//           </>
//         )}

//         {/* STEP 3 */}
//         {step === 3 && (
//           <>
//             <h3 className="font-semibold">C. Client Risk</h3>
//             <p className="text-sm text-gray-500">
//               Part 1: Answer the following questions by selecting Yes, No, or Possibly.
//             </p>
//             <table className="risk-table">
//               <thead>
//                 <tr>
//                   <th style={{ width: "50px" }}>#</th>
//                   <th>Question</th>
//                   <th>Yes</th>
//                   <th>No</th>
//                   <th>Possibly</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {questions.map((question, index) => {
//                   const qNum = index + 1;
//                   const showPossibly = scoring[qNum].possibly > 0;
//                   const label = qNum === 5 ? "Unknown" : "Possibly";
//                   return (
//                     <tr key={qNum}>
//                       <td>{qNum}</td>
//                       <td>{question}</td>
//                       <td>
//                         <input
//                           type="radio"
//                           name={`q${qNum}`}
//                           checked={formData[`q${qNum}`] === "yes"}
//                           onChange={() => handleRiskChange(qNum, "yes")}
//                           className="accent-[#B8860B]"
//                         />
//                       </td>
//                       <td>
//                         <input
//                           type="radio"
//                           name={`q${qNum}`}
//                           checked={formData[`q${qNum}`] === "no"}
//                           onChange={() => handleRiskChange(qNum, "no")}
//                           className="accent-[#B8860B]"
//                         />
//                       </td>
//                       <td>
//                         {showPossibly && (
//                           <>
//                             <input
//                               type="radio"
//                               name={`q${qNum}`}
//                               checked={formData[`q${qNum}`] === "possibly"}
//                               onChange={() => handleRiskChange(qNum, "possibly")}
//                               className="accent-[#B8860B]"
//                             />

//                             <div style={{ fontSize: "12px" }}>
//                               {label}
//                             </div>
//                           </>
//                         )}
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//             <div className="risk-summary">
//               <strong>Total Risk Score:</strong> {formData.totalRiskScore || 0}
//             </div>

//             <div className="risk-result">
//               <strong>Risk Level:</strong> {formData.riskLevel || "Low Risk"}
//             </div>
//           </>
//         )}

//         {/* STEP 4 */}
//         {step === 4 && (
//           <>
//             <h3 className="font-semibold">Business Relationship</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeResidential"
//                   value="residential"
//                   checked={formData.propertyTypeResidential}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Residential Property
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeIncome"
//                   value="incomeResidential"
//                   checked={formData.propertyTypeIncome}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Residential Income
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeCommercial"
//                   value="commercial"
//                   checked={formData.propertyTypeCommercial}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Commercial
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeLand"
//                   value="landCommercial"
//                   checked={formData.propertyTypeLand}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Land for Commercial Use
//               </label>

//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Other Property Type</label>
//               <input
//                 name="otherPropertyType"
//                 value={formData.otherPropertyType}
//                 placeholder="Other property type"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "otherPropertyType", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />

//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.otherPropertyType.length}/120
//                 </span>
//               </div>
//             </div>


//             <div className="flex flex-col w-full">
//               <label htmlFor="">Business Description</label>
//               <textarea
//                 name="businessDescription"
//                 value={formData.businessDescription}
//                 placeholder="Describe your business dealings with the client"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 250); // max 250 chars

//                   handleChange({
//                     target: { name: "businessDescription", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.businessDescription.length}/250
//                 </span>
//               </div>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Monitoring Measures</label>
//               <textarea
//                 name="monitoringMeasures"
//                 value={formData.monitoringMeasures}
//                 placeholder="Monitoring measures"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 2000); // max 2000 chars
//                   handleChange({
//                     target: { name: "monitoringMeasures", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-between mt-1">
//                 <span className="text-xs text-gray-500">
//                   Max 2000 characters
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   {formData.monitoringMeasures.length}/2000
//                 </span>
//               </div>
//             </div>


//             <div className="flex flex-col w-full">
//               <label htmlFor="">Enhanced Measures</label>
//               <textarea
//                 name="enhancedMeasures"
//                 value={formData.enhancedMeasures}
//                 placeholder="Enhanced measures to monitor the brokerage's business relationship"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 2000); // max 2000 chars

//                   handleChange({
//                     target: { name: "enhancedMeasures", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[120px] max-h-[300px] overflow-y-auto resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-between mt-1">
//                 <span className="text-xs text-gray-500">
//                   Max 2000 characters
//                 </span>

//                 <span className="text-xs text-gray-400">
//                   {formData.enhancedMeasures.length}/2000
//                 </span>
//               </div>
//             </div>

//             <p className="text-sm text-gray-500">
//               If the client is high risk you must conduct enhanced monitoring measures.
//             </p>
//             <h3 className="font-semibold mt-6">Suspicious Transactions</h3>
//             <p className="text-sm text-gray-500">
//               Report suspicious activity to your Compliance Officer.
//             </p>
//             <h3 className="font-semibold mt-6">
//               Listed Person or Entity Property Reports
//             </h3>
//             <p className="text-sm text-gray-500">
//               Follow brokerage procedures for listed person or entity reports.
//             </p>
//           </>
//         )}

//         {/* NAVIGATION */}
//         <div className="flex justify-between pt-6 border-t">
//           {/* ================= LEFT SIDE ================= */}
//           <div className="flex gap-3">
//             {/* 🔙 BACK TO UPLOAD DOCS (ONLY PARTY) */}
//             {!isAdmin && (
//               <button
//                 type="button"
//                 onClick={() => navigate(`/party/onboarding/${id}`)} // 👈 change if your route differs
//                 className="btn-secondary"
//               >
//                 ← Upload Docs
//               </button>
//             )}

//             {/* PREVIOUS STEP */}
//             {/* {step > 1 && ( */}
//             {step > (isAdmin ? 1 : 2) && (
//               <button
//                 type="button"
//                 onClick={prevStep}
//                 className="btn-secondary"
//               >
//                 Previous
//               </button>
//             )}

//           </div>

//           {/* ================= RIGHT SIDE ================= */}
//           <div className="flex gap-3">
//             {/* STEP NAVIGATION */}
//             {step < 4 && (
//               <button
//                 type="button"
//                 onClick={nextStep}
//                 className="btn-primary"
//               >
//                 Next
//               </button>
//             )}

//             {/* FINAL STEP */}
//             {step === 4 && (
//               <>
//                 {/* BOTH */}
//                 {/* <button
//                   type="submit"
//                   className="btn-primary"
//                 >
//                   Generate PDF
//                 </button> */}
//                 {isAdmin ? (
//                   <button
//                     type="submit"
//                     className="btn-primary"
//                   >
//                     Generate PDF
//                   </button>
//                 ) : (
//                   <button
//                     type="submit"
//                     className="btn-primary"
//                   >
//                     Submit
//                   </button>
//                 )}

//                 {/* PARTY */}
//                 {!isAdmin && isSaved && (
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/party/politically-exposed/${id}`)}
//                     className="btn-secondary"
//                   >
//                     Next
//                   </button>
//                 )}

//                 {/* ADMIN */}
//                 {isAdmin && isSaved && (
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//                     className="btn-secondary"
//                   >
//                     Party Docs List
//                   </button>
//                 )}
//               </>
//             )}
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// }







































// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function FintracForm() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // 🔥 this is partyId
//   const [searchParams] = useSearchParams();
//   const mode = searchParams.get("mode"); // "admin" or null
//   const isAdmin = mode === "admin";
//   const [step, setStep] = useState(1);
//   const [isSaved, setIsSaved] = useState(false);
//   const [formData, setFormData] = useState<any>({
//     propertyStreetNum: "",
//     propertyStreet: "",
//     propertyCity: "",
//     propertyPostalCode: "",
//     representativeName: "",
//     brokerName: "",
//     dateVerified: "",
//     fullName: "",
//     address: "",
//     dob: "",
//     occupation: "",
//     idTypeDriver: false,
//     idTypePassport: false,
//     idTypeOther: false,
//     idOtherExplain: "",
//     confrm_invdul_nm_bdt: false,
//     confrm_invdul_nm_addr: false,
//     confrm_invdul_nm_financial: false,
//     documentNumber: "",
//     issuingJurisdiction: "",
//     country: "",
//     expiryDate: "",
//     creditBureauName: "",
//     creditFileReferenceNumber: "",
//     dobSourceName: "",
//     dobAccountNumber: "",
//     addressSourceName: "",
//     addressAccountNumber: "",
//     financialSourceName: "",
//     financialAccountType: "",
//     financialAccountNumber: "",
//     thirdPartyConducted: "",
//     thirdPartyReason: "",
//     thirdPartyName: "",
//     thirdPartyAddress: "",
//     thirdPartyPhone: "",
//     thirdPartyDOB: "",
//     thirdPartyOccupation: "",
//     thirdPartyRegistration: "",
//     thirdPartyRelationship: "",
//     propertyTypeResidential: false,
//     propertyTypeIncome: false,
//     propertyTypeCommercial: false,
//     propertyTypeLand: false,
//     otherPropertyType: "",
//     businessDescription: "",
//     monitoringMeasures: "",
//     enhancedMeasures: ""
//   });
//   const [, setLoading] = useState(true);

//   /* ================= LOAD SETTINGS ================= */
//   useEffect(() => {
//     if (!id) {
//       setLoading(false);
//       return;
//     }

//     const loadData = async () => {
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 15000);
//         const [partyRes, settingsRes, fintracRes] = await Promise.all([
//           fetch(`https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`, { signal: controller.signal }),
//           fetch(`https://realtorparth.ca/api/admin/settings/by-party/${id}`, { signal: controller.signal }),
//           fetch(`https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`, { signal: controller.signal })
//         ]);
//         clearTimeout(timeout);
//         const parseJSON = async (res: Response) => {
//           try {
//             return await res.json();
//           } catch {
//             throw new Error("Invalid server response");
//           }
//         };
//         const [partysettingsJson, settingsJson, fintracJson] = await Promise.all([
//           parseJSON(partyRes),
//           parseJSON(settingsRes),
//           parseJSON(fintracRes)
//         ]);

//         if (!partyRes.ok || !settingsRes.ok || !fintracRes.ok) {
//           throw new Error("Failed to load data");
//         }

//         const partysettings = partysettingsJson?.data || {};
//         const settings = settingsJson?.data || {};
//         const cleanData = fintracJson?.data || {};
//         setFormData((prev: any) => ({
//           ...prev,

//           // ADMIN SETTINGS
//           fullName: prev.fullName || partysettings?.name || "",
//           propertyStreetNum: prev.propertyStreetNum || settings?.brokerageStreetNum || "",
//           propertyStreet: prev.propertyStreet || settings?.brokerageStreet || "",
//           propertyCity: prev.propertyCity || settings?.brokerageCity || "",
//           propertyPostalCode: prev.propertyPostalCode || settings?.brokeragePostalCode || "",
//           brokerName: prev.brokerName || settings?.brokerageName || "",
//           representativeName: prev.representativeName || settings?.repName || "",

//           // FINTRAC DATA
//           ...cleanData,

//           // BOOLEAN SAFETY
//           idTypeDriver: cleanData?.idTypeDriver ?? false,
//           idTypePassport: cleanData?.idTypePassport ?? false,
//           idTypeOther: cleanData?.idTypeOther ?? false,
//           confrm_invdul_nm_bdt: cleanData?.confrm_invdul_nm_bdt ?? false,
//           confrm_invdul_nm_addr: cleanData?.confrm_invdul_nm_addr ?? false,
//           confrm_invdul_nm_financial: cleanData?.confrm_invdul_nm_financial ?? false,
//           propertyTypeResidential: cleanData?.propertyTypeResidential ?? false,
//           propertyTypeIncome: cleanData?.propertyTypeIncome ?? false,
//           propertyTypeCommercial: cleanData?.propertyTypeCommercial ?? false,
//           propertyTypeLand: cleanData?.propertyTypeLand ?? false
//         }));
//         if (fintracJson?.data) {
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
//       } finally {
//         setLoading(false);
//       }
//     };
//     loadData();
//   }, [id]);


//   const handleChange = (e: any) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev: any) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value
//     }));
//   };

//   const nextStep = () => setStep((s) => s + 1);
//   const prevStep = () => setStep((s) => s - 1);
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!id) {
//       toast.error("Party not found");
//       return;
//     }
//     try {
//       const payload = {
//         ...formData,
//         partyId: id
//       };
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 20000);
//       const res = await fetch(
//         "https://realtorparth.ca/api/fintracpdf/generate-pdf",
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
//         throw new Error("Failed to generate PDF");
//       }
//       const blob = await res.blob();
//       if (!blob) {
//         throw new Error("Invalid PDF response");
//       }
//       const url = window.URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = "FINTRAC_Filled.pdf";
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       if (mode === "admin") {
//         toast.success("Updated successfully ✅");
//       } else {
//         toast.success("FINTRAC form saved ✅");
//         navigate(`/party/politically-exposed/${id}`);
//       }
//     } catch (err: any) {
//       console.error(err);
//       if (err.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (err.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(err.message || "Error generating FINTRAC PDF");
//       }
//     }
//   };

//   const questions = [
//     "Previously worked with client or personal relationship?",
//     "Client has criminal history?",
//     "Concern about money laundering location?",
//     "Within 10 km of international border/airport?",
//     "Is Canadian citizen or permanent resident?",
//     "Domestic PEP?",
//     "Foreign PEP or HIO?",
//     "Subject to Ministerial Directive?",
//     "Any other high-risk country connections?",
//     "Attempted to conceal identity?",
//     "Brokerage filed suspicious report before?",
//     "Transaction unusual for occupation?",
//     "Transaction involves third party?",
//     "Non face-to-face identification?",
//     "Deposit in cash?",
//     "Unusual transaction history?",
//     "Anything unusual about client?"
//   ];

//   const scoring: any = {
//     1: { yes: 0, no: 2, possibly: 0 },
//     2: { yes: 10, no: 0, possibly: 1 },
//     3: { yes: 2, no: 0, possibly: 1 },
//     4: { yes: 2, no: 0, possibly: 0 },
//     5: { yes: 0, no: 2, possibly: 1 },
//     6: { yes: 6, no: 0, possibly: 0 },
//     7: { yes: 10, no: 0, possibly: 0 },
//     8: { yes: 10, no: 0, possibly: 0 },
//     9: { yes: 5, no: 0, possibly: 1 },
//     10: { yes: 6, no: 0, possibly: 0 },
//     11: { yes: 10, no: 0, possibly: 0 },
//     12: { yes: 5, no: 0, possibly: 0 },
//     13: { yes: 2, no: 0, possibly: 1 },
//     14: { yes: 2, no: 0, possibly: 0 },
//     15: { yes: 3, no: 0, possibly: 0 },
//     16: { yes: 4, no: 0, possibly: 0 },
//     17: { yes: 4, no: 0, possibly: 0 }
//   };

//   const handleRiskChange = (q: number, value: string) => {
//     const updated = { ...formData, [`q${q}`]: value };
//     let total = 0;
//     for (let i = 1; i <= questions.length; i++) {
//       const ans = updated[`q${i}`];
//       if (ans) {
//         total += scoring[i][ans] || 0;
//       }
//     }
//     updated.totalRiskScore = total;
//     updated.riskLevel = total >= 10 ? "High Risk" : "Low Risk";
//     setFormData(updated);
//   };


//   return (
//     <div className="max-w-5xl mx-auto space-y-8">
//       {isAdmin && (
//         <p className="text-sm text-blue-600 font-medium mb-2">
//           Admin Mode – You can edit but not change workflow
//         </p>
//       )}
//       <h2 className="text-xl font-semibold">
//         FINTRAC - Individual Identification Information Record
//       </h2>
//       {/* STEP INDICATOR */}

//       <div className="flex gap-3">
//         {["A", "B", "C", "D"].map((s, i) => (
//           <div
//             key={i}
//             className={`w-8 h-8 flex items-center justify-center rounded-full text-white
// ${step === i + 1 ? "bg-bronze" : "bg-gray-400"}`}
//           >
//             {s}
//           </div>
//         ))}
//       </div>
//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* STEP 1 */}
//         {step === 1 && (
//           <>
//             <h3 className="font-semibold">Transaction Property Address</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <div className="flex flex-col">
//                 <input
//                   name="propertyStreetNum"
//                   value={formData.propertyStreetNum}
//                   placeholder="Street Number"
//                   disabled
//                   onChange={(e) => {
//                     let value = e.target.value.replace(/\D/g, ""); // only digits
//                     value = value.slice(0, 10); // max 10 digits
//                     handleChange({
//                       target: { name: "propertyStreetNum", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-between mt-1">
//                   <span className="text-xs text-gray-500">
//                     Max 10 digits (numbers only)
//                   </span>
//                   <span className="text-xs text-gray-400">
//                     {formData.propertyStreetNum.length}/10
//                   </span>
//                 </div>
//               </div>
//               <input
//                 name="propertyStreet"
//                 value={formData.propertyStreet}
//                 placeholder="Street"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//               <input
//                 name="propertyCity"
//                 value={formData.propertyCity}
//                 placeholder="City"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />

//               <div className="flex flex-col">
//                 <input
//                   name="propertyPostalCode"
//                   value={formData.propertyPostalCode}
//                   placeholder="Postal Code (e.g. A1A 1A1)"
//                   onChange={(e) => {
//                     let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
//                     // format as A1A 1A1
//                     if (value.length > 3) {
//                       value = value.slice(0, 3) + " " + value.slice(3, 6);
//                     }
//                     value = value.slice(0, 7); // max length
//                     handleChange({
//                       target: { name: "propertyPostalCode", value },
//                     });
//                   }}
//                   disabled
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />

//                 <div className="flex justify-between mt-1">
//                   <span className="text-xs text-gray-500">
//                     Format: A1A 1A1
//                   </span>
//                   <span className="text-xs text-gray-400">
//                     {formData.propertyPostalCode.length}/7
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <h3 className="font-semibold mt-4">Representative</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <input
//                 name="representativeName"
//                 value={formData.representativeName}
//                 placeholder="Representative Name"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//               <input
//                 name="brokerName"
//                 value={formData.brokerName}
//                 placeholder="Broker Name"
//                 onChange={handleChange}
//                 className="input"
//                 disabled
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Date Verified</label>
//               <input
//                 type="date"
//                 name="dateVerified"
//                 value={formData.dateVerified}
//                 onChange={handleChange}
//                 className="input w-full"
//               />
//             </div>

//             <h3 className="font-semibold mt-6">Verification of Individual</h3>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Full Name</label>
//               <input
//                 name="fullName"
//                 value={formData.fullName}
//                 placeholder="Full Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 60);
//                   handleChange({
//                     target: { name: "fullName", value },
//                   });
//                 }}
//                 className="input w-full"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.fullName?.length || 0}/60
//               </span>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address</label>
//               <input
//                 name="address"
//                 value={formData.address}
//                 placeholder="Address"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 80);
//                   handleChange({
//                     target: { name: "address", value },
//                   });
//                 }}
//                 className="input w-full"
//               />
//               <span className="text-xs text-gray-400 mt-1 text-right">
//                 {formData.address?.length || 0}/80
//               </span>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">D.O.B.</label>
//               <input
//                 type="date"
//                 name="dob"
//                 value={formData.dob}
//                 onChange={handleChange}
//                 className="input w-full"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label htmlFor="">Occupation</label>
//               <input
//                 name="occupation"
//                 value={formData.occupation}
//                 placeholder="Occupation"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120);

//                   handleChange({
//                     target: { name: "occupation", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <span className="text-xs text-gray-500 mt-1">
//                 {formData.occupation.length}/120 characters
//               </span>
//             </div>

//             <h3 className="font-semibold mt-6">Photo Identification</h3>
//             <div className="space-y-3">
//               <div className="flex gap-6">
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypeDriver"
//                     checked={formData.idTypeDriver}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Driver License
//                 </label>
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypePassport"
//                     checked={formData.idTypePassport}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Passport
//                 </label>
//                 <label className="flex items-center gap-2 text-sm cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="idTypeOther"
//                     checked={formData.idTypeOther}
//                     onChange={handleChange}
//                     className="accent-[#B8860B]"
//                   />
//                   Other
//                 </label>
//               </div>

//               {/* 🔥 CONDITIONAL EXPLAIN FIELD */}
//               {formData.idTypeOther && (
//                 <div className="mt-2">
//                   <label htmlFor="">Explain</label>
//                   <input
//                     name="idOtherExplain"
//                     value={formData.idOtherExplain || ""}
//                     onChange={handleChange}
//                     placeholder="Please specify other ID type"
//                     className="input w-full"
//                   />
//                 </div>
//               )}
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Document Number</label>
//               <input
//                 name="documentNumber"
//                 value={formData.documentNumber}
//                 placeholder="Document Number"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "documentNumber", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.documentNumber.length}/120
//                 </span>
//               </div>
//             </div>

//             <div className="grid md:grid-cols-2 gap-4">
//               <div className="flex flex-col">
//                 <label htmlFor="">Issuing Jurisdiction</label>
//                 <input
//                   name="issuingJurisdiction"
//                   value={formData.issuingJurisdiction}
//                   placeholder="Issuing Jurisdiction"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 120); // max 120 chars

//                     handleChange({
//                       target: { name: "issuingJurisdiction", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-end mt-1">
//                   <span className="text-xs text-gray-400">
//                     {formData.issuingJurisdiction.length}/120
//                   </span>
//                 </div>
//               </div>

//               <div className="flex flex-col">
//                 <label htmlFor="">Country</label>
//                 <input
//                   name="country"
//                   value={formData.country}
//                   placeholder="Issuing Jurisdiction"
//                   onChange={(e) => {
//                     const value = e.target.value.slice(0, 20); // max 120 chars

//                     handleChange({
//                       target: { name: "country", value },
//                     });
//                   }}
//                   className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 <div className="flex justify-end mt-1">
//                   <span className="text-xs text-gray-400">
//                     {formData.country.length}/20
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-col">
//               <label htmlFor="">Expiry Date</label>
//               <input
//                 type="date"
//                 name="expiryDate"
//                 value={formData.expiryDate}
//                 placeholder="Issuing Jurisdiction"
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* ================= A.2 CREDIT FILE ================= */}
//             <h3 className="font-semibold mt-6">Credit File Method</h3>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Bureau Name</label>
//               <input
//                 name="creditBureauName"
//                 value={formData.creditBureauName}
//                 placeholder="Canadian Credit Bureau Name"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "creditBureauName", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.creditBureauName.length}/120
//                 </span>
//               </div>
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">File Reference Number</label>
//               <input
//                 name="creditFileReferenceNumber"
//                 value={formData.creditFileReferenceNumber}
//                 placeholder="Credit File Reference Number"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "creditFileReferenceNumber", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />

//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.creditFileReferenceNumber.length}/120
//                 </span>
//               </div>
//             </div>

//             {/* ================= A.3 DUAL ID ================= */}
//             <h3 className="font-semibold mt-6">Dual ID Process Method</h3>
//             <p className="text-sm text-gray-500">
//               Complete two of the following three options.
//             </p>
//             {/* OPTION 1 */}
//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_bdt"
//                 checked={formData.confrm_invdul_nm_bdt}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and date of birth
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">DOB Source Name</label>
//               <input
//                 name="dobSourceName"
//                 value={formData.dobSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">DOB Account Number</label>
//               <input
//                 name="dobAccountNumber"
//                 value={formData.dobAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             {/* OPTION 2 */}

//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_addr"
//                 checked={formData.confrm_invdul_nm_addr}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and address
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address Source Name</label>
//               <input
//                 name="addressSourceName"
//                 value={formData.addressSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Address Account Number</label>
//               <input
//                 name="addressAccountNumber"
//                 value={formData.addressAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             {/* OPTION 3 */}
//             <label className="flex gap-2 items-center">
//               <input
//                 type="checkbox"
//                 name="confrm_invdul_nm_financial"
//                 checked={formData.confrm_invdul_nm_financial}
//                 onChange={handleChange}
//                 className="accent-[#B8860B]"
//               />
//               Confirm individual's name and financial account
//             </label>
//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Source Name</label>
//               <input
//                 name="financialSourceName"
//                 value={formData.financialSourceName}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Account Type</label>
//               <input
//                 name="financialAccountType"
//                 value={formData.financialAccountType}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Financial Account Number</label>
//               <input
//                 name="financialAccountNumber"
//                 value={formData.financialAccountNumber}
//                 onChange={handleChange}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//             </div>

//           </>
//         )}

//         {/* STEP 2 */}
//         {step === 2 && (
//           <>
//             <h3 className="font-semibold">Third Party Verification</h3>
//             <div className="flex gap-6">
//               <label>
//                 <input
//                   type="radio"
//                   name="thirdPartyConducted"
//                   value="yes"
//                   checked={formData.thirdPartyConducted === "yes"}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Yes
//               </label>

//               <label>
//                 <input
//                   type="radio"
//                   name="thirdPartyConducted"
//                   value="no"
//                   checked={formData.thirdPartyConducted === "no"}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 No
//               </label>
//             </div>

//             {formData.thirdPartyConducted === "yes" && (
//               <>
//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Reason</label>
//                   <textarea
//                     name="thirdPartyReason"
//                     value={formData.thirdPartyReason}
//                     placeholder="Explain reason"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 250); // max 250 chars

//                       handleChange({
//                         target: { name: "thirdPartyReason", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyReason.length}/250
//                     </span>
//                   </div>
//                 </div>


//                 <h4 className="font-semibold mt-4">Third Party Record</h4>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Name</label>
//                   <input
//                     name="thirdPartyName"
//                     value={formData.thirdPartyName}
//                     placeholder="Third Party Name"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyName", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyName.length}/120
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Address</label>
//                   <input
//                     name="thirdPartyAddress"
//                     value={formData.thirdPartyAddress}
//                     placeholder="Address"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyAddress", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyAddress.length}/120
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Phone</label>
//                   <input
//                     name="thirdPartyPhone"
//                     value={formData.thirdPartyPhone}
//                     placeholder="Third Party Phone"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 20); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyPhone", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyPhone.length}/20
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party DOB</label>
//                   <input
//                     type="date"
//                     name="thirdPartyDOB"
//                     value={formData.thirdPartyDOB}
//                     placeholder="Third Party DOB"
//                     onChange={handleChange}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                 </div>

//                 <div className="flex flex-col">
//                   <label htmlFor="">Third Party Occupation</label>
//                   <input
//                     name="thirdPartyOccupation"
//                     value={formData.thirdPartyOccupation}
//                     placeholder="Occupation"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyOccupation", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyOccupation.length}/120
//                     </span>
//                   </div>
//                 </div>


//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Registration</label>
//                   <input
//                     name="thirdPartyRegistration"
//                     value={formData.thirdPartyRegistration}
//                     placeholder="Registration or Incorporation Number"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 120); // max 120 chars

//                       handleChange({
//                         target: { name: "thirdPartyRegistration", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyRegistration.length}/120
//                     </span>
//                   </div>
//                 </div>


//                 <div className="flex flex-col w-full">
//                   <label htmlFor="">Third Party Relationship</label>
//                   <textarea
//                     name="thirdPartyRelationship"
//                     value={formData.thirdPartyRelationship}
//                     placeholder="Relationship"
//                     onChange={(e) => {
//                       const value = e.target.value.slice(0, 100); // max 100 chars

//                       handleChange({
//                         target: { name: "thirdPartyRelationship", value },
//                       });
//                     }}
//                     className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[80px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {formData.thirdPartyRelationship.length}/100
//                     </span>
//                   </div>
//                 </div>
//               </>
//             )}
//           </>
//         )}

//         {/* STEP 3 */}
//         {step === 3 && (
//           <>
//             <h3 className="font-semibold">C. Client Risk</h3>
//             <p className="text-sm text-gray-500">
//               Part 1: Answer the following questions by selecting Yes, No, or Possibly.
//             </p>
//             <table className="risk-table">
//               <thead>
//                 <tr>
//                   <th style={{ width: "50px" }}>#</th>
//                   <th>Question</th>
//                   <th>Yes</th>
//                   <th>No</th>
//                   <th>Possibly</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {questions.map((question, index) => {
//                   const qNum = index + 1;
//                   const showPossibly = scoring[qNum].possibly > 0;
//                   const label = qNum === 5 ? "Unknown" : "Possibly";
//                   return (
//                     <tr key={qNum}>
//                       <td>{qNum}</td>
//                       <td>{question}</td>
//                       <td>
//                         <input
//                           type="radio"
//                           name={`q${qNum}`}
//                           checked={formData[`q${qNum}`] === "yes"}
//                           onChange={() => handleRiskChange(qNum, "yes")}
//                           className="accent-[#B8860B]"
//                         />
//                       </td>
//                       <td>
//                         <input
//                           type="radio"
//                           name={`q${qNum}`}
//                           checked={formData[`q${qNum}`] === "no"}
//                           onChange={() => handleRiskChange(qNum, "no")}
//                           className="accent-[#B8860B]"
//                         />
//                       </td>
//                       <td>
//                         {showPossibly && (
//                           <>
//                             <input
//                               type="radio"
//                               name={`q${qNum}`}
//                               checked={formData[`q${qNum}`] === "possibly"}
//                               onChange={() => handleRiskChange(qNum, "possibly")}
//                               className="accent-[#B8860B]"
//                             />

//                             <div style={{ fontSize: "12px" }}>
//                               {label}
//                             </div>
//                           </>
//                         )}
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//             <div className="risk-summary">
//               <strong>Total Risk Score:</strong> {formData.totalRiskScore || 0}
//             </div>

//             <div className="risk-result">
//               <strong>Risk Level:</strong> {formData.riskLevel || "Low Risk"}
//             </div>
//           </>
//         )}

//         {/* STEP 4 */}
//         {step === 4 && (
//           <>
//             <h3 className="font-semibold">Business Relationship</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeResidential"
//                   value="residential"
//                   checked={formData.propertyTypeResidential}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Residential Property
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeIncome"
//                   value="incomeResidential"
//                   checked={formData.propertyTypeIncome}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Residential Income
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeCommercial"
//                   value="commercial"
//                   checked={formData.propertyTypeCommercial}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Commercial
//               </label>

//               <label>
//                 <input
//                   type="checkbox"
//                   name="propertyTypeLand"
//                   value="landCommercial"
//                   checked={formData.propertyTypeLand}
//                   onChange={handleChange}
//                   className="accent-[#B8860B]"
//                 />
//                 Land for Commercial Use
//               </label>

//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Other Property Type</label>
//               <input
//                 name="otherPropertyType"
//                 value={formData.otherPropertyType}
//                 placeholder="Other property type"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 120); // max 120 chars

//                   handleChange({
//                     target: { name: "otherPropertyType", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />

//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.otherPropertyType.length}/120
//                 </span>
//               </div>
//             </div>


//             <div className="flex flex-col w-full">
//               <label htmlFor="">Business Description</label>
//               <textarea
//                 name="businessDescription"
//                 value={formData.businessDescription}
//                 placeholder="Describe your business dealings with the client"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 250); // max 250 chars

//                   handleChange({
//                     target: { name: "businessDescription", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-end mt-1">
//                 <span className="text-xs text-gray-400">
//                   {formData.businessDescription.length}/250
//                 </span>
//               </div>
//             </div>

//             <div className="flex flex-col w-full">
//               <label htmlFor="">Monitoring Measures</label>
//               <textarea
//                 name="monitoringMeasures"
//                 value={formData.monitoringMeasures}
//                 placeholder="Monitoring measures"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 2000); // max 2000 chars
//                   handleChange({
//                     target: { name: "monitoringMeasures", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-between mt-1">
//                 <span className="text-xs text-gray-500">
//                   Max 2000 characters
//                 </span>
//                 <span className="text-xs text-gray-400">
//                   {formData.monitoringMeasures.length}/2000
//                 </span>
//               </div>
//             </div>


//             <div className="flex flex-col w-full">
//               <label htmlFor="">Enhanced Measures</label>
//               <textarea
//                 name="enhancedMeasures"
//                 value={formData.enhancedMeasures}
//                 placeholder="Enhanced measures to monitor the brokerage's business relationship"
//                 onChange={(e) => {
//                   const value = e.target.value.slice(0, 2000); // max 2000 chars

//                   handleChange({
//                     target: { name: "enhancedMeasures", value },
//                   });
//                 }}
//                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full min-h-[120px] max-h-[300px] overflow-y-auto resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               <div className="flex justify-between mt-1">
//                 <span className="text-xs text-gray-500">
//                   Max 2000 characters
//                 </span>

//                 <span className="text-xs text-gray-400">
//                   {formData.enhancedMeasures.length}/2000
//                 </span>
//               </div>
//             </div>

//             <p className="text-sm text-gray-500">
//               If the client is high risk you must conduct enhanced monitoring measures.
//             </p>
//             <h3 className="font-semibold mt-6">Suspicious Transactions</h3>
//             <p className="text-sm text-gray-500">
//               Report suspicious activity to your Compliance Officer.
//             </p>
//             <h3 className="font-semibold mt-6">
//               Listed Person or Entity Property Reports
//             </h3>
//             <p className="text-sm text-gray-500">
//               Follow brokerage procedures for listed person or entity reports.
//             </p>
//           </>
//         )}

//         {/* NAVIGATION */}
//         <div className="flex justify-between pt-6 border-t">
//           {/* ================= LEFT SIDE ================= */}
//           <div className="flex gap-3">
//             {/* 🔙 BACK TO UPLOAD DOCS (ONLY PARTY) */}
//             {!isAdmin && (
//               <button
//                 type="button"
//                 onClick={() => navigate(`/party/onboarding/${id}`)} // 👈 change if your route differs
//                 className="btn-secondary"
//               >
//                 ← Upload Docs
//               </button>
//             )}

//             {/* PREVIOUS STEP */}
//             {step > 1 && (
//               <button
//                 type="button"
//                 onClick={prevStep}
//                 className="btn-secondary"
//               >
//                 Previous
//               </button>
//             )}

//           </div>

//           {/* ================= RIGHT SIDE ================= */}
//           <div className="flex gap-3">
//             {/* STEP NAVIGATION */}
//             {step < 4 && (
//               <button
//                 type="button"
//                 onClick={nextStep}
//                 className="btn-primary"
//               >
//                 Next
//               </button>
//             )}

//             {/* FINAL STEP */}
//             {step === 4 && (
//               <>
//                 {/* BOTH */}
//                 <button
//                   type="submit"
//                   className="btn-primary"
//                 >
//                   Generate PDF
//                 </button>

//                 {/* PARTY */}
//                 {!isAdmin && isSaved && (
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/party/politically-exposed/${id}`)}
//                     className="btn-secondary"
//                   >
//                     Next
//                   </button>
//                 )}

//                 {/* ADMIN */}
//                 {isAdmin && isSaved && (
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//                     className="btn-secondary"
//                   >
//                     Party Docs List
//                   </button>
//                 )}
//               </>
//             )}
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// }
