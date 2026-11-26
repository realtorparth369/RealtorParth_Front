import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SignatureComplete() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-10 text-center">

        <CheckCircle2
          className="mx-auto text-green-600 mb-6"
          size={90}
        />

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Thank You!
        </h1>

        <p className="text-lg text-gray-700 leading-8">
          Your signature has been successfully submitted.
        </p>

        <p className="text-lg text-gray-700 leading-8 mt-3">
          We have received your signed document and our team has been
          notified.
        </p>

        <p className="text-lg text-gray-700 leading-8 mt-3">
          If any additional information is required, Realtor will
          contact you shortly.
        </p>

        <div className="mt-10">
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 hover:bg-blue-700 transition text-white px-8 py-3 rounded-lg font-semibold"
          >
            Return to Home
          </button>
        </div>

      </div>
    </div>
  );
}