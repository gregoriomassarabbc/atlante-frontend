# responsive-app-shell Specification

## Purpose

Defines the responsive application shell and navigation modes that preserve the Atlante Figma layout across phone, tablet, and browser viewports.

## Requirements

### Requirement: Phone application navigation
At phone widths through 779px, the application SHALL use a compact header and bottom navigation. The shell SHALL remain usable in portrait and landscape frame states.

#### Scenario: Phone portrait
- **WHEN** the viewport is exactly 390px wide and 780px tall
- **THEN** the shell SHALL show compact header content and bottom navigation

#### Scenario: Phone upper boundary
- **WHEN** the viewport is exactly 779px wide
- **THEN** the shell SHALL show compact header content and bottom navigation

#### Scenario: Narrow browser portrait
- **WHEN** the viewport is exactly 760px wide and 1200px tall
- **THEN** the shell SHALL show the phone compact header and bottom navigation

### Requirement: Tablet application navigation
At widths from 780px through 1199px, the application SHALL use a compact 72px sidebar navigation mode. Child content SHALL remain visible alongside the compact navigation.

#### Scenario: Landscape at the tablet threshold
- **WHEN** the viewport is exactly 780px wide and 390px tall
- **THEN** the shell SHALL show compact sidebar navigation, because navigation mode follows viewport width rather than device family or orientation

#### Scenario: Tablet portrait
- **WHEN** the viewport is exactly 834px wide and 940px tall
- **THEN** the shell SHALL show a compact sidebar and the main application area

#### Scenario: Tablet landscape
- **WHEN** the viewport is exactly 940px wide and 834px tall
- **THEN** the shell SHALL show a compact sidebar and preserve the main application area's child content

#### Scenario: Tablet upper boundary
- **WHEN** the viewport is exactly 1199px wide
- **THEN** the shell SHALL show compact sidebar navigation

### Requirement: Browser application navigation
At widths of 1200px and wider, the application SHALL use the browser-width workspace shell with a full sidebar and main application area.

#### Scenario: Browser landscape
- **WHEN** the viewport is exactly 1200px wide and 760px tall
- **THEN** the shell SHALL show the full workspace sidebar and main area

### Requirement: Theme and visual state compatibility
The responsive shell SHALL follow the operating-system light or dark preference without a user theme-selection control and accept child content without implementing product loading, empty, error, or populated screens. Shell verification SHALL use inert test content; feature-specific Figma state rendering is deferred to the corresponding feature changes.

#### Scenario: Theme switch
- **WHEN** the operating system changes from the light theme to the dark theme
- **THEN** the shell SHALL change its semantic presentation without changing navigation structure or route state

#### Scenario: Shell accepts test content
- **WHEN** inert child content is supplied to the shell in each navigation mode
- **THEN** that content SHALL remain visible in the main application area without requiring a product screen or backend data
