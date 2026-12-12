# Tasks

## 1. Project setup and dependencies

- [ ] 1.1 Add TanStack Router, TanStack Query, Vitest, React Testing Library, and MSW as compatible project dependencies and verify `npm install` succeeds.
- [ ] 1.2 Add project scripts for typecheck, lint, format check, test, and build and verify each script is discoverable from `npm run`.
- [ ] 1.3 Create the `src/app`, `src/core`, and `src/features` source structure and verify no unrequested product feature folders are added.

## 2. Module boundaries and routing

- [ ] 2.1 Configure Oxlint feature/core/app import boundaries and verify forbidden cross-feature imports are rejected.
- [ ] 2.2 Add an architectural boundary test with forbidden and allowed fixture imports and verify it passes with `npm test`.
- [ ] 2.3 Wire TanStack Router file routes and app-wide providers, with thin route modules, and verify the app boots through its router and a test-only route loader and consumer share the same query client using a deterministic query fixture, without product routes or backend endpoints.
- [ ] 2.4 Configure a TanStack Query client for memory-only server state and verify a fresh application instance has an empty cache after a previous instance cached fixture data, without persistent browser storage or real data requests.

## 3. Core domain and text utilities

- [ ] 3.1 Add core domain types for Board, Column, Card, Label, User, ordering fields, and UTC timestamps using the shared references in core-domain-models, and verify domain-only consumers can read supplied entity data, positions, and timestamps unchanged without React, HTTP DTOs, or backend lifecycle operations.
- [ ] 3.2 Add field-limit constants derived from the referenced shared domain requirements and verify exact values cover board, column, card, label, email, and password limits without field-specific validators.
- [ ] 3.3 Implement pure normalization and code-point length utilities by reference to text-length and verify NFC, line-ending, Unicode whitespace, preserved password whitespace, emoji, and joined-emoji cases pass unit tests without form or submission wiring.
- [ ] 3.4 Implement pure character-validation helpers by reference to text-length and verify embedded multi-line TAB/LF are valid, single-line and password controls are invalid, and NUL and lone high/low surrogates are invalid in every mode, without HTTP or backend-error wiring.

## 4. Responsive application shell

- [ ] 4.1 Add the phone shell with compact header and bottom navigation through 779px and verify 390x780, 760x1200, and the 779px upper boundary using inert child content.
- [ ] 4.2 Add the compact 72px sidebar shell from 780px through 1199px and verify 780x390, 834x940, 940x834, and the 1199px upper boundary using inert child content.
- [ ] 4.3 Add the browser-width workspace shell with full sidebar and main area from 1200px and verify 1200x760 and a wider viewport using inert child content.
- [ ] 4.4 Add light and dark shell presentation and verify semantic theme switching preserves route state and navigation structure.

## 5. Test and CI gates

- [ ] 5.1 Configure Vitest, React Testing Library, cleanup, and test environment setup and verify a focused shell-rendering test with inert child content passes without a product screen.
- [ ] 5.2 Configure MSW test setup and verify one test-only intercepted request receives a synthetic response without mocking project modules, adding an application HTTP client or endpoint, or presenting the fixture as an Atlante DTO contract.
- [ ] 5.3 Add GitHub Actions CI for typecheck, lint, format check, test, and static build and verify the workflow configuration passes repository validation.
- [ ] 5.4 Preserve and identify the static build artifact in CI and verify a successful build is deployable as static assets.

## 6. Integration verification

- [ ] 6.1 Run the smallest complete verification set for the foundation and verify lint, tests, typecheck, format check, and build all pass.
- [ ] 6.2 Verify the responsive shell with inert child content at the width-based reference cases and transition boundaries in responsive-app-shell, and record only implemented in-scope shell visual differences.
- [ ] 6.3 Verify no HTTP client, OpenAPI DTO, authentication, password-recovery, design-system, feature-screen/product-state, submission-blocking, backend-error, or field-specific-validator scope was added by this change.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result retains the accepted capability and implementation behavior.
