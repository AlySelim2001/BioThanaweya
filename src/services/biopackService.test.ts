import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { biopackService } from './biopackService';
import { dbEngine } from './db/indexedDbEngine';
import type { FSRSCard } from '../types';

describe('biopackService', () => {
  beforeEach(async () => {
    await dbEngine.clear('cards');
    await dbEngine.clear('masteries');
  });

  it('exports a valid .biopack with checksum', async () => {
    const sampleCard: FSRSCard = {
      cardId: 'bio_sarcomere_1',
      due: Date.now(),
      stability: 2.5,
      difficulty: 5,
      elapsedDays: 1,
      scheduledDays: 3,
      reps: 1,
      lapses: 0,
      state: 2,
    };
    await dbEngine.put('cards', sampleCard);

    const pack = await biopackService.exportPack('Unit 1 Pack');
    expect(pack.format).toBe('biothanaweya-pack-v1');
    expect(pack.cards).toHaveLength(1);
    expect(pack.checksum).toHaveLength(8);
  });

  it('rejects a tampered .biopack payload', async () => {
    const pack = await biopackService.exportPack('Test Pack');
    const tampered = { ...pack, title: 'Tampered Title' };

    await expect(biopackService.importPack(JSON.stringify(tampered))).rejects.toThrow();
  });

  it('imports a valid .biopack into IndexedDB', async () => {
    const sampleCard: FSRSCard = {
      cardId: 'bio_dna_1',
      due: Date.now(),
      stability: 4,
      difficulty: 4,
      elapsedDays: 2,
      scheduledDays: 6,
      reps: 2,
      lapses: 0,
      state: 2,
    };
    await dbEngine.put('cards', sampleCard);
    const pack = await biopackService.exportPack('DNA Pack');
    await dbEngine.clear('cards');

    const result = await biopackService.importPack(JSON.stringify(pack));
    expect(result.importedCards).toBe(1);

    const stored = await dbEngine.getAll<FSRSCard>('cards');
    expect(stored).toHaveLength(1);
    expect(stored[0].cardId).toBe('bio_dna_1');
  });
});
