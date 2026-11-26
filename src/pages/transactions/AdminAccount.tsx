import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminAccount() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    brokerageName: "",
    brokerageStreetNum: "",
    brokerageStreet: "",
    brokerageCity: "",
    brokerageState: "",
    brokeragePostalCode: "",
    brokeragePhone: "",
    brokerageEmail: "",
    repName: "",
    repPhone: "",
    repEmail: "",
  });

  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  /*
  =====================================================
  TRANSACTION USER AUTHENTICATION
  =====================================================
  */

  const getTransactionUser = () => {
    try {
      const storedUser = localStorage.getItem("transactionUser");

      if (!storedUser) {
        return null;
      }

      const parsedUser = JSON.parse(storedUser);

      if (!parsedUser?.id) {
        return null;
      }

      return parsedUser;
    } catch (error) {
      console.error("Invalid transactionUser:", error);
      return null;
    }
  };

  /*
  =====================================================
  CHECK TRANSACTION LOGIN
  =====================================================
  */

  useEffect(() => {
    const transactionUser = getTransactionUser();

    // ❌ NOT LOGGED IN
    if (!transactionUser) {
      toast.error("Please login to access transaction account");

      navigate("/admin/transactions/login", {
        replace: true,
      });

      return;
    }

    // ✅ LOGGED IN
    setCheckingAuth(false);
  }, [navigate]);

  /*
  =====================================================
  LOAD SETTINGS
  =====================================================
  */

  useEffect(() => {
    // Don't load settings until authentication check is complete
    if (checkingAuth) return;

    const fetchSettings = async () => {
      const transactionUser = getTransactionUser();

      // ❌ USER NOT FOUND
      if (!transactionUser?.id) {
        toast.error("User not found. Please login again.");

        navigate("/admin/transactions/login", {
          replace: true,
        });

        return;
      }

      try {
        const controller = new AbortController();

        const timeout = setTimeout(() => {
          controller.abort();
        }, 10000);

        const res = await fetch(
          `https://realtorparth.ca/api/admin/settings/${transactionUser.id}`,
          {
            signal: controller.signal,
          }
        );

        clearTimeout(timeout);

        let data;

        try {
          data = await res.json();
        } catch {
          throw new Error("Invalid server response");
        }

        if (!res.ok) {
          throw new Error(
            data?.message || `Error ${res.status}`
          );
        }

        if (data?.data) {
          const settings = data.data;

          setForm({
            brokerageName: settings?.brokerageName || "",
            brokerageStreetNum:
              settings?.brokerageStreetNum || "",
            brokerageStreet:
              settings?.brokerageStreet || "",
            brokerageCity:
              settings?.brokerageCity || "",
            brokerageState:
              settings?.brokerageState || "",
            brokeragePostalCode:
              settings?.brokeragePostalCode || "",
            brokeragePhone:
              settings?.brokeragePhone || "",
            brokerageEmail:
              settings?.brokerageEmail || "",
            repName: settings?.repName || "",
            repPhone: settings?.repPhone || "",
            repEmail: settings?.repEmail || "",
          });
        }
      } catch (error: any) {
        console.error("Fetch Settings Error:", error);

        if (error.name === "AbortError") {
          toast.error("Request timed out");
        } else if (error.name === "TypeError") {
          toast.error("Network error");
        } else {
          toast.error(
            error.message || "Failed to load settings"
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [checkingAuth, navigate]);

  /*
  =====================================================
  HANDLE INPUT CHANGE
  =====================================================
  */

  const handleChange = (
    name: string,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /*
  =====================================================
  SAVE SETTINGS
  =====================================================
  */

  const handleSave = async () => {
    const transactionUser = getTransactionUser();

    // ❌ NOT LOGGED IN
    if (!transactionUser?.id) {
      toast.error(
        "User not found. Please login again."
      );

      navigate("/admin/transactions/login", {
        replace: true,
      });

      return;
    }

    /*
    ==========================================
    VALIDATION
    ==========================================
    */

    if (
      !form.brokerageName.trim() ||
      !form.repName.trim()
    ) {
      toast.error(
        "Brokerage name and representative name are required"
      );

      return;
    }

    try {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 10000);

      const res = await fetch(
        "https://realtorparth.ca/api/admin/settings/save",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            userId: transactionUser.id,
            ...form,
          }),

          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      let data;

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!res.ok) {
        throw new Error(
          data?.message || `Error ${res.status}`
        );
      }

      if (!data.success) {
        throw new Error(
          data.message ||
            "Failed to save settings"
        );
      }

      toast.success(
        "Settings saved successfully ✅"
      );
    } catch (error: any) {
      console.error("Save Settings Error:", error);

      if (error.name === "AbortError") {
        toast.error("Request timed out");
      } else if (error.name === "TypeError") {
        toast.error("Network error");
      } else {
        toast.error(
          error.message || "Something went wrong"
        );
      }
    }
  };

  /*
  =====================================================
  AUTH CHECK LOADING
  =====================================================
  */

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">
          Checking authentication...
        </p>
      </div>
    );
  }

  /*
  =====================================================
  PAGE
  =====================================================
  */

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HEADER */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">

          <button
            onClick={() =>
              navigate("/admin/transactions")
            }
            className="text-gray-500 hover:text-black"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-lg font-semibold text-gray-800">
              Admin Account Settings
            </h1>

            <p className="text-xs text-gray-500">
              Manage brokerage and representative details
            </p>
          </div>

        </div>
      </header>

      {/* CONTENT */}
      <div className="p-6 max-w-4xl mx-auto space-y-8">

        {loading ? (
          <div className="text-center text-gray-500">
            Loading...
          </div>
        ) : (
          <>
            {/* BROKERAGE */}
            <div className="bg-white border rounded-xl p-6 space-y-4">

              <h3 className="text-lg font-semibold text-gray-800">
                Brokerage Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* BROKERAGE NAME */}
                <div className="flex flex-col">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Brokerage Name
                  </label>

                  <input
                    className="input"
                    placeholder="Brokerage Name"
                    value={form.brokerageName}
                    onChange={(e) =>
                      handleChange(
                        "brokerageName",
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* PHONE */}
                <div className="flex flex-col">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>

                  <input
                    className="input"
                    placeholder="Phone"
                    value={form.brokeragePhone}
                    onChange={(e) =>
                      handleChange(
                        "brokeragePhone",
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* EMAIL */}
                <div className="flex flex-col">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>

                  <input
                    className="input"
                    placeholder="Email"
                    value={form.brokerageEmail}
                    onChange={(e) =>
                      handleChange(
                        "brokerageEmail",
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* STREET NUMBER */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Street Number
                  </label>

                  <input
                    className="input"
                    placeholder="Street Number"
                    value={form.brokerageStreetNum}
                    maxLength={10}
                    onChange={(e) => {
                      const value =
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);

                      handleChange(
                        "brokerageStreetNum",
                        value
                      );
                    }}
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-400">
                      {
                        form.brokerageStreetNum
                          .length
                      }
                      /10
                    </span>
                  </div>

                </div>

                {/* STREET */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Street
                  </label>

                  <input
                    className="input"
                    placeholder="Street"
                    value={form.brokerageStreet}
                    onChange={(e) =>
                      handleChange(
                        "brokerageStreet",
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* CITY */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>

                  <input
                    className="input"
                    placeholder="City"
                    value={form.brokerageCity}
                    onChange={(e) =>
                      handleChange(
                        "brokerageCity",
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* STATE */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>

                  <input
                    className="input"
                    placeholder="State"
                    value={form.brokerageState}
                    maxLength={2}
                    onChange={(e) => {

                      const value =
                        e.target.value
                          .replace(/[^a-zA-Z]/g, "")
                          .slice(0, 2)
                          .toUpperCase();

                      handleChange(
                        "brokerageState",
                        value
                      );
                    }}
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-400">
                      {
                        form.brokerageState
                          .length
                      }
                      /2
                    </span>
                  </div>

                </div>

                {/* POSTAL CODE */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Postal Code
                  </label>

                  <input
                    className="input"
                    placeholder="Postal Code"
                    value={
                      form.brokeragePostalCode
                    }
                    onChange={(e) =>
                      handleChange(
                        "brokeragePostalCode",
                        e.target.value
                      )
                    }
                  />

                </div>

              </div>
            </div>

            {/* REPRESENTATIVE */}
            <div className="bg-white border rounded-xl p-6 space-y-4">

              <h3 className="text-lg font-semibold text-gray-800">
                Brokerage Representative
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* NAME */}
                <div className="flex flex-col">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>

                  <input
                    className="input"
                    placeholder="Name"
                    value={form.repName}
                    maxLength={120}
                    onChange={(e) =>
                      handleChange(
                        "repName",
                        e.target.value.slice(
                          0,
                          120
                        )
                      )
                    }
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-400">
                      {form.repName.length}/120
                    </span>
                  </div>

                </div>

                {/* PHONE */}
                <div className="flex flex-col">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>

                  <input
                    className="input"
                    placeholder="Phone"
                    value={form.repPhone}
                    maxLength={20}
                    onChange={(e) => {

                      const value =
                        e.target.value
                          .replace(
                            /[^\d()+-\s]/g,
                            ""
                          )
                          .slice(0, 20);

                      handleChange(
                        "repPhone",
                        value
                      );
                    }}
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-400">
                      {form.repPhone.length}/20
                    </span>
                  </div>

                </div>

                {/* EMAIL */}
                <div className="flex flex-col md:col-span-2">

                  <label className="text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>

                  <input
                    className="input"
                    placeholder="Email"
                    value={form.repEmail}
                    maxLength={120}
                    onChange={(e) =>
                      handleChange(
                        "repEmail",
                        e.target.value.slice(
                          0,
                          120
                        )
                      )
                    }
                  />

                  <div className="flex justify-end mt-1">
                    <span className="text-xs text-gray-400">
                      {form.repEmail.length}/120
                    </span>
                  </div>

                </div>

              </div>
            </div>

            {/* SAVE */}
            <div className="flex justify-end">

              <button
                onClick={handleSave}
                className="bg-bronze text-white px-6 py-2 rounded-lg hover:opacity-90"
              >
                Save Settings
              </button>

            </div>
          </>
        )}

      </div>
    </div>
  );
}

























// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { ArrowLeft } from "lucide-react";
// import toast from "react-hot-toast";

// export default function AdminAccount() {
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     brokerageName: "",
//     brokerageStreetNum: "",
//     brokerageStreet: "",
//     brokerageCity: "",
//     brokerageState: "",
//     brokeragePostalCode: "",
//     brokeragePhone: "",
//     brokerageEmail: "",
//     repName: "",
//     repPhone: "",
//     repEmail: "",
//   });

//   const [loading, setLoading] = useState(true);
//   const user = JSON.parse(localStorage.getItem("transactionUser") || "{}");
//   /* ================= LOAD SETTINGS ================= */
//   useEffect(() => {
//     const fetchSettings = async () => {
//       if (!user?.id) {
//         toast.error("User not found. Please login again.");
//         setLoading(false);
//         return;
//       }
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 10000);
//         const res = await fetch(
//           `https://realtorparth.ca/api/admin/settings/${user.id}`,
//           { signal: controller.signal }
//         );

//         clearTimeout(timeout);
//         let data;
//         try {
//           data = await res.json();
//         } catch {
//           throw new Error("Invalid server response");
//         }

//         if (!res.ok) {
//           throw new Error(data?.message || `Error ${res.status}`);
//         }

//         if (data?.data) {
//           const settings = data.data;
//           setForm({
//             brokerageName: settings?.brokerageName || "",
//             brokerageStreetNum: settings?.brokerageStreetNum || "",
//             brokerageStreet: settings?.brokerageStreet || "",
//             brokerageCity: settings?.brokerageCity || "",
//             brokerageState: settings?.brokerageState || "",
//             brokeragePostalCode: settings?.brokeragePostalCode || "",
//             brokeragePhone: settings?.brokeragePhone || "",
//             brokerageEmail: settings?.brokerageEmail || "",
//             repName: settings?.repName || "",
//             repPhone: settings?.repPhone || "",
//             repEmail: settings?.repEmail || "",
//           });
//         }
//       } catch (error: any) {
//         // console.error("Fetch Settings Error:", error);
//         if (error.name === "AbortError") {
//           toast.error("Request timed out");
//         } else if (error.name === "TypeError") {
//           toast.error("Network error");
//         } else {
//           toast.error(error.message || "Failed to load settings");
//         }
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchSettings();
//   }, []);

//   const handleChange = (name: string, value: string) => {
//     setForm((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   /* ================= SAVE ================= */
//   const handleSave = async () => {
//     if (!user?.id) {
//       toast.error("User not found. Please login again.");
//       return;
//     }

//     // ✅ VALIDATION
//     if (!form.brokerageName.trim() || !form.repName.trim()) {
//       toast.error("Brokerage name and representative name are required");
//       return;
//     }

//     try {
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 10000);

//       const res = await fetch(
//         "https://realtorparth.ca/api/admin/settings/save",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             userId: user.id,
//             ...form,
//           }),
//           signal: controller.signal,
//         }
//       );
//       clearTimeout(timeout);
//       let data;
//       try {
//         data = await res.json();
//       } catch {
//         throw new Error("Invalid server response");
//       }

//       if (!res.ok) {
//         throw new Error(data?.message || `Error ${res.status}`);
//       }

//       if (!data.success) {
//         throw new Error(data.message || "Failed to save settings");
//       }
//       toast.success("Settings saved successfully ✅");
//     } catch (error: any) {
//       if (error.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (error.name === "TypeError") {
//         toast.error("Network error");
//       } else {
//         toast.error(error.message || "Something went wrong");
//       }
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">

//       {/* HEADER */}
//       <header className="bg-white border-b border-gray-200">
//         <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
//           <button
//             onClick={() => navigate("/admin/transactions")}
//             className="text-gray-500 hover:text-black"
//           >
//             <ArrowLeft className="w-5 h-5" />
//           </button>

//           <div>
//             <h1 className="text-lg font-semibold text-gray-800">
//               Admin Account Settings
//             </h1>
//             <p className="text-xs text-gray-500">
//               Manage brokerage and representative details
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* CONTENT */}
//       <div className="p-6 max-w-4xl mx-auto space-y-8">

//         {loading ? (
//           <div className="text-center text-gray-500">Loading...</div>
//         ) : (
//           <>
//             {/* BROKERAGE */}
//             <div className="bg-white border rounded-xl p-6 space-y-4">
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Brokerage Information
//               </h3>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

//                 <div className="flex flex-col">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Brokerage Name
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="Brokerage Name"
//                     value={form.brokerageName}
//                     onChange={(e) => handleChange("brokerageName", e.target.value)}
//                   />
//                 </div>

//                 <div className="flex flex-col">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Phone
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="Phone"
//                     value={form.brokeragePhone}
//                     onChange={(e) => handleChange("brokeragePhone", e.target.value)}
//                   />
//                 </div>

//                 <div className="flex flex-col">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Email
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="Email"
//                     value={form.brokerageEmail}
//                     onChange={(e) => handleChange("brokerageEmail", e.target.value)}
//                   />
//                 </div>

//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Street Number
//                   </label>

//                   <input
//                     className="input"
//                     placeholder="Street Number"
//                     value={form.brokerageStreetNum}
//                     maxLength={10}
//                     onChange={(e) => {
//                       const value = e.target.value.replace(/\D/g, "").slice(0, 10);
//                       handleChange("brokerageStreetNum", value);
//                     }}
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {form.brokerageStreetNum.length}/10
//                     </span>
//                   </div>
//                 </div>

//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Street
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="Street"
//                     value={form.brokerageStreet}
//                     onChange={(e) => handleChange("brokerageStreet", e.target.value)}
//                   />
//                 </div>

//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     City
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="City"
//                     value={form.brokerageCity}
//                     onChange={(e) => handleChange("brokerageCity", e.target.value)}
//                   />
//                 </div>

//                 {/* <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     State
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="State"
//                     value={form.brokerageState}
//                     onChange={(e) => handleChange("brokerageState", e.target.value)}
//                   />
//                 </div> */}




//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     State
//                   </label>

//                   <input
//                     className="input"
//                     placeholder="State"
//                     value={form.brokerageState}
//                     maxLength={2}
//                     onChange={(e) => {
//                       const value = e.target.value.replace(/\D/g, "").slice(0, 10);
//                       handleChange("brokerageState", value);
//                     }}
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {form.brokerageState.length}/2
//                     </span>
//                   </div>
//                 </div>






//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Postal Code
//                   </label>
//                   <input
//                     className="input"
//                     placeholder="Postal Code"
//                     value={form.brokeragePostalCode}
//                     onChange={(e) => handleChange("brokeragePostalCode", e.target.value)}
//                   />
//                 </div>

//               </div>
//             </div>

//             {/* REPRESENTATIVE */}
//             <div className="bg-white border rounded-xl p-6 space-y-4">
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Brokerage Representative
//               </h3>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

//                 {/* NAME */}
//                 <div className="flex flex-col">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Name
//                   </label>

//                   <input
//                     className="input"
//                     placeholder="Name"
//                     value={form.repName}
//                     maxLength={120}
//                     onChange={(e) =>
//                       handleChange("repName", e.target.value.slice(0, 120))
//                     }
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {form.repName.length}/120
//                     </span>
//                   </div>
//                 </div>

//                 {/* PHONE */}
//                 <div className="flex flex-col">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Phone
//                   </label>

//                   <input
//                     className="input"
//                     placeholder="Phone"
//                     value={form.repPhone}
//                     maxLength={20}
//                     onChange={(e) => {
//                       const value = e.target.value.replace(/[^\d()+-\s]/g, "").slice(0, 20);
//                       handleChange("repPhone", value);
//                     }}
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {form.repPhone.length}/20
//                     </span>
//                   </div>
//                 </div>

//                 {/* EMAIL */}
//                 <div className="flex flex-col md:col-span-2">
//                   <label className="text-sm font-medium text-gray-700 mb-1">
//                     Email
//                   </label>

//                   <input
//                     className="input"
//                     placeholder="Email"
//                     value={form.repEmail}
//                     maxLength={120}
//                     onChange={(e) =>
//                       handleChange("repEmail", e.target.value.slice(0, 120))
//                     }
//                   />

//                   <div className="flex justify-end mt-1">
//                     <span className="text-xs text-gray-400">
//                       {form.repEmail.length}/120
//                     </span>
//                   </div>
//                 </div>

//               </div>
//             </div>

//             {/* SAVE */}
//             <div className="flex justify-end">
//               <button
//                 onClick={handleSave}
//                 className="bg-bronze text-white px-6 py-2 rounded-lg hover:opacity-90"
//               >
//                 Save Settings
//               </button>
//             </div>
//           </>
//         )}

//       </div>
//     </div>
//   );
// }