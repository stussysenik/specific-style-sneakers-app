## 1. Persistence: SurrealDB Cloud as single truth
- [ ] 1.1 Provision a SurrealDB Cloud free-tier instance; create namespace + database
- [ ] 1.2 Add env keys to `.env.local`: `SURREAL_URL`, `SURREAL_NS`, `SURREAL_DB`, `SURREAL_USER`, `SURREAL_PASS`
- [ ] 1.3 Rewrite `src/lib/services/db.ts` to a single server-side `wss://` connection (remove `mem://` and `indxdb://`); pool/reuse one connection per server runtime
- [ ] 1.4 Define schema idempotently (`DEFINE ... IF NOT EXISTS`): `cleat`, `block`, `collection`, edges `has_block`, `evolves_to`
- [ ] 1.5 Define analyzer + full-text `SEARCH` indexes on `cleat.name`, `cleat.brand`, `cleat.colorway`; secondary indexes on `brand`, `releaseYear`, `colorFamily`

## 2. Ingest + derivations (cleat-catalog)
- [ ] 2.1 Build palette synonym → `colorFamily` map (e.g. volt→green, crimson/university red→red); log unmapped tokens
- [ ] 2.2 Update `src/lib/services/kicksdb.ts` to normalize products and derive `colorFamily` + `releaseYear` (Undated sentinel) at ingest
- [ ] 2.3 Update `upsertCleat` in `src/lib/services/surreal.ts` to write derived fields and be idempotent
- [ ] 2.4 Add `POST /api/ingest` endpoint (admin-triggered) that pulls KicksDB and upserts; reads never call KicksDB
- [ ] 2.5 Backfill seed silhouettes (Mercurial, Predator, Tiempo, X, Phantom, Copa, Ultra, …)

## 3. Search + facets (faceted-discovery)
- [ ] 3.1 Rewrite `GET /api/search` to query SurrealDB full-text and return `{ cleats, facets }`
- [ ] 3.2 Add facet aggregation queries (count GROUP BY brand / releaseYear / colorFamily) honoring active filters
- [ ] 3.3 Re-point `src/lib/stores/cleats.ts` from live KicksDB to the SurrealDB-backed endpoint; facet selections as query params
- [ ] 3.4 Build the facet rail UI (brand / year / color toggles with counts)

## 4. Archive grid (archive-grid)
- [ ] 4.1 Replace `src/routes/+page.svelte` homepage with the dense 2D indexed grid (catalog aesthetic)
- [ ] 4.2 Rework `CleatCard.svelte` / `CleatList.svelte` into compact deterministic tiles (image, name, brand, year)
- [ ] 4.3 Implement year clustering with an explicit "Undated" group + jump-to-year
- [ ] 4.4 Add the "latest drops" view (release-desc, excludes Undated) from the same catalog
- [ ] 4.5 Add paging or virtualized scroll so every ingested cleat is reachable

## 5. Curiosity blocks (curiosity-blocks)
- [ ] 5.1 Add `POST /api/cleats/:id/blocks` and `GET` for a cleat's blocks; `RELATE cleat->has_block->block`
- [ ] 5.2 Build cleat detail view rendering structured data + blocks (image/link/note/player-wore-it)
- [ ] 5.3 Implement `player-wore-it` block: player name + photo `mediaUrl` + `sourceUrl`/credit; broken-media fallback state
- [ ] 5.4 Add the curator "add block" UI (reuse the existing entry-flow pattern)

## 6. Collections (collections)
- [ ] 6.1 Add collection CRUD endpoints; `collection` holds ordered items referencing `cleat` or `block`; nullable `owner`
- [ ] 6.2 Add "save to collection" affordance on grid tiles, cleat detail, and blocks
- [ ] 6.3 Build the collections view (list collections; open one to see saved cleats + blocks)

## 7. Verification
- [ ] 7.1 Visually verify the archive grid, facets, year clusters, detail+blocks, and collections via the running app (FlowDeck/dev server)
- [ ] 7.2 Confirm persistence: restart server, data survives; confirm browser holds no DB creds
- [ ] 7.3 Confirm reads never hit KicksDB (network check); confirm color/year facets behave per spec scenarios
- [ ] 7.4 `npm run check` passes (svelte-check) with no type errors
