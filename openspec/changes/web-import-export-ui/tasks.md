# Tasks

These are unchecked implementation tasks, not work completed by this plan.
Use `design.md` for the port/state boundaries and `proposal.md` for exact shared
references. Do not start live API integration or create runtime fake hosts.

## 1. Confirm implementation prerequisites

- [ ] 1.1 Verify the separately delivered react-i18next foundation provides typed keys/resources and the test provider; stop and report the missing prerequisite rather than adding packages/providers or hard-coded copy inside this chunk.
- [ ] 1.2 Inspect actual Figma Import & Export frames, variables and all required confirmation/clash/failure/unknown-outcome/progress/export and responsive states; verify compatibility with the approved no-preview/no-matching flow and obtain the user's resolution before coding any missing or conflicting visual state.

## 2. Feature contracts and pure interaction state

- [ ] 2.1 Add feature-local repository/browser ports and Root/Screen contracts using the existing shared Board type, immutable file bytes, export filename metadata and typed definitive/unknown import outcomes; verify typecheck and dependency checks show no browser/React/HTTP types in domain contracts, guessed DTOs or cross-feature imports.
- [ ] 2.2 Add a feature-local pure board-key normalizer/validator composed from existing core text helpers and `fieldLimits.boardKey`, following the referenced shared key rule; normalize text before ASCII-only uppercasing and verify focused Vitest cases cover lowercase/mixed case, shared minimum/maximum and out-of-range lengths, digits/internal whitespace and non-ASCII input that general Unicode uppercasing could incorrectly accept.
- [ ] 2.3 Implement pure import/export state transitions using the feature-local key helper; verify focused Vitest cases cover initial confirmation, clash-only override, rejected-file replacement, retained reusable drafts, same-attempt completion, dismissal reset and new selection resetting only file-specific state.
- [ ] 2.4 Implement unknown-outcome reload/inspection-acknowledgment gates and document the host callback semantics beside their contract; verify reducer tests reject acknowledgment-before-reload, failed reload, success without acknowledgment, stale reload results, reselection bypass and automatic resubmission, while permitting one explicitly confirmed retry.

## 3. Native file and download boundaries

- [ ] 3.1 Implement native single-file selection and byte/readability preflight without parsing or MIME/extension rejection; verify adapter tests cover the inclusive shared limit and one byte over, empty readable input, unknown media, read failure, cancelled replacement, same-file reselection and stale reads after replacement/dismissal.
- [ ] 3.2 Implement Blob/object-URL/anchor delivery using repository bytes and filename metadata; verify native-boundary tests preserve exact bytes/name, reject missing metadata without a clock fallback, remove anchors and release URLs on success/failure/disposal without revoking before handoff.
- [ ] 3.3 Separate export acquisition from explicit delivery retry; verify deferred-repository/browser-double tests show a failed delivery retries the identical bytes/filename without another export call and that dismissal releases retained memory.

## 4. Localized import interaction

- [ ] 4.1 Add the approved import Root/Screen and feature translations using existing native design-system primitives; verify Testing Library interactions cover pick, confirm, invalid-file replacement, safe field/status fallback messages and absence of preview/manual matching controls.
- [ ] 4.2 Wire explicit import actions with a synchronous in-flight guard and indeterminate progress; verify same-tick repeated actions and StrictMode rendering produce one repository call, pending Escape/scrim/close cannot dismiss, and idle dismissal clears the draft and restores focus.
- [ ] 4.3 Wire clash-only override with retained file and the feature-local helper implementing the shared key rule; verify role-based tests show no override initially, invalid overrides block submit, and explicit valid retry sends the same bytes with the normalized alternative.
- [ ] 4.4 Wire unknown-outcome recovery through the injected reload/review port; verify deferred callback tests retain the draft on failure, require successful reload plus explicit inspection/duplicate-risk acknowledgment, never infer absence and never replay import automatically.
- [ ] 4.5 Wire successful Board completion exactly once, outside the transfer failure boundary; verify host callback errors do not reclassify a completed import as retryable and stale callbacks cannot resurrect a dismissed flow.

## 5. Localized export and browser acceptance

- [ ] 5.1 Add the approved export Root/Screen and localized pending/failure/handoff feedback without navigation; verify role-based tests cover one acquisition, blocking progress, delivery-only retry and feedback that does not promise disk persistence.
- [ ] 5.2 Verify accessibility and designed responsive/theme/reduced-motion variants for both flows; use screen tests for labels/error associations, focus containment/return and keyboard operation, and inspect the actual approved layouts rather than creating new breakpoints or variants.
- [ ] 5.3 Manually verify native picker/download handoff and object-URL cleanup on supported current/previous Chrome, Edge, Firefox and Safari, including iOS Safari and Android Chrome, using an isolated non-production harness; record observed handoff/user-activation limitations without claiming disk-save proof or committing a runtime fake repository/route.
- [ ] 5.4 Document the connect handoff next to the feature contracts: all-boards import/open-board export, real repository mapping, inspectable successful host list reload, success navigation and no automatic POST replay; verify every callback and definitive/unknown outcome is exercised by feature tests.

## 6. Final integration checks

- [ ] 6.1 Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run tokens:check`, `npm test` and `npm run build`; verify existing and new checks pass without skipped required feature tests or production showcase/fake-host leakage.
- [ ] 6.2 Run `openspec validate web-import-export-ui --strict` and inspect the complete diff; verify no HTTP/auth/generated DTOs, global localization setup, new dependencies, shared-store edits, persistent drafts, hard-coded user copy or unrelated changes entered this UI chunk.

## Workflow follow-up

- Review and archive only after implementation tasks and applicable checks pass.
- `web-import-export-connect` supplies the real repository, live entry placement,
  inspectable host reload/navigation and local-backend verification.
- No commit or implementation is performed by creating this plan.
