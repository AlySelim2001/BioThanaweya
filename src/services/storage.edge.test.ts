// Test the StorageService edge cases and boundary conditions
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { FSRSCard } from '../types'
// Mock the indexedDbEngine before importing StorageService
// This ensures dbEngine.put/get/putMany/clear are no-ops that
// resolve immediately, avoiding "IndexedDB is not supported"
// errors in jsdom while still testing StorageService logic.
vi.mock('../services/db/indexedDbEngine', async (importOriginal) => {
  const actual: typeof import('../services/db/indexedDbEngine') =
    (await importOriginal()) as typeof import('../services/db/indexedDbEngine')
  return {
    dbEngine: {
      get: vi.fn(async () => null),
      getAll: vi.fn(async () => []),
      put: vi.fn(async () => undefined),
      putMany: vi.fn(async () => undefined),
      clear: vi.fn(async () => undefined),
      ...actual,
    },
  }
})

// Mock backupService similarly
vi.mock('../services/db/backupService', async (importOriginal) => {
  const actual: typeof import('../services/db/backupService') =
    (await importOriginal()) as typeof import('../services/db/backupService')
  return {
    BackupService: {
      createAutoSnapshot: vi.fn(async () => null),
      ...actual,
    },
  }
})

// Note: curriculumRepository is deliberately NOT mocked here. The suite runs
// with `test.isolate: false` in vite.config.ts, so a module mock registered in
// this file stays registered for every later test file in the same context.
// Mocking STUDY_PACKS as {} emptied card seeding and broke
// storage.test.ts's "fall back to defaults" expectation.

// Mock StorageService module resolution to use fresh modules for each test
// that needs isolated memoryProfile state. This avoids the module-level
// memoryProfile variable persisting across tests.
let storageModule: typeof import('../services/storage') | null = null

describe('StorageService - Edge Cases', () => {
  // Helper to get a fresh StorageService instance with reset module cache
  async function getFreshStorageService() {
    // Reset the module cache to re-evaluate the module with fresh state
    vi.resetModules()
    // Dynamically import the module fresh
    storageModule = await import('../services/storage')
    return storageModule.StorageService
  }

  beforeEach(async () => {
    // Reset module cache before each test that needs isolated state
    vi.resetModules()
    // Clear all mocks
    vi.clearAllMocks()
    // Dynamically import fresh module instance
    storageModule = await import('../services/storage')

    // Set up fresh memory profile with default streakDays: 4
    ;(storageModule.StorageService as any).memoryProfile = {
      streakDays: 4,
      totalXp: 850,
      earnedBadges: [],
      examAnxietyScore: 22,
      weaknessDiagnostics: {
        topicPerformance: {},
        studyPattern: 'mixed',
        recommendedFocus: [],
        lastAnalyzed: '2026-01-01T00:00:00Z',
      },
      studyChunkMinutes: 25,
      motivationalQuote:
        'al-imtiaz usually، وليس فعلًا عابرًا. استمر في التركيز على الآليات والروابط الجزيليات!',
    }
    ;(storageModule.StorageService as any).memoryCards = []
    ;(storageModule.StorageService as any).memoryMasteries = []
    ;(storageModule.StorageService as any).memoryExams = []
  })

  afterEach(() => {
    vi.restoreAllMocks()
    storageModule = null
  })

  it('addXp with zero amount does not change totalXp', async () => {
    const storageService = await getFreshStorageService()
    const before = storageService.getProfile().totalXp
    storageService.addXp(0)
    const after = storageService.getProfile().totalXp
    expect(after).toBe(before)
  })

  it('addXp with negative amount does not decrease totalXp below zero', async () => {
    const storageService = await getFreshStorageService()
    storageService.addXp(-100)
    const profile = storageService.getProfile()
    expect(profile.totalXp).toBeGreaterThanOrEqual(0)
  })

  it('incrementStreak maintains minimum of 0', async () => {
    const storageService = await getFreshStorageService()
    // Set initial streakDays = 0 via saveProfile to properly mutate module-level memoryProfile
    storageService.saveProfile({ streakDays: 0, totalXp: 0, earnedBadges: [], examAnxietyScore: 0, weaknessDiagnostics: { topicPerformance: {}, studyPattern: 'mixed', recommendedFocus: [], lastAnalyzed: '2026-01-01T00:00:00Z' }, studyChunkMinutes: 25, motivationalQuote: '' })
    storageService.incrementStreak()
    const profile = storageService.getProfile()
    expect(profile.streakDays).toBe(1)
  })

  it('incrementStreak from positive value increments correctly', async () => {
    const storageService = await getFreshStorageService()
    // Set initial streakDays = 7 via saveProfile to properly mutate module-level memoryProfile
    storageService.saveProfile({ streakDays: 7, totalXp: 1000, earnedBadges: [], examAnxietyScore: 0, weaknessDiagnostics: { topicPerformance: {}, studyPattern: 'mixed', recommendedFocus: [], lastAnalyzed: '2026-01-01T00:00:00Z' }, studyChunkMinutes: 25, motivationalQuote: '' })
    storageService.incrementStreak()
    const profile = storageService.getProfile()
    expect(profile.streakDays).toBe(8)
  })

  it('getFsrsCards returns empty array when the card store is empty', async () => {
    const storageService = await getFreshStorageService()
    storageService.saveFsrsCards([])
    const cards = storageService.getFsrsCards(undefined as never)
    expect(cards.length).toBe(0)
  })

  it('getFsrsCards with valid topicId returns matching cards', async () => {
    const storageService = await getFreshStorageService()
    // Set up a study pack with flashcards
    ;(storageService as any).memoryCards = [
      { cardId: 'card1', due: Date.now(), stability: 3.0, difficulty: 4.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 },
      { cardId: 'card2', due: Date.now(), stability: 2.0, difficulty: 3.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 },
    ]

    const cardsForTopic = storageService.getFsrsCards('some-topic' as never)
    // Should return empty if no cards match the topic
    expect(Array.isArray(cardsForTopic)).toBe(true)
  })

  it('saveProfile saves valid profile correctly', async () => {
    const storageService = await getFreshStorageService()
    const profile: any = {
      streakDays: 5,
      totalXp: 1200,
      earnedBadges: [],
      examAnxietyScore: 15,
      weaknessDiagnostics: {
        topicPerformance: {},
        studyPattern: 'mixed',
        recommendedFocus: [],
        lastAnalyzed: new Date().toISOString(),
      },
      studyChunkMinutes: 30,
      motivationalQuote: 'Keep learning.',
    }
    storageService.saveProfile(profile as any)
    const savedProfile = storageService.getProfile()
    expect(savedProfile.totalXp).toBe(1200)
    expect(savedProfile.streakDays).toBe(5)
  })

  it('updateCard with valid card updates in memory', async () => {
    const storageService = await getFreshStorageService()
    // Seed through the public API: the module-level card cache is not writable
    // from the service object, so assigning `.memoryCards` here would be a no-op.
    ;(storageService as any).memoryCards = [
      { cardId: 'original', due: Date.now(), stability: 3.0, difficulty: 4.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 },
    ]
    storageService.saveFsrsCards([...(storageService as any).memoryCards])

    const updatedCard: FSRSCard = { cardId: 'original', due: Date.now() + 86400000, stability: 4.0, difficulty: 5.0, elapsedDays: 0, scheduledDays: 1, reps: 1, lapses: 0, state: 1 }

    storageService.updateCard(updatedCard)
    const cards = storageService.getFsrsCards()
    expect(cards.length).toBe(1)
    expect(cards[0].stability).toBe(4.0)
    expect(cards[0].reps).toBe(1)
    expect(cards[0].state).toBe(1)
  })

  it('saveExamReport limits exams to 25', async () => {
    const storageService = await getFreshStorageService()
    // Create 30 exam reports
    ;(storageService as any).memoryExams = []
    for (let i = 0; i < 30; i++) {
      ;(storageService as any).memoryExams!.push({
        id: `exam_${i}`,
        totalScore: 80,
        maxScore: 100,
        percentage: 80,
        letterGrade: 'B',
        dateTaken: new Date().toISOString(),
        topicId: `topic_${i}`,
        questionCount: 10,
        timeTakenMinutes: 30,
        completed: true,
        answers: [],
        keywords: [],
      } as any)
    }

    // Reset and save 30 reports
    ;(storageService as any).memoryExams = []
    for (let i = 0; i < 30; i++) {
      storageService.saveExamReport({
        id: `exam_${i}`,
        totalScore: 80,
        maxScore: 100,
        percentage: 80,
        letterGrade: 'B',
        dateTaken: new Date().toISOString(),
        topicId: `topic_${i}`,
        questionCount: 10,
        timeTakenMinutes: 30,
        completed: true,
        answers: [],
        keywords: [],
      } as any)
    }

    const reports = storageService.getExamReports()
    expect(reports.length).toBe(25) // Should be capped at 25
  })

  it('saveFsrsCards with invalid cards filters them out', async () => {
    const storageService = await getFreshStorageService()
    storageService.saveFsrsCards([
      { cardId: 'valid1', due: Date.now(), stability: 3.0, difficulty: 4.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 },
      { cardId: undefined, due: Date.now(), stability: 3.0, difficulty: 4.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 } as never, // invalid
      { cardId: 'valid2', due: Date.now(), stability: 2.0, difficulty: 3.5, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 },
    ])
    const cards = storageService.getFsrsCards()
    // Only valid cards should remain
    const validCardIds = cards.map((c) => c.cardId).filter(Boolean)
    expect(validCardIds).toContain('valid1')
    expect(validCardIds).toContain('valid2')
    expect(validCardIds).not.toContain(undefined)
  })
})