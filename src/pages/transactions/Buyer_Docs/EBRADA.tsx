import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

/* =========================================================
   DATE / TIME HELPERS
========================================================= */

const CURRENT_YEAR = new Date().getFullYear();

const MONTHS = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
];

const HOURS = Array.from(
    { length: 24 },
    (_, index) => String(index).padStart(2, "0")
);

const MINUTES = Array.from(
    { length: 60 },
    (_, index) => String(index).padStart(2, "0")
);

const getDaysInMonth = (
    year: number,
    month: number
): number => {
    return new Date(year, month, 0).getDate();
};

/* =========================================================
   DATE NORMALIZER
   Converts common date formats to YYYY-MM-DD
========================================================= */

const formatDateForInput = (value: any): string => {
    if (!value) return "";

    if (value instanceof Date && !isNaN(value.getTime())) {
        const year = value.getFullYear();
        const month = String(value.getMonth() + 1).padStart(2, "0");
        const day = String(value.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    const stringValue = String(value).trim();

    if (!stringValue) return "";

    /* YYYY-MM-DD */
    if (/^\d{4}-\d{2}-\d{2}$/.test(stringValue)) {
        return stringValue;
    }

    /* ISO date */
    if (
        /^\d{4}-\d{2}-\d{2}T/.test(stringValue)
    ) {
        return stringValue.substring(0, 10);
    }

    /* YYYY/MM/DD */
    if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(stringValue)) {
        const [year, month, day] =
            stringValue.split("/");

        return `${year}-${String(month).padStart(
            2,
            "0"
        )}-${String(day).padStart(2, "0")}`;
    }

    /* DD/MM/YYYY */
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(stringValue)) {
        const [day, month, year] =
            stringValue.split("/");

        return `${year}-${String(month).padStart(
            2,
            "0"
        )}-${String(day).padStart(2, "0")}`;
    }

    return "";
};

/* =========================================================
   TIME NORMALIZER
   Converts common time formats to HH:mm
========================================================= */

const formatTimeForInput = (value: any): string => {
    if (!value) return "";

    const stringValue = String(value).trim();

    if (!stringValue) return "";

    /* HH:mm:ss */
    const twentyFourHourWithSeconds =
        stringValue.match(
            /^(\d{1,2}):(\d{2})(?::\d{2})?$/
        );

    if (twentyFourHourWithSeconds) {
        const hour = Number(
            twentyFourHourWithSeconds[1]
        );
        const minute = Number(
            twentyFourHourWithSeconds[2]
        );

        if (
            hour >= 0 &&
            hour <= 23 &&
            minute >= 0 &&
            minute <= 59
        ) {
            return `${String(hour).padStart(
                2,
                "0"
            )}:${String(minute).padStart(2, "0")}`;
        }
    }

    /* 12-hour format - 10:30 AM */
    const twelveHour = stringValue.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    );

    if (twelveHour) {
        let hour = Number(twelveHour[1]);
        const minute = Number(twelveHour[2]);
        const period = twelveHour[3].toUpperCase();

        if (
            hour >= 1 &&
            hour <= 12 &&
            minute >= 0 &&
            minute <= 59
        ) {
            if (period === "AM" && hour === 12) {
                hour = 0;
            }

            if (period === "PM" && hour !== 12) {
                hour += 12;
            }

            return `${String(hour).padStart(
                2,
                "0"
            )}:${String(minute).padStart(2, "0")}`;
        }
    }

    return "";
};

/* =========================================================
   DATE PARTS COMPONENT
========================================================= */

type DatePartsProps = {
    label: string;
    dateValue: string;
    onChange: (value: string) => void;
    minYear?: number;
    maxYear?: number;
};

function DateParts({
    label,
    dateValue,
    onChange,
    minYear = CURRENT_YEAR - 20,
    maxYear = CURRENT_YEAR + 30,
}: DatePartsProps) {
    const [month, setMonth] = useState("");
    const [day, setDay] = useState("");
    const [year, setYear] = useState("");

    /* -----------------------------------------
       Sync API / parent value into selectors
    ----------------------------------------- */
    useEffect(() => {
        const normalized = formatDateForInput(
            dateValue
        );

        if (!normalized) {
            setMonth("");
            setDay("");
            setYear("");
            return;
        }

        const parts = normalized.split("-");

        if (parts.length !== 3) return;

        setYear(parts[0]);
        setMonth(parts[1]);
        setDay(parts[2]);
    }, [dateValue]);

    /* -----------------------------------------
       Generate year list
    ----------------------------------------- */
    const years = Array.from(
        {
            length:
                maxYear - minYear + 1,
        },
        (_, index) =>
            String(maxYear - index)
    );

    const numericYear = Number(year);
    const numericMonth = Number(month);

    const daysInMonth =
        numericYear &&
        numericMonth
            ? getDaysInMonth(
                  numericYear,
                  numericMonth
              )
            : 31;

    const days = Array.from(
        { length: daysInMonth },
        (_, index) =>
            String(index + 1).padStart(2, "0")
    );

    /* -----------------------------------------
       Update complete date
    ----------------------------------------- */
    const updateDate = (
        nextMonth: string,
        nextDay: string,
        nextYear: string
    ) => {
        if (
            nextMonth &&
            nextDay &&
            nextYear
        ) {
            onChange(
                `${nextYear}-${nextMonth}-${nextDay}`
            );
        }
    };

    const handleMonthChange = (
        value: string
    ) => {
        let nextDay = day;

        if (value && year && day) {
            const maxDays = getDaysInMonth(
                Number(year),
                Number(value)
            );

            if (Number(day) > maxDays) {
                nextDay = String(maxDays).padStart(
                    2,
                    "0"
                );
                setDay(nextDay);
            }
        }

        setMonth(value);

        updateDate(
            value,
            nextDay,
            year
        );
    };

    const handleDayChange = (
        value: string
    ) => {
        setDay(value);

        updateDate(
            month,
            value,
            year
        );
    };

    const handleYearChange = (
        value: string
    ) => {
        let nextDay = day;

        if (value && month && day) {
            const maxDays = getDaysInMonth(
                Number(value),
                Number(month)
            );

            if (Number(day) > maxDays) {
                nextDay = String(maxDays).padStart(
                    2,
                    "0"
                );
                setDay(nextDay);
            }
        }

        setYear(value);

        updateDate(
            month,
            nextDay,
            value
        );
    };

    return (
        <div className="min-w-0 w-full">
            <label className="mb-2 block text-sm font-medium text-gray-700">
                {label}
            </label>

            <div className="grid min-w-0 grid-cols-3 gap-2">
                {/* MONTH */}
                <select
                    value={month}
                    onChange={(e) =>
                        handleMonthChange(
                            e.target.value
                        )
                    }
                    className="input min-w-0 w-full"
                >
                    <option value="">
                        Month
                    </option>

                    {MONTHS.map((item) => (
                        <option
                            key={item.value}
                            value={item.value}
                        >
                            {item.label}
                        </option>
                    ))}
                </select>

                {/* DAY */}
                <select
                    value={day}
                    onChange={(e) =>
                        handleDayChange(
                            e.target.value
                        )
                    }
                    className="input min-w-0 w-full"
                >
                    <option value="">
                        Day
                    </option>

                    {days.map((item) => (
                        <option
                            key={item}
                            value={item}
                        >
                            {item}
                        </option>
                    ))}
                </select>

                {/* YEAR */}
                <select
                    value={year}
                    onChange={(e) =>
                        handleYearChange(
                            e.target.value
                        )
                    }
                    className="input min-w-0 w-full"
                >
                    <option value="">
                        Year
                    </option>

                    {years.map((item) => (
                        <option
                            key={item}
                            value={item}
                        >
                            {item}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}

/* =========================================================
   TIME PARTS COMPONENT
========================================================= */

type TimePartsProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
};

function TimeParts({
    label,
    value,
    onChange,
}: TimePartsProps) {
    const [hour, setHour] = useState("");
    const [minute, setMinute] = useState("");

    /* -----------------------------------------
       Sync saved/API time
    ----------------------------------------- */
    useEffect(() => {
        const normalized =
            formatTimeForInput(value);

        if (!normalized) {
            setHour("");
            setMinute("");
            return;
        }

        const parts = normalized.split(":");

        if (parts.length !== 2) return;

        setHour(parts[0]);
        setMinute(parts[1]);
    }, [value]);

    const updateTime = (
        nextHour: string,
        nextMinute: string
    ) => {
        if (
            nextHour !== "" &&
            nextMinute !== ""
        ) {
            onChange(
                `${nextHour}:${nextMinute}`
            );
        }
    };

    const handleHourChange = (
        nextHour: string
    ) => {
        setHour(nextHour);

        updateTime(
            nextHour,
            minute
        );
    };

    const handleMinuteChange = (
        nextMinute: string
    ) => {
        setMinute(nextMinute);

        updateTime(
            hour,
            nextMinute
        );
    };

    return (
        <div className="min-w-0 w-full">
            <label className="mb-2 block text-sm font-medium text-gray-700">
                {label}
            </label>

            <div className="grid min-w-0 grid-cols-2 gap-2">
                {/* HOUR */}
                <select
                    value={hour}
                    onChange={(e) =>
                        handleHourChange(
                            e.target.value
                        )
                    }
                    className="input min-w-0 w-full"
                >
                    <option value="">
                        Hour
                    </option>

                    {HOURS.map((item) => (
                        <option
                            key={item}
                            value={item}
                        >
                            {item}
                        </option>
                    ))}
                </select>

                {/* MINUTE */}
                <select
                    value={minute}
                    onChange={(e) =>
                        handleMinuteChange(
                            e.target.value
                        )
                    }
                    className="input min-w-0 w-full"
                >
                    <option value="">
                        Minute
                    </option>

                    {MINUTES.map((item) => (
                        <option
                            key={item}
                            value={item}
                        >
                            {item}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function BuyerAgreement() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] =
        useSearchParams();

    const mode =
        searchParams.get("mode");

    const isAdmin = mode === "admin";

    const [
        checkingTransactionAuth,
        setCheckingTransactionAuth,
    ] = useState(isAdmin);

    const [step, setStep] = useState(1);

    /* -----------------------------------------
       Track API loading
       This prevents current date/time from
       being set before saved data loads.
    ----------------------------------------- */
    const [
        loadingExistingData,
        setLoadingExistingData,
    ] = useState(!!id);

    /* =====================================================
       FORM DATA
    ===================================================== */

    const [formData, setFormData] =
        useState({
            agreementNumber: "",
            brokerageName1: "",
            brokerageName2: "",
            buyerName1: "",
            buyerName2: "",
            propertyType: "",
            marketAreas: "",
            designatedAgentName: "",
            startDate: "",
            startYear: "",
            startTime: "",
            endDate: "",
            endYear: "",
            endTime: "",
            agentServices: "",
            daysAfterAgreement: "",
            ourFee: "",
            retainerAmount: "",
            retainerMonth: "",
            retainerDay: "",
            retainerYear: "",
            refundDays: "",
            otherPaymentTerms: "",
            contractDaysAfterAgreement: "",
            paymentAfterPurchaseDays: "",
            refundDifferenceDays: "",
            differencePaymentDays: "",
            reasonableExpenses: "",
            additionalTerms: "",
            attachedDocuments: "",
            buyer1Name: "",
            buyer1Address: "",
            buyer1Phone: "",
            buyer1Fax: "",
            buyer1Email: "",
            buyer2Name: "",
            buyer2Address: "",
            buyer2Phone: "",
            buyer2Fax: "",
            buyer2Email: "",
            brokerageName: "",
            brokerageAddress: "",
            brokeragePhone: "",
            brokerageFax: "",
            brokerageEmail: "",
            repName: "",
            repPhone: "",
            repFax: "",
            repEmail: "",
            signedDateM: "",
            signedDateD: "",
            signedYear: "",
            buyersig1: "",
            buyersig2: "",
            witness1sig: "",
            witness2sig: "",
            agentsig: "",
            buyerSignatureEmail1: "",
            buyerSignatureEmail2: "",
            witness1Email: "",
            witness2Email: "",
            agentEmail: "",
        });

    /* =====================================================
       TRANSACTION AUTH
    ===================================================== */

    useEffect(() => {
        if (!isAdmin) {
            setCheckingTransactionAuth(false);
            return;
        }

        const transactionUser =
            localStorage.getItem(
                "transactionUser"
            );

        if (!transactionUser) {
            navigate(
                "/admin/transactions/login",
                {
                    replace: true,
                }
            );
            return;
        }

        try {
            const parsedUser =
                JSON.parse(
                    transactionUser
                );

            if (
                !parsedUser ||
                typeof parsedUser !==
                    "object"
            ) {
                localStorage.removeItem(
                    "transactionUser"
                );

                navigate(
                    "/admin/transactions/login",
                    {
                        replace: true,
                    }
                );

                return;
            }

            setCheckingTransactionAuth(
                false
            );
        } catch (error) {
            console.error(
                "Invalid transaction user:",
                error
            );

            localStorage.removeItem(
                "transactionUser"
            );

            navigate(
                "/admin/transactions/login",
                {
                    replace: true,
                }
            );
        }
    }, [isAdmin, navigate]);

    /* =====================================================
       LOAD SAVED DATA
    ===================================================== */

    useEffect(() => {
    if (!id) {
        setLoadingExistingData(false);
        return;
    }

    const loadData = async () => {
        setLoadingExistingData(true);

        let controller: AbortController | null = null;

        let timeout: ReturnType<typeof setTimeout> | null = null;

        try {
            controller = new AbortController();

            timeout = setTimeout(() => {
                controller?.abort();
            }, 15000);

            const [
                partyRes,
                transactionRes,
                adminRes,
                ebradaRes,
            ] = await Promise.all([
                fetch(
                    `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
                    {
                        signal: controller.signal,
                    }
                ),

                fetch(
                    `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
                    {
                        signal: controller.signal,
                    }
                ),

                fetch(
                    `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
                    {
                        signal: controller.signal,
                    }
                ),

                fetch(
                    `https://realtorparth.ca/api/ebradapdf/buyeragreement/user/${id}`,
                    {
                        signal: controller.signal,
                    }
                ),
            ]);

            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }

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
                ebradaJson,
            ] = await Promise.all([
                parseJSON(partyRes),
                parseJSON(transactionRes),
                parseJSON(adminRes),
                parseJSON(ebradaRes),
            ]);

            if (
                !partyRes.ok ||
                !transactionRes.ok ||
                !adminRes.ok ||
                !ebradaRes.ok
            ) {
                throw new Error("Failed to load data");
            }

            const partysettings =
                partysettingsJson?.data || {};

            const transactionsettings =
                transactionJson?.data || {};

            const settings =
                adminJson?.data || {};

            const cleanData =
                ebradaJson?.data || {};

            /* =====================================
               IDENTITY DATA
            ===================================== */

            const passport =
                partysettings
                    ?.identityData
                    ?.passport
                    ?.fullName
                    ? partysettings.identityData.passport
                    : null;

            const license =
                partysettings
                    ?.identityData
                    ?.license
                    ?.fullName
                    ? partysettings.identityData.license
                    : null;

            /*
             * Do NOT use partysettings.name here.
             * It may be the document/party name rather
             * than the actual client identity.
             */
            const buyerFullName =
                passport?.fullName ||
                license?.fullName ||
                "";

            /* =====================================
               CURRENT DATE / TIME
               
               These are ONLY fallback values.
               Saved values always have priority.
            ===================================== */

            const now = new Date();

            const currentYear =
                now.getFullYear();

            const currentMonth =
                String(
                    now.getMonth() + 1
                ).padStart(2, "0");

            const currentDay =
                String(
                    now.getDate()
                ).padStart(2, "0");

            const currentHour =
                String(
                    now.getHours()
                ).padStart(2, "0");

            const currentMinute =
                String(
                    now.getMinutes()
                ).padStart(2, "0");

            const currentDate =
                `${currentYear}-${currentMonth}-${currentDay}`;

            const currentTime =
                `${currentHour}:${currentMinute}`;

            /* =====================================
               SAVED DATE VALUES
            ===================================== */

            const savedStartDate =
                formatDateForInput(
                    cleanData?.startDate
                );

            const savedEndDate =
                formatDateForInput(
                    cleanData?.endDate
                );

            const savedStartTime =
                formatTimeForInput(
                    cleanData?.startTime
                );

            const savedEndTime =
                formatTimeForInput(
                    cleanData?.endTime
                );

            /* =====================================
               FINAL AGREEMENT BEGIN DATE

               Priority:

               1. Saved API date
               2. Existing React state
               3. Current date

               This means:
               - Existing agreement -> saved date
               - New/empty agreement -> today
            ===================================== */

            const finalStartDate =
                savedStartDate ||
                cleanData?.startDate ||
                currentDate;

            const normalizedStartDate =
                formatDateForInput(
                    finalStartDate
                ) || currentDate;

            /* =====================================
               FINAL AGREEMENT BEGIN TIME

               Priority:

               1. Saved API time
               2. Existing React state
               3. Current time
            ===================================== */

            const finalStartTime =
                savedStartTime ||
                cleanData?.startTime ||
                currentTime;

            const normalizedStartTime =
                formatTimeForInput(
                    finalStartTime
                ) || currentTime;

            /* =====================================
               END DATE

               End date does NOT automatically
               become today's date because it is
               not the Agreement Begins date.

               Saved value remains untouched.
            ===================================== */

            const finalEndDate =
                savedEndDate ||
                cleanData?.endDate ||
                "";

            const normalizedEndDate =
                formatDateForInput(
                    finalEndDate
                ) || "";

            const finalEndTime =
                savedEndTime ||
                cleanData?.endTime ||
                "";

            const normalizedEndTime =
                formatTimeForInput(
                    finalEndTime
                ) || "";

            /* =====================================
               SET FORM DATA
               
               IMPORTANT:
               Saved API data has highest priority.
            ===================================== */

            setFormData((prev) => {
                /*
                 * If saved start date exists,
                 * use its year.
                 *
                 * Otherwise use the current year.
                 */
                const nextStartYear =
                    normalizedStartDate
                        ? normalizedStartDate.substring(
                              0,
                              4
                          )
                        : String(
                              currentYear
                          );

                /*
                 * End year only exists when
                 * an end date exists.
                 */
                const nextEndYear =
                    normalizedEndDate
                        ? normalizedEndDate.substring(
                              0,
                              4
                          )
                        : cleanData?.endYear ||
                          prev.endYear ||
                          "";

                return {
                    ...prev,

                    /*
                     * =================================
                     * SAVED API DATA
                     *
                     * Put this first, then explicitly
                     * set the fields below so our
                     * fallback logic works correctly.
                     * =================================
                     */
                    ...cleanData,

                    /* =================================
                       BUYER
                    ================================= */

                    buyerName1:
                        cleanData?.buyerName1 ||
                        prev.buyerName1 ||
                        buyerFullName,

                    buyer1Name:
                        cleanData?.buyer1Name ||
                        prev.buyer1Name ||
                        buyerFullName,

                    buyer2Name:
                        cleanData?.buyer2Name ||
                        prev.buyer2Name ||
                        "",

                    buyer1Phone:
                        cleanData?.buyer1Phone ||
                        prev.buyer1Phone ||
                        partysettings?.phone ||
                        "",

                    buyer1Email:
                        cleanData?.buyer1Email ||
                        prev.buyer1Email ||
                        partysettings?.email ||
                        "",

                    /* =================================
                       SIGNATURE EMAILS
                    ================================= */

                    buyerSignatureEmail1:
                        cleanData?.buyerSignatureEmail1 ||
                        prev.buyerSignatureEmail1 ||
                        partysettings?.email ||
                        "",

                    buyerSignatureEmail2:
                        cleanData?.buyerSignatureEmail2 ||
                        prev.buyerSignatureEmail2 ||
                        "",

                    witness1Email:
                        cleanData?.witness1Email ||
                        prev.witness1Email ||
                        "",

                    witness2Email:
                        cleanData?.witness2Email ||
                        prev.witness2Email ||
                        "",

                    agentEmail:
                        cleanData?.agentEmail ||
                        prev.agentEmail ||
                        settings?.repEmail ||
                        "",

                    /* =================================
                       SIGNATURE NAMES
                    ================================= */

                    buyersig1:
                        cleanData?.buyersig1 ||
                        prev.buyersig1 ||
                        buyerFullName,

                    /* =================================
                       AGREEMENT
                    ================================= */

                    agreementNumber:
                        cleanData?.agreementNumber ||
                        prev.agreementNumber ||
                        transactionsettings?.agreementnumber ||
                        "",

                    /* =================================
                       BROKERAGE
                    ================================= */

                    brokerageName1:
                        cleanData?.brokerageName1 ||
                        prev.brokerageName1 ||
                        settings?.brokerageName ||
                        "",

                    brokerageName:
                        cleanData?.brokerageName ||
                        prev.brokerageName ||
                        settings?.brokerageName ||
                        "",

                    brokerageName2:
                        cleanData?.brokerageName2 ||
                        prev.brokerageName2 ||
                        settings?.repName ||
                        "",

                    /* =================================
                       DESIGNATED AGENT
                    ================================= */

                    designatedAgentName:
                        cleanData?.designatedAgentName ||
                        prev.designatedAgentName ||
                        settings?.repName ||
                        "",

                    agentsig:
                        cleanData?.agentsig ||
                        prev.agentsig ||
                        settings?.repName ||
                        "",

                    /* =================================
                       BROKERAGE ADDRESS
                    ================================= */

                    brokerageAddress:
                        cleanData?.brokerageAddress ||
                        prev.brokerageAddress ||
                        `${settings?.brokerageStreetNum || ""} ${
                            settings?.brokerageStreet || ""
                        } ${
                            settings?.brokerageCity || ""
                        } ${
                            settings?.brokerageState || ""
                        } ${
                            settings?.brokeragePostalCode || ""
                        }`.trim(),

                    brokeragePhone:
                        cleanData?.brokeragePhone ||
                        prev.brokeragePhone ||
                        settings?.brokeragePhone ||
                        "",

                    brokerageEmail:
                        cleanData?.brokerageEmail ||
                        prev.brokerageEmail ||
                        settings?.brokerageEmail ||
                        "",

                    /* =================================
                       REPRESENTATIVE
                    ================================= */

                    repName:
                        cleanData?.repName ||
                        prev.repName ||
                        settings?.repName ||
                        "",

                    repPhone:
                        cleanData?.repPhone ||
                        prev.repPhone ||
                        settings?.repPhone ||
                        "",

                    repEmail:
                        cleanData?.repEmail ||
                        prev.repEmail ||
                        settings?.repEmail ||
                        "",

                    /* =================================
                       AGREEMENT BEGINS

                       THIS IS THE IMPORTANT PART.

                       Existing saved date:
                       -> KEEP SAVED DATE

                       No saved date:
                       -> USE TODAY

                       Existing saved time:
                       -> KEEP SAVED TIME

                       No saved time:
                       -> USE CURRENT TIME
                    ================================= */

                    startDate:
                        normalizedStartDate,

                    startYear:
                        nextStartYear,

                    startTime:
                        normalizedStartTime,

                    /* =================================
                       AGREEMENT ENDS

                       Saved value remains unchanged.
                    ================================= */

                    endDate:
                        normalizedEndDate,

                    endYear:
                        nextEndYear,

                    endTime:
                        normalizedEndTime,
                };
            });
        } catch (err: any) {
            console.error(
                "LOAD ERROR:",
                err
            );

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
                    "Server Down or Network error"
                );
            } else {
                toast.error(
                    err?.message ||
                        "Failed to load data"
                );
            }
        } finally {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }

            setLoadingExistingData(
                false
            );
        }
    };

    loadData();
}, [id]);

    /* =====================================================
       SET CURRENT DATE + TIME FOR NEW / EMPTY AGREEMENT

       IMPORTANT:
       This happens ONLY after API loading finishes.

       Therefore existing saved values are never overwritten.
    ===================================================== */

    useEffect(() => {
        if (loadingExistingData) {
            return;
        }

        /*
         * If either value already exists,
         * don't automatically replace it.
         */
        if (
            formData.startDate ||
            formData.startTime
        ) {
            return;
        }

        const now = new Date();

        const year =
            now.getFullYear();

        const month = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            now.getDate()
        ).padStart(2, "0");

        const hours = String(
            now.getHours()
        ).padStart(2, "0");

        const minutes = String(
            now.getMinutes()
        ).padStart(2, "0");

        const currentDate =
            `${year}-${month}-${day}`;

        const currentTime =
            `${hours}:${minutes}`;

        setFormData(
            (prev) => {
                /*
                 * Double-check again before updating.
                 */
                if (
                    prev.startDate ||
                    prev.startTime
                ) {
                    return prev;
                }

                return {
                    ...prev,
                    startDate:
                        currentDate,
                    startYear:
                        String(year),
                    startTime:
                        currentTime,
                };
            }
        );
    }, [
        loadingExistingData,
        formData.startDate,
        formData.startTime,
    ]);

    /* =====================================================
       INPUT CHANGE
    ===================================================== */

    const handleChange = (
        e: any
    ) => {
        const {
            name,
            value,
        } = e.target;

        setFormData(
            (prev) => ({
                ...prev,
                [name]: value,
            })
        );
    };

    /* =====================================================
       DATE FIELD UPDATE
    ===================================================== */

    const updateDateField = (
        field: string,
        value: string
    ) => {
        setFormData(
            (prev) => {
                const next = {
                    ...prev,
                    [field]: value,
                };

                /*
                 * Keep startYear synchronized
                 * with startDate.
                 */
                if (
                    field ===
                        "startDate" &&
                    value
                ) {
                    next.startYear =
                        value.substring(
                            0,
                            4
                        );
                }

                /*
                 * Keep endYear synchronized
                 * with endDate.
                 */
                if (
                    field ===
                        "endDate" &&
                    value
                ) {
                    next.endYear =
                        value.substring(
                            0,
                            4
                        );
                }

                /*
                 * Retainer date is stored as:
                 * retainerMonth
                 * retainerDay
                 * retainerYear
                 *
                 * No conversion needed here.
                 */

                return next;
            }
        );
    };

    /* =====================================================
       SUBMIT
    ===================================================== */

    const handleSubmit = async (
        e: any,
        sendEmail = false
    ) => {
        e.preventDefault();

        if (!id) {
            toast.error(
                "Party not found"
            );
            return;
        }

        try {
            const payload = {
                ...formData,

                /*
                 * Always send normalized date/time.
                 */
                startDate:
                    formatDateForInput(
                        formData.startDate
                    ),

                endDate:
                    formatDateForInput(
                        formData.endDate
                    ),

                startYear:
                    formData.startDate
                        ? formData.startDate.substring(
                              0,
                              4
                          )
                        : formData.startYear,

                endYear:
                    formData.endDate
                        ? formData.endDate.substring(
                              0,
                              4
                          )
                        : formData.endYear,

                startTime:
                    formatTimeForInput(
                        formData.startTime
                    ),

                endTime:
                    formatTimeForInput(
                        formData.endTime
                    ),

                partyId: id,
                sendEmail,
                isAdmin,
            };

            const controller =
                new AbortController();

            const timeout =
                setTimeout(
                    () =>
                        controller.abort(),
                    20000
                );

            const res =
                await fetch(
                    "https://realtorparth.ca/api/ebradapdf/buyeragreement/generate-pdf",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type":
                                "application/json",
                        },
                        body: JSON.stringify(
                            payload
                        ),
                        signal:
                            controller.signal,
                    }
                );

            clearTimeout(timeout);

            if (!res.ok) {
                throw new Error(
                    "Request failed"
                );
            }

            const contentType =
                res.headers.get(
                    "content-type"
                );

            /* =====================================
               ADMIN → PDF DOWNLOAD
            ===================================== */

            if (
                contentType?.includes(
                    "application/pdf"
                )
            ) {
                const blob =
                    await res.blob();

                if (!blob) {
                    throw new Error(
                        "Invalid PDF response"
                    );
                }

                const url =
                    window.URL.createObjectURL(
                        blob
                    );

                const link =
                    document.createElement(
                        "a"
                    );

                link.href = url;
                link.download =
                    "Buyer_Agreement.pdf";

                document.body.appendChild(
                    link
                );

                link.click();

                link.remove();

                window.URL.revokeObjectURL(
                    url
                );

                toast.success(
                    "Updated successfully ✅"
                );

                return;
            }

            /* =====================================
               NORMAL SAVE
            ===================================== */

            try {
                await res.json();
            } catch {
                throw new Error(
                    "Invalid server response"
                );
            }

            toast.success(
                "Exclusive Buyer Representation Agreement saved ✅"
            );
        } catch (err: any) {
            console.error(err);

            if (
                err.name ===
                "AbortError"
            ) {
                toast.error(
                    "Request timed out"
                );
            } else if (
                err.name ===
                "TypeError"
            ) {
                toast.error(
                    "Server Down or Network error"
                );
            } else {
                toast.error(
                    err.message ||
                        "Error processing request"
                );
            }
        }
    };

    /* =====================================================
       STEP NAVIGATION
    ===================================================== */

    const nextStep = () =>
        setStep(
            (prev) =>
                Math.min(
                    prev + 1,
                    4
                )
        );

    const prevStep = () =>
        setStep(
            (prev) =>
                Math.max(
                    prev - 1,
                    1
                )
        );

    /* =====================================================
       AUTH LOADING
    ===================================================== */

    if (
        isAdmin &&
        checkingTransactionAuth
    ) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center px-4">
                <p className="text-center text-sm text-slate-500 sm:text-base">
                    Checking transaction
                    authentication...
                </p>
            </div>
        );
    }

    /* =====================================================
       MAIN UI
    ===================================================== */

    return (
        <div className="w-full min-w-0 overflow-x-hidden px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl min-w-0">
                {/* ADMIN MESSAGE */}
                {isAdmin && (
                    <p className="mb-3 text-center text-xs font-medium text-blue-600 sm:text-left sm:text-sm">
                        Admin Mode – You can
                        edit but not change
                        workflow
                    </p>
                )}

                {/* TITLE */}
                <h1 className="mb-6 text-center text-xl font-bold leading-tight sm:text-2xl md:text-3xl">
                    EXCLUSIVE BUYER REPRESENTATION AGREEMENT
                </h1>

                {/* =================================================
                    STEP INDICATOR
                ================================================= */}

                <div className="mb-8 flex flex-wrap items-center justify-center gap-1 sm:gap-3 md:gap-4">
                    {[1, 2, 3, 4].map(
                        (
                            s,
                            index
                        ) => (
                            <div
                                key={s}
                                className="flex items-center"
                            >
                                <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all duration-200 sm:h-9 sm:w-9 sm:text-sm md:h-10 md:w-10 ${
                                        step ===
                                        s
                                            ? "scale-105 bg-blue-600 text-white shadow-md"
                                            : step >
                                              s
                                            ? "bg-green-500 text-white"
                                            : "bg-gray-200 text-gray-600"
                                    }`}
                                >
                                    {s}
                                </div>

                                {index !==
                                    3 && (
                                    <div
                                        className={`mx-1 h-[2px] w-3 sm:mx-2 sm:w-8 md:w-10 ${
                                            step >
                                            s
                                                ? "bg-green-500"
                                                : "bg-gray-300"
                                        }`}
                                    />
                                )}
                            </div>
                        )
                    )}
                </div>

                {/* =================================================
                    STEP 1
                ================================================= */}


                {step === 1 && (
                    <div className="space-y-8">
                        {/* HEADER */}
                        <div className="flex flex-col justify-between gap-4 md:flex-row">
                            <div className="text-sm">
                                <span className="font-semibold">AREA</span>{" "}
                                Alberta Real Estate Association
                            </div>

                            <div className="w-full md:max-w-[260px]">
                                <label className="mb-1 block text-sm">
                                    Real Estate Agreement Reference Number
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

                        {/* TITLE */}
                        <div className="space-y-1 text-center">
                            <h2 className="text-lg font-semibold sm:text-xl">
                                EXCLUSIVE BUYER REPRESENTATION AGREEMENT
                            </h2>

                            <p className="text-sm text-gray-600 sm:text-base">
                                An Agreement to Exclusively Represent a Buyer
                            </p>

                            <p className="text-xs text-red-500 sm:text-sm">
                                (For Use in Designated Agency Brokerages)
                            </p>

                            <p className="font-medium text-gray-700">
                                Between
                            </p>
                        </div>

                        {/* BROKERAGE / BUYER */}
                        <div className="grid min-w-0 gap-6 md:grid-cols-2">
                            <div className="min-w-0 space-y-3">
                                <h4 className="font-semibold">
                                    THE BROKERAGE (WE)
                                </h4>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Full Legal Name of the Real Estate Brokerage
                                    </label>

                                    <input
                                        name="brokerageName1"
                                        value={formData.brokerageName1}
                                        placeholder="Enter the Brokerage's Full Legal Name"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 100);
                                            handleChange({
                                                target: {
                                                    name: "brokerageName1",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.brokerageName1?.length || 0}/100
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Full Legal Name of the Brokerage Representative
                                    </label>

                                    <input
                                        name="brokerageName2"
                                        value={formData.brokerageName2}
                                        placeholder="Enter the Representative's Full Legal Name"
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

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.brokerageName2?.length || 0}/100
                                    </span>
                                </div>
                            </div>

                            <div className="min-w-0 space-y-3">
                                <h4 className="font-semibold">
                                    THE BUYER (YOU)
                                </h4>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Full Legal Name of Buyer 1
                                    </label>

                                    <input
                                        name="buyerName1"
                                        value={formData.buyerName1}
                                        placeholder="Enter Buyer 1's Full Legal Name"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 80);
                                            handleChange({
                                                target: {
                                                    name: "buyerName1",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.buyerName1?.length || 0}/80
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Full Legal Name of Buyer 2 (If Applicable)
                                    </label>

                                    <input
                                        name="buyerName2"
                                        value={formData.buyerName2}
                                        placeholder="Enter Buyer 2's Full Legal Name"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 80);
                                            handleChange({
                                                target: {
                                                    name: "buyerName2",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.buyerName2?.length || 0}/80
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* PROPERTY */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                1. THE PROPERTY (BUYER'S SEARCH CRITERIA)
                            </h3>

                            <div className="mt-3 grid min-w-0 gap-4 md:grid-cols-2">
                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Type of Real Estate Property the Buyer Wishes to Purchase
                                    </label>

                                    <input
                                        name="propertyType"
                                        value="Single Family Home"
                                        placeholder="Enter the Desired Property Type"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 100);
                                            handleChange({
                                                target: {
                                                    name: "propertyType",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.propertyType?.length || 0}/100
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label className="mb-1 text-sm font-medium">
                                        Geographic Areas or Locations Where the Buyer Wishes to Purchase Property
                                    </label>

                                    <input
                                        name="marketAreas"
                                        value={formData.marketAreas}
                                        placeholder="Enter Preferred Market Areas or Locations"
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 100);
                                            handleChange({
                                                target: {
                                                    name: "marketAreas",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.marketAreas?.length || 0}/100
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* AGENCY RELATIONSHIP */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                2. OUR AGENCY RELATIONSHIP
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Full Legal Name of the Designated Agent Responsible for Representing the Buyer
                                </label>

                                <input
                                    name="designatedAgentName"
                                    value={formData.designatedAgentName}
                                    placeholder="Enter the Designated Agent's Full Legal Name"
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 150);
                                        handleChange({
                                            target: {
                                                name: "designatedAgentName",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.designatedAgentName?.length || 0}/150
                                </span>
                            </div>

                            {/* AGREEMENT BEGIN DATE AND TIME */}
                            <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                                <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_260px] lg:items-end">
                                    <DateParts
                                        label="Date on Which This Exclusive Buyer Representation Agreement Begins"
                                        dateValue={formData.startDate}
                                        onChange={(value) =>
                                            updateDateField("startDate", value)
                                        }
                                        minYear={CURRENT_YEAR - 20}
                                        maxYear={CURRENT_YEAR + 30}
                                    />

                                    <TimeParts
                                        label="Time at Which This Agreement Becomes Effective"
                                        value={formData.startTime}
                                        onChange={(value) =>
                                            updateDateField("startTime", value)
                                        }
                                    />
                                </div>
                            </div>

                            {/* AGREEMENT END DATE AND TIME */}
                            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                                <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_260px] lg:items-end">
                                    <DateParts
                                        label="Date on Which This Exclusive Buyer Representation Agreement Ends"
                                        dateValue={formData.endDate}
                                        onChange={(value) =>
                                            updateDateField("endDate", value)
                                        }
                                        minYear={CURRENT_YEAR - 20}
                                        maxYear={CURRENT_YEAR + 30}
                                    />

                                    <TimeParts
                                        label="Time at Which This Agreement Expires"
                                        value={formData.endTime}
                                        onChange={(value) =>
                                            updateDateField("endTime", value)
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        {/* SERVICES */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                5. SERVICES TO BE PROVIDED BY THE BROKERAGE
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <label className="mb-1 text-sm font-medium">
                                    Description of the Real Estate Services, Professional Assistance, and Representation to Be Provided to the Buyer
                                </label>

                                <textarea
                                    name="agentServices"
                                    value={formData.agentServices}
                                    rows={4}
                                    placeholder="Describe the Real Estate Services and Professional Assistance to Be Provided to the Buyer..."
                                    onChange={(e) => {
                                        const value = e.target.value.slice(0, 500);
                                        handleChange({
                                            target: {
                                                name: "agentServices",
                                                value,
                                            },
                                        });
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.agentServices?.length || 0}/500
                                </span>
                            </div>
                        </div>
                    </div>
                )}


                {/* {step === 1 && (
                    <div className="space-y-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row">
                            <div className="text-sm">
                                <span className="font-semibold">
                                    AREA
                                </span>{" "}
                                Alberta Real Estate
                                Association
                            </div>

                            <div className="w-full md:max-w-[260px]">
                                <label className="mb-1 block text-sm">
                                    Agreement Number
                                </label>

                                <input
                                    type="text"
                                    name="agreementNumber"
                                    value={
                                        formData.agreementNumber
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    className="input w-full"
                                />
                            </div>
                        </div>

                        <hr />

                        <div className="space-y-1 text-center">
                            <h2 className="text-lg font-semibold sm:text-xl">
                                EXCLUSIVE BUYER
                                REPRESENTATION AGREEMENT
                            </h2>

                            <p className="text-sm text-gray-600 sm:text-base">
                                An Agreement to
                                Exclusively Represent a
                                Buyer
                            </p>

                            <p className="text-xs text-red-500 sm:text-sm">
                                (For Use in Designated
                                Agency Brokerages)
                            </p>

                            <p className="font-medium text-gray-700">
                                Between
                            </p>
                        </div>

                        <div className="grid min-w-0 gap-6 md:grid-cols-2">
                            <div className="min-w-0 space-y-3">
                                <h4 className="font-semibold">
                                    THE BROKERAGE (WE)
                                </h4>

                                <div className="flex min-w-0 w-full flex-col">
                                    <input
                                        name="brokerageName1"
                                        value={
                                            formData.brokerageName1
                                        }
                                        placeholder="Name"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        100
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "brokerageName1",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.brokerageName1?.length ||
                                            0}
                                        /100
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <input
                                        name="brokerageName2"
                                        value={
                                            formData.brokerageName2
                                        }
                                        placeholder="Name"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        100
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "brokerageName2",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.brokerageName2?.length ||
                                            0}
                                        /100
                                    </span>
                                </div>
                            </div>

                            <div className="min-w-0 space-y-3">
                                <h4 className="font-semibold">
                                    THE BUYER (YOU)
                                </h4>

                                <div className="flex min-w-0 w-full flex-col">
                                    <input
                                        name="buyerName1"
                                        value={
                                            formData.buyerName1
                                        }
                                        placeholder="Name"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        80
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "buyerName1",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.buyerName1?.length ||
                                            0}
                                        /80
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <input
                                        name="buyerName2"
                                        value={
                                            formData.buyerName2
                                        }
                                        placeholder="Name"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        80
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "buyerName2",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.buyerName2?.length ||
                                            0}
                                        /80
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                1. THE PROPERTY (SEARCH
                                CRITERIA)
                            </h3>

                            <div className="mt-3 grid min-w-0 gap-4 md:grid-cols-2">
                                <div className="flex min-w-0 w-full flex-col">
                                    <label>
                                        Property Type
                                    </label>

                                    <input
                                        name="propertyType"
                                        value="Single Family Home"
                                        placeholder="Property Type"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        100
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "propertyType",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.propertyType?.length ||
                                            0}
                                        /100
                                    </span>
                                </div>

                                <div className="flex min-w-0 w-full flex-col">
                                    <label>
                                        Market Areas
                                    </label>

                                    <input
                                        name="marketAreas"
                                        value={
                                            formData.marketAreas
                                        }
                                        placeholder="Market Areas"
                                        onChange={(
                                            e
                                        ) => {
                                            const value =
                                                e
                                                    .target
                                                    .value
                                                    .slice(
                                                        0,
                                                        100
                                                    );

                                            handleChange(
                                                {
                                                    target: {
                                                        name: "marketAreas",
                                                        value,
                                                    },
                                                }
                                            );
                                        }}
                                        className="input w-full"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.marketAreas?.length ||
                                            0}
                                        /100
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                2. OUR AGENCY RELATIONSHIP
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <label>
                                    Designated Agent Name
                                </label>

                                <input
                                    name="designatedAgentName"
                                    value={
                                        formData.designatedAgentName
                                    }
                                    placeholder="Designated Agent Name"
                                    onChange={(
                                        e
                                    ) => {
                                        const value =
                                            e
                                                .target
                                                .value
                                                .slice(
                                                    0,
                                                    150
                                                );

                                        handleChange(
                                            {
                                                target: {
                                                    name: "designatedAgentName",
                                                    value,
                                                },
                                            }
                                        );
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.designatedAgentName?.length ||
                                        0}
                                    /150
                                </span>
                            </div>

                            <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                                <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_260px] lg:items-end">
                                    <DateParts
                                        label="Agreement Begins — Date"
                                        dateValue={
                                            formData.startDate
                                        }
                                        onChange={(
                                            value
                                        ) =>
                                            updateDateField(
                                                "startDate",
                                                value
                                            )
                                        }
                                        minYear={
                                            CURRENT_YEAR -
                                            20
                                        }
                                        maxYear={
                                            CURRENT_YEAR +
                                            30
                                        }
                                    />

                                    <TimeParts
                                        label="Time"
                                        value={
                                            formData.startTime
                                        }
                                        onChange={(
                                            value
                                        ) =>
                                            updateDateField(
                                                "startTime",
                                                value
                                            )
                                        }
                                    />
                                </div>
                            </div>
                            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                                <div className="grid min-w-0 gap-4 lg:grid-cols-[1fr_260px] lg:items-end">
                                    <DateParts
                                        label="Agreement Ends — Date"
                                        dateValue={
                                            formData.endDate
                                        }
                                        onChange={(
                                            value
                                        ) =>
                                            updateDateField(
                                                "endDate",
                                                value
                                            )
                                        }
                                        minYear={
                                            CURRENT_YEAR -
                                            20
                                        }
                                        maxYear={
                                            CURRENT_YEAR +
                                            30
                                        }
                                    />

                                    <TimeParts
                                        label="Time"
                                        value={
                                            formData.endTime
                                        }
                                        onChange={(
                                            value
                                        ) =>
                                            updateDateField(
                                                "endTime",
                                                value
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                5. SERVICES
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <label>
                                    Agent Service
                                </label>

                                <textarea
                                    name="agentServices"
                                    value={
                                        formData.agentServices
                                    }
                                    rows={4}
                                    placeholder="Enter services..."
                                    onChange={(
                                        e
                                    ) => {
                                        const value =
                                            e
                                                .target
                                                .value
                                                .slice(
                                                    0,
                                                    500
                                                );

                                        handleChange(
                                            {
                                                target: {
                                                    name: "agentServices",
                                                    value,
                                                },
                                            }
                                        );
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.agentServices?.length ||
                                        0}
                                    /500
                                </span>
                            </div>
                        </div>
                    </div>
                )} */}

                {/* =================================================
                    STEP 2
                ================================================= */}


                {step === 2 && (
                    <div className="space-y-8">

                        {/* 6. YOUR RESPONSIBILITIES */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                6. YOUR RESPONSIBILITIES AS A BUYER
                            </h3>

                            <div className="mt-4 space-y-4 text-sm leading-8 text-gray-700">
                                <p>
                                    6.2 During the term of this Exclusive Buyer Representation Agreement and for{" "}
                                    <input
                                        name="daysAfterAgreement"
                                        value={formData.daysAfterAgreement}
                                        onChange={handleChange}
                                        className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                        placeholder="Number of Days"
                                    />{" "}
                                    days following the termination or expiration of this Agreement, the Buyer agrees to fulfill the applicable responsibilities and obligations outlined herein.
                                </p>
                            </div>
                        </div>

                        {/* 8. OUR FEE, RETAINER AND LIMITS ON PAYMENTS */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                8. OUR FEE, RETAINER, AND LIMITS ON PAYMENTS
                            </h3>

                            <div className="mt-4 space-y-6 text-sm">

                                {/* 8.1 OUR FEE */}
                                <div>
                                    <label className="mb-2 block font-medium">
                                        8.1 Amount of the Brokerage's Professional Service Fee (Plus Applicable GST)
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <input
                                            name="ourFee"
                                            value={formData.ourFee}
                                            placeholder="Enter the Agreed Brokerage Service Fee and Payment Details"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 200);

                                                handleChange({
                                                    target: {
                                                        name: "ourFee",
                                                        value,
                                                    },
                                                });
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.ourFee?.length || 0}/200
                                        </span>
                                    </div>
                                </div>

                                {/* RETAINER DETAILS */}
                                <div className="space-y-4">
                                    <h4 className="font-semibold text-gray-800">
                                        Retainer Amount and Payment Deadline
                                    </h4>

                                    <div className="grid min-w-0 gap-4 sm:grid-cols-[auto_1fr] sm:items-end">

                                        {/* RETAINER AMOUNT */}
                                        <div className="min-w-0">
                                            <label className="mb-1 block text-sm font-medium">
                                                Total Retainer Amount Payable by the Buyer
                                            </label>

                                            <div className="flex items-center gap-1">
                                                <span>$</span>

                                                <input
                                                    name="retainerAmount"
                                                    value={formData.retainerAmount}
                                                    onChange={handleChange}
                                                    placeholder="0.00"
                                                    className="input w-full sm:w-28"
                                                />
                                            </div>
                                        </div>

                                        {/* RETAINER PAYMENT DATE */}
                                        <div className="min-w-0">
                                            <DateParts
                                                label="Date by Which the Buyer Must Pay the Retainer Amount"
                                                dateValue={
                                                    formData.retainerYear &&
                                                    formData.retainerMonth &&
                                                    formData.retainerDay
                                                        ? `${formData.retainerYear}-${formData.retainerMonth}-${formData.retainerDay}`
                                                        : ""
                                                }
                                                onChange={(value) => {
                                                    if (!value) return;

                                                    const [year, month, day] = value.split("-");

                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        retainerYear: year,
                                                        retainerMonth: month,
                                                        retainerDay: day,
                                                    }));
                                                }}
                                                minYear={CURRENT_YEAR - 20}
                                                maxYear={CURRENT_YEAR + 30}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* RETAINER REFUND */}
                                <div className="space-y-3">
                                    <p className="leading-8">
                                        The retainer amount shall be refunded to the Buyer within{" "}
                                        <input
                                            name="refundDays"
                                            value={formData.refundDays}
                                            onChange={handleChange}
                                            className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                            placeholder="Number of Days"
                                        />{" "}
                                        days, subject to the applicable refund terms and conditions of this Agreement.
                                    </p>
                                </div>

                                {/* OTHER PAYMENT TERMS */}
                                <div>
                                    <label className="mb-2 block font-medium">
                                        Additional Terms and Conditions Governing Brokerage Fee and Retainer Payments
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <textarea
                                            name="otherPaymentTerms"
                                            value={formData.otherPaymentTerms}
                                            rows={3}
                                            placeholder="Enter Any Additional Payment Terms, Conditions, or Agreements..."
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 180);

                                                handleChange({
                                                    target: {
                                                        name: "otherPaymentTerms",
                                                        value,
                                                    },
                                                });
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.otherPaymentTerms?.length || 0}/180
                                        </span>
                                    </div>
                                </div>

                                {/* ADDITIONAL PAYMENT CONDITIONS */}
                                <div className="space-y-5">

                                    {/* AGREEMENT TERMINATION PAYMENT */}
                                    <p className="leading-8">
                                        Any applicable outstanding brokerage fees or payments must be settled within{" "}
                                        <input
                                            name="contractDaysAfterAgreement"
                                            value={formData.contractDaysAfterAgreement}
                                            onChange={handleChange}
                                            className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                            placeholder="Days"
                                        />{" "}
                                        days after the termination or expiration of this Agreement.
                                    </p>

                                    {/* PAYMENT AFTER PURCHASE */}
                                    <p className="leading-8">
                                        The Buyer agrees to make the applicable payment within{" "}
                                        <input
                                            name="paymentAfterPurchaseDays"
                                            value={formData.paymentAfterPurchaseDays}
                                            onChange={handleChange}
                                            className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                            placeholder="Days"
                                        />{" "}
                                        days following the purchase of the property.
                                    </p>

                                    {/* REFUND DIFFERENCE */}
                                    <p className="leading-8">
                                        Any remaining refundable difference or outstanding refund balance shall be returned to the Buyer within{" "}
                                        <input
                                            name="refundDifferenceDays"
                                            value={formData.refundDifferenceDays}
                                            onChange={handleChange}
                                            className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                            placeholder="Days"
                                        />{" "}
                                        days, in accordance with the agreed refund terms.
                                    </p>

                                    {/* REMAINING PAYMENT */}
                                    <p className="leading-8">
                                        Any remaining outstanding amount payable by the Buyer must be paid within{" "}
                                        <input
                                            name="differencePaymentDays"
                                            value={formData.differencePaymentDays}
                                            onChange={handleChange}
                                            className="inline-block w-24 align-baseline border-0 border-b border-gray-500 rounded-none bg-transparent px-1 py-0 focus:ring-0 focus:border-black"
                                            placeholder="Days"
                                        />{" "}
                                        days, subject to the payment obligations specified in this Agreement.
                                    </p>
                                </div>

                                {/* REASONABLE EXPENSES */}
                                <div>
                                    <label className="mb-2 block font-medium">
                                        Description of Reasonable Out-of-Pocket Expenses and Other Costs Payable by the Buyer
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <textarea
                                            name="reasonableExpenses"
                                            value={formData.reasonableExpenses}
                                            rows={3}
                                            placeholder="Describe Any Reasonable Expenses, Disbursements, or Additional Costs Payable by the Buyer..."
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 260);

                                                handleChange({
                                                    target: {
                                                        name: "reasonableExpenses",
                                                        value,
                                                    },
                                                });
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.reasonableExpenses?.length || 0}/260
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {/* {step === 2 && (
                    <div className="space-y-8">
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                6. YOUR RESPONSIBILITIES
                            </h3>

                            <div className="mt-3 space-y-2 text-gray-700">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span>
                                        6.2 During this
                                        agreement and
                                    </span>

                                    <input
                                        name="daysAfterAgreement"
                                        value={
                                            formData.daysAfterAgreement
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        className="input w-20"
                                        placeholder="Days"
                                    />

                                    <span>
                                        days after this
                                        agreement ends
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                8. OUR FEE, RETAINER,
                                AND LIMITS ON PAYMENTS
                            </h3>

                            <div className="mt-4 space-y-6">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        8.1 Our Fee (plus
                                        GST)
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <input
                                            name="ourFee"
                                            value={
                                                formData.ourFee
                                            }
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            200
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "ourFee",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.ourFee?.length ||
                                                0}
                                            /200
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 space-y-3">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Retainer Details
                                    </label>

                                    <div className="grid min-w-0 gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
                                        <div className="min-w-0">
                                            <label className="mb-1 block text-sm text-gray-600">
                                                Amount
                                            </label>
                                            <div className="flex items-center gap-1">
                                                <span>
                                                    $
                                                </span>
                                                <input
                                                    name="retainerAmount"
                                                    value={
                                                        formData.retainerAmount
                                                    }
                                                    onChange={
                                                        handleChange
                                                    }
                                                    placeholder="0.00"
                                                    className="input w-full sm:w-28"
                                                />
                                            </div>
                                        </div>

                                        <div className="min-w-0">
                                            <DateParts
                                                label="Payable by — Date"
                                                dateValue={
                                                    formData.retainerYear &&
                                                    formData.retainerMonth &&
                                                    formData.retainerDay
                                                        ? `${formData.retainerYear}-${formData.retainerMonth}-${formData.retainerDay}`
                                                        : ""
                                                }
                                                onChange={(
                                                    value
                                                ) => {
                                                    if (
                                                        !value
                                                    )
                                                        return;

                                                    const [
                                                        year,
                                                        month,
                                                        day,
                                                    ] =
                                                        value.split(
                                                            "-"
                                                        );

                                                    setFormData(
                                                        (
                                                            prev
                                                        ) => ({
                                                            ...prev,
                                                            retainerYear:
                                                                year,
                                                            retainerMonth:
                                                                month,
                                                            retainerDay:
                                                                day,
                                                        })
                                                    );
                                                }}
                                                minYear={
                                                    CURRENT_YEAR -
                                                    20
                                                }
                                                maxYear={
                                                    CURRENT_YEAR +
                                                    30
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span>
                                        Refund within
                                    </span>

                                    <input
                                        name="refundDays"
                                        value={
                                            formData.refundDays
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        className="input w-20"
                                        placeholder="Days"
                                    />
                                    <span>
                                        days
                                    </span>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Other Payment
                                        Terms
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <textarea
                                            name="otherPaymentTerms"
                                            value={
                                                formData.otherPaymentTerms
                                            }
                                            rows={
                                                3
                                            }
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            180
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "otherPaymentTerms",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.otherPaymentTerms?.length ||
                                                0}
                                            /180
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span>
                                            Within days
                                            agreement
                                            ends
                                        </span>

                                        <input
                                            name="contractDaysAfterAgreement"
                                            value={
                                                formData.contractDaysAfterAgreement
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="input w-20"
                                        />

                                        <span>
                                            days after
                                            agreement
                                            ends
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span>
                                            Pay within
                                        </span>

                                        <input
                                            name="paymentAfterPurchaseDays"
                                            value={
                                                formData.paymentAfterPurchaseDays
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="input w-20"
                                        />

                                        <span>
                                            days after
                                            purchase
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span>
                                            Refund
                                            difference
                                            within
                                        </span>

                                        <input
                                            name="refundDifferenceDays"
                                            value={
                                                formData.refundDifferenceDays
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="input w-20"
                                        />

                                        <span>
                                            days
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span>
                                            Pay remaining
                                            within
                                        </span>

                                        <input
                                            name="differencePaymentDays"
                                            value={
                                                formData.differencePaymentDays
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="input w-20"
                                        />

                                        <span>
                                            days
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Reasonable
                                        Expenses
                                    </label>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <textarea
                                            name="reasonableExpenses"
                                            value={
                                                formData.reasonableExpenses
                                            }
                                            rows={
                                                3
                                            }
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            260
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "reasonableExpenses",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.reasonableExpenses?.length ||
                                                0}
                                            /260
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )} */}

                {/* =================================================
                    STEP 3
                ================================================= */}

                {step === 3 && (
                    <div className="space-y-8">
                        {/* 13. ADDITIONAL TERMS */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                13. ADDITIONAL TERMS
                            </h3>

                            <div className="mt-4">
                                <p className="text-sm leading-relaxed text-gray-800">
                                    13.1 The parties agree to the following additional
                                    terms and conditions:
                                </p>

                                <div className="mt-3 flex min-w-0 w-full flex-col">
                                    <textarea
                                        name="additionalTerms"
                                        value={formData.additionalTerms}
                                        rows={4}
                                        placeholder="Enter additional terms..."
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 600);
                                            handleChange({
                                                target: {
                                                    name: "additionalTerms",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="w-full resize-y border-0 border-b border-gray-400 rounded-none bg-transparent px-0 py-2 text-sm focus:border-black focus:outline-none focus:ring-0"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.additionalTerms?.length || 0}/600
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* 15. ATTACHED DOCUMENTS */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                15. THIS AGREEMENT INCLUDES THESE ATTACHED DOCUMENTS
                            </h3>

                            <div className="mt-4">
                                <p className="text-sm leading-relaxed text-gray-800">
                                    15.1 The following documents are attached to and
                                    form part of this agreement:
                                </p>

                                <div className="mt-3 flex min-w-0 w-full flex-col">
                                    <textarea
                                        name="attachedDocuments"
                                        value={formData.attachedDocuments}
                                        rows={3}
                                        placeholder="List attached documents..."
                                        onChange={(e) => {
                                            const value = e.target.value.slice(0, 300);
                                            handleChange({
                                                target: {
                                                    name: "attachedDocuments",
                                                    value,
                                                },
                                            });
                                        }}
                                        className="w-full resize-y border-0 border-b border-gray-400 rounded-none bg-transparent px-0 py-2 text-sm focus:border-black focus:outline-none focus:ring-0"
                                    />

                                    <span className="mt-1 text-right text-xs text-gray-400">
                                        {formData.attachedDocuments?.length || 0}/300
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* {step === 3 && (
                    <div className="space-y-8">
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                13. ADDITIONAL TERMS
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <textarea
                                    name="additionalTerms"
                                    value={
                                        formData.additionalTerms
                                    }
                                    rows={4}
                                    placeholder="Enter additional terms..."
                                    onChange={(
                                        e
                                    ) => {
                                        const value =
                                            e
                                                .target
                                                .value
                                                .slice(
                                                    0,
                                                    600
                                                );

                                        handleChange(
                                            {
                                                target: {
                                                    name: "additionalTerms",
                                                    value,
                                                },
                                            }
                                        );
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.additionalTerms?.length ||
                                        0}
                                    /600
                                </span>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                15. THIS AGREEMENT
                                INCLUDES THESE ATTACHED
                                DOCUMENTS
                            </h3>

                            <div className="mt-3 flex min-w-0 w-full flex-col">
                                <textarea
                                    name="attachedDocuments"
                                    value={
                                        formData.attachedDocuments
                                    }
                                    rows={3}
                                    placeholder="List attached documents..."
                                    onChange={(
                                        e
                                    ) => {
                                        const value =
                                            e
                                                .target
                                                .value
                                                .slice(
                                                    0,
                                                    300
                                                );

                                        handleChange(
                                            {
                                                target: {
                                                    name: "attachedDocuments",
                                                    value,
                                                },
                                            }
                                        );
                                    }}
                                    className="input w-full"
                                />

                                <span className="mt-1 text-right text-xs text-gray-400">
                                    {formData.attachedDocuments?.length ||
                                        0}
                                    /300
                                </span>
                            </div>
                        </div>
                    </div>
                )} */}

                {/* =================================================
                    STEP 4
                ================================================= */}


                {step === 4 && (
                    <div className="space-y-8 text-sm text-gray-800">

                        {/* CONTACT INFORMATION */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                CONTACT INFORMATION
                            </h3>

                            <div className="mt-5 grid min-w-0 gap-x-8 gap-y-7 md:grid-cols-2">

                                {/* BUYER 1 */}
                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Buyer 1</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Buyer Name:</span>
                                        <input
                                            name="buyer1Name"
                                            value={formData.buyer1Name}
                                            placeholder="Name"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 80);
                                                handleChange({ target: { name: "buyer1Name", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Address:</span>
                                        <input
                                            name="buyer1Address"
                                            value={formData.buyer1Address}
                                            placeholder="Address"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 70);
                                                handleChange({ target: { name: "buyer1Address", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-3">
                                        <span>Phone:</span>
                                        <input
                                            name="buyer1Phone"
                                            value={formData.buyer1Phone}
                                            placeholder="Phone"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 20);
                                                handleChange({ target: { name: "buyer1Phone", value } });
                                            }}
                                            className="min-w-[90px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />

                                        <span>Fax:</span>
                                        <input
                                            name="buyer1Fax"
                                            value="-------------------"
                                            disabled
                                            className="min-w-[70px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Email:</span>
                                        <input
                                            name="buyer1Email"
                                            value={formData.buyer1Email}
                                            placeholder="Email"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 40);
                                                handleChange({ target: { name: "buyer1Email", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>
                                </div>

                                {/* BUYER 2 */}
                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Buyer 2</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Buyer Name:</span>
                                        <input
                                            name="buyer2Name"
                                            value={formData.buyer2Name}
                                            placeholder="Name"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 80);
                                                handleChange({ target: { name: "buyer2Name", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Address:</span>
                                        <input
                                            name="buyer2Address"
                                            value={formData.buyer2Address}
                                            placeholder="Address"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 70);
                                                handleChange({ target: { name: "buyer2Address", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-3">
                                        <span>Phone:</span>
                                        <input
                                            name="buyer2Phone"
                                            value={formData.buyer2Phone}
                                            placeholder="Phone"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 20);
                                                handleChange({ target: { name: "buyer2Phone", value } });
                                            }}
                                            className="min-w-[90px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />

                                        <span>Fax:</span>
                                        <input
                                            name="buyer2Fax"
                                            value="-------------------"
                                            disabled
                                            className="min-w-[70px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Email:</span>
                                        <input
                                            name="buyer2Email"
                                            value={formData.buyer2Email}
                                            placeholder="Email"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 40);
                                                handleChange({ target: { name: "buyer2Email", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>
                                </div>

                                {/* BROKERAGE */}
                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Brokerage</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Brokerage Name:</span>
                                        <input
                                            name="brokerageName"
                                            value={formData.brokerageName}
                                            placeholder="Name"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 100);
                                                handleChange({ target: { name: "brokerageName", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Address:</span>
                                        <input
                                            name="brokerageAddress"
                                            value={formData.brokerageAddress}
                                            placeholder="Address"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 80);
                                                handleChange({ target: { name: "brokerageAddress", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-3">
                                        <span>Phone:</span>
                                        <input
                                            name="brokeragePhone"
                                            value={formData.brokeragePhone}
                                            placeholder="Phone"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 20);
                                                handleChange({ target: { name: "brokeragePhone", value } });
                                            }}
                                            className="min-w-[90px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />

                                        <span>Fax:</span>
                                        <input
                                            name="brokerageFax"
                                            value="-----------------"
                                            disabled
                                            className="min-w-[70px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Email:</span>
                                        <input
                                            name="brokerageEmail"
                                            value={formData.brokerageEmail}
                                            placeholder="Email"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 40);
                                                handleChange({ target: { name: "brokerageEmail", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>
                                </div>

                                {/* REPRESENTATIVE */}
                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Representative</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Representative Name:</span>
                                        <input
                                            name="repName"
                                            value={formData.repName}
                                            placeholder="Name"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 100);
                                                handleChange({ target: { name: "repName", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-3">
                                        <span>Phone:</span>
                                        <input
                                            name="repPhone"
                                            value={formData.repPhone}
                                            placeholder="Phone"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 20);
                                                handleChange({ target: { name: "repPhone", value } });
                                            }}
                                            className="min-w-[90px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />

                                        <span>Fax:</span>
                                        <input
                                            name="repFax"
                                            value="------------------"
                                            disabled
                                            className="min-w-[70px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Email:</span>
                                        <input
                                            name="repEmail"
                                            value={formData.repEmail}
                                            placeholder="Email"
                                            onChange={(e) => {
                                                const value = e.target.value.slice(0, 40);
                                                handleChange({ target: { name: "repEmail", value } });
                                            }}
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SIGNATURES */}
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                SIGNATURES
                            </h3>

                            <div className="mt-5">
                                <div className="flex flex-wrap items-baseline gap-2">
                                    <span>Signed Date:</span>
                                    <DateParts
                                        label="Signed Date"
                                        dateValue={
                                            formData.signedYear &&
                                            formData.signedDateM &&
                                            formData.signedDateD
                                                ? `${formData.signedYear}-${formData.signedDateM}-${formData.signedDateD}`
                                                : ""
                                        }
                                        onChange={(value) => {
                                            if (!value) return;

                                            const [year, month, day] = value.split("-");

                                            setFormData((prev) => ({
                                                ...prev,
                                                signedYear: year,
                                                signedDateM: month,
                                                signedDateD: day,
                                            }));
                                        }}
                                        minYear={CURRENT_YEAR - 20}
                                        maxYear={CURRENT_YEAR + 30}
                                    />
                                </div>
                            </div>

                            {/* BUYER SIGNATURE DETAILS */}
                            <div className="mt-6 grid min-w-0 gap-6 md:grid-cols-2">

                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Buyer 1 Signature</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Buyer Name:</span>
                                        <input
                                            name="buyersig1"
                                            value={formData.buyersig1}
                                            onChange={handleChange}
                                            placeholder="Buyer 1 Name"
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Email:</span>
                                        <input
                                            type="email"
                                            name="buyerSignatureEmail1"
                                            value={formData.buyerSignatureEmail1}
                                            onChange={handleChange}
                                            placeholder="Buyer 1 Email"
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Buyer 2 Signature</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Buyer Name:</span>
                                        <input
                                            name="buyersig2"
                                            value={formData.buyersig2}
                                            onChange={handleChange}
                                            placeholder="Buyer 2 Name"
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    {formData.buyer2Name.trim() && (
                                        <div className="flex flex-wrap items-baseline gap-2">
                                            <span>Email:</span>
                                            <input
                                                type="email"
                                                name="buyerSignatureEmail2"
                                                value={formData.buyerSignatureEmail2}
                                                onChange={handleChange}
                                                placeholder="Buyer 2 Email"
                                                className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* WITNESSES */}
                            <div className="mt-6 grid min-w-0 gap-6 md:grid-cols-2">

                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Witness 1</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Witness Name:</span>
                                        <input
                                            name="witness1sig"
                                            value={formData.witness1sig}
                                            onChange={handleChange}
                                            placeholder="Witness 1"
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    {formData.witness1sig.trim() && (
                                        <div className="flex flex-wrap items-baseline gap-2">
                                            <span>Email:</span>
                                            <input
                                                type="email"
                                                name="witness1Email"
                                                value={formData.witness1Email}
                                                onChange={handleChange}
                                                placeholder="Witness 1 Email"
                                                className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 space-y-4">
                                    <h4 className="font-semibold">Witness 2</h4>

                                    <div className="flex flex-wrap items-baseline gap-2">
                                        <span>Witness Name:</span>
                                        <input
                                            name="witness2sig"
                                            value={formData.witness2sig}
                                            onChange={handleChange}
                                            placeholder="Witness 2"
                                            className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                        />
                                    </div>

                                    {formData.witness2sig.trim() && (
                                        <div className="flex flex-wrap items-baseline gap-2">
                                            <span>Email:</span>
                                            <input
                                                type="email"
                                                name="witness2Email"
                                                value={formData.witness2Email}
                                                onChange={handleChange}
                                                placeholder="Witness 2 Email"
                                                className="min-w-[120px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* AGENT SIGNATURE */}
                            <div className="mt-6">
                                <h4 className="font-semibold">Brokerage Representative Signature</h4>

                                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                                    <span>Representative Name:</span>
                                    <input
                                        name="agentsig"
                                        value={formData.agentsig}
                                        onChange={handleChange}
                                        placeholder="Agent Name"
                                        className="min-w-[150px] flex-1 border-0 border-b border-gray-400 rounded-none bg-transparent px-1 py-1 focus:border-black focus:outline-none focus:ring-0"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {/* {step === 4 && (
                    <div className="space-y-8">
                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                CONTACT INFORMATION
                            </h3>

                            <div className="mt-4 grid min-w-0 gap-6 md:grid-cols-2">

                                <div className="min-w-0 space-y-3">
                                    <h4 className="font-semibold">
                                        Buyer 1
                                    </h4>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Buyer Name
                                        </label>

                                        <input
                                            name="buyer1Name"
                                            value={
                                                formData.buyer1Name
                                            }
                                            placeholder="Name"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            80
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer1Name",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer1Name?.length ||
                                                0}
                                            /80
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Address
                                        </label>

                                        <input
                                            name="buyer1Address"
                                            value={
                                                formData.buyer1Address
                                            }
                                            placeholder="Address"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            70
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer1Address",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer1Address?.length ||
                                                0}
                                            /70
                                        </span>
                                    </div>

                                    <div className="grid min-w-0 grid-cols-2 gap-2">
                                        <div className="min-w-0">
                                            <label>
                                                Phone
                                            </label>

                                            <input
                                                name="buyer1Phone"
                                                value={
                                                    formData.buyer1Phone
                                                }
                                                placeholder="Phone"
                                                onChange={(
                                                    e
                                                ) => {
                                                    const value =
                                                        e
                                                            .target
                                                            .value
                                                            .slice(
                                                                0,
                                                                20
                                                            );

                                                    handleChange(
                                                        {
                                                            target: {
                                                                name: "buyer1Phone",
                                                                value,
                                                            },
                                                        }
                                                    );
                                                }}
                                                className="input w-full"
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                {formData.buyer1Phone?.length ||
                                                    0}
                                                /20
                                            </span>
                                        </div>

                                        <div className="min-w-0">
                                            <label>
                                                Fax
                                            </label>

                                            <input
                                                name="buyer1Fax"
                                                value="-------------------"
                                                className="input w-full"
                                                disabled
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                19/20
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Email
                                        </label>

                                        <input
                                            name="buyer1Email"
                                            value={
                                                formData.buyer1Email
                                            }
                                            placeholder="Email"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            40
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer1Email",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer1Email?.length ||
                                                0}
                                            /40
                                        </span>
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-3">
                                    <h4 className="font-semibold">
                                        Buyer 2
                                    </h4>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Buyer Name
                                        </label>

                                        <input
                                            name="buyer2Name"
                                            value={
                                                formData.buyer2Name
                                            }
                                            placeholder="Name"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            80
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer2Name",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />
                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer2Name?.length ||
                                                0}
                                            /80
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Address
                                        </label>

                                        <input
                                            name="buyer2Address"
                                            value={
                                                formData.buyer2Address
                                            }
                                            placeholder="Address"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            70
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer2Address",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer2Address?.length ||
                                                0}
                                            /70
                                        </span>
                                    </div>

                                    <div className="grid min-w-0 grid-cols-2 gap-2">
                                        <div className="min-w-0">
                                            <label>
                                                Phone
                                            </label>

                                            <input
                                                name="buyer2Phone"
                                                value={
                                                    formData.buyer2Phone
                                                }
                                                placeholder="Phone"
                                                onChange={(
                                                    e
                                                ) => {
                                                    const value =
                                                        e
                                                            .target
                                                            .value
                                                            .slice(
                                                                0,
                                                                20
                                                            );

                                                    handleChange(
                                                        {
                                                            target: {
                                                                name: "buyer2Phone",
                                                                value,
                                                            },
                                                        }
                                                    );
                                                }}
                                                className="input w-full"
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                {formData.buyer2Phone?.length ||
                                                    0}
                                                /20
                                            </span>
                                        </div>

                                        <div className="min-w-0">
                                            <label>
                                                Fax
                                            </label>

                                            <input
                                                name="buyer2Fax"
                                                value="-------------------"
                                                className="input w-full"
                                                disabled
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                19/20
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Email
                                        </label>

                                        <input
                                            name="buyer2Email"
                                            value={
                                                formData.buyer2Email
                                            }
                                            placeholder="Email"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            40
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "buyer2Email",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.buyer2Email?.length ||
                                                0}
                                            /40
                                        </span>
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-3">
                                    <h4 className="font-semibold">
                                        Brokerage
                                    </h4>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Brokerage Name
                                        </label>

                                        <input
                                            name="brokerageName"
                                            value={
                                                formData.brokerageName
                                            }
                                            placeholder="Name"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            100
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "brokerageName",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />
                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.brokerageName?.length ||
                                                0}
                                            /100
                                        </span>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Address
                                        </label>

                                        <input
                                            name="brokerageAddress"
                                            value={
                                                formData.brokerageAddress
                                            }
                                            placeholder="Address"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            80
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "brokerageAddress",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.brokerageAddress?.length ||
                                                0}
                                            /80
                                        </span>
                                    </div>

                                    <div className="grid min-w-0 grid-cols-2 gap-2">
                                        <div className="min-w-0">
                                            <label>
                                                Phone
                                            </label>

                                            <input
                                                name="brokeragePhone"
                                                value={
                                                    formData.brokeragePhone
                                                }
                                                placeholder="Phone"
                                                onChange={(
                                                    e
                                                ) => {
                                                    const value =
                                                        e
                                                            .target
                                                            .value
                                                            .slice(
                                                                0,
                                                                20
                                                            );

                                                    handleChange(
                                                        {
                                                            target: {
                                                                name: "brokeragePhone",
                                                                value,
                                                            },
                                                        }
                                                    );
                                                }}
                                                className="input w-full"
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                {formData.brokeragePhone?.length ||
                                                    0}
                                                /20
                                            </span>
                                        </div>

                                        <div className="min-w-0">
                                            <label>
                                                Fax
                                            </label>

                                            <input
                                                name="brokerageFax"
                                                value="-----------------"
                                                className="input w-full"
                                                disabled
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                17/20
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Email
                                        </label>

                                        <input
                                            name="brokerageEmail"
                                            value={
                                                formData.brokerageEmail
                                            }
                                            placeholder="Email"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            40
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "brokerageEmail",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.brokerageEmail?.length ||
                                                0}
                                            /40
                                        </span>
                                    </div>
                                </div>
                                <div className="min-w-0 space-y-3">
                                    <h4 className="font-semibold">
                                        Representative
                                    </h4>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Representative
                                            Name
                                        </label>

                                        <input
                                            name="repName"
                                            value={
                                                formData.repName
                                            }
                                            placeholder="Name"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            100
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "repName",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.repName?.length ||
                                                0}
                                            /100
                                        </span>
                                    </div>

                                    <div className="grid min-w-0 grid-cols-2 gap-2">
                                        <div className="min-w-0">
                                            <label>
                                                Phone
                                            </label>

                                            <input
                                                name="repPhone"
                                                value={
                                                    formData.repPhone
                                                }
                                                placeholder="Phone"
                                                onChange={(
                                                    e
                                                ) => {
                                                    const value =
                                                        e
                                                            .target
                                                            .value
                                                            .slice(
                                                                0,
                                                                20
                                                            );

                                                    handleChange(
                                                        {
                                                            target: {
                                                                name: "repPhone",
                                                                value,
                                                            },
                                                        }
                                                    );
                                                }}
                                                className="input w-full"
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                {formData.repPhone?.length ||
                                                    0}
                                                /20
                                            </span>
                                        </div>

                                        <div className="min-w-0">
                                            <label>
                                                Fax
                                            </label>

                                            <input
                                                name="repFax"
                                                value="------------------"
                                                className="input w-full"
                                                disabled
                                            />

                                            <span className="mt-1 block text-right text-[10px] text-gray-400 sm:text-xs">
                                                18/20
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex min-w-0 w-full flex-col">
                                        <label>
                                            Email
                                        </label>

                                        <input
                                            name="repEmail"
                                            value={
                                                formData.repEmail
                                            }
                                            placeholder="Email"
                                            onChange={(
                                                e
                                            ) => {
                                                const value =
                                                    e
                                                        .target
                                                        .value
                                                        .slice(
                                                            0,
                                                            40
                                                        );

                                                handleChange(
                                                    {
                                                        target: {
                                                            name: "repEmail",
                                                            value,
                                                        },
                                                    }
                                                );
                                            }}
                                            className="input w-full"
                                        />

                                        <span className="mt-1 text-right text-xs text-gray-400">
                                            {formData.repEmail?.length ||
                                                0}
                                            /40
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="border-b pb-2 text-lg font-semibold">
                                SIGNATURES
                            </h3>

                            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                                <DateParts
                                    label="Signed Date"
                                    dateValue={
                                        formData.signedYear &&
                                        formData.signedDateM &&
                                        formData.signedDateD
                                            ? `${formData.signedYear}-${formData.signedDateM}-${formData.signedDateD}`
                                            : ""
                                    }
                                    onChange={(
                                        value
                                    ) => {
                                        if (
                                            !value
                                        )
                                            return;

                                        const [
                                            year,
                                            month,
                                            day,
                                        ] =
                                            value.split(
                                                "-"
                                            );

                                        setFormData(
                                            (
                                                prev
                                            ) => ({
                                                ...prev,
                                                signedYear:
                                                    year,
                                                signedDateM:
                                                    month,
                                                signedDateD:
                                                    day,
                                            })
                                        );
                                    }}
                                    minYear={
                                        CURRENT_YEAR -
                                        20
                                    }
                                    maxYear={
                                        CURRENT_YEAR +
                                        30
                                    }
                                />
                            </div>

                            <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-2">
                                <div className="flex min-w-0 flex-col gap-2">
                                    <input
                                        name="buyersig1"
                                        value={
                                            formData.buyersig1
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Buyer 1 Name"
                                        className="input w-full"
                                    />

                                    <input
                                        type="email"
                                        name="buyerSignatureEmail1"
                                        value={
                                            formData.buyerSignatureEmail1
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Buyer 1 Email"
                                        className="input w-full"
                                    />
                                </div>

                                <div className="flex min-w-0 flex-col gap-2">
                                    <input
                                        name="buyersig2"
                                        value={
                                            formData.buyersig2
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Buyer 2 Name"
                                        className="input w-full"
                                    />

                                    {formData.buyer2Name.trim() && (
                                        <input
                                            type="email"
                                            name="buyerSignatureEmail2"
                                            value={
                                                formData.buyerSignatureEmail2
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="Buyer 2 Email"
                                            className="input w-full"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-2">
                                <div className="flex min-w-0 flex-col gap-2">
                                    <input
                                        name="witness1sig"
                                        value={
                                            formData.witness1sig
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Witness 1"
                                        className="input w-full"
                                    />

                                    {formData.witness1sig.trim() && (
                                        <input
                                            type="email"
                                            name="witness1Email"
                                            value={
                                                formData.witness1Email
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="Witness 1 Email"
                                            className="input w-full"
                                        />
                                    )}
                                </div>

                                <div className="flex min-w-0 flex-col gap-2">
                                    <input
                                        name="witness2sig"
                                        value={
                                            formData.witness2sig
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Witness 2"
                                        className="input w-full"
                                    />

                                    {formData.witness2sig.trim() && (
                                        <input
                                            type="email"
                                            name="witness2Email"
                                            value={
                                                formData.witness2Email
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            placeholder="Witness 2 Email"
                                            className="input w-full"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="mt-4">
                                <input
                                    name="agentsig"
                                    value={
                                        formData.agentsig
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Agent Name"
                                    className="input w-full"
                                />
                            </div>
                        </div>
                    </div>
                )} */}

                {isAdmin && (
                    <div className="mt-8 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    `/admin/transactions/partypdfdata/${id}`
                                )
                            }
                            className="btn-secondary w-full bg-gray-100 hover:bg-gray-200 sm:w-auto"
                        >
                            Party Docs List
                        </button>

                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={
                                        prevStep
                                    }
                                    className="btn-secondary w-full sm:w-auto"
                                >
                                    Previous
                                </button>
                            )}

                            {step < 4 && (
                                <button
                                    type="button"
                                    onClick={
                                        nextStep
                                    }
                                    className="btn-primary w-full sm:w-auto"
                                >
                                    Next
                                </button>
                            )}

                            {step === 4 && (
                                <button
                                    type="button"
                                    onClick={(
                                        e
                                    ) =>
                                        handleSubmit(
                                            e,
                                            false
                                        )
                                    }
                                    className="w-full rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700 sm:w-auto"
                                >
                                    Save
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}








































// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function BuyerAgreement() {
//     const navigate = useNavigate();
//     const { id } = useParams(); // 🔥 partyId
//     const [step, setStep] = useState(1);
//     const [searchParams] = useSearchParams();
//     const mode = searchParams.get("mode"); // "admin" or null

//     const isAdmin = mode === "admin";
//     const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);

//     useEffect(() => {
//         // Normal user mode does not require transaction login
//         if (!isAdmin) {
//             setCheckingTransactionAuth(false);
//             return;
//         }

//         const transactionUser =
//             localStorage.getItem("transactionUser");

//         // No transaction account is logged in
//         if (!transactionUser) {
//             navigate("/admin/transactions/login", {
//                 replace: true,
//             });
//             return;
//         }

//         // Make sure transactionUser is valid JSON
//         try {
//             const parsedUser = JSON.parse(transactionUser);
//             // Invalid/empty transaction user
//             if (!parsedUser || typeof parsedUser !== "object") {
//                 localStorage.removeItem("transactionUser");
//                 navigate("/admin/transactions/login", {
//                     replace: true,
//                 });
//                 return;
//             }
//             // Transaction account exists
//             setCheckingTransactionAuth(false);
//         } catch (error) {
//             console.error(
//                 "Invalid transaction user:",
//                 error
//             );
//             localStorage.removeItem("transactionUser");
//             navigate("/admin/transactions/login", {
//                 replace: true,
//             });
//         }
//     }, [isAdmin, navigate]);

//     const [formData, setFormData] = useState({
//         agreementNumber: "",
//         brokerageName1: "",
//         brokerageName2: "",
//         buyerName1: "",
//         buyerName2: "",
//         propertyType: "",
//         marketAreas: "",
//         designatedAgentName: "",
//         startDate: "",
//         startYear: "",
//         startTime: "",
//         endDate: "",
//         endYear: "",
//         endTime: "",
//         agentServices: "",
//         daysAfterAgreement: "",
//         ourFee: "",
//         retainerAmount: "",
//         retainerMonth: "",
//         retainerDay: "",
//         retainerYear: "",
//         refundDays: "",
//         otherPaymentTerms: "",
//         contractDaysAfterAgreement: "",
//         paymentAfterPurchaseDays: "",
//         refundDifferenceDays: "",
//         differencePaymentDays: "",
//         reasonableExpenses: "",
//         additionalTerms: "",
//         attachedDocuments: "",
//         buyer1Name: "",
//         buyer1Address: "",
//         buyer1Phone: "",
//         buyer1Fax: "",
//         buyer1Email: "",
//         buyer2Name: "",
//         buyer2Address: "",
//         buyer2Phone: "",
//         buyer2Fax: "",
//         buyer2Email: "",
//         brokerageName: "",
//         brokerageAddress: "",
//         brokeragePhone: "",
//         brokerageFax: "",
//         brokerageEmail: "",
//         repName: "",
//         repPhone: "",
//         repFax: "",
//         repEmail: "",
//         signedDateM: "",
//         signedDateD: "",
//         signedYear: "",
//         buyersig1: "",
//         buyersig2: "",
//         witness1sig: "",
//         witness2sig: "",
//         agentsig: "",
//         buyerSignatureEmail1: "",
//         buyerSignatureEmail2: "",
//         witness1Email: "",
//         witness2Email: "",
//         agentEmail: "",
//     });
//     /* ===============================
//        LOAD SAVED DATA (BY PARTY)
//     =============================== */
//     useEffect(() => {
//         if (!id) return;
//         const loadData = async () => {
//             try {
//                 const controller = new AbortController();
//                 const timeout = setTimeout(() => controller.abort(), 15000);
//                 const [partyRes, transactionRes, adminRes, ebradaRes] =
//                     await Promise.all([
//                         fetch(
//                             `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
//                             { signal: controller.signal }
//                         ),
//                         fetch(
//                             `https://realtorparth.ca/api/transactions/transaction/settings/${id}`,
//                             { signal: controller.signal }
//                         ),
//                         fetch(
//                             `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
//                             { signal: controller.signal }
//                         ),
//                         fetch(
//                             `https://realtorparth.ca/api/ebradapdf/buyeragreement/user/${id}`,
//                             { signal: controller.signal }
//                         ),
//                     ]);
//                 clearTimeout(timeout);
//                 const parseJSON = async (res: Response) => {
//                     try {
//                         return await res.json();
//                     } catch {
//                         throw new Error("Invalid server response");
//                     }
//                 };

//                 const [
//                     partysettingsJson,
//                     transactionJson,
//                     adminJson,
//                     ebradaJson,
//                 ] = await Promise.all([
//                     parseJSON(partyRes),
//                     parseJSON(transactionRes),
//                     parseJSON(adminRes),
//                     parseJSON(ebradaRes),
//                 ]);

//                 if (!partyRes.ok || !transactionRes.ok || !adminRes.ok || !ebradaRes.ok) {
//                     throw new Error("Failed to load data");
//                 }
//                 const partysettings = partysettingsJson?.data || {};
//                 const transactionsettings = transactionJson?.data || {};
//                 const settings = adminJson?.data || {};
//                 const cleanData = ebradaJson?.data || {};
//                 // ===============================
//                 // Identity Data
//                 // ===============================
//                 const passport = partysettings?.identityData?.passport?.fullName ? partysettings.identityData.passport : null;
//                 const license = partysettings?.identityData?.license?.fullName ? partysettings.identityData.license : null;

//                 const buyerFullName = passport?.fullName || license?.fullName || partysettings?.name || "";
//                 setFormData((prev: any) => ({
//                     ...prev,
//                     buyerName1: cleanData?.buyerName1 || prev.buyerName1 || buyerFullName,
//                     buyer1Name: cleanData?.buyer1Name || prev.buyer1Name || buyerFullName,
//                     buyer2Name: cleanData?.buyer2Name || prev.buyer2Name || "",
//                     buyer1Phone: cleanData?.buyer1Phone || prev.buyer1Phone || partysettings?.phone || "",
//                     buyer1Email: cleanData?.buyer1Email || prev.buyer1Email || partysettings?.email || "",
//                     // Signature emails
//                     buyerSignatureEmail1: cleanData?.buyerSignatureEmail1 || prev.buyerSignatureEmail1 || partysettings?.email || "",
//                     buyerSignatureEmail2: cleanData?.buyerSignatureEmail2 || prev.buyerSignatureEmail2 || "",
//                     witness1Email: cleanData?.witness1Email || prev.witness1Email || "",
//                     witness2Email: cleanData?.witness2Email || prev.witness2Email || "",
//                     agentEmail: cleanData?.agentEmail || prev.agentEmail || settings?.repEmail || "",
//                     buyersig1: cleanData?.buyersig1 || prev.buyersig1 || buyerFullName,
//                     agreementNumber: cleanData?.agreementNumber || prev.agreementNumber || transactionsettings?.agreementnumber || "",
//                     brokerageName1: cleanData?.brokerageName1 || prev.brokerageName1 || settings?.brokerageName || "",
//                     brokerageName: cleanData?.brokerageName || prev.brokerageName || settings?.brokerageName || "",
//                     agentsig: cleanData?.agentsig || prev.agentsig || settings?.repName || "",
//                     brokerageName2: cleanData?.brokerageName2 || prev.brokerageName2 || settings?.repName || "",
//                     brokerageAddress: cleanData?.brokerageAddress || prev.brokerageAddress || `${settings?.brokerageStreetNum || ""} ${settings?.brokerageStreet || ""} ${settings?.brokerageCity || ""} ${settings?.brokerageState || ""} ${settings?.brokeragePostalCode || ""}`,
//                     brokeragePhone: cleanData?.brokeragePhone || prev.brokeragePhone || settings?.brokeragePhone || "",
//                     brokerageEmail: cleanData?.brokerageEmail || prev.brokerageEmail || settings?.brokerageEmail || "",
//                     repName: cleanData?.repName || prev.repName || settings?.repName || "",
//                     repPhone: cleanData?.repPhone || prev.repPhone || settings?.repPhone || "",
//                     repEmail: cleanData?.repEmail || prev.repEmail || settings?.repEmail || "",
//                     ...cleanData,
//                 }));
//             } catch (err: any) {
//                 console.error("LOAD ERROR:", err);
//                 if (err.name === "AbortError") {
//                     toast.error("Request timed out");
//                 } else if (err.name === "TypeError") {
//                     toast.error("Server Down or Network error");
//                 } else {
//                     toast.error(err.message || "Failed to load data");
//                 }
//             }
//         };
//         loadData();
//     }, [id]);
    

//     /* ===============================
//        SUBMIT (ONLY PARTY ID)
//     =============================== */
//     const handleSubmit = async (e: any, sendEmail = false) => {
//         e.preventDefault();
//         if (!id) {
//             toast.error("Party not found");
//             return;
//         }
//         try {
//             const payload = {
//                 ...formData,
//                 partyId: id,
//                 sendEmail,
//                 isAdmin
//             };
//             const controller = new AbortController();
//             const timeout = setTimeout(() => controller.abort(), 20000);
//             const res = await fetch(
//                 "https://realtorparth.ca/api/ebradapdf/buyeragreement/generate-pdf",
//                 {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json",
//                     },
//                     body: JSON.stringify(payload),
//                     signal: controller.signal,
//                 }
//             );
//             clearTimeout(timeout);
//             if (!res.ok) {
//                 throw new Error("Request failed");
//             }
//             const contentType = res.headers.get("content-type");
//             /* ===============================
//                🟡 ADMIN → PDF DOWNLOAD
//             =============================== */
//             if (contentType?.includes("application/pdf")) {
//                 const blob = await res.blob();
//                 if (!blob) throw new Error("Invalid PDF response");
//                 const url = window.URL.createObjectURL(blob);
//                 const link = document.createElement("a");
//                 link.href = url;
//                 link.download = "Buyer_Agreement.pdf";
//                 document.body.appendChild(link);
//                 link.click();
//                 link.remove();
//                 window.URL.revokeObjectURL(url);
//                 toast.success("Updated successfully ✅");
//                 return;
//             }
//             /* ===============================
//                🟢 NORMAL SAVE
//             =============================== */
//             let data;
//             try {
//                 data = await res.json();
//             } catch {
//                 throw new Error("Invalid server response");
//             }
//             toast.success("Exclusive Buyer Representation Agreement saved ✅");
//         } catch (err: any) {
//             console.error(err);
//             if (err.name === "AbortError") {
//                 toast.error("Request timed out");
//             } else if (err.name === "TypeError") {
//                 toast.error("Server Down or Network error");
//             } else {
//                 toast.error(err.message || "Error processing request");
//             }
//         }
//     };
//     /* ===============================
//        INPUT CHANGE
//     =============================== */
//     const handleChange = (e: any) => {
//         const { name, value } = e.target;
//         setFormData(prev => ({
//             ...prev,
//             [name]: value
//         }));
//     };
//     const nextStep = () => setStep((prev) => prev + 1);
//     const prevStep = () => setStep((prev) => prev - 1);

//     if (isAdmin && checkingTransactionAuth) {
//         return (
//             <div className="flex min-h-[60vh] items-center justify-center">
//                 <p className="text-slate-500">
//                     Checking transaction authentication...
//                 </p>
//             </div>
//         );
//     }

//     return (
//         <div className="form-wrapper">
//             {isAdmin && (
//                 <p className="text-sm text-blue-600 font-medium mb-2">
//                     Admin Mode – You can edit but not change workflow
//                 </p>
//             )}
//             {/* TITLE */}
//             <h1 className="text-2xl md:text-3xl font-bold text-center mb-6">
//                 EXCLUSIVE BUYER REPRESENTATION AGREEMENT
//             </h1>
//             {/* STEP INDICATOR */}
//             <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 md:gap-4 mb-8">
//                 {[1, 2, 3, 4].map((s, index) => (
//                     <div key={s} className="flex items-center">
//                         {/* CIRCLE */}
//                         <div
//                             className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full text-xs sm:text-sm font-semibold transition-all duration-200
//           ${step === s
//                                     ? "bg-blue-600 text-white shadow-md scale-105"
//                                     : step > s
//                                         ? "bg-green-500 text-white"
//                                         : "bg-gray-200 text-gray-600"
//                                 }`}
//                         >
//                             {s}
//                         </div>
//                         {/* LINE */}
//                         {index !== 3 && (
//                             <div
//                                 className={`w-5 sm:w-8 md:w-10 h-[2px] mx-1 sm:mx-2 ${step > s ? "bg-green-500" : "bg-gray-300"
//                                     }`}
//                             />
//                         )}
//                     </div>
//                 ))}
//             </div>
//             {/* ================= STEP 1 ================= */}
//             {step === 1 && (
//                 <div className="space-y-8">
//                     {/* HEADER */}
//                     <div className="flex flex-col md:flex-row justify-between gap-4">
//                         <div className="text-sm">
//                             <span className="font-semibold">AREA</span>{" "}
//                             Alberta Real Estate Association
//                         </div>
//                         <div className="w-full md:max-w-[260px]">
//                             <label className="block text-sm mb-1">
//                                 Agreement Number
//                             </label>
//                             <input
//                                 type="text"
//                                 name="agreementNumber"
//                                 value={formData.agreementNumber}
//                                 onChange={handleChange}
//                                 className="input w-full"
//                             />
//                         </div>
//                     </div>
//                     <hr />
//                     {/* TITLE */}
//                     <div className="text-center space-y-1">
//                         <h2 className="text-xl font-semibold">
//                             EXCLUSIVE BUYER REPRESENTATION AGREEMENT
//                         </h2>
//                         <p className="text-gray-600">
//                             An Agreement to Exclusively Represent a Buyer
//                         </p>
//                         <p className="text-red-500 text-sm">
//                             (For Use in Designated Agency Brokerages)
//                         </p>
//                         <p className="text-gray-700 font-medium">Between</p>
//                     </div>
//                     {/* BROKERAGE / BUYER */}
//                     <div className="grid md:grid-cols-2 gap-6">
//                         <div className="space-y-3">
//                             <h4 className="font-semibold">THE BROKERAGE (WE)</h4>
//                             {/* Brokerage Name 1 */}
//                             <div className="flex flex-col w-full">
//                                 <input
//                                     name="brokerageName1"
//                                     value={formData.brokerageName1}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 100);
//                                         handleChange({
//                                             target: { name: "brokerageName1", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.brokerageName1?.length || 0}/100
//                                 </span>
//                             </div>
//                             {/* Brokerage Name 2 */}
//                             <div className="flex flex-col w-full">
//                                 <input
//                                     name="brokerageName2"
//                                     value={formData.brokerageName2}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 100);
//                                         handleChange({
//                                             target: { name: "brokerageName2", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.brokerageName2?.length || 0}/100
//                                 </span>
//                             </div>
//                         </div>

//                         <div className="space-y-3">
//                             <h4 className="font-semibold">THE BUYER (YOU)</h4>
//                             {/* Buyer Name 1 */}
//                             <div className="flex flex-col w-full">
//                                 <input
//                                     name="buyerName1"
//                                     value={formData.buyerName1}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "buyerName1", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.buyerName1?.length || 0}/80
//                                 </span>
//                             </div>

//                             {/* Buyer Name 2 */}
//                             <div className="flex flex-col w-full">
//                                 <input
//                                     name="buyerName2"
//                                     value={formData.buyerName2}
//                                     placeholder="Name"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 80);
//                                         handleChange({
//                                             target: { name: "buyerName2", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.buyerName2?.length || 0}/80
//                                 </span>
//                             </div>
//                         </div>
//                     </div>
//                     {/* PROPERTY */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             1. THE PROPERTY (SEARCH CRITERIA)
//                         </h3>
//                         <div className="grid md:grid-cols-2 gap-4 mt-3">
//                             {/* Property Type */}
//                             <div className="flex flex-col w-full">
//                                 <label htmlFor="">Property Type</label>
//                                 <input
//                                     name="propertyType"
//                                     value={formData.propertyType}
//                                     placeholder="Property Type"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 100);
//                                         handleChange({
//                                             target: { name: "propertyType", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.propertyType?.length || 0}/100
//                                 </span>
//                             </div>
//                             {/* Market Areas */}
//                             <div className="flex flex-col w-full">
//                                 <label htmlFor="">Market Areas</label>
//                                 <input
//                                     name="marketAreas"
//                                     value={formData.marketAreas}
//                                     placeholder="Market Areas"
//                                     onChange={(e) => {
//                                         const value = e.target.value.slice(0, 100);
//                                         handleChange({
//                                             target: { name: "marketAreas", value },
//                                         });
//                                     }}
//                                     className="input"
//                                 />
//                                 <span className="text-xs text-gray-400 mt-1 text-right">
//                                     {formData.marketAreas?.length || 0}/100
//                                 </span>
//                             </div>
//                         </div>
//                     </div>

//                     {/* AGENCY */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             2. OUR AGENCY RELATIONSHIP
//                         </h3>
//                         <div className="flex flex-col w-full mt-3">
//                             <label htmlFor="">Designated Agent Name</label>
//                             <input
//                                 name="designatedAgentName"
//                                 value={formData.brokerageName2}
//                                 placeholder="Designated Agent Name"
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 150);
//                                     handleChange({
//                                         target: { name: "designatedAgentName", value },
//                                     });
//                                 }}
//                                 className="input w-full"
//                             />
//                             <span className="text-xs text-gray-400 mt-1 text-right">
//                                 {formData.designatedAgentName?.length || 0}/150
//                             </span>
//                         </div>

//                         {/* 🔥 START DATE (FINTRAC STYLE WITHOUT CHANGING DATA STRUCTURE) */}
//                         <div className="mt-4">
//                             <label className="block text-sm font-medium mb-2">
//                                 Agrrement begins on Date & Time
//                             </label>
//                             <div className="flex  gap-2 items-center">
//                                 {/* DATE */}
//                                 <input
//                                     name="startDate"
//                                     value={formData.startDate}
//                                     onChange={handleChange}
//                                     placeholder="MM/DD"
//                                     className="input w-24"
//                                 />
//                                 <span>/ 20</span>
//                                 <input
//                                     name="startYear"
//                                     value={formData.startYear}
//                                     onChange={handleChange}
//                                     placeholder="YY"
//                                     className="input w-16"
//                                 />
//                                 {/* TIME */}
//                                 <input
//                                     name="startTime"
//                                     value={formData.startTime}
//                                     onChange={handleChange}
//                                     placeholder="HH:MM"
//                                     className="input w-24"
//                                 />
//                             </div>
//                         </div>

//                         {/* END DATE */}
//                         <div className="mt-4">
//                             <label className="block text-sm font-medium mb-2">
//                                 End Date & Time
//                             </label>
//                             <div className="flex  gap-2 items-center">
//                                 <input
//                                     name="endDate"
//                                     value={formData.endDate}
//                                     onChange={handleChange}
//                                     placeholder="MM/DD"
//                                     className="input w-24"
//                                 />
//                                 <span>/ 20</span>
//                                 <input
//                                     name="endYear"
//                                     value={formData.endYear}
//                                     onChange={handleChange}
//                                     placeholder="YY"
//                                     className="input w-16"
//                                 />
//                                 <input
//                                     name="endTime"
//                                     value={formData.endTime}
//                                     onChange={handleChange}
//                                     placeholder="HH:MM"
//                                     className="input w-24"
//                                 />
//                             </div>
//                         </div>
//                     </div>
//                     {/* SERVICES */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             5. SERVICES
//                         </h3>
//                         <div className="flex flex-col w-full mt-3">
//                             <label htmlFor="">Agent Service</label>
//                             <textarea
//                                 name="agentServices"
//                                 value={formData.agentServices}
//                                 rows={4}
//                                 placeholder="Enter services..."
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 500);
//                                     handleChange({
//                                         target: { name: "agentServices", value },
//                                     });
//                                 }}
//                                 className="input w-full"
//                             />
//                             <span className="text-xs text-gray-400 mt-1 text-right">
//                                 {formData.agentServices?.length || 0}/500
//                             </span>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* ================= STEP 2 ================= */}
//             {step === 2 && (
//                 <div className="space-y-8">
//                     {/* SECTION 6 */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             6. YOUR RESPONSIBILITIES
//                         </h3>

//                         <div className="space-y-2 text-gray-700 mt-3">

//                             <div className="flex flex-wrap items-center gap-2 mt-2">
//                                 <span>6.2 During this agreement and</span>
//                                 <input
//                                     name="daysAfterAgreement"
//                                     value={formData.daysAfterAgreement}
//                                     onChange={handleChange}
//                                     className="input w-20"
//                                     placeholder="Days"
//                                 />
//                                 <span>days after this agreement ends</span>
//                             </div>
//                         </div>
//                     </div>

//                     {/* SECTION 8 */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             8. OUR FEE, RETAINER, AND LIMITS ON PAYMENTS
//                         </h3>
//                         <div className="space-y-6 mt-4">
//                             {/* FEE */}
//                             <div>
//                                 <label className="block text-sm font-medium mb-1">
//                                     8.1 Our Fee (plus GST)
//                                 </label>
//                                 <div className="flex flex-col w-full">
//                                     <input
//                                         name="ourFee"
//                                         value={formData.ourFee}
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 200);
//                                             handleChange({
//                                                 target: { name: "ourFee", value },
//                                             });
//                                         }}
//                                         className="input w-full"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.ourFee?.length || 0}/200
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* RETAINER */}
//                             <div className="space-y-3 mt-4">
//                                 <label className="block text-sm font-medium text-gray-700">
//                                     Retainer Details
//                                 </label>
//                                 <div className="flex flex-wrap items-center gap-3">
//                                     {/* Amount */}
//                                     <div className="flex items-center gap-1">
//                                         <span className="text-sm text-gray-600">Amount</span>
//                                         <span>$</span>
//                                         <input
//                                             name="retainerAmount"
//                                             value={formData.retainerAmount}
//                                             onChange={handleChange}
//                                             placeholder="0.00"
//                                             className="input w-28"
//                                         />
//                                     </div>
//                                     {/* Date Label */}
//                                     <span className="text-sm text-gray-600">
//                                         Payable by
//                                     </span>
//                                     {/* Date Fields */}
//                                     <div className="flex items-center gap-1">
//                                         <label htmlFor="">Date</label>
//                                         <input
//                                             name="retainerMonth"
//                                             value={formData.retainerMonth}
//                                             onChange={handleChange}
//                                             placeholder="MM"
//                                             className="input w-14 text-center"
//                                         />
//                                         <span>/</span>
//                                         <input
//                                             name="retainerDay"
//                                             value={formData.retainerDay}
//                                             onChange={handleChange}
//                                             placeholder="DD"
//                                             className="input w-14 text-center"
//                                         />
//                                         <span>/20</span>
//                                         <input
//                                             name="retainerYear"
//                                             value={formData.retainerYear}
//                                             onChange={handleChange}
//                                             placeholder="YY"
//                                             className="input w-14 text-center"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* REFUND */}
//                             <div className="flex flex-wrap items-center gap-2">
//                                 <span>Refund within</span>
//                                 <input
//                                     name="refundDays"
//                                     value={formData.refundDays}
//                                     onChange={handleChange}
//                                     className="input w-20"
//                                     placeholder="Days"
//                                 />
//                                 <span>days</span>
//                             </div>
//                             {/* OTHER TERMS */}
//                             <div>
//                                 <label className="block text-sm font-medium mb-1">
//                                     Other Payment Terms
//                                 </label>
//                                 <div className="flex flex-col w-full">
//                                     <textarea
//                                         name="otherPaymentTerms"
//                                         value={formData.otherPaymentTerms}
//                                         rows={3}
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 180);
//                                             handleChange({
//                                                 target: { name: "otherPaymentTerms", value },
//                                             });
//                                         }}
//                                         className="input w-full"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.otherPaymentTerms?.length || 0}/180
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* CONDITIONS */}
//                             <div className="space-y-3 ">
//                                 <div className="flex flex-wrap items-center gap-2">
//                                     <span>Within days agreement ends</span>
//                                     <input
//                                         name="contractDaysAfterAgreement"
//                                         value={formData.contractDaysAfterAgreement}
//                                         onChange={handleChange}
//                                         className="input w-20"
//                                     />
//                                     <span>days after agreement ends</span>
//                                 </div>
//                                 <div className="flex flex-wrap items-center gap-2">
//                                     <span>Pay within</span>
//                                     <input
//                                         name="paymentAfterPurchaseDays"
//                                         value={formData.paymentAfterPurchaseDays}
//                                         onChange={handleChange}
//                                         className="input w-20"
//                                     />
//                                     <span>days after purchase</span>
//                                 </div>
//                                 <div className="flex flex-wrap items-center gap-2">
//                                     <span>Refund difference within</span>
//                                     <input
//                                         name="refundDifferenceDays"
//                                         value={formData.refundDifferenceDays}
//                                         onChange={handleChange}
//                                         className="input w-20"
//                                     />
//                                     <span>days</span>
//                                 </div>
//                                 <div className="flex flex-wrap items-center gap-2">
//                                     <span>Pay remaining within</span>
//                                     <input
//                                         name="differencePaymentDays"
//                                         value={formData.differencePaymentDays}
//                                         onChange={handleChange}
//                                         className="input w-20"
//                                     />
//                                     <span>days</span>
//                                 </div>
//                             </div>
//                             {/* EXPENSES */}
//                             <div>
//                                 <label className="block text-sm font-medium mb-1">
//                                     Reasonable Expenses
//                                 </label>
//                                 <div className="flex flex-col w-full">
//                                     <textarea
//                                         name="reasonableExpenses"
//                                         value={formData.reasonableExpenses}
//                                         rows={3}
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 260);
//                                             handleChange({
//                                                 target: { name: "reasonableExpenses", value },
//                                             });
//                                         }}
//                                         className="input w-full"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.reasonableExpenses?.length || 0}/260
//                                     </span>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* ================= STEP 3 ================= */}
//             {step === 3 && (
//                 <div className="space-y-8">
//                     {/* SECTION 13 */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             13. ADDITIONAL TERMS
//                         </h3>
//                         <div className="flex flex-col w-full mt-3">
//                             <textarea
//                                 name="additionalTerms"
//                                 value={formData.additionalTerms}
//                                 rows={4}
//                                 placeholder="Enter additional terms..."
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 600);
//                                     handleChange({
//                                         target: { name: "additionalTerms", value },
//                                     });
//                                 }}
//                                 className="input w-full"
//                             />
//                             <span className="text-xs text-gray-400 mt-1 text-right">
//                                 {formData.additionalTerms?.length || 0}/600
//                             </span>
//                         </div>
//                     </div>
//                     {/* SECTION 15 */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             15. THIS AGREEMENT INCLUDES THESE ATTACHED DOCUMENTS
//                         </h3>
//                         <div className="flex flex-col w-full mt-3">
//                             <textarea
//                                 name="attachedDocuments"
//                                 value={formData.attachedDocuments}
//                                 rows={3}
//                                 placeholder="List attached documents..."
//                                 onChange={(e) => {
//                                     const value = e.target.value.slice(0, 300);
//                                     handleChange({
//                                         target: { name: "attachedDocuments", value },
//                                     });
//                                 }}
//                                 className="input w-full"
//                             />
//                             <span className="text-xs text-gray-400 mt-1 text-right">
//                                 {formData.attachedDocuments?.length || 0}/300
//                             </span>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* ================= STEP 4 ================= */}
//             {step === 4 && (
//                 <div className="space-y-8">
//                     {/* CONTACT */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             CONTACT INFORMATION
//                         </h3>
//                         <div className="grid md:grid-cols-2 gap-6 mt-4">
//                             {/* BUYER 1 */}
//                             <div className="space-y-3">
//                                 <h4 className="font-semibold">Buyer 1</h4>
//                                 {/* <input name="buyer1Name" value={formData.buyer1Name} onChange={handleChange} placeholder="Name" className="input" /> */}
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Buyer Name</label>
//                                     <input
//                                         name="buyer1Name"
//                                         value={formData.buyer1Name}
//                                         placeholder="Name"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 80);
//                                             handleChange({
//                                                 target: { name: "buyer1Name", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer1Name?.length || 0}/80
//                                     </span>
//                                 </div>
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Address</label>
//                                     <input
//                                         name="buyer1Address"
//                                         value={formData.buyer1Address}
//                                         placeholder="Address"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 70);
//                                             handleChange({
//                                                 target: { name: "buyer1Address", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer1Address?.length || 0}/70
//                                     </span>
//                                 </div>
//                                 <div className="grid grid-cols-2 gap-2">
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Phone</label>
//                                         <input
//                                             name="buyer1Phone"
//                                             value={formData.buyer1Phone}
//                                             placeholder="Phone"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "buyer1Phone", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.buyer1Phone?.length || 0}/20
//                                         </span>
//                                     </div>
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Fax</label>
//                                         <input
//                                             name="buyer1Fax"
//                                             value="-------------------"
//                                             placeholder="Fax"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "buyer1Fax", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                             disabled
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.buyer1Fax?.length || 0}/20
//                                         </span>
//                                     </div>
//                                 </div>

//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Email</label>
//                                     <input
//                                         name="buyer1Email"
//                                         value={formData.buyer1Email}
//                                         placeholder="Email"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 40);
//                                             handleChange({
//                                                 target: { name: "buyer1Email", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer1Email?.length || 0}/40
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* BUYER 2 */}
//                             <div className="space-y-3">
//                                 <h4 className="font-semibold">Buyer 2</h4>
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Buyer Name</label>
//                                     <input
//                                         name="buyer2Name"
//                                         value={formData.buyer2Name}
//                                         placeholder="Name"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 80);
//                                             handleChange({
//                                                 target: { name: "buyer2Name", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer2Name?.length || 0}/80
//                                     </span>
//                                 </div>

//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Address</label>
//                                     <input
//                                         name="buyer2Address"
//                                         value={formData.buyer2Address}
//                                         placeholder="Address"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 70);
//                                             handleChange({
//                                                 target: { name: "buyer2Address", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer2Address?.length || 0}/70
//                                     </span>
//                                 </div>
//                                 <div className="grid grid-cols-2 gap-2">
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Phone</label>
//                                         <input
//                                             name="buyer2Phone"
//                                             value={formData.buyer2Phone}
//                                             placeholder="Phone"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "buyer2Phone", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.buyer2Phone?.length || 0}/20
//                                         </span>
//                                     </div>
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Fax</label>
//                                         <input
//                                             name="buyer2Fax"
//                                             value="-------------------"
//                                             placeholder="Fax"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "buyer2Fax", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                             disabled
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.buyer2Fax?.length || 0}/20
//                                         </span>
//                                     </div>
//                                 </div>

//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Email</label>
//                                     <input
//                                         name="buyer2Email"
//                                         value={formData.buyer2Email}
//                                         placeholder="Email"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 40);
//                                             handleChange({
//                                                 target: { name: "buyer2Email", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.buyer2Email?.length || 0}/40
//                                     </span>
//                                 </div>
//                             </div>

//                             {/* BROKERAGE */}
//                             <div className="space-y-3">
//                                 <h4 className="font-semibold">Brokerage</h4>
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Brokerage Name</label>
//                                     <input
//                                         name="brokerageName"
//                                         value={formData.brokerageName}
//                                         placeholder="Name"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 100);
//                                             handleChange({
//                                                 target: { name: "brokerageName", value },
//                                             });
//                                         }}
//                                         className="input"

//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.brokerageName?.length || 0}/100
//                                     </span>
//                                 </div>

//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Address</label>
//                                     <input
//                                         name="brokerageAddress"
//                                         value={formData.brokerageAddress}
//                                         placeholder="Address"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 80);
//                                             handleChange({
//                                                 target: { name: "brokerageAddress", value },
//                                             });
//                                         }}
//                                         className="input"
//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.brokerageAddress?.length || 0}/80
//                                     </span>
//                                 </div>
//                                 <div className="grid grid-cols-2 gap-2">
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Phone</label>
//                                         <input
//                                             name="brokeragePhone"
//                                             value={formData.brokeragePhone}
//                                             placeholder="Phone"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "brokeragePhone", value },
//                                                 });
//                                             }}
//                                             className="input"

//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.brokeragePhone?.length || 0}/20
//                                         </span>
//                                     </div>
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Fax</label>
//                                         <input
//                                             name="brokerageFax"
//                                             value="-----------------"
//                                             placeholder="Fax"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "brokerageFax", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                             disabled
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.brokerageFax?.length || 0}/20
//                                         </span>
//                                     </div>
//                                 </div>
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Email</label>
//                                     <input
//                                         name="brokerageEmail"
//                                         value={formData.brokerageEmail}
//                                         placeholder="Email"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 40);
//                                             handleChange({
//                                                 target: { name: "brokerageEmail", value },
//                                             });
//                                         }}
//                                         className="input"

//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.brokerageEmail?.length || 0}/40
//                                     </span>
//                                 </div>
//                             </div>
//                             {/* REPRESENTATIVE */}
//                             <div className="space-y-3">
//                                 <h4 className="font-semibold">Representative</h4>
//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Representative Name</label>
//                                     <input
//                                         name="repName"
//                                         value={formData.repName}
//                                         placeholder="Name"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 100);
//                                             handleChange({
//                                                 target: { name: "repName", value },
//                                             });
//                                         }}
//                                         className="input"

//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.repName?.length || 0}/100
//                                     </span>
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-2">
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Phone</label>
//                                         <input
//                                             name="repPhone"
//                                             value={formData.repPhone}
//                                             placeholder="Phone"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "repPhone", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.repPhone?.length || 0}/20
//                                         </span>
//                                     </div>
//                                     <div className="flex flex-col w-full">
//                                         <label htmlFor="">Fax</label>
//                                         <input
//                                             name="repFax"
//                                             value="------------------"
//                                             placeholder="Fax"
//                                             onChange={(e) => {
//                                                 const value = e.target.value.slice(0, 20);
//                                                 handleChange({
//                                                     target: { name: "repFax", value },
//                                                 });
//                                             }}
//                                             className="input"
//                                             disabled
//                                         />
//                                         <span className="text-xs text-gray-400 mt-1 text-right">
//                                             {formData.repFax?.length || 0}/20
//                                         </span>
//                                     </div>
//                                 </div>

//                                 <div className="flex flex-col w-full">
//                                     <label htmlFor="">Email</label>
//                                     <input
//                                         name="repEmail"
//                                         value={formData.repEmail}
//                                         placeholder="Email"
//                                         onChange={(e) => {
//                                             const value = e.target.value.slice(0, 40);
//                                             handleChange({
//                                                 target: { name: "repEmail", value },
//                                             });
//                                         }}
//                                         className="input"

//                                     />
//                                     <span className="text-xs text-gray-400 mt-1 text-right">
//                                         {formData.repEmail?.length || 0}/40
//                                     </span>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>

//                     {/* SIGNATURE */}
//                     <div>
//                         <h3 className="text-lg font-semibold border-b pb-2">
//                             SIGNATURES
//                         </h3>
//                         {/* BUYERS */}
//                         <div className="grid md:grid-cols-2 gap-4 mt-4">
//                             {/* Buyer 1 */}
//                             <div className="flex flex-col gap-2">
//                                 <input
//                                     name="buyersig1"
//                                     value={formData.buyersig1}
//                                     onChange={handleChange}
//                                     placeholder="Buyer 1 Name"
//                                     className="input"
//                                 />
//                                 <input
//                                     type="email"
//                                     name="buyerSignatureEmail1"
//                                     value={formData.buyerSignatureEmail1}
//                                     onChange={handleChange}
//                                     placeholder="Buyer 1 Email"
//                                     className="input"
//                                 />
//                             </div>
//                             {/* Buyer 2 */}
//                             <div className="flex flex-col gap-2">
//                                 <input
//                                     name="buyersig2"
//                                     value={formData.buyer2Name}
//                                     onChange={handleChange}
//                                     placeholder="Buyer 2 Name"
//                                     className="input"
//                                 />

//                                 {formData.buyer2Name.trim() && (
//                                     <input
//                                         type="email"
//                                         name="buyerSignatureEmail2"
//                                         value={formData.buyer2Email}
//                                         onChange={(e) =>
//                                             handleChange({
//                                                 target: {
//                                                     name: "buyer2Email",
//                                                     value: e.target.value,
//                                                 },
//                                             })
//                                         }
//                                         placeholder="Buyer 2 Email"
//                                         className="input"
//                                     />
//                                 )}
//                             </div>
//                         </div>
//                         {/* WITNESS */}
//                         <div className="grid md:grid-cols-2 gap-4 mt-4">
//                             {/* Witness 1 */}
//                             <div className="flex flex-col gap-2">
//                                 <input
//                                     name="witness1sig"
//                                     value={formData.witness1sig}
//                                     onChange={handleChange}
//                                     placeholder="Witness 1"
//                                     className="input"
//                                 />
//                                 {formData.witness1sig.trim() && (
//                                     <input
//                                         type="email"
//                                         name="witness1Email"
//                                         value={formData.witness1Email}
//                                         onChange={handleChange}
//                                         placeholder="Witness 1 Email"
//                                         className="input"
//                                     />
//                                 )}
//                             </div>
//                             {/* Witness 2 */}
//                             <div className="flex flex-col gap-2">
//                                 <input
//                                     name="witness2sig"
//                                     value={formData.witness2sig}
//                                     onChange={handleChange}
//                                     placeholder="Witness 2"
//                                     className="input"
//                                 />
//                                 {formData.witness2sig.trim() && (
//                                     <input
//                                         type="email"
//                                         name="witness2Email"
//                                         value={formData.witness2Email}
//                                         onChange={handleChange}
//                                         placeholder="Witness 2 Email"
//                                         className="input"
//                                     />
//                                 )}
//                             </div>
//                         </div>
//                         {/* AGENT */}
//                         <div className="mt-4">
//                             <input name="agentsig" value={formData.agentsig} onChange={handleChange} placeholder="Agent Name" className="input w-full" />
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* NAVIGATION */}
//             {isAdmin && (
//                 <div className="flex flex-col sm:flex-row justify-between gap-3 pt-6 border-t">
//                     {/* Left */}
//                     <button
//                         type="button"
//                         onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//                         className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
//                     >
//                         Party Docs List
//                     </button>
//                     {/* Right */}
//                     <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
//                         {step > 1 && (
//                             <button
//                                 type="button"
//                                 onClick={prevStep}
//                                 className="w-full sm:w-auto btn-secondary"
//                             >
//                                 Previous
//                             </button>
//                         )}
//                         {step < 4 && (
//                             <button
//                                 type="button"
//                                 onClick={nextStep}
//                                 className="w-full sm:w-auto btn-primary"
//                             >
//                                 Next
//                             </button>
//                         )}
//                         {step === 4 && (
//                             <button
//                                 type="button"
//                                 onClick={(e) => handleSubmit(e, false)}
//                                 className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
//                             >
//                                 Save
//                             </button>
//                         )}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// }
