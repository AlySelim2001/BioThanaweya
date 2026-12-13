/**
 * Common Misconceptions & Exam Traps feature module.
 *
 * Self-contained typed helpers and data access for biology exam traps.
 * Storage schemas (IndexedDB / ts-fsrs) are NOT touched; all state is ephemeral.
 */

import { SUB_TOPICS, CHAPTERS, getMasterStudyPack } from '../../services/curriculumRepository';
import type { UnitCategory, ExamTrap } from '../../types';

export interface ExamTrapItem {
  id: string;
  topicId: string;
  topicTitle: string;
  unit: UnitCategory;
  chapterTitle: string;
  misconception: string;
  scientificTruth: string;
  examTrapWarning: string;
  goldenRule: string;
}

export interface ExamTrapFilter {
  topicId?: string;
  unit?: UnitCategory | 'ALL';
  query?: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAllExamTraps(): ExamTrapItem[] {
  const items: ExamTrapItem[] = [];
  for (const topic of SUB_TOPICS) {
    const chapter = CHAPTERS.find((c) => c.id === topic.chapterId);
    const pack = getMasterStudyPack(topic.id);
    const traps: ExamTrap[] = pack.examTraps || [];
    traps.forEach((trap, index) => {
      items.push({
        id: `${topic.id}-trap-${index + 1}`,
        topicId: topic.id,
        topicTitle: topic.title,
        unit: topic.unit,
        chapterTitle: chapter ? chapter.title : '',
        misconception: trap.misconception,
        scientificTruth: trap.scientificTruth,
        examTrapWarning: trap.examTrapWarning,
        goldenRule: trap.goldenRule,
      });
    });
  }
  return items;
}

export function getExamTrapsByTopic(topicId: string): ExamTrapItem[] {
  return getAllExamTraps().filter((item) => item.topicId === topicId);
}

export function getExamTrapsByUnit(unit: UnitCategory | 'ALL'): ExamTrapItem[] {
  if (unit === 'ALL') return getAllExamTraps();
  return getAllExamTraps().filter((item) => item.unit === unit);
}

export function filterExamTraps(filter: ExamTrapFilter = {}): ExamTrapItem[] {
  let result = getAllExamTraps();
  if (filter.topicId) {
    result = result.filter((item) => item.topicId === filter.topicId);
  }
  if (filter.unit && filter.unit !== 'ALL') {
    result = result.filter((item) => item.unit === filter.unit);
  }
  if (filter.query && filter.query.trim()) {
    const q = filter.query.trim().toLowerCase();
    result = result.filter((item) =>
      [item.misconception, item.scientificTruth, item.examTrapWarning, item.goldenRule, item.topicTitle]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  return result;
}

export function getExamTrapTopics(): { id: string; title: string; unit: UnitCategory }[] {
  const seen = new Set<string>();
  const out: { id: string; title: string; unit: UnitCategory }[] = [];
  for (const topic of SUB_TOPICS) {
    if (seen.has(topic.id)) continue;
    const traps = getExamTrapsByTopic(topic.id);
    if (traps.length === 0) continue;
    seen.add(topic.id);
    out.push({ id: topic.id, title: topic.title, unit: topic.unit });
  }
  return out;
}

export function getExamTrapCount(): number {
  return getAllExamTraps().length;
}

export { slugify };

export const examTraps = {
  getAll: getAllExamTraps,
  byTopic: getExamTrapsByTopic,
  byUnit: getExamTrapsByUnit,
  filter: filterExamTraps,
  topics: getExamTrapTopics,
  count: getExamTrapCount,
};

export default examTraps;
