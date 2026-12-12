# Proposal

## Why

Atlante's frontend is a blank React 19 and TypeScript Vite scaffold. Feature teams need an isolated module structure, shared domain foundations, routing and server-state setup, responsive application shell patterns, and repeatable verification before product features can be built without duplicating or contradicting the shared specifications.

This change establishes that foundation for chunk 04 of the Atlante web implementation while preserving the shared contract as the source of truth.

## What Changes

- Establish `src/app`, `src/core`, and `src/features/<feature>` ownership boundaries with lint-enforced import rules.
- Add TanStack Router with typed file-route scaffolding and thin route modules.
- Add TanStack Query as an in-memory-only server-state cache, verifying provider and route-loader composition with deterministic test-only query fixtures; no product routes, backend endpoints, offline persistence, or real-time synchronization.
- Add core domain types for Board, Column, Card, Label, and User, representing shared entity data and exposing field limits by reference to the shared contract rather than implementing backend-owned behavior.
- Add pure text utilities implementing the referenced shared normalization, code-point counting, and character-validation requirements. Include multi-line TAB, NUL, and unpaired-surrogate unit cases; defer submission blocking and backend field-error wiring.
- Add a responsive app shell derived from the Atlante Figma phone, tablet, and browser frames:
  - phone compact header and bottom navigation through 779px;
  - compact tablet sidebar and app content from 780px;
  - browser-width layout from 1200px.
- Apply these width-only modes regardless of device family or orientation: 780x390 uses the compact sidebar and 760x1200 uses phone navigation. Verify shell layout using inert child content rather than product-screen states.
- Add Vitest, React Testing Library, and MSW test scaffolding, plus lint, typecheck, format, test, and static build verification.
- Add GitHub Actions CI for verification and static build artifact creation.

No breaking API or product behavior is introduced. Shared HTTP integration, feature-specific screens and their submission/error behavior, and design-system implementation are separate follow-up chunks. MSW setup is exercised only with synthetic test fixtures, not invented Atlante DTOs.

## Capabilities

### New Capabilities

- `frontend-foundation`: Defines the web project's build, module, routing, server-state, test, lint, and CI foundation.
- `responsive-app-shell`: Defines the responsive application shell and navigation modes shown in the Atlante Figma workspace and board frames.
- `core-domain-models`: Defines web domain representations for Board, Column, Card, Label, and User with ordering and ownership concepts aligned to shared specifications.
- `text-field-utilities`: Defines shared web normalization, code-point counting, invalid-character, and field-limit behavior.

### Modified Capabilities

- None.

Shared-spec dependencies implemented or represented by this change are listed below. Entity types represent the relevant shared data; they do not implement backend allocation, deletion, authorization, or concurrency. Pure text helpers implement the referenced normalization, character, and counting rules; client submission and backend-error integration are deferred. Shared requirement text is not duplicated in the local delta specs.

- `domain-board`: Boards have a backend-assigned identifier; Board name; Board key format; Board key is unique among a user's existing boards; Board key never changes; Board timestamps; Deleting a board removes its content.
- `domain-column`: Columns have a backend-assigned identifier; A column belongs to exactly one board; Column name; Column timestamps; Deleting a column removes its cards.
- `domain-card`: Cards have a backend-assigned identifier; A card stays in one board; Card title; Card description; Card number is unique per board and never reused; Card display ID; Display ID is not a card's identity; Card labels are a set sorted by name; Card timestamps.
- `domain-label`: Labels have a backend-assigned identifier; Labels are shared across a user's boards; Label name; Label names are unique per user ignoring case; Label color is a palette name; Label timestamps; Deleting a label removes it from cards.
- `domain-user`: Users have a backend-assigned identifier; Email identifies exactly one user; Email follows the RFC 5322 address format; Passwords follow one composition rule; Boards and labels belong to exactly one user; Other users' data is treated as not found.
- `domain-ordering`: Columns have dense positions in their board; Cards have dense positions in their column; Order is defined only by positions; Concurrent changes resolve as last write wins; Changes to a deleted card are not found.
- `text-length`: Text is normalized before validation; Passwords are normalized without trimming; Length is counted in Unicode code points; Invalid characters are rejected; Backend rejects text outside its length limits; Backend stores and returns normalized text; Clients validate with the same rule.

## Impact

- Affected code: Vite entry points, TypeScript configuration, Oxlint configuration, package scripts and dependencies, `src/app`, `src/core`, and future `src/features` modules.
- New dependencies: TanStack Router, TanStack Query, Vitest, React Testing Library, and MSW. Packages are added only in this change and checked against the installed React, Vite, and TypeScript versions.
- Shared data: core domain types, field-limit constants, and pure text utilities are planned under core and remain independent of HTTP DTOs and UI components.
- Infrastructure: GitHub Actions workflow and static build output; no backend or external service integration.
- Excluded: design-system components, HTTP/OpenAPI integration, authentication, password recovery, submission blocking, backend field-error rendering, field-specific validators, offline persistence, real-time synchronization, analytics, and feature screens and their product states.
