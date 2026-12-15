import { describe, expect, it } from 'vitest';
import { BIOLOGY_TERMS, CROSS_CHAPTER_LINKS, searchBiologyTerms } from './pedagogicalAgents';

describe('pedagogicalAgents (Agents 8 & 9)', () => {
  it('returns all bilingual biology terms when query is empty', () => {
    expect(searchBiologyTerms('')).toHaveLength(BIOLOGY_TERMS.length);
  });

  it('matches both English and Arabic queries', () => {
    expect(searchBiologyTerms('sarcomere').length).toBeGreaterThanOrEqual(1);
    expect(searchBiologyTerms('الجسم الأصفر').length).toBeGreaterThanOrEqual(1);
  });

  it('provides cross-chapter synthesis links', () => {
    expect(CROSS_CHAPTER_LINKS.length).toBeGreaterThanOrEqual(3);
  });
});
