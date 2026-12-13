/**
 * Pure DNA sequence helpers for BioThanaweya.
 *
 * All functions are side-effect free. They validate their input and throw a
 * descriptive Error when the input is not a valid DNA sequence (A, T, C, G).
 */

export type DnaBase = 'A' | 'T' | 'C' | 'G';

export interface DnaValidationResult {
  valid: boolean;
  normalized: string;
  invalidCharacters: string[];
  errors: string[];
}

export interface DnaSequenceResult {
  sequence: string;
  complement: string;
  reverseComplement: string;
  rna: string;
}

const DNA_COMPLEMENT: Record<string, string> = {
  A: 'T',
  T: 'A',
  C: 'G',
  G: 'C',
};

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value);
}

export function normalizeDnaSequence(value: unknown): string {
  return toText(value).toUpperCase().replace(/\s+/g, '');
}

export function sanitizeDnaSequence(value: unknown): string {
  return normalizeDnaSequence(value).replace(/[^ATCG]/g, '');
}

export function getInvalidDnaCharacters(value: unknown): string[] {
  const normalized = normalizeDnaSequence(value);
  const invalid = new Set<string>();
  for (const char of normalized) {
    if (char !== 'A' && char !== 'T' && char !== 'C' && char !== 'G') {
      invalid.add(char);
    }
  }
  return Array.from(invalid);
}

export function isValidDnaSequence(value: unknown): boolean {
  const normalized = normalizeDnaSequence(value);
  return normalized.length > 0 && getInvalidDnaCharacters(normalized).length === 0;
}

export function validateDnaSequence(value: unknown): DnaValidationResult {
  const normalized = normalizeDnaSequence(value);
  const invalidCharacters = getInvalidDnaCharacters(normalized);
  const errors: string[] = [];

  if (normalized.length === 0) {
    errors.push('DNA sequence must not be empty.');
  }
  if (invalidCharacters.length > 0) {
    errors.push(`Invalid DNA nucleotides: ${invalidCharacters.join(', ')}.`);
  }

  return {
    valid: errors.length === 0,
    normalized,
    invalidCharacters,
    errors,
  };
}

export function assertValidDnaSequence(value: unknown): string {
  const result = validateDnaSequence(value);
  if (!result.valid) {
    throw new Error(result.errors.join(' '));
  }
  return result.normalized;
}

export function complementBase(base: unknown): string {
  const char = toText(base).toUpperCase().trim();
  if (char in DNA_COMPLEMENT) {
    return DNA_COMPLEMENT[char];
  }
  throw new Error(`Invalid DNA base: ${char || '(empty)'}.`);
}

export function calculateComplement(value: unknown, options?: { reverse?: boolean }): string {
  const sequence = assertValidDnaSequence(value);
  const complement = sequence
    .split('')
    .map((base) => DNA_COMPLEMENT[base])
    .join('');

  if (options?.reverse) {
    return complement.split('').reverse().join('');
  }
  return complement;
}

export function getComplement(value: unknown): string {
  return calculateComplement(value);
}

export function complement(value: unknown): string {
  return calculateComplement(value);
}

export function complementSequence(value: unknown): string {
  return calculateComplement(value);
}

export function reverseComplement(value: unknown): string {
  return calculateComplement(value, { reverse: true });
}

export function getReverseComplement(value: unknown): string {
  return reverseComplement(value);
}

export function calculateReverseComplement(value: unknown): string {
  return reverseComplement(value);
}

const RNA_COMPLEMENT: Record<string, string> = {
  A: 'U',
  T: 'A',
  C: 'G',
  G: 'C',
};

export function transcribeDnaToRna(
  value: unknown,
  options?: { reverse?: boolean; template?: boolean }
): string {
  const sequence = assertValidDnaSequence(value);

  if (options?.template || options?.reverse) {
    // Treat the input as the coding strand only when explicitly requested;
    // by default transcription is a direct base replacement.
    const complement = sequence
      .split('')
      .map((base) => DNA_COMPLEMENT[base])
      .reverse()
      .join('');
    return complement
      .split('')
      .map((base) => (base === 'T' ? 'U' : base))
      .join('');
  }

  return sequence
    .split('')
    .map((base) => RNA_COMPLEMENT[base])
    .join('');
}

export function transcribe(value: unknown): string {
  return transcribeDnaToRna(value);
}

export function transcribeDna(value: unknown): string {
  return transcribeDnaToRna(value);
}

export function transcribeDnaSequence(value: unknown): string {
  return transcribeDnaToRna(value);
}

export function calculateTranscription(value: unknown): string {
  return transcribeDnaToRna(value);
}

export function dnaTranscribe(value: unknown): string {
  return transcribeDnaToRna(value);
}

export function analyzeDnaSequence(value: unknown): DnaSequenceResult {
  const sequence = assertValidDnaSequence(value);
  return {
    sequence,
    complement: calculateComplement(sequence),
    reverseComplement: reverseComplement(sequence),
    rna: transcribeDnaToRna(sequence),
  };
}

// Backwards/alias friendly namespace object.
export const dna = Object.assign(complement, {
  normalize: normalizeDnaSequence,
  sanitize: sanitizeDnaSequence,
  validate: validateDnaSequence,
  isValid: isValidDnaSequence,
  assertValid: assertValidDnaSequence,
  complementBase,
  complement: calculateComplement,
  getComplement,
  complementSequence: calculateComplement,
  reverseComplement,
  getReverseComplement,
  calculateReverseComplement,
  transcribe: transcribeDnaToRna,
  transcribeDna: transcribeDnaToRna,
  transcribeDnaSequence: transcribeDnaToRna,
  calculateTranscription: transcribeDnaToRna,
  dnaTranscribe: transcribeDnaToRna,
  analyze: analyzeDnaSequence,
  analyzeDnaSequence,
});

export const DnaCalculator = {
  normalizeSequence: normalizeDnaSequence,
  sanitizeSequence: sanitizeDnaSequence,
  validateSequence: validateDnaSequence,
  isValidSequence: isValidDnaSequence,
  assertValidSequence: assertValidDnaSequence,
  complementBase,
  calculateComplement,
  getComplement: calculateComplement,
  complement: calculateComplement,
  complementSequence: calculateComplement,
  reverseComplement,
  getReverseComplement: reverseComplement,
  calculateReverseComplement: reverseComplement,
  transcribe: transcribeDnaToRna,
  transcribeDna: transcribeDnaToRna,
  transcribeDnaToRna,
  transcribeDnaSequence: transcribeDnaToRna,
  calculateTranscription: transcribeDnaToRna,
  analyzeSequence: analyzeDnaSequence,
  analyzeDnaSequence,
};

export default dna;
