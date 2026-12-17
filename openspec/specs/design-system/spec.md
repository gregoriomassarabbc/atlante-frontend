# design-system Specification

## Purpose

Defines the web-specific visual and interaction contract for reusable components and their development showcase, grounded in approved design tokens and browser behavior.

## Requirements

### Requirement: Web semantic theme tokens
Web design-system components SHALL use the approved semantic token values and SHALL follow the operating-system light or dark preference without a user theme-selection control.

#### Scenario: Light preference
- **WHEN** the operating system requests a light color scheme
- **THEN** web components SHALL present the approved light semantic colors

#### Scenario: Dark preference
- **WHEN** the operating system requests a dark color scheme
- **THEN** web components SHALL present the approved dark semantic colors without changing layout or navigation

### Requirement: Web typography roles
Web typography utilities SHALL expose the approved named Graphite text roles, preserve browser text scaling, and omit the unresolved display role until its complete metrics are approved.

#### Scenario: Browser text scaling
- **WHEN** a user increases the browser's text scale
- **THEN** web typography SHALL remain scalable rather than fixing text to an unscalable size

#### Scenario: Unresolved display role
- **WHEN** a consumer requests a semantic typography role
- **THEN** no display role SHALL be offered until its Figma metrics are approved

### Requirement: Web button variants and states
Web buttons SHALL provide Compact and Touch sizes and represent the verified default, hover, pressed, focus, disabled, and loading states while retaining caller-provided text and accessible naming.

#### Scenario: Pointer hover
- **WHEN** a pointer hovers over an enabled button
- **THEN** the button SHALL present its hover state

#### Scenario: Keyboard focus
- **WHEN** keyboard navigation focuses a button
- **THEN** the button SHALL present its designed focus state

#### Scenario: Disabled button
- **WHEN** a caller marks a button disabled
- **THEN** the button SHALL present the disabled state and SHALL NOT activate

### Requirement: Web fields display caller-provided state
Single-line and multiline web fields SHALL display their caller-provided value, focus, and validation or save-error state without implementing domain validation or changing the shared text contract.

#### Scenario: Caller reports a validation error
- **WHEN** a caller supplies a field error state and message
- **THEN** the field SHALL present its error appearance and caller-provided message

#### Scenario: Caller updates a field value
- **WHEN** a caller supplies a new field value
- **THEN** the field SHALL display that value without normalizing or validating it

### Requirement: Web semantic chips preserve domain colors
Web design-system chips SHALL expose only the verified Accent, Success, and Warning semantic tones until approved mappings exist for every shared domain-label color identifier.

#### Scenario: Semantic chip tone
- **WHEN** a consumer selects one of the verified semantic tones
- **THEN** the chip SHALL present that tone without claiming it is a domain-label color mapping

#### Scenario: Unmapped domain color
- **WHEN** a domain-label color identifier has no approved Figma mapping
- **THEN** the design system SHALL NOT silently substitute one of the three semantic tones

### Requirement: Web feedback and utility states
Web banners, toast, skeleton, checkbox, and navigation-item primitives SHALL expose the verified Figma visual states without introducing feature-specific data or copy.

#### Scenario: Checkbox selection
- **WHEN** a caller supplies checked or unchecked state
- **THEN** the checkbox SHALL present the matching state

#### Scenario: Feedback banner
- **WHEN** a caller selects error, warning, or success feedback
- **THEN** the banner SHALL present the corresponding semantic variant

### Requirement: Web overlays use explicit variants
Web sheets and dialogs SHALL use an explicit supported layout and tone variant and SHALL NOT infer a layout from new viewport-width thresholds.

#### Scenario: Explicit sheet layout
- **WHEN** a consumer requests a side or bottom sheet
- **THEN** the sheet SHALL use the requested layout

#### Scenario: Explicit dialog tone and layout
- **WHEN** a consumer requests a centered or bottom neutral or warning dialog
- **THEN** the dialog SHALL use the requested tone and layout

### Requirement: Web component showcase is development-only
The web project SHALL provide a development-only showcase for browsing the supported reusable components and their verified states; it SHALL NOT be available as a production product route.

#### Scenario: Local development
- **WHEN** a developer runs the web app in development mode
- **THEN** the developer SHALL be able to browse the component showcase

#### Scenario: Production build
- **WHEN** the web app is built for production
- **THEN** the development-only showcase SHALL NOT be exposed as a product route
