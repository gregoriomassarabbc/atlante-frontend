# Tasks

## 1. Token snapshot and typography foundation

- [ ] 1.1 Review the `atlante-design-tokens` proposal and align the client snapshot and generator with its approved JSON schema; verify the root and schema before integration.
- [ ] 1.2 Add the reviewed, pinned JSON snapshot and deterministic CSS generator; document the update/check workflow and verify generation is reproducible and the freshness command passes.
- [ ] 1.3 Expose semantic light/dark CSS tokens and approved Graphite typography roles; add tests for OS theme selection, browser text scaling, and omission of the unresolved display role.
- [ ] 1.4 Verify Inter's source and redistribution license and the display role's complete Figma metrics; add font/style assets only when approved, otherwise verify system fallbacks and omission remain in effect.

## 2. Web primitives

- [ ] 2.1 Implement Compact and Touch buttons with the verified interaction states and accessible naming; add component tests for state rendering, keyboard focus, and disabled activation.
- [ ] 2.2 Implement single-line and multiline fields that render caller-provided values, localized messages, and validation/save-error states; add tests proving field presentation does not normalize or validate caller input.
- [ ] 2.3 Implement Accent, Success, and Warning semantic chips; verify tests keep them distinct from the 20 domain-label identifiers and block guessed mappings unless all Figma mappings are approved.
- [ ] 2.4 Implement feedback banners, toast, skeleton, checkbox, navigation-item, and explicit sheet/dialog variants; add tests for supplied state and explicit layout/tone selection.

## 3. Shell integration and showcase

- [ ] 3.1 Add the development-only component showcase and verify its examples render in development while the production build exposes no showcase product route.
- [ ] 3.2 Integrate generated semantic tokens into the existing shell, preserve OS-only theming and the 780px/1200px navigation breakpoints, and verify shell tests cover theme and breakpoint boundaries.
- [ ] 3.3 Add generated-token freshness to CI and run the project's typecheck, lint, formatting, test, and production-build gates; manually inspect responsive visuals at phone, tablet, and desktop widths without adding Playwright.
