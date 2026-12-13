/**
 * Graduated Revision Path feature module.
 *
 * Builds a scaffolded study flow:
 *   1. Concept Summary
 *   2. Key Exam Trap / Check
 *   3. Active Recall / Practice
 *
 * No storage schema changes; progress is ephemeral UI state.
 */

import { getMasterStudyPack } from '../../services/curriculumRepository';
import { getAllExamTraps } from '../exam-traps';
import type { MasterStudyPack, PracticeQuestion } from '../../types';

export type RevisionStepKind = 'summary' | 'trap' | 'recall' | 'practice';

export interface RevisionStep {
  id: string;
  kind: RevisionStepKind;
  title: string;
  body: string;
  hint?: string;
}

export interface RevisionPath {
  topicId: string;
  topicTitle: string;
  steps: RevisionStep[];
}

export interface RevisionProgress {
  currentIndex: number;
  completed: Set<number>;
}

export function buildRevisionSteps(topicId: string): RevisionStep[] {
  const pack: MasterStudyPack = getMasterStudyPack(topicId);
  const steps: RevisionStep[] = [];

  // Step 1: Concept summary
  steps.push({
    id: `${topicId}-summary`,
    kind: 'summary',
    title: 'Concept Summary',
    body: pack.deepTechnicalBreakdown || pack.eli5Analogy || '',
    hint: pack.arabicEli5 || undefined,
  });

  // Step 2: Key exam traps
  const traps = (pack.examTraps || []).slice(0, 3);
  if (traps.length > 0) {
    steps.push({
      id: `${topicId}-trap`,
      kind: 'trap',
      title: 'Key Exam Trap / Check',
      body: traps
        .map((t) => `Misconception: ${t.misconception}\nTruth: ${t.scientificTruth}\nWarning: ${t.examTrapWarning}\nGolden rule: ${t.goldenRule}`)
        .join('\n\n'),
      hint: traps[0]?.goldenRule,
    });
  } else {
    // Fall back to collected traps for the topic
    const collected = getAllExamTraps().filter((t) => t.topicId === topicId).slice(0, 3);
    if (collected.length > 0) {
      steps.push({
        id: `${topicId}-trap`,
        kind: 'trap',
        title: 'Key Exam Trap / Check',
        body: collected
          .map((t) => `Misconception: ${t.misconception}\nTruth: ${t.scientificTruth}\nWarning: ${t.examTrapWarning}\nGolden rule: ${t.goldenRule}`)
          .join('\n\n'),
        hint: collected[0]?.goldenRule,
      });
    }
  }

  // Step 3: Active recall / practice
  const questions: PracticeQuestion[] = pack.questions || [];
  if (questions.length > 0) {
    const q = questions[0];
    steps.push({
      id: `${topicId}-recall`,
      kind: 'recall',
      title: 'Active Recall / Practice',
      body: q.question,
      hint: q.officialAnswer,
    });
  }

  // Step 4: Practice prompt
  steps.push({
    id: `${topicId}-practice`,
    kind: 'practice',
    title: 'Practice Step',
    body: 'Attempt the next ministry-style question and compare with the model answer.',
    hint: questions.length > 1 ? questions[1].question : undefined,
  });

  return steps;
}

export function buildRevisionPath(topicId: string): RevisionPath {
  const pack = getMasterStudyPack(topicId);
  return {
    topicId,
    topicTitle: pack.topicTitle,
    steps: buildRevisionSteps(topicId),
  };
}

export function createProgress(_stepCount: number): RevisionProgress {
  return { currentIndex: 0, completed: new Set<number>() };
}

export function clampIndex(index: number, stepCount: number): number {
  if (stepCount <= 0) return 0;
  if (index < 0) return 0;
  if (index >= stepCount) return stepCount - 1;
  return index;
}

export function nextIndex(current: number, stepCount: number): number {
  return clampIndex(current + 1, stepCount);
}

export function prevIndex(current: number): number {
  return current > 0 ? current - 1 : 0;
}

export function markCompleted(progress: RevisionProgress, index: number): RevisionProgress {
  const next = new Set(progress.completed);
  next.add(index);
  return { currentIndex: progress.currentIndex, completed: next };
}

export function isLastStep(index: number, stepCount: number): boolean {
  return stepCount > 0 && index === stepCount - 1;
}

export function getStep(path: RevisionPath, index: number): RevisionStep | undefined {
  return path.steps[clampIndex(index, path.steps.length)];
}

export const revisionPath = {
  build: buildRevisionPath,
  buildSteps: buildRevisionSteps,
  createProgress,
  clampIndex,
  nextIndex,
  prevIndex,
  markCompleted,
  isLastStep,
  getStep,
};

export default revisionPath;
