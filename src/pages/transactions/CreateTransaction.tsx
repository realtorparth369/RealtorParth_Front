import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Save,
  ArrowRight,
  RefreshCw,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";

const PARTIES_ROUTE =
  "/admin/transactions/parties";

interface TransactionFormData {
  transactionName: string;
  propertyAddress: string;
  agreementnumber: string;
  notes: string;
}

export default function CreateTransaction() {
  const navigate = useNavigate();

  const [transactionId, setTransactionId] =
    useState<string | null>(null);

  const [formData, setFormData] =
    useState<TransactionFormData>({
      transactionName: "",
      propertyAddress: "",
      agreementnumber: "",
      notes: "",
    });

  const [loading, setLoading] =
    useState(false);

  const [loadingTransaction, setLoadingTransaction] =
    useState(false);

  const user = (() => {
    try {
      return JSON.parse(
        localStorage.getItem(
          "transactionUser"
        ) || "{}"
      );
    } catch {
      return {};
    }
  })();

  // ============================================================
  // CHECK WHETHER THIS IS NEW OR EDIT
  // ============================================================

  const isEditMode =
    Boolean(transactionId);

  // ============================================================
  // LOAD EXISTING TRANSACTION
  // ============================================================

  useEffect(() => {
    const id =
      localStorage.getItem(
        "currentTransactionId"
      );

    if (!id || !user?.id) {
      return;
    }

    setTransactionId(id);

    const fetchTransaction =
      async () => {
        try {
          setLoadingTransaction(true);

          const controller =
            new AbortController();

          const timeout =
            setTimeout(() => {
              controller.abort();
            }, 10000);

          const res = await fetch(
            `https://realtorparth.ca/api/transactions/${id}/${user.id}`,
            {
              signal:
                controller.signal,
            }
          );

          clearTimeout(timeout);

          let data;

          try {
            data =
              await res.json();
          } catch {
            throw new Error(
              "Invalid server response"
            );
          }

          if (!res.ok) {
            throw new Error(
              data?.message ||
                `Error ${res.status}`
            );
          }

          if (!data.success) {
            throw new Error(
              data?.message ||
                "Failed to load transaction"
            );
          }

          const transaction =
            data.transaction;

          if (!transaction) {
            throw new Error(
              "Transaction not found"
            );
          }

          setFormData({
            transactionName:
              transaction.name ||
              "",

            propertyAddress:
              transaction.propertyAddress ||
              "",

            agreementnumber:
              transaction.agreementnumber ||
              "",

            notes:
              transaction.notes ||
              "",
          });
        } catch (error: any) {
          console.error(
            "Load Transaction Error:",
            error
          );

          if (
            error?.name ===
            "AbortError"
          ) {
            toast.error(
              "Request timed out"
            );
          } else if (
            error?.name ===
            "TypeError"
          ) {
            toast.error(
              "Server down or network error"
            );
          } else {
            toast.error(
              error?.message ||
                "Failed to load transaction"
            );
          }
        } finally {
          setLoadingTransaction(
            false
          );
        }
      };

    fetchTransaction();
  }, [user?.id]);

  // ============================================================
  // INPUT CHANGE
  // ============================================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ============================================================
  // SAVE / CREATE / UPDATE
  // ============================================================

  const handleNext = async () => {
    // ----------------------------------------------------------
    // VALIDATION
    // ----------------------------------------------------------

    if (
      !formData.transactionName.trim() ||
      !formData.propertyAddress.trim() ||
      !formData.agreementnumber.trim()
    ) {
      toast.error(
        "Please fill all required fields."
      );

      return;
    }

    if (!user?.id) {
      toast.error(
        "User not found. Please login again."
      );

      return;
    }

    try {
      setLoading(true);

      // --------------------------------------------------------
      // CREATE OR UPDATE
      // --------------------------------------------------------

      let url =
        "https://realtorparth.ca/api/transactions/create";

      let method = "POST";

      if (transactionId) {
        url = `https://realtorparth.ca/api/transactions/${transactionId}`;
        method = "PUT";
      }

      const bodyData = {
        transactionName:
          formData.transactionName.trim(),

        propertyAddress:
          formData.propertyAddress.trim(),

        agreementnumber:
          formData.agreementnumber.trim(),

        notes:
          formData.notes.trim(),

        userId: user.id,
      };

      const controller =
        new AbortController();

      const timeout =
        setTimeout(() => {
          controller.abort();
        }, 10000);

      const res = await fetch(url, {
        method,

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          bodyData
        ),

        signal:
          controller.signal,
      });

      clearTimeout(timeout);

      let data;

      try {
        data =
          await res.json();
      } catch {
        throw new Error(
          "Invalid server response"
        );
      }

      if (!res.ok) {
        throw new Error(
          data?.message ||
            `Error ${res.status}`
        );
      }

      if (!data.success) {
        throw new Error(
          data?.message ||
            "Transaction failed"
        );
      }

      // --------------------------------------------------------
      // GET TRANSACTION ID
      // --------------------------------------------------------

      const savedTransactionId =
        transactionId ||
        data.transaction?._id ||
        data.transaction?.id;

      if (!savedTransactionId) {
        throw new Error(
          "Transaction ID missing"
        );
      }

      // --------------------------------------------------------
      // SAVE CURRENT TRANSACTION
      // --------------------------------------------------------

      localStorage.setItem(
        "currentTransactionId",
        savedTransactionId
      );

      // --------------------------------------------------------
      // SUCCESS MESSAGE
      // --------------------------------------------------------

      if (transactionId) {
        toast.success(
          "Transaction updated successfully"
        );
      } else {
        toast.success(
          "Transaction created successfully"
        );
      }

      // --------------------------------------------------------
      // GO TO PARTIES
      // --------------------------------------------------------

      navigate(PARTIES_ROUTE);
    } catch (error: any) {
      console.error(
        "Transaction Save Error:",
        error
      );

      if (
        error?.name ===
        "AbortError"
      ) {
        toast.error(
          "Request timed out"
        );
      } else if (
        error?.name ===
        "TypeError"
      ) {
        toast.error(
          "Server down or network error"
        );
      } else {
        toast.error(
          error?.message ||
            "Server error"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // CANCEL / BACK
  // ============================================================

  const handleBack = () => {
    /*
     * If editing an existing transaction,
     * go back to Parties.
     *
     * If creating a new transaction,
     * go back to Transactions list.
     */
    if (transactionId) {
      navigate(PARTIES_ROUTE);
    } else {
      navigate(
        "/admin/transactions"
      );
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="w-full max-w-full space-y-5 sm:space-y-6 lg:space-y-8">
      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          {/* TITLE */}

          <div className="flex items-center gap-2.5">
            <div
              className="
                w-9
                h-9
                sm:w-10
                sm:h-10
                rounded-xl
                bg-bronze/10
                flex
                items-center
                justify-center
                shrink-0
              "
            >
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-bronze" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight">
              {isEditMode
                ? "Edit Transaction"
                : "Create Transaction"}
            </h2>
          </div>

          <p className="text-xs sm:text-sm lg:text-base text-gray-500 mt-2 ml-0 sm:ml-[50px]">
            {isEditMode
              ? "Update the transaction details below."
              : "Start a new real estate transaction."}
          </p>
        </div>

        {/* MODE BADGE */}

        <div
          className={`
            self-start
            sm:self-auto
            inline-flex
            items-center
            gap-2
            px-3
            sm:px-4
            py-2
            rounded-xl
            text-xs
            sm:text-sm
            font-semibold
            ${
              isEditMode
                ? "bg-blue-50 text-blue-600"
                : "bg-bronze/10 text-bronze"
            }
          `}
        >
          {isEditMode ? (
            <>
              <RefreshCw className="w-3.5 h-3.5" />
              Editing Existing
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              New Transaction
            </>
          )}
        </div>
      </div>

      {/* ======================================================
          FORM CARD
      ======================================================= */}

      <div
        className="
          bg-white
          border
          border-gray-200
          rounded-2xl
          sm:rounded-3xl
          shadow-sm
          overflow-hidden
        "
      >
        {/* CARD HEADER */}

        <div
          className="
            px-4
            sm:px-6
            lg:px-7
            py-4
            sm:py-5
            border-b
            border-gray-100
          "
        >
          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
            Transaction Information
          </h3>

          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Enter the basic details for
            this transaction.
          </p>
        </div>

        {/* FORM */}

        <div className="p-4 sm:p-6 lg:p-7">
          {loadingTransaction ? (
            <div className="space-y-5 animate-pulse">
              {[1, 2, 3].map(
                (item) => (
                  <div
                    key={item}
                    className="space-y-2"
                  >
                    <div className="h-4 bg-gray-200 rounded w-32" />

                    <div className="h-11 sm:h-12 bg-gray-200 rounded-xl sm:rounded-2xl" />
                  </div>
                )
              )}

              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-20" />

                <div className="h-28 bg-gray-200 rounded-xl sm:rounded-2xl" />
              </div>
            </div>
          ) : (
            <div className="space-y-5 sm:space-y-6">
              {/* TRANSACTION NAME */}

              <div>
                <label
                  htmlFor="transactionName"
                  className="block text-xs sm:text-sm font-medium text-gray-600"
                >
                  Transaction Name *
                </label>

                <input
                  id="transactionName"
                  type="text"
                  name="transactionName"
                  value={
                    formData.transactionName
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Example: 123 Main St Purchase"
                  className="
                    w-full
                    mt-1.5
                    sm:mt-2
                    border
                    border-gray-200
                    rounded-xl
                    sm:rounded-2xl
                    px-3.5
                    sm:px-4
                    py-2.5
                    sm:py-3
                    text-sm
                    text-gray-800
                    placeholder:text-gray-400
                    focus:outline-none
                    focus:ring-2
                    focus:ring-bronze/30
                    focus:border-bronze/30
                    transition-all
                  "
                />
              </div>

              {/* PROPERTY ADDRESS */}

              <div>
                <label
                  htmlFor="propertyAddress"
                  className="block text-xs sm:text-sm font-medium text-gray-600"
                >
                  Property Address *
                </label>

                <input
                  id="propertyAddress"
                  type="text"
                  name="propertyAddress"
                  value={
                    formData.propertyAddress
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter property address"
                  className="
                    w-full
                    mt-1.5
                    sm:mt-2
                    border
                    border-gray-200
                    rounded-xl
                    sm:rounded-2xl
                    px-3.5
                    sm:px-4
                    py-2.5
                    sm:py-3
                    text-sm
                    text-gray-800
                    placeholder:text-gray-400
                    focus:outline-none
                    focus:ring-2
                    focus:ring-bronze/30
                    focus:border-bronze/30
                    transition-all
                  "
                />
              </div>

              {/* AGREEMENT NUMBER */}

              <div>
                <label
                  htmlFor="agreementnumber"
                  className="block text-xs sm:text-sm font-medium text-gray-600"
                >
                  Agreement Number *
                </label>

                <input
                  id="agreementnumber"
                  type="text"
                  name="agreementnumber"
                  value={
                    formData.agreementnumber
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter agreement number"
                  className="
                    w-full
                    mt-1.5
                    sm:mt-2
                    border
                    border-gray-200
                    rounded-xl
                    sm:rounded-2xl
                    px-3.5
                    sm:px-4
                    py-2.5
                    sm:py-3
                    text-sm
                    text-gray-800
                    placeholder:text-gray-400
                    focus:outline-none
                    focus:ring-2
                    focus:ring-bronze/30
                    focus:border-bronze/30
                    transition-all
                  "
                />
              </div>

              {/* NOTES */}

              <div>
                <label
                  htmlFor="notes"
                  className="block text-xs sm:text-sm font-medium text-gray-600"
                >
                  Notes
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  value={
                    formData.notes
                  }
                  onChange={
                    handleChange
                  }
                  rows={5}
                  placeholder="Optional notes about this transaction"
                  className="
                    w-full
                    mt-1.5
                    sm:mt-2
                    border
                    border-gray-200
                    rounded-xl
                    sm:rounded-2xl
                    px-3.5
                    sm:px-4
                    py-2.5
                    sm:py-3
                    text-sm
                    text-gray-800
                    placeholder:text-gray-400
                    resize-none
                    focus:outline-none
                    focus:ring-2
                    focus:ring-bronze/30
                    focus:border-bronze/30
                    transition-all
                  "
                />
              </div>
            </div>
          )}
        </div>

        {/* ====================================================
            FOOTER
        ===================================================== */}

        <div
          className="
            px-4
            sm:px-6
            lg:px-7
            py-4
            sm:py-5
            border-t
            border-gray-100
            flex
            flex-col-reverse
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-3
          "
        >
          {/* CANCEL */}

          <button
            onClick={handleBack}
            disabled={
              loading ||
              loadingTransaction
            }
            className="
              w-full
              sm:w-auto
              px-5
              py-2.5
              sm:py-3
              border
              border-gray-200
              rounded-xl
              sm:rounded-2xl
              text-sm
              font-medium
              text-gray-600
              hover:bg-gray-50
              active:scale-[0.98]
              transition-all
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            Cancel
          </button>

          {/* CREATE / UPDATE */}

          <button
            onClick={handleNext}
            disabled={
              loading ||
              loadingTransaction
            }
            className="
              w-full
              sm:w-auto
              inline-flex
              items-center
              justify-center
              gap-2
              px-5
              sm:px-6
              py-2.5
              sm:py-3
              bg-bronze
              text-white
              rounded-xl
              sm:rounded-2xl
              text-sm
              font-semibold
              hover:bg-bronze-dark
              active:scale-[0.98]
              transition-all
              shadow-sm
              disabled:opacity-60
              disabled:cursor-not-allowed
            "
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />

                {isEditMode
                  ? "Updating..."
                  : "Creating..."}
              </>
            ) : (
              <>
                {isEditMode ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}

                <span>
                  {isEditMode
                    ? "Update Transaction"
                    : "Create Transaction"}
                </span>

                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ======================================================
          NEXT STEP INFO
      ======================================================= */}

      <div
        className="
          flex
          items-start
          gap-3
          p-4
          sm:p-5
          bg-bronze/5
          border
          border-bronze/10
          rounded-2xl
        "
      >
        <div
          className="
            w-8
            h-8
            rounded-lg
            bg-bronze/10
            flex
            items-center
            justify-center
            shrink-0
          "
        >
          <ArrowRight className="w-4 h-4 text-bronze" />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-700">
            Next: Add Parties
          </p>

          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 leading-5">
            {isEditMode
              ? "After updating, you will return to the parties page for this transaction."
              : "After creating the transaction, you will continue to the parties page."}
          </p>
        </div>
      </div>
    </div>
  );
}




























// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function CreateTransaction() {

//   const navigate = useNavigate();

//   const [transactionId, setTransactionId] = useState<string | null>(null);

//   const [formData, setFormData] = useState({
//     transactionName: "",
//     propertyAddress: "",
//     agreementnumber: "",
//     notes: "",
//   });

//   const user = JSON.parse(localStorage.getItem("transactionUser") || "{}");

//   const [, setLoading] = useState(false);

//   // LOAD EXISTING TRANSACTION
//   useEffect(() => {

//     const id = localStorage.getItem("currentTransactionId");

//     if (!id || !user?.id) return;

//     setTransactionId(id);

//     const fetchTransaction = async () => {

//       try {

//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 10000);

//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/${id}/${user.id}`,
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

//         if (!data.success) {
//           throw new Error(data.message || "Failed to load transaction");
//         }

//         setFormData({
//           transactionName: data.transaction.name,
//           propertyAddress: data.transaction.propertyAddress,
//           agreementnumber: data.transaction.agreementnumber,
//           notes: data.transaction.notes || "",
//         });

//       } catch (error: any) {

//         console.error(error);

//         if (error.name === "AbortError") {
//           toast.error("Request timed out");
//         } else if (error.name === "TypeError") {
//           toast.error("Server Down or Network error");
//         } else {
//           toast.error(error.message || "Failed to load transaction");
//         }

//       }

//     };

//     fetchTransaction();

//   }, []);



//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {

//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });

//   };



//   const handleNext = async () => {

//     if (!formData.transactionName || !formData.propertyAddress || !formData.agreementnumber) {
//       toast.error("Please fill required fields.");
//       return;
//     }

//     if (!user?.id) {
//       toast.error("User not found. Please login again.");
//       return;
//     }

//     setLoading(true);

//     try {

//       let url = "https://realtorparth.ca/api/transactions/create";
//       let method = "POST";

//       const bodyData = {
//         transactionName: formData.transactionName,
//         propertyAddress: formData.propertyAddress,
//         agreementnumber: formData.agreementnumber,
//         notes: formData.notes,
//         userId: user.id
//       };

//       // UPDATE EXISTING TRANSACTION
//       if (transactionId) {

//         url = `https://realtorparth.ca/api/transactions/${transactionId}`;
//         method = "PUT";

//       }

//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 10000);

//       const res = await fetch(url, {
//         method,
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify(bodyData),
//         signal: controller.signal
//       });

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
//         throw new Error(data.message || "Transaction failed");
//       }

//       const id = transactionId || data.transaction?._id;

//       if (!id) {
//         throw new Error("Transaction ID missing");
//       }

//       localStorage.setItem("currentTransactionId", id);

//       toast.success("Saved successfully ✅");

//       navigate("/admin/transactions/parties");

//     } catch (error: any) {

//       console.error("Create Transaction Error:", error);

//       if (error.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (error.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(error.message || "Server error");
//       }

//     } finally {

//       setLoading(false);

//     }

//   };



//   return (
//     <div className="space-y-8">

//       <div>
//         <h2 className="text-xl font-semibold text-gray-800">
//           Create Transaction
//         </h2>

//         <p className="text-sm text-gray-500">
//           Start or edit a real estate transaction.
//         </p>
//       </div>



//       <div className="space-y-6">

//         <div>
//           <label className="block text-sm font-medium text-gray-600">
//             Transaction Name *
//           </label>

//           <input
//             type="text"
//             name="transactionName"
//             value={formData.transactionName}
//             onChange={handleChange}
//             placeholder="Example: 123 Main St Purchase"
//             className="w-full border rounded-lg px-4 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-bronze"
//           />
//         </div>



//         <div>
//           <label className="block text-sm font-medium text-gray-600">
//             Property Address *
//           </label>

//           <input
//             type="text"
//             name="propertyAddress"
//             value={formData.propertyAddress}
//             onChange={handleChange}
//             placeholder="Enter property address"
//             className="w-full border rounded-lg px-4 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-bronze"
//           />
//         </div>


//         <div>
//           <label className="block text-sm font-medium text-gray-600">
//             Agreement Number *
//           </label>

//           <input
//             type="text"
//             name="agreementnumber"
//             value={formData.agreementnumber}
//             onChange={handleChange}
//             placeholder="Enter agreement number"
//             className="w-full border rounded-lg px-4 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-bronze"
//           />
//         </div>



//         <div>
//           <label className="block text-sm font-medium text-gray-600">
//             Notes
//           </label>

//           <textarea
//             name="notes"
//             value={formData.notes}
//             onChange={handleChange}
//             rows={4}
//             placeholder="Optional notes about this transaction"
//             className="w-full border rounded-lg px-4 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-bronze"
//           />
//         </div>

//       </div>



//       <div className="flex justify-end pt-6 border-t">

//         <button
//           onClick={handleNext}
//           className="px-6 py-2 bg-bronze text-white rounded-lg hover:opacity-90"
//         >
//           Next: Add Parties
//         </button>

//       </div>

//     </div>
//   );
// }