# Spec Delta

## MODIFIED Requirements

### Requirement: Theme and visual state compatibility
The responsive shell SHALL follow the operating-system light or dark preference without a user theme-selection control and accept child content without implementing product loading, empty, error, or populated screens. Shell verification SHALL use inert test content; feature-specific Figma state rendering is deferred to the corresponding feature changes.

#### Scenario: Theme switch
- **WHEN** the operating system changes from the light theme to the dark theme
- **THEN** the shell SHALL change its semantic presentation without changing navigation structure or route state

#### Scenario: Shell accepts test content
- **WHEN** inert child content is supplied to the shell in each navigation mode
- **THEN** that content SHALL remain visible in the main application area without requiring a product screen or backend data
