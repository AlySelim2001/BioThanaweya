import { describe, it, expect } from 'vitest';
import {
  buildRevisionPath,
  buildRevisionSteps,
  createProgress,
  clampIndex,
  nextIndex,
  prevIndex,
  markCompleted,
  isLastStep,
  getStep,
} from './index';

describe('revision path feature', () => {
  it('builds a non-empty scaffolded path for a topic', () => {
    const path = buildRevisionPath('sarcomere_contraction');
    expect(path.topicId).toBe('sarcomere_contraction');
    expect(path.steps.length).toBeGreaterThan(0);
    expect(path.steps[0].kind).toBe('summary');
  });

  it('includes a trap step when traps exist', () => {
    const steps = buildRevisionSteps('sarcomere_contraction');
    const kinds = steps.map((s) => s.kind);
    expect(kinds).toContain('trap');
  });

  it('includes recall and practice steps', () => {
    const steps = buildRevisionSteps('sarcomere_contraction');
    const kinds = steps.map((s) => s.kind);
    expect(kinds).toContain('recall');
    expect(kinds).toContain('practice');
  });

  it('clamps index within bounds', () => {
    expect(clampIndex(-5, 4)).toBe(0);
    expect(clampIndex(10, 4)).toBe(3);
    expect(clampIndex(2, 4)).toBe(2);
    expect(clampIndex(0, 0)).toBe(0);
  });

  it('next/prev navigation works', () => {
    expect(nextIndex(0, 4)).toBe(1);
    expect(nextIndex(3, 4)).toBe(3);
    expect(prevIndex(2)).toBe(1);
    expect(prevIndex(0)).toBe(0);
  });

  it('marks steps completed without mutating', () => {
    const p = createProgress(4);
    const p2 = markCompleted(p, 1);
    expect(p.completed.size).toBe(0);
    expect(p2.completed.has(1)).toBe(true);
    expect(p2.currentIndex).toBe(0);
  });

  it('detects last step', () => {
    expect(isLastStep(3, 4)).toBe(true);
    expect(isLastStep(2, 4)).toBe(false);
    expect(isLastStep(0, 0)).toBe(false);
  });

  it('getStep returns correct step', () => {
    const path = buildRevisionPath('sarcomere_contraction');
    const step = getStep(path, 0);
    expect(step).toBeDefined();
    expect(step?.id).toBe(path.steps[0].id);
  });
});
