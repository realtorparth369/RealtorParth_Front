import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Archive,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Users,
  CalendarDays,
  Building2,
} from "lucide-react";
import toast from "react-hot-toast";

interface Transaction {
  id: string;
  name: string;
  property: string;
  status: string;
  createdAt: string;

  // Progress
  progress: number;
  completedSteps: number;
  totalSteps: number;
  totalParties: number;
  completedParties: number;
}

interface Party {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  licenseImage?: string;
  passportImage?: string;
}

interface PartyProgress {
  completed: number;
  total: number;
  percent: number;
  steps: boolean[];
}

interface TransactionProgressResult {
  progress: number;
  completedSteps: number;
  totalSteps: number;
  totalParties: number;
  completedParties: number;
  isComplete: boolean;
}

const PARTY_STEPS = [
  "Upload Docs",
  "Fintrac",
  "Politically Exposed",
  "CRG",
  "Documents",
];

const TOTAL_STEPS = PARTY_STEPS.length;

/**
 * IMPORTANT:
 * Change this only if your AddParties route is different.
 */
const PARTIES_ROUTE = "/admin/transactions/parties";

const CREATE_TRANSACTION_ROUTE = "/admin/transactions/create";
const ARCHIVED_ROUTE = "/admin/transactions/archived";

export default function TransactionsList() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [loadingProgress, setLoadingProgress] = useState<
    Record<string, boolean>
  >({});

  const user = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("transactionUser") || "{}"
      );
    } catch {
      return {};
    }
  })();

  // ============================================================
  // OPEN EXISTING TRANSACTION
  // ============================================================

  const openTransaction = (id: string) => {
    /**
     * Save transaction ID so AddParties can load:
     *
     * localStorage.getItem("currentTransactionId")
     */
    localStorage.setItem("currentTransactionId", id);

    /**
     * Existing transaction:
     * directly go to Parties list.
     */
    navigate(PARTIES_ROUTE);
  };

  // ============================================================
  // CREATE NEW TRANSACTION
  // ============================================================

  const createTransaction = () => {
    localStorage.removeItem("currentTransactionId");
    navigate(CREATE_TRANSACTION_ROUTE);
  };

  // ============================================================
  // GET PARTY PROGRESS
  // ============================================================

  const getPartyProgress = async (
    party: Party
  ): Promise<PartyProgress> => {
    if (!party._id) {
      return {
        completed: 0,
        total: TOTAL_STEPS,
        percent: 0,
        steps: Array(TOTAL_STEPS).fill(false),
      };
    }

    try {
      const [
        fintracRes,
        pepRes,
        crgRes,
        docsRes,
      ] = await Promise.all([
        fetch(
          `https://realtorparth.ca/api/fintracpdf/fintrac/user/${party._id}`
        ),

        fetch(
          `https://realtorparth.ca/api/fintracpeppdf/pep/user/${party._id}`
        ),

        fetch(
          `https://realtorparth.ca/api/crgpdf/crg/user/${party._id}`
        ),

        fetch(
          `https://realtorparth.ca/api/statuspdf/document-status/pdf/${party._id}`
        ),
      ]);

      const [
        fintracData,
        pepData,
        crgData,
        docsData,
      ] = await Promise.all([
        fintracRes.json(),
        pepRes.json(),
        crgRes.json(),
        docsRes.json(),
      ]);

      // ========================================================
      // DOCUMENT COMPLETION
      // ========================================================

      let docCompletion = 0;

      if (docsData?.data) {
        const d = docsData.data;

        const buyerDocs = [
          d.EBRAA,
          d.EBRATDA,
          d.RPC,
          d.EBRADA,
        ];

        const sellerDocs = [
          d.SCSAAFA,
          d.IDMMGOL,
          d.ESRAA,
        ];

        const buyerCompletion =
          buyerDocs.filter(Boolean).length /
          buyerDocs.length;

        const sellerCompletion =
          sellerDocs.filter(Boolean).length /
          sellerDocs.length;

        if (
          buyerCompletion > 0 ||
          sellerCompletion > 0
        ) {
          docCompletion = Math.max(
            buyerCompletion,
            sellerCompletion
          );
        }
      }

      // ========================================================
      // FIVE PARTY STEPS
      // ========================================================

      const steps = [
        !!(
          party.licenseImage ||
          party.passportImage
        ),

        !!fintracData?.data,

        !!pepData?.data,

        !!crgData?.data,

        docCompletion === 1,
      ];

      const completed =
        steps.filter(Boolean).length;

      const percent = Math.round(
        (completed / TOTAL_STEPS) * 100
      );

      return {
        completed,
        total: TOTAL_STEPS,
        percent,
        steps,
      };
    } catch (error) {
      console.error(
        "Party progress error:",
        error
      );

      return {
        completed: 0,
        total: TOTAL_STEPS,
        percent: 0,
        steps: Array(TOTAL_STEPS).fill(false),
      };
    }
  };

  // ============================================================
  // GET TRANSACTION PROGRESS
  // ============================================================

  const getTransactionProgress = useCallback(async (
    transactionId: string
  ): Promise<TransactionProgressResult> => {
    try {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 15000);

      const res = await fetch(
        `https://realtorparth.ca/api/transactions/parties/${transactionId}/${user.id}`,
        {
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      let data;

      try {
        data = await res.json();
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

      if (
        !data.success ||
        !Array.isArray(data.parties)
      ) {
        return {
          progress: 0,
          completedSteps: 0,
          totalSteps: 0,
          totalParties: 0,
          completedParties: 0,
          isComplete: false,
        };
      }

      const parties: Party[] =
        data.parties;

      // ========================================================
      // NO PARTIES
      // ========================================================

      if (parties.length === 0) {
        return {
          progress: 0,
          completedSteps: 0,
          totalSteps: 0,
          totalParties: 0,
          completedParties: 0,
          isComplete: false,
        };
      }

      // ========================================================
      // GET EVERY PARTY'S PROGRESS
      // ========================================================

      const partyProgress =
        await Promise.all(
          parties.map((party) =>
            getPartyProgress(party)
          )
        );

      // ========================================================
      // TOTAL COMPLETED STEPS
      // ========================================================

      const totalCompletedSteps =
        partyProgress.reduce(
          (sum, item) =>
            sum + item.completed,
          0
        );

      // ========================================================
      // TOTAL POSSIBLE STEPS
      // ========================================================

      const totalPossibleSteps =
        parties.length * TOTAL_STEPS;

      // ========================================================
      // AVERAGE TRANSACTION PROGRESS
      // ========================================================

      const averageProgress =
        totalPossibleSteps > 0
          ? Math.round(
            (totalCompletedSteps /
              totalPossibleSteps) *
            100
          )
          : 0;

      // ========================================================
      // COMPLETED PARTIES
      // ========================================================

      const completedParties =
        partyProgress.filter(
          (item) =>
            item.percent === 100
        ).length;

      // ========================================================
      // TRANSACTION COMPLETED ONLY WHEN
      // EVERY PARTY IS 100%
      // ========================================================

      const isComplete =
        parties.length > 0 &&
        completedParties ===
        parties.length;

      return {
        progress: averageProgress,

        completedSteps:
          totalCompletedSteps,

        totalSteps:
          totalPossibleSteps,

        totalParties:
          parties.length,

        completedParties,

        isComplete,
      };
    } catch (error) {
      console.error(
        "Transaction progress error:",
        error
      );

      return {
        progress: 0,
        completedSteps: 0,
        totalSteps: 0,
        totalParties: 0,
        completedParties: 0,
        isComplete: false,
      };
    }
  }, [user?.id]);

  // ============================================================
  // LOAD TRANSACTIONS
  // ============================================================

  const fetchTransactions = useCallback(async (
    showRefreshToast = false
  ) => {
    if (!user?.id) {
      toast.error(
        "User not found. Please login again."
      );
      setLoading(false);
      return;
    }

    try {
      if (showRefreshToast) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const controller =
        new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 15000);

      const res = await fetch(
        `https://realtorparth.ca/api/transactions/list/${user.id}`,
        {
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      let data;

      try {
        data = await res.json();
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
          "Failed to fetch transactions"
        );
      }

      // ========================================================
      // BASIC TRANSACTION DATA
      // ========================================================

      const mapped: Transaction[] =
        (data.transactions || []).map(
          (tx: any) => ({
            id: tx._id,
            name:
              tx.name ||
              "Untitled Transaction",

            property:
              tx.propertyAddress ||
              "Property address not available",

            /**
             * We initially use In Progress.
             * The actual status is calculated
             * from party progress below.
             */
            status: "In Progress",

            createdAt: tx.createdAt
              ? new Date(
                tx.createdAt
              ).toLocaleDateString(
                "en-CA"
              )
              : "—",

            progress: 0,
            completedSteps: 0,
            totalSteps: 0,
            totalParties: 0,
            completedParties: 0,
          })
        );

      setTransactions(mapped);

      // ========================================================
      // LOAD PROGRESS FOR ALL TRANSACTIONS
      // ========================================================

      await Promise.all(
        mapped.map(
          async (transaction) => {
            setLoadingProgress(
              (prev) => ({
                ...prev,
                [transaction.id]: true,
              })
            );

            const result =
              await getTransactionProgress(
                transaction.id
              );

            setTransactions(
              (prev) =>
                prev.map((tx) => {
                  if (
                    tx.id !==
                    transaction.id
                  ) {
                    return tx;
                  }

                  return {
                    ...tx,

                    progress:
                      result.progress,

                    completedSteps:
                      result.completedSteps,

                    totalSteps:
                      result.totalSteps,

                    totalParties:
                      result.totalParties,

                    completedParties:
                      result.completedParties,

                    /**
                     * IMPORTANT:
                     *
                     * Do not use tx.status here.
                     *
                     * Transaction is Completed
                     * ONLY when every party has
                     * completed all 5 steps.
                     */
                    status:
                      result.isComplete
                        ? "Completed"
                        : "In Progress",
                  };
                })
            );

            setLoadingProgress(
              (prev) => ({
                ...prev,
                [transaction.id]: false,
              })
            );
          }
        )
      );

      if (showRefreshToast) {
        toast.success(
          "Transactions refreshed"
        );
      }
    } catch (err: any) {
      console.error(err);

      if (
        err?.name ===
        "AbortError"
      ) {
        toast.error(
          "Request timed out"
        );
      } else if (
        err?.name ===
        "TypeError"
      ) {
        toast.error(
          "Network error. Please check your connection."
        );
      } else {
        toast.error(
          err?.message ||
          "Failed to load transactions"
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getTransactionProgress, user?.id]);

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // ============================================================
  // ARCHIVE TRANSACTION
  // ============================================================

  const archiveTransaction =
    async (id: string) => {
      if (!user?.id) {
        toast.error(
          "User not found. Please login again."
        );

        return;
      }

      try {
        const controller =
          new AbortController();

        const timeout = setTimeout(() => {
          controller.abort();
        }, 10000);

        const res = await fetch(
          `https://realtorparth.ca/api/transactions/archive/${id}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              userId: user.id,
            }),

            signal: controller.signal,
          }
        );

        clearTimeout(timeout);

        let data;

        try {
          data = await res.json();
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
            "Failed to archive transaction"
          );
        }

        setTransactions(
          (prev) =>
            prev.filter(
              (tx) =>
                tx.id !== id
            )
        );

        toast.success(
          "Transaction archived successfully"
        );
      } catch (err: any) {
        console.error(err);

        if (
          err?.name ===
          "AbortError"
        ) {
          toast.error(
            "Request timed out"
          );
        } else if (
          err?.name ===
          "TypeError"
        ) {
          toast.error(
            "Network error"
          );
        } else {
          toast.error(
            err?.message ||
            "Server error"
          );
        }
      }
    };

  // ============================================================
  // PROGRESS COMPONENT
  // ============================================================

  const TransactionProgress = ({
    transaction,
    compact = false,
  }: {
    transaction: Transaction;
    compact?: boolean;
  }) => {
    const isLoading =
      loadingProgress[
      transaction.id
      ];

    const isCompleted =
      transaction.status ===
      "Completed";

    const hasParties =
      transaction.totalParties > 0;

    return (
      <div
        className={`
          rounded-2xl
          border
          border-gray-200
          bg-gray-50/70
          ${compact ? "p-3" : "p-4"}
        `}
      >
        {/* HEADER */}

        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-gray-800">
              Completion Progress
            </p>

            <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
              {isLoading
                ? "Checking party progress..."
                : hasParties
                  ? `${transaction.completedParties} of ${transaction.totalParties} parties completed`
                  : "No parties added"}
            </p>
          </div>

          <div
            className={`
              text-base sm:text-lg
              font-bold
              whitespace-nowrap
              ${isCompleted
                ? "text-green-600"
                : "text-bronze"
              }
            `}
          >
            {isLoading
              ? "..."
              : `${transaction.progress}%`}
          </div>
        </div>

        {/* PROGRESS BAR */}

        <div className="relative w-full h-2.5 sm:h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`
              absolute
              inset-y-0
              left-0
              rounded-full
              transition-all
              duration-700
              ${isCompleted
                ? "bg-green-500"
                : "bg-gradient-to-r from-bronze to-yellow-500"
              }
            `}
            style={{
              width: `${transaction.progress}%`,
            }}
          />
        </div>

        {/* FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
          <span className="text-[10px] sm:text-[11px] text-gray-400">
            {transaction.completedSteps}{" "}
            /{" "}
            {transaction.totalSteps || "-"}{" "}
            steps
          </span>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-green-600">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Complete
            </span>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // LOADING SKELETON
  // ============================================================

  const LoadingSkeleton = () => {
    return (
      <div className="divide-y divide-gray-100">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="p-4 sm:p-5 lg:p-6 animate-pulse"
          >
            <div className="flex justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-200 rounded-lg w-2/3" />
                <div className="h-4 bg-gray-200 rounded-lg w-4/5" />
              </div>

              <div className="h-7 w-24 bg-gray-200 rounded-full" />
            </div>

            <div className="h-4 bg-gray-200 rounded-lg w-32 mt-4" />

            <div className="h-28 bg-gray-200 rounded-2xl mt-4" />

            <div className="flex gap-3 mt-4">
              <div className="h-11 bg-gray-200 rounded-xl flex-1" />
              <div className="h-11 bg-gray-200 rounded-xl flex-1" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ============================================================
  // EMPTY STATE
  // ============================================================

  const EmptyState = () => {
    return (
      <div className="px-5 sm:px-8 py-16 sm:py-20 text-center">
        <div className="max-w-md mx-auto flex flex-col items-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-bronze/10 flex items-center justify-center mb-5">
            <Building2 className="w-7 h-7 sm:w-8 sm:h-8 text-bronze" />
          </div>

          <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
            No transactions yet
          </h3>

          <p className="text-sm text-gray-400 mt-2 leading-6">
            Create your first real estate
            transaction to get started.
          </p>

          <button
            onClick={createTransaction}
            className="
              mt-5
              inline-flex
              items-center
              justify-center
              gap-2
              bg-bronze
              text-white
              px-5
              py-3
              rounded-xl
              text-sm
              font-semibold
              hover:opacity-90
              active:scale-[0.98]
              transition-all
              shadow-sm
            "
          >
            <Plus className="w-4 h-4" />
            Create Transaction
          </button>
        </div>
      </div>
    );
  };

  // ============================================================
  // STATUS BADGE
  // ============================================================

  const StatusBadge = ({
    status,
  }: {
    status: string;
  }) => {
    const completed =
      status === "Completed";

    return (
      <span
        className={`
          inline-flex
          items-center
          gap-1.5
          px-2.5
          sm:px-3
          py-1.5
          text-[10px]
          sm:text-xs
          font-semibold
          rounded-full
          whitespace-nowrap
          ${completed
            ? "bg-green-100 text-green-700"
            : "bg-yellow-100 text-yellow-700"
          }
        `}
      >
        {completed && (
          <CheckCircle2 className="w-3 h-3" />
        )}

        {status}
      </span>
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="w-full max-w-full space-y-5 sm:space-y-6 lg:space-y-8">
      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="flex flex-col gap-3 sm:gap-4 xl:flex-row xl:items-center xl:justify-between">
        {/* TITLE */}

        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 tracking-tight">
            Transactions
          </h2>

          <p className="text-xs sm:text-sm lg:text-base text-gray-500 mt-1">
            Manage your real estate transactions.
          </p>
        </div>

        {/* ACTIONS */}

        <div className="flex flex-row items-center gap-2 sm:gap-3 w-full xl:w-auto">
          {/* REFRESH */}

          <button
            onClick={() => fetchTransactions(true)}
            disabled={refreshing}
            className="
        flex-1
        sm:flex-none
        inline-flex
        items-center
        justify-center
        gap-1.5
        sm:gap-2
        px-2.5
        sm:px-4
        py-2
        sm:py-3
        border
        border-gray-200
        rounded-lg
        sm:rounded-xl
        text-xs
        sm:text-sm
        font-medium
        bg-white
        text-gray-700
        hover:bg-gray-50
        active:scale-[0.98]
        transition-all
        disabled:opacity-60
        disabled:cursor-not-allowed
        whitespace-nowrap
      "
          >
            <RefreshCw
              className={`
          w-3.5
          h-3.5
          sm:w-4
          sm:h-4
          ${refreshing
                  ? "animate-spin"
                  : ""
                }
        `}
            />

            <span>
              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </span>
          </button>

          {/* ARCHIVED */}

          <button
            onClick={() => navigate(ARCHIVED_ROUTE)}
            className="
        flex-1
        sm:flex-none
        inline-flex
        items-center
        justify-center
        gap-1.5
        sm:gap-2
        px-2.5
        sm:px-4
        py-2
        sm:py-3
        border
        border-gray-200
        rounded-lg
        sm:rounded-xl
        text-xs
        sm:text-sm
        font-medium
        bg-white
        text-gray-700
        hover:bg-gray-50
        active:scale-[0.98]
        transition-all
        whitespace-nowrap
      "
          >
            <Archive className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

            <span className="hidden xs:inline">
              View Archived
            </span>

            <span className="xs:hidden">
              Archived
            </span>
          </button>

          {/* CREATE */}

          <button
            onClick={createTransaction}
            className="
        flex-1
        sm:flex-none
        inline-flex
        items-center
        justify-center
        gap-1.5
        sm:gap-2
        bg-bronze
        text-white
        px-2.5
        sm:px-5
        py-2
        sm:py-3
        rounded-lg
        sm:rounded-xl
        text-xs
        sm:text-sm
        font-semibold
        hover:opacity-90
        active:scale-[0.98]
        transition-all
        shadow-sm
        whitespace-nowrap
      "
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

            <span className="hidden xs:inline">
              Create Transaction
            </span>

            <span className="xs:hidden">
              Create
            </span>
          </button>
        </div>
      </div>

      {/* ======================================================
          TRANSACTIONS CONTAINER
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
          w-full
        "
      >
        {/* ====================================================
            MOBILE / TABLET CARDS
        ===================================================== */}

        <div className="block lg:hidden">
          {loading ? (
            <LoadingSkeleton />
          ) : transactions.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="
                    p-4
                    sm:p-5
                    md:p-6
                    hover:bg-gray-50/40
                    transition-colors
                  "
                >
                  {/* TOP SECTION */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-800 break-words">
                        {tx.name}
                      </h3>

                      <div className="flex items-start gap-2 mt-2">
                        <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                        <p className="text-sm text-gray-500 leading-5 break-words">
                          {tx.property}
                        </p>
                      </div>
                    </div>

                    {/* STATUS */}

                    <div className="shrink-0">
                      <StatusBadge
                        status={tx.status}
                      />
                    </div>
                  </div>

                  {/* DATE */}

                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mt-4">
                    <CalendarDays className="w-4 h-4 shrink-0" />

                    <span>
                      Created:{" "}
                      {tx.createdAt}
                    </span>
                  </div>

                  {/* PARTY COUNT */}

                  {tx.totalParties > 0 && (
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mt-2">
                      <Users className="w-4 h-4 shrink-0" />

                      <span>
                        {tx.completedParties}{" "}
                        of{" "}
                        {tx.totalParties}{" "}
                        parties completed
                      </span>
                    </div>
                  )}

                  {/* PROGRESS */}

                  <div className="mt-4">
                    <TransactionProgress
                      transaction={tx}
                    />
                  </div>

                  {/* ACTIONS */}

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-4">
                    {/* OPEN */}

                    <button
                      onClick={() =>
                        openTransaction(
                          tx.id
                        )
                      }
                      className="
                        min-h-[44px]
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-3
                        sm:px-4
                        py-3
                        border
                        border-gray-200
                        rounded-xl
                        text-sm
                        font-semibold
                        text-gray-700
                        bg-white
                        hover:bg-gray-50
                        active:scale-[0.98]
                        transition-all
                      "
                    >
                      <ExternalLink className="w-4 h-4" />

                      Open
                    </button>

                    {/* ARCHIVE */}

                    <button
                      onClick={() =>
                        archiveTransaction(
                          tx.id
                        )
                      }
                      className="
                        min-h-[44px]
                        inline-flex
                        items-center
                        justify-center
                        gap-2
                        px-3
                        sm:px-4
                        py-3
                        bg-red-500
                        text-white
                        rounded-xl
                        text-sm
                        font-semibold
                        hover:bg-red-600
                        active:scale-[0.98]
                        transition-all
                      "
                    >
                      <Archive className="w-4 h-4" />

                      Archive
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ====================================================
            DESKTOP TABLE
        ===================================================== */}

        <div className="hidden lg:block overflow-x-auto">
          {loading ? (
            <div className="p-6">
              <div className="space-y-5 animate-pulse">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="grid grid-cols-6 gap-6 items-center"
                  >
                    <div className="h-5 bg-gray-200 rounded w-32" />
                    <div className="h-5 bg-gray-200 rounded w-48" />
                    <div className="h-10 bg-gray-200 rounded-xl" />
                    <div className="h-7 bg-gray-200 rounded-full w-24" />
                    <div className="h-5 bg-gray-200 rounded w-24" />
                    <div className="h-10 bg-gray-200 rounded-xl w-32" />
                  </div>
                ))}
              </div>
            </div>
          ) : transactions.length === 0 ? (
            <EmptyState />
          ) : (
            <table className="w-full">
              {/* TABLE HEADER */}

              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Transaction
                  </th>

                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Property
                  </th>

                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 min-w-[260px]">
                    Progress
                  </th>

                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Status
                  </th>

                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Created
                  </th>

                  <th className="px-5 xl:px-6 py-5 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* TABLE BODY */}

              <tbody className="divide-y divide-gray-100">
                {transactions.map(
                  (tx) => (
                    <tr
                      key={tx.id}
                      className="
                        hover:bg-gray-50/60
                        transition-colors
                      "
                    >
                      {/* TRANSACTION */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <div className="font-semibold text-gray-800 max-w-[190px] break-words">
                          {tx.name}
                        </div>
                      </td>

                      {/* PROPERTY */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <div className="flex items-start gap-2 max-w-[260px]">
                          <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                          <div className="text-sm text-gray-600 leading-5 break-words">
                            {tx.property}
                          </div>
                        </div>
                      </td>

                      {/* PROGRESS */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <div className="w-full min-w-[220px] max-w-[320px]">
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <span className="text-xs text-gray-500">
                              {tx.totalParties >
                                0
                                ? `${tx.completedParties} / ${tx.totalParties} parties`
                                : "No parties"}
                            </span>

                            <span
                              className={`
                                text-sm
                                font-bold
                                whitespace-nowrap
                                ${tx.status ===
                                  "Completed"
                                  ? "text-green-600"
                                  : "text-bronze"
                                }
                              `}
                            >
                              {loadingProgress[
                                tx.id
                              ]
                                ? "..."
                                : `${tx.progress}%`}
                            </span>
                          </div>

                          <div className="relative w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`
                                absolute
                                inset-y-0
                                left-0
                                rounded-full
                                transition-all
                                duration-700
                                ${tx.status ===
                                  "Completed"
                                  ? "bg-green-500"
                                  : "bg-gradient-to-r from-bronze to-yellow-500"
                                }
                              `}
                              style={{
                                width: `${tx.progress}%`,
                              }}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-1.5">
                            <p className="text-[11px] text-gray-400">
                              {
                                tx.completedSteps
                              }{" "}
                              /{" "}
                              {tx.totalSteps ||
                                "-"}{" "}
                              steps
                            </p>

                            {tx.status ===
                              "Completed" && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                              )}
                          </div>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <StatusBadge
                          status={tx.status}
                        />
                      </td>

                      {/* CREATED */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap">
                          <CalendarDays className="w-4 h-4" />

                          {tx.createdAt}
                        </div>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 xl:px-6 py-5 align-top">
                        <div className="flex items-center gap-2">
                          {/* OPEN */}

                          <button
                            onClick={() =>
                              openTransaction(
                                tx.id
                              )
                            }
                            className="
                              inline-flex
                              items-center
                              justify-center
                              gap-1.5
                              px-3.5
                              py-2.5
                              border
                              border-gray-200
                              rounded-xl
                              text-sm
                              font-semibold
                              text-gray-700
                              hover:bg-gray-50
                              active:scale-[0.98]
                              transition-all
                              whitespace-nowrap
                            "
                          >
                            <ExternalLink className="w-4 h-4" />

                            Open
                          </button>

                          {/* ARCHIVE */}

                          <button
                            onClick={() =>
                              archiveTransaction(
                                tx.id
                              )
                            }
                            className="
                              inline-flex
                              items-center
                              justify-center
                              gap-1.5
                              px-3.5
                              py-2.5
                              bg-red-500
                              text-white
                              rounded-xl
                              text-sm
                              font-semibold
                              hover:bg-red-600
                              active:scale-[0.98]
                              transition-all
                              whitespace-nowrap
                            "
                          >
                            <Archive className="w-4 h-4" />

                            Archive
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ======================================================
          MOBILE STEP LEGEND
      ======================================================= */}

      {transactions.length > 0 && !loading && (
        <div className="hidden sm:block">
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="text-xs font-semibold text-gray-500">
                Party steps:
              </span>

              {PARTY_STEPS.map(
                (step, index) => (
                  <div
                    key={step}
                    className="flex items-center gap-1.5"
                  >
                    <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-[10px] font-bold">
                      {index + 1}
                    </span>

                    <span className="text-xs text-gray-500">
                      {step}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}








































// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Plus } from "lucide-react";
// import toast from "react-hot-toast";

// interface Transaction {
//   id: string;
//   name: string;
//   property: string;
//   status: string;
//   createdAt: string;
// }

// export default function TransactionsList() {
//   const navigate = useNavigate();
//   const [transactions, setTransactions] = useState<Transaction[]>([]);
//   const user = JSON.parse(localStorage.getItem("transactionUser") || "{}");

//   useEffect(() => {
//     if (!user?.id) {
//       toast.error("User not found. Please login again.");
//       return;
//     }

//     const fetchTransactions = async () => {
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 10000);
//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/list/${user.id}`,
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
//           throw new Error("Failed to fetch transactions");
//         }

//         const mapped = data.transactions.map((tx: any) => ({
//           id: tx._id,
//           name: tx.name,
//           property: tx.propertyAddress,
//           status: tx.status,
//           createdAt: new Date(tx.createdAt)
//             .toISOString()
//             .split("T")[0]
//         }));
//         setTransactions(mapped);
//       } catch (err: any) {
//         console.error(err);
//         if (err.name === "AbortError") {
//           toast.error("Request timed out");
//         } else if (err.name === "TypeError") {
//           toast.error("Network error");
//         } else {
//           toast.error(err.message || "Failed to load transactions");
//         }
//       }
//     };
//     fetchTransactions();
//   }, []);

//   const openTransaction = (id: string) => {
//     localStorage.setItem("currentTransactionId", id);
//     navigate("/admin/transactions/create");
//   };

//   const archiveTransaction = async (id: string) => {
//     if (!user?.id) {
//       toast.error("User not found. Please login again.");
//       return;
//     }
//     try {
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 10000);
//       const res = await fetch(
//         `https://realtorparth.ca/api/transactions/archive/${id}`,
//         {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify({
//             userId: user.id
//           }),
//           signal: controller.signal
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
//         throw new Error(data.message || "Failed to archive");
//       }

//       // ✅ remove from UI instantly
//       setTransactions(prev => prev.filter(tx => tx.id !== id));
//       toast.success("Transaction archived ✅");
//     } catch (err: any) {
//       console.error(err);
//       if (err.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (err.name === "TypeError") {
//         toast.error("Network error");
//       } else {
//         toast.error(err.message || "Server error");
//       }
//     }
//   };

//   return (
//   <div className="space-y-6 lg:space-y-8">
//     {/* HEADER */}
//     <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
//       <div className="min-w-0">
//         <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
//           Transactions
//         </h2>

//         <p className="text-sm sm:text-base text-gray-500 mt-1">
//           Manage real estate transactions.
//         </p>
//       </div>

//       {/* ACTION BUTTONS */}
//       <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
//         {/* ARCHIVED */}
//         <button
//           onClick={() =>
//             navigate("/admin/transactions/archived")
//           }
//           className="
//             w-full sm:w-auto
//             px-4 py-3
//             border border-gray-200
//             rounded-xl
//             text-sm font-medium
//             bg-white
//             hover:bg-gray-50
//             transition-all
//             whitespace-nowrap
//           "
//         >
//           View Archived
//         </button>

//         {/* CREATE */}
//         <button
//           onClick={() => {
//             localStorage.removeItem(
//               "currentTransactionId"
//             );

//             navigate(
//               "/admin/transactions/create"
//             );
//           }}
//           className="
//             w-full sm:w-auto
//             flex items-center justify-center gap-2
//             bg-bronze
//             text-white
//             px-5 py-3
//             rounded-xl
//             font-semibold
//             hover:opacity-90
//             transition-all
//             shadow-sm
//             whitespace-nowrap
//           "
//         >
//           <Plus className="w-4 h-4" />
//           Create Transaction
//         </button>
//       </div>
//     </div>

//     {/* TABLE CARD */}
//     <div
//       className="
//         bg-white
//         border border-gray-200
//         rounded-3xl
//         shadow-sm
//         overflow-hidden
//       "
//     >
//       {/* MOBILE CARDS */}
//       <div className="block lg:hidden">
//         {transactions.length === 0 ? (
//           <div className="px-6 py-16 text-center">
//             <div className="flex flex-col items-center gap-3">
//               <p className="text-lg font-semibold text-gray-700">
//                 No transactions yet
//               </p>

//               <p className="text-sm text-gray-400 max-w-sm">
//                 Create your first transaction to get started.
//               </p>

//               <button
//                 onClick={() => {
//                   localStorage.removeItem(
//                     "currentTransactionId"
//                   );

//                   navigate(
//                     "/admin/transactions/create"
//                   );
//                 }}
//                 className="
//                   mt-3
//                   bg-bronze
//                   text-white
//                   px-5 py-3
//                   rounded-xl
//                   font-medium
//                   hover:opacity-90
//                 "
//               >
//                 Create Transaction
//               </button>
//             </div>
//           </div>
//         ) : (
//           <div className="divide-y divide-gray-100">
//             {transactions.map((tx) => (
//               <div
//                 key={tx.id}
//                 className="p-5 space-y-4"
//               >
//                 {/* TOP */}
//                 <div className="flex items-start justify-between gap-3">
//                   <div className="min-w-0">
//                     <h3 className="font-semibold text-gray-800 truncate">
//                       {tx.name}
//                     </h3>

//                     <p className="text-sm text-gray-500 mt-1 break-words">
//                       {tx.property}
//                     </p>
//                   </div>

//                   <span
//                     className={`
//                       px-3 py-1
//                       text-xs font-semibold
//                       rounded-full
//                       whitespace-nowrap
//                       ${
//                         tx.status === "Completed"
//                           ? "bg-green-100 text-green-700"
//                           : "bg-yellow-100 text-yellow-700"
//                       }
//                     `}
//                   >
//                     {tx.status}
//                   </span>
//                 </div>

//                 {/* DATE */}
//                 <div className="text-sm text-gray-500">
//                   Created: {tx.createdAt}
//                 </div>

//                 {/* ACTIONS */}
//                 <div className="flex gap-3">
//                   <button
//                     onClick={() =>
//                       openTransaction(tx.id)
//                     }
//                     className="
//                       flex-1
//                       px-4 py-3
//                       border border-gray-200
//                       rounded-xl
//                       text-sm font-medium
//                       hover:bg-gray-50
//                       transition-all
//                     "
//                   >
//                     Open
//                   </button>

//                   <button
//                     onClick={() =>
//                       archiveTransaction(tx.id)
//                     }
//                     className="
//                       flex-1
//                       px-4 py-3
//                       bg-red-500
//                       text-white
//                       rounded-xl
//                       text-sm font-medium
//                       hover:bg-red-600
//                       transition-all
//                     "
//                   >
//                     Archive
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* DESKTOP TABLE */}
//       <div className="hidden lg:block overflow-x-auto">
//         <table className="w-full min-w-[900px]">
//           <thead className="bg-gray-50 border-b border-gray-100">
//             <tr>
//               <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
//                 Transaction
//               </th>

//               <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
//                 Property
//               </th>

//               <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
//                 Status
//               </th>

//               <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
//                 Created
//               </th>

//               <th className="px-6 py-5 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
//                 Actions
//               </th>
//             </tr>
//           </thead>

//           <tbody className="divide-y divide-gray-100">
//             {transactions.length === 0 ? (
//               <tr>
//                 <td
//                   colSpan={5}
//                   className="py-20 text-center"
//                 >
//                   <div className="flex flex-col items-center gap-3">
//                     <p className="text-xl font-semibold text-gray-700">
//                       No transactions yet
//                     </p>

//                     <p className="text-sm text-gray-400">
//                       Create your first transaction to get started.
//                     </p>

//                     <button
//                       onClick={() => {
//                         localStorage.removeItem(
//                           "currentTransactionId"
//                         );

//                         navigate(
//                           "/admin/transactions/create"
//                         );
//                       }}
//                       className="
//                         mt-3
//                         bg-bronze
//                         text-white
//                         px-5 py-3
//                         rounded-xl
//                         hover:opacity-90
//                       "
//                     >
//                       Create Transaction
//                     </button>
//                   </div>
//                 </td>
//               </tr>
//             ) : (
//               transactions.map((tx) => (
//                 <tr
//                   key={tx.id}
//                   className="hover:bg-gray-50/60 transition-colors"
//                 >
//                   <td className="px-6 py-5">
//                     <div className="font-semibold text-gray-800">
//                       {tx.name}
//                     </div>
//                   </td>

//                   <td className="px-6 py-5">
//                     <div className="text-gray-600 max-w-[320px] break-words">
//                       {tx.property}
//                     </div>
//                   </td>

//                   <td className="px-6 py-5">
//                     <span
//                       className={`
//                         inline-flex
//                         px-3 py-1.5
//                         text-xs font-semibold
//                         rounded-full
//                         ${
//                           tx.status === "Completed"
//                             ? "bg-green-100 text-green-700"
//                             : "bg-yellow-100 text-yellow-700"
//                         }
//                       `}
//                     >
//                       {tx.status}
//                     </span>
//                   </td>

//                   <td className="px-6 py-5 text-gray-500 whitespace-nowrap">
//                     {tx.createdAt}
//                   </td>

//                   <td className="px-6 py-5">
//                     <div className="flex items-center gap-3">
//                       <button
//                         onClick={() =>
//                           openTransaction(tx.id)
//                         }
//                         className="
//                           px-4 py-2.5
//                           border border-gray-200
//                           rounded-xl
//                           text-sm font-medium
//                           hover:bg-gray-50
//                           transition-all
//                         "
//                       >
//                         Open
//                       </button>

//                       <button
//                         onClick={() =>
//                           archiveTransaction(tx.id)
//                         }
//                         className="
//                           px-4 py-2.5
//                           bg-red-500
//                           text-white
//                           rounded-xl
//                           text-sm font-medium
//                           hover:bg-red-600
//                           transition-all
//                         "
//                       >
//                         Archive
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   </div>
// );
// }