import { describe, it, expect } from 'vitest';
import { formatExactLkr, formatCroresValue } from './formatCurrency';

describe('formatExactLkr', () => {
  it('formats zero cleanly', () => {
    expect(formatExactLkr(0)).toBe('Rs. 0');
  });

  it('formats medium and multi-billion rupee values with thousand separators and no abbreviation', () => {
    expect(formatExactLkr(11_200_000)).toBe('Rs. 11,200,000');
    expect(formatExactLkr(12_209_500_000)).toBe('Rs. 12,209,500,000');
  });

  it('rounds fractional amounts and handles negative or non-finite inputs safely', () => {
    expect(formatExactLkr(1250.6)).toBe('Rs. 1,251');
    expect(formatExactLkr(-5000)).toBe('-Rs. 5,000');
    expect(formatExactLkr(Number.NaN)).toBe('Rs. 0');
    expect(formatExactLkr(Number.POSITIVE_INFINITY)).toBe('Rs. 0');
  });
});

describe('formatCroresValue', () => {
  it('formats zero as 0.00 without NaN', () => {
    expect(formatCroresValue(0)).toEqual({
      crores: 0,
      formatted: '0.00',
      isSingular: false,
    });
  });

  it('marks exactly 1.00 Crore as singular', () => {
    expect(formatCroresValue(10_000_000)).toEqual({
      crores: 1,
      formatted: '1.00',
      isSingular: true,
    });
  });

  it('formats medium and large Crores values with 2 decimals and commas', () => {
    expect(formatCroresValue(11_200_000)).toEqual({
      crores: 1.12,
      formatted: '1.12',
      isSingular: false,
    });
    expect(formatCroresValue(12_209_500_000)).toEqual({
      crores: 1220.95,
      formatted: '1,220.95',
      isSingular: false,
    });
  });

  it('handles NaN safely as 0.00', () => {
    expect(formatCroresValue(Number.NaN)).toEqual({
      crores: 0,
      formatted: '0.00',
      isSingular: false,
    });
  });
});
