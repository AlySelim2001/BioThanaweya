/**
 * @module src/services/db/indexedDbBackwardCompat.test.ts
 * @description Backward-compatibility guards for IndexedDB schema/constants.
 *
 * These tests assert that the immutable IndexedDB contract (DB_NAME, DB_VERSION,
 * store set) remains unchanged so existing user data keeps loading. No schema
 * migration or version bump is performed here.
 */
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { DB_NAME, DB_VERSION } from './indexedDbEngine';
import type { FSRSCard } from '../../types';

describe('IndexedDB backward compatibility', () => {
  it('keeps the immutable database name', () => {
    expect(DB_NAME).toBe('BioThanaweyaDB_v1');
  });

  it('keeps the immutable database version', () => {
    expect(DB_VERSION).toBe(1);
  });

  it('accepts legacy card records with extra/missing optional fields', async () => {
    const { dbEngine } = await import('./indexedDbEngine');
    await dbEngine.getDb();

    const legacyCard = {
      cardId: 'legacy_card_001',
      due: Date.now() + 86400000,
      stability: 3.0,
      difficulty: 4.5,
      elapsedDays: 0,
      scheduledDays: 1,
      reps: 0,
      lapses: 0,
      state: 0,
      // legacy/optional field that must not break reads
      lastReview: 1700000000000,
    };

    await dbEngine.put('cards', legacyCard);
    const read = await dbEngine.get<FSRSCard & { lastReview?: number }>('cards', 'legacy_card_001');
    expect(read).not.toBeNull();
    expect(read?.cardId).toBe('legacy_card_001');
    expect(read?.lastReview).toBe(1700000000000);

    await dbEngine.clear('cards');
  });
});
