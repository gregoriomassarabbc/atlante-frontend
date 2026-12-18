# Proposal

## Why

The web design system exists, but import/export has no feature UI or browser file
boundary. Build that isolated flow now so the later connect chunk can supply the
real repository without redesigning progress, recovery and download handling.

## What Changes

- First establish a minimal typed i18next/react-i18next foundation, bundled
  English common/transfer resources, app provider wiring and an isolated test
  provider so the transfer UI can use localized copy.
- Add a feature-local repository contract and callback-driven import/export
  roots/screens using existing shared models and design-system primitives.
- Pick one file with native browser input, check size/readability only, confirm
  import and show blocking indeterminate progress.
- Expose alternate-key entry only after a clash; distinguish definitive
  rejection from an unknown import outcome and gate manual retry accordingly.
- Deliver repository-provided bytes/filename through Blob/object URL plus an
  anchor, with reusable bytes for delivery retry and honest handoff feedback.
- Display the designed export summary using the host-supplied board name and
  column, card and label counts; do not fetch the summary in the feature.
- Add pure, screen and feature tests against repository/browser doubles; no
  fake API, production test repository, HTTP mapping or live host routes.
- Complete this change's localization foundation before localized feature UI;
  keep actual Figma inspection and resolution an explicit visual-work gate.

## Capabilities

### New Capabilities

- `web-import-export`: web picker/download behavior, feature interaction state,
  safe retry/dismissal, host/repository handoff and the minimal typed localization
  foundation needed to deliver those flows.

### Modified Capabilities

None. Reuse the existing `design-system`, `frontend-foundation`,
`core-domain-models` and `text-field-utilities` contracts without changing them.

## Shared requirements implemented or depended on

Shared behavior remains in `atlante-shared-specs`; only browser-specific
obligations are specified locally.

| Spec | Exact requirement names |
|---|---|
| `board-export-format` | Export file identifies its format and version; Export file contains the complete board; Exported cards; Export file has no identifiers or positions; Export download; Import upload; Import size limits; Import item limits; Import is all or nothing; Unreadable or unsupported files; Import validates every rule of the domain; Missing and wrong-typed values in the file; Card numbers in the file; Card labels must be declared in the file; Labels are reused by name on import; Imported board key and clashes; Imported board structure; Imported data gets new identity and times |
| `api-conventions` | Retries after a lost response; Generated OpenAPI is authoritative for wire shape; Same-origin only; Unknown fields are ignored |
| `api-errors` | Error text is for developers only; Clients handle unknown error codes by status; Field errors identify the field and rule; Field error codes; Limit errors carry the limit; Uniqueness clashes are conflicts |
| `domain-board` | Board key format; Board key is unique among a user's existing boards |
| `text-length` | Text is normalized before validation; Length is counted in Unicode code points; Invalid characters are rejected; Clients validate with the same rule |

File-format/content rules above are dependencies of the future real repository,
not a mandate for this UI to parse JSON or duplicate backend validation.

## Impact

Add feature code/tests under `src/features/import-export`. As an explicit bounded
foundation addition, add i18next and react-i18next to the package manifest/lockfile,
typed setup and test helpers under `src/core/i18n`, bundled English resources at
`src/core/i18n/locales/en/{common,import-export}.json`, and initialization/provider
wiring in the existing `src/App.tsx`. Core never imports feature code.
Reuse native CSS primitives under `src/core/design-system` and pure text helpers
under `src/core/domain`. No other dependency, provider or backend contract is added.

English is the active and fallback language. Locale detection/persistence,
language selection, extra locales, remote loading/services, broad conversion
of existing shell/showcase copy and a general form-translation framework remain
out of scope.

Entry contracts target import from all boards and export from an open board's
context; actual placement and navigation are delivered in
`web-import-export-connect`. This refines that chunk's generic board-list hosting
note without editing the shared repository.

There are no existing product flows to break. Planning does not implement any
code. Visual implementation is gated on actual Figma inspection and completion
of this change's localization foundation. Manual native-browser acceptance
remains required; live transfer verification belongs to the connect chunk.
