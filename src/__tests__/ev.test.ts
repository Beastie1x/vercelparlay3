import { describe, it, expect } from 'vitest';
import { americanToDecimal, americanToProb, parlayDecimalPayout, parlayEV } from '@/lib/ev';

describe('EV helpers', () => {
  it('american to decimal', () => {
    expect(americanToDecimal(-110)).toBeCloseTo(1.909, 2);
    expect(americanToDecimal(120)).toBeCloseTo(2.2, 2);
  });
  it('american to prob', () => {
    expect(americanToProb(-110)).toBeCloseTo(0.5238, 3);
    expect(americanToProb(120)).toBeCloseTo(0.4545, 3);
  });
  it('parlay calc', () => {
    const dec = parlayDecimalPayout([1.9, 2.0, 1.8]);
    expect(dec).toBeCloseTo(6.84, 2);
    const ev = parlayEV(100, [0.52,0.5,0.55], dec);
    expect(typeof ev).toBe('number');
  });
});
