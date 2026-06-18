## ADDED Requirements

### Requirement: Save cleats and blocks into named collections
The system SHALL let the user create named collections and add either a cleat or a curiosity
block to a collection as an ordered item.

#### Scenario: Saving a cleat to a collection
- **WHEN** a user saves a cleat to a collection named "Speed boots"
- **THEN** the cleat is added as an item in that collection
- **AND** opening the collection lists the saved cleat

#### Scenario: Saving a block to a collection
- **WHEN** a user saves a curiosity block to a collection
- **THEN** the block is added as an item referencing that block
- **AND** the collection can hold both cleats and blocks together

#### Scenario: Save persists across sessions
- **WHEN** a user saves an item and returns later
- **THEN** the saved item is still present in the collection
- **AND** the collection survives a server restart (stored in SurrealDB Cloud)

### Requirement: Multi-user reserved, not enforced
The system SHALL reserve a nullable `owner` field on collections for future multi-user support
without enforcing authentication or access control in this phase.

#### Scenario: Solo use without auth
- **WHEN** a user creates a collection in the current phase
- **THEN** no sign-in is required and the collection is usable
- **AND** the `owner` field exists on the record but is not required or access-checked
