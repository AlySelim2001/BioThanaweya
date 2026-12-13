import { describe, it, expect } from 'vitest';
import {
  complement,
  reverseComplement,
  transcribeDnaToRna,
  validateDnaSequence,
  calculateGcContent,
  gcContent,
  calculatePunnettSquare,
} from './index';

describe('biology calculators - DNA', () => {
  it('calculates a direct complement', () => {
    expect(complement('ATGC')).toBe('TACG');
  });

  it('calculates a reverse complement', () => {
    expect(reverseComplement('ATGC')).toBe('GCAT');
  });

  it('transcribes DNA to RNA', () => {
    expect(transcribeDnaToRna('ATGC')).toBe('UACG');
  });

  it('rejects invalid DNA sequences', () => {
    expect(() => complement('ATX')).toThrow();
    expect(validateDnaSequence('ATX').valid).toBe(false);
  });

  it('rejects empty DNA sequences', () => {
    expect(() => complement('')).toThrow();
  });
});

describe('biology calculators - GC content', () => {
  it('calculates GC percentage', () => {
    expect(gcContent('GCGC')).toBe(100);
    expect(gcContent('ATAT')).toBe(0);
    expect(calculateGcContent('ATGC').gcPercent).toBe(50);
  });

  it('is safe for empty input', () => {
    expect(gcContent('')).toBe(0);
    expect(calculateGcContent('').length).toBe(0);
  });

  it('provides window breakdown when requested', () => {
    const result = calculateGcContent('ATGCGC', { windowSize: 3 });
    expect(result.windows).toHaveLength(2);
  });
});

describe('biology calculators - Punnett square', () => {
  it('builds a monohybrid square with Mendelian ratios', () => {
    const result = calculatePunnettSquare('Aa', 'Aa');
    expect(result.length).toBe(2);
    expect(result[0]).toHaveLength(2);
    expect(result.genotypeFrequencies.AA).toBe(1);
    expect(result.genotypeFrequencies.Aa).toBe(2);
    expect(result.genotypeFrequencies.aa).toBe(1);
    expect(result.phenotypeFrequencies['صفة سائدة']).toBe(3);
    expect(result.phenotypeFrequencies['صفة متنحية']).toBe(1);
  });

  it('builds a dihybrid square with 16 cells', () => {
    const result = calculatePunnettSquare('AaBb', 'AaBb');
    expect(result.length).toBe(4);
    let total = 0;
    for (const row of result) total += row.length;
    expect(total).toBe(16);
    expect(result.phenotypeFrequencies['سائد للصفتين معا (A_B_)']).toBe(9);
  });

  it('rejects invalid genotypes', () => {
    expect(() => calculatePunnettSquare('A', 'Aa')).toThrow();
  });
});
