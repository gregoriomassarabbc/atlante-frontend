# Decisions: web-import-export-ui

The user authorized proceeding with the previously discussed frontend
import/export plan directly in the backend session on 2026-12-18:
"for the frontend import/export, please go ahead".
The choices below consolidate the coordinated interview; no implementation is
authorized by this planning document.

## Summary

Plan isolated web import/export UI and native browser file handling against an
injected feature repository, using test doubles rather than a fake API.
Import uses pick, confirm and one blocking operation, with conservative recovery
when the outcome is unknown. Actual HTTP, hosting and navigation belong to the
later connect chunk.

The user subsequently approved revising all five planning artifacts to include
the bounded English-only localization foundation below. This approval covers
planning revisions only; implementation remains paused.

## Decisions

### D1 - Entry points and composition
- **Question**: Where will import and export be offered?
- **Decision**: Import from all boards; export from an open board's context.
  Deliver callback-driven feature roots now; app hosting/navigation later.
- **Alternatives**: Both actions in the board list; integrate live hosts now.
- **Why**: Separate reusable feature UI from unfinished hosts.
- **Depends on**: -

### D2 - Import flow
- **Question**: Does import need a preview or label-matching workflow?
- **Decision**: Pick one file, confirm, then one blocking import. No content
  preview or manual label matching; reuse remains backend-owned shared behavior.
- **Alternatives**: Parse and preview the board; add manual label matching.
- **Why**: Keep the UI aligned with the agreed single-operation scope.
- **Depends on**: D1

### D3 - File picker and preflight
- **Question**: How is a file chosen and checked locally?
- **Decision**: Native single-file picker, no drag/drop or File System Access
  dependency. Preflight checks exact shared byte limit and readability only.
  No JSON/domain parsing or MIME/extension rejection. Cancelling replacement
  keeps the existing selection.
- **Alternatives**: Drop zone; content parser/preview; persistent filesystem handle.
- **Why**: Portable browser behavior without duplicating backend validation.
- **Depends on**: D2

### D4 - Key conflict
- **Question**: When is an alternate board key requested?
- **Decision**: Show key override only after a reported key clash. Retain the
  selected file and use shared key normalization/validation for explicit retry.
- **Alternatives**: Always ask for a key; generate a new key automatically.
- **Why**: Preserve backend authority and avoid inventing a product default.
- **Depends on**: D2, D3

### D5 - Progress and dismissal
- **Question**: What happens while an operation is pending?
- **Decision**: Indeterminate blocking progress prevents close, Escape, scrim
  dismissal and repeated submission. Outside pending, dismissal clears the
  draft and restores focus.
- **Alternatives**: Allow cancellation/close; fabricate percentage progress.
- **Why**: Closing the UI must not imply a blocking operation was undone.
- **Depends on**: D2

### D6 - Definitive failures
- **Question**: Which inputs remain available after rejection?
- **Decision**: Retain reusable file/key on definitive operation rejection.
  Invalid or unreadable files require replacement rather than repeated submit.
  Display localized safe error categories, never backend detail text.
- **Alternatives**: Clear every failure; retain invalid files as immediately retryable.
- **Why**: Avoid repeated selection for recoverable problems without looping on
  known-bad files.
- **Depends on**: D3, D4

### D7 - Unknown import outcome
- **Question**: How can a user retry after a response was lost?
- **Decision**: Preserve the draft, never automatically repeat import. Require a
  successful host board-list reload, user inspection and explicit acknowledgment
  of duplicate risk before a manual retry. Reload failure keeps retry blocked;
  reload success does not prove that the import was not applied.
- **Alternatives**: Retry immediately; infer absence from the refreshed list;
  discard the draft and require re-selection.
- **Why**: The shared API has no idempotency key and may already have committed.
- **Depends on**: D5, D6

### D8 - Success callback
- **Question**: Who navigates after successful import?
- **Decision**: Return the imported shared `Board` through a success callback,
  close the flow and let the future host navigate. Export stays at its origin.
- **Alternatives**: Feature-owned navigation; navigate to all boards after export.
- **Why**: Maintain feature boundaries and postpone live app integration.
- **Depends on**: D1

### D9 - Export download delivery
- **Question**: How is export delivered and retried?
- **Decision**: Repository supplies complete bytes and suggested filename
  metadata. Use Blob/object URL plus a download anchor; report browser handoff,
  not guaranteed disk save. Retry delivery with retained bytes, without
  refetching. No client-clock filename fallback or persistent handles.
- **Alternatives**: File System Access; fetch again for every delivery retry;
  synthesize a filename from the client clock.
- **Why**: Broad browser support and preservation of the exported snapshot.
- **Depends on**: D1, D5

### D13 - Export summary
- **Question**: How does the export screen obtain its designed board summary?
- **Decision**: The host supplies the board name and counts of columns, cards
  and labels alongside the board identity. The feature displays that summary
  without fetching it or performing navigation.
- **Alternatives**: Omit the summary; wait for a different design.
- **Why**: Preserve the Figma summary without inventing a data source.
- **Depends on**: D1, D9

### D10 - Architecture and tests
- **Question**: Which layer owns behavior before a real backend exists?
- **Decision**: Feature-local repository contract, Root/Screen composition,
  reducer/view-model logic and native file adapter. Reuse shared `Board`,
  existing text utilities and native CSS design-system components.
  Vitest/Testing Library use hand-written repository doubles and browser-boundary
  fakes. No HTTP, runtime fake API, production fake repository or guessed DTO.
- **Alternatives**: Fake endpoints; early generated-client wiring; cross-feature imports.
- **Why**: The breakdown explicitly separates UI and connect work.
- **Depends on**: D1-D9

### D11 - Localization foundation
- **Question**: Should this feature bootstrap app-wide localization?
- **Decision**: This change first delivers minimal typed i18next/react-i18next
  infrastructure under `src/core/i18n`, bundled English `common` and
  `import-export` resources, initialization/provider wiring in the existing
  `src/App.tsx`, and an isolated test provider. Localized transfer UI follows.
  English is the active and fallback language. Only i18next/react-i18next,
  their lockfile changes and the necessary core/app wiring are added.
- **Alternatives**: Keep localization as a separately delivered prerequisite;
  ship hard-coded copy.
- **Why**: Explicitly include the missing foundation without hiding shared
  setup inside a feature or expanding localization beyond transfer needs.
- **Depends on**: D6, D10

### D12 - Design gate and scope
- **Question**: Can missing visual states be approximated during implementation?
- **Decision**: No. Inspect actual Figma states/variants before visual work and
  stop on missing designs or conflicts. Planning may record this gate now.
  No analytics, services, persistence or real API integration.
- **Alternatives**: Approximate from memory; implement preview/matching merely
  because the Figma page catalog mentions them.
- **Why**: Repository visual-design policy remains authoritative.
- **Depends on**: D2, D5, D10

### D14 - Transfer layout breakpoint
- **Decision**: The transfer view is full-screen below 760 CSS px and a side
  sheet at 760 CSS px and above. This applies to the transfer feature only.
- **Why**: The 390 px and 760 px Figma examples use different layouts; the
  existing shared 780 px breakpoint does not match the latter.

### D15 - Browser support
- **Decision**: Support current desktop Chrome and Safari only.
- **Why**: The user narrowed compatibility for this bootcamp project.

## Facts

- The local root is this frontend and the configured schema is careful-planning;
  shared specs are referenced rather than copied. Source: `openspec/config.yaml`.
- UI chunk 23 owns file selection/download, repository interface, progress and
  errors against doubles. Connect chunk 40 owns HTTP, live hosting and navigation.
  Source: shared `docs/breakdown/chunks/23-web-import-export-ui.md` and
  `40-web-import-export-connect.md`.
- The existing app already has TanStack Router/Query, Vitest, Testing Library,
  MSW and formatting scripts. react-i18next, Radix and Tailwind are not installed.
  Some scaffold-state prose is outdated. Source: `package.json`.
- Shared models are in `src/core/domain/models.ts`; visual primitives are in
  `src/core/design-system`, not the skills' illustrative `core/ui`.
  Source: those files and `openspec/specs/frontend-foundation/spec.md`.
- Existing Modal supports progress focus/dismissal behavior and explicit layout
  variants. Source: `src/core/design-system/Modal.tsx`,
  `openspec/specs/design-system/spec.md`.
- Exact import cap, server-owned format/content validation, automatic label
  reuse and export filename semantics are already settled in
  `board-export-format`; POST unknown-outcome behavior is settled in
  `api-conventions` "Retries after a lost response".

## Out of scope

- Backend calls, generated DTOs, networking/auth, live route hosting/navigation,
  server cache integration and production fake backends.
- JSON parsing/domain validation of imports, manual label matching, board preview,
  file dropping, percentage progress, async jobs and cancellation guarantees.
- File System Access, persistent file handles, offline drafts, analytics or
  third-party services.
- Locale detection or persistence, a language picker, additional languages,
  remote translation loading, broad conversion of existing shell/showcase copy,
  a general form-translation framework or unrelated dependencies.
- Application implementation or commits during this planning workflow.

## Deferred

- Inspect/confirm relevant actual Figma frames and missing/conflicting states
  before visual implementation; do not silently restore preview/matching.
- Real repository mapping, host reload/navigation and local-backend verification
  belong to `web-import-export-connect`, not this UI chunk.
