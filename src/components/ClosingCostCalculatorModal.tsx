import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ClosingCostCalculatorModal({ isOpen, onClose }: Props) {
  /* =======================
     STATE
  ======================= */
  const [propertyPrice, setPropertyPrice] = useState(500000);
  const [legalFees, setLegalFees] = useState(1500);
  const [homeInspection, setHomeInspection] = useState(400);
  const [movingCosts, setMovingCosts] = useState(1000);
  const [landTitleFees, setLandTitleFees] = useState(0);

  const [titleInsurance, setTitleInsurance] = useState(0);
  const [appraisalFee, setAppraisalFee] = useState(0);
  const [mortgageInsurance, setMortgageInsurance] = useState(0);
  const [realtorCommission, setRealtorCommission] = useState(0);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [totalCost, setTotalCost] = useState<number | null>(null);

  /* =======================
     AUTO CALCULATE
  ======================= */
  useEffect(() => {
    if (!isOpen) return;

    const total =
      legalFees +
      homeInspection +
      movingCosts +
      landTitleFees +
      titleInsurance +
      appraisalFee +
      mortgageInsurance +
      realtorCommission;

    setTotalCost(total);
  }, [
    isOpen,
    propertyPrice,
    legalFees,
    homeInspection,
    movingCosts,
    landTitleFees,
    titleInsurance,
    appraisalFee,
    mortgageInsurance,
    realtorCommission,
  ]);

  /* =======================
     RESET ON CLOSE
  ======================= */
  useEffect(() => {
    if (!isOpen) {
      setPropertyPrice(500000);
      setLegalFees(1500);
      setHomeInspection(400);
      setMovingCosts(1000);
      setLandTitleFees(0);
      setTitleInsurance(0);
      setAppraisalFee(0);
      setMortgageInsurance(0);
      setRealtorCommission(0);
      setTotalCost(null);
      setShowAdvanced(false);
    }
  }, [isOpen]);

  /* =======================
     SAFE RENDER
  ======================= */
  if (!isOpen) return null;

  /* =======================
     UI
  ======================= */
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl 
                     max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <div>
              <h2 className="text-2xl font-bold text-charcoal-dark">
                Closing Cost Calculator
              </h2>
              <p className="text-xs text-charcoal-light mt-1">
                Parth Brahmbhatt, REALTOR® · Diamond Realty & Associates Ltd.
              </p>
            </div>
            <button onClick={onClose}>
              <X className="w-6 h-6 text-charcoal-light hover:text-charcoal-dark" />
            </button>
          </div>

          {/* BODY */}
          <div className="p-6 space-y-6 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
            {/* BASIC INPUTS */}
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Property Price ($)" value={propertyPrice} setValue={setPropertyPrice} />
              <Input label="Legal Fees ($)" value={legalFees} setValue={setLegalFees} />
              <Input label="Home Inspection ($)" value={homeInspection} setValue={setHomeInspection} />
              <Input label="Moving Costs ($)" value={movingCosts} setValue={setMovingCosts} />
              <Input
                label="Alberta Land Title Registration Fees ($)"
                value={landTitleFees}
                setValue={setLandTitleFees}
              />
            </div>
            <p className="text-sm text-gray-500">
              Alberta does not have a provincial land transfer tax. Buyers typically pay Alberta Land Title Registration Fees.
              Enter the current Land Titles amount from your lawyer or the Alberta Land Titles fee schedule. This calculator does not invent that fee.
            </p>

            {/* ADVANCED TOGGLE */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-bronze font-semibold mx-auto"
            >
              {showAdvanced ? <>Hide Advanced <ChevronUp /></> : <>More Options <ChevronDown /></>}
            </button>

            {/* ADVANCED INPUTS */}
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  className="grid md:grid-cols-2 gap-4"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Input label="Title Insurance ($)" value={titleInsurance} setValue={setTitleInsurance} />
                  <Input label="Appraisal Fee ($)" value={appraisalFee} setValue={setAppraisalFee} />
                  <Input label="Mortgage Insurance ($)" value={mortgageInsurance} setValue={setMortgageInsurance} />
                  <Input label="Realtor Commission ($)" value={realtorCommission} setValue={setRealtorCommission} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* RESULTS */}
            {totalCost !== null && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <ResultCard title="Alberta Land Title Registration Fees" value={landTitleFees} />
                  <ResultCard title="Legal Fees" value={legalFees} />
                  <div className="bg-bronze/10 p-5 rounded-2xl text-center">
                    <p className="text-charcoal-light text-sm">Total Closing Cost</p>
                    <p className="text-2xl font-extrabold text-bronze">
                      ${totalCost.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* =======================
   SMALL COMPONENTS
======================= */

function Input({
  label,
  value,
  setValue
}: {
  label: string;
  value: number;
  setValue: (v: number) => void;
}) {
  return (
    <div>
      <label className="text-sm text-charcoal-light">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(+e.target.value || 0)}
        className="w-full mt-1 p-3 rounded-xl border border-gray-200
                   focus:ring-bronze focus:border-bronze"
      />
    </div>
  );
}

function ResultCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow text-center">
      <p className="text-charcoal-light text-sm">{title}</p>
      <p className="text-xl font-bold text-charcoal-dark">
        ${value.toLocaleString()}
      </p>
    </div>
  );
}