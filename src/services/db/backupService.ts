/**
 * @module src/services/db/backupService.ts
 * @description JSON Backup & Restore Engine with Schema Integrity Validation.
 * 100% FOSS, zero-dependency data migration and rolling auto-snapshots for BioThanaweya.
 */

import { FSRSCard, TopicMastery, WellbeingProfile, ExamResultReport } from '../../types';
import { dbEngine, BackupSnapshot } from './indexedDbEngine';

export interface DatabaseBackupPayload {
  schemaVersion: number;
  appName: 'BioThanaweya';
  exportedAt: string;
  metadata: {
    clientTimezone: string;
    userAgent: string;
  };
  data: {
    profile: WellbeingProfile;
    cards: FSRSCard[];
    masteries: TopicMastery[];
    exams: ExamResultReport[];
  };
}

export interface ImportResult {
  success: boolean;
  message: string;
  errorDetails?: string;
  counts?: {
    cards: number;
    masteries: number;
    exams: number;
  };
}

const MAX_ROLLING_SNAPSHOTS = 5;
const IMPORT_JOURNAL_KEY = 'import_journal';

// In-process serialization for IndexedDB operations.
let operationQueue: Promise<void> = Promise.resolve();

export function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = operationQueue;
  let release!: () => void;
  operationQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  return previous.then(async () => {
    try {
      return await fn();
    } finally {
      release();
    }
  });
}

export function isValidProfile(profile: unknown): profile is WellbeingProfile {
  if (!profile || typeof profile !== 'object') return false;
  const p = profile as Record<string, unknown>;
  return (
    typeof p.streakDays === 'number' &&
    typeof p.totalXp === 'number' &&
    Array.isArray(p.earnedBadges)
  );
}

export function validateCard(card: unknown): card is FSRSCard {
  if (!card || typeof card !== 'object') return false;
  const c = card as Record<string, unknown>;
  return (
    typeof c.cardId !== 'undefined' &&
    typeof c.due === 'number' &&
    typeof c.stability === 'number' &&
    typeof c.difficulty === 'number' &&
    typeof c.elapsedDays === 'number' &&
    typeof c.scheduledDays === 'number' &&
    typeof c.reps === 'number' &&
    typeof c.lapses === 'number' &&
    typeof c.state === 'number'
  );
}

export function validateMastery(mastery: unknown): mastery is TopicMastery {
  if (!mastery || typeof mastery !== 'object') return false;
  const m = mastery as Record<string, unknown>;
  return typeof m.topicId !== 'undefined' && typeof m.stability === 'number';
}

export function validateExam(exam: unknown): exam is ExamResultReport {
  if (!exam || typeof exam !== 'object') return false;
  const e = exam as Record<string, unknown>;
  return (
    typeof e.totalScore === 'number' &&
    typeof e.maxScore === 'number' &&
    typeof e.percentage === 'number' &&
    e.percentage >= 0 &&
    e.percentage <= 100
  );
}

export function detectDuplicateKeys<T>(items: T[], keyFn: (item: T) => unknown, label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    const key = keyFn(item);
    if (key === undefined || key === null) continue;
    const normalized = String(key);
    if (seen.has(normalized)) {
      throw new Error(`Duplicate ${label} key: ${normalized}`);
    }
    seen.add(normalized);
  }
}

async function writeImportedData(data: DatabaseBackupPayload['data']): Promise<void> {
  if (typeof dbEngine.getDb === 'function') {
    const db = await dbEngine.getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(['cards', 'masteries', 'exams', 'profile'], 'readwrite');
      const cardsStore = tx.objectStore('cards');
      const masteriesStore = tx.objectStore('masteries');
      const examsStore = tx.objectStore('exams');
      const profileStore = tx.objectStore('profile');

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IndexedDB import transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB import transaction aborted'));

      cardsStore.clear();
      masteriesStore.clear();
      examsStore.clear();
      profileStore.clear();

      for (const card of data.cards) cardsStore.put(card);
      for (const mastery of data.masteries) masteriesStore.put(mastery);
      for (const exam of data.exams) examsStore.put(exam);
      if (data.profile) {
        profileStore.put({ id: 'current', profile: data.profile });
      }
    });
  } else {
    await Promise.all([
      dbEngine.clear('cards'),
      dbEngine.clear('masteries'),
      dbEngine.clear('exams'),
      dbEngine.clear('profile'),
    ]);
    await Promise.all([
      dbEngine.putMany('cards', data.cards),
      dbEngine.putMany('masteries', data.masteries),
      dbEngine.putMany('exams', data.exams),
      data.profile ? dbEngine.put('profile', { id: 'current', profile: data.profile }) : Promise.resolve(),
    ]);
  }
}

async function writeSnapshotData(snapshot: BackupSnapshot): Promise<void> {
  if (typeof dbEngine.getDb === 'function') {
    const db = await dbEngine.getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(['cards', 'masteries', 'exams', 'profile'], 'readwrite');
      const cardsStore = tx.objectStore('cards');
      const masteriesStore = tx.objectStore('masteries');
      const examsStore = tx.objectStore('exams');
      const profileStore = tx.objectStore('profile');

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IndexedDB restore transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB restore transaction aborted'));

      cardsStore.clear();
      masteriesStore.clear();
      examsStore.clear();
      profileStore.clear();

      for (const card of snapshot.data.cards) cardsStore.put(card);
      for (const mastery of snapshot.data.masteries) masteriesStore.put(mastery);
      for (const exam of snapshot.data.exams) examsStore.put(exam);
      profileStore.put({ id: 'current', profile: snapshot.data.profile });
    });
  } else {
    await Promise.all([
      dbEngine.clear('cards'),
      dbEngine.clear('masteries'),
      dbEngine.clear('exams'),
      dbEngine.clear('profile'),
    ]);
    await Promise.all([
      dbEngine.putMany('cards', snapshot.data.cards),
      dbEngine.putMany('masteries', snapshot.data.masteries),
      dbEngine.putMany('exams', snapshot.data.exams),
      dbEngine.put('profile', { id: 'current', profile: snapshot.data.profile }),
    ]);
  }
}

export const BackupService = {
  withLock,

  async exportDatabaseToJson(): Promise<void> {
    return withLock(async () => {
      const [profileRecord, cards, masteries, exams] = await Promise.all([
        dbEngine.get<{ id: string; profile: WellbeingProfile }>('profile', 'current'),
        dbEngine.getAll<FSRSCard>('cards'),
        dbEngine.getAll<TopicMastery>('masteries'),
        dbEngine.getAll<ExamResultReport>('exams'),
      ]);

      const backupPayload: DatabaseBackupPayload = {
        schemaVersion: 1,
        appName: 'BioThanaweya',
        exportedAt: new Date().toISOString(),
        metadata: {
          clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        },
        data: {
          profile: profileRecord?.profile || {
            streakDays: 1,
            totalXp: 0,
            earnedBadges: [],
            examAnxietyScore: 20,
            weaknessDiagnostics: {
              topicPerformance: {},
              studyPattern: 'mixed',
              recommendedFocus: [],
              lastAnalyzed: '2026-01-01T00:00:00Z',
            },
            studyChunkMinutes: 25,
            motivationalQuote: '',
          },
          cards,
          masteries,
          exams,
        },
      };

      const jsonString = JSON.stringify(backupPayload, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `biothanaweya_vault_backup_${timestamp}.json`;

      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = url;
      downloadAnchor.download = filename;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      URL.revokeObjectURL(url);
    });
  },

  async importDatabaseFromJson(file: File): Promise<ImportResult> {
    return withLock(async () => {
      try {
        const fileContent = await file.text();
        let payload: unknown;

        try {
          payload = JSON.parse(fileContent);
        } catch {
          return {
            success: false,
            message: 'Invalid JSON format. Please verify the backup file integrity.',
          };
        }

        if (!payload || typeof payload !== 'object') {
          return {
            success: false,
            message: 'Malformed payload: Expected root JSON object.',
          };
        }

        const candidate = payload as Partial<DatabaseBackupPayload>;

        if (candidate.appName !== 'BioThanaweya') {
          return {
            success: false,
            message: 'Incompatible backup file. Expected BioThanaweya archive.',
          };
        }

        if (candidate.schemaVersion !== 1) {
          return {
            success: false,
            message: 'Unsupported backup schema version. Expected schemaVersion 1.',
          };
        }

        if (!candidate.data || typeof candidate.data !== 'object') {
          return {
            success: false,
            message: 'Malformed backup: Missing "data" container.',
          };
        }

        const { data } = candidate;

        if (!Array.isArray(data.cards)) {
          return { success: false, message: 'Malformed backup: "cards" must be an array.' };
        }
        if (!Array.isArray(data.masteries)) {
          return { success: false, message: 'Malformed backup: "masteries" must be an array.' };
        }
        if (!Array.isArray(data.exams)) {
          return { success: false, message: 'Malformed backup: "exams" must be an array.' };
        }

        if (!data.cards.every(validateCard)) {
          return { success: false, message: 'Malformed backup: one or more card records failed integrity validation.' };
        }
        if (!data.masteries.every(validateMastery)) {
          return { success: false, message: 'Malformed backup: one or more mastery records failed integrity validation.' };
        }
        if (!data.exams.every(validateExam)) {
          return { success: false, message: 'Malformed backup: one or more exam records failed integrity validation.' };
        }

        if (!isValidProfile(data.profile)) {
          return {
            success: false,
            message: 'Malformed backup: profile failed integrity validation.',
          };
        }

        try {
          detectDuplicateKeys(data.cards, (item) => item.cardId, 'card');
          detectDuplicateKeys(data.masteries, (item) => item.topicId, 'mastery');
          detectDuplicateKeys(data.exams, (item) => (item as ExamResultReport & { id?: unknown }).id, 'exam');
        } catch (duplicateErr) {
          return {
            success: false,
            message: duplicateErr instanceof Error ? duplicateErr.message : 'Duplicate primary keys detected in backup.',
          };
        }

        let snapshotId = '';
        try {
          snapshotId = await this._createAutoSnapshot('Pre-import safety snapshot');
        } catch (snapshotErr) {
          return {
            success: false,
            message: 'Failed to create safety snapshot; import aborted.',
            errorDetails: snapshotErr instanceof Error ? snapshotErr.message : String(snapshotErr),
          };
        }

        if (!snapshotId || typeof snapshotId !== 'string' || !snapshotId.trim()) {
          return {
            success: false,
            message: 'Failed to create safety snapshot; import aborted.',
          };
        }

        try {
          await dbEngine.put('sync_meta', {
            key: IMPORT_JOURNAL_KEY,
            status: 'in_progress',
            snapshotId,
            startedAt: new Date().toISOString(),
          });
        } catch {
          // Journal is best-effort; atomic transaction still protects the write.
        }

        try {
          await writeImportedData(data);
          try {
            await dbEngine.delete('sync_meta', IMPORT_JOURNAL_KEY);
          } catch {
            // Best-effort cleanup.
          }
          return {
            success: true,
            message: 'Database successfully restored from JSON backup.',
            counts: {
              cards: data.cards.length,
              masteries: data.masteries.length,
              exams: data.exams.length,
            },
          };
        } catch (writeErr) {
          let restored = false;
          let restoreError: unknown;
          try {
            restored = await this._restoreSnapshot(snapshotId);
          } catch (restoreErr) {
            restoreError = restoreErr;
          }

          const writeMessage = writeErr instanceof Error ? writeErr.message : String(writeErr);
          const restoreMessage = restored
            ? 'restore succeeded'
            : restoreError instanceof Error
              ? restoreError.message
              : 'restore failed';

          return {
            success: false,
            message: 'Unexpected failure during database restore.',
            errorDetails: `Import error: ${writeMessage}; Restore: ${restoreMessage}`,
          };
        }
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        return {
          success: false,
          message: 'Unexpected failure during database restore.',
          errorDetails: errorMsg,
        };
      }
    });
  },

  async createAutoSnapshot(reason: string): Promise<string> {
    return withLock(() => this._createAutoSnapshot(reason));
  },

  async _createAutoSnapshot(reason: string): Promise<string> {
    const [profileRecord, cards, masteries, exams] = await Promise.all([
      dbEngine.get<{ id: string; profile: WellbeingProfile }>('profile', 'current'),
      dbEngine.getAll<FSRSCard>('cards'),
      dbEngine.getAll<TopicMastery>('masteries'),
      dbEngine.getAll<ExamResultReport>('exams'),
    ]);

    const snapshotId = `snap_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const snapshot: BackupSnapshot = {
      snapshotId,
      timestamp: new Date().toISOString(),
      reason,
      data: {
        profile: profileRecord?.profile || {
          streakDays: 1,
          totalXp: 0,
          earnedBadges: [],
          examAnxietyScore: 20,
          weaknessDiagnostics: {
            topicPerformance: {},
            studyPattern: 'mixed',
            recommendedFocus: [],
            lastAnalyzed: '2026-01-01T00:00:00Z',
          },
          studyChunkMinutes: 25,
          motivationalQuote: '',
        },
        cards,
        masteries,
        exams,
      },
    };

    await dbEngine.put('backups', snapshot);

    const allSnapshots = await dbEngine.getAll<BackupSnapshot>('backups');
    if (allSnapshots.length > MAX_ROLLING_SNAPSHOTS) {
      allSnapshots.sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      const toDelete = allSnapshots.slice(0, allSnapshots.length - MAX_ROLLING_SNAPSHOTS);
      for (const item of toDelete) {
        await dbEngine.delete('backups', item.snapshotId);
      }
    }

    return snapshotId;
  },

  async getSnapshots(): Promise<BackupSnapshot[]> {
    try {
      const snapshots = await dbEngine.getAll<BackupSnapshot>('backups');
      return snapshots.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch {
      return [];
    }
  },

  async restoreSnapshot(snapshotId: string): Promise<boolean> {
    return withLock(() => this._restoreSnapshot(snapshotId));
  },

  async _restoreSnapshot(snapshotId: string): Promise<boolean> {
    const snapshot = await dbEngine.get<BackupSnapshot>('backups', snapshotId);
    if (!snapshot) return false;

    try {
      await writeSnapshotData(snapshot);
      return true;
    } catch {
      return false;
    }
  },

  async recoverInterruptedImport(): Promise<void> {
    return withLock(async () => {
      try {
        const journal = await dbEngine.get<{ status?: string; snapshotId?: string }>('sync_meta', IMPORT_JOURNAL_KEY);
        if (journal?.status === 'in_progress' && journal.snapshotId) {
          await this._restoreSnapshot(journal.snapshotId);
          try {
            await dbEngine.delete('sync_meta', IMPORT_JOURNAL_KEY);
          } catch {
            // Best-effort.
          }
        }
      } catch {
        // Do not throw during startup recovery.
      }
    });
  },
};