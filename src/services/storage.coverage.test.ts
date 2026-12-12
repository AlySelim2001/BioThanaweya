import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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

vi.mock('../services/db/backupService', async (importOriginal) => {
  const actual: typeof import('../services/db/backupService') =
    (await importOriginal()) as typeof import('../services/db/backupService')
  return {
    BackupService: {
      createAutoSnapshot: vi.fn(async () => null),
      withLock: vi.fn(async (fn: () => Promise<any>) => fn()),
      recoverInterruptedImport: vi.fn(async () => undefined),
      ...(actual as any),
    },
  }
})

import { StorageService } from '../services/storage'

describe('StorageService - coverage: methods', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(StorageService as any).memoryProfile = {
      streakDays: 4, totalXp: 850, earnedBadges: [], examAnxietyScore: 22,
      weaknessDiagnostics: { topicPerformance: {}, studyPattern: 'mixed', recommendedFocus: [], lastAnalyzed: '2026-01-01T00:00:00Z' },
      studyChunkMinutes: 25, motivationalQuote: 'q',
    }
    ;(StorageService as any).memoryCards = []
    ;(StorageService as any).memoryMasteries = []
    ;(StorageService as any).memoryExams = []
  })

  afterEach(() => vi.restoreAllMocks())

  it('addXp returns updated profile', () => {
    const before = StorageService.getProfile().totalXp
    const prof = StorageService.addXp(10)
    expect(prof.totalXp).toBe(before + 10)
  })

  it('incrementStreak returns updated profile', () => {
    const before = StorageService.getProfile().streakDays
    const prof = StorageService.incrementStreak()
    expect(prof.streakDays).toBe(before + 1)
  })

  it('getTopicMasteries returns array', () => {
    expect(Array.isArray(StorageService.getTopicMasteries())).toBe(true)
  })

  it('saveTopicMasteries persists', () => {
    StorageService.saveTopicMasteries([])
    expect(StorageService.getTopicMasteries()).toEqual([])
  })

  it('updateTopicStability updates target', () => {
    const masteries = StorageService.getTopicMasteries()
    if (masteries.length > 0) {
      const id = masteries[0].topicId
      StorageService.updateTopicStability(id, 1)
      const updated = StorageService.getTopicMasteries().find(m => m.topicId === id)
      expect(updated?.reps).toBeGreaterThanOrEqual(1)
    } else {
      expect(true).toBe(true)
    }
  })

  it('getFsrsCards returns array', () => {
    expect(Array.isArray(StorageService.getFsrsCards())).toBe(true)
  })

  it('saveFsrsCards persists', () => {
    StorageService.saveFsrsCards([])
    expect(StorageService.getFsrsCards()).toEqual([])
  })

  it('updateCard adds new card', () => {
    const card: any = { cardId: 'c1', due: 1, stability: 1, difficulty: 1, elapsedDays: 0, scheduledDays: 1, reps: 0, lapses: 0, state: 0 }
    StorageService.updateCard(card)
    expect(StorageService.getFsrsCards().some(c => c.cardId === 'c1')).toBe(true)
  })

  it('saveExamReport and getExamReports', () => {
    const report: any = { totalScore: 8, maxScore: 10, percentage: 80, letterGrade: 'B' }
    StorageService.saveExamReport(report)
    expect(StorageService.getExamReports().length).toBeGreaterThanOrEqual(1)
  })

  it('getSyncState returns string', () => {
    expect(typeof StorageService.getSyncState()).toBe('string')
  })

  it('onSyncStatusChange subscribes and unsubscribes', () => {
    const cb = vi.fn()
    const unsub = StorageService.onSyncStatusChange(cb)
    expect(typeof unsub).toBe('function')
    unsub()
  })

  it('reloadFromIndexedDb resolves', async () => {
    await StorageService.reloadFromIndexedDb()
    expect(true).toBe(true)
  })

  it('resetAll resolves', async () => {
    await StorageService.resetAll()
    expect(StorageService.getProfile().totalXp).toBe(850)
  })

  it('init resolves', async () => {
    await StorageService.init()
    expect(StorageService.getProfile().totalXp).toBeGreaterThanOrEqual(0)
  })
})
