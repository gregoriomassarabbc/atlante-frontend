# Decisions: add-web-design-system

Confirmed with the user on 2026-12-14.
Course-aligned web interaction, accessibility, and production-preview revisions confirmed on 2026-12-17.

## Summary

Add a Figma-backed web design-system foundation using the existing React and CSS stack. Consume pinned, generated tokens from a separate neutral source, preserve existing shell behavior and breakpoints, and provide a dev-only component showcase. Adopt course-aligned interaction, accessibility, and production-exclusion contracts while keeping domain behavior and feature screens out of this change.

## Decisions

### D1 — Canonical token source
- **Question**: Where should shared design tokens live, and how should clients consume them?
- **Decision**: Use a dedicated neutral token repository with a small documented JSON schema. Figma remains the visual authority; JSON updates are manually reviewed. Pin snapshots in each client, generate and commit native CSS/Kotlin outputs, and check generated-output freshness in CI. Do not fetch tokens or Figma at runtime.
- **Alternatives**: Keep separate client token definitions; consume Figma or the token repository at runtime.
- **Why**: Keep cross-platform semantic values aligned while making client builds reproducible and independent of runtime services.
- **Depends on**: —

### D2 — Theme, scaling, and font
- **Question**: How should the web theme respond to system settings and map design units?
- **Decision**: Follow the operating system's light/dark preference without a theme-selection control. Keep shared semantic color values identical across web and mobile. Map one Figma unit to one CSS px; keep text scalable with platform settings. Self-host Inter only after verifying its source and redistribution license. Do not map the unresolved display typography role to a semantic style. Update the shell spec's user-or-system theme wording to system-only; the current CSS already follows the operating-system preference.
- **Alternatives**: Add a user-selected theme; independently tune shared colors or design-unit scaling; bundle Inter before license verification.
- **Why**: Preserve the approved Figma values while respecting browser text scaling and redistribution requirements.
- **Depends on**: D1

### D3 — Web component base
- **Question**: Should web primitives use a new component library or the existing app stack?
- **Decision**: Build primitives with native React and CSS, without adding a component-library dependency.
- **Alternatives**: Add a headless component library.
- **Why**: The current app already uses React and CSS and has no component-library dependency; the user selected the lower-dependency approach.
- **Depends on**: —

### D4 — Web shell and previews
- **Question**: How should the design system integrate with the shell and expose component examples?
- **Decision**: Integrate into the existing responsive shell without changing navigation behavior or established breakpoints. Default buttons to Figma Compact and keep Touch available. Add a dev-only in-app component showcase covering every supported component, Figma variant, size, and meaningful state in the active system theme. Exclude both its route and its showcase-only code from production build output. Review responsive visuals manually in a browser; do not add Playwright for this change.
- **Alternatives**: Change established breakpoints; add a separate Storybook workbench; omit component previews or add automated browser testing.
- **Why**: Preserve existing shell behavior and provide a lightweight preview surface without adding a separate workbench or test stack.
- **Depends on**: D3

### D5 — Shared primitive scope and caller responsibilities
- **Question**: Which reusable components and state responsibilities belong in this foundation?
- **Decision**: Include verified foundations and primitives only: theme and typography, buttons, single-line and multiline fields, semantic chips, banners, icons, explicit sheet/dialog variants, toast, skeleton, checkbox, and navigation-item primitive. Fields display caller-provided validation/error state; callers provide localized text through existing localization mechanisms. Use the course-aligned interaction and motion rules in D8; do not invent additional motion or automatic overlay breakpoints.
- **Alternatives**: Include feature composites and feature-specific copy; let fields implement domain validation; infer overlay layouts from new thresholds.
- **Why**: Keep the foundation reusable and avoid duplicating domain and feature behavior.
- **Depends on**: D1, D2, D3

### D6 — Domain label colors
- **Question**: How should the design system represent label colors while Figma defines fewer options than the shared contract?
- **Decision**: Preserve all 20 existing domain label-color identifiers and do not change backend or wire/API enums. Until Figma mappings are approved for all 20, expose only the three verified semantic chip tones and do not present them as the complete domain-label palette.
- **Alternatives**: Collapse identifiers to the three visible Figma choices; guess mappings.
- **Why**: Avoid breaking the existing shared contract or inventing unsupported visual mappings.
- **Depends on**: D5

### D7 — Accessibility and compatibility
- **Question**: What acceptance and compatibility guarantees apply to this change?
- **Decision**: Preserve native semantics and require caller-supplied accessible names for icon-only controls; hide icons next to visible text from assistive technology. The checked checkbox retains the exact Figma SVG path but uses existing `color/text/on-accent` paint in both themes instead of the exported fixed-white fill; this Web-only accessibility override improves contrast without changing geometry. Keyboard focus shows the designed ring, except menu items and options use their Highlighted state; error inputs and text areas use the danger ring. Mouse-click focus does not show a button focus ring. Text follows browser default font size and page zoom, controls grow beyond Figma minimum heights, and single-line labels truncate with an ellipsis. Defer manual accessibility acceptance and do not claim a WCAG conformance audit. Keep this additive: do not change APIs, domain behavior, authentication, persistence, offline behavior, or feature flows.
- **Alternatives**: Claim formal accessibility acceptance in this change; modify shared product behavior alongside the primitives.
- **Why**: Keep the scope to the design-system foundation while retaining accessibility affordances in the components.
- **Depends on**: D5

### D8 — Course-aligned component behavior
- **Question**: Which course interaction contracts should the web foundation adopt?
- **Decision**:
  - Dialogs and bottom sheets use a Web-only black scrim at 32% opacity (`rgba(0, 0, 0, 0.32)`) in both themes, trap keyboard focus while open, close on Escape or a scrim click, and return focus to their trigger. This is a user-approved client mapping, not Figma-derived or a shared token. Any supported menus and popovers close on Escape or an outside click and return focus to their trigger. Progress dialogs have no close control and ignore Escape and scrim clicks; only the caller ending progress dismisses them.
  - Keep layout variants explicitly selected. Bottom sheets are available only in the existing phone navigation mode (width below 780 CSS px); when motion is allowed, they enter from the bottom over 200ms with ease-out and close through their close action, Escape, or a scrim click, not by dragging. Reduced motion disables the entry transition. Do not adopt the course's different phone condition or change the 780px/1200px navigation thresholds.
  - Loading buttons replace their leading icon with a spinner, suppress pointer and keyboard activation, and expose busy state to assistive technology. Loading submit buttons also prevent repeat submission through Enter in a form field.
  - Place toasts at the viewport's bottom center, with one visible at a time and a close control on every toast. A new toast replaces the current one and starts its own timeout. Success toasts close after 4 seconds of unpaused time; error toasts remain until closed or replaced. Pause success timers while hovered, focused within, or the window lacks focus; resume the remaining time only when all pause conditions end. Dismiss only for a rightward swipe of at least 40 CSS px with horizontal-dominant movement; leftward and vertical gestures do not dismiss.
  - Title and general multiline text fields grow without an inner scrollbar. Description fields grow while their containing panel body scrolls when necessary. Recalculate for initial values, edits, available width, and text scaling without changing caller-owned text or validation.
  - The user approved using existing `color/bg/subtle` as the skeleton base and existing `color/bg/surface` as the shimmer highlight. The inspected Figma skeleton includes only the base color; this highlight mapping is an explicit client decision, not a Figma-provided token or layer. Shimmer cycles about every 1.2 seconds; reduced motion uses the static base. Bottom sheets, dialogs, and toasts appear and disappear without sliding or scaling when reduced motion is enabled.
  - Preserve the separate token source, existing button defaults, and deferred domain-label palette mappings. Verify these behavior contracts with the existing test/build stack and manual browser checks, without adding Playwright or claiming a formal accessibility audit.
- **Alternatives**: Retain generic visual-state requirements and route-only preview exclusion.
- **Why**: Align the selected web design-system behaviors with the course while preserving the chosen Atlante architecture and responsive shell.
- **Depends on**: D4, D5, D7

## Facts

- The web app uses React, TypeScript, Vite, and TanStack Router; its package manifest has no component-library or Storybook dependency — source: `package.json`.
- The web shell already uses the shared palette, spacing, and radii; its CSS uses `prefers-color-scheme` and has no theme-selection control. Its shell spec says user or system theme changes; this change aligns that wording with the confirmed OS-only behavior. Navigation breakpoints are established and must remain unchanged — source: `src/app/app-shell.css`, `openspec/specs/responsive-app-shell/spec.md`.
- The web design-system breakdown calls for reusable responsive primitives and previews, excluding feature screens — source: `docs/breakdown/chunks/07-web-design-system.md` in `atlante-shared-specs`.
- Figma has light/dark semantic colors, spacing/radius/typography tokens, and verified component states — source: Figma file `O61wxesxW9PyN7Yu84gHqm`, nodes `2317:2`, `2326:4`, and `2326:8`.
- The inspected Figma shared-label picker exposes Accent, Success, and Warning only, while the shared `domain-label` specification defines 20 identifiers — source: Figma node `2326:4`; `atlante-shared-specs` spec `domain-label`.
- The shared text-validation rules already exist and must not be reimplemented by web fields — source: `atlante-shared-specs` spec `text-length`.
- No existing web OpenSpec design-system capability was present when this change was started — source: `openspec list --json` and `openspec/specs/` inspection.
- Course reference for overlays, loading buttons, toast behavior, text growth, reduced motion, accessibility, and production preview exclusion: `https://github.com/philipplackner/cardigan-frontend/blob/09-design-system/openspec/specs/web-design-system/spec.md`.

## Out of scope

- Feature screens or composites, including authentication, boards, tasks, columns, and shared-label CRUD.
- Changes to shared domain/API contracts, backend behavior, authentication, persistence, offline behavior, or feature-specific validation/copy.
- Runtime token downloads, Figma CI access, automatic overlay breakpoints, or a formal accessibility audit.

## Deferred

- Align the client snapshot and local generator with the agreed versioned schema in `atlante-design-tokens` — settle before: implementation
- Approve Figma presentation mappings for all 20 domain label identifiers before implementing domain-colored chips — settle before: implementation
- Verify Inter source and redistribution license before bundling font assets — settle before: implementation
- Define complete Figma metrics for the display typography role before mapping it to a semantic text style — settle before: implementation
