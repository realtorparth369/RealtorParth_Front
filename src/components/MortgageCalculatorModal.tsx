import { useState, useEffect } from 'react';
import { X, DollarSign, Percent, Calendar } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function MortgageCalculatorModal({ isOpen, onClose }: Props) {
    const [amount, setAmount] = useState(500000);
    const [rate, setRate] = useState(4.5);
    const [amortization, setAmortization] = useState(25);
    const [payment, setPayment] = useState(0);

    useEffect(() => {
        const r = rate / 100 / 12;
        const n = amortization * 12;
        const p = (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        setPayment(isNaN(p) || !isFinite(p) ? 0 : p);
    }, [amount, rate, amortization]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h3 className="text-xl font-bold text-charcoal-dark">Mortgage Calculator</h3>
                        <p className="text-xs text-gray-500">Parth Brahmbhatt, REALTOR® · Diamond Realty & Associates Ltd.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Result Card */}
                    <div className="bg-bronze/10 rounded-xl p-6 text-center border border-bronze/20">
                        <p className="text-sm font-medium text-bronze-dark mb-1">Estimated Monthly Payment</p>
                        <p className="text-4xl font-bold text-charcoal-dark">
                            ${payment.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </p>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Loan Amount ($)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-200 focus:border-bronze focus:ring-4 focus:ring-bronze/10 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Interest Rate (%)</label>
                                <div className="relative">
                                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={rate}
                                        onChange={(e) => setRate(Number(e.target.value))}
                                        className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-200 focus:border-bronze focus:ring-4 focus:ring-bronze/10 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Amortization (Years)</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="number"
                                        value={amortization}
                                        onChange={(e) => setAmortization(Number(e.target.value))}
                                        className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-200 focus:border-bronze focus:ring-4 focus:ring-bronze/10 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <p className="text-xs text-center text-gray-400">
                        *This is an estimate only. Actual payments may vary.
                    </p>
                </div>
            </div>
        </div>
    );
}
