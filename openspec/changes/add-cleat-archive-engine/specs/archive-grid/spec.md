## ADDED Requirements

### Requirement: Dense 2D indexed grid
The system SHALL present cleats as a dense, deterministic 2D grid with a catalog/index
aesthetic (compact tiles, stable ordering, visible structured metadata), not a hype-store
card layout.

#### Scenario: Browsing the archive
- **WHEN** a user opens the archive
- **THEN** cleats are shown as a dense grid of tiles, each showing image, name, brand, and year
- **AND** the same query always yields the same deterministic tile order

#### Scenario: Every ingested cleat is reachable
- **WHEN** the catalog contains cleats across many years
- **THEN** all of them are browsable through the grid (via paging or virtualized scroll)
- **AND** none are hidden by the default view

### Requirement: Year clustering
The system SHALL group cleats into clusters by `releaseYear`, including an explicit "Undated"
cluster, and SHALL let the user jump to a year cluster.

#### Scenario: Clusters render newest-first
- **WHEN** the archive loads without filters
- **THEN** year clusters are displayed newest year first
- **AND** the "Undated" cluster is shown as its own labeled group

#### Scenario: Jumping to a year
- **WHEN** a user selects a year cluster
- **THEN** the grid scrolls/filters to cleats from that year
- **AND** the active year is visually indicated

### Requirement: Latest drops surface
The system SHALL surface the most recent releases as a distinct "latest" view derived from the
same catalog, without a separate data source.

#### Scenario: Latest view
- **WHEN** a user opens the "latest" view
- **THEN** cleats are ordered by most recent release first from the catalog
- **AND** "Undated" cleats are excluded from the latest view
