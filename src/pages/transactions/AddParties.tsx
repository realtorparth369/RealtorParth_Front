import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Mail,
  Pencil,
  FileText,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

/* =========================================================================
   TYPES
   ========================================================================= */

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
  loading?: boolean;
}

/* =========================================================================
   CONSTANTS
   ========================================================================= */

const PARTY_STEPS = [
  "Upload Docs",
  "Client FINTRAC",
  "Admin FINTRAC",
  "Politically Exposed",
  "CRG",
  "Documents",
];

const TOTAL_STEPS = PARTY_STEPS.length;

const CREATE_TRANSACTION_ROUTE =
  "/admin/transactions/create";

const API_BASE_URL =
  "https://realtorparth.ca";

/* =========================================================================
   API HELPERS
   ========================================================================= */

const apiUrl = (
  endpoint: string
) => {
  if (
    /^https?:\/\//i.test(
      endpoint
    )
  ) {
    return endpoint;
  }

  const base =
    API_BASE_URL.replace(
      /\/+$/,
      ""
    );

  const path =
    endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;

  return `${base}${path}`;
};

/**
 * Safe JSON fetch.
 *
 * Handles:
 * - JSON success responses
 * - JSON error responses
 * - HTML/text error responses
 * - HTTP 4xx/5xx responses
 */
const fetchJson = async <T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<T> => {
  const url =
    apiUrl(endpoint);

  const response =
    await fetch(
      url,
      options
    );

  const contentType =
    response.headers.get(
      "content-type"
    ) || "";

  const responseText =
    await response.text();

  let data: any = null;

  if (
    responseText
  ) {
    try {
      data =
        JSON.parse(
          responseText
        );
    } catch {
      throw new Error(
        `${url} returned HTTP ${response.status} with a non-JSON response: ${responseText.slice(
          0,
          500
        )}`
      );
    }
  }

  if (
    !response.ok
  ) {
    throw new Error(
      data?.message ||
        data?.error ||
        `Request failed with HTTP ${response.status}`
    );
  }

  if (
    responseText &&
    !contentType
      .toLowerCase()
      .includes(
        "application/json"
      )
  ) {
    throw new Error(
      `${url} returned a non-JSON response`
    );
  }

  return data as T;
};

/* =========================================================================
   ENDPOINTS
   ========================================================================= */

const getClientFintracEndpoint =
  (
    partyId: string
  ) =>
    `/api/fintracpdf/fintrac/user/${partyId}`;

const getAdminFintracEndpoint =
  (
    partyId: string
  ) =>
    `/api/fintracpdf/fintrac/admin/${partyId}`;

const getPepEndpoint =
  (
    partyId: string
  ) =>
    `/api/fintracpeppdf/pep/user/${partyId}`;

const getCrgEndpoint =
  (
    partyId: string
  ) =>
    `/api/crgpdf/crg/user/${partyId}`;

const getDocumentsEndpoint =
  (
    partyId: string
  ) =>
    `/api/statuspdf/document-status/pdf/${partyId}`;

/* =========================================================================
   COMPONENT
   ========================================================================= */

export default function AddParties() {
  const navigate =
    useNavigate();

  /* =========================================================================
     USER
     ========================================================================= */

  let user: any = {};

  try {
    user =
      JSON.parse(
        localStorage.getItem(
          "transactionUser"
        ) || "{}"
      );
  } catch {
    user = {};
  }

  /* =========================================================================
     STATE
     ========================================================================= */

  const [
    parties,
    setParties,
  ] = useState<Party[]>([
    {
      name: "",
      email: "",
      phone: "",
      role: "Buyer",
    },
  ]);

  const roles = [
    "Buyer",
    "Seller",
    "Agent",
    "Lawyer",
  ];

  const [
    showEmailModal,
    setShowEmailModal,
  ] = useState(false);

  const [
    emailData,
    setEmailData,
  ] = useState({
    to: [] as string[],
    subject: "",
    message: "",
  });

  const [
    searchEmail,
    setSearchEmail,
  ] = useState("");

  const [
    isFocused,
    setIsFocused,
  ] = useState(false);

  const [
    attachments,
    setAttachments,
  ] = useState<File[]>([]);

  const [
    progressMap,
    setProgressMap,
  ] = useState<
    Record<
      string,
      PartyProgress
    >
  >({});

  const [
    loadingParties,
    setLoadingParties,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    ,
    setRefreshingProgress,
  ] = useState(false);

  const transactionId =
    localStorage.getItem(
      "currentTransactionId"
    );

  /* =========================================================================
     LOAD PARTIES
     ========================================================================= */

  const fetchParties =
    async () => {
      if (
        !transactionId ||
        !user?.id
      ) {
        return;
      }

      try {
        setLoadingParties(
          true
        );

        const controller =
          new AbortController();

        const timeout =
          window.setTimeout(
            () =>
              controller.abort(),
            10000
          );

        try {
          const data =
            await fetchJson(
              `/api/transactions/parties/${transactionId}/${user.id}`,
              {
                signal:
                  controller.signal,
              }
            );

          if (
            data?.success &&
            Array.isArray(
              data.parties
            )
          ) {
            if (
              data.parties.length >
              0
            ) {
              setParties(
                data.parties.map(
                  (
                    p: any
                  ) => ({
                    _id:
                      p._id,
                    name:
                      p.name ||
                      "",
                    email:
                      p.email ||
                      "",
                    phone:
                      p.phone ||
                      "",
                    role:
                      p.role ||
                      "Buyer",
                    licenseImage:
                      p.licenseImage,
                    passportImage:
                      p.passportImage,
                  })
                )
              );
            } else {
              setParties([
                {
                  name: "",
                  email: "",
                  phone: "",
                  role: "Buyer",
                },
              ]);
            }
          }
        } finally {
          window.clearTimeout(
            timeout
          );
        }
      } catch (
        error: any
      ) {
        console.error(
          "Fetch Parties Error:",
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
              "Failed to load parties"
          );
        }
      } finally {
        setLoadingParties(
          false
        );
      }
    };

  /* =========================================================================
     INITIAL LOAD
     ========================================================================= */

  useEffect(() => {
    if (
      !transactionId
    ) {
      toast.error(
        "Transaction not found"
      );

      navigate(
        CREATE_TRANSACTION_ROUTE
      );

      return;
    }

    if (
      !user?.id
    ) {
      toast.error(
        "User not found. Please login again."
      );

      return;
    }

    fetchParties();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================================================================
     FILES
     ========================================================================= */

  const handleFileChange =
    (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {
      const files =
        Array.from(
          e.target.files ||
            []
        );

      setAttachments(
        (
          prev
        ) => [
          ...prev,
          ...files,
        ]
      );

      e.target.value =
        "";
    };

  const removeAttachment =
    (
      index: number
    ) => {
      setAttachments(
        (
          prev
        ) =>
          prev.filter(
            (
              _,
              i
            ) =>
              i !==
              index
          )
      );
    };

  /* =========================================================================
     PARTY CHANGE
     ========================================================================= */

  const handleChange =
    (
      index: number,
      field: keyof Party,
      value: string
    ) => {
      setParties(
        (
          prev
        ) => {
          const updated =
            [
              ...prev,
            ];

          updated[
            index
          ] = {
            ...updated[
              index
            ],
            [field]:
              value,
          };

          return updated;
        }
      );
    };

  /* =========================================================================
     ADD PARTY
     ========================================================================= */

  const addParty =
    () => {
      if (
        parties.length >=
        4
      ) {
        toast.error(
          "Maximum 4 parties allowed"
        );

        return;
      }

      setParties(
        (
          prev
        ) => [
          ...prev,
          {
            name: "",
            email: "",
            phone: "",
            role: "Buyer",
          },
        ]
      );
    };

  /* =========================================================================
     REMOVE PARTY
     ========================================================================= */

  const removeParty =
    async (
      index: number
    ) => {
      const party =
        parties[
          index
        ];

      try {
        if (
          party._id
        ) {
          const controller =
            new AbortController();

          const timeout =
            window.setTimeout(
              () =>
                controller.abort(),
              10000
            );

          try {
            await fetchJson(
              `/api/transactions/parties/${party._id}/${user.id}`,
              {
                method:
                  "DELETE",
                signal:
                  controller.signal,
              }
            );
          } finally {
            window.clearTimeout(
              timeout
            );
          }
        }

        const updated =
          parties.filter(
            (
              _,
              i
            ) =>
              i !==
              index
          );

        setParties(
          updated.length >
            0
            ? updated
            : [
                {
                  name: "",
                  email: "",
                  phone: "",
                  role: "Buyer",
                },
              ]
        );

        setProgressMap(
          {}
        );

        toast.success(
          "Party removed"
        );
      } catch (
        error: any
      ) {
        console.error(
          "Delete Party Error:",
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
              "Failed to delete"
          );
        }
      }
    };

  /* =========================================================================
     SAVE PARTIES
     ========================================================================= */

  const handleNext =
    async () => {
      if (
        parties.some(
          (
            p
          ) =>
            !p.name.trim() ||
            !p.email.trim()
        )
      ) {
        toast.error(
          "Please fill required fields."
        );

        return;
      }

      if (
        !transactionId ||
        !user?.id
      ) {
        toast.error(
          "Transaction not found"
        );

        return;
      }

      try {
        setSaving(
          true
        );

        const controller =
          new AbortController();

        const timeout =
          window.setTimeout(
            () =>
              controller.abort(),
            10000
          );

        try {
          const data =
            await fetchJson(
              "/api/transactions/parties/save",
              {
                method:
                  "POST",

                headers: {
                  "Content-Type":
                    "application/json",
                },

                body:
                  JSON.stringify({
                    transactionId,
                    userId:
                      user.id,
                    parties:
                      parties.map(
                        (
                          p
                        ) => ({
                          _id:
                            p._id,
                          name:
                            p.name,
                          email:
                            p.email,
                          phone:
                            p.phone,
                          role:
                            p.role,
                        })
                      ),
                }),

                signal:
                  controller.signal,
              }
            );

          if (
            !data?.success
          ) {
            throw new Error(
              data?.message ||
                "Failed to save parties"
            );
          }

          toast.success(
            "Parties saved successfully"
          );
        } finally {
          window.clearTimeout(
            timeout
          );
        }

        await fetchParties();
      } catch (
        error: any
      ) {
        console.error(
          "Save Parties Error:",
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
        setSaving(
          false
        );
      }
    };

  /* =========================================================================
     PARTY PROGRESS
     ========================================================================= */

  const getPartyStepStatus =
    async (
      party: Party
    ): Promise<PartyProgress> => {
      if (
        !party._id
      ) {
        return {
          completed: 0,
          total:
            TOTAL_STEPS,
          percent: 0,
          steps:
            Array(
              TOTAL_STEPS
            ).fill(
              false
            ),
        };
      }

      /*
       * IMPORTANT:
       *
       * Promise.all() was the reason one failed
       * progress endpoint made every step return 0.
       *
       * Promise.allSettled() keeps every endpoint
       * independent.
       */

      const results =
        await Promise.allSettled(
          [
            fetchJson(
              getClientFintracEndpoint(
                party._id
              )
            ),

            fetchJson(
              getAdminFintracEndpoint(
                party._id
              )
            ),

            fetchJson(
              getPepEndpoint(
                party._id
              )
            ),

            fetchJson(
              getCrgEndpoint(
                party._id
              )
            ),

            fetchJson(
              getDocumentsEndpoint(
                party._id
              )
            ),
          ]
        );

      const [
        clientResult,
        adminResult,
        pepResult,
        crgResult,
        docsResult,
      ] =
        results;

      const clientFintracData =
        clientResult.status ===
        "fulfilled"
          ? clientResult.value
          : null;

      const adminFintracData =
        adminResult.status ===
        "fulfilled"
          ? adminResult.value
          : null;

      const pepData =
        pepResult.status ===
        "fulfilled"
          ? pepResult.value
          : null;

      const crgData =
        crgResult.status ===
        "fulfilled"
          ? crgResult.value
          : null;

      const docsData =
        docsResult.status ===
        "fulfilled"
          ? docsResult.value
          : null;

      const endpointNames = [
        "Client FINTRAC",
        "Admin FINTRAC",
        "Politically Exposed",
        "CRG",
        "Documents",
      ];

      results.forEach(
        (
          result,
          index
        ) => {
          if (
            result.status ===
            "rejected"
          ) {
            console.error(
              `Progress API failed - ${endpointNames[index]}:`,
              result.reason
            );
          }
        }
      );

      /* ================================================================
         DOCUMENT COMPLETION
      ================================================================ */

      let docCompletion =
        0;

      if (
        docsData?.data
      ) {
        const d =
          docsData.data;

        const buyerDocs =
          [
            d.EBRAA,
            d.EBRATDA,
            d.RPC,
            d.EBRADA,
          ];

        const sellerDocs =
          [
            d.SCSAAFA,
            d.IDMMGOL,
            d.ESRAA,
          ];

        const buyerCompletion =
          buyerDocs.length >
          0
            ? buyerDocs.filter(
                Boolean
              ).length /
              buyerDocs.length
            : 0;

        const sellerCompletion =
          sellerDocs.length >
          0
            ? sellerDocs.filter(
                Boolean
              ).length /
              sellerDocs.length
            : 0;

        if (
          buyerCompletion >
            0 ||
          sellerCompletion >
            0
        ) {
          docCompletion =
            Math.max(
              buyerCompletion,
              sellerCompletion
            );
        }
      }

      /* ================================================================
         SIX STEPS
      ================================================================ */

      const steps =
        [
          /*
           * 1. Upload Docs
           */
          !!(
            party.licenseImage ||
            party.passportImage
          ),

          /*
           * 2. Client FINTRAC
           */
          !!(
            clientFintracData?.data
          ),

          /*
           * 3. Admin FINTRAC
           */
          !!(
            adminFintracData?.data
          ),

          /*
           * 4. Politically Exposed
           */
          !!(
            pepData?.data
          ),

          /*
           * 5. CRG
           */
          !!(
            crgData?.data
          ),

          /*
           * 6. Documents
           */
          docCompletion ===
            1,
        ];

      const completed =
        steps.filter(
          Boolean
        ).length;

      const percent =
        Math.round(
          (
            completed /
            TOTAL_STEPS
          ) * 100
        );

      return {
        completed,
        total:
          TOTAL_STEPS,
        percent,
        steps,
      };
    };

  /* =========================================================================
     LOAD ALL PROGRESS
     ========================================================================= */

  const loadAllProgress =
    async () => {
      const validParties =
        parties.filter(
          (
            party
          ) =>
            party._id
        );

      if (
        validParties.length ===
        0
      ) {
        setProgressMap(
          {}
        );

        return;
      }

      try {
        setRefreshingProgress(
          true
        );

        setProgressMap(
          (
            prev
          ) => {
            const next = {
              ...prev,
            };

            validParties.forEach(
              (
                party
              ) => {
                if (
                  !party._id
                ) {
                  return;
                }

                next[
                  party._id
                ] = {
                  completed:
                    prev[
                      party._id
                    ]?.completed ||
                    0,

                  total:
                    TOTAL_STEPS,

                  percent:
                    prev[
                      party._id
                    ]?.percent ||
                    0,

                  steps:
                    prev[
                      party._id
                    ]?.steps ||
                    Array(
                      TOTAL_STEPS
                    ).fill(
                      false
                    ),

                  loading:
                    true,
                };
              }
            );

            return next;
          }
        );

        const results =
          await Promise.all(
            validParties.map(
              async (
                party
              ) => {
                const result =
                  await getPartyStepStatus(
                    party
                  );

                return {
                  id:
                    party._id!,
                  result,
                };
              }
            )
          );

        setProgressMap(
          (
            prev
          ) => {
            const next = {
              ...prev,
            };

            results.forEach(
              ({
                id,
                result,
              }) => {
                next[id] = {
                  ...result,
                  loading:
                    false,
                };
              }
            );

            return next;
          }
        );
      } catch (
        error
      ) {
        console.error(
          "Load progress error:",
          error
        );
      } finally {
        setRefreshingProgress(
          false
        );
      }
    };

  /* =========================================================================
     REFRESH PROGRESS
     ========================================================================= */

  const partyIdsKey =
    parties
      .map(
        (
          party
        ) =>
          party._id
      )
      .join(",");

  useEffect(() => {
    if (
      !parties.length
    ) {
      return;
    }

    const hasSavedParty =
      parties.some(
        (
          party
        ) =>
          party._id
      );

    if (
      !hasSavedParty
    ) {
      return;
    }

    loadAllProgress();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyIdsKey]);

  /* =========================================================================
     EMAIL
     ========================================================================= */

  const handleSendEmail =
    async () => {
      if (
        emailData.to.length ===
        0
      ) {
        toast.error(
          "Please select at least one recipient"
        );

        return;
      }

      try {
        const formData =
          new FormData();

        formData.append(
          "subject",
          emailData.subject
        );

        formData.append(
          "message",
          emailData.message
        );

        formData.append(
          "transactionId",
          transactionId ||
            ""
        );

        emailData.to.forEach(
          (
            email
          ) => {
            formData.append(
              "to",
              email
            );
          }
        );

        attachments.forEach(
          (
            file
          ) => {
            formData.append(
              "attachments",
              file
            );
          }
        );

        const data =
          await fetchJson(
            "/api/transactions/parties/send-email",
            {
              method:
                "POST",
              body:
                formData,
            }
          );

        if (
          !data?.success
        ) {
          throw new Error(
            data?.message ||
              "Failed to send email"
          );
        }

        toast.success(
          "Email sent successfully"
        );

        setShowEmailModal(
          false
        );

        setEmailData({
          to: [],
          subject: "",
          message: "",
        });

        setAttachments(
          []
        );

        setSearchEmail(
          ""
        );
      } catch (
        error: any
      ) {
        console.error(
          "Send Email Error:",
          error
        );

        toast.error(
          error?.message ||
            "Failed to send email"
        );
      }
    };

  /* =========================================================================
     FILTER EMAILS
     ========================================================================= */

  const filteredParties =
    parties.filter(
      (
        p
      ) => {
        if (
          !searchEmail
        ) {
          return true;
        }

        const search =
          searchEmail.toLowerCase();

        return (
          p.email
            .toLowerCase()
            .includes(
              search
            ) ||
          p.name
            .toLowerCase()
            .includes(
              search
            )
        );
      }
    );

  /* =========================================================================
     EDIT TRANSACTION
     ========================================================================= */

  const editTransaction =
    () => {
      if (
        !transactionId
      ) {
        toast.error(
          "Transaction not found"
        );

        return;
      }

      localStorage.setItem(
        "currentTransactionId",
        transactionId
      );

      navigate(
        CREATE_TRANSACTION_ROUTE
      );
    };

  /* =========================================================================
     PROGRESS UI
     ========================================================================= */

  const renderProgress =
    (
      party: Party
    ) => {
      const progress =
        party._id
          ? progressMap[
              party._id
            ]
          : undefined;

      const currentProgress =
        progress || {
          completed: 0,
          total:
            TOTAL_STEPS,
          percent: 0,
          steps:
            Array(
              TOTAL_STEPS
            ).fill(
              false
            ),
          loading:
            false,
        };

      return (
        <div
          className="
            mt-6
            sm:mt-8
            border
            border-gray-200
            rounded-2xl
            sm:rounded-3xl
            p-4
            sm:p-6
            lg:p-7
            bg-gray-50/50
          "
        >
          <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    currentProgress.percent ===
                    100
                      ? "text-green-500"
                      : "text-bronze"
                  }`}
                />

                <p className="text-sm sm:text-base font-semibold text-gray-800">
                  Completion Progress
                </p>
              </div>

              <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
                {currentProgress.loading
                  ? "Checking forms..."
                  : `${currentProgress.completed} of ${TOTAL_STEPS} steps completed`}
              </p>
            </div>

            <div
              className={`text-lg sm:text-xl font-bold whitespace-nowrap ${
                currentProgress.percent ===
                100
                  ? "text-green-600"
                  : "text-bronze"
              }`}
            >
              {currentProgress.loading
                ? "..."
                : `${currentProgress.percent}%`}
            </div>
          </div>

          <div className="relative w-full h-2.5 sm:h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ${
                currentProgress.percent ===
                100
                  ? "bg-green-500"
                  : "bg-gradient-to-r from-bronze to-yellow-500"
              }`}
              style={{
                width: `${currentProgress.percent}%`,
              }}
            />
          </div>

          <div className="mt-6 sm:mt-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
              {PARTY_STEPS.map(
                (
                  step,
                  i
                ) => {
                  const isDone =
                    !!currentProgress
                      .steps?.[
                      i
                    ];

                  const isCurrent =
                    !isDone &&
                    i ===
                      currentProgress.completed;

                  return (
                    <div
                      key={
                        step
                      }
                      className="
                        flex
                        flex-col
                        items-center
                        text-center
                        min-w-0
                      "
                    >
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all shrink-0 ${
                          isDone
                            ? "bg-green-500 text-white"
                            : isCurrent
                            ? "bg-yellow-400 text-white animate-pulse"
                            : "bg-white border border-gray-300 text-gray-400"
                        }`}
                      >
                        {isDone
                          ? "✓"
                          : i +
                            1}
                      </div>

                      <span
                        className={`mt-2.5 sm:mt-3 text-[10px] sm:text-xs font-medium leading-4 ${
                          isDone
                            ? "text-green-600"
                            : isCurrent
                            ? "text-yellow-600"
                            : "text-gray-400"
                        }`}
                      >
                        {
                          step
                        }
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    currentProgress
                      .steps?.[
                      1
                    ]
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />

                <span className="text-[11px] sm:text-xs text-gray-500">
                  Client FINTRAC
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    currentProgress
                      .steps?.[
                      2
                    ]
                      ? "bg-green-500"
                      : "bg-gray-300"
                  }`}
                />

                <span className="text-[11px] sm:text-xs text-gray-500">
                  Admin FINTRAC
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    };

  /* =========================================================================
     RENDER
     ========================================================================= */

  return (
    <div className="w-full max-w-full space-y-5 sm:space-y-6 lg:space-y-8">
      {/* HEADER */}

      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 tracking-tight">
            Add Parties
          </h2>

          <p className="text-xs sm:text-sm lg:text-base text-gray-500 mt-1.5">
            Add and manage up to 4 parties
            for this transaction.
          </p>
        </div>

        <div className="flex flex-row items-center gap-2 sm:gap-3 w-full xl:w-auto">
          <button
            onClick={
              editTransaction
            }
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
            <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

            <span className="hidden sm:inline">
              Edit Transaction
            </span>

            <span className="sm:hidden">
              Edit
            </span>
          </button>

          <button
            onClick={() =>
              setShowEmailModal(
                true
              )
            }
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
              hover:bg-bronze-dark
              active:scale-[0.98]
              transition-all
              shadow-sm
              whitespace-nowrap
            "
          >
            <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

            <span className="hidden sm:inline">
              Send Email
            </span>

            <span className="sm:hidden">
              Email
            </span>
          </button>
        </div>
      </div>

      {/* PARTY LIST */}

      <div className="space-y-5 sm:space-y-6">
        {loadingParties ? (
          <>
            {[1, 2].map(
              (
                item
              ) => (
                <div
                  key={
                    item
                  }
                  className="
                    bg-white
                    border
                    border-gray-200
                    rounded-2xl
                    sm:rounded-3xl
                    shadow-sm
                    p-5
                    sm:p-7
                    animate-pulse
                  "
                >
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gray-200" />

                    <div className="flex-1 space-y-3">
                      <div className="h-5 bg-gray-200 rounded-lg w-32" />

                      <div className="h-4 bg-gray-200 rounded-lg w-48" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
                    <div className="h-12 bg-gray-200 rounded-2xl" />
                    <div className="h-12 bg-gray-200 rounded-2xl" />
                    <div className="h-12 bg-gray-200 rounded-2xl" />
                    <div className="h-12 bg-gray-200 rounded-2xl" />
                  </div>
                </div>
              )
            )}
          </>
        ) : (
          parties.map(
            (
              party,
              index
            ) => (
              <div
                key={
                  party._id ||
                  `new-${index}`
                }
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
                {/* PARTY HEADER */}

                <div
                  className="
                    px-4
                    sm:px-6
                    lg:px-7
                    py-4
                    sm:py-5
                    border-b
                    border-gray-100
                    flex
                    flex-col
                    md:flex-row
                    md:items-center
                    md:justify-between
                    gap-4
                  "
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="
                        w-10
                        h-10
                        sm:w-12
                        sm:h-12
                        rounded-xl
                        sm:rounded-2xl
                        bg-bronze/10
                        flex
                        items-center
                        justify-center
                        text-bronze
                        font-bold
                        shrink-0
                      "
                    >
                      {
                        index +
                        1
                      }
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                        Party{" "}
                        {
                          index +
                          1
                        }
                      </h3>

                      <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                        {
                          party.role ||
                          "Buyer/Seller"
                        }{" "}
                        information
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {party._id && (
                      <button
                        onClick={() =>
                          navigate(
                            `/admin/transactions/partypdfdata/${party._id}`
                          )
                        }
                        className="
                          flex-1
                          md:flex-none
                          inline-flex
                          items-center
                          justify-center
                          gap-1.5
                          px-3
                          sm:px-4
                          py-2.5
                          rounded-xl
                          border
                          border-gray-200
                          text-xs
                          sm:text-sm
                          font-medium
                          text-gray-700
                          hover:bg-gray-50
                          active:scale-[0.98]
                          transition-all
                        "
                      >
                        <FileText className="w-4 h-4" />

                        See Docs
                      </button>
                    )}

                    {parties.length >
                      1 && (
                      <button
                        onClick={() =>
                          removeParty(
                            index
                          )
                        }
                        className="
                          w-10
                          h-10
                          sm:w-11
                          sm:h-11
                          rounded-xl
                          bg-red-50
                          hover:bg-red-100
                          text-red-500
                          flex
                          items-center
                          justify-center
                          transition-all
                          shrink-0
                        "
                        aria-label="Remove party"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* FORM */}

                <div className="p-4 sm:p-6 lg:p-7">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label className="text-xs sm:text-sm font-medium text-gray-600">
                        Full Name *
                      </label>

                      <input
                        type="text"
                        value={
                          party.name
                        }
                        onChange={(
                          e
                        ) =>
                          handleChange(
                            index,
                            "name",
                            e.target
                              .value
                          )
                        }
                        placeholder="Enter full name"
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
                          focus:outline-none
                          focus:ring-2
                          focus:ring-bronze/30
                          focus:border-bronze/30
                          transition-all
                        "
                      />
                    </div>

                    <div>
                      <label className="text-xs sm:text-sm font-medium text-gray-600">
                        Email *
                      </label>

                      <input
                        type="email"
                        value={
                          party.email
                        }
                        onChange={(
                          e
                        ) =>
                          handleChange(
                            index,
                            "email",
                            e.target
                              .value
                          )
                        }
                        placeholder="Enter email address"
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
                          focus:outline-none
                          focus:ring-2
                          focus:ring-bronze/30
                          focus:border-bronze/30
                          transition-all
                        "
                      />
                    </div>

                    <div>
                      <label className="text-xs sm:text-sm font-medium text-gray-600">
                        Phone
                      </label>

                      <input
                        type="text"
                        value={
                          party.phone
                        }
                        onChange={(
                          e
                        ) =>
                          handleChange(
                            index,
                            "phone",
                            e.target
                              .value
                          )
                        }
                        placeholder="Enter phone number"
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
                          focus:outline-none
                          focus:ring-2
                          focus:ring-bronze/30
                          focus:border-bronze/30
                          transition-all
                        "
                      />
                    </div>

                    <div>
                      <label className="text-xs sm:text-sm font-medium text-gray-600">
                        Role
                      </label>

                      <select
                        value={
                          party.role
                        }
                        onChange={(
                          e
                        ) =>
                          handleChange(
                            index,
                            "role",
                            e.target
                              .value
                          )
                        }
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
                          bg-white
                          focus:outline-none
                          focus:ring-2
                          focus:ring-bronze/30
                          focus:border-bronze/30
                          transition-all
                        "
                      >
                        {roles.map(
                          (
                            role
                          ) => (
                            <option
                              key={
                                role
                              }
                              value={
                                role
                              }
                            >
                              {
                                role
                              }
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  {/* DOCUMENTS */}

                  {(party.licenseImage ||
                    party.passportImage) && (
                    <div className="mt-6 sm:mt-8">
                      <div className="flex items-center gap-2 mb-3 sm:mb-4">
                        <FileText className="w-4 h-4 text-bronze" />

                        <p className="text-sm font-semibold text-gray-700">
                          Uploaded Documents
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {party.licenseImage && (
                          <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-3 border border-gray-100">
                            <p className="text-xs font-medium text-gray-500 mb-2">
                              Driving License
                            </p>

                            <img
                              src={
                                party.licenseImage
                              }
                              alt="Driving License"
                              className="
                                w-full
                                h-40
                                sm:h-48
                                object-cover
                                rounded-xl
                                border
                                border-gray-200
                              "
                            />
                          </div>
                        )}

                        {party.passportImage && (
                          <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-3 border border-gray-100">
                            <p className="text-xs font-medium text-gray-500 mb-2">
                              Passport
                            </p>

                            <img
                              src={
                                party.passportImage
                              }
                              alt="Passport"
                              className="
                                w-full
                                h-40
                                sm:h-48
                                object-cover
                                rounded-xl
                                border
                                border-gray-200
                              "
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* PROGRESS */}

                  {renderProgress(
                    party
                  )}
                </div>
              </div>
            )
          )
        )}
      </div>

      {/* ADD PARTY */}

      {parties.length <
        4 && (
        <button
          onClick={
            addParty
          }
          className="
            w-full
            sm:w-auto
            inline-flex
            items-center
            justify-center
            gap-2
            px-4
            sm:px-5
            py-3
            sm:py-3.5
            rounded-xl
            sm:rounded-2xl
            border
            border-dashed
            border-bronze
            text-bronze
            hover:bg-bronze/5
            active:scale-[0.98]
            transition-all
            text-sm
            font-semibold
          "
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />

          Add Party
        </button>
      )}

      {/* FOOTER ACTIONS */}

      <div
        className="
          pt-5
          sm:pt-6
          border-t
          border-gray-200
          flex
          flex-col
          sm:flex-row
          sm:justify-end
          gap-2.5
          sm:gap-3
        "
      >
        <button
          onClick={
            editTransaction
          }
          className="
            w-full
            sm:w-auto
            inline-flex
            items-center
            justify-center
            gap-2
            px-4
            sm:px-6
            py-2.5
            sm:py-3
            border
            border-gray-200
            rounded-xl
            sm:rounded-2xl
            text-sm
            text-gray-600
            font-medium
            hover:bg-gray-50
            active:scale-[0.98]
            transition-all
          "
        >
          <Pencil className="w-4 h-4" />

          Edit Transaction
        </button>

        <button
          onClick={
            handleNext
          }
          disabled={
            saving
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
          {saving ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />

              Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />

              Save Parties
            </>
          )}
        </button>
      </div>

      {/* EMAIL MODAL */}

      {showEmailModal && (
        <div
          className="
            fixed
            inset-0
            z-50
            bg-black/50
            backdrop-blur-sm
            p-3
            sm:p-4
            overflow-y-auto
          "
        >
          <div
            className="
              min-h-full
              flex
              items-center
              justify-center
            "
          >
            <div
              className="
                bg-white
                w-full
                max-w-3xl
                rounded-2xl
                sm:rounded-3xl
                shadow-2xl
                overflow-hidden
              "
            >
              {/* MODAL HEADER */}

              <div
                className="
                  px-4
                  sm:px-6
                  lg:px-8
                  py-4
                  sm:py-5
                  border-b
                  border-gray-100
                  flex
                  items-center
                  justify-between
                  gap-4
                "
              >
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    New Message
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Send email to selected
                    parties
                  </p>
                </div>

                <button
                  onClick={() =>
                    setShowEmailModal(
                      false
                    )
                  }
                  className="
                    w-9
                    h-9
                    sm:w-10
                    sm:h-10
                    rounded-xl
                    hover:bg-gray-100
                    flex
                    items-center
                    justify-center
                    transition-all
                    shrink-0
                  "
                  aria-label="Close"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* MODAL BODY */}

              <div className="p-4 sm:p-6 lg:p-8 space-y-5">
                {/* TO */}

                <div className="relative">
                  <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
                    To
                  </label>

                  <div
                    className="
                      border
                      border-gray-200
                      rounded-xl
                      sm:rounded-2xl
                      p-2.5
                      sm:p-3
                      flex
                      flex-wrap
                      gap-2
                      min-h-[52px]
                    "
                  >
                    {emailData.to.map(
                      (
                        email,
                        i
                      ) => (
                        <div
                          key={`${email}-${i}`}
                          className="
                            bg-bronze/10
                            text-bronze
                            px-2.5
                            sm:px-3
                            py-1.5
                            rounded-lg
                            sm:rounded-xl
                            text-xs
                            sm:text-sm
                            flex
                            items-center
                            gap-2
                            max-w-full
                          "
                        >
                          <span className="truncate max-w-[180px] sm:max-w-none">
                            {
                              email
                            }
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setEmailData(
                                (
                                  prev
                                ) => ({
                                  ...prev,
                                  to: prev.to.filter(
                                    (
                                      e
                                    ) =>
                                      e !==
                                      email
                                  ),
                                })
                              )
                            }
                            className="shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )
                    )}

                    <input
                      type="text"
                      value={
                        searchEmail
                      }
                      onChange={(
                        e
                      ) =>
                        setSearchEmail(
                          e.target
                            .value
                        )
                      }
                      onFocus={() =>
                        setIsFocused(
                          true
                        )
                      }
                      onBlur={() =>
                        window.setTimeout(
                          () =>
                            setIsFocused(
                              false
                            ),
                          150
                        )
                      }
                      placeholder="Select recipients..."
                      className="
                        flex-1
                        min-w-[140px]
                        outline-none
                        text-sm
                        py-1
                        bg-transparent
                      "
                    />
                  </div>

                  {/* RECIPIENT DROPDOWN */}

                  {isFocused && (
                    <div
                      className="
                        absolute
                        z-50
                        w-full
                        mt-2
                        bg-white
                        border
                        border-gray-200
                        rounded-xl
                        sm:rounded-2xl
                        shadow-xl
                        max-h-60
                        overflow-y-auto
                      "
                    >
                      {filteredParties.filter(
                        (
                          p
                        ) =>
                          !emailData.to.includes(
                            p.email
                          )
                      ).length ===
                        0 && (
                        <div className="px-4 py-3 text-sm text-gray-400">
                          No results
                          found
                        </div>
                      )}

                      {filteredParties
                        .filter(
                          (
                            p
                          ) =>
                            !emailData.to.includes(
                              p.email
                            )
                        )
                        .map(
                          (
                            p,
                            i
                          ) => (
                            <button
                              type="button"
                              key={
                                p._id ||
                                i
                              }
                              onMouseDown={(
                                e
                              ) =>
                                e.preventDefault()
                              }
                              onClick={() => {
                                if (
                                  !p.email
                                ) {
                                  return;
                                }

                                setEmailData(
                                  (
                                    prev
                                  ) => ({
                                    ...prev,
                                    to: [
                                      ...prev.to,
                                      p.email,
                                    ],
                                  })
                                );

                                setSearchEmail(
                                  ""
                                );
                              }}
                              className="
                                w-full
                                px-4
                                py-3
                                hover:bg-gray-50
                                cursor-pointer
                                flex
                                items-center
                                justify-between
                                gap-3
                                text-left
                              "
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-gray-700 truncate">
                                  {p.name ||
                                    "Unnamed"}
                                </p>

                                <p className="text-xs text-gray-400 truncate">
                                  {
                                    p.email
                                  }
                                </p>
                              </div>

                              <span className="text-[10px] sm:text-xs text-gray-400 whitespace-nowrap">
                                {
                                  p.role
                                }
                              </span>
                            </button>
                          )
                        )}
                    </div>
                  )}
                </div>

                {/* SUBJECT */}

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
                    Subject
                  </label>

                  <input
                    type="text"
                    placeholder="Enter subject..."
                    value={
                      emailData.subject
                    }
                    onChange={(
                      e
                    ) =>
                      setEmailData(
                        (
                          prev
                        ) => ({
                          ...prev,
                          subject:
                            e.target
                              .value,
                        })
                      )
                    }
                    className="
                      w-full
                      border
                      border-gray-200
                      rounded-xl
                      sm:rounded-2xl
                      px-3.5
                      sm:px-4
                      py-2.5
                      sm:py-3
                      text-sm
                      focus:outline-none
                      focus:ring-2
                      focus:ring-bronze/30
                    "
                  />
                </div>

                {/* MESSAGE */}

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
                    Message
                  </label>

                  <textarea
                    placeholder="Write your message..."
                    value={
                      emailData.message
                    }
                    onChange={(
                      e
                    ) =>
                      setEmailData(
                        (
                          prev
                        ) => ({
                          ...prev,
                          message:
                            e.target
                              .value,
                        })
                      )
                    }
                    rows={6}
                    className="
                      w-full
                      border
                      border-gray-200
                      rounded-xl
                      sm:rounded-2xl
                      px-3.5
                      sm:px-4
                      py-2.5
                      sm:py-3
                      text-sm
                      resize-none
                      focus:outline-none
                      focus:ring-2
                      focus:ring-bronze/30
                    "
                  />
                </div>

                {/* ATTACHMENTS */}

                <div>
                  <label className="text-xs sm:text-sm font-medium text-gray-600 mb-3 block">
                    Attachments
                  </label>

                  <label
                    className="
                      inline-flex
                      items-center
                      gap-2
                      px-3.5
                      sm:px-4
                      py-2.5
                      sm:py-3
                      border
                      border-gray-200
                      rounded-xl
                      sm:rounded-2xl
                      cursor-pointer
                      hover:bg-gray-50
                      text-xs
                      sm:text-sm
                      font-medium
                      transition-all
                    "
                  >
                    📎 Add Files

                    <input
                      type="file"
                      multiple
                      onChange={
                        handleFileChange
                      }
                      className="hidden"
                    />
                  </label>

                  {attachments.length >
                    0 && (
                    <div className="mt-4 space-y-2">
                      {attachments.map(
                        (
                          file,
                          index
                        ) => (
                          <div
                            key={`${file.name}-${index}`}
                            className="
                              flex
                              items-center
                              justify-between
                              gap-3
                              bg-gray-50
                              border
                              border-gray-100
                              px-3
                              sm:px-4
                              py-2.5
                              sm:py-3
                              rounded-xl
                              sm:rounded-2xl
                            "
                          >
                            <span className="truncate text-xs sm:text-sm text-gray-700">
                              {
                                file.name
                              }
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                removeAttachment(
                                  index
                                )
                              }
                              className="
                                text-red-500
                                hover:text-red-700
                                shrink-0
                              "
                              aria-label="Remove attachment"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* MODAL FOOTER */}

              <div
                className="
                  px-4
                  sm:px-6
                  lg:px-8
                  py-4
                  sm:py-5
                  border-t
                  border-gray-100
                  flex
                  flex-col-reverse
                  sm:flex-row
                  justify-end
                  gap-2.5
                  sm:gap-3
                "
              >
                <button
                  onClick={() =>
                    setShowEmailModal(
                      false
                    )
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
                    hover:bg-gray-50
                    transition-all
                  "
                >
                  Cancel
                </button>

                <button
                  onClick={
                    handleSendEmail
                  }
                  className="
                    w-full
                    sm:w-auto
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    bg-bronze
                    text-white
                    px-6
                    sm:px-7
                    py-2.5
                    sm:py-3
                    rounded-xl
                    sm:rounded-2xl
                    text-sm
                    font-semibold
                    hover:bg-bronze-dark
                    transition-all
                  "
                >
                  <Mail className="w-4 h-4" />

                  Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

















































// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Plus,
//   Trash2,
//   Mail,
//   Pencil,
//   FileText,
//   CheckCircle2,
//   RefreshCw,
//   UserRound,
//   X,
// } from "lucide-react";
// import toast from "react-hot-toast";

// interface Party {
//   _id?: string;
//   name: string;
//   email: string;
//   phone: string;
//   role: string;
//   licenseImage?: string;
//   passportImage?: string;
// }

// interface PartyProgress {
//   completed: number;
//   total: number;
//   percent: number;
//   steps: boolean[];
//   loading?: boolean;
// }

// const PARTY_STEPS = [
//   "Upload Docs",
//   "Client FINTRAC",
//   "Admin FINTRAC",
//   "Politically Exposed",
//   "CRG",
//   "Documents",
// ];

// const TOTAL_STEPS = PARTY_STEPS.length;

// const CREATE_TRANSACTION_ROUTE =
//   "/admin/transactions/create";

// const PARTIES_ROUTE =
//   "/admin/transactions/parties";

// /*
// |--------------------------------------------------------------------------
// | FINTRAC ENDPOINTS
// |--------------------------------------------------------------------------
// |
// | Client FINTRAC:
// | This is the endpoint you were already using.
// |
// | Admin FINTRAC:
// | Replace ADMIN_FINTRAC_ENDPOINT below if your admin FINTRAC
// | API uses a different URL.
// |
// */

// const getClientFintracEndpoint = (
//   partyId: string
// ) =>
//   `https://realtorparth.ca/api/fintracpdf/fintrac/user/${partyId}`;

// const getAdminFintracEndpoint = (
//   partyId: string
// ) =>
//   `https://realtorparth.ca/api/fintracpdf/fintrac/admin/${partyId}`;

// const getPepEndpoint = (
//   partyId: string
// ) =>
//   `https://realtorparth.ca/api/fintracpeppdf/pep/user/${partyId}`;

// const getCrgEndpoint = (
//   partyId: string
// ) =>
//   `https://realtorparth.ca/api/crgpdf/crg/user/${partyId}`;

// const getDocumentsEndpoint = (
//   partyId: string
// ) =>
//   `https://realtorparth.ca/api/statuspdf/document-status/pdf/${partyId}`;

// export default function AddParties() {
//   const navigate = useNavigate();

//   const user = JSON.parse(
//     localStorage.getItem("transactionUser") || "{}"
//   );

//   const [parties, setParties] =
//     useState<Party[]>([
//       {
//         name: "",
//         email: "",
//         phone: "",
//         role: "Buyer",
//       },
//     ]);

//   const roles = [
//     "Buyer",
//     "Seller",
//     "Agent",
//     "Lawyer",
//   ];

//   const [
//     showEmailModal,
//     setShowEmailModal,
//   ] = useState(false);

//   const [emailData, setEmailData] =
//     useState({
//       to: [] as string[],
//       subject: "",
//       message: "",
//     });

//   const [searchEmail, setSearchEmail] =
//     useState("");

//   const [isFocused, setIsFocused] =
//     useState(false);

//   const [attachments, setAttachments] =
//     useState<File[]>([]);

//   const [progressMap, setProgressMap] =
//     useState<
//       Record<string, PartyProgress>
//     >({});

//   const [loadingParties, setLoadingParties] =
//     useState(false);

//   const [saving, setSaving] =
//     useState(false);

//   const [refreshingProgress, setRefreshingProgress] =
//     useState(false);

//   const transactionId =
//     localStorage.getItem(
//       "currentTransactionId"
//     );

//   // ============================================================
//   // LOAD PARTIES
//   // ============================================================

//   const fetchParties = async () => {
//     if (!transactionId || !user?.id) {
//       return;
//     }

//     try {
//       setLoadingParties(true);

//       const controller =
//         new AbortController();

//       const timeout = setTimeout(() => {
//         controller.abort();
//       }, 10000);

//       const res = await fetch(
//         `https://realtorparth.ca/api/transactions/parties/${transactionId}/${user.id}`,
//         {
//           signal: controller.signal,
//         }
//       );

//       clearTimeout(timeout);

//       let data;

//       try {
//         data = await res.json();
//       } catch {
//         throw new Error(
//           "Invalid server response"
//         );
//       }

//       if (!res.ok) {
//         throw new Error(
//           data?.message ||
//             `Error ${res.status}`
//         );
//       }

//       if (
//         data.success &&
//         Array.isArray(data.parties)
//       ) {
//         if (data.parties.length > 0) {
//           setParties(
//             data.parties.map(
//               (p: any) => ({
//                 _id: p._id,
//                 name: p.name || "",
//                 email: p.email || "",
//                 phone: p.phone || "",
//                 role:
//                   p.role || "Buyer",
//                 licenseImage:
//                   p.licenseImage,
//                 passportImage:
//                   p.passportImage,
//               })
//             )
//           );
//         } else {
//           setParties([
//             {
//               name: "",
//               email: "",
//               phone: "",
//               role: "Buyer",
//             },
//           ]);
//         }
//       }
//     } catch (error: any) {
//       console.error(
//         "Fetch Parties Error:",
//         error
//       );

//       if (
//         error?.name ===
//         "AbortError"
//       ) {
//         toast.error(
//           "Request timed out"
//         );
//       } else if (
//         error?.name ===
//         "TypeError"
//       ) {
//         toast.error(
//           "Server down or network error"
//         );
//       } else {
//         toast.error(
//           error?.message ||
//             "Failed to load parties"
//         );
//       }
//     } finally {
//       setLoadingParties(false);
//     }
//   };

//   // ============================================================
//   // INITIAL LOAD
//   // ============================================================

//   useEffect(() => {
//     if (!transactionId) {
//       toast.error(
//         "Transaction not found"
//       );

//       navigate(
//         CREATE_TRANSACTION_ROUTE
//       );

//       return;
//     }

//     if (!user?.id) {
//       toast.error(
//         "User not found. Please login again."
//       );

//       return;
//     }

//     fetchParties();
//   }, []);

//   // ============================================================
//   // FILES
//   // ============================================================

//   const handleFileChange = (
//     e: React.ChangeEvent<HTMLInputElement>
//   ) => {
//     const files = Array.from(
//       e.target.files || []
//     );

//     setAttachments((prev) => [
//       ...prev,
//       ...files,
//     ]);

//     e.target.value = "";
//   };

//   const removeAttachment = (
//     index: number
//   ) => {
//     setAttachments((prev) =>
//       prev.filter(
//         (_, i) => i !== index
//       )
//     );
//   };

//   // ============================================================
//   // PARTY CHANGE
//   // ============================================================

//   const handleChange = (
//     index: number,
//     field: keyof Party,
//     value: string
//   ) => {
//     setParties((prev) => {
//       const updated = [...prev];

//       updated[index] = {
//         ...updated[index],
//         [field]: value,
//       };

//       return updated;
//     });
//   };

//   // ============================================================
//   // ADD PARTY
//   // ============================================================

//   const addParty = () => {
//     if (parties.length >= 4) {
//       toast.error(
//         "Maximum 4 parties allowed"
//       );

//       return;
//     }

//     setParties((prev) => [
//       ...prev,
//       {
//         name: "",
//         email: "",
//         phone: "",
//         role: "Buyer",
//       },
//     ]);
//   };

//   // ============================================================
//   // REMOVE PARTY
//   // ============================================================

//   const removeParty = async (
//     index: number
//   ) => {
//     const party = parties[index];

//     try {
//       if (party._id) {
//         const controller =
//           new AbortController();

//         const timeout = setTimeout(
//           () => controller.abort(),
//           10000
//         );

//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/parties/${party._id}/${user.id}`,
//           {
//             method: "DELETE",
//             signal: controller.signal,
//           }
//         );

//         clearTimeout(timeout);

//         let data;

//         try {
//           data = await res.json();
//         } catch {
//           throw new Error(
//             "Invalid server response"
//           );
//         }

//         if (
//           !res.ok ||
//           !data.success
//         ) {
//           throw new Error(
//             data?.message ||
//               "Failed to delete party"
//           );
//         }
//       }

//       const updated =
//         parties.filter(
//           (_, i) => i !== index
//         );

//       setParties(
//         updated.length > 0
//           ? updated
//           : [
//               {
//                 name: "",
//                 email: "",
//                 phone: "",
//                 role: "Buyer",
//               },
//             ]
//       );

//       setProgressMap({});

//       toast.success(
//         "Party removed"
//       );
//     } catch (error: any) {
//       console.error(
//         "Delete Party Error:",
//         error
//       );

//       if (
//         error?.name ===
//         "AbortError"
//       ) {
//         toast.error(
//           "Request timed out"
//         );
//       } else if (
//         error?.name ===
//         "TypeError"
//       ) {
//         toast.error(
//           "Server down or network error"
//         );
//       } else {
//         toast.error(
//           error?.message ||
//             "Failed to delete"
//         );
//       }
//     }
//   };

//   // ============================================================
//   // SAVE PARTIES
//   // ============================================================

//   const handleNext = async () => {
//     if (
//       parties.some(
//         (p) =>
//           !p.name.trim() ||
//           !p.email.trim()
//       )
//     ) {
//       toast.error(
//         "Please fill required fields."
//       );

//       return;
//     }

//     if (!transactionId || !user?.id) {
//       toast.error(
//         "Transaction not found"
//       );

//       return;
//     }

//     try {
//       setSaving(true);

//       const controller =
//         new AbortController();

//       const timeout = setTimeout(
//         () => controller.abort(),
//         10000
//       );

//       const res = await fetch(
//         "https://realtorparth.ca/api/transactions/parties/save",
//         {
//           method: "POST",

//           headers: {
//             "Content-Type":
//               "application/json",
//           },

//           body: JSON.stringify({
//             transactionId,
//             userId: user.id,

//             parties: parties.map(
//               (p) => ({
//                 _id: p._id,
//                 name: p.name,
//                 email: p.email,
//                 phone: p.phone,
//                 role: p.role,
//               })
//             ),
//           }),

//           signal: controller.signal,
//         }
//       );

//       clearTimeout(timeout);

//       let data;

//       try {
//         data = await res.json();
//       } catch {
//         throw new Error(
//           "Invalid server response"
//         );
//       }

//       if (!res.ok) {
//         throw new Error(
//           data?.message ||
//             `Error ${res.status}`
//         );
//       }

//       if (!data.success) {
//         throw new Error(
//           data?.message ||
//             "Failed to save parties"
//         );
//       }

//       toast.success(
//         "Parties saved successfully"
//       );

//       /*
//        * Reload from server rather than
//        * refreshing the entire browser.
//        */
//       await fetchParties();
//     } catch (error: any) {
//       console.error(
//         "Save Parties Error:",
//         error
//       );

//       if (
//         error?.name ===
//         "AbortError"
//       ) {
//         toast.error(
//           "Request timed out"
//         );
//       } else if (
//         error?.name ===
//         "TypeError"
//       ) {
//         toast.error(
//           "Server down or network error"
//         );
//       } else {
//         toast.error(
//           error?.message ||
//             "Server error"
//         );
//       }
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ============================================================
//   // PARTY PROGRESS
//   // ============================================================

//   const getPartyStepStatus = async (
//     party: Party
//   ): Promise<PartyProgress> => {
//     if (!party._id) {
//       return {
//         completed: 0,
//         total: TOTAL_STEPS,
//         percent: 0,
//         steps: Array(
//           TOTAL_STEPS
//         ).fill(false),
//       };
//     }

//     try {
//       /*
//        * IMPORTANT:
//        *
//        * We check Client FINTRAC and Admin
//        * FINTRAC separately.
//        */
//       const [
//         clientFintracRes,
//         adminFintracRes,
//         pepRes,
//         crgRes,
//         docsRes,
//       ] = await Promise.all([
//         fetch(
//           getClientFintracEndpoint(
//             party._id
//           )
//         ),

//         fetch(
//           getAdminFintracEndpoint(
//             party._id
//           )
//         ),

//         fetch(
//           getPepEndpoint(
//             party._id
//           )
//         ),

//         fetch(
//           getCrgEndpoint(
//             party._id
//           )
//         ),

//         fetch(
//           getDocumentsEndpoint(
//             party._id
//           )
//         ),
//       ]);

//       const [
//         clientFintracData,
//         adminFintracData,
//         pepData,
//         crgData,
//         docsData,
//       ] = await Promise.all([
//         clientFintracRes.json(),
//         adminFintracRes.json(),
//         pepRes.json(),
//         crgRes.json(),
//         docsRes.json(),
//       ]);

//       // ========================================================
//       // DOCUMENT COMPLETION
//       // ========================================================

//       let docCompletion = 0;

//       if (docsData?.data) {
//         const d = docsData.data;

//         const buyerDocs = [
//           d.EBRAA,
//           d.EBRATDA,
//           d.RPC,
//           d.EBRADA,
//         ];

//         const sellerDocs = [
//           d.SCSAAFA,
//           d.IDMMGOL,
//           d.ESRAA,
//         ];

//         const buyerCompletion =
//           buyerDocs.filter(Boolean)
//             .length /
//           buyerDocs.length;

//         const sellerCompletion =
//           sellerDocs.filter(Boolean)
//             .length /
//           sellerDocs.length;

//         if (
//           buyerCompletion > 0 ||
//           sellerCompletion > 0
//         ) {
//           docCompletion =
//             Math.max(
//               buyerCompletion,
//               sellerCompletion
//             );
//         }
//       }

//       // ========================================================
//       // SIX STEPS
//       // ========================================================

//       const steps = [
//         /*
//          * 1. Upload Docs
//          */
//         !!(
//           party.licenseImage ||
//           party.passportImage
//         ),

//         /*
//          * 2. Client FINTRAC
//          */
//         !!clientFintracData?.data,

//         /*
//          * 3. Admin FINTRAC
//          */
//         !!adminFintracData?.data,

//         /*
//          * 4. Politically Exposed
//          */
//         !!pepData?.data,

//         /*
//          * 5. CRG
//          */
//         !!crgData?.data,

//         /*
//          * 6. Documents
//          */
//         docCompletion === 1,
//       ];

//       const completed =
//         steps.filter(Boolean).length;

//       const percent = Math.round(
//         (completed /
//           TOTAL_STEPS) *
//           100
//       );

//       return {
//         completed,
//         total: TOTAL_STEPS,
//         percent,
//         steps,
//       };
//     } catch (error) {
//       console.error(
//         "Step check error:",
//         error
//       );

//       return {
//         completed: 0,
//         total: TOTAL_STEPS,
//         percent: 0,
//         steps: Array(
//           TOTAL_STEPS
//         ).fill(false),
//       };
//     }
//   };

//   // ============================================================
//   // LOAD ALL PROGRESS
//   // ============================================================

//   const loadAllProgress =
//     async () => {
//       const validParties =
//         parties.filter(
//           (party) => party._id
//         );

//       if (
//         validParties.length === 0
//       ) {
//         setProgressMap({});
//         return;
//       }

//       try {
//         setRefreshingProgress(true);

//         /*
//          * Show loading state for
//          * existing parties.
//          */
//         setProgressMap((prev) => {
//           const next = {
//             ...prev,
//           };

//           validParties.forEach(
//             (party) => {
//               if (!party._id) return;

//               next[party._id] = {
//                 completed:
//                   prev[
//                     party._id
//                   ]?.completed || 0,

//                 total: TOTAL_STEPS,

//                 percent:
//                   prev[
//                     party._id
//                   ]?.percent || 0,

//                 steps:
//                   prev[
//                     party._id
//                   ]?.steps ||
//                   Array(
//                     TOTAL_STEPS
//                   ).fill(false),

//                 loading: true,
//               };
//             }
//           );

//           return next;
//         });

//         const results =
//           await Promise.all(
//             validParties.map(
//               async (party) => {
//                 const result =
//                   await getPartyStepStatus(
//                     party
//                   );

//                 return {
//                   id: party._id!,
//                   result,
//                 };
//               }
//             )
//           );

//         setProgressMap(
//           (prev) => {
//             const next = {
//               ...prev,
//             };

//             results.forEach(
//               ({
//                 id,
//                 result,
//               }) => {
//                 next[id] = {
//                   ...result,
//                   loading: false,
//                 };
//               }
//             );

//             return next;
//           }
//         );
//       } finally {
//         setRefreshingProgress(false);
//       }
//     };

//   // ============================================================
//   // REFRESH PROGRESS WHEN PARTIES LOAD/CHANGE
//   // ============================================================

//   useEffect(() => {
//     if (!parties.length) {
//       return;
//     }

//     const hasSavedParty =
//       parties.some(
//         (party) => party._id
//       );

//     if (!hasSavedParty) {
//       return;
//     }

//     loadAllProgress();
//   }, [
//     parties
//       .map((party) => party._id)
//       .join(","),
//   ]);

//   // ============================================================
//   // EMAIL
//   // ============================================================

//   const handleSendEmail =
//     async () => {
//       if (
//         emailData.to.length === 0
//       ) {
//         toast.error(
//           "Please select at least one recipient"
//         );

//         return;
//       }

//       try {
//         const formData =
//           new FormData();

//         formData.append(
//           "subject",
//           emailData.subject
//         );

//         formData.append(
//           "message",
//           emailData.message
//         );

//         formData.append(
//           "transactionId",
//           transactionId || ""
//         );

//         emailData.to.forEach(
//           (email) => {
//             formData.append(
//               "to",
//               email
//             );
//           }
//         );

//         attachments.forEach(
//           (file) => {
//             formData.append(
//               "attachments",
//               file
//             );
//           }
//         );

//         const res =
//           await fetch(
//             "https://realtorparth.ca/api/transactions/parties/send-email",
//             {
//               method: "POST",
//               body: formData,
//             }
//           );

//         const data =
//           await res.json();

//         if (!res.ok) {
//           throw new Error(
//             data?.message ||
//               `Error ${res.status}`
//           );
//         }

//         if (!data.success) {
//           throw new Error(
//             data?.message ||
//               "Failed to send email"
//           );
//         }

//         toast.success(
//           "Email sent successfully"
//         );

//         setShowEmailModal(false);

//         setEmailData({
//           to: [],
//           subject: "",
//           message: "",
//         });

//         setAttachments([]);
//         setSearchEmail("");
//       } catch (error: any) {
//         console.error(
//           "Send Email Error:",
//           error
//         );

//         toast.error(
//           error?.message ||
//             "Failed to send email"
//         );
//       }
//     };

//   // ============================================================
//   // FILTER EMAILS
//   // ============================================================

//   const filteredParties =
//     parties.filter((p) => {
//       if (!searchEmail) {
//         return true;
//       }

//       const search =
//         searchEmail.toLowerCase();

//       return (
//         p.email
//           .toLowerCase()
//           .includes(search) ||
//         p.name
//           .toLowerCase()
//           .includes(search)
//       );
//     });

//   // ============================================================
//   // EDIT TRANSACTION
//   // ============================================================

//   const editTransaction =
//     () => {
//       if (!transactionId) {
//         toast.error(
//           "Transaction not found"
//         );

//         return;
//       }

//       /*
//        * currentTransactionId is already
//        * stored, but we explicitly set it
//        * again before navigation.
//        */
//       localStorage.setItem(
//         "currentTransactionId",
//         transactionId
//       );

//       navigate(
//         CREATE_TRANSACTION_ROUTE
//       );
//     };

//   // ============================================================
//   // PROGRESS UI
//   // ============================================================

//   const renderProgress = (
//     party: Party
//   ) => {
//     const progress =
//       party._id
//         ? progressMap[
//             party._id
//           ]
//         : undefined;

//     const currentProgress =
//       progress || {
//         completed: 0,
//         total: TOTAL_STEPS,
//         percent: 0,
//         steps: Array(
//           TOTAL_STEPS
//         ).fill(false),
//         loading: false,
//       };

//     return (
//       <div
//         className="
//           mt-6
//           sm:mt-8
//           border
//           border-gray-200
//           rounded-2xl
//           sm:rounded-3xl
//           p-4
//           sm:p-6
//           lg:p-7
//           bg-gray-50/50
//         "
//       >
//         {/* HEADER */}

//         <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
//           <div className="min-w-0">
//             <div className="flex items-center gap-2">
//               <CheckCircle2
//                 className={`
//                   w-4
//                   h-4
//                   sm:w-5
//                   sm:h-5
//                   ${
//                     currentProgress.percent ===
//                     100
//                       ? "text-green-500"
//                       : "text-bronze"
//                   }
//                 `}
//               />

//               <p className="text-sm sm:text-base font-semibold text-gray-800">
//                 Completion Progress
//               </p>
//             </div>

//             <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
//               {currentProgress.loading
//                 ? "Checking forms..."
//                 : `${currentProgress.completed} of ${TOTAL_STEPS} steps completed`}
//             </p>
//           </div>

//           <div
//             className={`
//               text-lg
//               sm:text-xl
//               font-bold
//               whitespace-nowrap
//               ${
//                 currentProgress.percent ===
//                 100
//                   ? "text-green-600"
//                   : "text-bronze"
//               }
//             `}
//           >
//             {currentProgress.loading
//               ? "..."
//               : `${currentProgress.percent}%`}
//           </div>
//         </div>

//         {/* BAR */}

//         <div className="relative w-full h-2.5 sm:h-3 bg-gray-200 rounded-full overflow-hidden">
//           <div
//             className={`
//               absolute
//               inset-y-0
//               left-0
//               rounded-full
//               transition-all
//               duration-700
//               ${
//                 currentProgress.percent ===
//                 100
//                   ? "bg-green-500"
//                   : "bg-gradient-to-r from-bronze to-yellow-500"
//               }
//             `}
//             style={{
//               width: `${currentProgress.percent}%`,
//             }}
//           />
//         </div>

//         {/* STEP INDICATORS */}

//         <div className="mt-6 sm:mt-8">
//           <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
//             {PARTY_STEPS.map(
//               (step, i) => {
//                 const isDone =
//                   !!currentProgress
//                     .steps?.[i];

//                 const isCurrent =
//                   !isDone &&
//                   i ===
//                     currentProgress.completed;

//                 return (
//                   <div
//                     key={step}
//                     className="
//                       flex
//                       flex-col
//                       items-center
//                       text-center
//                       min-w-0
//                     "
//                   >
//                     {/* CIRCLE */}

//                     <div
//                       className={`
//                         w-9
//                         h-9
//                         sm:w-10
//                         sm:h-10
//                         rounded-full
//                         flex
//                         items-center
//                         justify-center
//                         text-xs
//                         sm:text-sm
//                         font-bold
//                         transition-all
//                         shrink-0
//                         ${
//                           isDone
//                             ? "bg-green-500 text-white"
//                             : isCurrent
//                             ? "bg-yellow-400 text-white animate-pulse"
//                             : "bg-white border border-gray-300 text-gray-400"
//                         }
//                       `}
//                     >
//                       {isDone
//                         ? "✓"
//                         : i + 1}
//                     </div>

//                     {/* LABEL */}

//                     <span
//                       className={`
//                         mt-2.5
//                         sm:mt-3
//                         text-[10px]
//                         sm:text-xs
//                         font-medium
//                         leading-4
//                         ${
//                           isDone
//                             ? "text-green-600"
//                             : isCurrent
//                             ? "text-yellow-600"
//                             : "text-gray-400"
//                         }
//                       `}
//                     >
//                       {step}
//                     </span>
//                   </div>
//                 );
//               }
//             )}
//           </div>
//         </div>

//         {/* FINTRAC EXPLANATION */}

//         <div className="mt-6 pt-4 border-t border-gray-200">
//           <div className="flex flex-wrap gap-x-5 gap-y-2">
//             <div className="flex items-center gap-2">
//               <span
//                 className={`
//                   w-2.5
//                   h-2.5
//                   rounded-full
//                   ${
//                     currentProgress.steps?.[1]
//                       ? "bg-green-500"
//                       : "bg-gray-300"
//                   }
//                 `}
//               />

//               <span className="text-[11px] sm:text-xs text-gray-500">
//                 Client FINTRAC
//               </span>
//             </div>

//             <div className="flex items-center gap-2">
//               <span
//                 className={`
//                   w-2.5
//                   h-2.5
//                   rounded-full
//                   ${
//                     currentProgress.steps?.[2]
//                       ? "bg-green-500"
//                       : "bg-gray-300"
//                   }
//                 `}
//               />

//               <span className="text-[11px] sm:text-xs text-gray-500">
//                 Admin FINTRAC
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // ============================================================
//   // RENDER
//   // ============================================================

//   return (
//     <div className="w-full max-w-full space-y-5 sm:space-y-6 lg:space-y-8">
//       {/* ======================================================
//           HEADER
//       ======================================================= */}

//       <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
//         {/* TITLE */}

//         <div className="min-w-0">
//           <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 tracking-tight">
//             Add Parties
//           </h2>

//           <p className="text-xs sm:text-sm lg:text-base text-gray-500 mt-1.5">
//             Add and manage up to 4 parties
//             for this transaction.
//           </p>
//         </div>

//         {/* HEADER ACTIONS */}

//         <div className="flex flex-row items-center gap-2 sm:gap-3 w-full xl:w-auto">
//           {/* EDIT TRANSACTION */}

//           <button
//             onClick={
//               editTransaction
//             }
//             className="
//               flex-1
//               sm:flex-none
//               inline-flex
//               items-center
//               justify-center
//               gap-1.5
//               sm:gap-2
//               px-2.5
//               sm:px-4
//               py-2
//               sm:py-3
//               border
//               border-gray-200
//               rounded-lg
//               sm:rounded-xl
//               text-xs
//               sm:text-sm
//               font-medium
//               bg-white
//               text-gray-700
//               hover:bg-gray-50
//               active:scale-[0.98]
//               transition-all
//               whitespace-nowrap
//             "
//           >
//             <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

//             <span className="hidden sm:inline">
//               Edit Transaction
//             </span>

//             <span className="sm:hidden">
//               Edit
//             </span>
//           </button>

//           {/* EMAIL */}

//           <button
//             onClick={() =>
//               setShowEmailModal(
//                 true
//               )
//             }
//             className="
//               flex-1
//               sm:flex-none
//               inline-flex
//               items-center
//               justify-center
//               gap-1.5
//               sm:gap-2
//               bg-bronze
//               text-white
//               px-2.5
//               sm:px-5
//               py-2
//               sm:py-3
//               rounded-lg
//               sm:rounded-xl
//               text-xs
//               sm:text-sm
//               font-semibold
//               hover:bg-bronze-dark
//               active:scale-[0.98]
//               transition-all
//               shadow-sm
//               whitespace-nowrap
//             "
//           >
//             <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />

//             <span className="hidden sm:inline">
//               Send Email
//             </span>

//             <span className="sm:hidden">
//               Email
//             </span>
//           </button>
//         </div>
//       </div>

//       {/* ======================================================
//           PARTY LIST
//       ======================================================= */}

//       <div className="space-y-5 sm:space-y-6">
//         {/* LOADING */}

//         {loadingParties ? (
//           <>
//             {[1, 2].map(
//               (item) => (
//                 <div
//                   key={item}
//                   className="
//                     bg-white
//                     border
//                     border-gray-200
//                     rounded-2xl
//                     sm:rounded-3xl
//                     shadow-sm
//                     p-5
//                     sm:p-7
//                     animate-pulse
//                   "
//                 >
//                   <div className="flex gap-4">
//                     <div className="w-12 h-12 rounded-2xl bg-gray-200" />

//                     <div className="flex-1 space-y-3">
//                       <div className="h-5 bg-gray-200 rounded-lg w-32" />

//                       <div className="h-4 bg-gray-200 rounded-lg w-48" />
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
//                     <div className="h-12 bg-gray-200 rounded-2xl" />
//                     <div className="h-12 bg-gray-200 rounded-2xl" />
//                     <div className="h-12 bg-gray-200 rounded-2xl" />
//                     <div className="h-12 bg-gray-200 rounded-2xl" />
//                   </div>
//                 </div>
//               )
//             )}
//           </>
//         ) : (
//           parties.map(
//             (party, index) => (
//               <div
//                 key={
//                   party._id ||
//                   `new-${index}`
//                 }
//                 className="
//                   bg-white
//                   border
//                   border-gray-200
//                   rounded-2xl
//                   sm:rounded-3xl
//                   shadow-sm
//                   overflow-hidden
//                 "
//               >
//                 {/* PARTY HEADER */}

//                 <div
//                   className="
//                     px-4
//                     sm:px-6
//                     lg:px-7
//                     py-4
//                     sm:py-5
//                     border-b
//                     border-gray-100
//                     flex
//                     flex-col
//                     md:flex-row
//                     md:items-center
//                     md:justify-between
//                     gap-4
//                   "
//                 >
//                   {/* PARTY INFO */}

//                   <div className="flex items-center gap-3 min-w-0">
//                     <div
//                       className="
//                         w-10
//                         h-10
//                         sm:w-12
//                         sm:h-12
//                         rounded-xl
//                         sm:rounded-2xl
//                         bg-bronze/10
//                         flex
//                         items-center
//                         justify-center
//                         text-bronze
//                         font-bold
//                         shrink-0
//                       "
//                     >
//                       {index + 1}
//                     </div>

//                     <div className="min-w-0">
//                       <h3 className="text-base sm:text-lg font-semibold text-gray-800">
//                         Party {index + 1}
//                       </h3>

//                       <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
//                         {party.role ||
//                           "Buyer/Seller"}{" "}
//                         information
//                       </p>
//                     </div>
//                   </div>

//                   {/* ACTIONS */}

//                   <div className="flex items-center gap-2 w-full md:w-auto">
//                     {party._id && (
//                       <button
//                         onClick={() =>
//                           navigate(
//                             `/admin/transactions/partypdfdata/${party._id}`
//                           )
//                         }
//                         className="
//                           flex-1
//                           md:flex-none
//                           inline-flex
//                           items-center
//                           justify-center
//                           gap-1.5
//                           px-3
//                           sm:px-4
//                           py-2.5
//                           rounded-xl
//                           border
//                           border-gray-200
//                           text-xs
//                           sm:text-sm
//                           font-medium
//                           text-gray-700
//                           hover:bg-gray-50
//                           active:scale-[0.98]
//                           transition-all
//                         "
//                       >
//                         <FileText className="w-4 h-4" />

//                         See Docs
//                       </button>
//                     )}

//                     {parties.length > 1 && (
//                       <button
//                         onClick={() =>
//                           removeParty(
//                             index
//                           )
//                         }
//                         className="
//                           w-10
//                           h-10
//                           sm:w-11
//                           sm:h-11
//                           rounded-xl
//                           bg-red-50
//                           hover:bg-red-100
//                           text-red-500
//                           flex
//                           items-center
//                           justify-center
//                           transition-all
//                           shrink-0
//                         "
//                         aria-label="Remove party"
//                       >
//                         <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* FORM */}

//                 <div className="p-4 sm:p-6 lg:p-7">
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
//                     {/* NAME */}

//                     <div>
//                       <label className="text-xs sm:text-sm font-medium text-gray-600">
//                         Full Name *
//                       </label>

//                       <input
//                         type="text"
//                         value={
//                           party.name
//                         }
//                         onChange={(e) =>
//                           handleChange(
//                             index,
//                             "name",
//                             e.target
//                               .value
//                           )
//                         }
//                         placeholder="Enter full name"
//                         className="
//                           w-full
//                           mt-1.5
//                           sm:mt-2
//                           border
//                           border-gray-200
//                           rounded-xl
//                           sm:rounded-2xl
//                           px-3.5
//                           sm:px-4
//                           py-2.5
//                           sm:py-3
//                           text-sm
//                           focus:outline-none
//                           focus:ring-2
//                           focus:ring-bronze/30
//                           focus:border-bronze/30
//                           transition-all
//                         "
//                       />
//                     </div>

//                     {/* EMAIL */}

//                     <div>
//                       <label className="text-xs sm:text-sm font-medium text-gray-600">
//                         Email *
//                       </label>

//                       <input
//                         type="email"
//                         value={
//                           party.email
//                         }
//                         onChange={(e) =>
//                           handleChange(
//                             index,
//                             "email",
//                             e.target
//                               .value
//                           )
//                         }
//                         placeholder="Enter email address"
//                         className="
//                           w-full
//                           mt-1.5
//                           sm:mt-2
//                           border
//                           border-gray-200
//                           rounded-xl
//                           sm:rounded-2xl
//                           px-3.5
//                           sm:px-4
//                           py-2.5
//                           sm:py-3
//                           text-sm
//                           focus:outline-none
//                           focus:ring-2
//                           focus:ring-bronze/30
//                           focus:border-bronze/30
//                           transition-all
//                         "
//                       />
//                     </div>

//                     {/* PHONE */}

//                     <div>
//                       <label className="text-xs sm:text-sm font-medium text-gray-600">
//                         Phone
//                       </label>

//                       <input
//                         type="text"
//                         value={
//                           party.phone
//                         }
//                         onChange={(e) =>
//                           handleChange(
//                             index,
//                             "phone",
//                             e.target
//                               .value
//                           )
//                         }
//                         placeholder="Enter phone number"
//                         className="
//                           w-full
//                           mt-1.5
//                           sm:mt-2
//                           border
//                           border-gray-200
//                           rounded-xl
//                           sm:rounded-2xl
//                           px-3.5
//                           sm:px-4
//                           py-2.5
//                           sm:py-3
//                           text-sm
//                           focus:outline-none
//                           focus:ring-2
//                           focus:ring-bronze/30
//                           focus:border-bronze/30
//                           transition-all
//                         "
//                       />
//                     </div>

//                     {/* ROLE */}

//                     <div>
//                       <label className="text-xs sm:text-sm font-medium text-gray-600">
//                         Role
//                       </label>

//                       <select
//                         value={
//                           party.role
//                         }
//                         onChange={(e) =>
//                           handleChange(
//                             index,
//                             "role",
//                             e.target
//                               .value
//                           )
//                         }
//                         className="
//                           w-full
//                           mt-1.5
//                           sm:mt-2
//                           border
//                           border-gray-200
//                           rounded-xl
//                           sm:rounded-2xl
//                           px-3.5
//                           sm:px-4
//                           py-2.5
//                           sm:py-3
//                           text-sm
//                           bg-white
//                           focus:outline-none
//                           focus:ring-2
//                           focus:ring-bronze/30
//                           focus:border-bronze/30
//                           transition-all
//                         "
//                       >
//                         {roles.map(
//                           (role) => (
//                             <option
//                               key={
//                                 role
//                               }
//                               value={
//                                 role
//                               }
//                             >
//                               {role}
//                             </option>
//                           )
//                         )}
//                       </select>
//                     </div>
//                   </div>

//                   {/* DOCUMENTS */}

//                   {(party.licenseImage ||
//                     party.passportImage) && (
//                     <div className="mt-6 sm:mt-8">
//                       <div className="flex items-center gap-2 mb-3 sm:mb-4">
//                         <FileText className="w-4 h-4 text-bronze" />

//                         <p className="text-sm font-semibold text-gray-700">
//                           Uploaded Documents
//                         </p>
//                       </div>

//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                         {/* LICENSE */}

//                         {party.licenseImage && (
//                           <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-3 border border-gray-100">
//                             <p className="text-xs font-medium text-gray-500 mb-2">
//                               Driving License
//                             </p>

//                             <img
//                               src={
//                                 party.licenseImage
//                               }
//                               alt="Driving License"
//                               className="
//                                 w-full
//                                 h-40
//                                 sm:h-48
//                                 object-cover
//                                 rounded-xl
//                                 border
//                                 border-gray-200
//                               "
//                             />
//                           </div>
//                         )}

//                         {/* PASSPORT */}

//                         {party.passportImage && (
//                           <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-3 border border-gray-100">
//                             <p className="text-xs font-medium text-gray-500 mb-2">
//                               Passport
//                             </p>

//                             <img
//                               src={
//                                 party.passportImage
//                               }
//                               alt="Passport"
//                               className="
//                                 w-full
//                                 h-40
//                                 sm:h-48
//                                 object-cover
//                                 rounded-xl
//                                 border
//                                 border-gray-200
//                               "
//                             />
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   )}

//                   {/* PROGRESS */}

//                   {renderProgress(
//                     party
//                   )}
//                 </div>
//               </div>
//             )
//           )
//         )}
//       </div>

//       {/* ======================================================
//           ADD PARTY
//       ======================================================= */}

//       {parties.length < 4 && (
//         <button
//           onClick={addParty}
//           className="
//             w-full
//             sm:w-auto
//             inline-flex
//             items-center
//             justify-center
//             gap-2
//             px-4
//             sm:px-5
//             py-3
//             sm:py-3.5
//             rounded-xl
//             sm:rounded-2xl
//             border
//             border-dashed
//             border-bronze
//             text-bronze
//             hover:bg-bronze/5
//             active:scale-[0.98]
//             transition-all
//             text-sm
//             font-semibold
//           "
//         >
//           <Plus className="w-4 h-4 sm:w-5 sm:h-5" />

//           Add Party
//         </button>
//       )}

//       {/* ======================================================
//           FOOTER ACTIONS
//       ======================================================= */}

//       <div
//         className="
//           pt-5
//           sm:pt-6
//           border-t
//           border-gray-200
//           flex
//           flex-col
//           sm:flex-row
//           sm:justify-end
//           gap-2.5
//           sm:gap-3
//         "
//       >
//         {/* BACK / EDIT */}

//         <button
//           onClick={
//             editTransaction
//           }
//           className="
//             w-full
//             sm:w-auto
//             inline-flex
//             items-center
//             justify-center
//             gap-2
//             px-4
//             sm:px-6
//             py-2.5
//             sm:py-3
//             border
//             border-gray-200
//             rounded-xl
//             sm:rounded-2xl
//             text-sm
//             text-gray-600
//             font-medium
//             hover:bg-gray-50
//             active:scale-[0.98]
//             transition-all
//           "
//         >
//           <Pencil className="w-4 h-4" />

//           Edit Transaction
//         </button>

//         {/* SAVE */}

//         <button
//           onClick={
//             handleNext
//           }
//           disabled={saving}
//           className="
//             w-full
//             sm:w-auto
//             inline-flex
//             items-center
//             justify-center
//             gap-2
//             px-5
//             sm:px-6
//             py-2.5
//             sm:py-3
//             bg-bronze
//             text-white
//             rounded-xl
//             sm:rounded-2xl
//             text-sm
//             font-semibold
//             hover:bg-bronze-dark
//             active:scale-[0.98]
//             transition-all
//             shadow-sm
//             disabled:opacity-60
//             disabled:cursor-not-allowed
//           "
//         >
//           {saving ? (
//             <>
//               <RefreshCw className="w-4 h-4 animate-spin" />

//               Saving...
//             </>
//           ) : (
//             <>
//               <CheckCircle2 className="w-4 h-4" />

//               Save Parties
//             </>
//           )}
//         </button>
//       </div>

//       {/* ======================================================
//           EMAIL MODAL
//       ======================================================= */}

//       {showEmailModal && (
//         <div
//           className="
//             fixed
//             inset-0
//             z-50
//             bg-black/50
//             backdrop-blur-sm
//             p-3
//             sm:p-4
//             overflow-y-auto
//           "
//         >
//           <div
//             className="
//               min-h-full
//               flex
//               items-center
//               justify-center
//             "
//           >
//             <div
//               className="
//                 bg-white
//                 w-full
//                 max-w-3xl
//                 rounded-2xl
//                 sm:rounded-3xl
//                 shadow-2xl
//                 overflow-hidden
//               "
//             >
//               {/* MODAL HEADER */}

//               <div
//                 className="
//                   px-4
//                   sm:px-6
//                   lg:px-8
//                   py-4
//                   sm:py-5
//                   border-b
//                   border-gray-100
//                   flex
//                   items-center
//                   justify-between
//                   gap-4
//                 "
//               >
//                 <div className="min-w-0">
//                   <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                     New Message
//                   </h2>

//                   <p className="text-xs sm:text-sm text-gray-500 mt-1">
//                     Send email to selected
//                     parties
//                   </p>
//                 </div>

//                 <button
//                   onClick={() =>
//                     setShowEmailModal(
//                       false
//                     )
//                   }
//                   className="
//                     w-9
//                     h-9
//                     sm:w-10
//                     sm:h-10
//                     rounded-xl
//                     hover:bg-gray-100
//                     flex
//                     items-center
//                     justify-center
//                     transition-all
//                     shrink-0
//                   "
//                   aria-label="Close"
//                 >
//                   <X className="w-5 h-5 text-gray-500" />
//                 </button>
//               </div>

//               {/* MODAL BODY */}

//               <div className="p-4 sm:p-6 lg:p-8 space-y-5">
//                 {/* TO */}

//                 <div className="relative">
//                   <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
//                     To
//                   </label>

//                   <div
//                     className="
//                       border
//                       border-gray-200
//                       rounded-xl
//                       sm:rounded-2xl
//                       p-2.5
//                       sm:p-3
//                       flex
//                       flex-wrap
//                       gap-2
//                       min-h-[52px]
//                     "
//                   >
//                     {emailData.to.map(
//                       (
//                         email,
//                         i
//                       ) => (
//                         <div
//                           key={`${email}-${i}`}
//                           className="
//                             bg-bronze/10
//                             text-bronze
//                             px-2.5
//                             sm:px-3
//                             py-1.5
//                             rounded-lg
//                             sm:rounded-xl
//                             text-xs
//                             sm:text-sm
//                             flex
//                             items-center
//                             gap-2
//                             max-w-full
//                           "
//                         >
//                           <span className="truncate max-w-[180px] sm:max-w-none">
//                             {email}
//                           </span>

//                           <button
//                             onClick={() =>
//                               setEmailData(
//                                 (
//                                   prev
//                                 ) => ({
//                                   ...prev,
//                                   to: prev.to.filter(
//                                     (
//                                       e
//                                     ) =>
//                                       e !==
//                                       email
//                                   ),
//                                 })
//                               )
//                             }
//                             className="shrink-0"
//                           >
//                             <X className="w-3.5 h-3.5" />
//                           </button>
//                         </div>
//                       )
//                     )}

//                     <input
//                       type="text"
//                       value={
//                         searchEmail
//                       }
//                       onChange={(
//                         e
//                       ) =>
//                         setSearchEmail(
//                           e.target
//                             .value
//                         )
//                       }
//                       onFocus={() =>
//                         setIsFocused(
//                           true
//                         )
//                       }
//                       onBlur={() =>
//                         setTimeout(
//                           () =>
//                             setIsFocused(
//                               false
//                             ),
//                           150
//                         )
//                       }
//                       placeholder="Select recipients..."
//                       className="
//                         flex-1
//                         min-w-[140px]
//                         outline-none
//                         text-sm
//                         py-1
//                         bg-transparent
//                       "
//                     />
//                   </div>

//                   {/* RECIPIENT DROPDOWN */}

//                   {isFocused && (
//                     <div
//                       className="
//                         absolute
//                         z-50
//                         w-full
//                         mt-2
//                         bg-white
//                         border
//                         border-gray-200
//                         rounded-xl
//                         sm:rounded-2xl
//                         shadow-xl
//                         max-h-60
//                         overflow-y-auto
//                       "
//                     >
//                       {filteredParties.filter(
//                         (p) =>
//                           !emailData.to.includes(
//                             p.email
//                           )
//                       ).length ===
//                         0 && (
//                         <div className="px-4 py-3 text-sm text-gray-400">
//                           No results
//                           found
//                         </div>
//                       )}

//                       {filteredParties
//                         .filter(
//                           (p) =>
//                             !emailData.to.includes(
//                               p.email
//                             )
//                         )
//                         .map(
//                           (
//                             p,
//                             i
//                           ) => (
//                             <button
//                               type="button"
//                               key={
//                                 p._id ||
//                                 i
//                               }
//                               onMouseDown={(
//                                 e
//                               ) =>
//                                 e.preventDefault()
//                               }
//                               onClick={() => {
//                                 setEmailData(
//                                   (
//                                     prev
//                                   ) => ({
//                                     ...prev,
//                                     to: [
//                                       ...prev.to,
//                                       p.email,
//                                     ],
//                                   })
//                                 );

//                                 setSearchEmail(
//                                   ""
//                                 );
//                               }}
//                               className="
//                                 w-full
//                                 px-4
//                                 py-3
//                                 hover:bg-gray-50
//                                 cursor-pointer
//                                 flex
//                                 items-center
//                                 justify-between
//                                 gap-3
//                                 text-left
//                               "
//                             >
//                               <div className="min-w-0">
//                                 <p className="text-sm font-medium text-gray-700 truncate">
//                                   {p.name ||
//                                     "Unnamed"}
//                                 </p>

//                                 <p className="text-xs text-gray-400 truncate">
//                                   {
//                                     p.email
//                                   }
//                                 </p>
//                               </div>

//                               <span className="text-[10px] sm:text-xs text-gray-400 whitespace-nowrap">
//                                 {
//                                   p.role
//                                 }
//                               </span>
//                             </button>
//                           )
//                         )}
//                     </div>
//                   )}
//                 </div>

//                 {/* SUBJECT */}

//                 <div>
//                   <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
//                     Subject
//                   </label>

//                   <input
//                     type="text"
//                     placeholder="Enter subject..."
//                     value={
//                       emailData.subject
//                     }
//                     onChange={(e) =>
//                       setEmailData(
//                         (
//                           prev
//                         ) => ({
//                           ...prev,
//                           subject:
//                             e.target
//                               .value,
//                         })
//                       )
//                     }
//                     className="
//                       w-full
//                       border
//                       border-gray-200
//                       rounded-xl
//                       sm:rounded-2xl
//                       px-3.5
//                       sm:px-4
//                       py-2.5
//                       sm:py-3
//                       text-sm
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                   />
//                 </div>

//                 {/* MESSAGE */}

//                 <div>
//                   <label className="text-xs sm:text-sm font-medium text-gray-600 mb-2 block">
//                     Message
//                   </label>

//                   <textarea
//                     placeholder="Write your message..."
//                     value={
//                       emailData.message
//                     }
//                     onChange={(e) =>
//                       setEmailData(
//                         (
//                           prev
//                         ) => ({
//                           ...prev,
//                           message:
//                             e.target
//                               .value,
//                         })
//                       )
//                     }
//                     rows={6}
//                     className="
//                       w-full
//                       border
//                       border-gray-200
//                       rounded-xl
//                       sm:rounded-2xl
//                       px-3.5
//                       sm:px-4
//                       py-2.5
//                       sm:py-3
//                       text-sm
//                       resize-none
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                   />
//                 </div>

//                 {/* ATTACHMENTS */}

//                 <div>
//                   <label className="text-xs sm:text-sm font-medium text-gray-600 mb-3 block">
//                     Attachments
//                   </label>

//                   <label
//                     className="
//                       inline-flex
//                       items-center
//                       gap-2
//                       px-3.5
//                       sm:px-4
//                       py-2.5
//                       sm:py-3
//                       border
//                       border-gray-200
//                       rounded-xl
//                       sm:rounded-2xl
//                       cursor-pointer
//                       hover:bg-gray-50
//                       text-xs
//                       sm:text-sm
//                       font-medium
//                       transition-all
//                     "
//                   >
//                     📎 Add Files

//                     <input
//                       type="file"
//                       multiple
//                       onChange={
//                         handleFileChange
//                       }
//                       className="hidden"
//                     />
//                   </label>

//                   {attachments.length >
//                     0 && (
//                     <div className="mt-4 space-y-2">
//                       {attachments.map(
//                         (
//                           file,
//                           index
//                         ) => (
//                           <div
//                             key={`${file.name}-${index}`}
//                             className="
//                               flex
//                               items-center
//                               justify-between
//                               gap-3
//                               bg-gray-50
//                               border
//                               border-gray-100
//                               px-3
//                               sm:px-4
//                               py-2.5
//                               sm:py-3
//                               rounded-xl
//                               sm:rounded-2xl
//                             "
//                           >
//                             <span className="truncate text-xs sm:text-sm text-gray-700">
//                               {
//                                 file.name
//                               }
//                             </span>

//                             <button
//                               onClick={() =>
//                                 removeAttachment(
//                                   index
//                                 )
//                               }
//                               className="
//                                 text-red-500
//                                 hover:text-red-700
//                                 shrink-0
//                               "
//                               aria-label="Remove attachment"
//                             >
//                               <X className="w-4 h-4" />
//                             </button>
//                           </div>
//                         )
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* MODAL FOOTER */}

//               <div
//                 className="
//                   px-4
//                   sm:px-6
//                   lg:px-8
//                   py-4
//                   sm:py-5
//                   border-t
//                   border-gray-100
//                   flex
//                   flex-col-reverse
//                   sm:flex-row
//                   justify-end
//                   gap-2.5
//                   sm:gap-3
//                 "
//               >
//                 <button
//                   onClick={() =>
//                     setShowEmailModal(
//                       false
//                     )
//                   }
//                   className="
//                     w-full
//                     sm:w-auto
//                     px-5
//                     py-2.5
//                     sm:py-3
//                     border
//                     border-gray-200
//                     rounded-xl
//                     sm:rounded-2xl
//                     text-sm
//                     font-medium
//                     hover:bg-gray-50
//                     transition-all
//                   "
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   onClick={
//                     handleSendEmail
//                   }
//                   className="
//                     w-full
//                     sm:w-auto
//                     inline-flex
//                     items-center
//                     justify-center
//                     gap-2
//                     bg-bronze
//                     text-white
//                     px-6
//                     sm:px-7
//                     py-2.5
//                     sm:py-3
//                     rounded-xl
//                     sm:rounded-2xl
//                     text-sm
//                     font-semibold
//                     hover:bg-bronze-dark
//                     transition-all
//                   "
//                 >
//                   <Mail className="w-4 h-4" />

//                   Send Email
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



















































// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { Plus, Trash2 } from "lucide-react";
// import { Mail } from "lucide-react";
// import toast from "react-hot-toast";

// interface Party {
//   _id?: string;
//   name: string;
//   email: string;
//   phone: string;
//   role: string;
//   licenseImage?: string;
//   passportImage?: string;
// }

// const PARTY_STEPS = [
//   "Upload Docs",
//   "Fintrac",
//   "Politically Exposed",
//   "CRG",
//   "Documents"
// ];

// // const PARTY_STEPS = [
// //   "Upload Docs",
// //   "Fintrac",
// //   "Politically Exposed",
// //   "CRG",
// //   "Type",
// //   "Documents"
// // ];

// export default function AddParties() {
//   const navigate = useNavigate();
//   const user = JSON.parse(localStorage.getItem("transactionUser") || "{}");
//   const [parties, setParties] = useState<Party[]>([
//     { name: "", email: "", phone: "", role: "Buyer" }
//   ]);
//   const roles = ["Buyer", "Seller", "Agent", "Lawyer"];
//   const [showEmailModal, setShowEmailModal] = useState(false);
//   const [emailData, setEmailData] = useState({
//     to: [] as string[],
//     subject: "",
//     message: ""
//   });
//   const [searchEmail, setSearchEmail] = useState("");
//   const [isFocused, setIsFocused] = useState(false);
//   const [attachments, setAttachments] = useState<File[]>([]);

//   /* ================= LOAD PARTIES ================= */
//   useEffect(() => {
//     const transactionId = localStorage.getItem("currentTransactionId");
//     if (!transactionId || !user?.id) return;
//     const fetchParties = async () => {
//       try {
//         const controller = new AbortController();
//         const timeout = setTimeout(() => controller.abort(), 10000);
//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/parties/${transactionId}/${user.id}`,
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
//         if (data.success && data.parties.length > 0) {
//           setParties(
//             data.parties.map((p: any) => ({
//               _id: p._id,
//               name: p.name,
//               email: p.email,
//               phone: p.phone || "",
//               role: p.role,
//               licenseImage: p.licenseImage,
//               passportImage: p.passportImage
//             }))
//           );
//         }
//       } catch (error: any) {
//         console.error("Fetch Parties Error:", error);
//         if (error.name === "AbortError") {
//           toast.error("Request timed out");
//         } else if (error.name === "TypeError") {
//           toast.error("Server Down or Network error");
//         } else {
//           toast.error(error.message || "Failed to load parties");
//         }
//       }
//     };
//     fetchParties();
//   }, []);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = Array.from(e.target.files || []);
//     setAttachments((prev) => [...prev, ...files]);
//   };

//   const removeAttachment = (index: number) => {
//     setAttachments((prev) => prev.filter((_, i) => i !== index));
//   };

//   /* ================= CHANGE ================= */
//   const handleChange = (
//     index: number,
//     field: keyof Party,
//     value: string
//   ) => {
//     const updated = [...parties];
//     updated[index][field] = value;
//     setParties(updated);
//   };

//   const addParty = () => {
//     if (parties.length >= 4) {
//       toast.error("Maximum 4 parties allowed");
//       return;
//     }
//     setParties([
//       ...parties,
//       { name: "", email: "", phone: "", role: "Buyer" }
//     ]);
//   };

//   /* ================= REMOVE ================= */
//   const removeParty = async (index: number) => {
//     const party = parties[index];
//     try {
//       if (party._id) {
//         const res = await fetch(
//           `https://realtorparth.ca/api/transactions/parties/${party._id}/${user.id}`,
//           { method: "DELETE" }
//         );
//         let data;
//         try {
//           data = await res.json();
//         } catch {
//           throw new Error("Invalid server response");
//         }
//         if (!res.ok || !data.success) {
//           throw new Error(data?.message || "Failed to delete party");
//         }
//       }
//       const updated = parties.filter((_, i) => i !== index);
//       setParties(updated);
//       toast.success("Party removed");
//     } catch (error: any) {
//       console.error("Delete Party Error:", error);
//       if (error.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(error.message || "Failed to delete");
//       }
//     }
//   };

//   /* ================= SAVE ================= */
//   const handleNext = async () => {
//     if (parties.some((p) => !p.name || !p.email)) {
//       toast.error("Please fill required fields.");
//       return;
//     }
//     const transactionId = localStorage.getItem("currentTransactionId");
//     if (!transactionId || !user?.id) {
//       toast.error("Transaction not found");
//       return;
//     }
//     try {
//       const controller = new AbortController();
//       const timeout = setTimeout(() => controller.abort(), 10000);
//       const res = await fetch(
//         "https://realtorparth.ca/api/transactions/parties/save",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify({
//             transactionId,
//             userId: user.id,
//             parties: parties.map(p => ({
//               _id: p._id,
//               name: p.name,
//               email: p.email,
//               phone: p.phone,
//               role: p.role
//             }))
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
//         throw new Error(data.message || "Failed to save parties");
//       }
//       toast.success("Parties saved successfully ✅");
//       setTimeout(() => {
//         window.location.reload();
//       }, 800);
//     } catch (error: any) {
//       console.error("Save Parties Error:", error);
//       if (error.name === "AbortError") {
//         toast.error("Request timed out");
//       } else if (error.name === "TypeError") {
//         toast.error("Server Down or Network error");
//       } else {
//         toast.error(error.message || "Server error");
//       }
//     }
//   };

//   /* ================= PROGRESS ================= */
//   const [progressMap, setProgressMap] = useState<any>({});
//   const getPartyStepStatus = async (party: Party) => {
//     try {
//       const [fintracRes, pepRes, crgRes, docsRes] = await Promise.all([
//         fetch(`https://realtorparth.ca/api/fintracpdf/fintrac/user/${party._id}`),
//         fetch(`https://realtorparth.ca/api/fintracpeppdf/pep/user/${party._id}`),
//         fetch(`https://realtorparth.ca/api/crgpdf/crg/user/${party._id}`),
//         fetch(`https://realtorparth.ca/api/statuspdf/document-status/pdf/${party._id}`)
//       ]);
//       const [fintracData, pepData, crgData, docsData] = await Promise.all([
//         fintracRes.json(),
//         pepRes.json(),
//         crgRes.json(),
//         docsRes.json()
//       ]);
//       let docCompletion = 0;
//       if (docsData?.data) {
//         const d = docsData.data;
//         const buyerDocs = [d.EBRAA, d.EBRATDA, d.RPC, d.EBRADA];
//         const sellerDocs = [d.SCSAAFA, d.IDMMGOL, d.ESRAA];
//         const buyerCompletion = buyerDocs.filter(Boolean).length / buyerDocs.length;
//         const sellerCompletion = sellerDocs.filter(Boolean).length / sellerDocs.length;
//         if (buyerCompletion > 0 || sellerCompletion > 0) {
//           docCompletion = Math.max(buyerCompletion, sellerCompletion);
//         }
//       }
//       // const steps = [
//       //   !!(party.licenseImage || party.passportImage),
//       //   !!fintracData?.data,
//       //   !!pepData?.data,
//       //   !!crgData?.data,
//       //   docCompletion > 0,
//       //   docCompletion === 1
//       // ];
//       const steps = [
//         !!(party.licenseImage || party.passportImage),
//         !!fintracData?.data,
//         !!pepData?.data,
//         !!crgData?.data,
//         docCompletion === 1
//       ];
//       const completed = steps.filter(Boolean).length;
//       return {
//         completed,
//         total: steps.length,
//         percent: Math.round((completed / steps.length) * 100),
//         steps
//       };
//     } catch (err) {
//       console.error("Step check error:", err);
//       return {
//         completed: 0,
//         total: 5,
//         percent: 0,
//         steps: []
//       };
//       // return {
//       //   completed: 0,
//       //   total: 6,
//       //   percent: 0,
//       //   steps: []
//       // };
//     }
//   };

//   useEffect(() => {
//     if (!parties.length) return;
//     parties.forEach((party) => {
//       if (!party._id) return;
//       getPartyStepStatus(party).then((result) => {
//         setProgressMap((prev: any) => ({
//           ...prev,
//           [party._id!]: result
//         }));
//       });
//     });
//   }, [parties]);

//   const handleSendEmail = async () => {
//     if (emailData.to.length === 0) {
//       toast.error("Please select at least one recipient");
//       return;
//     }
//     try {
//       const formData = new FormData();
//       formData.append("subject", emailData.subject);
//       formData.append("message", emailData.message);
//       formData.append(
//         "transactionId",
//         localStorage.getItem("currentTransactionId") || ""
//       );
//       emailData.to.forEach((email) => {
//         formData.append("to", email);
//       });
//       attachments.forEach((file) => {
//         formData.append("attachments", file);
//       });
//       const res = await fetch(
//         "https://realtorparth.ca/api/transactions/parties/send-email",
//         {
//           method: "POST",
//           body: formData
//         }
//       );
//       const data = await res.json();
//       if (!data.success) throw new Error(data.message);
//       toast.success("Email sent successfully ✉️");
//       setShowEmailModal(false);
//       setEmailData({ to: [], subject: "", message: "" });
//       setAttachments([]);
//     } catch (error: any) {
//       toast.error(error.message || "Failed to send email");
//     }
//   };

//   const filteredParties = parties.filter((p) => {
//     if (!searchEmail) return true;
//     return (
//       p.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
//       p.name.toLowerCase().includes(searchEmail.toLowerCase())
//     );
//   });

//   return (
//     <div className="space-y-6 lg:space-y-8">
//       {/* HEADER */}
//       <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
//         {/* LEFT */}
//         <div className="min-w-0">
//           <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
//             Add Parties
//           </h2>

//           <p className="text-sm sm:text-base text-gray-500 mt-1">
//             You can add up to 4 parties to this transaction.
//           </p>
//         </div>

//         {/* ACTION */}
//         <button
//           onClick={() => setShowEmailModal(true)}
//           className="
//           w-full sm:w-auto
//           flex items-center justify-center gap-2
//           bg-bronze
//           text-white
//           px-6 sm:px-8
//           py-3.5
//           rounded-2xl
//           font-semibold
//           hover:bg-bronze-dark
//           transition-all
//           shadow-sm
//         "
//         >
//           <Mail className="w-5 h-5" />
//           Send Email
//         </button>
//       </div>

//       {/* PARTY LIST */}
//       <div className="space-y-6">
//         {parties.map((party, index) => {
//           const progress =
//             progressMap[party._id!] || {
//               completed: 0,
//               total: 6,
//               percent: 0,
//               steps: [],
//             };

//           return (
//             <div
//               key={index}
//               className="
//               bg-white
//               border border-gray-200
//               rounded-3xl
//               shadow-sm
//               overflow-hidden
//             "
//             >
//               {/* TOP HEADER */}
//               <div
//                 className="
//                 px-5 sm:px-7
//                 py-5
//                 border-b border-gray-100
//                 flex flex-col lg:flex-row
//                 lg:items-center
//                 justify-between
//                 gap-4
//               "
//               >
//                 <div className="flex items-center gap-3">
//                   <div
//                     className="
//                     w-12 h-12
//                     rounded-2xl
//                     bg-bronze/10
//                     flex items-center justify-center
//                     text-bronze
//                     font-bold
//                   "
//                   >
//                     {index + 1}
//                   </div>

//                   <div>
//                     <h3 className="text-lg font-semibold text-gray-800">
//                       Party {index + 1}
//                     </h3>

//                     <p className="text-sm text-gray-500">
//                       Buyer/Seller information
//                     </p>
//                   </div>
//                 </div>

//                 {/* ACTIONS */}
//                 <div className="flex flex-wrap items-center gap-3">
//                   {party._id && (
//                     <button
//                       onClick={() =>
//                         navigate(
//                           `/admin/transactions/partypdfdata/${party._id}`
//                         )
//                       }
//                       className="
//                       px-4 py-2.5
//                       rounded-xl
//                       border border-gray-200
//                       text-sm font-medium
//                       hover:bg-gray-50
//                       transition-all
//                     "
//                     >
//                       See Docs
//                     </button>
//                   )}

//                   {parties.length > 1 && (
//                     <button
//                       onClick={() =>
//                         removeParty(index)
//                       }
//                       className="
//                       w-11 h-11
//                       rounded-xl
//                       bg-red-50
//                       hover:bg-red-100
//                       text-red-500
//                       flex items-center justify-center
//                       transition-all
//                     "
//                     >
//                       <Trash2 className="w-5 h-5" />
//                     </button>
//                   )}
//                 </div>
//               </div>

//               {/* FORM */}
//               <div className="p-5 sm:p-7">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                   {/* NAME */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">
//                       Full Name *
//                     </label>

//                     <input
//                       type="text"
//                       value={party.name}
//                       onChange={(e) =>
//                         handleChange(
//                           index,
//                           "name",
//                           e.target.value
//                         )
//                       }
//                       className="
//                       w-full
//                       mt-2
//                       border border-gray-200
//                       rounded-2xl
//                       px-4 py-3
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                     />
//                   </div>

//                   {/* EMAIL */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">
//                       Email *
//                     </label>

//                     <input
//                       type="email"
//                       value={party.email}
//                       onChange={(e) =>
//                         handleChange(
//                           index,
//                           "email",
//                           e.target.value
//                         )
//                       }
//                       className="
//                       w-full
//                       mt-2
//                       border border-gray-200
//                       rounded-2xl
//                       px-4 py-3
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                     />
//                   </div>

//                   {/* PHONE */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">
//                       Phone
//                     </label>

//                     <input
//                       type="text"
//                       value={party.phone}
//                       onChange={(e) =>
//                         handleChange(
//                           index,
//                           "phone",
//                           e.target.value
//                         )
//                       }
//                       className="
//                       w-full
//                       mt-2
//                       border border-gray-200
//                       rounded-2xl
//                       px-4 py-3
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                     />
//                   </div>

//                   {/* ROLE */}
//                   <div>
//                     <label className="text-sm font-medium text-gray-600">
//                       Role
//                     </label>

//                     <select
//                       value={party.role}
//                       onChange={(e) =>
//                         handleChange(
//                           index,
//                           "role",
//                           e.target.value
//                         )
//                       }
//                       className="
//                       w-full
//                       mt-2
//                       border border-gray-200
//                       rounded-2xl
//                       px-4 py-3
//                       focus:outline-none
//                       focus:ring-2
//                       focus:ring-bronze/30
//                     "
//                     >
//                       {roles.map((role) => (
//                         <option key={role}>
//                           {role}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>

//                 {/* DOCUMENTS */}
//                 {(party.licenseImage ||
//                   party.passportImage) && (
//                     <div className="mt-8">
//                       <div className="flex items-center justify-between mb-4">
//                         <p className="text-sm font-semibold text-gray-700">
//                           Uploaded Documents
//                         </p>
//                       </div>

//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                         {party.licenseImage && (
//                           <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
//                             <p className="text-xs font-medium text-gray-500 mb-2">
//                               Driving License
//                             </p>

//                             <img
//                               src={party.licenseImage}
//                               className="
//                             w-full
//                             h-40 sm:h-48
//                             object-cover
//                             rounded-xl
//                             border
//                           "
//                             />
//                           </div>
//                         )}

//                         {party.passportImage && (
//                           <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
//                             <p className="text-xs font-medium text-gray-500 mb-2">
//                               Passport
//                             </p>

//                             <img
//                               src={party.passportImage}
//                               className="
//                             w-full
//                             h-40 sm:h-48
//                             object-cover
//                             rounded-xl
//                             border
//                           "
//                             />
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   )}

//                 {/* PROGRESS */}
//                 <div
//                   className="
//                   mt-8
//                   border border-gray-200
//                   rounded-3xl
//                   p-5 sm:p-7
//                   bg-gray-50/50
//                 "
//                 >
//                   {/* HEADER */}
//                   <div className="flex items-center justify-between gap-4 mb-5">
//                     <div>
//                       <p className="text-base font-semibold text-gray-800">
//                         Completion Progress
//                       </p>

//                       <p className="text-sm text-gray-500 mt-1">
//                         {progress.completed} of{" "}
//                         {progress.total} steps
//                         completed
//                       </p>
//                     </div>

//                     <div className="text-xl font-bold text-bronze">
//                       {progress.percent}%
//                     </div>
//                   </div>

//                   {/* BAR */}
//                   <div className="relative">
//                     <div className="w-full bg-gray-200 rounded-full h-3" />

//                     <div
//                       className="
//                       absolute top-0 left-0
//                       bg-gradient-to-r
//                       from-bronze
//                       to-yellow-500
//                       h-3
//                       rounded-full
//                       transition-all duration-500
//                     "
//                       style={{
//                         width: `${progress.percent}%`,
//                       }}
//                     />
//                   </div>

//                   {/* STEPS */}
//                   {/* <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-8"> */}
//                   <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-8">
//                     {PARTY_STEPS.map((step, i) => {
//                         const isDone =
//                           progress.steps[i];

//                         const isCurrent =
//                           !isDone &&
//                           i === progress.completed;

//                         return (
//                           <div
//                             key={i}
//                             className="flex flex-col items-center text-center"
//                           >
//                             <div
//                               className={`
//                               w-10 h-10
//                               rounded-full
//                               flex items-center justify-center
//                               text-sm font-bold
//                               transition-all
//                               ${isDone
//                                   ? "bg-green-500 text-white"
//                                   : isCurrent
//                                     ? "bg-yellow-400 text-white animate-pulse"
//                                     : "bg-white border border-gray-300 text-gray-400"
//                                 }
//                             `}
//                             >
//                               {isDone
//                                 ? "✓"
//                                 : i + 1}
//                             </div>

//                             <span
//                               className={`
//                               mt-3
//                               text-xs font-medium
//                               leading-relaxed
//                               ${isDone
//                                   ? "text-green-600"
//                                   : isCurrent
//                                     ? "text-yellow-600"
//                                     : "text-gray-400"
//                                 }
//                             `}
//                             >
//                               {step}
//                             </span>
//                           </div>
//                         );
//                       }
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* ADD PARTY */}
//       {parties.length < 4 && (
//         <button
//           onClick={addParty}
//           className="
//           flex items-center gap-3
//           px-5 py-4
//           rounded-2xl
//           border border-dashed border-bronze
//           text-bronze
//           hover:bg-bronze/5
//           transition-all
//           font-semibold
//           w-full sm:w-auto
//         "
//         >
//           <Plus className="w-5 h-5" />
//           Add Party
//         </button>
//       )}

//       {/* FOOTER ACTIONS */}
//       <div
//         className="
//         pt-6
//         border-t border-gray-200
//         flex flex-col-reverse sm:flex-row
//         justify-end
//         gap-3
//       "
//       >
//         <button
//           onClick={() =>
//             navigate(
//               "/admin/transactions/create"
//             )
//           }
//           className="
//           w-full sm:w-auto
//           px-6 py-3
//           border border-gray-200
//           rounded-2xl
//           text-gray-600
//           font-medium
//           hover:bg-gray-50
//           transition-all
//         "
//         >
//           Back
//         </button>

//         <button
//           onClick={handleNext}
//           className="
//           w-full sm:w-auto
//           px-6 py-3
//           bg-bronze
//           text-white
//           rounded-2xl
//           font-semibold
//           hover:opacity-90
//           transition-all
//           shadow-sm
//         "
//         >
//           Add Parties & Send E-Mail
//         </button>
//       </div>

//       {/* EMAIL MODAL */}
//       {showEmailModal && (
//         <div
//           className="
//           fixed inset-0
//           z-50
//           bg-black/50
//           backdrop-blur-sm
//           p-4
//           overflow-y-auto
//         "
//         >
//           <div
//             className="
//             min-h-full
//             flex items-center justify-center
//           "
//           >
//             <div
//               className="
//               bg-white
//               w-full
//               max-w-3xl
//               rounded-3xl
//               shadow-2xl
//               overflow-hidden
//             "
//             >
//               {/* HEADER */}
//               <div
//                 className="
//                 px-6 sm:px-8
//                 py-5
//                 border-b border-gray-100
//                 flex items-center justify-between
//               "
//               >
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     New Message
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-1">
//                     Send email to selected
//                     parties
//                   </p>
//                 </div>

//                 <button
//                   onClick={() =>
//                     setShowEmailModal(false)
//                   }
//                   className="
//                   w-10 h-10
//                   rounded-xl
//                   hover:bg-gray-100
//                   flex items-center justify-center
//                   transition-all
//                 "
//                 >
//                   ✕
//                 </button>
//               </div>

//               {/* BODY */}
//               <div className="p-6 sm:p-8 space-y-5">
//                 {/* TO */}
//                 <div className="relative">
//                   <label className="text-sm font-medium text-gray-600 mb-2 block">
//                     To
//                   </label>

//                   <div
//                     className="
//                     border border-gray-200
//                     rounded-2xl
//                     p-3
//                     flex flex-wrap gap-2
//                     min-h-[56px]
//                   "
//                   >
//                     {emailData.to.map(
//                       (email, i) => (
//                         <div
//                           key={i}
//                           className="
//                           bg-bronze/10
//                           text-bronze
//                           px-3 py-1.5
//                           rounded-xl
//                           text-sm
//                           flex items-center gap-2
//                         "
//                         >
//                           {email}

//                           <button
//                             onClick={() =>
//                               setEmailData(
//                                 (prev) => ({
//                                   ...prev,
//                                   to: prev.to.filter(
//                                     (e) =>
//                                       e !== email
//                                   ),
//                                 })
//                               )
//                             }
//                           >
//                             ✕
//                           </button>
//                         </div>
//                       )
//                     )}

//                     <input
//                       type="text"
//                       value={searchEmail}
//                       onChange={(e) =>
//                         setSearchEmail(
//                           e.target.value
//                         )
//                       }
//                       onFocus={() =>
//                         setIsFocused(true)
//                       }
//                       onBlur={() =>
//                         setTimeout(
//                           () =>
//                             setIsFocused(false),
//                           150
//                         )
//                       }
//                       placeholder="Select recipients..."
//                       className="
//                       flex-1
//                       min-w-[180px]
//                       outline-none
//                       text-sm
//                       py-1
//                     "
//                     />
//                   </div>

//                   {/* DROPDOWN */}
//                   {isFocused && (
//                     <div
//                       className="
//                       absolute z-50
//                       w-full
//                       mt-2
//                       bg-white
//                       border border-gray-200
//                       rounded-2xl
//                       shadow-xl
//                       max-h-60
//                       overflow-y-auto
//                     "
//                     >
//                       {filteredParties.length ===
//                         0 && (
//                           <div className="px-4 py-3 text-sm text-gray-400">
//                             No results found
//                           </div>
//                         )}

//                       {filteredParties
//                         .filter(
//                           (p) =>
//                             !emailData.to.includes(
//                               p.email
//                             )
//                         )
//                         .map((p, i) => (
//                           <div
//                             key={i}
//                             onClick={() => {
//                               setEmailData(
//                                 (prev) => ({
//                                   ...prev,
//                                   to: [
//                                     ...prev.to,
//                                     p.email,
//                                   ],
//                                 })
//                               );

//                               setSearchEmail("");
//                             }}
//                             className="
//                             px-4 py-3
//                             hover:bg-gray-50
//                             cursor-pointer
//                             flex items-center justify-between
//                             gap-3
//                           "
//                           >
//                             <div className="min-w-0">
//                               <p className="text-sm font-medium text-gray-700 truncate">
//                                 {p.name}
//                               </p>

//                               <p className="text-xs text-gray-400 truncate">
//                                 {p.email}
//                               </p>
//                             </div>

//                             <span className="text-xs text-gray-400 whitespace-nowrap">
//                               {p.role}
//                             </span>
//                           </div>
//                         ))}
//                     </div>
//                   )}
//                 </div>

//                 {/* SUBJECT */}
//                 <div>
//                   <label className="text-sm font-medium text-gray-600 mb-2 block">
//                     Subject
//                   </label>

//                   <input
//                     type="text"
//                     placeholder="Enter subject..."
//                     value={emailData.subject}
//                     onChange={(e) =>
//                       setEmailData({
//                         ...emailData,
//                         subject:
//                           e.target.value,
//                       })
//                     }
//                     className="
//                     w-full
//                     border border-gray-200
//                     rounded-2xl
//                     px-4 py-3
//                     focus:outline-none
//                     focus:ring-2
//                     focus:ring-bronze/30
//                   "
//                   />
//                 </div>

//                 {/* MESSAGE */}
//                 <div>
//                   <label className="text-sm font-medium text-gray-600 mb-2 block">
//                     Message
//                   </label>

//                   <textarea
//                     placeholder="Write your message..."
//                     value={emailData.message}
//                     onChange={(e) =>
//                       setEmailData({
//                         ...emailData,
//                         message:
//                           e.target.value,
//                       })
//                     }
//                     rows={7}
//                     className="
//                     w-full
//                     border border-gray-200
//                     rounded-2xl
//                     px-4 py-3
//                     resize-none
//                     focus:outline-none
//                     focus:ring-2
//                     focus:ring-bronze/30
//                   "
//                   />
//                 </div>

//                 {/* ATTACHMENTS */}
//                 <div>
//                   <label className="text-sm font-medium text-gray-600 mb-3 block">
//                     Attachments
//                   </label>

//                   <label
//                     className="
//                     inline-flex items-center gap-2
//                     px-4 py-3
//                     border border-gray-200
//                     rounded-2xl
//                     cursor-pointer
//                     hover:bg-gray-50
//                     text-sm font-medium
//                     transition-all
//                   "
//                   >
//                     📎 Add Files

//                     <input
//                       type="file"
//                       multiple
//                       onChange={
//                         handleFileChange
//                       }
//                       className="hidden"
//                     />
//                   </label>

//                   {attachments.length > 0 && (
//                     <div className="mt-4 space-y-3">
//                       {attachments.map(
//                         (file, index) => (
//                           <div
//                             key={index}
//                             className="
//                             flex items-center justify-between
//                             gap-3
//                             bg-gray-50
//                             border border-gray-100
//                             px-4 py-3
//                             rounded-2xl
//                           "
//                           >
//                             <span className="truncate text-sm text-gray-700">
//                               {file.name}
//                             </span>

//                             <button
//                               onClick={() =>
//                                 removeAttachment(
//                                   index
//                                 )
//                               }
//                               className="text-red-500 hover:text-red-700"
//                             >
//                               ✕
//                             </button>
//                           </div>
//                         )
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* FOOTER */}
//               <div
//                 className="
//                 px-6 sm:px-8
//                 py-5
//                 border-t border-gray-100
//                 flex flex-col-reverse sm:flex-row
//                 justify-end
//                 gap-3
//               "
//               >
//                 <button
//                   onClick={() =>
//                     setShowEmailModal(false)
//                   }
//                   className="
//                   w-full sm:w-auto
//                   px-5 py-3
//                   border border-gray-200
//                   rounded-2xl
//                   font-medium
//                   hover:bg-gray-50
//                 "
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   onClick={handleSendEmail}
//                   className="
//                   w-full sm:w-auto
//                   bg-bronze
//                   text-white
//                   px-7 py-3
//                   rounded-2xl
//                   font-semibold
//                   hover:bg-bronze-dark
//                   transition-all
//                 "
//                 >
//                   Send Email
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
