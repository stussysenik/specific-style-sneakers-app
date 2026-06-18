## ADDED Requirements

### Requirement: Curiosity blocks pinned to a cleat
The system SHALL let a curator attach unstructured "blocks" to a cleat. A block has a `type`
of `image`, `link`, `note`, or `player-wore-it`, plus optional `body`, `mediaUrl`, `sourceUrl`,
and `credit`. Blocks SHALL be linked to a cleat via a graph edge.

#### Scenario: Adding a note block
- **WHEN** a curator adds a `note` block with body text to a cleat
- **THEN** the block is stored and linked to that cleat
- **AND** it appears on the cleat's detail view

#### Scenario: Blocks render on the cleat detail
- **WHEN** a user opens a cleat that has blocks
- **THEN** all linked blocks are displayed alongside the structured catalog data
- **AND** image/link blocks render their media or link preview

### Requirement: Player-wore-it block with sourced photo
The system SHALL support a `player-wore-it` block type carrying a `player` name, a `mediaUrl`
(photo of the player wearing the cleat), and a `sourceUrl` with visible `credit`.

#### Scenario: Recording a player association
- **WHEN** a curator adds a `player-wore-it` block with player "Mbappé", a photo URL, and a source URL
- **THEN** the cleat shows that a player wore it, with the photo and a visible source credit link
- **AND** the source URL is retained as provenance even if the photo later fails to load

#### Scenario: Broken photo is surfaced, not hidden
- **WHEN** a `player-wore-it` block's `mediaUrl` fails to load
- **THEN** the UI shows a broken-media state with the player name and source credit still visible
- **AND** the block is not silently dropped
