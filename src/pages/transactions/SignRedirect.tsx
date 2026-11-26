import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const SignRedirect = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const partyId = searchParams.get("partyId");
    const rawType = searchParams.get("type");

    if (!partyId) {
      alert("Invalid signing session");
      navigate("/");
      return;
    }

    if (!rawType) {
      alert("Missing document type");
      navigate("/");
      return;
    }

    /* ===============================
       🔥 CONFIG (ONLY VALID TYPES)
    =============================== */
    const CONFIG = {
      crg: {
        apiBase: "https://realtorparth.ca/api/crgpdf",
        fileName: "CRG_Signed.pdf",
      },
      ebraa: {
        apiBase: "https://realtorparth.ca/api/ebraapdf",
        fileName: "Buyer_Amendment_Signed.pdf",
      },
      ebrada: {
        apiBase: "https://realtorparth.ca/api/ebradapdf",
        fileName: "Buyer_Agreement_Signed.pdf",
      },
      ebratda: {
        apiBase: "https://realtorparth.ca/api/ebratdapdf",
        fileName: "Buyer_Agreement_Termination_Signed.pdf",
      },
      rpc: {
        apiBase: "https://realtorparth.ca/api/rpcpdf",
        fileName: "Residential_Purchase_Contract_Signed.pdf",
      },
      scsaafa: {
        apiBase: "https://realtorparth.ca/api/scsaafa",
        fileName:
          "Seller_Customer_Status_Acknowledgement_and_Fee_Agreement_Signed.pdf",
      },
      idmmgol: {
        apiBase: "https://realtorparth.ca/api/idmmgol",
        fileName: "Illegal_Manufacture_Operation_Listing_Signed.pdf",
      },
      esraa: {
        apiBase: "https://realtorparth.ca/api/esraa",
        fileName: "Exclusive_Seller_Agreement_Amendment_Signed.pdf",
      },
    } as const;

    type ConfigKey = keyof typeof CONFIG;

    /* ===============================
       ✅ STRICT TYPE CHECK
    =============================== */
    if (!(rawType in CONFIG)) {
      alert("Invalid document type");
      navigate("/");
      return;
    }

    const { apiBase, fileName } = CONFIG[rawType as ConfigKey];

    /* ===============================
       🔁 REDIRECT HELPER
    =============================== */
    const getRedirectPath = (type: string, partyId: string) => {
      return type === "crg"
        ? `/party/type/${partyId}`
        : `/party/documents/${partyId}`;
    };

    /* ===============================
       🔁 MAIN FLOW
    =============================== */
    const fetchNextSigner = async () => {
      try {
        /* 🟡 STEP 1: GET NEXT SIGNER */
        const res = await fetch(
          `${apiBase}/get-next-signer?partyId=${partyId}`
        );

        if (!res.ok) {
          throw new Error("Failed to get next signer");
        }

        const data: { signingUrl?: string } = await res.json();

        /* 🟢 STEP 2: REDIRECT IF NEXT SIGNER EXISTS */
        if (data?.signingUrl) {
          window.location.href = data.signingUrl;
          return;
        }

        /* ✅ STEP 3: DOWNLOAD FINAL PDF */
        const downloadRes = await fetch(
          `${apiBase}/download-signed-pdf?partyId=${partyId}`
        );

        if (!downloadRes.ok) {
          throw new Error("Download failed");
        }

        const blob = await downloadRes.blob();

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();
        link.remove();

        /* 👉 STEP 4: NAVIGATE BASED ON TYPE */
        navigate(getRedirectPath(rawType, partyId));
      } catch (err) {
        console.error(err);
        alert("Error continuing signing process");

        navigate(getRedirectPath(rawType, partyId));
      } finally {
        setLoading(false);
      }
    };

    fetchNextSigner();
  }, [searchParams, navigate]);

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-700">
          {loading
            ? "Redirecting to next signer..."
            : "Finalizing document..."}
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          Please wait, do not refresh the page.
        </p>
      </div>
    </div>
  );
};

export default SignRedirect;