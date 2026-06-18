## Why

The app today is a glossy hype-store card grid backed by a non-persistent server DB
(`mem://`) and a divergent per-browser IndexedDB. We want the opposite: a fast,
scientific **discovery engine** that shows *all* the cleats as a dense, indexed,
2D archive — structured catalog data (brand, silhouette, colorway, year) braided
with unstructured **are.na-style curiosities** (a photo of a player wearing it, a
link, a note) that you can save into collections. It must preserve the full history
*and* surface the latest drops from one durable source of truth.

## What Changes

- **BREAKING** — Make SurrealDB Cloud (free tier) the single persistent source of
  truth and search engine. Remove the `mem://` server connection and the in-browser
  `indxdb://` connection; all DB access moves server-side behind SvelteKit endpoints.
- Treat KicksDB as an **ingest** source, not the runtime: normalize fetched products
  into SurrealDB and **derive `colorFamily` and `releaseYear` at ingest time**.
- Replace the hype-card homepage with a **dense, deterministic 2D archive grid**
  clustered by year, with brand badges and a catalog/index aesthetic.
- Add **faceted discovery**: full-text search plus clickable brand / year / color
  facets, all served by SurrealDB native full-text indexes (no external search service).
- Add **curiosity blocks**: are.na-style blocks (image / link / note / `player-wore-it`
  with a photo URL + source credit) pinned to a cleat. "Which players wore this" is a
  curated block type, not a scraped feed.
- Add **collections**: save cleats and blocks into named collections. Solo/single-account
  for now; multi-user/forum schema is reserved but not built (Phase 2).

## Capabilities

### New Capabilities
- `cleat-catalog`: Ingest cleats from KicksDB into SurrealDB Cloud as the persistent,
  normalized structured spine; derive `colorFamily` and `releaseYear` at ingest; serve
  all reads from SurrealDB via server endpoints.
- `archive-grid`: Dense, static, deterministic 2D grid of cleats clustered by release
  year — the "indexed archive" presentation layer.
- `faceted-discovery`: Full-text search and clickable brand/year/color facets over the
  catalog, powered by SurrealDB full-text indexes and aggregation.
- `curiosity-blocks`: are.na-style unstructured blocks (image/link/note/player-wore-it)
  pinned to cleats, including curated player associations with sourced photo references.
- `collections`: Save cleats and curiosity blocks into named collections for a single
  user, with multi-user sharing reserved for a later phase.

### Modified Capabilities
<!-- No existing OpenSpec specs yet; this is the first change. -->

## Impact

- **Data layer**: `src/lib/services/db.ts` (replace mem/indxdb with server-side Cloud
  connection), `src/lib/services/surreal.ts` (schema, FT indexes, derivations, queries),
  `src/lib/services/kicksdb.ts` (ingest-time normalization). New `.env.local` keys:
  `SURREAL_URL`, `SURREAL_NS`, `SURREAL_DB`, `SURREAL_USER`, `SURREAL_PASS` (keep
  `KICKS_DB_API_KEY`).
- **API**: extend `src/routes/api/search/+server.ts`; add ingest + facet + blocks +
  collections endpoints under `src/routes/api/`.
- **UI**: replace `+page.svelte` / `CleatCard.svelte` / `CleatList.svelte` presentation
  with the archive grid + facet rail + cleat detail (blocks) + collections views.
- **Stores**: `src/lib/stores/cleats.ts` switches from live-KicksDB search to
  SurrealDB-backed search/facets.
- **Dependencies**: no new search dependency; relies on existing `surrealdb.js` and a
  SurrealDB Cloud free-tier instance.
- **Non-goals (this change)**: auth, public profiles, forum threads, scraping pipelines,
  image color-vision extraction, the evolutionary DAG redesign.
