# web-import-export Specification

## Purpose

Defines the web file-selection, transfer interaction and browser-download
behavior independently of later live API integration and application hosting.

## Requirements

### Requirement: Transfer flows expose host-owned entry and completion
Web import SHALL expose an all-boards entry contract and return the imported shared Board to its host on success. Export SHALL accept the open board's identity and host-supplied name and column, card and label counts, display those values in its summary without fetching them, and leave the user at that context. These flows SHALL work against an injected repository without requiring live routes or HTTP.

#### Scenario: Export summary is displayed
- **WHEN** the host opens export with a board name and counts
- **THEN** the feature displays those supplied values without fetching summary data

#### Scenario: Import succeeds
- **WHEN** the repository returns an imported Board
- **THEN** the feature calls the host's success callback once with that Board and closes without performing its own navigation

#### Scenario: Export completes
- **WHEN** export bytes are handed to the browser
- **THEN** the feature does not navigate away from the originating board

### Requirement: Import uses native single-file selection and limited preflight
The web flow SHALL select one file through a native picker and check only readability and `board-export-format` "Import size limits" locally. It SHALL NOT reject content based on filename extension or MIME, parse its JSON, preview its board or offer manual label matching.

#### Scenario: Replacement picker is cancelled
- **WHEN** a user cancels the native picker after already selecting a usable file
- **THEN** the previous selection remains available for confirmation

#### Scenario: Boundary file and unknown media
- **WHEN** a readable file at the shared byte limit has an unfamiliar extension or MIME
- **THEN** it remains selectable for confirmation without a local format verdict

#### Scenario: Oversized or unreadable file
- **WHEN** a selected file exceeds the shared limit or cannot be read
- **THEN** a localized safe error is shown, no repository import occurs and a usable replacement is required

### Requirement: Confirmed import starts exactly one blocking operation
After usable selection, web import SHALL require explicit confirmation before invoking the repository. Pending transfer SHALL show indeterminate progress, prevent repeated submission and block close, Escape and scrim dismissal. It SHALL NOT claim that dismissing or unmounting cancels a server operation.

#### Scenario: Confirm is activated repeatedly
- **WHEN** a confirmed import remains unresolved and the user activates confirmation again
- **THEN** exactly one repository operation is in flight and the draft remains unavailable for editing

#### Scenario: Close is attempted during transfer
- **WHEN** a transfer is pending and the user presses Escape or clicks the scrim
- **THEN** progress remains open with modal focus containment and no close action

### Requirement: Key override follows a reported clash
Web import SHALL offer key override only after the repository reports `board-export-format` "Imported board key and clashes". It SHALL retain the file, validate the override through `domain-board` "Board key format" and the referenced shared text rules, and send an override only on explicit resubmission.

#### Scenario: First confirmation
- **WHEN** a file is first confirmed without a reported key clash
- **THEN** import does not require or generate an alternate key

#### Scenario: User corrects a clashing key
- **WHEN** the repository rejects a clash and the user supplies a valid alternative
- **THEN** the same selected file can be explicitly retried with the normalized alternative

#### Scenario: Alternative is invalid
- **WHEN** an entered override fails the shared key rule
- **THEN** the localized field error prevents repository submission

### Requirement: Definitive failures preserve reusable input safely
After a definitive import rejection, web UI SHALL retain reusable file/key input and display localized safe feedback. A file rejected as invalid or unreadable SHALL require replacement. Backend titles, details and raw exception text SHALL NOT become user-visible copy, following `api-errors` "Error text is for developers only" and "Clients handle unknown error codes by status".

#### Scenario: Invalid export is rejected
- **WHEN** the repository reports the shared invalid-file outcome
- **THEN** the UI shows the generic localized file error without a parser cause and disables retry of that file

#### Scenario: Unrecognized error code
- **WHEN** a definitive rejection contains an unknown code with a recognized status
- **THEN** feedback uses the localized status fallback rather than raw backend text

### Requirement: Unknown import outcomes require deliberate recovery
For `api-conventions` "Retries after a lost response", web UI SHALL preserve the draft and never automatically repeat import. Manual retry SHALL remain blocked until a host board-list reload succeeds and the user inspects the refreshed list and explicitly acknowledges duplicate risk. Reload success SHALL NOT be treated as proof that no board was created.

#### Scenario: Response is lost
- **WHEN** import may have committed but its result is unknown
- **THEN** the UI enters recovery instead of replaying the repository call

#### Scenario: Reload fails
- **WHEN** the recovery reload fails
- **THEN** the draft is retained and manual import retry remains blocked

#### Scenario: Reload succeeds
- **WHEN** the list reload succeeds but the user has not acknowledged inspection and duplicate risk
- **THEN** import retry remains blocked and no repository call occurs automatically

#### Scenario: User elects to retry
- **WHEN** a successful reload is followed by the user's explicit inspection/risk acknowledgment and manual confirmation
- **THEN** one new import is allowed, without a claim that the first attempt was rolled back

### Requirement: Export delivery preserves repository snapshot and metadata
Web export SHALL hand complete repository-supplied bytes to the browser with the filename supplied under `board-export-format` "Export download". It SHALL NOT recreate content, invent a client-clock filename, impose a new export cap or require persistent filesystem access. Feedback SHALL distinguish browser handoff from guaranteed disk persistence.

#### Scenario: Repository provides a download
- **WHEN** complete export bytes and filename metadata arrive
- **THEN** the browser receives those bytes and the supplied suggested filename without an import-size cap

#### Scenario: Browser accepts handoff
- **WHEN** the browser download mechanism has been invoked successfully
- **THEN** feedback does not claim that a file was certainly saved to disk

### Requirement: Failed download delivery reuses received bytes
If browser delivery fails after export bytes arrive, web UI SHALL retain that snapshot for explicit delivery retry without refetching from the repository. Temporary browser resources SHALL be released after use or dismissal; filesystem handles and drafts SHALL NOT be persisted.

#### Scenario: Download handoff fails
- **WHEN** the browser adapter cannot hand off already-fetched export bytes
- **THEN** retry invokes browser delivery with the same bytes and filename, not another export request

#### Scenario: Flow is dismissed
- **WHEN** an idle export flow is dismissed after receiving bytes
- **THEN** retained bytes and temporary browser resources are released

### Requirement: Idle dismissal clears draft and restores focus
Outside pending transfer, web flows SHALL support the existing design-system dismissal behavior, clear their draft and restore focus to the initiating control. Pending work SHALL NOT later resurrect a dismissed or replaced flow.

#### Scenario: Import is dismissed before submission
- **WHEN** the user dismisses an idle import confirmation or error
- **THEN** file/key/recovery state is cleared and focus returns to the trigger

#### Scenario: Stale local read finishes
- **WHEN** file reading completes after its flow was dismissed or its file replaced
- **THEN** the stale result does not restore the old selection or trigger import

### Requirement: Feature delivery respects localization and visual prerequisites
This change SHALL first deliver typed i18next/react-i18next setup, bundled English common/transfer resources, app initialization/provider wiring and an isolated test provider. Transfer UI SHALL use this foundation and existing native design-system behavior. English SHALL be the active and fallback language. Visual work SHALL first inspect approved Figma states and stop on missing states or conflicts with the confirmed simple flow.

#### Scenario: Localization scope stays bounded
- **WHEN** this change adds localization infrastructure and copy
- **THEN** it adds no locale detection/persistence, language picker, additional languages, remote loading, broad shell/showcase copy conversion or general form-translation framework

#### Scenario: Transfer text is rendered
- **WHEN** transfer UI renders visible copy, accessible labels or safe error feedback
- **THEN** that text comes from typed English common/transfer resources through the initialized provider rather than hard-coded copy or raw backend messages

#### Scenario: Translation key does not exist
- **WHEN** application or test code uses a translation key absent from the bundled typed resources
- **THEN** the typecheck gate rejects that key

#### Scenario: Translation tests are isolated
- **WHEN** separate component tests initialize their translation providers
- **THEN** each uses a fresh initialized instance without leaking resource or language changes to another test

#### Scenario: Translation network is unavailable
- **WHEN** the app initializes or transfer tests run without a translation service
- **THEN** bundled resources provide English active/fallback translations without translation network requests

#### Scenario: Visual prerequisite is missing
- **WHEN** the required Figma state is missing or contradictory
- **THEN** implementation reports that specific blocker rather than inventing an approximate design or adding preview/matching behavior
