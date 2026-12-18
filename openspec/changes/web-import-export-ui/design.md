# Design

## Context

See `proposal.md` for motivation and exact shared references.
The installed app already has Router/Query, Vitest/Testing Library, MSW and
formatting commands. Product feature directories are empty. Shared Board/text
types live in `src/core/domain`; native CSS components live in
`src/core/design-system`. Do not replace these with the skills' illustrative
Radix/Tailwind structure.

`Modal.tsx` already supports explicit variants, focus containment/return and
non-dismissible progress. The existing phone mode is below 780 CSS px; it is
not permission to invent a feature layout. Localization is not installed and
must arrive separately. Actual Figma inspection remains required before visual
implementation; a page catalog is not sufficient design evidence.

## Goals / Non-Goals

**Goals:** Make browser I/O replaceable, keep destructive POST uncertainty
explicit and make transfer interactions testable without networking or routes.
Separate export acquisition from browser delivery so retry preserves a snapshot.

**Non-Goals:** A generated API model, HTTP adapter, fake endpoint, runtime fake
repository, app route, cache integration, JSON validator, preview/matching
workflow, localization bootstrap or new UI toolkit.

## Decisions

### 1. Feature-local ports and composition (D1, D8, D10)

Use `src/features/import-export` with independent domain contracts, native file
adapters, presentation components/view-model hooks and colocated tests.
Named Root components wire injected dependencies; Screens receive state/actions.
Keep the domain contracts independent of React, browser File, generated DTOs
and HTTP.

The feature repository accepts a selected-file payload (name plus immutable
bytes) and an optional normalized key override, and returns a typed import
outcome carrying either the existing shared Board, definitive rejection, or
unknown outcome. Export accepts a Board ID and returns complete bytes plus a
suggested filename or a typed failure. These are local ports, not guessed wire
request/response schemas.

Failures carry only presentation-safe categories and, when needed, known/unknown
code, status and field-code metadata. Do not retain/display raw exception
messages, backend details or user data in diagnostics. A future adapter must
classify uncertainty conservatively: a lost response, failed success decoding
or unclassified thrown import error cannot be called a definitive rejection.
There is no HTTP or generated type import in this chunk.

Root host callbacks provide successful import completion and asynchronous
board-list reload/review for uncertain outcomes. The host owns where that list
can be inspected and eventual navigation. Resolve reload only after successful
fresh loading, not after queueing an invalidation. The separate acknowledgment
explicitly attests to inspection and duplicate risk; a resolved reload alone
never enables retry. The connect chunk must make the refreshed list inspectable
while preserving the feature draft; this chunk tests that port with a double.

Keep repository doubles in tests only. Do not wire one into the app to create
a demo product flow. This follows the explicitly approved UI-only breakdown,
not the generic skill advice to build feature tests around MSW: there is no
network boundary to intercept yet.

**Alternative rejected:** early HTTP/MSW integration or cross-feature imports
would invent a backend/host contract and collapse the connect boundary.

### 2. Import state and native file boundary (D2-D6)

Model mutually exclusive selection/reading, confirmation, importing, definitive
failure and unknown-outcome recovery states. Keep the File handle/browser reads
outside the pure reducer; state owns the selected payload, override draft and
safe messages. This is operation-local data, not a second server-state cache.

Use a native single-file input without a hard MIME/extension filter. Check
`File.size` against the shared inclusive 5,242,880-byte file cap before allocating
an ArrayBuffer, then read bytes to prove readability. Reuse the resulting bytes;
do not decode JSON or reject an empty but readable file locally. The repository
owns format/content rejection. The larger multipart-envelope rule belongs to
the future transport adapter, not local file validation.

Picker cancellation changes nothing. Reset the native input's value after a
selection event so selecting the same file can be observed again. A new accepted
selection resets previous file-specific errors and override state, but cannot
clear the reload/acknowledgment gate of an unresolved unknown attempt.
Tag reads with a session/selection generation so late results from replacement
or dismissal cannot restore obsolete state.

Invoke import only from an explicit confirmation action, not an effect.
Acquire a synchronous in-flight guard before awaiting, since reducer updates
alone do not prevent same-tick duplicate actions. Release it exactly once when
the corresponding attempt settles. Do not automatically retry through Query
or any other retry mechanism.

A reported key clash enables the override field and a feature-local pure key
normalizer/validator; never generate an override or prompt for it preemptively.
The existing core provides generic text helpers and field limits, not a
board-key validator. Compose the helper from `normalizeText`, `codePointLength`,
`hasValidCharacters` and `fieldLimits.boardKey`, applying the referenced
`domain-board` "Board key format" rule. Normalize text first, then uppercase only
ASCII `a`-`z` before validating the key. Do not use general Unicode uppercasing,
which can turn disallowed non-ASCII input into allowed ASCII letters. Keep this
helper inside the feature; no new shared-core capability is needed.
Retain the file for a recoverable rejection. Mark invalid/unreadable payloads
as requiring replacement instead of exposing an immediately repeatable submit.

**Alternative rejected:** parsing/previewing adds a second content authority;
effect-driven submission is vulnerable to remount/StrictMode replay.

### 3. Unknown-outcome recovery (D7)

Record a per-attempt unknown-outcome state with the unchanged payload/key.
It exposes manual reload, reload failure, successful reload and explicit
inspection/risk acknowledgment. Only successful reload followed by acknowledgment
and a separate confirm action can start another import. A new unknown attempt
resets those gates; an old reload result cannot authorize a newer attempt.
Reselecting a file within that flow cannot bypass recovery.

The reload/review port never mutates the selected file or declares the prior
import absent. Tests supply a deferred callback and explicitly simulate both
reload failure and success. Test that success without acknowledgment causes no
import, and that acknowledgment without successful reload cannot unlock it.

No automatic inference from key/name matching is safe: the first import may
already exist, list presentation may change and there is no idempotency key.
User-initiated retry may still duplicate a board; localized copy must say so.
Intentional idle dismissal clears the draft as agreed, rather than persisting
it in local/session storage.

**Alternative rejected:** immediate POST replay or treating a list reload as
proof of rollback would violate the shared lost-response rule.

### 4. Export acquisition and browser delivery (D5, D9)

Separate repository acquisition from native delivery. Retain the successful
byte buffer and suggested filename in operation-local memory. Do not build
JSON, use a client clock, impose the import cap on exports or re-fetch merely
because delivery failed.

The browser adapter creates a Blob and object URL, invokes a temporary download
anchor and removes the anchor on success/failure. Validate that required filename
metadata exists; missing metadata is a safe failure, not permission to fabricate
a name. Preserve the repository's shared-format filename semantics.

Do not revoke the URL before the browser can consume it. Choose and verify the
cleanup point against supported browsers; release URLs on all terminal/disposal
paths and release retained bytes on dismissal/success. Catchable handoff failure
keeps bytes/metadata for an explicit delivery-only retry. Such retry runs inside
the user's action, which also handles browsers needing fresh user activation
after asynchronous acquisition.

Browser APIs cannot prove that the user accepted a save prompt or that bytes
reached disk, and some blocked downloads are not observable. Feedback describes
handoff/availability rather than a guaranteed saved file. Do not promise
cancellation or persistent file handles.

**Alternative rejected:** File System Access would narrow browser support;
re-exporting on delivery retry would change the snapshot unnecessarily.

### 5. Presentation, lifecycle and accessibility (D5, D11, D12)

Before visual code, inspect actual Import & Export Figma frames and all needed
error/recovery/progress/responsive variants. The catalog's preview/matching
entries conflict with this simple flow if treated as requirements; stop on an
actual conflict instead of silently implementing them or approximating new UI.
Use existing primitives/tokens and explicit overlay layout variants.

Use the separately delivered react-i18next setup, typed feature resources and
localized safe error/field-code mapping. No app-wide provider/dependency is added
here and no raw backend message is a translation fallback.

Use Modal's progress mode during repository transfer: no close/action controls,
no Escape/scrim dismissal, indeterminate status and focus containment. Outside
pending transfer, normal dismissal clears state and restores trigger focus.
Do not claim that route unmount undoes a request: ignore late UI effects but
preserve uncertainty semantics for the future host. Isolate the success callback
from the repository catch boundary so a host-navigation exception cannot turn a
known successful import into a retryable transfer failure.

File input, errors, key entry, confirmations and progress require accessible
names/relationships and keyboard operation. Reuse reduced-motion behavior.
No new breakpoint or bespoke interaction variant is inferred from sample frames.

**Alternative rejected:** bootstrapping translations or inventing missing
Figma variants inside the feature hides unresolved shared prerequisites.

### 6. Verification

Use existing Vitest for pure transition/normalization cases and Testing Library
for role-driven screen/feature tests with hand-written deferred repository and
browser-port doubles. Exercise the real native adapter separately with mocked
browser primitives; do not mock project modules to bypass feature behavior.

Cover key normalization with lowercase/mixed-case input, shared minimum/maximum
length boundaries and out-of-range lengths, invalid digits/internal whitespace,
and non-ASCII input that general Unicode uppercasing could turn into ASCII.
Cover byte-limit boundaries/read rejection/cancel/stale reads, clash override,
same-tick duplicate submit, progress dismissal, safe unknown-code feedback,
unknown-outcome reload/ack ordering and failed delivery reusing bytes. Verify
resource cleanup on both successful and failing adapter paths and one host
success callback. No live backend or new E2E tooling is required for this chunk.

Real browser file-picker/download behavior is not proved by JSDOM. During
implementation, manually verify current/previous Chrome, Edge, Firefox and
Safari, including iOS Safari and Android Chrome, using an isolated harness rather
than a committed fake route. Record handoff limitations honestly. Live transfer
and host integration are verified later by the connect chunk.

## Risks / Trade-offs

- [Unknown outcomes cannot be deduplicated] -> No automatic POST replay; successful
  host reload plus explicit inspection/risk acknowledgment gates manual retry.
- [Host review is not wired yet] -> Require the asynchronous reload/review
  contract and deferred-port tests now; connect owns an inspectable list and
  must not replace reload completion with cache invalidation scheduling.
- [Download behavior differs by browser] -> Native broadly supported APIs,
  explicit delivery retry using cached bytes and manual browser verification;
  no disk-save guarantee.
- [Complete export can use substantial memory] -> Release buffers/URLs promptly;
  do not invent a cap or claim streaming is implemented.
- [Localization and Figma are unavailable prerequisites today] -> Complete the
  plan, but stop the dependent implementation rather than hide a setup/design
  decision inside this feature.

## Migration Plan

This is additive feature work behind injected ports with no live app hosting.
No database migration, API change or production data conversion is needed.
After prerequisites are met, implement/test the isolated feature, then let
`web-import-export-connect` supply the real repository, entry placement,
reload/review UI and navigation. Rollback removes the unused feature without
changing server data; it cannot reverse a later completed real import.
