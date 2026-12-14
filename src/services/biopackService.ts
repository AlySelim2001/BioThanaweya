import { z } from 'zod';
import { dbEngine } from './db/indexedDbEngine';
import { nativeBridge } from './nativeBridge';
import type { FSRSCard, TopicMastery } from '../types';

const BiopackCardSchema = z
  .object({
    cardId: z.string().min(1),
    due: z.number(),
    stability: z.number(),
    difficulty: z.number(),
    elapsedDays: z.number(),
    scheduledDays: z.number(),
    reps: z.number(),
    lapses: z.number(),
    state: z.number(),
  })
  .passthrough();

const BiopackMasterySchema = z
  .object({
    topicId: z.string().min(1),
    stability: z.number(),
  })
  .passthrough();

const BiopackPayloadSchema = z.object({
  format: z.literal('biothanaweya-pack-v1'),
  title: z.string().min(1).max(120),
  createdAt: z.string().min(1),
  cards: z.array(BiopackCardSchema),
  masteries: z.array(BiopackMasterySchema),
});

const BiopackFileSchema = BiopackPayloadSchema.extend({
  checksum: z.string().min(4),
});

export interface BiopackFile {
  format: 'biothanaweya-pack-v1';
  title: string;
  createdAt: string;
  cards: FSRSCard[];
  masteries: TopicMastery[];
  checksum: string;
}

function computeChecksum(payload: unknown): string {
  const raw = JSON.stringify(payload);
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export const biopackService = {
  async exportPack(title = '???????? ???????????? ?????????????? - BioThanaweya'): Promise<BiopackFile> {
    const [cards, masteries] = await Promise.all([
      dbEngine.getAll<FSRSCard>('cards'),
      dbEngine.getAll<TopicMastery>('masteries'),
    ]);

    const payload = {
      format: 'biothanaweya-pack-v1' as const,
      title,
      createdAt: new Date().toISOString(),
      cards,
      masteries,
    };

    return {
      ...payload,
      checksum: computeChecksum(payload),
    };
  },

  async sharePack(title = '???????? ???????????? ?????????????? - BioThanaweya'): Promise<string> {
    const pack = await this.exportPack(title);
    const json = JSON.stringify(pack, null, 2);

    try {
      await nativeBridge.shareText(
        pack.title,
        `???????? ???????????? ?????????????? (${pack.cards.length} ???????????? ${pack.masteries.length} ??????) ??? ???????????? ???? ?????????????????? ???????? BioThanaweya:\n\n${json}`
      );
      await nativeBridge.hapticResult(true);
    } catch {
      // ???? ?????? ?????????? ???????????????? ???? ???????????????? ???????? ???????? ?????????????? ???????????? ????????
    }

    return json;
  },

  async importPack(rawJson: string): Promise<{ importedCards: number; importedMasteries: number }> {
    const parsedJson: unknown = JSON.parse(rawJson);
    const parsed = BiopackFileSchema.parse(parsedJson);

    const payload: z.infer<typeof BiopackPayloadSchema> = {
      format: parsed.format,
      title: parsed.title,
      createdAt: parsed.createdAt,
      cards: parsed.cards,
      masteries: parsed.masteries,
    };

    const expected = computeChecksum(payload);
    if (parsed.checksum !== expected) {
      throw new Error('?????? .biopack ???????? ???? ???? ???????????? (?????? ???????????? ???? ????????????).');
    }

    for (const card of parsed.cards) {
      await dbEngine.put('cards', card as unknown as FSRSCard);
    }
    for (const mastery of parsed.masteries) {
      await dbEngine.put('masteries', mastery as unknown as TopicMastery);
    }

    await nativeBridge.hapticResult(true);
    return {
      importedCards: parsed.cards.length,
      importedMasteries: parsed.masteries.length,
    };
  },
};
