/**
 * Currency & Crores formatting utilities for Liyanage Bathware.
 *
 * 1 Crore (කෝටි) = 10,000,000 LKR (Rs.)
 */

const ONE_CRORE = 10_000_000;

/**
 * Normalizes a numeric input, returning 0 for NaN, null, undefined, or non-finite values.
 */
function toSafeNumber(value: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * Formats an exact rupee amount with thousand separators and no K/M abbreviation.
 * Example: 11200000 -> "Rs. 11,200,000"
 *          12209500000 -> "Rs. 12,209,500,000"
 *          0 -> "Rs. 0"
 */
export function formatExactLkr(amount: number, currencyPrefix = 'Rs.'): string {
  const safe = toSafeNumber(amount);
  const rounded = Math.round(safe);
  const formatted = Math.abs(rounded).toLocaleString('en-US');
  return rounded < 0 ? `-${currencyPrefix} ${formatted}` : `${currencyPrefix} ${formatted}`;
}

/**
 * Converts a raw LKR amount to Crores (1 Crore = 10,000,000) and formats it
 * to 2 decimal places with thousand separators.
 * Example: 11200000 -> { crores: 1.12, formatted: "1.12", isSingular: false }
 *          10000000 -> { crores: 1, formatted: "1.00", isSingular: true }
 *          12209500000 -> { crores: 1220.95, formatted: "1,220.95", isSingular: false }
 *          0 -> { crores: 0, formatted: "0.00", isSingular: false }
 */
export function formatCroresValue(amount: number): {
  crores: number;
  formatted: string;
  isSingular: boolean;
} {
  const safe = toSafeNumber(amount);
  const crores = safe / ONE_CRORE;
  const formatted = crores.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return {
    crores,
    formatted,
    isSingular: formatted === '1.00',
  };
}
