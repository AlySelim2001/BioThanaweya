export interface GcContentCounts {
  A: number;
  T: number;
  C: number;
  G: number;
  U: number;
  other: number;
}

export interface GcContentWindow {
  start: number;
  end: number;
  sequence: string;
  length: number;
  gcCount: number;
  gcPercent: number;
}

export interface GcContentResult {
  sequence: string;
  length: number;
  gcCount: number;
  atCount: number;
  gcPercent: number;
  atPercent: number;
  counts: GcContentCounts;
  windows?: GcContentWindow[];
}

const VALID_GC_CHARS = new Set(['A', 'T', 'C', 'G', 'U']);

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value);
}

export function normalizeGcSequence(value: unknown): string {
  return toText(value).toUpperCase().replace(/\s+/g, '');
}

export function getInvalidGcCharacters(value: unknown): string[] {
  const normalized = normalizeGcSequence(value);
  const invalid = new Set<string>();
  for (const char of normalized) {
    if (!VALID_GC_CHARS.has(char)) invalid.add(char);
  }
  return Array.from(invalid);
}

export function isValidGcSequence(value: unknown): boolean {
  const normalized = normalizeGcSequence(value);
  return getInvalidGcCharacters(normalized).length === 0;
}

export function assertValidGcSequence(value: unknown): string {
  const normalized = normalizeGcSequence(value);
  const invalid = getInvalidGcCharacters(normalized);
  if (invalid.length > 0) {
    throw new Error(`Invalid nucleotides for GC content: ${invalid.join(', ')}.`);
  }
  return normalized;
}

export function countGcBases(sequence: unknown): GcContentCounts {
  const normalized = normalizeGcSequence(sequence);
  const counts: GcContentCounts = { A: 0, T: 0, C: 0, G: 0, U: 0, other: 0 };
  for (const char of normalized) {
    if (char === 'A') counts.A += 1;
    else if (char === 'T') counts.T += 1;
    else if (char === 'C') counts.C += 1;
    else if (char === 'G') counts.G += 1;
    else if (char === 'U') counts.U += 1;
    else counts.other += 1;
  }
  return counts;
}

export function calculateGcContentWindows(
  value: unknown,
  windowSize = 10,
  step = windowSize
): GcContentWindow[] {
  const sequence = assertValidGcSequence(value);
  const size = Math.max(1, Math.floor(windowSize));
  const stride = Math.max(1, Math.floor(step));
  const windows: GcContentWindow[] = [];

  if (sequence.length === 0) return windows;

  for (let start = 0; start < sequence.length; start += stride) {
    const end = Math.min(start + size, sequence.length);
    const chunk = sequence.slice(start, end);
    const counts = countGcBases(chunk);
    const gcCount = counts.G + counts.C;
    windows.push({
      start,
      end,
      sequence: chunk,
      length: chunk.length,
      gcCount,
      gcPercent: chunk.length === 0 ? 0 : (gcCount / chunk.length) * 100,
    });
    if (end >= sequence.length) break;
  }

  return windows;
}

export function calculateGcContent(
  value: unknown,
  options?: { windowSize?: number; step?: number }
): GcContentResult {
  const sequence = normalizeGcSequence(value);
  if (sequence.length > 0) {
    assertValidGcSequence(sequence);
  }

  const counts = countGcBases(sequence);
  const gcCount = counts.G + counts.C;
  const atCount = counts.A + counts.T + counts.U;
  const length = sequence.length;

  const result: GcContentResult = {
    sequence,
    length,
    gcCount,
    atCount,
    gcPercent: length === 0 ? 0 : (gcCount / length) * 100,
    atPercent: length === 0 ? 0 : (atCount / length) * 100,
    counts,
  };

  if (options?.windowSize !== undefined) {
    result.windows = calculateGcContentWindows(
      sequence,
      options.windowSize,
      options.step ?? options.windowSize
    );
  }

  return result;
}

export function gcContentPercent(value: unknown): number {
  return calculateGcContent(value).gcPercent;
}

export function getGcContent(value: unknown): number {
  return gcContentPercent(value);
}

export function calculateGc(value: unknown): number {
  return gcContentPercent(value);
}

export function gcPercent(value: unknown): number {
  return gcContentPercent(value);
}

export const gcContent = Object.assign(gcContentPercent, {
  normalize: normalizeGcSequence,
  validate: assertValidGcSequence,
  isValid: isValidGcSequence,
  countBases: countGcBases,
  countGcBases,
  calculate: calculateGcContent,
  calculateGcContent,
  windows: calculateGcContentWindows,
  calculateWindows: calculateGcContentWindows,
  calculateGcContentWindows,
  percent: gcContentPercent,
  gcPercent,
  getGcContent,
  calculateGc,
});

export const GcContentCalculator = {
  normalizeSequence: normalizeGcSequence,
  assertValidSequence: assertValidGcSequence,
  isValidSequence: isValidGcSequence,
  countBases: countGcBases,
  countGcBases,
  calculate: calculateGcContent,
  calculateGcContent,
  calculateWindows: calculateGcContentWindows,
  calculateGcContentWindows,
  percent: gcContentPercent,
  gcPercent,
  gcContentPercent,
  getGcContent,
  calculateGc,
};

export default gcContent;
