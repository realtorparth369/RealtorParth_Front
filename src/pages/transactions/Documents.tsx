import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

interface DocumentItem {
  name: string;
  key: string;
  status: "Pending" | "Completed";
}

export default function Documents() {

  const navigate = useNavigate();
  const { id } = useParams(); // ✅ partyId

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [transactionType, setTransactionType] = useState("");

  useEffect(() => {

    if (!id) return;

    const type = localStorage.getItem("transactionType") || "";
    setTransactionType(type);

    /* ===============================
       DEFAULT DOCUMENTS (UNCHANGED)
    =============================== */

    let docs: DocumentItem[] = [];

    if (type === "buying") {

      docs = [
        {
          name: "Exclusive Buyer Representation Agreement (Designated Agency)",
          key: "EBRADA",
          status: "Pending"
        },
        {
          name: "Exclusive Buyer Representation Agreement Amendment",
          key: "EBRAA",
          status: "Pending"
        },
        {
          name: "Exclusive Buyer Representation Agreement Termination (Designated Agency)",
          key: "EBRATDA",
          status: "Pending"
        },
        {
          name: "Residential Purchase Contract",
          key: "RPC",
          status: "Pending"
        }
      ];

    }

    if (type === "selling") {

      docs = [
        {
          name: "Seller Customer Status Acknowledgment and Fee Agreement",
          key: "SCSAAFA",
          status: "Pending"
        },
        {
          name: "CREB® - Illegal Drug Manufacture_Marijuana Grow Operation Listing",
          key: "IDMMGOL",
          status: "Pending"
        },
        {
          name: "Exclusive Seller Representation Agreement Amendment",
          key: "ESRAA",
          status: "Pending"
        }
      ];

    }

    setDocuments(docs);

    /* ===============================
       FETCH STATUS (PARTY BASED)
    =============================== */

    fetch(`https://realtorparth.ca/api/statuspdf/document-status/${id}`)
      .then(res => res.json())
      .then(data => {

        if (!data?.data) return;

        setDocuments(prev =>
          prev.map(doc => ({
            ...doc,
            status: data.data[doc.key]
              ? "Completed"
              : "Pending"
          }))
        );

      })
      .catch(err => console.error(err));

  }, [id]);



  /* ===============================
     OPEN DOCUMENT (PARTY ROUTE)
  =============================== */

  const handleOpen = (docKey: string) => {

    console.log("Open document:", docKey);

    // ✅ FIXED (party flow)
    navigate(`/party/forms/${docKey}/${id}`);
  };



  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Transaction Documents
        </h2>

        <p className="text-sm text-gray-500">
          Documents required for this {transactionType || "transaction"}.
        </p>
      </div>

      <div className="overflow-hidden border rounded-xl">

        <table className="w-full">

          <thead className="bg-gray-50">
            <tr className="text-left text-sm text-gray-600">
              <th className="p-4">Document</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>

            {documents.map((doc, index) => (
              <tr key={index} className="border-t">

                <td className="p-4 font-medium text-gray-700">
                  {doc.name}
                </td>

                <td className="p-4">
                  <span className={`px-3 py-1 text-xs rounded-full ${
                    doc.status === "Completed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {doc.status}
                  </span>
                </td>

                <td className="p-4">
                  <button
                    onClick={() => handleOpen(doc.key)}
                    className="px-4 py-2 bg-bronze text-white rounded-lg text-sm hover:opacity-90"
                  >
                    Open
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t">

        <button
          onClick={() => navigate(`/party/type/${id}`)}
          className="px-5 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
        >
          Back
        </button>

      </div>

    </div>
  );
}