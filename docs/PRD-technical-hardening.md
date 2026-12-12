# BioThanaweya — Technical Hardening PRD

**Document:** `docs/PRD-technical-hardening.md`  
**Status:** Draft for owner review  
**Base commit:** `3952b3ecb4ded7c5f5e094e6f3bcb7728aa033eb`  
**Branch under review:** `fix/restore-vite-build-scripts` (plus hardening changes)  
**Date:** 2026-12-11

## 1. Product and problem

BioThanaweya is an offline-first biology study app for Egyptian Thanaweya Amma (Languages) students. It provides a dashboard, topic practice, FSRS review cards, a 45-minute simulated ministry exam, formula lab, 3D simulations, and local backup/restore. Student progress is stored locally in IndexedDB through Dexie-like stores (`cards`, `masteries`, `exams`, `profile`, `backups`).

The goal of this hardening work is to make the existing app reliable to build, test, secure, run on Android, and recover data without changing its educational behavior or student data.

## 2. Scope

### In scope
- Restore and stabilize declared npm scripts (`build`, `build:capacitor`, `typecheck`, mobile sync).
- Clean, deterministic dependency installation from `package-lock.json`.
- Fix verified build/security/mobile/storage/test defects.
- Keep or improve accessibility and Arabic/RTL phone UX.
- Provide GitHub Actions paths for debug APK and gated signed release APK/AAB.
- Document real baseline metrics and remaining limits.

### Out of scope
- Rewriting the app in another framework.
- Replacing Capacitor with a new native stack.
- Adding paid APIs or new backend services without proven need.
- Merging the Python `src/llm_platform/` tooling into the student app.
- Publishing a public GitHub Release without owner approval and signing secrets.

## 3. Current architecture

- Web app: React 19 + TypeScript 5.7 + Vite 6.
- Mobile: Capacitor 8 Android shell (`com.biothanaweya.app`), assets in `android/app/src/main/assets/public`.
- Data: IndexedDB (`BioThanaweyaDB_v1`) via `src/services/db/indexedDbEngine.ts`.
- Optional local server: Express in `server.ts`, AI examiner endpoints require `GEMINI_API_KEY`.
- AI platform modules under `src/llm_platform/` and `.freebuff/` are development/evaluation tooling, not imported by the React app.

## 4. Measured baseline (current commit)

| Check | Result |
|---|---|
| `npm ci` | Success, 772 packages added, 0 vulnerabilities |
| `npm audit` | 0 vulnerabilities |
| `tsc --noEmit` | 0 errors |
| `eslint .` | 0 errors, 49 warnings |
| `npm test` | 17 test files, 156 tests passed |
| `npm run build` | Success; CSS warning; `vendor-core` chunk 1,078.82 kB |
| `npm run build:capacitor` | Success; relative base `./` |
| Android Gradle debug | Not verifiable on this ARM64 Termux host due AAPT2 daemon failure; GitHub Actions Ubuntu x86_64 is the supported build path |
| Secret scan (grep-based) | No secrets found |

## 5. User stories

- As a student, I can study biology topics offline on my phone.
- As a student, I can run a 45-minute simulated ministry exam and receive a graded report.
- As a student, I can back up and restore my progress without losing data.
- As an Arabic/RTL user, I can navigate all screens with readable text and accessible controls.
- As a maintainer, I can run `npm ci`, lint, typecheck, tests, and build in CI.
- As a maintainer, I can download a debug APK from GitHub Actions for testing.

## 6. Offline behavior

- Primary offline mode: Capacitor embedded web assets in the APK.
- Data persistence: IndexedDB in the WebView.
- Web/PWA: `vite-plugin-pwa` is available but not currently configured in `vite.config.ts`; web offline caching is not claimed as implemented.
- Backup/export/import must report which stores are included (`profile`, `cards`, `masteries`, `exams`).

## 7. Storage and restore requirements

- Restore must validate `schemaVersion` (currently expected `1`).
- Restore must validate each record before clearing existing stores.
- Restore must snapshot current state before overwrite and attempt rollback on failure.
- Delete/reload tests must confirm deleted records do not reappear from storage.

## 8. Security requirements

- No API keys in React client or APK.
- `GEMINI_API_KEY` remains server-side only.
- External AI features remain optional with deterministic fallback.
- GitHub Actions uses least privilege; audit and secret scan failures are visible.
- Release signing uses publisher-owned keystore stored in GitHub Secrets/Environment, never in the repository.

## 9. Accessibility and mobile UX

- No zoom disabling.
- Icon buttons have accessible names.
- Dialogs manage focus.
- Fix verified hook dependency issue in `SimulatedExamScreen` timer.
- Remove or document remaining lint warnings; do not silently suppress behavioral warnings.

## 10. Acceptance criteria

- `npm ci` succeeds without lockfile changes.
- `npm run typecheck` succeeds with 0 errors.
- `npm run lint` reports 0 errors (warnings count must be stated; current baseline 49).
- `npm test` succeeds with 156 tests.
- `npm run build` and `npm run build:capacitor` succeed.
- `npm audit` reports 0 vulnerabilities or documents exceptions.
- GitHub Actions debug APK artifact is produced from a real commit.
- No secrets, keystores, or generated build artifacts are committed.

## 11. Risks and owner decisions needed

- Android release signing secrets are not present in this repository; only debug APK can be provided until owner adds them.
- Local Android build cannot be verified on ARM64 Termux due AAPT2; GitHub Actions Ubuntu is the supported verification path.
- M platform (`src/llm_platform/`) is development tooling, not part of the student app; owner should confirm whether to keep, publish, or remove it.
- Large `vendor-core` chunk (1.08 MB) is a warning, not a failure; code splitting should be measured before changing.
- README version/status claims may be outdated and need owner approval before updating.
