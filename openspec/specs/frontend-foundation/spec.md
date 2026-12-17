# frontend-foundation Specification

## Purpose

Establishes the web application's build, module, routing, server-state, testing, and continuous-verification foundation.

## Requirements

### Requirement: Feature-first module boundaries
The web project SHALL organize application wiring under `src/app`, shared substantial concerns under `src/core`, and product modules under `src/features/<feature>`. Features SHALL NOT import from other features.

#### Scenario: Importing another feature
- **WHEN** source in one feature imports another feature's module
- **THEN** the lint boundary SHALL reject the import

#### Scenario: Importing shared core code
- **WHEN** source in a feature imports a public module from `src/core`
- **THEN** the import SHALL be accepted

### Requirement: Typed route and server-state setup
The web application SHALL provide typed route composition and an in-memory server-state cache. It SHALL NOT persist server data for offline use or synchronize data in real time. Foundation verification SHALL use test-only query fixtures rather than product routes or backend endpoints.

#### Scenario: Router and query provider composition
- **WHEN** a test-only route loads a deterministic query fixture through the configured router context and query provider
- **THEN** its loader and consumer SHALL use the same query client, without requiring a product route or backend endpoint

#### Scenario: Fresh application cache
- **WHEN** a new application instance is created after a previous instance cached fixture data
- **THEN** its query client SHALL start without that cached data and SHALL NOT restore it from persistent browser storage

### Requirement: Repeatable verification gates
The project SHALL expose verification commands for type checking, linting, formatting, tests, static production build, and generated-token freshness. CI SHALL run these gates and preserve the static build artifact.

#### Scenario: Pull request verification
- **WHEN** CI runs for a change
- **THEN** it SHALL report typecheck, lint, format, test, build, and generated-token freshness failures without publishing a successful build for that change

#### Scenario: Static build
- **WHEN** a verified production build completes
- **THEN** it SHALL produce deployable static assets suitable for static hosting beside the backend
