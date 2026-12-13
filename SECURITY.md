# Security Policy - BioThanaweya

## Supported Scope

BioThanaweya is developed on `main`. The only active mobile target is Capacitor/Android.

| Target | Status | Details |
| ------ | ------ | ------- |
| Capacitor/Android (`android/`, `com.biothanaweya.app`) | Supported | `versionCode: 120`, version `1.5.0`, branch `main` |
| Web / PWA | Supported | Built from `main` via Vite |
| Frozen paths (`mobile/`, `archive/flutter/`) | Not active | Do not modify; legacy only |
| Historical tags (`v1.1.5`-`v1.1.8`, `v1.5.0`) | Immutable | Never rewritten or deleted |

Older versions below `1.5.0` receive only critical fixes when feasible. Security fixes land on `main` first.

## Reporting a Vulnerability

If you find a security vulnerability, report it privately. Do not open a public issue or pull request.

1. Use GitHub Security Advisories: https://github.com/AlySelim2001/BioThanaweya/security/advisories/new
2. Or contact the maintainers through a private channel listed in the repository.
3. Include:
   - A clear description of the vulnerability.
   - Steps to reproduce or a proof of concept.
   - The affected component, version, or commit.
   - The potential impact.
4. Do not include real secrets, tokens, keys, passwords, or keystores in the report.
5. Redact sensitive values. Use placeholders such as `REDACTED`.

Expected response time: acknowledgment within 5 business days. Critical issues are addressed as soon as a fix is available.

Please allow time for a fix before any public disclosure.

## Secret, Key, and Keystore Hygiene

- Never commit real API keys, tokens, passwords, or private keys.
- Only `.env.example` is tracked. Real `.env` files stay local.
- API keys (FreeLLMAPI, Gemini) are server-side only in `server.ts` environment variables.
- The client calls only the server-mediated `/api/examiner/grade` endpoint.
- Android keystores and signing credentials stay in GitHub Actions secrets.
- Never print or log secrets in issues, pull requests, CI logs, or commits.
- If a secret is exposed, rotate it immediately and report the exposure.

## Supply Chain and Integrity

- Dependencies are pinned through `package-lock.json`.
- CI runs `npm ci`, lint, typecheck, tests, build, and security scans.
- `npm audit --audit-level=high` blocks merges on high or critical findings.
- Dependabot proposes weekly dependency updates.
- Release artifacts are verified with `SHA256SUMS.txt`.
- GitHub Actions use least-privilege permissions (`contents: read`).
- Never run `./gradlew` locally in Termux. Gradle and APK builds run only in GitHub Actions.

## Data Safety

- Student progress, flashcards, exam data, and FSRS state stay local in IndexedDB.
- No student data is transmitted without explicit user action.
- IndexedDB and `ts-fsrs` schemas must not be changed without a migration plan and review.
- Backward compatibility for stored data must be preserved.
- JSON backups are user-controlled and validated on import.

## Scope Boundaries

- Active development targets `android/` and the web app.
- Do not modify frozen paths: `mobile/` and `archive/flutter/`.
- Do not touch, move, or delete historical tags: `v1.1.5`, `v1.1.6`, `v1.1.7`, `v1.1.8`, `v1.5.0`.
- Do not delete or force-push branches.
- Do not publish or draft a GitHub Release automatically.

## Reporting Checklist for Contributors

Before submitting code, confirm:

- [ ] `npx tsc --noEmit` passes.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] No new secrets, tokens, keys, passwords, or keystores in source.
- [ ] No `AIza`, `ghp_`, or `BEGIN RSA PRIVATE KEY` patterns in changed files.
- [ ] `npm audit --audit-level=high` shows no high or critical issues.
- [ ] Frozen paths untouched.
- [ ] IndexedDB and `ts-fsrs` schemas untouched.
- [ ] `git diff --check` passes.

## Contact

For security questions, use GitHub Security Advisories or contact the maintainers through the repository. Do not disclose vulnerabilities publicly until a fix is released.