# Design

## Context

See `proposal.md` for motivation and `specs/design-system/spec.md` for the web behavior contract. The app already uses React, TypeScript, Vite, TanStack Router, and CSS. Its shell CSS already follows `prefers-color-scheme`, while the existing shell spec also mentions a user-triggered theme change. The change aligns that spec with the confirmed OS-only behavior and preserves the current 780px and 1200px navigation breakpoints.

The neutral token repository is `/Users/MassaG03/smp/agentic-bootcamp/atlante-design-tokens` and has an OpenSpec proposal for a versioned primitive/semantic JSON schema with explicit modes and aliases. The client generator must align with that contract before implementation consumes the snapshot.

## Goals / Non-Goals

**Goals:**
- Keep reusable browser components and styles inside the existing shared `src/core` boundary.
- Make generated CSS and the pinned token snapshot reproducible without runtime access to Figma or another repository.
- Let later web features consume primitives without taking on feature behavior.
- Make overlay, loading, toast, text-growth, reduced-motion, accessible-focus, and production-preview contracts independently verifiable.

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

Keep tokens, typography utilities, components, and their styles under a public `src/core/design-system` boundary. Use the existing app shell as a consumer of semantic tokens without changing its layout or navigation breakpoints. Register and import the component showcase only through a development-only entry path. Show every supported component, Figma variant, size, and meaningful state in the active system theme. Keep showcase-only modules out of production imports and emitted chunks; route hiding alone does not satisfy the exclusion contract.

### Treat validation and label mappings as caller/design inputs

Fields receive values, error/loading state, and localized copy from their caller. They do not duplicate shared normalization or validation. Semantic chips initially expose only the verified Accent, Success, and Warning tones; do not map the 20 domain identifiers until all Figma mappings are approved. Inter remains a system-font fallback chain until its redistribution license is verified.

### Apply course-aligned overlay and loading behavior

Keep dialog and sheet layout selection explicit. Bottom sheets use the existing phone navigation condition, below 780 CSS px wide, rather than importing the course's different phone predicate. They enter from the bottom when motion is allowed, do not respond to dragging, and close through their close action, Escape, or a scrim click. Outside phone mode, consumers must explicitly select another supported overlay variant.

On opening a modal dialog or bottom sheet, move focus into it, contain Tab and Shift+Tab navigation, and restore focus to the trigger on dismissal. Ordinary modals close on Escape or a scrim click. Progress dialogs suppress those actions, have no close control, and remain modal until the caller ends progress. Any supported menus and popovers close on Escape or an outside click and restore trigger focus without expanding the primitive inventory.

Loading buttons show a spinner in the leading-icon position, retain their accessible name, expose busy state, and suppress activation through pointer, keyboard, and assistive technology. Form integration also guards submission while the submit button is loading, including implicit Enter submission from fields; disabling pointer activation on the button alone is insufficient. Product requests and validation remain caller-owned.

### Own toast lifetime and pause state

Render one bottom-center toast with a close control; replacement cancels the previous timer and starts the new toast's lifetime. Error toasts do not expire automatically. Success toasts count 4 seconds of unpaused time, tracking remaining duration rather than resetting the timeout on resume. Pointer hover, focus within the toast, and window blur are independent pause reasons; resume only when all have cleared. Allow rightward swipe dismissal and clean up timers and event listeners when a toast is replaced or removed.

### Respect content sizing and accessibility preferences

Measure title and general multiline fields to fit their full content, including initial values, edits, available-width changes, and text scaling. Description fields also grow while their containing panel body owns scrolling. Use scalable text, minimum control heights rather than fixed heights, and ellipsis for overflowing single-line labels.

Require caller-supplied accessible names for icon-only controls and hide icons adjacent to visible text from assistive technology. Distinguish keyboard focus from mouse-click focus: show the designed keyboard ring, Highlighted states for menu items/options, and danger rings for focused error fields.

Observe the browser's reduced-motion preference. Skeletons use the approved colors with an approximately 1.2-second shimmer cycle only when motion is allowed; otherwise show a static skeleton. With reduced motion, dialogs, bottom sheets, and toasts appear and disappear without sliding or scaling, including right-swipe toast dismissal. Do not invent additional motion rules.

### Preserve browser acceptance scope

Use the existing test and build setup for component behavior and CI freshness. Cover focus containment/restoration, progress dismissal guards, loading and implicit form-submission guards, timer pause/replacement with controlled time, and reduced-motion changes with focused tests. Check production output for absent showcase-only modules/code, including emitted chunks; an unreachable route is not sufficient. Validate text scaling, text growth, keyboard interactions, and responsive appearance manually in a browser at the established shell widths; do not introduce Playwright or claim a formal accessibility audit.

## Risks / Trade-offs

- [The token-repository schema proposal may change during review] → Align the client snapshot and generator with the approved schema before implementation; do not invent a runtime fallback.
- [Generated CSS can drift from its JSON snapshot] → Commit deterministic outputs and make freshness a required CI gate.
- [Inter redistribution is not verified] → Keep Inter optional and use system font fallbacks until approval.
- [Existing shell spec permits user-driven theme changes] → Update the shell delta to match the confirmed OS-only behavior already present in CSS; do not add a theme control.
- [Figma label mappings are incomplete] → Keep domain-colored chips gated and preserve the three semantic chip tones as distinct from the domain palette.
- [Button disabling alone does not prevent implicit form resubmission] → Guard form submission while its submit button is loading and test Enter in a text field.
- [Toast pause reasons overlap or an old timer outlives replacement] → Track remaining time and all active pause reasons; cancel stale timers and verify replacement and resume with controlled time.
- [A hidden showcase route can still ship preview code] → Keep showcase imports development-only and inspect the production output, not merely route visibility.

## Migration Plan

No persisted data or API migration is required. Add the token adapter and components, then wire the existing shell to consume them without changing navigation. If rollback is needed before feature adoption, remove the new core imports and restore the prior shell styles; no runtime token service or user data is involved.

## Open Questions

- Is the token-repository JSON schema proposal approved as written? Confirm before implementing the snapshot and generator integration.
- What are the approved Figma mappings for all 20 label colors? Resolve before domain-colored chips are implemented.
- Is Inter's source and redistribution license approved? Resolve before adding font assets.
- What complete metrics will Figma define for the display typography role? Resolve before exposing that semantic role.
