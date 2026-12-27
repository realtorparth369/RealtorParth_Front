import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function AffordabilityCalculatorModal({ isOpen, onClose }: Props) {
  /* ================= STATE ================= */
  const [homePrice, setHomePrice] = useState(300000);
  const [downPayment, setDownPayment] = useState(60000);
  const [interestRate, setInterestRate] = useState(6);
  const [loanTerm, setLoanTerm] = useState(25);
  const [propertyTax, setPropertyTax] = useState(3000);
  const [insurance, setInsurance] = useState(1200);

  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [principalInterest, setPrincipalInterest] = useState<number | null>(null);
  const [taxInsurance, setTaxInsurance] = useState<number | null>(null);

  /* ================= AUTO CALCULATE ================= */
  useEffect(() => {
    if (!isOpen) return;

    const loan = homePrice - downPayment;
    const r = interestRate / 100 / 12;
    const n = loanTerm * 12;

    if (loan <= 0 || n <= 0) {
      setMonthlyPayment(null);
      return;
    }

    const payment =
      r === 0
        ? loan / n
        : (loan * r * Math.pow(1 + r, n)) /
          (Math.pow(1 + r, n) - 1);

    const taxIns = (propertyTax + insurance) / 12;

    setPrincipalInterest(payment);
    setTaxInsurance(taxIns);
    setMonthlyPayment(payment + taxIns);
  }, [
    isOpen,
    homePrice,
    downPayment,
    interestRate,
    loanTerm,
    propertyTax,
    insurance,
  ]);

  /* ================= RESET ON CLOSE ================= */
  useEffect(() => {
    if (!isOpen) {
      setMonthlyPayment(null);
      setPrincipalInterest(null);
      setTaxInsurance(null);
    }
  }, [isOpen]);

  /* ================= SAFE CONDITIONAL RENDER ================= */
  if (!isOpen) return null;

  /* ================= UI ================= */
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h3 className="text-xl font-bold">Affordability Calculator</h3>
            <p className="text-xs text-gray-500">Parth Brahmbhatt, REALTOR® · Diamond Realty & Associates Ltd.</p>
          </div>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Inputs */}
          <div className="grid md:grid-cols-3 gap-4">
            {[
              ['Home Price ($)', homePrice, setHomePrice],
              ['Down Payment ($)', downPayment, setDownPayment],
              ['Interest Rate (%)', interestRate, setInterestRate],
              ['Loan Term (years)', loanTerm, setLoanTerm],
              ['Property Tax ($/year)', propertyTax, setPropertyTax],
              ['Insurance ($/year)', insurance, setInsurance],
            ].map(([label, value, setter]: any, i) => (
              <div key={i}>
                <label className="text-sm font-semibold">{label}</label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>
            ))}
          </div>

          {/* Results */}
          {monthlyPayment !== null && (
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-bronze/10 p-4 rounded-xl">
                <p>Total Monthly</p>
                <p className="text-2xl font-bold">
                  ${monthlyPayment.toFixed(0)}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl">
                <p>Principal & Interest</p>
                <p className="text-xl">
                  ${principalInterest?.toFixed(0)}
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl">
                <p>Tax & Insurance</p>
                <p className="text-xl">
                  ${taxInsurance?.toFixed(0)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
