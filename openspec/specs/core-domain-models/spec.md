# core-domain-models Specification

## Purpose

Defines web domain representations for Atlante's shared Board, Column, Card, Label, and User concepts without coupling them to HTTP DTOs or presentation components.

**Shared contract references:**

The referenced `atlante-shared-specs` store is the sole definition of domain rules. This capability represents backend-owned data; it does not implement backend allocation, deletion, authorization, or concurrency behavior.

- Identity: `domain-board` > `Boards have a backend-assigned identifier`; `domain-column` > `Columns have a backend-assigned identifier`; `domain-card` > `Cards have a backend-assigned identifier`; `domain-label` > `Labels have a backend-assigned identifier`; `domain-user` > `Users have a backend-assigned identifier`.
- Relationships: `domain-column` > `A column belongs to exactly one board`; `domain-card` > `A card stays in one board`; `domain-label` > `Labels are shared across a user's boards`; `domain-user` > `Boards and labels belong to exactly one user`.
- Field limits: `domain-board` > `Board name`, `Board key format`; `domain-column` > `Column name`; `domain-card` > `Card title`, `Card description`; `domain-label` > `Label name`; `domain-user` > `Email identifies exactly one user`, `Passwords follow one composition rule`.
- Ordering: `domain-ordering` > `Columns have dense positions in their board`, `Cards have dense positions in their column`, `Order is defined only by positions`.
- Timestamps: `domain-board` > `Board timestamps`; `domain-column` > `Column timestamps`; `domain-card` > `Card timestamps`; `domain-label` > `Label timestamps`.
- Other entity data: `domain-board` > `Board key never changes`; `domain-card` > `Card number is unique per board and never reused`, `Card display ID`, `Display ID is not a card's identity`, `Card labels are a set sorted by name`; `domain-label` > `Label color is a palette name`; `domain-user` > `Email identifies exactly one user`.

## Requirements

### Requirement: Shared entity identity and relationships
Core domain types SHALL expose the identity, relationship, and other entity data from the shared contract references above, independently of React and HTTP DTOs. They SHALL represent backend-owned values without implementing backend allocation or lifecycle operations.

#### Scenario: Card belongs to its board column
- **WHEN** a consumer constructs a card domain value from supplied identity and relationship data
- **THEN** it SHALL be able to read the supplied card, board, and column identifiers without importing React or HTTP DTOs

#### Scenario: Label is user-owned
- **WHEN** a consumer constructs a label domain value from supplied identity and relationship data
- **THEN** it SHALL be able to read the supplied label and owner identifiers without a board-specific label type

### Requirement: Shared field limits are available to the web
The web domain SHALL expose field-limit constants for each field listed in the shared contract references above. The referenced requirements, not this local capability, define the limit values and field rules.

#### Scenario: Domain consumer validates a field
- **WHEN** a consumer reads a supported field's limit constants
- **THEN** they SHALL match the limits in that field's referenced shared requirement

### Requirement: Ordering and timestamps are domain data
Core domain types SHALL expose position and timestamp values from the shared ordering and timestamp references above. Representing supplied values SHALL NOT renumber positions or derive timestamps from UI state.

#### Scenario: Board content is loaded
- **WHEN** a consumer constructs column and card domain values with supplied positions and timestamps
- **THEN** it SHALL be able to read those supplied values unchanged

#### Scenario: Data representation does not depend on UI order
- **WHEN** the same supplied column and card values are represented in a different array order
- **THEN** their position and timestamp values SHALL remain unchanged
