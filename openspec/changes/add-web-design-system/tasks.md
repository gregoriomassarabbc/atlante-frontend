# Tasks

## 1. Token snapshot and typography foundation

- [ ] 1.1 Review the `atlante-design-tokens` proposal and align the client snapshot and generator with its approved JSON schema; verify the root and schema before integration.
- [ ] 1.2 Add the reviewed, pinned JSON snapshot and deterministic CSS generator; document the update/check workflow and verify generation is reproducible and the freshness command passes.
- [ ] 1.3 Expose semantic light/dark CSS tokens and approved Graphite typography roles; add tests for OS theme selection, browser text scaling, and omission of the unresolved display role.
- [ ] 1.4 Verify Inter's source and redistribution license and the display role's complete Figma metrics; add font/style assets only when approved, otherwise verify system fallbacks and omission remain in effect.

## 2. Web primitives

- [ ] 2.1 Implement Compact and Touch buttons with the verified interaction states and accessible naming; test keyboard focus, disabled activation, loading spinner and busy semantics, blocked pointer/keyboard/accessibility activation, reactivation after loading, and form integration preventing implicit Enter resubmission while loading.
- [ ] 2.2 Implement single-line and multiline fields that render caller-provided values, localized messages, and validation/save-error states without normalizing or validating text; verify title/general multiline auto-growth for initial values, edits, width and text-scaling changes, no inner scrollbar, and description-panel scrolling.
- [ ] 2.3 Implement Accent, Success, and Warning semantic chips; verify tests keep them distinct from the 20 domain-label identifiers and block guessed mappings unless all Figma mappings are approved.
- [ ] 2.4 Implement feedback banners, checkbox, and navigation-item primitives; add tests for supplied visual and selection state without feature-specific data or copy.
- [ ] 2.5 Implement bottom-center toasts with one visible at a time, close controls, replacement, persistent errors, and right-swipe dismissal; use controlled-time tests for 4-second success expiry, preserved remaining time during hover/focus/window-blur pauses, overlapping pause conditions, and cancellation of stale timers on replacement or removal.
- [ ] 2.6 Implement explicit sheet/dialog layout and tone variants with modal focus containment, Tab/Shift+Tab wrapping, trigger-focus restoration, and ordinary Escape/scrim dismissal; test Progress dialogs having no close control and ignoring dismissal until the caller ends progress, and verify any supported menus/popovers close on Escape/outside click and restore trigger focus.
- [ ] 2.7 Restrict explicit bottom sheets to the existing phone navigation mode below 780 CSS px; verify bottom entry when motion is allowed, close-action focus restoration, no drag movement/dismissal, and non-phone callers explicitly selecting another supported overlay variant without changing shell thresholds.
- [ ] 2.8 Implement approximately 1.2-second skeleton shimmer and reduced-motion handling; verify preference changes make skeletons static and remove sliding/scaling from dialog, bottom-sheet, and toast entry/exit, including toast replacement and swipe dismissal.
- [ ] 2.9 Require accessible names for icon-only controls, hide adjacent decorative icons, and implement keyboard-only focus rings, Highlighted menu/option states, and danger rings for focused error fields; verify scalable text, minimum control heights without clipping, and single-line ellipsis using existing tests and manual browser checks.

## 3. Shell integration and showcase

- [ ] 3.1 Add the development-only component showcase for every supported component, Figma variant, size, and meaningful state in the active system theme; verify development rendering and inspect production build output, including emitted chunks, to prove both its route and showcase-only code are absent.
- [ ] 3.2 Integrate generated semantic tokens into the existing shell, preserve OS-only theming and the 780px/1200px navigation breakpoints, and verify shell tests cover theme and breakpoint boundaries.
- [ ] 3.3 Add generated-token freshness to CI and run the project's typecheck, lint, formatting, test, and production-build gates, including the production showcase-exclusion check; manually inspect responsive visuals, keyboard/focus behavior, text growth at browser font sizes and zoom, and reduced motion at phone, tablet, and desktop widths without adding Playwright or claiming a formal accessibility audit.
