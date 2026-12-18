# Tasks

These are unchecked implementation tasks, not work completed by this plan.
Use `design.md` for the port/state boundaries and `proposal.md` for exact shared
references. Do not start live API integration or create runtime fake hosts.

## l1. Establish localization and confirm visual prerequisites

* [x] 1.1 Add compatible i18next/react-i18next dependencies and lockfile changes, a minimal instance factory and resource-derived namespace/key types under `src/core/i18n`, with bundled English `locales/en/{common,import-export}.json` resources; verify typecheck accepts valid keys and rejects invalid ones without core importing feature code.
* [x] 1.2 Wire completed initialization and the app-owned translation provider in the existing `src/App.tsx`, preserving query/router composition; verify a smoke test renders English active/fallback translations without translation network requests, locale detection/persistence, a language picker, extra locales or a live transfer host.
* [x] 1.3 Add an isolated translation test provider/helper with a fresh awaited instance per test; verify translated rendering and resource/language mutation isolation without a shared singleton or broad shell/showcase copy conversion.
* [x] 1.4 Inspect actual Figma Import & Export frames, variables and all required confirmation/clash/failure/unknown-outcome/progress/export and responsive states; verify compatibility with the approved no-preview/no-matching flow and obtain the user's resolution before coding any missing or conflicting visual state.

## 2\. Feature contracts and pure interaction state

* [x] 2.1 Add feature-local repository/browser ports and Root/Screen contracts using the existing shared Board type, immutable file bytes, export filename metadata, host-supplied export board name and column/card/label counts, and typed definitive/unknown import outcomes; verify typecheck and dependency checks show no browser/React/HTTP types in domain contracts, guessed DTOs or cross-feature imports.
* [x] 2.2 Add a feature-local pure board-key normalizer/validator composed from existing core text helpers and `fieldLimits.boardKey`, following the referenced shared key rule; normalize text before ASCII-only uppercasing and verify focused Vitest cases cover lowercase/mixed case, shared minimum/maximum and out-of-range lengths, digits/internal whitespace and non-ASCII input that general Unicode uppercasing could incorrectly accept.
* [x] 2.3 Implement pure import/export state transitions using the feature-local key helper; verify focused Vitest cases cover initial confirmation, clash-only override, rejected-file replacement, retained reusable drafts, same-attempt completion, dismissal reset and new selection resetting only file-specific state.
* [x] 2.4 Implement unknown-outcome reload/inspection-acknowledgment gates and document the host callback semantics beside their contract; verify reducer tests reject acknowledgment-before-reload, failed reload, success without acknowledgment, stale reload results, reselection bypass and automatic resubmission, while permitting one explicitly confirmed retry.

## 3\. Native file and download boundaries

* [x] 3.1 Implement native single-file selection and byte/readability preflight without parsing or MIME/extension rejection; verify adapter tests cover the inclusive shared limit and one byte over, empty readable input, unknown media, read failure, cancelled replacement, same-file reselection and stale reads after replacement/dismissal.
* [x] 3.2 Implement Blob/object-URL/anchor delivery using repository bytes and filename metadata; verify native-boundary tests preserve exact bytes/name, reject missing metadata without a clock fallback, remove anchors and release URLs on success/failure/disposal without revoking before handoff.
* [x] 3.3 Separate export acquisition from explicit delivery retry; verify deferred-repository/browser-double tests show a failed delivery retries the identical bytes/filename without another export call and that dismissal releases retained memory.

## 4\. Localized import interaction

* [x] 4.1 Add the approved import Root/Screen and feature translations using existing native design-system primitives; verify Testing Library interactions cover pick, confirm, invalid-file replacement, safe field/status fallback messages and absence of preview/manual matching controls.
* [x] 4.2 Wire explicit import actions with a synchronous in-flight guard and indeterminate progress; verify same-tick repeated actions and StrictMode rendering produce one repository call, pending Escape/scrim/close cannot dismiss, and idle dismissal clears the draft and restores focus.
* [x] 4.3 Wire clash-only override with retained file and the feature-local helper implementing the shared key rule; verify role-based tests show no override initially, invalid overrides block submit, and explicit valid retry sends the same bytes with the normalized alternative.
* [x] 4.4 Wire unknown-outcome recovery through the injected reload/review port; verify deferred callback tests retain the draft on failure, require successful reload plus explicit inspection/duplicate-risk acknowledgment, never infer absence and never replay import automatically.
* [x] 4.5 Wire successful Board completion exactly once, outside the transfer failure boundary; verify host callback errors do not reclassify a completed import as retryable and stale callbacks cannot resurrect a dismissed flow.

## 5\. Localized export and browser acceptance

* [x] 5.1 Add the approved export Root/Screen displaying the host-supplied board name and column/card/label counts without fetching them, and localized pending/failure/handoff feedback without navigation; verify role-based tests cover the supplied summary, one acquisition, blocking progress, delivery-only retry and feedback that does not promise disk persistence.
* [x] 5.2 Verify accessibility and designed responsive/theme/reduced-motion variants for both flows; use screen tests for labels/error associations, focus containment/return and keyboard operation, and inspect the actual approved layouts rather than creating new breakpoints or variants.
* [x] 5.3 Manually verify native picker/download handoff and object-URL cleanup on current desktop Chrome and Safari using an isolated non-production harness; record observed handoff/user-activation limitations without claiming disk-save proof or committing a runtime fake repository/route.
* [x] 5.4 Document the connect handoff next to the feature contracts: all-boards import/open-board export, real repository mapping, inspectable successful host list reload, success navigation and no automatic POST replay; verify every callback and definitive/unknown outcome is exercised by feature tests.

## 6\. Final integration checks

* [x] 6.1 Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run tokens:check`, `npm test` and `npm run build`; verify existing and new checks pass without skipped required feature tests or production showcase/fake-host leakage.
* [x] 6.2 Run `openspec validate web-import-export-ui --strict` and inspect the complete diff; verify localization additions are limited to the approved i18next/react-i18next dependencies/lockfile, typed bundled English common/transfer resources, core setup/test helpers and existing app provider wiring, with no HTTP/auth/generated DTOs, unrelated dependencies/providers, shared-store edits, persistent drafts, hard-coded user copy, remote translation loading, general form-translation framework or other scope expansion.

## Workflow follow-up

* Review and archive only after implementation tasks and applicable checks pass.
* `web-import-export-connect` supplies the real repository, live entry placement,
    inspectable host reload/navigation and local-backend verification.
* No commit or implementation is performed by creating this plan