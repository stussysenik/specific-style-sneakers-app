## Context

Current state: SvelteKit 2 + Svelte 5 + UnoCSS + RxJS. `db.ts` connects to `mem://`
on the server and `indxdb://cleatwiki` in the browser — two divergent, non-durable
stores. `kicksdb.ts` hits KicksDB live on every search; `+page.svelte` renders a
hype-store card grid; a separate `/dag` view draws an "evolutionary" graph.

Target state: one durable **SurrealDB Cloud (free tier)** instance is the source of
truth *and* the search engine. KicksDB becomes an ingest source. The UI is a dense,
indexed 2D archive (year clusters + facets) with are.na-style curiosity blocks and
local collections. Single user for now.

## Goals / Non-Goals

**Goals:**
- One persistent truth: every cleat ever ingested is retained AND the latest drops are
  discoverable from the same store.
- Fast discovery: full-text search + brand/year/color facets feel instant at the scale
  of thousands–tens-of-thousands of cleats, using only SurrealDB.
- Structured spine + unstructured curiosities: hard catalog fields plus freeform blocks
  (including curated "player wore it" with a sourced photo).
- Save-and-collect: pin cleats and blocks into named collections.

**Non-Goals:**
- Auth, accounts, public profiles, forum threads, moderation (Phase 2).
- Scraping player data or any external search service (Algolia/Orama/Typesense).
- Perceptual color extraction from images (we derive a coarse `colorFamily` from text).
- Redesigning the evolutionary DAG.

## Decisions

**D1 — SurrealDB Cloud as single truth + search; server-side only.**
Browser never holds DB credentials. All DB access flows through SvelteKit endpoints
under `/api/*`; `db.ts` connects once (per server runtime) to `wss://<cloud>` using
`SURREAL_URL/NS/DB/USER/PASS`. Removes the mem/indxdb split-brain.
*Alternative considered:* keep IndexedDB for offline — rejected; it reintroduces two
truths and breaks shared facets. Offline can return in Phase 2 as a read cache.

**D2 — KicksDB is ingest, not runtime.** An ingest endpoint pulls KicksDB results and
upserts normalized `cleat` records. Reads/search/facets never call KicksDB directly.
"Latest drops" = `ORDER BY releaseYear DESC, releaseDate DESC` over the catalog. Ingest
can be triggered on-demand (admin search) now; a scheduled sync is Phase 2.

**D3 — Derive `colorFamily` + `releaseYear` at ingest.** colorway is free text
(`"Black/Volt/White"`); we tokenize it against a fixed palette map → one or more
`colorFamily` tags (e.g. `black`, `volt→green`, `white`). `releaseYear` parsed from
`releaseDate`; missing/garbage dates map to the sentinel year bucket `0` rendered as
**"Undated."** This makes color search and year clusters trivial set-membership queries.
*Alternative:* perceptual color from image pixels — deferred (Non-Goal); coarse text
mapping is good enough and free.

**D4 — SurrealDB native full-text for search; facets via aggregation.** Define
`ANALYZER` + `DEFINE INDEX ... SEARCH` on `name`, `brand`, `colorway`. Facet counts come
from grouped `SELECT count() GROUP BY brand|releaseYear|colorFamily`. Typo-tolerance and
ranking are hand-tuned (the accepted trade-off of choosing SurrealDB over Algolia).

**D5 — Curiosity blocks as a related table.** `block` records
(`type: image|link|note|player-wore-it`, `body`, `mediaUrl`, `sourceUrl`, `credit`,
`createdAt`) linked to a cleat via a `RELATE cleat->has_block->block` edge (reuses the
existing graph-edge pattern from `linkCleats`). `player-wore-it` is just a block whose
`type` carries a `player` field + `mediaUrl` (the wearing photo) + `sourceUrl` (credit).
Photo references are **stored URLs we vet**, surfaced with visible source credit — we do
not promise hosting yet, but we record provenance so hotlink rot is detectable.

**D6 — Collections are local/single-account now.** A `collection` record owns an ordered
set of items, each item referencing either a `cleat` or a `block`. No `owner`/ACL fields
are enforced yet, but the schema reserves an `owner` field (nullable) so Phase-2 multi-user
is additive, not a migration.

**D7 — RxJS stores re-point at SurrealDB endpoints.** `searchTerm$` debounce → `/api/search`
(now SurrealDB-backed) returning `{ cleats, facets }`. Facet selections become query params;
the grid subscribes to the merged result. Keeps the existing reactive-store ergonomics.

## Risks / Trade-offs

- **SurrealDB FT relevance < Algolia.** Mitigation: tune analyzers, add prefix matching,
  keep dataset normalized; revisit only if search quality complaints appear.
- **Free-tier limits (storage/connections/cold starts).** Mitigation: single pooled
  server connection; lean records; paginate grid; monitor row counts. Escalate to paid
  tier or self-host if limits bite.
- **`colorFamily` text mapping is coarse** ("Crimson/University Red" must map to `red`).
  Mitigation: maintain an explicit synonym→family map; log unmapped tokens for review.
- **Undated cleats pollute clusters.** Mitigation: explicit "Undated" bucket, never silently
  dropped or guessed.
- **Hotlinked block photos rot / copyright.** Mitigation: store `sourceUrl` + `credit`;
  Phase 2 can add hosted-copy ingestion. Surface broken-image state in UI.
- **No auth while "saving posts."** Acceptable for solo; `owner` field reserved so adding
  auth later is additive.

## Migration Plan

1. Provision SurrealDB Cloud free-tier; add env keys; rewrite `db.ts` to server-side `wss://`.
2. Define schema + analyzers + FT/facet indexes (idempotent `DEFINE ... IF NOT EXISTS`).
3. Backfill: run ingest over a seed set of silhouettes (Mercurial, Predator, Tiempo, X,
   Phantom, Copa, Ultra…) to populate the archive.
4. Re-point stores/endpoints; replace homepage grid; ship detail + blocks + collections.
5. Rollback: ingest is idempotent upsert; reverting code restores prior UI. The DB is
   additive — no destructive migration of existing data.

## Open Questions

- Exact KicksDB fields available for reliable `releaseDate`/colorway across brands?
- Pagination strategy for the full archive grid (virtualized vs. paged) at target scale?
- Canonical palette → `colorFamily` map (how many families: 12? 16?).
