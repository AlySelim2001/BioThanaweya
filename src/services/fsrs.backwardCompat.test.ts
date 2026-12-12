/**
 * @module src/services/fsrs.backwardCompat.test.ts
 * @description Backward-compat checks for FSRS card records (ts-fsrs schema).
 */
import { describe, it, expect } from 'vitest';
import { FSRS, type FSRSCard } from './fsrs';

describe('FSRS backward compatibility', () => {
  const fsrs = new FSRS();

  it('schedules a legacy card missing lastReview without throwing', () => {
    const legacyCard: FSRSCard = {
      cardId: 'legacy_card',
      due: Date.now(),
      stability: 2.5,
      difficulty: 5.0,
      elapsedDays: 0,
      scheduledDays: 1,
      reps: 3,
      lapses: 0,
      state: 2,
      // lastReview intentionally omitted (legacy record)
    };

    const result = fsrs.schedule(legacyCard, 3);
    expect(result.card).toBeDefined();
    expect(result.card.state).toBe(2);
    expect(result.reviewLog).toBeDefined();
  });

  it('preserves cardId and increments reps on rating', () => {
    const card: FSRSCard = {
      cardId: 'c1',
      due: Date.now(),
      stability: 1.0,
      difficulty: 4.0,
      elapsedDays: 0,
      scheduledDays: 1,
      reps: 0,
      lapses: 0,
      state: 0,
    };
    const result = fsrs.schedule(card, 4);
    expect(result.card.cardId).toBe('c1');
    expect(result.card.reps).toBe(1);
  });
});
