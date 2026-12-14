# Design

## Context

See `proposal.md` for motivation and `specs/design-system/spec.md` for the web behavior contract. The app already uses React, TypeScript, Vite, TanStack Router, and CSS. Its shell CSS already follows `prefers-color-scheme`, while the existing shell spec also mentions a user-triggered theme change. The change aligns that spec with the confirmed OS-only behavior and preserves the current 780px and 1200px navigation breakpoints.

The neutral token repository is `/Users/MassaG03/smp/agentic-bootcamp/atlante-design-tokens` and has an OpenSpec proposal for a versioned primitive/semantic JSON schema with explicit modes and aliases. The client generator must align with that contract before implementation consumes the snapshot.

## Goals / Non-Goals

**Goals:**
- Keep reusable browser components and styles inside the existing shared `src/core` boundary.
- Make generated CSS and the pinned token snapshot reproducible without runtime access to Figma or another repository.
- Let later web features consume primitives without taking on feature behavior.

**Non-Goals:**
- Add a component framework, Storybook, Playwright, or a theme-selection control.
- Change app navigation thresholds, feature routes, or backend/domain behavior.
- Bundle Inter or map all domain-label colors before the deferred approvals.

## Decisions

### Use native React and CSS

Implement components with the existing React and CSS stack, using native semantic elements and explicit component state inputs. A headless library could provide additional abstractions, but it would add a dependency and integration surface where the app currently has none.

### Keep tokens local and generated

Store a reviewed JSON snapshot in the web project, aligned with the neutral repository's documented schema. Generate a committed CSS adapter from that snapshot with a deterministic, dependency-free Node script. Use semantic CSS custom properties, with light/dark values selected by `prefers-color-scheme`. Add a check command that regenerates to a temporary comparison or compares expected output without modifying tracked files; CI fails when committed CSS is stale.

The precise JSON schema and repository path are intentionally coordinated with the neutral-token proposal rather than invented here. The web adapter must not download tokens or call Figma at runtime.

### Integrate under the existing shared-core boundary

Keep tokens, typography utilities, components, and their styles under a public `src/core/design-system` boundary. Use the existing app shell as a consumer of semantic tokens without changing its layout or navigation breakpoints. Register a component showcase only in development mode so it can exercise variants without becoming a production product route.

### Treat validation and label mappings as caller/design inputs

Fields receive values, error/loading state, and localized copy from their caller. They do not duplicate shared normalization or validation. Semantic chips initially expose only the verified Accent, Success, and Warning tones; do not map the 20 domain identifiers until all Figma mappings are approved. Inter remains a system-font fallback chain until its redistribution license is verified.

### Preserve browser acceptance scope

Use the existing test and build setup for component behavior and CI freshness. Validate responsive appearance manually in a browser at the established shell widths; do not introduce automated browser tooling in this change.

## Risks / Trade-offs

- [The token-repository schema proposal may change during review] → Align the client snapshot and generator with the approved schema before implementation; do not invent a runtime fallback.
- [Generated CSS can drift from its JSON snapshot] → Commit deterministic outputs and make freshness a required CI gate.
- [Inter redistribution is not verified] → Keep Inter optional and use system font fallbacks until approval.
- [Existing shell spec permits user-driven theme changes] → Update the shell delta to match the confirmed OS-only behavior already present in CSS; do not add a theme control.
- [Figma label mappings are incomplete] → Keep domain-colored chips gated and preserve the three semantic chip tones as distinct from the domain palette.

## Migration Plan

No persisted data or API migration is required. Add the token adapter and components, then wire the existing shell to consume them without changing navigation. If rollback is needed before feature adoption, remove the new core imports and restore the prior shell styles; no runtime token service or user data is involved.

## Open Questions

- Is the token-repository JSON schema proposal approved as written? Confirm before implementing the snapshot and generator integration.
- What are the approved Figma mappings for all 20 label colors? Resolve before domain-colored chips are implemented.
- Is Inter's source and redistribution license approved? Resolve before adding font assets.
- What complete metrics will Figma define for the display typography role? Resolve before exposing that semantic role.
