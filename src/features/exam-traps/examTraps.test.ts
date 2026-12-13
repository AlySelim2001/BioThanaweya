import { describe, it, expect } from 'vitest';
import {
  getAllExamTraps,
  filterExamTraps,
  getExamTrapsByTopic,
  getExamTrapsByUnit,
  getExamTrapTopics,
  getExamTrapCount,
} from './index';

describe('exam traps feature', () => {
  it('returns a non-empty list of traps', () => {
    const traps = getAllExamTraps();
    expect(traps.length).toBeGreaterThan(0);
    expect(getExamTrapCount()).toBe(traps.length);
  });

  it('each trap has required fields', () => {
    for (const trap of getAllExamTraps()) {
      expect(trap.id).toBeTruthy();
      expect(trap.topicId).toBeTruthy();
      expect(trap.misconception).toBeTruthy();
      expect(trap.scientificTruth).toBeTruthy();
      expect(trap.examTrapWarning).toBeTruthy();
      expect(trap.goldenRule).toBeTruthy();
    }
  });

  it('filters by topic', () => {
    const topics = getExamTrapTopics();
    expect(topics.length).toBeGreaterThan(0);
    const first = topics[0];
    const byTopic = getExamTrapsByTopic(first.id);
    expect(byTopic.length).toBeGreaterThan(0);
    for (const t of byTopic) expect(t.topicId).toBe(first.id);
  });

  it('filters by unit', () => {
    const unit1 = getExamTrapsByUnit('UNIT_1');
    const unit2 = getExamTrapsByUnit('UNIT_2');
    expect(unit1.length + unit2.length).toBe(getAllExamTraps().length);
  });

  it('filters by query text', () => {
    const all = getAllExamTraps();
    const q = all[0].goldenRule.split(' ')[0];
    const res = filterExamTraps({ query: q });
    expect(res.length).toBeGreaterThan(0);
  });

  it('combined filter narrows results', () => {
    const topics = getExamTrapTopics();
    const first = topics[0];
    const res = filterExamTraps({ topicId: first.id, unit: first.unit });
    expect(res.length).toBe(getExamTrapsByTopic(first.id).length);
  });
});
