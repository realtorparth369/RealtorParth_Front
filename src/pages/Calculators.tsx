import { useState } from 'react';
import SEOHead from '../components/SEOHead';
import { Calculator, TrendingUp, FileText } from 'lucide-react';

import MortgageCalculatorModal from '../components/MortgageCalculatorModal';
import AffordabilityCalculatorModal from '../components/AffordabilityCalculatorModal';
import InvestmentPropertyCalculatorModal from '../components/InvestmentPropertyCalculatorModal';
import ClosingCostCalculatorModal from '../components/ClosingCostCalculatorModal';
import { absoluteUrl } from '../constants/site';

export default function Calculators() {
    const [mortgageModalOpen, setMortgageModalOpen] = useState(false);
    const [affordabilityModalOpen, setAffordabilityModalOpen] = useState(false);
    const [investmentModalOpen, setInvestmentModalOpen] = useState(false);
    const [closingCostModalOpen, setClosingCostModalOpen] = useState(false);

    return (
        <>
            <SEOHead
                title="Mortgage & Affordability Calculators | Realtor Parth"
                description="Estimate mortgage payments, affordability, investment returns, and closing costs for Airdrie and Calgary home purchases."
                url={absoluteUrl('/resources/calculators')}
            />

            <main className="pt-48 pb-20 px-4 max-w-7xl mx-auto min-h-[60vh]">
                {/* HEADER */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-charcoal-dark mb-4">
                        Real Estate Calculators
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Plan your purchase and investments with precision.
                    </p>
                </div>

                {/* CARDS */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

                    {/* Mortgage */}
                    <CalculatorCard
                        icon={<Calculator className="w-6 h-6" />}
                        title="Mortgage Payment"
                        desc="Estimate monthly mortgage payments including taxes and insurance."
                        onClick={() => setMortgageModalOpen(true)}
                    />

                    {/* Affordability */}
                    <CalculatorCard
                        icon={<Calculator className="w-6 h-6" />}
                        title="Affordability Calculator"
                        desc="See what home price you can comfortably afford."
                        onClick={() => setAffordabilityModalOpen(true)}
                    />

                    {/* Investment */}
                    <CalculatorCard
                        icon={<TrendingUp className="w-6 h-6" />}
                        title="Investment Property"
                        desc="Analyze cash flow, cap rate, ROI, and long-term returns."
                        onClick={() => setInvestmentModalOpen(true)}
                    />

                    {/* Closing Costs */}
                    <CalculatorCard
                        icon={<FileText className="w-6 h-6" />}
                        title="Closing Cost Calculator"
                        desc="Estimate legal fees, taxes, insurance, and total closing costs."
                        onClick={() => setClosingCostModalOpen(true)}
                    />
                </div>
            </main>

            {/* MODALS */}
            <MortgageCalculatorModal isOpen={mortgageModalOpen} onClose={() => setMortgageModalOpen(false)} />
            <AffordabilityCalculatorModal isOpen={affordabilityModalOpen} onClose={() => setAffordabilityModalOpen(false)} />
            <InvestmentPropertyCalculatorModal isOpen={investmentModalOpen} onClose={() => setInvestmentModalOpen(false)} />
            <ClosingCostCalculatorModal isOpen={closingCostModalOpen} onClose={() => setClosingCostModalOpen(false)} />
        </>
    );
}

/* ===== CARD COMPONENT ===== */
function CalculatorCard({
    icon,
    title,
    desc,
    onClick
}: {
    icon: React.ReactNode;
    title: string;
    desc: string;
    onClick: () => void;
}) {
    return (
        <div
            onClick={onClick}
            className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100
                       hover:shadow-xl transition-all cursor-pointer
                       group hover:-translate-y-1"
        >
            <div className="w-12 h-12 bg-bronze/10 rounded-xl flex items-center justify-center mb-6
                            text-bronze group-hover:bg-bronze group-hover:text-white transition-colors">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{title}</h3>
            <p className="text-gray-500">{desc}</p>
            <p className="text-bronze font-semibold mt-4 text-sm">
                Click to Calculate →
            </p>
        </div>
    );
}