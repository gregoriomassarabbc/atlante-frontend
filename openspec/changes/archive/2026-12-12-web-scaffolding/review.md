# Artifact review (light): web-scaffolding

**Verdict:** Ready
**Reviewed:** 2026-12-12, schema `careful-planning`, repo kind `code`

The counts below describe the original findings. All four are now applied; no blockers, majors, or minors remain open.

| Pass | Blocker | Major | Minor |
|---|---|---|---|
| Testability | 0 | 1 | 0 |
| Security | 0 | 0 | 0 |
| Hidden assumptions | 0 | 0 | 0 |
| Design contract | 2 | 1 | 0 |

## Findings

### D1: Responsive scenarios and tasks contradict the settled width thresholds
**Severity:** blocker · **Status:** applied with edits
**Location:** `specs/responsive-app-shell/spec.md` > Phone landscape; `tasks.md` > 4.1 and 4.3
**Current text:** "the shell SHALL retain the phone layout with bottom navigation and a compact header"

Task 4.1 says "verify representative 390x780 and 780x390 layouts"; task 4.3 says "verify representative 760x1200 portrait and 1200x760 landscape layouts".

**Failure scenario:** At exactly 780x390, the phone scenario requires bottom navigation while the tablet requirement and settled decision D8 require a compact sidebar. Task 4.3 additionally tests a 760px-wide viewport as a browser-width shell even though the agreed rule assigns it to phone mode. Implementers or tests following different artifacts will disagree.

**Fix:** Replace the phone-landscape scenario with:

> #### Scenario: Landscape at the tablet threshold
> - **WHEN** the viewport is exactly 780px wide and 390px tall
> - **THEN** the shell SHALL show compact sidebar navigation, because navigation mode follows viewport width rather than device family or orientation

Move this scenario under Tablet application navigation. Replace the browser-landscape scenario's approximate dimensions with exactly 1200x760. Add:

> #### Scenario: Narrow browser portrait
> - **WHEN** the viewport is exactly 760px wide and 1200px tall
> - **THEN** the shell SHALL show the phone compact header and bottom navigation

Place that scenario under Phone application navigation. Replace tasks 4.1-4.3 with:

> - [ ] 4.1 Add the phone shell with compact header and bottom navigation through 779px and verify 390x780, 760x1200, and the 779px upper boundary.
> - [ ] 4.2 Add the compact 72px sidebar shell from 780px through 1199px and verify 780x390, 834x940, 940x834, and the 1199px upper boundary.
> - [ ] 4.3 Add the browser-width workspace shell with full sidebar and main area from 1200px and verify 1200x760 and a wider viewport.

These edits preserve D8; they do not redefine its breakpoints.

**Resolution:** Updated the responsive scenarios and tasks to width-only modes, including exact 779px, 780px, 1199px, and 1200px boundaries. Corrected the 780x390 and 760x1200 reference modes and carried them into proposal and design. Added inert-child-content checks instead of board-screen behavior.

### D2: Acceptance requirements demand excluded feature and HTTP integration
**Severity:** blocker · **Status:** applied with edits
**Location:** `specs/text-field-utilities/spec.md` > Field limits are shared and authoritative in the client; `specs/frontend-foundation/spec.md` > Typed route and server-state setup; `specs/responsive-app-shell/spec.md` > Theme and visual state compatibility
**Current text:** "The web SHALL provide shared limits for normalized text fields and SHALL block a request before send when client validation determines that a limit or required-field rule is violated. Backend validation SHALL remain authoritative."

The backend-error scenario says "the web SHALL surface the validation outcome for that field without changing or truncating the text". The foundation scenario says "the route SHALL load its data through the server-state setup". The shell requirement says it "SHALL preserve the designed loading, empty, error, and populated states of future screens".

**Failure scenario:** An implementer cannot demonstrate request blocking or backend field-error rendering with only types and pure helpers. They must add forms, a submission path, error mapping, or test an invented integration; real route data loading and future product-screen states create the same pressure. All are expressly excluded by settled decisions and the design non-goals, so either acceptance remains unmet or implementation expands into unapproved work.

**Fix:** Replace the field-limits requirement and its request/backend scenarios with:

> ### Requirement: Pure text utilities and shared limits
> The web SHALL expose pure normalization, character-validation, code-point-counting helpers, and shared field-limit constants referencing the Atlante shared specifications. Helpers SHALL accept text and field mode and return results without HTTP, form, authentication, or backend-error dependencies. This change does not wire submission blocking or backend validation messages; those remain obligations of later feature/API changes.
>
> #### Scenario: Invalid text is reported without submission
> - **WHEN** a character-validation helper receives text invalid for its field mode under `text-length` > `Invalid characters are rejected`
> - **THEN** it SHALL return an invalid result without making a network request
>
> #### Scenario: Shared limits are available
> - **WHEN** a consumer reads a supported field's limit constants
> - **THEN** they SHALL match the limits in that field's referenced shared requirement

Replace the foundation's two data-loading scenarios with:

> #### Scenario: Router and query provider composition
> - **WHEN** a test-only route uses a deterministic query fixture through the configured router context and QueryClientProvider
> - **THEN** its loader and consumer SHALL use the same QueryClient, without requiring a product route or backend endpoint
>
> #### Scenario: Fresh application cache
> - **WHEN** a new application instance is created after a previous instance cached fixture data
> - **THEN** its QueryClient SHALL start without that cached data and SHALL NOT restore it from persistent browser storage

Replace the future-screen clause with:

> The shell SHALL accept child content without implementing product loading, empty, error, or populated screens. Shell verification SHALL use inert test content; feature-specific Figma state rendering is deferred to the corresponding feature changes.

Carry these scope limits into design verification and tasks 2.3-2.4, 3.3-3.4, and 6.2. Keep MSW exercise 5.2 test-only, with a synthetic fixture explicitly not presented as an Atlante DTO contract. Do not introduce application HTTP or field-specific business validators.

**Resolution:** Replaced submission/backend-error acceptance with pure helper results and access to shared limits, without adding field-specific validators. Router/query checks use deterministic test fixtures and a fresh application cache. Shell checks use inert child content; MSW uses a synthetic test-only response, not an Atlante DTO. Updated proposal, design, and dependent tasks consistently.

### T1: Multi-line character exceptions and rejection cases are not pinned down locally
**Severity:** major · **Status:** applied
**Location:** `specs/text-field-utilities/spec.md` > Invalid text characters are rejected
**Current text:** "The web SHALL reject unpaired surrogates and control characters in U+0000 through U+001F in fields that disallow them. NUL SHALL be rejected in every field."

The sole multi-line scenario says "the web SHALL accept the line breaks".

**Failure scenario:** A helper that permits LF but rejects embedded TAB in descriptions satisfies the local positive scenario but violates the shared multi-line exception. Another helper can accept NUL or an unpaired surrogate in multi-line mode while the listed scenarios still pass. The shared rule exists, but the local wording leaves its allowed-control set implicit and the focused tests do not distinguish these implementations.

**Fix:** Replace the requirement text with:

> Character-validation helpers SHALL apply `text-length` > `Invalid characters are rejected` for single-line, multi-line, and password modes. Their unit tests SHALL distinguish permitted multi-line controls from forbidden controls and malformed Unicode.

Add:

> #### Scenario: Multi-line tab
> - **WHEN** the multi-line helper receives `"a\tb"`
> - **THEN** its character-validation result SHALL be valid
>
> #### Scenario: NUL in every field mode
> - **WHEN** each of the single-line, multi-line, and password helpers receives `"a\u0000b"`
> - **THEN** each character-validation result SHALL be invalid
>
> #### Scenario: Unpaired surrogate in every field mode
> - **WHEN** each of the single-line, multi-line, and password helpers receives a lone high surrogate or a lone low surrogate
> - **THEN** each character-validation result SHALL be invalid

Wrong implementations caught: LF-only multi-line exceptions and mode-specific acceptance of NUL or malformed surrogate sequences. These remain pure unit tests, not submission tests.

**Resolution:** Added explicit helper scenarios accepting embedded multi-line TAB/LF and rejecting NUL and lone high/low surrogates in every mode. Single-line and password checks use embedded controls. Updated design and task 3.4 to require those pure unit cases.

### D3: Delta specs copy shared rules instead of referencing their source
**Severity:** major · **Status:** applied with edits
**Location:** `specs/text-field-utilities/spec.md` > Text is normalized consistently, Password normalization preserves whitespace, Length uses Unicode code points; `specs/core-domain-models/spec.md` > shared-domain requirements
**Current text:** "For text fields that are not passwords, the web SHALL normalize submitted text by converting CRLF and lone CR line endings to LF, applying Unicode NFC, and trimming leading and trailing Unicode White_Space characters."

`openspec/config.yaml` requires "Never copy a shared requirement into this repo, but reference by spec ID and requirement name".

**Failure scenario:** The local text and entity specifications become a second contract alongside the referenced store. The local multi-line omission in T1 already illustrates divergence; subsequent shared-rule changes can leave frontend implementers following stale local rules. This also violates the repository's explicit specification ownership rule.

**Fix:** Retain only web-specific representation, module, helper, and testing obligations in the delta specs. Replace copied normalization/password/counting requirement bodies with:

> The web SHALL expose pure helpers implementing `text-length` > `Text is normalized before validation`, `Passwords are normalized without trimming`, and `Length is counted in Unicode code points`. Web unit tests SHALL exercise these shared requirements through the helpers; the referenced store is the sole definition of their rules.

Replace copied domain-rule bodies with web representation requirements referencing the applicable shared requirement names:

> Core domain types SHALL be independent of React and HTTP DTOs and SHALL expose the identity, ownership, containment, field-limit, position, and timestamp data specified by the referenced `domain-board`, `domain-column`, `domain-card`, `domain-label`, `domain-user`, and `domain-ordering` requirements listed in the proposal. This change represents backend-owned data; it does not implement backend allocation, deletion, authorization, or concurrency behavior.

Attach the relevant spec IDs and exact requirement names to each local type/limit requirement rather than repeating the shared rules. Keep web helper examples as tests of those references, not independent shared-contract definitions. Apply T1 and D2 together with this rewrite so character exceptions and the foundation-only scope remain explicit.

**Resolution:** Text helper requirements now reference exact shared requirement names. Core domain requirements specify web data representation and reference identity, relationships, fields, limits, ordering, and timestamps without reimplementing backend behavior. The shared-reference inventory is part of the domain spec's Purpose so archive retains it. Proposal, design, and tasks reflect that ownership.

## Trust boundaries

- **User-entered text:** malformed Unicode and controls could exploit inconsistent client checks; shared character rules and authoritative backend validation stop treating client acceptance as authorization. T1 records a testability gap, not an established security bypass.
- **Network and test interception:** fabricated MSW responses could conceal contract defects; actual API/auth integration is excluded. D2 prevents synthetic fixtures from becoming an invented application contract.
- **Deep links:** users can enter arbitrary paths; this shell introduces no protected data or external redirect flow. No realistic security finding established.
- **Browser storage:** persistent server data would survive an application restart; the explicit memory-only rule prohibits this. Tokens and authentication are excluded and separately constrained by repository instructions.
- **CI and static build:** dependencies and workflow inputs cross a tooling boundary; gates must pass before successful build publication. No additional realistic attack gap established by this light review.
- **Imported files, IPC, and third-party runtime services:** not introduced by this change.

## Coverage

- Reviewed all eight non-dot change artifacts: decisions, proposal, design, tasks, and four delta specs. Checked all 15 requirements and 28 scenarios; completed T, S, A, and D in order with separate session notes.
- Read `openspec/config.yaml`, repository instructions, relevant structure/presentation/routing/UI patterns, and the named existing scaffold files: package scripts, entry points, Vite configuration, and Oxlint configuration.
- Read the seven referenced shared specs using `openspec show`: `domain-board`, `domain-column`, `domain-card`, `domain-label`, `domain-user`, `domain-ordering`, and `text-length`.
- No missing planning artifacts, existing review, local main specifications, overlapping active changes, upstream findings, previously rejected findings, or mutually incompatible recommended fixes.
- Security and hidden-assumption passes found no independent findings. Existing project rules already address browser support, unresolved hosting, dependency compatibility, and Figma access.
- Did not review implementation, execute attacks, inspect backend source/OpenAPI, or independently re-inspect Figma. Visual evidence was limited to the artifacts' stated Figma references; current Figma inspection remains an implementation prerequisite. This is a focused review, not exhaustive assurance.
- After applying fixes, checked the revised 15 requirements and 34 scenarios and confirmed all 22 task checkboxes remain unchecked.

## Applied changes

- Updated `proposal.md`, `design.md`, `tasks.md`, and all four delta specs: `frontend-foundation`, `responsive-app-shell`, `core-domain-models`, and `text-field-utilities`.
- Updated this report with resolutions and the final verdict. No new artifacts were created.
- `decisions.md`, main/shared specs, application code, and task checkbox states are unchanged. No non-standard artifacts need stale-content updates.
- No contradictions with settled decisions, accepted risks, or rejected fixes remain from this review.
- Baseline strict validation passed. The first revised validation detected a new non-standard spec section that archive would discard; moved its reference inventory into Purpose and resolved the warning.
- Final `openspec validate web-scaffolding --strict` passed. Planning is ready; implementation remains unstarted.
