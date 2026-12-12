# BioThanaweya — Android Device QA Report (Manual Verification Matrix)

**Project**: BioThanaweya 
**Repository**: https://github.com/AlySelim2001/BioThanaweya 
**Baseline commit**: `7c6ca4ea` (ci: align GitHub Actions workflows with 2027 security and caching standards) 
**Branch**: `main` 
**Target package**: `com.biothanaweya.app` 
**Active mobile target**: Capacitor / Android (`android/`) 
**Version code**: `120` 
**Evaluated artifact**: Debug APK `BioThanaweya-Debug-APK` (GitHub Actions run `49004867687`, artifact size 25,464,823 bytes, not expired) 
**Report date**: 2026-12-12 
**Verification environment**: Headless Termux/CI container; no physical Android device or emulator attached.

---

## 1. Evidence Integrity & Classification

In accordance with strict evidence integrity principles, evidence gathered for this Device QA pass is categorized into distinct tiers:

| Evidence Tier | Source / Mechanism | Verification Status | Notes |
| :--- | :--- | :---: | :--- |
| **Static & Source Evidence** | TypeScript/ESLint/tsc/build gates, workflow YAML | **VERIFIED (PASS)** | `tsc --noEmit` exit 0; `npm run lint` exit 0; `npm run build` success. |
| **CI/CD Evidence** | GitHub Actions runs on `7c6ca4ea` | **VERIFIED (PASS)** | CI, Android Build, Deploy Pages, Security Scan all `success`. |
| **Host-Container Evidence** | Headless container, no ADB device | **NOT EXECUTED** | No physical device or emulator attached in this environment. |
| **Device-Generated Evidence** | On-device logcat, frame timing, gesture telemetry | **UNEXECUTED** | Requires operator hardware. |
| **Operator-Provided Evidence** | Field testing sign-off on physical hardware | **PENDING OPERATOR SIGN-OFF** | Runbook and matrix provided below. |

> **CRITICAL EVIDENCE DIRECTIVE**: In strict adherence to the rule "Never convert an unexecuted test into PASS", no Device QA item below is marked PASS. Because no physical device or running emulator is attached to this host, the overall Device QA gate remains:
>
> ### **Device QA Gate Status: NOT VERIFIED — HOST ENVIRONMENT LACKS ATTACHED PHYSICAL DEVICE**

---

## 2. Device QA Verification Matrix (`main` @ `7c6ca4ea`)

All items below are recorded as **PENDING** until a human operator executes them on a physical Android device (Android 7.0 / API 24 through Android 15 / API 35) and signs off. No unverified device metrics have been fabricated.

| # | Test Item | Expected Behavior | Status | Observations (operator to fill) |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Global3DBackground rendering & mobile frame stability** | 3D background renders without flicker/jank; frame rate stable; no ANR during navigation and orientation change. | **PENDING** | _Not executed in container; requires on-device frame timing telemetry._ |
| 2 | **Android hardware/gesture Back navigation behavior** | Hardware Back button and swipe-back gesture navigate correctly; no stuck states; back stack preserved across screens. | **PENDING** | _Not executed in container; requires on-device input telemetry._ |
| 3 | **Lifecycle Pause / Resume & screen-lock recovery** | App pauses cleanly on background/lock, resumes without data loss or blank screen, timers/listeners restored. | **PENDING** | _Not executed in container; requires on-device lifecycle telemetry._ |
| 4 | **Arabic RTL layout & mixed-text alignment** | All screens render RTL correctly; mixed Arabic/English/numbers align per locale; no layout overflow or clipped text. | **PENDING** | _Not executed in container; requires on-device visual inspection._ |
| 5 | **Accessibility (A11y font scaling, contrast, touch targets, screen-reader labels)** | Text scales with system font size; contrast meets WCAG AA; touch targets ≥ 48 dp; TalkBack labels present and meaningful. | **PENDING** | _Not executed in container; requires on-device accessibility inspection._ |
| 6 | **Offline persistence & backward compatibility (IndexedDB + ts-fsrs across full app restart)** | Data written to IndexedDB persists across cold restart; ts-fsrs scheduling state round-trips; no schema migration errors; legacy data readable. | **PENDING** | _Not executed in container; requires on-device storage inspection._ |

---

## 3. Guardrails & Integrity Confirmation

- Frozen paths (`mobile/`, `archive/flutter/`) not modified.
- `IndexedDB` and `ts-fsrs` schemas not modified by this report.
- No git tags created, moved, or deleted (`v1.1.5`–`v1.1.8`, `v1.5.0` intact).
- No branches deleted; no GitHub Release created.
- No `./gradlew` executed locally (APK built via GitHub Actions only).
- No secrets, tokens, keys, passwords, or keystores recorded.

---

## 4. Operator Sign-Off Protocol

When an operator connects an authorized physical Android device, execute the following for each matrix item #1–#6:

1. Install the debug APK from the GitHub Actions artifact `BioThanaweya-Debug-APK` (run `49004867687`).
2. Launch `com.biothanaweya.app` and exercise the relevant flow.
3. Record concrete observations (frame timing, gesture result, lifecycle result, screenshot reference, a11y result, storage result) in the "Observations" column.
4. Change status from `PENDING` to `PASS` or `FAIL` with evidence reference.
5. Sign and date the matrix; attach logcat/telemetry exports if any item fails.

Until sign-off is recorded, this report remains **NOT VERIFIED** and must not be treated as a release gate PASS.
