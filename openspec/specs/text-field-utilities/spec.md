# text-field-utilities Specification

## Purpose

Provides pure web helpers for the shared Atlante text contract, without introducing form submission or backend integration.

## Requirements

### Requirement: Text is normalized consistently
The web SHALL expose a pure non-password normalization helper implementing `text-length` > `Text is normalized before validation`. The referenced store is the sole definition of the normalization rule.

#### Scenario: Helper receives surrounding whitespace
- **WHEN** the helper receives `"  Release\u00A0"`
- **THEN** its result SHALL be `"Release"` without submitting a request

#### Scenario: Multi-line field has mixed line endings
- **WHEN** the helper receives `"a\r\nb\rc"`
- **THEN** its result SHALL be `"a\nb\nc"`

### Requirement: Password normalization preserves whitespace
The web SHALL expose a pure password normalization helper implementing `text-length` > `Passwords are normalized without trimming`.

#### Scenario: Password has surrounding spaces
- **WHEN** the password helper receives `" Secret Pass 1 "`
- **THEN** its result SHALL retain both surrounding spaces, without submitting or comparing credentials

### Requirement: Length uses Unicode code points
The web SHALL expose a pure length helper implementing `text-length` > `Length is counted in Unicode code points`. Web unit tests SHALL exercise the shared rule through the normalization and length helpers.

#### Scenario: Emoji field content
- **WHEN** the length helper receives `"\u{1F44D}"` and `"\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"`
- **THEN** its results SHALL be 1 and 5 respectively

#### Scenario: Decomposed text
- **WHEN** `"e\u0301"` is passed through the non-password normalization helper and then the length helper
- **THEN** the normalized result SHALL be `"\u00E9"` and its length SHALL be 1

### Requirement: Invalid text characters are rejected
Character-validation helpers SHALL apply `text-length` > `Invalid characters are rejected` for single-line, multi-line, and password modes. Their unit tests SHALL distinguish permitted multi-line controls from forbidden controls and malformed Unicode.

#### Scenario: Control character in a single-line field
- **WHEN** the single-line helper receives `"a\tb"` or `"a\nb"`
- **THEN** its character-validation result SHALL be invalid

#### Scenario: Line break in a multi-line field
- **WHEN** the multi-line helper receives `"a\nb"`
- **THEN** its character-validation result SHALL be valid

#### Scenario: Multi-line tab
- **WHEN** the multi-line helper receives `"a\tb"`
- **THEN** its character-validation result SHALL be valid

#### Scenario: NUL in every field mode
- **WHEN** each of the single-line, multi-line, and password helpers receives `"a\u0000b"`
- **THEN** each character-validation result SHALL be invalid

#### Scenario: Unpaired surrogate in every field mode
- **WHEN** each of the single-line, multi-line, and password helpers receives `"\uD83D"` or `"\uDC00"` alone
- **THEN** each character-validation result SHALL be invalid

#### Scenario: Password contains a control character
- **WHEN** the password helper receives `"a\tb"` or `"a\nb"`
- **THEN** its character-validation result SHALL be invalid

### Requirement: Pure helpers and shared limits
The web SHALL expose normalization, character-validation, and length helpers without HTTP, form, authentication, or backend-error dependencies. Consumers SHALL have access to the limits defined by `core-domain-models` > `Shared field limits are available to the web`. Submission blocking and backend validation-message wiring remain obligations of later feature/API changes.

#### Scenario: Invalid text is reported without submission
- **WHEN** a character-validation helper receives text invalid for its field mode under the referenced shared rule
- **THEN** it SHALL return an invalid result without making a network request

#### Scenario: Consumer compares text length with a shared limit
- **WHEN** a consumer counts normalized text and reads the corresponding shared field-limit constant
- **THEN** the length and limit SHALL be available for comparison without requiring a field-specific validator or submission path
