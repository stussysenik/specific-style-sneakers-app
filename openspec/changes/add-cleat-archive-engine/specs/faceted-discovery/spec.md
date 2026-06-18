## ADDED Requirements

### Requirement: Full-text search over the catalog
The system SHALL provide full-text search across cleat `name`, `brand`, and `colorway` using
SurrealDB native full-text indexes, served through a server endpoint.

#### Scenario: Search as you type
- **WHEN** a user types a query
- **THEN** matching cleats are returned ranked by relevance from SurrealDB
- **AND** results update as the query changes (debounced)

#### Scenario: No external search service
- **WHEN** any search executes
- **THEN** it is answered by SurrealDB only
- **AND** no Algolia/Orama/Typesense or other external search service is contacted

### Requirement: Clickable brand, year, and color facets
The system SHALL provide brand, release-year, and color-family facets with counts, and SHALL
let the user toggle facet values to filter the grid.

#### Scenario: Filtering by color family
- **WHEN** a user clicks the `red` color facet
- **THEN** the grid shows only cleats whose `colorFamily` includes `red`
- **AND** "Crimson/University Red" cleats are included via the palette synonym map

#### Scenario: Combining facets
- **WHEN** a user selects brand `Nike` and year `2022`
- **THEN** the grid shows only Nike cleats released in 2022
- **AND** facet counts reflect the remaining matching cleats

#### Scenario: Facet counts reflect the catalog
- **WHEN** facets are displayed
- **THEN** each facet value shows the number of matching cleats
- **AND** selecting a value never shows a count that contradicts the rendered results
