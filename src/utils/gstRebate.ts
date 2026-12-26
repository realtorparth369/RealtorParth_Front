export type GstBasis = 'before' | 'including';
export type GstEligibility = 'yes' | 'no' | 'unsure';
export type GstCredit = 'yes' | 'no' | 'unknown';

export interface GstRebateInput {
  quotedPrice: number;
  basis: GstBasis;
  eligible: GstEligibility;
  builderCredits: GstCredit;
}

export interface GstRebateResult {
  priceBeforeGst: number;
  gst: number;
  rebate: number;
  netGstCost: number;
  cashNeededAtClosing: number;
  totalIncludingGst: number;
}

/** Federal first-time buyer GST rebate math used by the approved calculator. */
export function calculateGstRebate(input: GstRebateInput): GstRebateResult {
  const quoted = Number.isFinite(input.quotedPrice) ? input.quotedPrice : 0;
  const priceBeforeGst = input.basis === 'including' ? quoted / 1.05 : quoted;
  const gst = priceBeforeGst * 0.05;
  let rebate = 0;

  if (input.eligible === 'yes') {
    if (priceBeforeGst <= 1_000_000) {
      rebate = Math.min(gst, 50_000);
    } else if (priceBeforeGst < 1_500_000) {
      rebate = Math.min(gst, (50_000 * (1_500_000 - priceBeforeGst)) / 500_000);
    }
  }

  const netGstCost = gst - rebate;
  const cashNeededAtClosing = input.builderCredits === 'yes' ? gst - rebate : gst;

  return {
    priceBeforeGst,
    gst,
    rebate,
    netGstCost,
    cashNeededAtClosing,
    totalIncludingGst: priceBeforeGst + gst,
  };
}

export function formatCad(amount: number): string {
  return `$${amount.toLocaleString('en-CA', { maximumFractionDigits: 0 })}`;
}
