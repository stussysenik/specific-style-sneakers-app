## ADDED Requirements

### Requirement: Persistent single source of truth
The system SHALL store all cleat records in a single durable SurrealDB Cloud instance,
accessed only from server-side SvelteKit endpoints. The browser SHALL NOT connect to the
database directly.

#### Scenario: Server restart preserves the archive
- **WHEN** the SvelteKit server restarts
- **THEN** all previously ingested cleats remain queryable from SurrealDB Cloud
- **AND** no cleat data is stored in browser IndexedDB or server memory as a source of truth

#### Scenario: Browser never receives DB credentials
- **WHEN** a client renders any page
- **THEN** SurrealDB credentials are never sent to the browser
- **AND** all cleat reads/writes occur through `/api/*` endpoints

### Requirement: KicksDB ingest with normalization
The system SHALL ingest cleats from KicksDB as a one-way ingest source and upsert them as
normalized `cleat` records. Reads and search SHALL NOT call KicksDB directly.

#### Scenario: Ingesting a KicksDB product
- **WHEN** an ingest is triggered for a KicksDB product with brand, name, colorway, releaseDate, and image
- **THEN** a `cleat` record is upserted with stable id, `name`, `brand`, `colorway`, `releaseDate`, `imageUrl`, and `tags`
- **AND** re-ingesting the same product updates the existing record rather than duplicating it

#### Scenario: Reads do not hit the external API
- **WHEN** a user searches or browses the archive
- **THEN** results are served from SurrealDB only
- **AND** no request is made to KicksDB during the read

### Requirement: Derived color family and release year
The system SHALL derive `colorFamily` and `releaseYear` at ingest time from the raw colorway
string and release date.

#### Scenario: Colorway maps to color families
- **WHEN** a cleat is ingested with colorway "Black/Volt/White"
- **THEN** its `colorFamily` set includes `black`, `green` (volt), and `white`
- **AND** an unmapped colorway token is logged for later palette-map review

#### Scenario: Missing release date buckets as Undated
- **WHEN** a cleat is ingested with an empty or unparseable releaseDate
- **THEN** its `releaseYear` is the sentinel bucket rendered as "Undated"
- **AND** the cleat still appears in the catalog
