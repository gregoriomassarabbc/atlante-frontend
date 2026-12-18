# Spec Delta

## MODIFIED Requirements

### Requirement: Repeatable verification gates
The project SHALL expose verification commands for type checking, linting, formatting, tests, static production build, and generated-token freshness. CI SHALL run these gates and preserve the static build artifact.

#### Scenario: Pull request verification
- **WHEN** CI runs for a change
- **THEN** it SHALL report typecheck, lint, format, test, build, and generated-token freshness failures without publishing a successful build for that change

#### Scenario: Static build
- **WHEN** a verified production build completes
- **THEN** it SHALL produce deployable static assets suitable for static hosting beside the backend
