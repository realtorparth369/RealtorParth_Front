import { useMemo, useState } from 'react';

function monthlyPayment(amount: number, rate: number, years: number): number {
  const r = rate / 100 / 12;
  const n = years * 12;
  if (!n) return 0;
  if (r === 0) return amount / n;
  const payment = (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return Number.isFinite(payment) ? payment : 0;
}

export default function MortgageCalculatorCard() {
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const payment = useMemo(() => monthlyPayment(amount, rate, years), [amount, rate, years]);

  return (
    <section className="calc-card max-w-3xl mx-auto px-4 py-6" id="mortgage-calculator" aria-labelledby="mortgage-calculator-heading">
      <h2 id="mortgage-calculator-heading" className="text-2xl font-bold text-charcoal-dark mb-4">
        Mortgage calculator
      </h2>
      <label className="block my-3">
        Loan amount ($)
        <input
          id="mortgage-amount"
          type="number"
          min="0"
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value) || 0)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11"
        />
      </label>
      <label className="block my-3">
        Interest rate (%)
        <input
          id="mortgage-rate"
          type="number"
          min="0"
          step="0.1"
          value={rate}
          onChange={(event) => setRate(Number(event.target.value) || 0)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11"
        />
      </label>
      <label className="block my-3">
        Amortization (years)
        <input
          id="mortgage-years"
          type="number"
          min="1"
          value={years}
          onChange={(event) => setYears(Number(event.target.value) || 0)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11"
        />
      </label>
      <p id="mortgage-result" aria-live="polite" className="mt-4 font-medium">
        Estimated monthly payment: ${Math.round(payment).toLocaleString('en-CA')}
      </p>
    </section>
  );
}
