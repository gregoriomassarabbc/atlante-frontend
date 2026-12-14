# Proposal

## Why

The web app already has a responsive shell and Figma-aligned base styles, but it lacks a reusable component foundation for the next feature screens. A web design system will make shared visual states and responsive primitives consistent with mobile while keeping the existing shell contract intact.

## What Changes

- Add a web `design-system` capability for generated design tokens, light/dark theme and typography foundations, and the verified reusable component set.
- Build primitives with the existing React/CSS stack; default buttons to Compact while keeping Touch available.
- Add a dev-only in-app component showcase and manually review responsive visuals in a browser.
- Pin the neutral token repository's JSON snapshot, commit generated CSS outputs, and add generated-output freshness to CI.
- Align the responsive shell theme requirement with the approved OS-preference-only behavior; preserve existing navigation behavior and breakpoints.
- Keep field validation caller-owned and preserve the existing 20 domain label identifiers; do not guess Figma mappings for domain-colored chips.
- Make no API, backend, domain, authentication, persistence, offline, or feature-flow changes.

## Capabilities

### New Capabilities
- `design-system`: Web token consumption, theme and typography foundations, reusable component states and variants, and a development-only component showcase.

### Modified Capabilities
- `frontend-foundation`: Require CI freshness verification for generated CSS token outputs.
- `responsive-app-shell`: Specify system light/dark preference without a user theme-selection control; retain current shell layout and breakpoints.

## Impact

- Affected areas: web shared UI under `src/core`, app shell integration, a dev-only showcase route, pinned token snapshot and generated CSS, and CI verification.
- No new component-library dependency; existing React, CSS, router, and build setup remain in use.
- Shared requirements this change depends on:
  - `domain-label` > `Label color is a palette name`: retain the 20 symbolic IDs; approved Figma mappings are a prerequisite to domain-colored chips.
  - `text-length` > `Clients validate with the same rule`: fields display caller-supplied validation state; this design-system change does not implement text validation.
