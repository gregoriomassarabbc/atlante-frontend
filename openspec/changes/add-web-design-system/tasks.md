# Tasks

## 1. Token snapshot and typography foundation

- [x] 1.1 Review the `atlante-design-tokens` proposal and align the client snapshot and generator with its approved JSON schema; verify the root and schema before integration.
- [x] 1.2 Add the reviewed, pinned JSON snapshot and deterministic CSS generator; document the update/check workflow and verify generation is reproducible and the freshness command passes.
- [x] 1.3 Expose semantic light/dark CSS tokens and approved Graphite typography roles; add tests for OS theme selection, browser text scaling, and omission of the unresolved display role.
- [x] 1.4 Verify Inter's source and redistribution license and the display role's complete Figma metrics; add font/style assets only when approved, otherwise verify system fallbacks and omission remain in effect.

## 2. Web primitives

- [x] 2.1 Implement Compact and Touch buttons with the verified interaction states and accessible naming; test keyboard focus, disabled activation, loading spinner and busy semantics, blocked pointer/keyboard/accessibility activation, reactivation after loading, and form integration preventing implicit Enter resubmission while loading.
- [x] 2.2 Implement single-line and multiline fields that render caller-provided values, localized messages, and validation/save-error states without normalizing or validating text; verify title/general multiline auto-growth for initial values, edits, width and text-scaling changes, no inner scrollbar, and description-panel scrolling.
- [x] 2.3 Implement Accent, Success, and Warning semantic chips; verify tests keep them distinct from the 20 domain-label identifiers and block guessed mappings unless all Figma mappings are approved.
- [x] 2.4 Implement feedback banners, checkbox, and navigation-item primitives; preserve the exact Figma checkmark path while using `color/text/on-accent` paint in both themes, and test supplied visual/selection states and theme-aware paint without feature-specific data or copy.
- [x] 2.5 Implement bottom-center toasts with one visible at a time, close controls, replacement, persistent errors, and rightward dismissal only at 40 CSS px or more with horizontal-dominant movement; use controlled-time tests for 39px versus 40px, leftward/vertical gestures, 4-second success expiry, preserved remaining time during hover/focus/window-blur pauses, overlapping pause conditions, and cancellation of stale timers on replacement or removal.
- [x] 2.6 Implement explicit sheet/dialog layout and tone variants with a Web-only black scrim at 32% opacity (`rgba(0, 0, 0, 0.32)`) in both themes, modal focus containment, Tab/Shift+Tab wrapping, trigger-focus restoration, and ordinary Escape/scrim dismissal; test both-theme scrim rendering, Progress dialogs having no close control and ignoring dismissal until the caller ends progress, and verify any supported menus/popovers close on Escape/outside click and restore trigger focus.
- [x] 2.7 Restrict explicit bottom sheets to the existing phone navigation mode below 780 CSS px; verify the 200ms ease-out bottom entry when motion is allowed and no entry transition under reduced motion, close-action focus restoration, no drag movement/dismissal, and non-phone callers explicitly selecting another supported overlay variant without changing shell thresholds.
- [x] 2.8 Implement approximately 1.2-second skeleton shimmer using `color/bg/subtle` as the base and `color/bg/surface` as the highlight; verify reduced motion shows the static base and removes sliding/scaling from dialog, bottom-sheet, and toast entry/exit, including toast replacement and swipe dismissal.
- [x] 2.9 Require accessible names for icon-only controls, hide adjacent decorative icons, and implement keyboard-only focus rings, Highlighted menu/option states, and danger rings for focused error fields; verify scalable text, minimum control heights without clipping, and single-line ellipsis using existing tests and manual browser checks.
- [x] 2.10 Export the approved Board (Figma node 2337:2), Eye (2340:2), Warning (2371:222), and Close (2372:222) light/dark icon variants into shared React/CSS resources; record source-node provenance and verify appearance in both themes plus caller-localized accessible names for interactive icon-only uses. Do not substitute stock icons.

## 3. Shell integration and showcase

- [x] 3.1 Add the development-only component showcase for every supported component, Figma variant, size, and meaningful state in the active system theme; verify development rendering and inspect production build output, including emitted chunks, to prove both its route and showcase-only code are absent.
- [x] 3.2 Integrate generated semantic tokens into the existing shell, preserve OS-only theming and the 780px/1200px navigation breakpoints, and verify shell tests cover theme and breakpoint boundaries.
- [x] 3.3 Add generated-token freshness to CI and run the project's typecheck, lint, formatting, test, and production-build gates, including the production showcase-exclusion check; manually inspect responsive visuals, keyboard/focus behavior, text growth at browser font sizes and zoom, and reduced motion at phone, tablet, and desktop widths without adding Playwright or claiming a formal accessibility audit.
