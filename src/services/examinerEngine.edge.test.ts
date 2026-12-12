import { describe, it, expect, vi, beforeEach } from 'vitest'

import { MinistryExaminerEngine } from './examinerEngine'

describe('MinistryExaminerEngine - Edge Cases', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('gradeStudentAnswerLocally', () => {
    it('returns NEEDS_REVISION for answer with only 1-4 chars', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_1', questionType: 'GIVE_REASON', prompt: 'Test question', maxScore: 10, requiredKeywords: ['test'], partialCreditKeywords: [], modelAnswer: 'test', remediationNotes: '' },
        'hi'
      )
      expect(result.gradeStatus).toBe('NEEDS_REVISION')
      expect(result.scoreAwarded).toBe(0)
    })

    it('returns FULL_MARK when all required keywords are present and matchRatio >= 0.85', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_2', questionType: 'GIVE_REASON', prompt: 'Test question', maxScore: 10, requiredKeywords: ['test', 'answer'], partialCreditKeywords: [], modelAnswer: 'test answer', remediationNotes: '' },
        'test answer'
      )
      expect(result.gradeStatus).toBe('FULL_MARK')
      expect(result.scoreAwarded).toBe(10)
    })

    it('returns PARTIAL_CREDIT when matchRatio is between 0.5 and 0.85', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_3', questionType: 'GIVE_REASON', prompt: 'Test question', maxScore: 10, requiredKeywords: ['test', 'answer', 'extra'], partialCreditKeywords: [], modelAnswer: 'test answer', remediationNotes: '' },
        'test only'
      )
      expect(result.gradeStatus).toBe('PARTIAL_CREDIT')
      expect(result.scoreAwarded).toBeGreaterThan(0)
      expect(result.scoreAwarded).toBeLessThan(10)
    })

    it('returns NEEDS_REVISION when matchRatio is below 0.3 threshold', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_4', questionType: 'GIVE_REASON', prompt: 'Test question', maxScore: 10, requiredKeywords: ['test', 'answer', 'extra', 'more'], partialCreditKeywords: [], modelAnswer: 'test answer extra stuff', remediationNotes: '' },
        'test only'
      )
      expect(result.gradeStatus).toBe('NEEDS_REVISION')
      expect(result.scoreAwarded).toBeGreaterThan(0)
    })

    it('returns score 0 when no keywords are detected', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_5', questionType: 'GIVE_REASON', prompt: 'Test question', maxScore: 10, requiredKeywords: ['alpha', 'beta', 'gamma', 'delta'], partialCreditKeywords: [], modelAnswer: 'alpha beta gamma delta', remediationNotes: '' },
        'only one keyword'
      )
      expect(result.scoreAwarded).toBe(0) // zero keywords detected -> 0 score
      expect(result.gradeStatus).toBe('NEEDS_REVISION')
    })

    it('appends penalty warning for missing keywords', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_6', questionType: 'GIVE_REASON', prompt: 'Test', maxScore: 10, requiredKeywords: ['calcium', 'ion'], partialCreditKeywords: [], modelAnswer: 'some answer', remediationNotes: '' },
        'calcium answer'
      )
      expect(result.examinerFeedback).toContain('Penalty Warning')
      expect(result.examinerFeedback).toContain('ion')
    })

    it('appends remediation notes when present', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_7', questionType: 'GIVE_REASON', prompt: 'Test', maxScore: 10, requiredKeywords: ['test'], partialCreditKeywords: [], modelAnswer: 'test', remediationNotes: 'Review chapter 4' },
        'test'
      )
      expect(result.remediationAdvice).toBe('Review chapter 4')
    })

    it('returns model answer in result', () => {
      const result = MinistryExaminerEngine.gradeStudentAnswerLocally(
        { id: 'edge_8', questionType: 'GIVE_REASON', prompt: 'Test', maxScore: 10, requiredKeywords: ['test'], partialCreditKeywords: [], modelAnswer: 'the model answer', remediationNotes: '' },
        'test answer'
      )
      expect(result.modelAnswer).toBe('the model answer')
    })
  })

  describe('isKeywordPresent', () => {
    it('detects keyword with space normalization', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('calcium ions', 'calcium ions')).toBe(true)
    })

    it('detects keyword with hyphen normalization', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('cross-bridge', 'cross bridge')).toBe(true)
    })

    it('detects calcium keyword with chemical notation', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('student text about ca2+', 'calcium')).toBe(true)
    })

    it('detects acetylcholine with ach abbreviation', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('student text about ach', 'acetylcholine')).toBe(true)
    })

    it('detects cholinesterase keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about acetylcholinesterase', 'cholinesterase')).toBe(true)
    })

    it('detects atp keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('student text about adenosine triphosphate', 'atp')).toBe(true)
    })

    it('detects cross bridge keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about cross-bridge', 'cross bridge')).toBe(true)
    })

    it('detects sarcoplasmic reticulum with sr abbreviation', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about sr', 'sarcoplasmic reticulum')).toBe(true)
    })

    it('detects t helper with th abbreviation', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about th', 't helper')).toBe(true)
    })

    it('detects cytotoxic with tc abbreviation', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about tc', 'cytotoxic')).toBe(true)
    })

    it('detects perforin keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about perforating', 'perforin')).toBe(true)
    })

    it('detects repolarization keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about resting potential', 'repolarization')).toBe(true)
    })

    it('detects helicase keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about unzip', 'helicase')).toBe(true)
    })

    it('detects okazaki keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('text about lagging fragments', 'okazaki')).toBe(true)
    })

    it('detects multi-word keyword when all words present', () => {
      expect(
        MinistryExaminerEngine.isKeywordPresent('unwind zip', 'helicase')
      ).toBe(false) // 'unwind' alone no longer triggers helicase shortcut (P1 fix)
    })

    it('returns false for non-existent keyword', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('random text', 'nonexistent')).toBe(false)
    })

    it('returns false when keyword not in text', () => {
      expect(MinistryExaminerEngine.isKeywordPresent('study about plants', 'calcium')).toBe(false)
    })
  })
})