# Decisions: web-scaffolding

Confirmed with the project owner on 2026-12-12.

## Summary

This change establishes the Atlante web project foundation: Vite build tooling, feature-first module boundaries, routing and server-state setup, core domain models and text utilities, a Figma-derived responsive app shell, lint/test/CI gates, and a static build. It implements the shared domain and text requirements while excluding design-system implementation, HTTP/backend integration, authentication, password recovery, and broader field-specific business validators.

## Decisions

### D1 — Change scope
- **Question**: Which web-scaffolding scope should the proposal cover?
- **Decision**: Cover the full chunk 04 scope, including the responsive app shell.
- **Alternatives**: Non-visual foundation only; structure and domain only.
- **Why**: The owner confirmed that the Figma server can now provide the shell and responsive references.
- **Depends on**: —

### D2 — Core domain implementation
- **Question**: How much shared domain behavior belongs in this scaffolding change?
- **Decision**: Add the shared Board, Column, Card, Label, and User domain types plus text-length normalization, character validation, code-point counting, and field-limit constants.
- **Alternatives**: Implement all local field validators, including key, email, password, palette, and Unicode case-folding rules.
- **Why**: This foundation must align with shared models and text rules without expanding into feature-specific validation behavior.
- **Depends on**: D1

### D3 — Module layout
- **Question**: How should the React modules be divided?
- **Decision**: Use feature-first folders under `src/features`, shared substantial concerns under `src/core`, and composition/app-wide wiring under `src/app`. Shared domain models live in core until a feature or API boundary requires more specific placement. Features do not import one another.
- **Alternatives**: One feature module per entity; a flat source layout.
- **Why**: It matches the repository's target architecture and prevents UI features from becoming coupled.
- **Depends on**: D1

### D4 — Routing
- **Question**: Which routing library should be used?
- **Decision**: TanStack Router with typed file routes and thin route modules.
- **Alternatives**: React Router.
- **Why**: It is the repository target and supports typed route params and route-loader integration.
- **Depends on**: D1

### D5 — Server-state cache
- **Question**: How should TanStack Query cache data?
- **Decision**: Configure an in-memory TanStack Query cache only. Do not add offline persistence or real-time synchronization.
- **Alternatives**: Persistent browser storage; optimistic real-time synchronization.
- **Why**: The chunk requires every screen to load from the backend and explicitly excludes offline cache.
- **Depends on**: D4

### D6 — Test stack
- **Question**: Which test tooling should scaffold the change?
- **Decision**: Add Vitest, React Testing Library, and MSW for unit, screen, and intercepted-HTTP integration tests.
- **Alternatives**: Unit tests only with Vitest.
- **Why**: This covers the repository's target test layers and keeps future feature/API tests network-realistic.
- **Depends on**: D1

### D7 — CI
- **Question**: Where should scaffolding verification run?
- **Decision**: Use GitHub Actions to run lint, tests, type checks, and static build production.
- **Alternatives**: Defer CI provider selection; configure scripts only.
- **Why**: The repository is on GitHub and the chunk requires CI to produce a static build artifact.
- **Depends on**: D1

### D8 — Responsive shell
- **Question**: How should responsive modes follow the Figma frames?
- **Decision**: Use phone compact navigation through 779px, compact tablet/sidebar layouts from 780px, and browser-width layouts from 1200px. Use the Figma 390x780, 834x940, 940x834, 760x1200, and 1200x760 states as visual references.
- **Alternatives**: Defer exact CSS breakpoints; use authored frame widths as exact viewport states.
- **Why**: This captures the observed phone, tablet, and browser shell transitions while avoiding a desktop-only assumption.
- **Depends on**: D1

## Facts

- The current project is a blank React 19 + TypeScript Vite application with only `src/App.tsx` and `src/main.tsx` implemented. — source: `package.json`, `src/App.tsx`, `src/main.tsx`
- The current package scripts provide only `dev`, `build`, `lint`, and `preview`; no test scripts or test runner are configured. — source: `package.json`
- The shared domain specs and `text-length` spec are available in the registered `atlante-shared-specs` store. — source: `openspec` shared-store inventory
- Figma's workspace frames show a 208px sidebar and 992px main area at 1200x760; phone frames show a 390px layout with bottom navigation; tablet frames show a compact 72px sidebar. — source: Atlante Figma file `O61wxesxW9PyN7Yu84gHqm`, pages `02 Workspace` and `04 Boards`
- Figma board frames include phone-column tabs and a phone bottom navigation, plus a full board-column layout on tablet and browser variants. — source: Atlante Figma file `O61wxesxW9PyN7Yu84gHqm`, page `04 Boards`
- The current shared specs define Board, Column, Card, Label, User, ordering, and text-length requirements. — source: `domain-board`, `domain-column`, `domain-card`, `domain-label`, `domain-user`, `domain-ordering`, `text-length`

## Out of scope

- Design-system components and Figma tokens implementation.
- HTTP client, generated OpenAPI DTOs, backend error mapping, authentication, and refresh-cookie behavior.
- Password-recovery flows.
- Full local validation for board keys, RFC 5322 email syntax, passwords, label palettes, and Unicode case folding.
- Offline storage, real-time sync, analytics, and external services.
- Feature-specific screens and product flows.

## Deferred

- Exact Figma Foundation breakpoint tokens or annotations beyond the frame-derived proposal breakpoints — settle before: implementation.
