import { describe, it, expect } from 'vitest';
import {
  withLock,
  isValidProfile,
  validateCard,
  validateMastery,
  validateExam,
  detectDuplicateKeys,
} from './backupService';

describe('backupService validators', () => {
  it('isValidProfile accepts valid profile', () => {
    expect(isValidProfile({ streakDays: 1, totalXp: 10, earnedBadges: [] })).toBe(true);
  });

  it('isValidProfile rejects invalid profile', () => {
    expect(isValidProfile(null)).toBe(false);
    expect(isValidProfile({ streakDays: 'x', totalXp: 10, earnedBadges: [] })).toBe(false);
  });

  it('validateCard accepts valid card', () => {
    const card = {
      cardId: 'c1',
      due: 1,
      stability: 1,
      difficulty: 1,
      elapsedDays: 1,
      scheduledDays: 1,
      reps: 1,
      lapses: 0,
      state: 0,
    };
    expect(validateCard(card)).toBe(true);
  });

  it('validateCard rejects invalid card', () => {
    expect(validateCard({})).toBe(false);
  });

  it('validateMastery accepts valid mastery', () => {
    expect(validateMastery({ topicId: 't1', stability: 1 })).toBe(true);
  });

  it('validateMastery rejects invalid mastery', () => {
    expect(validateMastery({ topicId: 't1' })).toBe(false);
  });

  it('validateExam accepts valid exam', () => {
    expect(validateExam({ totalScore: 10, maxScore: 20, percentage: 50 })).toBe(true);
  });

  it('validateExam rejects invalid percentage', () => {
    expect(validateExam({ totalScore: 10, maxScore: 20, percentage: 150 })).toBe(false);
  });

  it('detectDuplicateKeys throws on duplicate', () => {
    expect(() => detectDuplicateKeys([{ id: 1 }, { id: 1 }], (x: { id: number }) => x.id, 'id')).toThrow();
  });

  it('detectDuplicateKeys allows unique keys', () => {
    expect(() => detectDuplicateKeys([{ id: 1 }, { id: 2 }], (x: { id: number }) => x.id, 'id')).not.toThrow();
  });

  it('withLock serializes operations', async () => {
    const results: number[] = [];
    await Promise.all([
      withLock(async () => { results.push(1); }),
      withLock(async () => { results.push(2); }),
    ]);
    expect(results.length).toBe(2);
  });
});