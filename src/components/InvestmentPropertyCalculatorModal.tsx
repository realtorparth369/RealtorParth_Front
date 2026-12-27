import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function InvestmentCalculatorModal({ isOpen, onClose }: Props) {
  /* ================= INPUTS ================= */
  const [purchasePrice, setPurchasePrice] = useState(400000);
  const [downPayment, setDownPayment] = useState(80000);
  const [interestRate, setInterestRate] = useState(4.5);
  const [loanTerm, setLoanTerm] = useState(30);
  const [monthlyRent, setMonthlyRent] = useState(2500);
  const [vacancyRate, setVacancyRate] = useState(5);
  const [propertyTax, setPropertyTax] = useState(3000);
  const [insurance, setInsurance] = useState(1200);
  const [managementRate, setManagementRate] = useState(8);
  const [maintenanceRate, setMaintenanceRate] = useState(5);
  const [hoa, setHoa] = useState(0);
  const [otherExpenses, setOtherExpenses] = useState(0);

  /* ================= RESULTS ================= */
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [noi, setNoi] = useState<number | null>(null);
  const [capRate, setCapRate] = useState<number | null>(null);
  const [cashFlow, setCashFlow] = useState<number | null>(null);
  const [cashOnCash, setCashOnCash] = useState<number | null>(null);

  /* ================= AUTO CALCULATE ================= */
  useEffect(() => {
    if (!isOpen) return;

    const loanAmount = purchasePrice - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const totalMonths = loanTerm * 12;

    let monthlyPI = 0;
    if (monthlyRate === 0) {
      monthlyPI = loanAmount / totalMonths;
    } else {
      const factor =
        (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1);
      monthlyPI = loanAmount * factor;
    }

    const vacancyLoss = (vacancyRate / 100) * monthlyRent;
    const effectiveRent = monthlyRent - vacancyLoss;

    const monthlyExpenses =
      propertyTax / 12 +
      insurance / 12 +
      (managementRate / 100) * monthlyRent +
      (maintenanceRate / 100) * monthlyRent +
      hoa +
      otherExpenses / 12;

    const annualNOI = effectiveRent * 12 - monthlyExpenses * 12;
    const annualDebt = monthlyPI * 12;
    const annualCashFlow = annualNOI - annualDebt;

    setMonthlyPayment(+monthlyPI.toFixed(2));
    setNoi(+annualNOI.toFixed(2));
    setCapRate(+((annualNOI / purchasePrice) * 100).toFixed(2));
    setCashFlow(+annualCashFlow.toFixed(2));
    setCashOnCash(+((annualCashFlow / downPayment) * 100).toFixed(2));
  }, [
    isOpen,
    purchasePrice,
    downPayment,
    interestRate,
    loanTerm,
    monthlyRent,
    vacancyRate,
    propertyTax,
    insurance,
    managementRate,
    maintenanceRate,
    hoa,
    otherExpenses,
  ]);

  /* ================= RESET ON CLOSE ================= */
  useEffect(() => {
    if (!isOpen) {
      setMonthlyPayment(null);
      setNoi(null);
      setCapRate(null);
      setCashFlow(null);
      setCashOnCash(null);
    }
  }, [isOpen]);

  /* ================= SAFE RENDER ================= */
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
          className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh]"
        >
          {/* HEADER */}
          <div className="flex justify-between items-center px-6 py-4 border-b">
            <div>
              <h2 className="text-2xl font-bold text-charcoal-dark">
                Investment Property Calculator
              </h2>
              <p className="text-xs text-charcoal-light mt-1">
                Parth Brahmbhatt, REALTOR® · Diamond Realty & Associates Ltd.
              </p>
            </div>
            <button onClick={onClose}>
              <X className="w-6 h-6 text-charcoal-light hover:text-charcoal-dark" />
            </button>
          </div>

          {/* INPUTS */}
          <div className="p-6 grid md:grid-cols-2 gap-4">
            {[
              ['Purchase Price', purchasePrice, setPurchasePrice],
              ['Down Payment', downPayment, setDownPayment],
              ['Interest Rate %', interestRate, setInterestRate],
              ['Loan Term (years)', loanTerm, setLoanTerm],
              ['Monthly Rent', monthlyRent, setMonthlyRent],
              ['Vacancy %', vacancyRate, setVacancyRate],
              ['Property Tax /yr', propertyTax, setPropertyTax],
              ['Insurance /yr', insurance, setInsurance],
              ['Management %', managementRate, setManagementRate],
              ['Maintenance %', maintenanceRate, setMaintenanceRate],
              ['HOA /mo', hoa, setHoa],
              ['Other /yr', otherExpenses, setOtherExpenses],
            ].map(([label, value, setter]: any, i) => (
              <div key={i}>
                <label className="text-sm text-charcoal-light">{label}</label>
                <input
                  type="number"
                  value={value}
                  onChange={e => setter(+e.target.value || 0)}
                  className="w-full mt-1 p-3 border rounded-xl focus:ring-bronze focus:border-bronze"
                />
              </div>
            ))}
          </div>

          {/* RESULTS */}
          {monthlyPayment !== null && (
            <div className="px-6 pb-10 space-y-8">
              <div className="grid md:grid-cols-5 gap-4">
                {[
                  ['Monthly Payment', monthlyPayment],
                  ['NOI', noi],
                  ['Cap Rate', `${capRate}%`],
                  ['Cash Flow /yr', cashFlow],
                  ['Cash on Cash', `${cashOnCash}%`],
                ].map(([t, v], i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-xl text-center">
                    <p className="text-sm text-charcoal-light">{t}</p>
                    <p className="text-xl font-bold text-charcoal-dark">
                      {typeof v === 'number' ? `$${v.toLocaleString()}` : v}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
