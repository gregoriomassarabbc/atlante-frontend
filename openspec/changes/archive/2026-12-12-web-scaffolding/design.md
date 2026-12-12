# Design

## Context

The current frontend is a minimal React 19 + TypeScript Vite entry point. It has no routing, server-state library, test runner, feature folders, shared domain modules, or CI workflow. The shared Atlante specifications already define the domain and text contracts, while the Figma file provides the app-shell states for phone, tablet, and browser layouts.

This design implements the foundation described in `proposal.md` and does not establish HTTP DTOs, authentication, or visual design-system components; those belong to later chunks.

## Goals / Non-Goals

**Goals:**
- Create an isolated feature-first source layout with enforced dependency boundaries.
- Wire typed routing and an in-memory TanStack Query cache.
- Represent shared Atlante entity data and implement pure text helpers in `src/core` by reference to the shared contract, without UI or HTTP coupling.
- Provide a responsive application shell matching the inspected Figma frame transitions.
- Configure unit, screen, and intercepted-HTTP test tooling and repeatable verification gates.
- Produce a static build through GitHub Actions.

**Non-Goals:**
- Implement product feature screens, HTTP/OpenAPI integration, authentication, design-system components, or password recovery.
- Implement field-specific validators beyond the shared text utilities and field-limit constants.
- Wire submission blocking, backend field errors, real route data requests, or product loading, empty, error, and populated screens.
- Add offline persistence or real-time synchronization.

## Decisions

### Feature-first module wiring
Use `src/app` for providers, router composition, route files, and app-shell assembly. Use `src/core` for shared domain types and pure text utilities that multiple future features need. Use `src/features/<feature>` for feature-owned code. Features will import shared code through `@/core`; they will not import each other.

Alternatives:
- Entity features for Board, Column, Card, Label, and User would duplicate cross-feature domain ownership and violate feature independence.
- A flat source layout would not scale with the planned feature set and would make lint boundaries ineffective.

### Build and routing
Keep Vite as the build tool and add TanStack Router for file-based typed routes. Route files remain thin and compose the app shell; product feature screens and routes are deferred. TanStack Query will use an in-memory `QueryClient` with no persistent storage. Verify router-context and provider composition with a test-only route whose loader and consumer use the same deterministic query fixture and query client. Verify a fresh application instance starts with an empty cache. Do not introduce backend endpoints, application HTTP, offline cache, or real-time updates.

Alternatives:
- React Router was considered but does not match the repository's target typed routing model.
- No routing library was ruled out because the chunk requires routing and future typed params/loaders.

### Shared domain organization
Place cross-feature domain values in a small `src/core/domain` area, including Board, Column, Card, Label, and User types, ordering fields, UTC timestamps, and shared limits. Use the spec IDs and requirement names listed in the proposal and `core-domain-models` to define their data; do not duplicate shared rules locally or implement backend allocation, deletion, authorization, or concurrency.

Pure text utilities live alongside domain utilities where they are independent of UI and HTTP code. They implement the referenced `text-length` normalization, character, and counting requirements for single-line, multi-line, and password modes. Character tests cover permitted multi-line TAB/LF, forbidden single-line and password controls, and NUL and lone high/low surrogates in every mode. Field-limit constants are available for consumer comparisons; field-specific validators, submission blocking, and backend-error rendering are deferred. HTTP mappers and generated DTOs remain excluded until `web-api-client` exists.

Alternatives:
- Feature-local domain types would make shared labels, cards, and boards diverge across features.
- Generated DTOs are not introduced in this chunk because no OpenAPI snapshot or generator setup is confirmed.

### Responsive shell
Use CSS breakpoints aligned to the confirmed Figma frame families:
- below 780px: phone compact header and bottom navigation;
- 780px through 1199px: compact 72px tablet sidebar;
- 1200px and above: full workspace sidebar and main application area.

Navigation mode follows viewport width, not device family or orientation. Reference cases are phone mode at 390x780 and 760x1200, compact sidebar mode at 780x390, 834x940, and 940x834, and full sidebar mode at 1200x760. Also verify the 779px and 1199px upper boundaries and a viewport wider than 1200px. Use inert child content to verify shell layout; do not implement product-screen states or board content. Semantic theme variables will support light and dark shell states. The design-system implementation itself is deferred.

Alternatives:
- Using only frame widths as exact breakpoints would leave standard viewport widths with no behavior.
- Deferring all breakpoints until implementation would leave the shell contract underspecified.

### Verification and test setup
Add Vitest, React Testing Library, and MSW. Tests will cover pure domain/text utilities, shell rendering with inert child content, and fixture-only router/query composition. Exercise MSW setup with a synthetic response that is explicitly not an Atlante DTO or application endpoint; actual feature/API integration tests follow when API surfaces exist. Oxlint will enforce the import boundaries and a boundary test will prove forbidden and allowed imports. GitHub Actions will run typecheck, lint, format check, tests, and static build.

Alternatives:
- Unit-only Vitest setup was rejected because the chunk needs future screen and API integration coverage.
- A provider other than GitHub Actions was ruled out because the repository is hosted on GitHub and the chunk requires CI.

## Risks / Trade-offs

- New dependencies may require a compatibility pass against React 19.3, Vite 8.4, and TypeScript 7.0 → Pin only packages compatible with those installed major versions and verify the build.
- Figma breakpoint annotations may differ from frame-derived CSS thresholds → Keep breakpoint constants centralized and reconcile against the actual Foundations before implementation completes.
- Shared text utilities can become broad or duplicate backend validation → Implement only normalization, code-point counting, character rejection, and limit constants; defer field-specific validators.
- A new shell can drift between Figma and CSS states → Test the width-based reference cases and exact transition boundaries with inert child content, and keep semantic layout values centralized.

## Migration Plan

1. Replace the blank entry-point scaffold with app composition and route/shell files.
2. Add core domain and text modules before feature modules.
3. Add test and lint configuration and prove architectural boundaries.
4. Add GitHub Actions verification and static build output.
5. Verify the static build, fixture-only router/query composition, and width-based responsive shell states without product or backend integration.
6. Rollback is limited to source/configuration and static artifact regeneration; no backend or persistent data migration is involved.
