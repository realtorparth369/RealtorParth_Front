import { useMemo, useState } from 'react';
import {
  calculateGstRebate,
  formatCad,
  type GstBasis,
  type GstCredit,
  type GstEligibility,
} from '../utils/gstRebate';

export default function GstRebateCalculator() {
  const [price, setPrice] = useState(475000);
  const [basis, setBasis] = useState<GstBasis>('before');
  const [eligible, setEligible] = useState<GstEligibility>('yes');
  const [credit, setCredit] = useState<GstCredit>('yes');

  const result = useMemo(
    () =>
      calculateGstRebate({
        quotedPrice: price,
        basis,
        eligible,
        builderCredits: credit,
      }),
    [price, basis, eligible, credit]
  );

  return (
    <section className="calc max-w-3xl mx-auto px-4 py-8 overflow-x-hidden min-w-0 w-full" aria-labelledby="gst-calculator-heading">
      <h2 id="gst-calculator-heading" className="text-2xl font-bold text-charcoal-dark mb-4">
        GST rebate calculator
      </h2>
      <label className="block my-3">
        Quoted price ($)
        <input
          id="price"
          type="number"
          min="0"
          value={price}
          onChange={(event) => setPrice(Number(event.target.value) || 0)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11 max-w-full box-border"
        />
      </label>
      <label className="block my-3">
        Quoted price is
        <select
          id="basis"
          value={basis}
          onChange={(event) => setBasis(event.target.value as GstBasis)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11 max-w-full box-border"
        >
          <option value="before">before GST</option>
          <option value="including">including GST</option>
        </select>
      </label>
      <label className="block my-3">
        Eligible first-time buyer?
        <select
          id="elig"
          value={eligible}
          onChange={(event) => setEligible(event.target.value as GstEligibility)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11 max-w-full box-border"
        >
          <option value="yes">Yes</option>
          <option value="no">No</option>
          <option value="unsure">Not sure</option>
        </select>
      </label>
      <label className="block my-3">
        Builder credits rebate at closing?
        <select
          id="credit"
          value={credit}
          onChange={(event) => setCredit(event.target.value as GstCredit)}
          className="mt-1 w-full border rounded px-3 py-2 min-h-11 max-w-full box-border"
        >
          <option value="yes">Yes</option>
          <option value="no">No — I claim it</option>
          <option value="unknown">Unknown</option>
        </select>
      </label>
      <p id="result" aria-live="polite" className="mt-4 font-medium break-words">
        Price before GST {formatCad(result.priceBeforeGst)} · GST {formatCad(result.gst)} · Estimated rebate{' '}
        {formatCad(result.rebate)} · Net GST cost {formatCad(result.netGstCost)} · GST cash needed at closing{' '}
        {formatCad(result.cashNeededAtClosing)} · Total including GST {formatCad(result.totalIncludingGst)}
      </p>
      <p className="mt-3 text-sm text-gray-600">
        Estimate only, based on the federal first-time home buyers&apos; GST rebate rules current as of December 2026.
        Eligibility depends on the CRA&apos;s first-time buyer tests and your agreement date (on or after March 20, 2025).
        Confirm with your lawyer or accountant before you sign.
      </p>
    </section>
  );
}
