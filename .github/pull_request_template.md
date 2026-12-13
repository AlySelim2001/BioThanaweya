## Summary

<!-- Describe the change and its purpose. -->

## Scope

- [ ] Change is focused and limited to the described scope.
- [ ] No unrelated refactors or formatting-only changes.

## Verification

- [ ] `npx tsc --noEmit` passes (zero errors).
- [ ] `npm run lint` passes.
- [ ] `npx vitest run` (or `npm test`) passes.
- [ ] `npm run build` passes.

## RTL, Accessibility, and Rendering

- [ ] Arabic RTL layout verified (if UI changed).
- [ ] Mixed Arabic/English/numbers alignment verified.
- [ ] Touch targets >= 44 px maintained.
- [ ] Text scaling and contrast considered.

## Data and Schema Safety

- [ ] IndexedDB schema not modified.
- [ ] ts-fsrs schema or scheduling state not modified.
- [ ] Backward compatibility preserved for stored data.

## Guardrails

- [ ] Frozen paths not touched (`mobile/`, `archive/flutter/`).
- [ ] No local `./gradlew` execution.
- [ ] No secrets, tokens, keys, passwords, or keystores added.
- [ ] No git tags, branches, or releases created, moved, or deleted.
- [ ] `git diff --check` passes.

## Notes

<!-- Additional context, screenshots, or follow-ups. -->