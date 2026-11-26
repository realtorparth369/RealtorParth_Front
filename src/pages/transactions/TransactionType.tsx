import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function TransactionType() {

  const navigate = useNavigate();
  const [type, setType] = useState("");
  const { id } = useParams(); // 🔥 partyId

  const handleNext = () => {

    if (!type) {
      alert("Please select transaction type.");
      return;
    }

    // Save transaction type
    localStorage.setItem("transactionType", type);

    navigate(`/party/documents/${id}`);
  };

  return (
    <div className="space-y-8">

      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Select Transaction Type
        </h2>

        <p className="text-sm text-gray-500">
          Choose whether this transaction is a buying or selling deal.
        </p>
      </div>

      {/* Options */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Buying */}
        <div
          onClick={() => setType("buying")}
          className={`border rounded-xl p-6 cursor-pointer transition ${
            type === "buying"
              ? "border-bronze bg-bronze/5"
              : "border-gray-200 hover:border-gray-400"
          }`}
        >
          <h3 className="text-lg font-semibold text-gray-800">
            Buying
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Documents required for buyers.
          </p>
        </div>

        {/* Selling */}
        <div
          onClick={() => setType("selling")}
          className={`border rounded-xl p-6 cursor-pointer transition ${
            type === "selling"
              ? "border-bronze bg-bronze/5"
              : "border-gray-200 hover:border-gray-400"
          }`}
        >
          <h3 className="text-lg font-semibold text-gray-800">
            Selling
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Documents required for sellers.
          </p>
        </div>

      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t">

        <button
          onClick={() => navigate(`/party/crg/${id}`)}
          className="px-5 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
        >
          Back
        </button>

        <button
          onClick={handleNext}
          className="px-6 py-2 bg-bronze text-white rounded-lg hover:opacity-90"
        >
          Next: Documents
        </button>

      </div>

    </div>
  );
}