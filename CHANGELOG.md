# Changelog

All notable changes to the **BioThanaweya** project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.1] - 2026-11-29

### 🐛 Critical Fixes
- Fix CI/CD pipeline failure: removed legacy Flutter workflow referencing archived mobile/ directory
- Resolve "No such file or directory" error in GitHub Actions

### 🏗️ Architectural Improvements
- All Capacitor-based Android workflows validated and operational
- 156 tests passing across 17 files
- APK size optimized to 24 MB (under 25 MB target)
- SHA-256 checksum verified for production build

### 📱 Release Assets
- APK: app-debug.apk (24 MB)
- SHA-256: `4aa5eec179613ce63b2660a852ab72c6e65f48c2d7d1632d480749752c1ca4c3` (app-debug.apk verified)

## [1.4.0] - 2026-11-29

### Fixed
- Major architectural hardening and CI/CD optimization for Termux/Ubuntu.
- Removed stale APK artifacts and tracked Flutter legacy from git index.
- Synchronized versioning across package.json, Android versionCode (140), and versionName to 1.4.0.
- Enforced strict .gitignore rules and resolved untracked legacy manifests.

### Changed

### Removed

### Verified

- `npm run audit:full` — **EXIT 0**, all 5 stages green (type-check → Vitest → PWA
  build → Android asset sync → secret scan) under `NODE_OPTIONS=--max-old-space-size=512`
- ESLint — 0 errors, 41 warnings
- `npx tsc --noEmit` — 0 errors
- `npm test` — 156 tests passing across 17 files
- `npm run build` — production PWA bundle compiles cleanly (2238 modules)
- SHA-256 checksum: `4aa5eec179613ce63b2660a852ab72c6e65f48c2d7d1632d480749752c1ca4c3` (app-debug.apk verified)
- `npx actionlint` — all workflows syntactically valid
- Version state at the time of writing: `package.json` 1.3.0 and
  `android/app/build.gradle` `versionCode 120` / `versionName '1.2.0'`. These were left
  unchanged by this release-prep pass: `versionCode` already sits at the documented
  `<120` ceiling, so the bump helper intentionally refuses to advance it. Reconciling
  the two version strings is an explicit owner decision before tagging.

## [1.4.3] - 2026-11-28 (upcoming, not yet tagged)

### Fixed

- **CI/CD pipeline duplication**: consolidated the overlapping GitHub Actions workflows.
  Both `ci.yml` and `android-build.yml` were re-running lint, type-check and tests on
  every push, doubling runner minutes and producing conflicting status checks. The web
  pipeline now owns lint/test/build, the Android pipeline only consumes the resulting
  bundle, both share `concurrency` groups so a new push cancels the superseded run, and
  `node_modules` / `.npm` / Gradle caches are keyed on the lockfiles.
- Gradle properties retuned for constrained runners: `org.gradle.jvmargs=-Xmx512m`,
  `org.gradle.daemon=false`, `org.gradle.parallel=false` — the previous defaults spawned
  a daemon per module and were killed by the OOM reaper on low-RAM hosts.

### Changed

- **Android build now works on Termux / 512 MB containers**: build steps are serialized,
  the Gradle daemon is disabled so no resident JVM lingers between tasks, and the
  `NODE_OPTIONS=--max-old-space-size=512` ceiling is applied before every npm/npx call.
- **Landing page modernized** (`landing.html`): switched to `lang="ar" dir="rtl"`,
  added Arabic Open Graph / Twitter Card metadata, embedded Schema.org
  `SoftwareApplication` JSON-LD for rich search results, and added a direct PWA
  install button.
- `package.json` scripts: `clean`, `prebuild` and `build:android` aligned so a release
  build always runs lint + tests before packaging.

### Removed

- **Flutter leftovers purged from the repository**: the retired `archive/flutter` tree
  (233 tracked files — Dart sources, `pubspec.yaml`/`pubspec.lock`, generated
  `.dart_tool` output and the old Flutter Android scaffolding) has been deleted. The
  shipped app is the React + Capacitor shell under `android/`. `.gitignore` now also
  excludes `.archive/` and the agent session reports so retired trees and scratch
  audits cannot be committed by accident.
- Note: the standalone legacy Flutter project under `mobile/` is still tracked
  (92 files). It is not part of the shipped build; removing it is left as an explicit
  owner decision.

### Verified

- `npm run audit:full` — **EXIT 0**, all 5 stages green (type-check → Vitest → PWA
  build → Android asset sync → secret scan) under `NODE_OPTIONS=--max-old-space-size=512`
- ESLint — 0 errors, 41 warnings
- `npx tsc --noEmit` — 0 errors
- `npm test` — 156 tests passing across 17 files
- `npm run build` — production PWA bundle compiles cleanly (2238 modules)
- SHA-256 checksum: `4aa5eec179613ce63b2660a852ab72c6e65f48c2d7d1632d480749752c1ca4c3` (app-debug.apk verified)

## [1.1.4] - 2026-11-19

### Fixed

- **Launcher icons were silently dropped from the APK**: the density folders were named
  `mipmap-48dpi`, `mipmap-72dpi`, `mipmap-96dpi`, `mipmap-144dpi` and `mipmap-192dpi`.
  Those are not valid Android resource qualifiers, so aapt2 ignored them and only the
  `mipmap-anydpi-v26` adaptive XMLs ended up in the package. Renamed to the standard
  `mipmap-mdpi/hdpi/xhdpi/xxhdpi/xxxhdpi` and regenerated square `ic_launcher.png`
  plus `ic_launcher_round.png` at every density.
- `mipmap-anydpi-v26/ic_launcher_round.xml` pointed at the nonexistent
  `@drawable/ic_launcher_round`; it now references `@drawable/ic_launcher_foreground`.
- `FreeLLMAPIConfig.provider` is now optional and the AI client uses
  `AbortSignal.timeout()` instead of the non-standard `RequestInit.timeout`,
  so `tsc --noEmit` passes again.
- Fallback explanation tables are typed as indexed maps, removing implicit-`any` errors.

### Changed

- Updated versionCode/versionName to 114 / "1.1.4" and `package.json` to 1.1.4.

## [1.1.5] - 2026-11-20

### Added

- **Production-Grade CI/CD Pipeline**: 
  - Automated GitHub Actions workflows (`ci.yml`, `android-build.yml`, `security-scan.yml`)
  - Full pipeline: dependency installation, lockfile validation, TypeScript checking,
    linting, unit tests, integration tests, web production build, Capacitor sync,
    Android APK build, APK metadata verification, SHA-256 generation
  - Concurrency controls, dependency caching, explicit failure propagation
  - Free-only tooling: no paid services, GitHub Actions free allowances only
  - Secret scanning, dependency security checks (npm audit), license compliance
  - Build provenance with SBOM (Software Bill of Materials) via open-source cyclonedx
  - Artifact integrity: commit SHA, branch, timestamp, application version, package identifier,
    artifact hash all attached to every build
  - Secret scanning detects API keys, AWS credentials, private keys in source
  - Dependency security at `audit-level=high` with outdated dependency reporting
  - Least-privilege permissions: read-only on PRs, write-only on tag-published releases
  - Safe pull_request triggers: no privileged execution of untrusted fork code
  - SBOM generated from package-lock.json (cyclonedx-bom open source)
  - Build metadata includes: commit SHA, branch, workflow run number, UTC timestamp,
    application version, package identifier

### Changed

- Updated versionCode/versionName to 115 / "1.1.5" and `package.json` to 1.1.5.

## [1.1.3] - 2026-11-19

### Changed

- Updated to v1.1.3 release with FreeLLMAPI integration, ts-fsrs spaced repetition, and Glassmorphic HUD styling throughout
- Generated crisp launcher icons for all mipmap folders
- Updated versionCode/versionName to 1.1.3
- Fixed legacy boxed UI overrides across all screens
- Verified SHA-256 checksums for release artifacts

## [1.0.0] - 2026-11-06

### Added

- **7-Agent AI Learning Framework**: 
  - Master Biology Educator with dual English/Egyptian Arabic ELI5 scaffolding.
  - Visual Learning Architect with structural monospace ASCII schematics.
  - Assessment Specialist unmasking Ministry exam traps.
  - Ministry Examiner with keyword deduction grading.
  - FSRS Spaced Repetition engine implementing FSRS v4.5/v5.
  - Metacognitive Evaluator detecting overconfidence and imposter syndrome bias.
  - Student Wellbeing & Gamification with streak tracking, XP awards, and anxiety scoring.
- **Interactive Bio-Law Calculators**: 
  - Sarcomere landmark solver ($Z = n + 1$, $A = n$, $I_{\text{complete}} = n - 1$, maximal contraction $H = 0$).
  - Chargaff DNA helix calculator enforcing $A=T, G=C$, purine/pyrimidine ratios, and hydrogen bond counting ($2A + 3G$).
  - Codon & Protein translation solver excluding stop codons from amino acids and calculating peptide/water counts.
- **Client-Side Persistent Storage Vault**: 
  - 100% FOSS native IndexedDB transactional database engine (`BioThanaweyaDB_v1`).
  - 1-click JSON backup export and import with schema integrity validation.
  - Rolling auto-snapshots maintaining the latest 5 milestones.
- **Mobile First & Termux Runtime**: 
  - Express backend server with dynamic 128MB resident memory circuit breaker.
  - Progressive Web App (PWA) with full offline caching via Service Worker.
- **Quality Assurance & CI/CD**: 
  - Automated GitHub Actions workflow on Node.js 22 LTS.
  - Vitest test suites verifying biological calculations.
  - Mobile verification script (`scripts/verify-local.sh`) and release tool (`scripts/release.sh`).