# Atlante frontend

This file contains repository-level decisions. The `.github/skills/react-*/SKILL.md` files provide detailed implementation patterns; if a skill conflicts with this file, follow this file and flag the conflict so the guidance can be reconciled.

## Project context

- This is a React 19 + TypeScript single-page frontend built with Vite. Today it is a minimal scaffold: `index.html` loads `src/main.tsx`, which mounts `src/App.tsx` in `StrictMode`.
- The intended application structure and implementation patterns are documented in `.github/skills/react-*/SKILL.md`. Read the relevant skill before implementing in that area; those skills describe the target architecture, not proof that its dependencies or scaffolding are already installed.
- The target structure is feature-first: `src/app` wires routes and app-wide providers, `src/features/<feature>` owns feature code, and `src/core` contains substantial cross-feature shared concerns. Features must not import one another; share code through `core`. Keep feature API modules independent of UI and hooks.
- `src/app` is the only layer that wires all features together. Core code must not depend on app or feature code. Promote code to `core` when a second feature needs it; do not create product features or scope that the user has not requested.
- The skills describe TanStack Router, TanStack Query, generated OpenAPI/Zod types, Tailwind, React Hook Form, i18next, Vitest, MSW, and Playwright. Check `package.json` and configuration before using any of them. Add dependencies and setup only when needed for an agreed implementation; do not assume the scaffold already has them.

## Tech Stack

| Area | Intended choice | Current scaffold |
|---|---|---|
| App and build | React 19, TypeScript, Vite, npm; client-side SPA | React, TypeScript, and Vite are installed; no SSR framework |
| Routing | TanStack Router with file-based routes | Not installed/configured |
| Server state | TanStack Query v5 | Not installed/configured |
| API contract | Atlante backend OpenAPI; generated Zod schemas and TypeScript DTOs | Spec sync, generator, and generated client schemas are not set up |
| Forms | React Hook Form + Zod | Not installed/configured |
| UI | Tailwind CSS v4; shared Radix-based components in `core/ui` using Figma tokens | Not installed/configured |
| Icons and typography | Figma-exported SVG React components; Inter per the Figma typography tokens | No design system installed |
| Drag and drop | dnd-kit, matching designed board interactions and accessibility requirements | Not installed/configured |
| Localization | react-i18next; English resources initially | Not installed/configured |
| Lint and format | Oxlint; Prettier when formatting scripts are added | Oxlint is installed with a small current ruleset; Prettier is not configured |
| Tests | Vitest, React Testing Library, user-event, MSW; Playwright for critical local-backend journeys | No test runner or test scripts configured |

The React screen skill describes React Compiler behavior, but the current Vite setup does not configure the compiler; verify before relying on automatic memoization. Treat the intended choices as the target stack, not as installed dependencies. Add and configure packages as the feature work needs them rather than installing the whole stack up front.

## Architecture

Atlante's frontend is a browser SPA for the Atlante Spring Boot REST API, with the backend's OpenAPI document as the API contract. The intended structure is feature-first: `src/app` owns routing, app-wide providers, and composition; `src/core` holds substantial shared concerns such as API/auth, design system, localization, and utilities; and `src/features/<feature>` owns its domain types, API/mappers, hooks, and components. The app layer may compose features, but features must not import one another; share cross-feature code through `core`. Within a feature, keep domain types independent, API code independent of presentation, and screens focused on rendering. Route files stay thin, server data belongs in TanStack Query, and shareable/reloadable navigation state belongs in the URL. This architecture is a target and does not imply these folders or libraries already exist.

## Features

The Figma file currently describes these product areas: access/authentication; workspace and board-list management; shared labels; kanban boards and columns; cards; and board import/export. The Shared States page also defines unsaved-change behavior that can be used across flows. These are design-derived areas, not a finalized API/module contract; confirm the backend OpenAPI and user-approved scope before creating a feature, route, or endpoint. Password recovery screens are explicitly deferred under Authentication.

## Project Decisions

### Backend and hosting

- The backend owns database access and authorization; frontend route guards are for user experience, not security. Do not use Supabase Auth, a Supabase client SDK for application database access, or the Supabase MCP in this frontend.
- API routes follow the backend contract under `/api/v1/<plural-resource>`. The frontend skills assume a same-origin `/api` setup, but the deployment origin and `/api` proxy are not established yet. Confirm hosting, proxy, CORS, and CSRF behavior with the backend before implementing them.

### API contract

- The frontend integrates with the Atlante Kotlin/Spring Boot REST API. Treat the OpenAPI snapshot committed in the Atlante backend as the API contract. Its documented location is `src/test/resources/openapi/` in the current backend layout and `app/src/test/resources/openapi/` after the planned module migration; check the backend's current layout before syncing. Do not use any other project's spec or invent endpoints, fields, enum values, or error codes.
- Once the API layer is implemented, follow `react-data-layer`: generate DTO schemas/types from the Atlante spec, validate responses, map DTOs to frontend domain types in feature API modules, and keep generated files unedited. The generator and API sync/generate scripts are not set up yet; propose the tooling before adding it. If a required contract detail is missing, report it rather than guessing.

### Authentication

- The intended browser auth model is an access token held in memory and a backend-issued HttpOnly refresh-token cookie; the backend is being amended to provide the cookie. Follow the updated Atlante contract for cookie path and attributes. Do not implement refresh against a guessed contract. Never make the refresh cookie readable to JavaScript, put secrets in `VITE_` variables, or store tokens in browser-readable storage.
- The backend instructions currently scope authentication to register, login, refresh, and logout; do not add auth flows from the designs until the API contract and backend scope are updated.
- **Password recovery is deferred:** Figma `01 Access` also contains forgot-password, recovery-requested, set-new-password, unavailable-reset-link, and reset-complete flows. These are outside the backend's current auth scope and are not part of the current frontend scope. Do not implement them or invent endpoints unless the user expands the backend/API scope.
- Once auth is implemented, follow `react-security` for refresh coordination and session cleanup, including clearing user-scoped query data on logout. Confirm browser support and fallback behavior before relying on cross-tab APIs.

### Theme and localization

- Figma defines light and dark semantic colors. The target UI skill follows the system theme through CSS variables, without per-component `dark:` variants; use the actual Atlante Figma tokens described below, not the skill's illustrative token names.
- The target localization setup is react-i18next with typed keys and English resources initially. Put user-facing text in translations and format dates and numbers using the active locale; do not assume additional languages or a language switcher.

### External services and browser support

- No frontend analytics or error-reporting service is configured. Ask before adding an external service or third-party script; never send credentials, tokens, or personal data in diagnostic output.
- Support the current and previous major versions of Chrome, Edge, Firefox, and Safari, including Safari on iOS and Chrome on Android. Check compatibility and provide an agreed fallback before relying on browser-specific APIs.

## Design source of truth

- **Figma is the single source of truth for frontend visual design.** Use the Atlante team library: [Figma design system](https://www.figma.com/design/O61wxesxW9PyN7Yu84gHqm/Gregorio-Massara-s-team-library?node-id=2317-2&t=PMvwarIr0X2mNy6s-1).
- Do not invent or independently design UI. Use the configured `figma` MCP server to inspect the relevant node and variables before implementing a visual component or screen. If Figma context cannot be accessed, stop and tell the user; do not approximate from memory or screenshots.
- Start a Figma MCP session for the file, discover the relevant pages and frames through metadata, and inspect every designed state and viewport needed. Load the relevant Figma design-to-code and MCP-use skills, and follow the connected server's supported read workflow; use design context/screenshots for visual details where supported and variables for tokens. Do not rely on transient frame IDs in code or durable guidance.
- If an MCP call fails, tell the user which call failed and for which node. If a required screen, state, responsive variant, or behavior is not designed—or Figma conflicts with the API contract—stop and ask which existing design pattern or contract decision to follow. Do not fill the gap with a guessed UI.
- Build shared UI in `core/ui` to match Figma components, variants, states, and Foundations. Use the actual Figma token names and values below rather than illustrative token names or values in skill examples. Do not use raw colors, arbitrary spacing/radius values, or ad hoc variants. Export Figma icons and follow the `react-ui-components` usage rules.
- Do not connect to or use the Supabase MCP from this frontend project. Backend data access and Supabase operations belong to the backend.
- Do not create or change UI design unless the user asks for implementation; a Figma link or instruction-file task alone is not authorization to create screens.

### Figma catalog and design conventions

The file is organized into these pages; use the relevant page as the design reference for the work:

| Figma page | Designed areas |
|---|---|
| `00 Design System` | Buttons, text and multiline inputs, label chips, icons, banners, auth story, board/task/column, navigation item, sheets, dialogs, toast, skeleton, checkbox |
| `01 Access` | Sign-in, account creation, forgot password, recovery requested, set new password, unavailable reset link, password-reset completion |
| `02 Workspace` | Board list and empty workspace, board create/edit/delete, account menu |
| `03 Shared Labels` | Shared-label library and label create/edit/delete |
| `04 Boards` | Kanban board, empty board, label filtering, board options, column create/rename/reorder |
| `05 Cards` | Card create/edit/detail, labels, moving and deleting cards |
| `06 Import & Export` | File selection, validation, preview, label matching, import progress/result, export |
| `07 Shared States` | Unsaved changes |

Figma frames include meaningful variants for light/dark themes, phone/tablet/browser in portrait and landscape, and success, loading, validation, save/load failure, empty, and other flow-specific states. Inspect the specific feature frames and annotations rather than assuming every state applies to every screen. For example, the board design notes that on phones the column tabs select a drop target; preserve the designed interaction and do not infer alternate drag/drop controls.

The authored frame sizes include phone portrait `390x780`, phone landscape `780x390`, tablet portrait `834x940`, tablet landscape `940x834`, browser portrait `760x1200`, and browser landscape `1200x760`. These are design examples, not definitions of CSS breakpoints. Inspect all relevant orientations and themes. In particular, do not assume a `1440px` desktop frame or blindly use breakpoint examples from the skills when the actual Figma frames or theme differ.

Figma's inspected token collections are:

- Colors: `Color Light` and `Color Dark` define matching semantic names: `color/bg/{canvas,surface,subtle}`, `color/text/{primary,muted,on-accent}`, `color/border/default`, `color/accent/{primary,subtle}`, and `color/feedback/{success,success-subtle,warning,warning-subtle,danger,danger-subtle}`. The `Graphite Primitives` collection contains light/dark primitives; prefer semantic colors in UI code.
- Spacing: `spacing/{xs,sm,md,lg,xl,2xl}` = `4, 8, 12, 16, 24, 32` px.
- Radius: `radius/{sm,md,lg}` = `8, 10, 14` px.
- Typography primitives use `Inter`, weights `400/500/600`, and sizes `caption 10`, `metadata 11`, `label 12`, `body 14`, `section-title 21`, `page-title 23`, `panel-title 25`, `phone-title 28`, and `display 30` px.

The current Figma tokens therefore supersede conflicting illustrative skill examples (including Geist/Geist Mono, 20px spacing, and 1440px desktop assumptions). Use the matching Figma styles/tokens and confirm any needed responsive breakpoint values from the actual Foundations/theme before implementing them.

Some frames contain sample boards, cards, email addresses, or credentials marked as visual references. Treat those as illustrative content only: do not make them production defaults, real credentials, or backend seed data.

## Application patterns

- For pages, follow `react-routing`: keep route files thin, use typed route params/search, put reloadable/shareable state in the URL, and prefetch page data through route loaders when configured.
- For presentation, follow `react-presentation-mvi`: Root components wire data and actions; Screen components render props; use a reducer/view-model hook when screen UI state or side effects warrant it. Keep server state in TanStack Query, not copied into reducer state.
- For API/server state, follow `react-data-layer` and `react-server-state`: feature API functions use the shared HTTP client, query options live alongside feature API code, and mutations explicitly update or invalidate cache.
- Follow `react-error-handling` for typed API errors and translated user-facing messages. Never display raw `error.message`.
- Follow `react-security` for browser security and the intended HttpOnly refresh-cookie model above; use the backend's updated contract for exact auth behavior.
- Use named exports, `type` aliases, function components, and no barrel files as described by `react-project-structure`. The scaffold's default-exported `App` is existing bootstrap code, not the target convention for new product modules. Match the repository's formatting and verify lint rules before adding import boundaries or other conventions that require tooling changes.

## Accessibility

- Follow `react-ui-components` and `react-screen-architecture` for semantic elements, accessible names, visible focus, keyboard interaction, and reduced motion. Shared dialogs, menus, and popovers should use the accessible primitives described by the UI skill.
- When implementing drag and drop, provide keyboard and touch support and screen-reader announcements. Follow the actual Figma interaction; raise any accessibility gap or missing design rather than assuming it is accepted or inventing a new control.

## Testing

These are target test layers, not a claim that the tooling is installed:

| Layer | Scope |
|---|---|
| Unit | Pure reducers, mappers, schemas, and utilities without DOM or I/O; control time where needed |
| Screen | Render the Screen and its children with supplied state and actions |
| Feature and API | Exercise real UI, queries, HTTP client, and mappers against MSW |
| Route | Exercise routing, loaders, guards, and not-found behavior with MSW |
| E2E | Critical journeys in a browser against a local Atlante backend |

- Follow `react-unit-testing` for distinct break vectors and `react-integration-testing` for role-based interactions and DTO-shaped MSW responses based on the Atlante contract. Do not mock project modules when the network can be intercepted.
- E2E tests are not a routine merge gate: run them when requested or before release, using isolated test data and a local backend, never a deployed service or Supabase.

## Commands

Available in the current scaffold:

- `npm run dev` — start Vite.
- `npm run build` — run `tsc -b` and create the Vite production build.
- `npm run lint` — run Oxlint.
- `npm run preview` — serve the production build locally.

There is currently no test runner or test script in `package.json`. The skills' target testing setup is Vitest + Testing Library/MSW, with Playwright for critical end-to-end flows. Once Vitest is installed and configured, run a single test with `npx vitest <path/to/test-file>`; do not present that as runnable before setup exists.

The target verification gates are typecheck, lint, format check, unit/component/integration tests, and build once their scripts are configured.

## Git Workflow

- Ask before creating a commit. Never push without explicit user approval.
- When asked to commit, keep each commit to a verified logical change, use Conventional Commits, inspect the worktree and index, and stage only intended paths or hunks. Preserve unrelated work.
- Keep generated API artifacts with the corresponding contract update. Do not commit secrets, skip hooks, amend commits, or rewrite history without explicit approval.

## Decision Rules

- Ask about unspecified product behavior, validation, dependencies, new feature or core modules, and external services rather than inventing them. A target architecture does not authorize implementation of all its components.
- When Figma, the API, or a skill conflicts with a project decision, explain the conflict and wait for agreement before changing that decision. Raise relevant accessibility and contract trade-offs rather than silently accepting them.

## Open Items

Confirm these before implementing dependent work:

- Availability and location of the Atlante backend's generated OpenAPI snapshot, and the frontend's schema generator and sync process.
- The backend's web refresh-cookie contract, production origin/proxy, and resulting CORS/CSRF requirements.
- Responsive breakpoints and any required Figma states or behavior that cannot be found in the relevant designs.
- Browser-compatible refresh coordination and fallback behavior; refresh/logout rate limiting remains undecided in the backend instructions.

## Skill Map

Load the matching repository-local skill before working in its area; if it is not exposed for invocation, read its `SKILL.md` directly.

| Skill | Use for |
|---|---|
| [react-project-structure](skills/react-project-structure/SKILL.md) | Feature/core layout, dependencies, providers, and lint boundaries |
| [react-routing](skills/react-routing/SKILL.md) | Routes, URL state, navigation, loaders, and guards |
| [react-presentation-mvi](skills/react-presentation-mvi/SKILL.md) | Root/Screen composition, view-model hooks, reducers, and forms |
| [react-screen-architecture](skills/react-screen-architecture/SKILL.md) | State placement, effects, responsiveness, focus, and animation |
| [react-ui-components](skills/react-ui-components/SKILL.md) | Components, design tokens, icons, localization, and accessibility |
| [react-data-layer](skills/react-data-layer/SKILL.md) | OpenAPI, HTTP, DTOs, mappers, and API configuration |
| [react-server-state](skills/react-server-state/SKILL.md) | Queries, mutations, caching, and pagination |
| [react-error-handling](skills/react-error-handling/SKILL.md) | API failures, error messages, validation, and retries |
| [react-security](skills/react-security/SKILL.md) | Auth, tokens, browser security, storage, and redirects |
| [react-unit-testing](skills/react-unit-testing/SKILL.md) | Tests for pure logic and schemas |
| [react-integration-testing](skills/react-integration-testing/SKILL.md) | Screen, feature, route, API, and Playwright tests |

## Code conventions

- Write application code in TypeScript/TSX using React's automatic JSX runtime.
- The current scaffold uses single-quoted strings and omits semicolons. TypeScript checks unused locals and parameters; Oxlint treats Rules of Hooks violations as errors and warns about non-component exports from component files.
- The future project skills prefer named exports and `type` over `interface`; follow those when extending the target architecture, except where TypeScript module augmentation requires an interface.
