import { useState, useEffect } from "react";
import {
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import toast from "react-hot-toast";

/* =========================================================
   DATE HELPERS
========================================================= */

const CURRENT_YEAR = new Date().getFullYear();

const formatDateForInput = (date: any) => {
  if (!date) return "";

  // Convert to string first
  const value = String(date).trim();

  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  // ISO format:
  // 1990-05-21T00:00:00.000Z
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return value.substring(0, 10);
  }

  // DD/MM/YYYY
  const slashParts = value.split("/");

  if (slashParts.length === 3) {
    const [a, b, c] = slashParts;

    // If first part has 4 digits, assume YYYY/MM/DD
    if (a.length === 4) {
      return `${a}-${b.padStart(2, "0")}-${c.padStart(
        2,
        "0"
      )}`;
    }

    // Otherwise assume DD/MM/YYYY
    return `${c}-${b.padStart(2, "0")}-${a.padStart(
      2,
      "0"
    )}`;
  }

  // Try normal JS date
  const d = new Date(date);

  if (!isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  }

  return "";
};

/* =========================================================
   DATE PARTS COMPONENT
========================================================= */

type DatePartsProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  minYear?: number;
  maxYear?: number;
};

function DateParts({
  value,
  onChange,
  label,
  minYear = 1900,
  maxYear = CURRENT_YEAR,
}: DatePartsProps) {
  const normalizedValue =
    formatDateForInput(value);

  const getParts = (dateValue: string) => {
    if (!dateValue) {
      return {
        year: "",
        month: "",
        day: "",
      };
    }

    const match =
      dateValue.match(
        /^(\d{4})-(\d{2})-(\d{2})$/
      );

    if (!match) {
      return {
        year: "",
        month: "",
        day: "",
      };
    }

    return {
      year: match[1],
      month: match[2],
      day: match[3],
    };
  };

  const initialParts =
    getParts(normalizedValue);

  const [day, setDay] = useState(
    initialParts.day
  );

  const [month, setMonth] = useState(
    initialParts.month
  );

  const [year, setYear] = useState(
    initialParts.year
  );

  /*
   * IMPORTANT:
   * When data comes from DB after API loading,
   * synchronize the dropdowns with the new value.
   */
  useEffect(() => {
    const parts = getParts(
      formatDateForInput(value)
    );

    setDay(parts.day);
    setMonth(parts.month);
    setYear(parts.year);
  }, [value]);

  const getDaysInMonth = (
    selectedYear: string,
    selectedMonth: string
  ) => {
    if (!selectedMonth) {
      return 31;
    }

    const numericYear = selectedYear
      ? Number(selectedYear)
      : CURRENT_YEAR;

    return new Date(
      numericYear,
      Number(selectedMonth),
      0
    ).getDate();
  };

  const daysInMonth =
    getDaysInMonth(year, month);

  const years: number[] = [];

  for (
    let y = maxYear;
    y >= minYear;
    y--
  ) {
    years.push(y);
  }

  const updateDate = (
    newDay: string,
    newMonth: string,
    newYear: string
  ) => {
    setDay(newDay);
    setMonth(newMonth);
    setYear(newYear);

    /*
     * Don't put incomplete dates into formData.
     */
    if (
      !newDay ||
      !newMonth ||
      !newYear
    ) {
      onChange("");
      return;
    }

    const maxDays = getDaysInMonth(
      newYear,
      newMonth
    );

    let finalDay = Number(newDay);

    /*
     * Example:
     * 31 January -> change to February
     * automatically becomes 28/29.
     */
    if (finalDay > maxDays) {
      finalDay = maxDays;

      const fixedDay = String(
        finalDay
      ).padStart(2, "0");

      setDay(fixedDay);

      newDay = fixedDay;
    }

    const finalDate =
      `${newYear}-${newMonth.padStart(
        2,
        "0"
      )}-${newDay.padStart(2, "0")}`;

    onChange(finalDate);
  };

  const handleDayChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    updateDate(
      e.target.value,
      month,
      year
    );
  };

  const handleMonthChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newMonth =
      e.target.value;

    let newDay = day;

    if (
      newDay &&
      year &&
      newMonth
    ) {
      const maxDays =
        getDaysInMonth(
          year,
          newMonth
        );

      if (
        Number(newDay) >
        maxDays
      ) {
        newDay = String(
          maxDays
        ).padStart(2, "0");
      }
    }

    updateDate(
      newDay,
      newMonth,
      year
    );
  };

  const handleYearChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newYear =
      e.target.value;

    let newDay = day;

    if (
      newDay &&
      month &&
      newYear
    ) {
      const maxDays =
        getDaysInMonth(
          newYear,
          month
        );

      if (
        Number(newDay) >
        maxDays
      ) {
        newDay = String(
          maxDays
        ).padStart(2, "0");
      }
    }

    updateDate(
      newDay,
      month,
      newYear
    );
  };

  return (
    <div className="flex w-full flex-col">
      <label className="mb-1 text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="grid grid-cols-3 gap-2">
        {/* DAY */}
        <select
          value={day}
          onChange={handleDayChange}
          className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            Day
          </option>

          {Array.from(
            {
              length: daysInMonth,
            },
            (_, index) => {
              const dayNumber =
                index + 1;

              const dayValue =
                String(
                  dayNumber
                ).padStart(2, "0");

              return (
                <option
                  key={dayValue}
                  value={dayValue}
                >
                  {dayNumber}
                </option>
              );
            }
          )}
        </select>

        {/* MONTH */}
        <select
          value={month}
          onChange={handleMonthChange}
          className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            Month
          </option>

          <option value="01">
            January
          </option>
          <option value="02">
            February
          </option>
          <option value="03">
            March
          </option>
          <option value="04">
            April
          </option>
          <option value="05">
            May
          </option>
          <option value="06">
            June
          </option>
          <option value="07">
            July
          </option>
          <option value="08">
            August
          </option>
          <option value="09">
            September
          </option>
          <option value="10">
            October
          </option>
          <option value="11">
            November
          </option>
          <option value="12">
            December
          </option>
        </select>

        {/* YEAR */}
        <select
          value={year}
          onChange={handleYearChange}
          className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            Year
          </option>

          {years.map(
            (yearValue) => (
              <option
                key={yearValue}
                value={String(
                  yearValue
                )}
              >
                {yearValue}
              </option>
            )
          )}
        </select>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminFintracForm() {
  const navigate = useNavigate();

  const { id } = useParams();

  const [searchParams] =
    useSearchParams();

  const mode =
    searchParams.get("mode");

  const isAdmin =
    mode === "admin";

  const [
    checkingTransactionAuth,
    setCheckingTransactionAuth,
  ] = useState(isAdmin);

  /* =========================================================
     ADMIN AUTH
  ========================================================= */

  useEffect(() => {
    if (!isAdmin) {
      setCheckingTransactionAuth(
        false
      );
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
  }, [
    isAdmin,
    navigate,
  ]);

  /* =========================================================
     STATE
  ========================================================= */

  const [
    step,
    setStep,
  ] = useState(
    isAdmin ? 1 : 2
  );

  const [
    isSaved,
    setIsSaved,
  ] = useState(false);

  const [
    formData,
    setFormData,
  ] = useState<any>({
    propertyStreetNum: "",
    propertyStreet: "",
    propertyCity: "",
    propertyPostalCode: "",

    representativeName: "",
    brokerName: "",
    dateVerified: "",

    fullName: "",
    address: "",
    dob: "",
    occupation: "",

    idTypeDriver: false,
    idTypePassport: false,
    idTypeOther: false,
    idOtherExplain: "",

    confrm_invdul_nm_bdt:
      false,

    confrm_invdul_nm_addr:
      false,

    confrm_invdul_nm_financial:
      false,

    documentNumber: "",
    issuingJurisdiction: "",
    country: "",
    expiryDate: "",

    creditBureauName: "",
    creditFileReferenceNumber:
      "",

    dobSourceName: "",
    dobAccountNumber: "",

    addressSourceName: "",
    addressAccountNumber:
      "",

    financialSourceName: "",
    financialAccountType:
      "",
    financialAccountNumber:
      "",

    thirdPartyConducted: "",
    thirdPartyReason: "",
    thirdPartyName: "",
    thirdPartyAddress: "",
    thirdPartyPhone: "",
    thirdPartyDOB: "",
    thirdPartyOccupation:
      "",
    thirdPartyRegistration:
      "",
    thirdPartyRelationship:
      "",

    propertyTypeResidential:
      false,

    propertyTypeIncome:
      false,

    propertyTypeCommercial:
      false,

    propertyTypeLand: false,

    otherPropertyType: "",

    businessDescription:
      "",

    monitoringMeasures:
      "",

    enhancedMeasures: "",
  });

  const [
    loading,
    setLoading,
  ] = useState(true);

  /* =========================================================
     LOAD SETTINGS
  ========================================================= */

  // useEffect(() => {
  //   if (!id) {
  //     setLoading(false);
  //     return;
  //   }

  //   const loadData = async () => {
  //     let controller:
  //       | AbortController
  //       | null = null;

  //     let timeout:
  //       | ReturnType<typeof setTimeout>
  //       | null = null;

  //     try {
  //       controller =
  //         new AbortController();

  //       timeout = setTimeout(
  //         () => {
  //           controller?.abort();
  //         },
  //         15000
  //       );

  //       const [
  //         partyRes,
  //         settingsRes,
  //         fintracRes,
  //       ] = await Promise.all([
  //         fetch(
  //           `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
  //           {
  //             signal:
  //               controller.signal,
  //           }
  //         ),

  //         fetch(
  //           `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
  //           {
  //             signal:
  //               controller.signal,
  //           }
  //         ),

  //         fetch(
  //           `https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`,
  //           {
  //             signal:
  //               controller.signal,
  //           }
  //         ),
  //       ]);

  //       if (timeout) {
  //         clearTimeout(timeout);
  //       }

  //       const parseJSON = async (
  //         res: Response
  //       ) => {
  //         try {
  //           return await res.json();
  //         } catch {
  //           throw new Error(
  //             "Invalid server response"
  //           );
  //         }
  //       };

  //       const [
  //         partysettingsJson,
  //         settingsJson,
  //         fintracJson,
  //       ] = await Promise.all([
  //         parseJSON(partyRes),
  //         parseJSON(settingsRes),
  //         parseJSON(fintracRes),
  //       ]);

  //       if (
  //         !partyRes.ok ||
  //         !settingsRes.ok ||
  //         !fintracRes.ok
  //       ) {
  //         throw new Error(
  //           "Failed to load data"
  //         );
  //       }

  //       const partysettings =
  //         partysettingsJson?.data ||
  //         {};

  //       const settings =
  //         settingsJson?.data ||
  //         {};

  //       const cleanData =
  //         fintracJson?.data ||
  //         {};

  //       /* =====================================================
  //          AI EXTRACTED DOCUMENTS
  //       ===================================================== */

  //       const passport =
  //         partysettings?.identityData
  //           ?.passport
  //           ?.documentNumber
  //           ? partysettings
  //               .identityData
  //               .passport
  //           : null;

  //       const license =
  //         partysettings?.identityData
  //           ?.license
  //           ?.documentNumber
  //           ? partysettings
  //               .identityData
  //               .license
  //           : null;

  //       const hasPassport =
  //         !!passport;

  //       const hasLicense =
  //         !!license;

  //       const primaryIdentity =
  //         hasPassport
  //           ? passport
  //           : hasLicense
  //           ? license
  //           : {};

  //       const secondaryIdentity =
  //         hasPassport &&
  //         hasLicense
  //           ? license
  //           : {};

  //       console.log(
  //         "Party Settings:",
  //         partysettings
  //       );

  //       console.log(
  //         "Identity Data:",
  //         partysettings.identityData
  //       );

  //       console.log(
  //         "Passport:",
  //         partysettings
  //           .identityData?.passport
  //       );

  //       console.log(
  //         "License:",
  //         partysettings
  //           .identityData?.license
  //       );

  //       console.log(
  //         "Clean Data:",
  //         cleanData
  //       );

  //       console.log(
  //         "Settings:",
  //         settings
  //       );

  //       console.log(
  //         "Secondary Identity:",
  //         secondaryIdentity
  //       );

  //       /* =====================================================
  //          SET FORM DATA
  //       ===================================================== */

  //       setFormData(
  //         (prev: any) => ({
  //           ...prev,

  //           /* ================================================
  //              EXISTING FINTRAC DATA
  //           ================================================ */

  //           ...cleanData,

  //           /* ================================================
  //              BROKERAGE
  //           ================================================ */

  //           propertyStreetNum:
  //             cleanData
  //               ?.propertyStreetNum ||
  //             prev.propertyStreetNum ||
  //             settings?.brokerageStreetNum ||
  //             "",

  //           propertyStreet:
  //             cleanData
  //               ?.propertyStreet ||
  //             prev.propertyStreet ||
  //             settings?.brokerageStreet ||
  //             "",

  //           propertyCity:
  //             cleanData
  //               ?.propertyCity ||
  //             prev.propertyCity ||
  //             settings?.brokerageCity ||
  //             "",

  //           propertyPostalCode:
  //             cleanData
  //               ?.propertyPostalCode ||
  //             prev.propertyPostalCode ||
  //             settings?.brokeragePostalCode ||
  //             "",

  //           brokerName:
  //             cleanData?.brokerName ||
  //             prev.brokerName ||
  //             settings?.brokerageName ||
  //             "",

  //           representativeName:
  //             cleanData
  //               ?.representativeName ||
  //             prev.representativeName ||
  //             settings?.repName ||
  //             "",

  //           /* ================================================
  //              PARTY / AI DATA
  //           ================================================ */

  //           fullName:
  //             cleanData?.fullName ||
  //             prev.fullName ||
  //             primaryIdentity?.fullName ||
  //             secondaryIdentity?.fullName ||
  //             partysettings?.name ||
  //             "",

  //           address:
  //             cleanData?.address ||
  //             prev.address ||
  //             primaryIdentity?.address ||
  //             secondaryIdentity?.address ||
  //             "",

  //           /*
  //            * IMPORTANT:
  //            * Normalize DOB before putting it
  //            * into formData.
  //            */
  //           dob: formatDateForInput(
  //             primaryIdentity
  //               ?.dateOfBirth ||
  //               secondaryIdentity
  //                 ?.dateOfBirth ||
  //               cleanData?.dob ||
  //               prev.dob
  //           ),

  //           documentNumber:
  //             cleanData
  //               ?.documentNumber ||
  //             prev.documentNumber ||
  //             primaryIdentity?.documentNumber ||
  //             secondaryIdentity?.documentNumber ||
  //             "",

  //           /*
  //            * IMPORTANT:
  //            * Normalize expiry date.
  //            */
  //           expiryDate:
  //             formatDateForInput(
  //               primaryIdentity
  //                 ?.expiryDate ||
  //                 secondaryIdentity
  //                   ?.expiryDate ||
  //                 cleanData?.expiryDate ||
  //                 prev.expiryDate
  //             ),

  //           country:
  //             cleanData?.country ||
  //             prev.country ||
  //             primaryIdentity?.nationality ||
  //             primaryIdentity?.issuingCountry ||
  //             secondaryIdentity?.nationality ||
  //             secondaryIdentity?.issuingCountry ||
  //             "",

  //           issuingJurisdiction:
  //             cleanData
  //               ?.issuingJurisdiction ||
  //             prev.issuingJurisdiction ||
  //             primaryIdentity?.issuingProvince ||
  //             primaryIdentity?.issuingCountry ||
  //             secondaryIdentity?.issuingProvince ||
  //             secondaryIdentity?.issuingCountry ||
  //             "",

  //           /* ================================================
  //              DATE VERIFIED
  //           ================================================ */

  //           dateVerified:
  // formatDateForInput(
  //   cleanData?.dateVerified ||
  //     prev.dateVerified
  // ) || getTodayDate(),
  //           // dateVerified:
  //           //   formatDateForInput(
  //           //     cleanData?.dateVerified ||
  //           //       prev.dateVerified
  //           //   ),

  //           /* ================================================
  //              ID TYPE
  //           ================================================ */

  //           idTypeDriver:
  //             cleanData
  //               ?.idTypeDriver ??
  //             hasLicense,

  //           idTypePassport:
  //             cleanData
  //               ?.idTypePassport ??
  //             hasPassport,

  //           idTypeOther:
  //             cleanData
  //               ?.idTypeOther ??
  //             false,

  //           /* ================================================
  //              BOOLEAN SAFETY
  //           ================================================ */

  //           confrm_invdul_nm_bdt:
  //             cleanData
  //               ?.confrm_invdul_nm_bdt ??
  //             false,

  //           confrm_invdul_nm_addr:
  //             cleanData
  //               ?.confrm_invdul_nm_addr ??
  //             false,

  //           confrm_invdul_nm_financial:
  //             cleanData
  //               ?.confrm_invdul_nm_financial ??
  //             false,

  //           propertyTypeResidential:
  //             cleanData
  //               ?.propertyTypeResidential ??
  //             false,

  //           propertyTypeIncome:
  //             cleanData
  //               ?.propertyTypeIncome ??
  //             false,

  //           propertyTypeCommercial:
  //             cleanData
  //               ?.propertyTypeCommercial ??
  //             false,

  //           propertyTypeLand:
  //             cleanData
  //               ?.propertyTypeLand ??
  //             false,

  //           /* ================================================
  //              EVERYTHING ELSE FROM EXISTING FINTRAC DATA
  //           ================================================ */

  //           idOtherExplain:
  //             cleanData?.idOtherExplain ??
  //             prev.idOtherExplain ??
  //             "",

  //           creditBureauName:
  //             cleanData?.creditBureauName ??
  //             prev.creditBureauName ??
  //             "",

  //           creditFileReferenceNumber:
  //             cleanData
  //               ?.creditFileReferenceNumber ??
  //             prev.creditFileReferenceNumber ??
  //             "",

  //           dobSourceName:
  //             cleanData?.dobSourceName ??
  //             prev.dobSourceName ??
  //             "",

  //           dobAccountNumber:
  //             cleanData?.dobAccountNumber ??
  //             prev.dobAccountNumber ??
  //             "",

  //           addressSourceName:
  //             cleanData?.addressSourceName ??
  //             prev.addressSourceName ??
  //             "",

  //           addressAccountNumber:
  //             cleanData?.addressAccountNumber ??
  //             prev.addressAccountNumber ??
  //             "",

  //           financialSourceName:
  //             cleanData?.financialSourceName ??
  //             prev.financialSourceName ??
  //             "",

  //           financialAccountType:
  //             cleanData
  //               ?.financialAccountType ??
  //             prev.financialAccountType ??
  //             "",

  //           financialAccountNumber:
  //             cleanData
  //               ?.financialAccountNumber ??
  //             prev.financialAccountNumber ??
  //             "",

  //           thirdPartyConducted:
  //             cleanData
  //               ?.thirdPartyConducted ??
  //             prev.thirdPartyConducted ??
  //             "",

  //           thirdPartyReason:
  //             cleanData?.thirdPartyReason ??
  //             prev.thirdPartyReason ??
  //             "",

  //           thirdPartyName:
  //             cleanData?.thirdPartyName ??
  //             prev.thirdPartyName ??
  //             "",

  //           thirdPartyAddress:
  //             cleanData?.thirdPartyAddress ??
  //             prev.thirdPartyAddress ??
  //             "",

  //           thirdPartyPhone:
  //             cleanData?.thirdPartyPhone ??
  //             prev.thirdPartyPhone ??
  //             "",

  //           thirdPartyDOB:
  //             formatDateForInput(
  //               cleanData?.thirdPartyDOB ||
  //                 prev.thirdPartyDOB
  //             ),

  //           thirdPartyOccupation:
  //             cleanData
  //               ?.thirdPartyOccupation ??
  //             prev.thirdPartyOccupation ??
  //             "",

  //           thirdPartyRegistration:
  //             cleanData
  //               ?.thirdPartyRegistration ??
  //             prev.thirdPartyRegistration ??
  //             "",

  //           thirdPartyRelationship:
  //             cleanData
  //               ?.thirdPartyRelationship ??
  //             prev.thirdPartyRelationship ??
  //             "",

  //           otherPropertyType:
  //             cleanData
  //               ?.otherPropertyType ??
  //             prev.otherPropertyType ??
  //             "",

  //           businessDescription:
  //             cleanData
  //               ?.businessDescription ??
  //             prev.businessDescription ??
  //             "",

  //           monitoringMeasures:
  //             cleanData
  //               ?.monitoringMeasures ??
  //             prev.monitoringMeasures ??
  //             "",

  //           enhancedMeasures:
  //             cleanData
  //               ?.enhancedMeasures ??
  //             prev.enhancedMeasures ??
  //             "",
  //         })
  //       );

        const getTodayDate = () => {
        const today = new Date();

        return `${today.getFullYear()}-${String(
          today.getMonth() + 1
        ).padStart(2, "0")}-${String(
          today.getDate()
        ).padStart(2, "0")}`;
      };

  //       if (fintracJson?.data) {
  //         setIsSaved(true);
  //       }
  //     } catch (err: any) {
  //       console.error(
  //         "LOAD ERROR:",
  //         err
  //       );

  //       if (
  //         err?.name ===
  //         "AbortError"
  //       ) {
  //         toast.error(
  //           "Request timed out"
  //         );
  //       } else if (
  //         err?.name ===
  //         "TypeError"
  //       ) {
  //         toast.error(
  //           "Server Down or Network error"
  //         );
  //       } else {
  //         toast.error(
  //           err?.message ||
  //             "Failed to load data"
  //         );
  //       }
  //     } finally {
  //       if (timeout) {
  //         clearTimeout(timeout);
  //       }

  //       setLoading(false);
  //     }
  //   };

  //   loadData();
  // }, [id]);





  const parseClientAddress = (address: string) => {
  if (!address) {
    return {
      streetNumber: "",
      street: "",
      city: "",
      postalCode: "",
    };
  }

  const value = String(address).trim();

  /*
   * Canadian address examples:
   *
   * 123 Main Street, Toronto, ON A1A 1A1
   * 123 Main Street Toronto ON A1A 1A1
   * 123 Main Street, Toronto, A1A 1A1
   */

  // Postal code
  const postalMatch = value.match(
    /[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d/i
  );

  const postalCode = postalMatch
    ? postalMatch[0]
        .replace(/\s+/g, "")
        .toUpperCase()
        .replace(
          /^(.{3})(.{3})$/,
          "$1 $2"
        )
    : "";

  let addressWithoutPostal = value;

  if (postalMatch) {
    addressWithoutPostal =
      value.replace(
        postalMatch[0],
        ""
      );
  }

  addressWithoutPostal =
    addressWithoutPostal
      .replace(/,\s*$/, "")
      .trim();

  /*
   * Split address by comma first.
   *
   * Example:
   * 123 Main Street, Toronto, ON
   */

  const parts = addressWithoutPostal
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  let streetNumber = "";
  let street = "";
  let city = "";

  if (parts.length >= 2) {
    const streetPart = parts[0];

    const streetMatch =
      streetPart.match(
        /^(\d+)\s+(.+)$/
      );

    if (streetMatch) {
      streetNumber =
        streetMatch[1];

      street =
        streetMatch[2].trim();
    } else {
      street = streetPart;
    }

    city = parts[1] || "";
  } else {
    /*
     * No comma.
     *
     * Example:
     * 123 Main Street Toronto ON
     */

    const streetMatch =
      addressWithoutPostal.match(
        /^(\d+)\s+(.+)$/
      );

    if (streetMatch) {
      streetNumber =
        streetMatch[1];

      const remaining =
        streetMatch[2]
          .trim()
          .replace(
            /\s+(ON|QC|BC|AB|MB|SK|NS|NB|NL|PE|NT|YT|NU)$/i,
            ""
          );

      /*
       * Try to separate city from street.
       * This is only a fallback when the
       * address doesn't contain commas.
       */
      const words =
        remaining.split(/\s+/);

      if (words.length >= 3) {
        city =
          words[words.length - 1];

        street =
          words
            .slice(
              0,
              words.length - 1
            )
            .join(" ");
      } else {
        street = remaining;
      }
    } else {
      street = addressWithoutPostal;
    }
  }

  return {
    streetNumber,
    street,
    city,
    postalCode,
  };
};





  useEffect(() => {
  if (!id) {
    setLoading(false);
    return;
  }

  const loadData = async () => {
    let controller: AbortController | null = null;

    let timeout: ReturnType<
      typeof setTimeout
    > | null = null;

    try {
      controller =
        new AbortController();

      timeout = setTimeout(() => {
        controller?.abort();
      }, 15000);

      const [
        partyRes,
        settingsRes,
        fintracRes,
      ] = await Promise.all([
        fetch(
          `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
          {
            signal:
              controller.signal,
          }
        ),

        fetch(
          `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
          {
            signal:
              controller.signal,
          }
        ),

        fetch(
          `https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`,
          {
            signal:
              controller.signal,
          }
        ),
      ]);

      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }

      const parseJSON = async (
        res: Response
      ) => {
        try {
          return await res.json();
        } catch {
          throw new Error(
            "Invalid server response"
          );
        }
      };

      const [
        partysettingsJson,
        settingsJson,
        fintracJson,
      ] = await Promise.all([
        parseJSON(partyRes),
        parseJSON(settingsRes),
        parseJSON(fintracRes),
      ]);

      if (
        !partyRes.ok ||
        !settingsRes.ok ||
        !fintracRes.ok
      ) {
        throw new Error(
          "Failed to load data"
        );
      }

      const partysettings =
        partysettingsJson?.data || {};

      const settings =
        settingsJson?.data || {};

      const cleanData =
        fintracJson?.data || {};

      /* =====================================================
         AI EXTRACTED DOCUMENTS
      ===================================================== */

      const passport =
        partysettings
          ?.identityData
          ?.passport
          ?.documentNumber
          ? partysettings
              .identityData
              .passport
          : null;

      const license =
        partysettings
          ?.identityData
          ?.license
          ?.documentNumber
          ? partysettings
              .identityData
              .license
          : null;

      const hasPassport =
        !!passport;

      const hasLicense =
        !!license;

      const primaryIdentity =
        hasPassport
          ? passport
          : hasLicense
          ? license
          : {};

      const secondaryIdentity =
        hasPassport &&
        hasLicense
          ? license
          : {};

      /* =====================================================
         CLIENT ADDRESS
         
         Client address comes from:
         
         partysettings.address
         
         Example:
         "123 Main Street, Toronto, ON A1A 1A1"
         
         We split it into:
         - Street Number
         - Street
         - City
         - Postal Code
      ===================================================== */

      const clientAddress =
        partysettings?.address ||
        partysettings
          ?.identityData
          ?.passport
          ?.address ||
        partysettings
          ?.identityData
          ?.license
          ?.address ||
        "";

      const parsedAddress =
        parseClientAddress(
          clientAddress
        );

      console.log(
        "Client Address:",
        clientAddress
      );

      console.log(
        "Parsed Client Address:",
        parsedAddress
      );

      console.log(
        "Client Full Name:",
        partysettings?.name
      );

      console.log(
        "Broker Settings:",
        settings
      );

      console.log(
        "Existing FINTRAC Data:",
        cleanData
      );

      /* =====================================================
         SET FORM DATA
         
         PRIORITY:
         
         Existing saved FINTRAC
               ↓
         Client / Party data
               ↓
         AI extracted data
               ↓
         Previous value
               ↓
         Empty
      ===================================================== */

      setFormData((prev: any) => ({
        ...prev,

        /* ================================================
           EXISTING FINTRAC DATA
        ================================================= */

        ...cleanData,

        /* ================================================
           CLIENT PROPERTY ADDRESS
           
           IMPORTANT:
           These come from the client's SINGLE address.
           
           NOT broker settings.
        ================================================= */

        propertyStreetNum:
          cleanData?.propertyStreetNum ||
          parsedAddress.streetNumber ||
          prev.propertyStreetNum ||
          "",

        propertyStreet:
          cleanData?.propertyStreet ||
          parsedAddress.street ||
          prev.propertyStreet ||
          "",

        propertyCity:
          cleanData?.propertyCity ||
          parsedAddress.city ||
          prev.propertyCity ||
          "",

        propertyPostalCode:
          cleanData?.propertyPostalCode ||
          parsedAddress.postalCode ||
          prev.propertyPostalCode ||
          "",

        /* ================================================
           REPRESENTATIVE NAME
           
           Client's full name
           
           partysettings.name
        ================================================= */

        representativeName:
          cleanData?.representativeName ||
          partysettings?.name ||
          primaryIdentity?.fullName ||
          secondaryIdentity?.fullName ||
          prev.representativeName ||
          "",

        /* ================================================
           BROKER NAME
           
           Broker settings ONLY
        ================================================= */

        brokerName:
          cleanData?.brokerName ||
          settings?.brokerageName ||
          prev.brokerName ||
          "",

        /* ================================================
           CLIENT FULL NAME
        ================================================= */

        fullName:
          cleanData?.fullName ||
          prev.fullName ||
          primaryIdentity?.fullName ||
          secondaryIdentity?.fullName ||
          partysettings?.name ||
          "",

        /* ================================================
           CLIENT ADDRESS
           
           Keep the original complete address
           in formData.address as well.
        ================================================= */

        address:
          cleanData?.address ||
          prev.address ||
          clientAddress ||
          primaryIdentity?.address ||
          secondaryIdentity?.address ||
          "",

        /* ================================================
           DATE OF BIRTH
        ================================================= */

        dob: formatDateForInput(
          cleanData?.dob ||
            prev.dob ||
            primaryIdentity?.dateOfBirth ||
            secondaryIdentity?.dateOfBirth
        ),

        /* ================================================
           DOCUMENT NUMBER
        ================================================= */

        documentNumber:
          cleanData?.documentNumber ||
          prev.documentNumber ||
          primaryIdentity?.documentNumber ||
          secondaryIdentity?.documentNumber ||
          "",

        /* ================================================
           EXPIRY DATE
        ================================================= */

        expiryDate:
          formatDateForInput(
            cleanData?.expiryDate ||
              prev.expiryDate ||
              primaryIdentity?.expiryDate ||
              secondaryIdentity?.expiryDate
          ),

        /* ================================================
           COUNTRY
        ================================================= */

        country:
          cleanData?.country ||
          prev.country ||
          primaryIdentity?.nationality ||
          primaryIdentity?.issuingCountry ||
          secondaryIdentity?.nationality ||
          secondaryIdentity?.issuingCountry ||
          "",

        /* ================================================
           ISSUING JURISDICTION
        ================================================= */

        issuingJurisdiction:
          cleanData?.issuingJurisdiction ||
          prev.issuingJurisdiction ||
          primaryIdentity?.issuingProvince ||
          primaryIdentity?.issuingCountry ||
          secondaryIdentity?.issuingProvince ||
          secondaryIdentity?.issuingCountry ||
          "",

        /* ================================================
           DATE VERIFIED
           
           Saved date stays.
           New form gets today's date.
        ================================================= */

        dateVerified:
          formatDateForInput(
            cleanData?.dateVerified ||
              prev.dateVerified
          ) || getTodayDate(),

        /* ================================================
           ID TYPE
        ================================================= */

        idTypeDriver:
          cleanData?.idTypeDriver ??
          hasLicense,

        idTypePassport:
          cleanData?.idTypePassport ??
          hasPassport,

        idTypeOther:
          cleanData?.idTypeOther ??
          false,

        /* ================================================
           BOOLEAN SAFETY
        ================================================= */

        confrm_invdul_nm_bdt:
          cleanData?.confrm_invdul_nm_bdt ??
          false,

        confrm_invdul_nm_addr:
          cleanData?.confrm_invdul_nm_addr ??
          false,

        confrm_invdul_nm_financial:
          cleanData?.confrm_invdul_nm_financial ??
          false,

        propertyTypeResidential:
          cleanData?.propertyTypeResidential ??
          false,

        propertyTypeIncome:
          cleanData?.propertyTypeIncome ??
          false,

        propertyTypeCommercial:
          cleanData?.propertyTypeCommercial ??
          false,

        propertyTypeLand:
          cleanData?.propertyTypeLand ??
          false,

        /* ================================================
           OTHER FINTRAC DATA
        ================================================= */

        idOtherExplain:
          cleanData?.idOtherExplain ??
          prev.idOtherExplain ??
          "",

        creditBureauName:
          cleanData?.creditBureauName ??
          prev.creditBureauName ??
          "",

        creditFileReferenceNumber:
          cleanData?.creditFileReferenceNumber ??
          prev.creditFileReferenceNumber ??
          "",

        dobSourceName:
          cleanData?.dobSourceName ??
          prev.dobSourceName ??
          "",

        dobAccountNumber:
          cleanData?.dobAccountNumber ??
          prev.dobAccountNumber ??
          "",

        addressSourceName:
          cleanData?.addressSourceName ??
          prev.addressSourceName ??
          "",

        addressAccountNumber:
          cleanData?.addressAccountNumber ??
          prev.addressAccountNumber ??
          "",

        financialSourceName:
          cleanData?.financialSourceName ??
          prev.financialSourceName ??
          "",

        financialAccountType:
          cleanData?.financialAccountType ??
          prev.financialAccountType ??
          "",

        financialAccountNumber:
          cleanData?.financialAccountNumber ??
          prev.financialAccountNumber ??
          "",

        /* ================================================
           THIRD PARTY
        ================================================= */

        thirdPartyConducted:
          cleanData?.thirdPartyConducted ??
          prev.thirdPartyConducted ??
          "",

        thirdPartyReason:
          cleanData?.thirdPartyReason ??
          prev.thirdPartyReason ??
          "",

        thirdPartyName:
          cleanData?.thirdPartyName ??
          prev.thirdPartyName ??
          "",

        thirdPartyAddress:
          cleanData?.thirdPartyAddress ??
          prev.thirdPartyAddress ??
          "",

        thirdPartyPhone:
          cleanData?.thirdPartyPhone ??
          prev.thirdPartyPhone ??
          "",

        thirdPartyDOB:
          formatDateForInput(
            cleanData?.thirdPartyDOB ||
              prev.thirdPartyDOB
          ),

        thirdPartyOccupation:
          cleanData?.thirdPartyOccupation ??
          prev.thirdPartyOccupation ??
          "",

        thirdPartyRegistration:
          cleanData?.thirdPartyRegistration ??
          prev.thirdPartyRegistration ??
          "",

        thirdPartyRelationship:
          cleanData?.thirdPartyRelationship ??
          prev.thirdPartyRelationship ??
          "",

        /* ================================================
           BUSINESS / PROPERTY
        ================================================= */

        otherPropertyType:
          cleanData?.otherPropertyType ??
          prev.otherPropertyType ??
          "",

        businessDescription:
          cleanData?.businessDescription ??
          prev.businessDescription ??
          "",

        monitoringMeasures:
          cleanData?.monitoringMeasures ??
          prev.monitoringMeasures ??
          "",

        enhancedMeasures:
          cleanData?.enhancedMeasures ??
          prev.enhancedMeasures ??
          "",
      }));

      if (fintracJson?.data) {
        setIsSaved(true);
      }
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
      }

      setLoading(false);
    }
  };

  loadData();
}, [id]);

  /* =========================================================
     HANDLE CHANGE
  ========================================================= */

  const handleChange = (
    e: any
  ) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData(
      (prev: any) => ({
        ...prev,

        [name]:
          type ===
          "checkbox"
            ? checked
            : value,
      })
    );
  };

  /* =========================================================
     DATE UPDATE
  ========================================================= */

  const updateDateField = (
    fieldName: string,
    value: string
  ) => {
    setFormData(
      (prev: any) => ({
        ...prev,
        [fieldName]: value,
      })
    );
  };

  /* =========================================================
     NAVIGATION
  ========================================================= */

  const nextStep = () =>
    setStep(
      (s) => s + 1
    );

  const prevStep = () =>
    setStep(
      (s) => s - 1
    );

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent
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

        partyId: id,

        /*
         * Make absolutely sure dates are
         * sent as YYYY-MM-DD.
         */
        dateVerified:
          formatDateForInput(
            formData.dateVerified
          ),

        dob:
          formatDateForInput(
            formData.dob
          ),

        expiryDate:
          formatDateForInput(
            formData.expiryDate
          ),

        thirdPartyDOB:
          formatDateForInput(
            formData.thirdPartyDOB
          ),
      };

      console.log(
        "FINTRAC SUBMIT PAYLOAD:",
        payload
      );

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
          "https://realtorparth.ca/api/fintracpdf/generate-pdf",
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
        let errorMessage =
          "Failed to generate PDF";

        try {
          const errorData =
            await res.json();

          errorMessage =
            errorData?.message ||
            errorData?.error ||
            errorMessage;
        } catch {
          // Ignore
        }

        throw new Error(
          errorMessage
        );
      }

      const blob =
        await res.blob();

      if (!blob) {
        throw new Error(
          "Invalid PDF response"
        );
      }

      if (isAdmin) {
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
          "FINTRAC_Filled.pdf";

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
      } else {
        toast.success(
          "FINTRAC form saved ✅"
        );

        navigate(
          `/party/politically-exposed/${id}`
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
          "Server Down or Network error"
        );
      } else {
        toast.error(
          err?.message ||
            "Error generating FINTRAC PDF"
        );
      }
    }
  };

  /* =========================================================
     RISK QUESTIONS
  ========================================================= */

  const questions = [
    "Previously worked with client or personal relationship?",
    "Client has criminal history?",
    "Concern about money laundering location?",
    "Within 10 km of international border/airport?",
    "Is Canadian citizen or permanent resident?",
    "Domestic PEP?",
    "Foreign PEP or HIO?",
    "Subject to Ministerial Directive?",
    "Any other high-risk country connections?",
    "Attempted to conceal identity?",
    "Brokerage filed suspicious report before?",
    "Transaction unusual for occupation?",
    "Transaction involves third party?",
    "Non face-to-face identification?",
    "Deposit in cash?",
    "Unusual transaction history?",
    "Anything unusual about client?",
  ];

  const scoring: any = {
    1: {
      yes: 0,
      no: 2,
      possibly: 0,
    },

    2: {
      yes: 10,
      no: 0,
      possibly: 1,
    },

    3: {
      yes: 2,
      no: 0,
      possibly: 1,
    },

    4: {
      yes: 2,
      no: 0,
      possibly: 0,
    },

    5: {
      yes: 0,
      no: 2,
      possibly: 1,
    },

    6: {
      yes: 6,
      no: 0,
      possibly: 0,
    },

    7: {
      yes: 10,
      no: 0,
      possibly: 0,
    },

    8: {
      yes: 10,
      no: 0,
      possibly: 0,
    },

    9: {
      yes: 5,
      no: 0,
      possibly: 1,
    },

    10: {
      yes: 6,
      no: 0,
      possibly: 0,
    },

    11: {
      yes: 10,
      no: 0,
      possibly: 0,
    },

    12: {
      yes: 5,
      no: 0,
      possibly: 0,
    },

    13: {
      yes: 2,
      no: 0,
      possibly: 1,
    },

    14: {
      yes: 2,
      no: 0,
      possibly: 0,
    },

    15: {
      yes: 3,
      no: 0,
      possibly: 0,
    },

    16: {
      yes: 4,
      no: 0,
      possibly: 0,
    },

    17: {
      yes: 4,
      no: 0,
      possibly: 0,
    },
  };

  /* =========================================================
     RISK CHANGE
  ========================================================= */

  const handleRiskChange = (
    q: number,
    value: string
  ) => {
    const updated = {
      ...formData,
      [`q${q}`]: value,
    };

    let total = 0;

    for (
      let i = 1;
      i <= questions.length;
      i++
    ) {
      const ans =
        updated[`q${i}`];

      if (ans) {
        total +=
          scoring[i][ans] ||
          0;
      }
    }

    updated.totalRiskScore =
      total;

    updated.riskLevel =
      total >= 10
        ? "High Risk"
        : "Low Risk";

    setFormData(updated);
  };

  /* =========================================================
     AUTH LOADING
  ========================================================= */

  if (
    isAdmin &&
    checkingTransactionAuth
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-center text-slate-500">
          Checking transaction
          authentication...
        </p>
      </div>
    );
  }

  /* =========================================================
     DATA LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#B8860B]" />

          <p className="text-sm text-slate-500">
            Loading FINTRAC
            information...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     RETURN
  ========================================================= */

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-8 sm:px-6 lg:px-8">
      {/* ADMIN MESSAGE */}

      {isAdmin && (
        <p className="mb-2 text-sm font-medium text-blue-600">
          Admin Mode – You can edit
          but not change workflow
        </p>
      )}

      {/* TITLE */}

      <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
        FINTRAC - Individual
        Identification Information
        Record
      </h2>

      {/* STEPS */}

      <div className="flex gap-3 overflow-x-auto pb-2">
        {(isAdmin
          ? ["A", "B", "C", "D"]
          : ["B", "C", "D"]
        ).map((s, i) => (
          <div
            key={i}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${
              step === i + 1
                ? "bg-bronze"
                : "bg-gray-400"
            }`}
          >
            {s}
          </div>
        ))}
      </div>

      <form
        onSubmit={
          handleSubmit
        }
        className="space-y-6"
      >
        {/* ===================================================
            STEP 1 - ADMIN
        =================================================== */}

        {isAdmin &&
          step === 1 && (
            <>
              {/* PROPERTY */}

              <h3 className="font-semibold text-slate-900">
                Transaction Property
                Address
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                {/* STREET NUMBER */}

                <div className="flex flex-col">
                  <input
                    name="propertyStreetNum"
                    value={
                      formData.propertyStreetNum
                    }
                    placeholder="Street Number"
                    onChange={(e) => {
                      let value =
                        e.target.value.replace(
                          /\D/g,
                          ""
                        );

                      value =
                        value.slice(
                          0,
                          10
                        );

                      handleChange({
                        target: {
                          name: "propertyStreetNum",
                          value,
                        },
                      });
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-between">
                    <span className="text-xs text-gray-500">
                      Max 10 digits
                      (numbers only)
                    </span>

                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .propertyStreetNum
                          .length
                      }
                      /10
                    </span>
                  </div>
                </div>

                {/* STREET */}

                <input
                  name="propertyStreet"
                  value={
                    formData.propertyStreet
                  }
                  placeholder="Street"
                  onChange={
                    handleChange
                  }
                  className="input"
                />

                {/* CITY */}

                <input
                  name="propertyCity"
                  value={
                    formData.propertyCity
                  }
                  placeholder="City"
                  onChange={
                    handleChange
                  }
                  className="input"
                />

                {/* POSTAL CODE */}

                <div className="flex flex-col">
                  <input
                    name="propertyPostalCode"
                    value={
                      formData.propertyPostalCode
                    }
                    placeholder="Postal Code (e.g. A1A 1A1)"
                    onChange={(e) => {
                      let value =
                        e.target.value
                          .toUpperCase()
                          .replace(
                            /[^A-Z0-9]/g,
                            ""
                          );

                      if (
                        value.length >
                        3
                      ) {
                        value =
                          value.slice(
                            0,
                            3
                          ) +
                          " " +
                          value.slice(
                            3,
                            6
                          );
                      }

                      value =
                        value.slice(
                          0,
                          7
                        );

                      handleChange({
                        target: {
                          name: "propertyPostalCode",
                          value,
                        },
                      });
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-between">
                    <span className="text-xs text-gray-500">
                      Format: A1A 1A1
                    </span>

                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .propertyPostalCode
                          .length
                      }
                      /7
                    </span>
                  </div>
                </div>
              </div>

              {/* REPRESENTATIVE */}

              <h3 className="mt-4 font-semibold text-slate-900">
                Representative
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  name="representativeName"
                  value={
                    formData.representativeName
                  }
                  placeholder="Representative Name"
                  onChange={
                    handleChange
                  }
                  className="input"
                />

                <input
                  name="brokerName"
                  value={
                    formData.brokerName
                  }
                  placeholder="Broker Name"
                  onChange={
                    handleChange
                  }
                  className="input"
                />
              </div>

              {/* DATE VERIFIED */}

              <DateParts
  label="Date Verified"
  value={formData.dateVerified}
  onChange={(value) =>
    updateDateField(
      "dateVerified",
      value
    )
  }
  minYear={CURRENT_YEAR - 20}
  maxYear={CURRENT_YEAR}
/>

              {/* INDIVIDUAL */}

              <h3 className="mt-6 font-semibold text-slate-900">
                Verification of
                Individual
              </h3>

              {/* FULL NAME */}

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Full Name
                </label>

                <input
                  name="fullName"
                  value={
                    formData.fullName
                  }
                  placeholder="Full Name"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        60
                      );

                    handleChange({
                      target: {
                        name: "fullName",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-right text-xs text-gray-400">
                  {formData.fullName
                    ?.length ||
                    0}
                  /60
                </span>
              </div>

              {/* ADDRESS */}

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Address
                </label>

                <input
                  name="address"
                  value={
                    formData.address
                  }
                  placeholder="Address"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        80
                      );

                    handleChange({
                      target: {
                        name: "address",
                        value,
                      },
                    });
                  }}
                  className="input w-full"
                />

                <span className="mt-1 text-right text-xs text-gray-400">
                  {formData.address
                    ?.length ||
                    0}
                  /80
                </span>
              </div>

              {/* DOB */}

              <DateParts
                label="D.O.B."
                value={
                  formData.dob
                }
                onChange={(value) =>
                  updateDateField(
                    "dob",
                    value
                  )
                }
                minYear={1900}
                maxYear={
                  CURRENT_YEAR
                }
              />

              {/* OCCUPATION */}

              <div className="flex flex-col">
                <label className="mb-1 text-sm font-medium">
                  Occupation
                </label>

                <input
                  name="occupation"
                  value={
                    formData.occupation
                  }
                  placeholder="Occupation"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        120
                      );

                    handleChange({
                      target: {
                        name: "occupation",
                        value,
                      },
                    });
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <span className="mt-1 text-xs text-gray-500">
                  {
                    formData
                      .occupation
                      .length
                  }
                  /120 characters
                </span>
              </div>

              {/* PHOTO ID */}

              <h3 className="mt-6 font-semibold text-slate-900">
                Photo
                Identification
              </h3>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-6">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="idTypeDriver"
                      checked={
                        formData.idTypeDriver
                      }
                      onChange={
                        handleChange
                      }
                      className="accent-[#B8860B]"
                    />

                    Driver License
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="idTypePassport"
                      checked={
                        formData.idTypePassport
                      }
                      onChange={
                        handleChange
                      }
                      className="accent-[#B8860B]"
                    />

                    Passport
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="idTypeOther"
                      checked={
                        formData.idTypeOther
                      }
                      onChange={
                        handleChange
                      }
                      className="accent-[#B8860B]"
                    />

                    Other
                  </label>
                </div>

                {formData.idTypeOther && (
                  <div className="mt-2">
                    <label className="mb-1 block text-sm font-medium">
                      Explain
                    </label>

                    <input
                      name="idOtherExplain"
                      value={
                        formData.idOtherExplain ||
                        ""
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Please specify other ID type"
                      className="input w-full"
                    />
                  </div>
                )}
              </div>

              {/* DOCUMENT NUMBER */}

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Document Number
                </label>

                <input
                  name="documentNumber"
                  value={
                    formData.documentNumber
                  }
                  placeholder="Document Number"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        120
                      );

                    handleChange({
                      target: {
                        name: "documentNumber",
                        value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="mt-1 flex justify-end">
                  <span className="text-xs text-gray-400">
                    {
                      formData
                        .documentNumber
                        .length
                    }
                    /120
                  </span>
                </div>
              </div>

              {/* ISSUING + COUNTRY */}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Issuing
                    Jurisdiction
                  </label>

                  <input
                    name="issuingJurisdiction"
                    value={
                      formData.issuingJurisdiction
                    }
                    placeholder="Issuing Jurisdiction"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          120
                        );

                      handleChange({
                        target: {
                          name: "issuingJurisdiction",
                          value,
                        },
                      });
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .issuingJurisdiction
                          .length
                      }
                      /120
                    </span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Country
                  </label>

                  <input
                    name="country"
                    value={
                      formData.country
                    }
                    placeholder="Country"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          20
                        );

                      handleChange({
                        target: {
                          name: "country",
                          value,
                        },
                      });
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .country
                          .length
                      }
                      /20
                    </span>
                  </div>
                </div>
              </div>

              {/* EXPIRY */}

              <DateParts
                label="Expiry Date"
                value={
                  formData.expiryDate
                }
                onChange={(value) =>
                  updateDateField(
                    "expiryDate",
                    value
                  )
                }
                minYear={
                  CURRENT_YEAR - 1
                }
                maxYear={
                  CURRENT_YEAR + 30
                }
              />

              {/* CREDIT */}

              <h3 className="mt-6 font-semibold text-slate-900">
                Credit File Method
              </h3>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Bureau Name
                </label>

                <input
                  name="creditBureauName"
                  value={
                    formData.creditBureauName
                  }
                  placeholder="Canadian Credit Bureau Name"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        120
                      );

                    handleChange({
                      target: {
                        name: "creditBureauName",
                        value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="mt-1 flex justify-end">
                  <span className="text-xs text-gray-400">
                    {
                      formData
                        .creditBureauName
                        .length
                    }
                    /120
                  </span>
                </div>
              </div>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  File Reference
                  Number
                </label>

                <input
                  name="creditFileReferenceNumber"
                  value={
                    formData.creditFileReferenceNumber
                  }
                  placeholder="Credit File Reference Number"
                  onChange={(e) => {
                    const value =
                      e.target.value.slice(
                        0,
                        120
                      );

                    handleChange({
                      target: {
                        name: "creditFileReferenceNumber",
                        value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="mt-1 flex justify-end">
                  <span className="text-xs text-gray-400">
                    {
                      formData
                        .creditFileReferenceNumber
                        .length
                    }
                    /120
                  </span>
                </div>
              </div>

              {/* DUAL ID */}

              <h3 className="mt-6 font-semibold text-slate-900">
                Dual ID Process
                Method
              </h3>

              <p className="text-sm text-gray-500">
                Complete two of the
                following three
                options.
              </p>

              {/* OPTION 1 */}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="confrm_invdul_nm_bdt"
                  checked={
                    formData.confrm_invdul_nm_bdt
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Confirm individual's
                name and date of
                birth
              </label>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  DOB Source Name
                </label>

                <input
                  name="dobSourceName"
                  value={
                    formData.dobSourceName
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  DOB Account Number
                </label>

                <input
                  name="dobAccountNumber"
                  value={
                    formData.dobAccountNumber
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* OPTION 2 */}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="confrm_invdul_nm_addr"
                  checked={
                    formData.confrm_invdul_nm_addr
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Confirm individual's
                name and address
              </label>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Address Source
                  Name
                </label>

                <input
                  name="addressSourceName"
                  value={
                    formData.addressSourceName
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Address Account
                  Number
                </label>

                <input
                  name="addressAccountNumber"
                  value={
                    formData.addressAccountNumber
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* OPTION 3 */}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="confrm_invdul_nm_financial"
                  checked={
                    formData.confrm_invdul_nm_financial
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Confirm individual's
                name and financial
                account
              </label>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Financial Source
                  Name
                </label>

                <input
                  name="financialSourceName"
                  value={
                    formData.financialSourceName
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Financial Account
                  Type
                </label>

                <input
                  name="financialAccountType"
                  value={
                    formData.financialAccountType
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex w-full flex-col">
                <label className="mb-1 text-sm font-medium">
                  Financial Account
                  Number
                </label>

                <input
                  name="financialAccountNumber"
                  value={
                    formData.financialAccountNumber
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

        {/* ===================================================
            STEP 2
        =================================================== */}

        {step === 2 && (
          <>
            <h3 className="font-semibold text-slate-900">
              Are you dealing for
              third party?
            </h3>

            <div className="flex flex-wrap gap-6">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="thirdPartyConducted"
                  value="yes"
                  checked={
                    formData.thirdPartyConducted ===
                    "yes"
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Yes
              </label>

              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="thirdPartyConducted"
                  value="no"
                  checked={
                    formData.thirdPartyConducted ===
                    "no"
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                No
              </label>
            </div>

            {formData.thirdPartyConducted ===
              "yes" && (
              <>
                {/* REASON */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Reason
                  </label>

                  <textarea
                    name="thirdPartyReason"
                    value={
                      formData.thirdPartyReason
                    }
                    placeholder="Explain reason"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          250
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyReason",
                          value,
                        },
                      });
                    }}
                    className="h-24 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyReason
                          .length
                      }
                      /250
                    </span>
                  </div>
                </div>

                <h4 className="mt-4 font-semibold text-slate-900">
                  Third Party Record
                </h4>

                {/* NAME */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party Name
                  </label>

                  <input
                    name="thirdPartyName"
                    value={
                      formData.thirdPartyName
                    }
                    placeholder="Third Party Name"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          120
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyName",
                          value,
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyName
                          .length
                      }
                      /120
                    </span>
                  </div>
                </div>

                {/* ADDRESS */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Address
                  </label>

                  <input
                    name="thirdPartyAddress"
                    value={
                      formData.thirdPartyAddress
                    }
                    placeholder="Address"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          120
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyAddress",
                          value,
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyAddress
                          .length
                      }
                      /120
                    </span>
                  </div>
                </div>

                {/* PHONE */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Phone
                  </label>

                  <input
                    name="thirdPartyPhone"
                    value={
                      formData.thirdPartyPhone
                    }
                    placeholder="Third Party Phone"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          20
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyPhone",
                          value,
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyPhone
                          .length
                      }
                      /20
                    </span>
                  </div>
                </div>

                {/* THIRD PARTY DOB */}

                <DateParts
                  label="Third Party DOB"
                  value={
                    formData.thirdPartyDOB
                  }
                  onChange={(value) =>
                    updateDateField(
                      "thirdPartyDOB",
                      value
                    )
                  }
                  minYear={1900}
                  maxYear={
                    CURRENT_YEAR
                  }
                />

                {/* OCCUPATION */}

                <div className="flex flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Occupation
                  </label>

                  <input
                    name="thirdPartyOccupation"
                    value={
                      formData.thirdPartyOccupation
                    }
                    placeholder="Occupation"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          120
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyOccupation",
                          value,
                        },
                      });
                    }}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyOccupation
                          .length
                      }
                      /120
                    </span>
                  </div>
                </div>

                {/* REGISTRATION */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Registration
                  </label>

                  <input
                    name="thirdPartyRegistration"
                    value={
                      formData.thirdPartyRegistration
                    }
                    placeholder="Registration or Incorporation Number"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          120
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyRegistration",
                          value,
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyRegistration
                          .length
                      }
                      /120
                    </span>
                  </div>
                </div>

                {/* RELATIONSHIP */}

                <div className="flex w-full flex-col">
                  <label className="mb-1 text-sm font-medium">
                    Third Party
                    Relationship
                  </label>

                  <textarea
                    name="thirdPartyRelationship"
                    value={
                      formData.thirdPartyRelationship
                    }
                    placeholder="Relationship"
                    onChange={(e) => {
                      const value =
                        e.target.value.slice(
                          0,
                          100
                        );

                      handleChange({
                        target: {
                          name: "thirdPartyRelationship",
                          value,
                        },
                      });
                    }}
                    className="min-h-[80px] w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <div className="mt-1 flex justify-end">
                    <span className="text-xs text-gray-400">
                      {
                        formData
                          .thirdPartyRelationship
                          .length
                      }
                      /100
                    </span>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* ===================================================
            STEP 3 - RISK
        =================================================== */}

        {step === 3 && (
  <>
    <h3 className="font-semibold text-slate-900">
      C. Client Risk
    </h3>

    <p className="mt-1 text-sm text-gray-500">
      Part 1: Answer the following questions by
      selecting Yes, No, or Possibly.
    </p>

    {/* =========================================================
        MOBILE VIEW
        ========================================================= */}
    <div className="mt-4 space-y-3 md:hidden">
      {questions.map((question, index) => {
        const qNum = index + 1;

        const showPossibly =
          scoring[qNum].possibly > 0;

        const label =
          qNum === 5 ? "Unknown" : "Possibly";

        const selectedAnswer =
          formData[`q${qNum}`];

        return (
          <div
            key={qNum}
            className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            {/* Question */}
            <div className="border-b border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B8860B] text-sm font-semibold text-white">
                  {qNum}
                </div>

                <p className="min-w-0 flex-1 text-sm font-medium leading-6 text-slate-800">
                  {question}
                </p>
              </div>
            </div>

            {/* Answers */}
            <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3">
              {/* YES */}
              <label
                className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  selectedAnswer === "yes"
                    ? "border-[#B8860B] bg-[#B8860B]/10 text-[#8B6508]"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name={`q${qNum}`}
                  value="yes"
                  checked={
                    selectedAnswer === "yes"
                  }
                  onChange={() =>
                    handleRiskChange(
                      qNum,
                      "yes"
                    )
                  }
                  className="h-4 w-4 shrink-0 accent-[#B8860B]"
                />

                <span>Yes</span>
              </label>

              {/* NO */}
              <label
                className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  selectedAnswer === "no"
                    ? "border-[#B8860B] bg-[#B8860B]/10 text-[#8B6508]"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name={`q${qNum}`}
                  value="no"
                  checked={
                    selectedAnswer === "no"
                  }
                  onChange={() =>
                    handleRiskChange(
                      qNum,
                      "no"
                    )
                  }
                  className="h-4 w-4 shrink-0 accent-[#B8860B]"
                />

                <span>No</span>
              </label>

              {/* POSSIBLY / UNKNOWN */}
              {showPossibly && (
                <label
                  className={`col-span-2 flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition sm:col-span-1 ${
                    selectedAnswer ===
                    "possibly"
                      ? "border-[#B8860B] bg-[#B8860B]/10 text-[#8B6508]"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q${qNum}`}
                    value="possibly"
                    checked={
                      selectedAnswer ===
                      "possibly"
                    }
                    onChange={() =>
                      handleRiskChange(
                        qNum,
                        "possibly"
                      )
                    }
                    className="h-4 w-4 shrink-0 accent-[#B8860B]"
                  />

                  <span>{label}</span>
                </label>
              )}
            </div>
          </div>
        );
      })}
    </div>

    {/* =========================================================
        TABLET / DESKTOP VIEW
        ========================================================= */}
    <div className="mt-4 hidden overflow-hidden rounded-xl border border-gray-200 md:block">
      <div className="w-full overflow-hidden">
        <table className="risk-table w-full table-fixed">
          <thead>
            <tr>
              <th
                className="px-3 py-3 text-center"
                style={{
                  width: "50px",
                }}
              >
                #
              </th>

              <th className="px-3 py-3 text-left">
                Question
              </th>

              <th
                className="px-3 py-3 text-center"
                style={{
                  width: "80px",
                }}
              >
                Yes
              </th>

              <th
                className="px-3 py-3 text-center"
                style={{
                  width: "80px",
                }}
              >
                No
              </th>

              <th
                className="px-3 py-3 text-center"
                style={{
                  width: "100px",
                }}
              >
                Possibly
              </th>
            </tr>
          </thead>

          <tbody>
            {questions.map((question, index) => {
              const qNum = index + 1;

              const showPossibly =
                scoring[qNum].possibly > 0;

              const label =
                qNum === 5
                  ? "Unknown"
                  : "Possibly";

              const selectedAnswer =
                formData[`q${qNum}`];

              return (
                <tr
                  key={qNum}
                  className="border-t border-gray-200"
                >
                  {/* NUMBER */}
                  <td className="px-3 py-4 text-center align-top font-medium text-slate-700">
                    {qNum}
                  </td>

                  {/* QUESTION */}
                  <td className="px-3 py-4 align-top text-sm leading-6 text-slate-700">
                    <div className="break-words">
                      {question}
                    </div>
                  </td>

                  {/* YES */}
                  <td className="px-3 py-4 text-center align-top">
                    <input
                      type="radio"
                      name={`q${qNum}`}
                      value="yes"
                      checked={
                        selectedAnswer ===
                        "yes"
                      }
                      onChange={() =>
                        handleRiskChange(
                          qNum,
                          "yes"
                        )
                      }
                      className="h-4 w-4 accent-[#B8860B]"
                    />
                  </td>

                  {/* NO */}
                  <td className="px-3 py-4 text-center align-top">
                    <input
                      type="radio"
                      name={`q${qNum}`}
                      value="no"
                      checked={
                        selectedAnswer ===
                        "no"
                      }
                      onChange={() =>
                        handleRiskChange(
                          qNum,
                          "no"
                        )
                      }
                      className="h-4 w-4 accent-[#B8860B]"
                    />
                  </td>

                  {/* POSSIBLY */}
                  <td className="px-3 py-4 text-center align-top">
                    {showPossibly && (
                      <div className="flex flex-col items-center gap-1">
                        <input
                          type="radio"
                          name={`q${qNum}`}
                          value="possibly"
                          checked={
                            selectedAnswer ===
                            "possibly"
                          }
                          onChange={() =>
                            handleRiskChange(
                              qNum,
                              "possibly"
                            )
                          }
                          className="h-4 w-4 accent-[#B8860B]"
                        />

                        <span className="text-xs text-gray-600">
                          {label}
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    {/* =========================================================
        RISK SUMMARY
        ========================================================= */}
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* TOTAL SCORE */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
          Total Risk Score
        </div>

        <div className="mt-1 text-xl font-bold text-slate-900">
          {formData.totalRiskScore || 0}
        </div>
      </div>

      {/* RISK LEVEL */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
          Risk Level
        </div>

        <div
          className={`mt-1 text-xl font-bold ${
            formData.riskLevel === "High Risk"
              ? "text-red-600"
              : "text-green-600"
          }`}
        >
          {formData.riskLevel || "Low Risk"}
        </div>
      </div>
    </div>
  </>
)}

        {/* ===================================================
            STEP 4
        =================================================== */}

        {step === 4 && (
          <>
            <h3 className="font-semibold text-slate-900">
              Business Relationship
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="propertyTypeResidential"
                  value="residential"
                  checked={
                    formData.propertyTypeResidential
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Residential
                Property
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="propertyTypeIncome"
                  value="incomeResidential"
                  checked={
                    formData.propertyTypeIncome
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Residential
                Income
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="propertyTypeCommercial"
                  value="commercial"
                  checked={
                    formData.propertyTypeCommercial
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Commercial
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="propertyTypeLand"
                  value="landCommercial"
                  checked={
                    formData.propertyTypeLand
                  }
                  onChange={
                    handleChange
                  }
                  className="accent-[#B8860B]"
                />

                Land for
                Commercial Use
              </label>
            </div>

            {/* OTHER PROPERTY */}

            <div className="flex w-full flex-col">
              <label className="mb-1 text-sm font-medium">
                Other Property
                Type
              </label>

              <input
                name="otherPropertyType"
                value={
                  formData.otherPropertyType
                }
                placeholder="Other property type"
                onChange={(e) => {
                  const value =
                    e.target.value.slice(
                      0,
                      120
                    );

                  handleChange({
                    target: {
                      name: "otherPropertyType",
                      value,
                    },
                  });
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="mt-1 flex justify-end">
                <span className="text-xs text-gray-400">
                  {
                    formData
                      .otherPropertyType
                      .length
                  }
                  /120
                </span>
              </div>
            </div>

            {/* BUSINESS DESCRIPTION */}

            <div className="flex w-full flex-col">
              <label className="mb-1 text-sm font-medium">
                Business
                Description
              </label>

              <textarea
                name="businessDescription"
                value={
                  formData.businessDescription
                }
                placeholder="Describe your business dealings with the client"
                onChange={(e) => {
                  const value =
                    e.target.value.slice(
                      0,
                      250
                    );

                  handleChange({
                    target: {
                      name: "businessDescription",
                      value,
                    },
                  });
                }}
                className="h-24 w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="mt-1 flex justify-end">
                <span className="text-xs text-gray-400">
                  {
                    formData
                      .businessDescription
                      .length
                  }
                  /250
                </span>
              </div>
            </div>

            {/* MONITORING */}

            <div className="flex w-full flex-col">
              <label className="mb-1 text-sm font-medium">
                Monitoring
                Measures
              </label>

              <textarea
                name="monitoringMeasures"
                value={
                  formData.monitoringMeasures
                }
                placeholder="Monitoring measures"
                onChange={(e) => {
                  const value =
                    e.target.value.slice(
                      0,
                      2000
                    );

                  handleChange({
                    target: {
                      name: "monitoringMeasures",
                      value,
                    },
                  });
                }}
                className="min-h-[120px] w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="mt-1 flex justify-between">
                <span className="text-xs text-gray-500">
                  Max 2000
                  characters
                </span>

                <span className="text-xs text-gray-400">
                  {
                    formData
                      .monitoringMeasures
                      .length
                  }
                  /2000
                </span>
              </div>
            </div>

            {/* ENHANCED */}

            <div className="flex w-full flex-col">
              <label className="mb-1 text-sm font-medium">
                Enhanced
                Measures
              </label>

              <textarea
                name="enhancedMeasures"
                value={
                  formData.enhancedMeasures
                }
                placeholder="Enhanced measures to monitor the brokerage's business relationship"
                onChange={(e) => {
                  const value =
                    e.target.value.slice(
                      0,
                      2000
                    );

                  handleChange({
                    target: {
                      name: "enhancedMeasures",
                      value,
                    },
                  });
                }}
                className="min-h-[120px] max-h-[300px] w-full resize-y overflow-y-auto rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="mt-1 flex justify-between">
                <span className="text-xs text-gray-500">
                  Max 2000
                  characters
                </span>

                <span className="text-xs text-gray-400">
                  {
                    formData
                      .enhancedMeasures
                      .length
                  }
                  /2000
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-500">
              If the client is high
              risk you must conduct
              enhanced monitoring
              measures.
            </p>

            <h3 className="mt-6 font-semibold text-slate-900">
              Suspicious
              Transactions
            </h3>

            <p className="text-sm text-gray-500">
              Report suspicious
              activity to your
              Compliance Officer.
            </p>

            <h3 className="mt-6 font-semibold text-slate-900">
              Listed Person or
              Entity Property
              Reports
            </h3>

            <p className="text-sm text-gray-500">
              Follow brokerage
              procedures for listed
              person or entity
              reports.
            </p>
          </>
        )}

        {/* ===================================================
            ADMIN ACTIONS
        =================================================== */}

        {isAdmin && (
          <div className="border-t pt-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row">
              {/* LEFT */}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/admin/transactions/partypdfdata/${id}`
                  )
                }
                className="w-full rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 sm:w-auto"
              >
                Party Docs List
              </button>

              {/* RIGHT */}

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={
                      prevStep
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 sm:w-auto"
                  >
                    ← Previous
                  </button>
                )}

                {step < 4 && (
                  <button
                    type="button"
                    onClick={
                      nextStep
                    }
                    className="w-full rounded-lg bg-bronze px-4 py-2 text-sm font-medium text-white transition hover:bg-bronze-dark sm:w-auto"
                  >
                    Next →
                  </button>
                )}

                {step === 4 && (
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-bronze px-4 py-2 text-sm font-medium text-white transition hover:bg-bronze-dark sm:w-auto"
                  >
                    Generate PDF
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}






































// import { useState, useEffect } from "react";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import toast from "react-hot-toast";

// export default function AdminFintracForm() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // 🔥 this is partyId
//   const [searchParams] = useSearchParams();
//   const mode = searchParams.get("mode"); // "admin" or null
//   // const isAdmin = mode === "admin";

  
//     const isAdmin = mode === "admin";
//     const [checkingTransactionAuth, setCheckingTransactionAuth] = useState(isAdmin);
  
//     useEffect(() => {
//       // Normal user mode does not require transaction login
//       if (!isAdmin) {
//         setCheckingTransactionAuth(false);
//         return;
//       }
  
//       const transactionUser =
//         localStorage.getItem("transactionUser");
  
//       // No transaction account is logged in
//       if (!transactionUser) {
//         navigate("/admin/transactions/login", {
//           replace: true,
//         });
//         return;
//       }
  
//       // Make sure transactionUser is valid JSON
//       try {
//         const parsedUser = JSON.parse(transactionUser);
  
//         // Invalid/empty transaction user
//         if (
//           !parsedUser ||
//           typeof parsedUser !== "object"
//         ) {
//           localStorage.removeItem("transactionUser");
  
//           navigate("/admin/transactions/login", {
//             replace: true,
//           });
  
//           return;
//         }
  
//         // Transaction account exists
//         setCheckingTransactionAuth(false);
//       } catch (error) {
//         console.error(
//           "Invalid transaction user:",
//           error
//         );
  
//         localStorage.removeItem("transactionUser");
  
//         navigate("/admin/transactions/login", {
//           replace: true,
//         });
//       }
//     }, [isAdmin, navigate]);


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
//           fetch(
//             `https://realtorparth.ca/api/transactions/parties/transactionParty/settings/${id}`,
//             { signal: controller.signal }
//           ),
//           fetch(
//             `https://realtorparth.ca/api/admin/settings/by-party/${id}`,
//             { signal: controller.signal }
//           ),
//           fetch(
//             `https://realtorparth.ca/api/fintracpdf/fintrac/user/${id}`,
//             { signal: controller.signal }
//           ),
//         ]);
//         clearTimeout(timeout);
//         const parseJSON = async (res: Response) => {
//           try {
//             return await res.json();
//           } catch {
//             throw new Error("Invalid server response");
//           }
//         };
//         const [partysettingsJson, settingsJson, fintracJson] =
//           await Promise.all([
//             parseJSON(partyRes),
//             parseJSON(settingsRes),
//             parseJSON(fintracRes),
//           ]);
//         if (!partyRes.ok || !settingsRes.ok || !fintracRes.ok) {
//           throw new Error("Failed to load data");
//         }
//         const partysettings = partysettingsJson?.data || {};
//         const settings = settingsJson?.data || {};
//         const cleanData = fintracJson?.data || {};
//         // ==========================
//         // AI Extracted Documents
//         // ==========================
//         const passport =
//           partysettings?.identityData?.passport?.documentNumber
//             ? partysettings.identityData.passport
//             : null;

//         const license =
//           partysettings?.identityData?.license?.documentNumber
//             ? partysettings.identityData.license
//             : null;
//         const hasPassport = !!passport;
//         const hasLicense = !!license;

//         const primaryIdentity =
//           hasPassport ? passport :
//             hasLicense ? license :
//               {};

//         const secondaryIdentity =
//           hasPassport && hasLicense
//             ? license
//             : {};
//         console.log("Party Settings:", partysettings);
//         console.log("Identity Data:", partysettings.identityData);
//         console.log("Passport:", partysettings.identityData?.passport);
//         console.log("License:", partysettings.identityData?.license);

//         console.log("Clean Data : ", cleanData)
//         console.log("Settings : ", settings)
//         console.log("Secondary Identity : ", secondaryIdentity)

//         const formatDateForInput = (date: any) => {
//           if (!date) return "";

//           // Already in YYYY-MM-DD
//           if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
//             return date;
//           }

//           // DD/MM/YYYY or MM/DD/YYYY
//           const parts = date.split("/");
//           if (parts.length === 3) {
//             const [a, b, c] = parts;

//             // Assume DD/MM/YYYY
//             return `${c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
//           }

//           // Try parsing other formats
//           const d = new Date(date);
//           if (!isNaN(d.getTime())) {
//             return d.toISOString().split("T")[0];
//           }

//           return "";
//         };

//         setFormData((prev: any) => ({
//           ...prev,
//           // ==========================
//           // Existing FINTRAC Data
//           // ==========================
//           ...cleanData,
//           // ==========================
//           // Brokerage
//           // ==========================
//           propertyStreetNum: cleanData?.propertyStreetNum || prev.propertyStreetNum || settings?.brokerageStreetNum || "",
//           propertyStreet: cleanData?.propertyStreet || prev.propertyStreet || settings?.brokerageStreet || "",
//           propertyCity: cleanData?.propertyCity || prev.propertyCity || settings?.brokerageCity || "",
//           propertyPostalCode: cleanData?.propertyPostalCode || prev.propertyPostalCode || settings?.brokeragePostalCode || "",
//           brokerName: cleanData?.brokerName || prev.brokerName || settings?.brokerageName || "",
//           representativeName: cleanData?.representativeName || prev.representativeName || settings?.repName || "",
//           // ==========================
//           // Party / AI Data
//           // ==========================
//           fullName: cleanData?.fullName || prev.fullName || primaryIdentity?.fullName || secondaryIdentity?.fullName || partysettings?.name || "",
//           address: cleanData?.address || prev.address || primaryIdentity?.address || secondaryIdentity?.address || "",
//           // dob: primaryIdentity?.dateOfBirth || secondaryIdentity?.dateOfBirth || cleanData?.dob || prev.dob || "",
//           dob: formatDateForInput(primaryIdentity?.dateOfBirth || secondaryIdentity?.dateOfBirth || cleanData?.dob || prev.dob),
//           documentNumber: cleanData?.documentNumber || prev.documentNumber || primaryIdentity?.documentNumber || secondaryIdentity?.documentNumber || "",
//           // expiryDate: cleanData?.expiryDate || prev.expiryDate || primaryIdentity?.expiryDate || secondaryIdentity?.expiryDate || "",
//           expiryDate: formatDateForInput( primaryIdentity?.expiryDate || secondaryIdentity?.expiryDate || cleanData?.expiryDate || prev.expiryDate),
//           country: cleanData?.country || prev.country || primaryIdentity?.nationality || primaryIdentity?.issuingCountry || secondaryIdentity?.nationality || secondaryIdentity?.issuingCountry || "",
//           issuingJurisdiction: cleanData?.issuingJurisdiction || prev.issuingJurisdiction || primaryIdentity?.issuingProvince || primaryIdentity?.issuingCountry || secondaryIdentity?.issuingProvince || secondaryIdentity?.issuingCountry || "",
//           // ==========================
//           // ID Type
//           // ==========================
//           idTypeDriver: cleanData?.idTypeDriver ?? hasLicense,
//           idTypePassport: cleanData?.idTypePassport ?? hasPassport,
//           idTypeOther: cleanData?.idTypeOther ?? false,
//           // ==========================
//           // Boolean Safety
//           // ==========================
//           confrm_invdul_nm_bdt: cleanData?.confrm_invdul_nm_bdt ?? false,
//           confrm_invdul_nm_addr: cleanData?.confrm_invdul_nm_addr ?? false,
//           confrm_invdul_nm_financial: cleanData?.confrm_invdul_nm_financial ?? false,
//           propertyTypeResidential: cleanData?.propertyTypeResidential ?? false,
//           propertyTypeIncome: cleanData?.propertyTypeIncome ?? false,
//           propertyTypeCommercial: cleanData?.propertyTypeCommercial ?? false,
//           propertyTypeLand: cleanData?.propertyTypeLand ?? false,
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


//     if (isAdmin && checkingTransactionAuth) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <p className="text-slate-500">
//           Checking transaction authentication...
//         </p>
//       </div>
//     );
//   }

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

//               />
//               <input
//                 name="propertyCity"
//                 value={formData.propertyCity}
//                 placeholder="City"
//                 onChange={handleChange}
//                 className="input"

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

//               />
//               <input
//                 name="brokerName"
//                 value={formData.brokerName}
//                 placeholder="Broker Name"
//                 onChange={handleChange}
//                 className="input"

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
//         {/* ================= ADMIN ACTIONS ================= */}
//         {isAdmin && (
//           <div className="pt-6 border-t">
//             <div className="flex flex-col sm:flex-row justify-between gap-3">
//               {/* Left */}
//               <button
//                 type="button"
//                 onClick={() => navigate(`/admin/transactions/partypdfdata/${id}`)}
//                 className="w-full sm:w-auto btn-secondary bg-gray-100 hover:bg-gray-200"
//               >
//                 Party Docs List
//               </button>

//               {/* Right */}
//               <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
//                 {step > 1 && (
//                   <button
//                     type="button"
//                     onClick={prevStep}
//                     className="w-full sm:w-auto btn-secondary"
//                   >
//                     ← Previous
//                   </button>
//                 )}

//                 {step < 4 && (
//                   <button
//                     type="button"
//                     onClick={nextStep}
//                     className="w-full sm:w-auto btn-primary"
//                   >
//                     Next →
//                   </button>
//                 )}

//                 {step === 4 && (
//                   <button
//                     type="submit"
//                     className="w-full sm:w-auto btn-primary"
//                   >
//                     Generate PDF
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//       </form>
//     </div>
//   );
// }