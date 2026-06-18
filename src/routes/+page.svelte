<script lang="ts">
  import type { Cleat } from '$lib/types';
  import { queryCatalog, type Facets } from '$lib/data/catalog';
  import { FAMILY_INK, type ColorFamily } from '$lib/data/palette';
  import SpecimenTile from '$lib/components/SpecimenTile.svelte';
  import ProductViewer from '$lib/components/ProductViewer.svelte';

  let cleats = $state<Cleat[]>([]);
  let facets = $state<Facets>({ brand: {}, silhouette: {}, releaseYear: {}, colorFamily: {} });
  let loading = $state(true);

  let q = $state('');
  let brand = $state<string[]>([]);
  let silh = $state<string[]>([]);
  let year = $state<number[]>([]);
  let color = $state<string[]>([]);
  let mode = $state<'archive' | 'drops'>('archive');

  let selected = $state<Cleat | null>(null);
  let openRect = $state<DOMRect | null>(null);

  // Render cap per cluster so a 3k-specimen archive stays smooth; true totals stay
  // in the cluster headers + facet counts. Expanding a line reveals the rest.
  const CLUSTER_CAP = 60;
  let expanded = $state<Set<string>>(new Set());
  function expand(s: string) { expanded = new Set(expanded).add(s); }

  // Reactive query → the SurrealDB seam. Reads track these, re-run on any change.
  $effect(() => {
    const query = { q, brand: [...brand], silhouette: [...silh], releaseYear: [...year], colorFamily: [...color] };
    queryCatalog(query).then((r) => {
      cleats = r.cleats;
      facets = r.facets;
      loading = false;
    });
  });

  const FAMILY_ORDER: ColorFamily[] = ['black', 'white', 'grey', 'silver', 'gold', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'];

  const brandKeys = $derived(Object.keys(facets.brand).sort((a, b) => facets.brand[b] - facets.brand[a]));
  const silhKeys = $derived(Object.keys(facets.silhouette).sort((a, b) => facets.silhouette[b] - facets.silhouette[a]));
  const colorKeys = $derived(FAMILY_ORDER.filter((f) => facets.colorFamily[f]));
  const yearKeys = $derived(
    Object.keys(facets.releaseYear).map(Number).sort((a, b) => (a === 0 ? 1 : b === 0 ? -1 : b - a))
  );

  // Archive mode: cluster by YEAR OF RELEASE — the archive's primary axis.
  // Newest first; the Undated bucket (sentinel 0) always sorts last, never dropped.
  const clusters = $derived.by(() => {
    const by = new Map<number, Cleat[]>();
    for (const c of cleats) {
      const y = c.releaseYear ?? 0;
      (by.get(y) ?? by.set(y, []).get(y)!).push(c);
    }
    return [...by.entries()].sort((a, b) => (a[0] === 0 ? 1 : b[0] === 0 ? -1 : b[0] - a[0]));
  });

  // Drops mode: release-desc, Undated excluded (design 4.4).
  const drops = $derived(
    [...cleats].filter((c) => c.releaseYear !== 0).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  );

  const activeCount = $derived(brand.length + silh.length + year.length + color.length + (q ? 1 : 0));

  function toggle<T>(arr: T[], v: T): T[] {
    return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
  }
  function clearAll() { brand = []; silh = []; year = []; color = []; q = ''; }

  function open(cleat: Cleat) {
    const el = document.querySelector(`[data-flip-id="${cleat.id.replace(/"/g, '\\"')}"]`);
    openRect = (el?.getBoundingClientRect() as DOMRect) ?? null;
    selected = cleat;
  }
  function jumpTo(y: number) {
    document.getElementById(`yr-${y}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function yearLabel(y: number) { return y === 0 ? 'Undated' : String(y); }
</script>

<div class="archive">
  <!-- control bar -->
  <div class="controls">
    <div class="search">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" />
      </svg>
      <input placeholder="Search the archive — silhouette, brand, colorway…" bind:value={q} />
    </div>
    <div class="modes">
      <button class:active={mode === 'archive'} onclick={() => (mode = 'archive')}>Archive</button>
      <button class:active={mode === 'drops'} onclick={() => (mode = 'drops')}>Latest drops</button>
    </div>
    <span class="count">{cleats.length} specimens{activeCount ? ` · ${activeCount} filters` : ''}</span>
  </div>

  <div class="body">
    <!-- facet rail -->
    <aside class="rail">
      <div class="facet">
        <div class="fhead"><span>Brand</span></div>
        {#each brandKeys as b}
          <button class="opt" class:on={brand.includes(b)} onclick={() => (brand = toggle(brand, b))}>
            <span class="ck"></span><span class="lbl">{b}</span><span class="num">{facets.brand[b]}</span>
          </button>
        {/each}
      </div>

      <div class="facet">
        <div class="fhead"><span>Silhouette</span></div>
        {#each silhKeys as s}
          <button class="opt" class:on={silh.includes(s)} onclick={() => (silh = toggle(silh, s))}>
            <span class="ck"></span><span class="lbl">{s}</span><span class="num">{facets.silhouette[s]}</span>
          </button>
        {/each}
      </div>

      <div class="facet">
        <div class="fhead"><span>Color</span></div>
        {#each colorKeys as f}
          <button class="opt" class:on={color.includes(f)} onclick={() => (color = toggle(color, f))}>
            <i class="sw" style="background:{FAMILY_INK[f]}"></i><span class="lbl">{f}</span><span class="num">{facets.colorFamily[f]}</span>
          </button>
        {/each}
      </div>

      <div class="facet">
        <div class="fhead"><span>Year</span></div>
        {#each yearKeys as y}
          <button class="opt" class:on={year.includes(y)} onclick={() => (year = toggle(year, y))}>
            <span class="ck"></span><span class="lbl">{yearLabel(y)}</span><span class="num">{facets.releaseYear[y]}</span>
          </button>
        {/each}
      </div>

      {#if activeCount}
        <button class="clear" onclick={clearAll}>Clear all filters</button>
      {/if}
    </aside>

    <!-- grid -->
    <main class="grid-wrap">
      {#if mode === 'archive'}
        {#if clusters.length > 1}
          <nav class="jump">
            {#each clusters as [y, items]}
              <button onclick={() => jumpTo(y)}>{yearLabel(y)} <em>{items.length}</em></button>
            {/each}
          </nav>
        {/if}

        {#each clusters as [y, items]}
          {@const shown = expanded.has(String(y)) ? items.length : CLUSTER_CAP}
          <section class="cluster" id={`yr-${y}`}>
            <h2 class="ch"><span class="yr">{yearLabel(y)}</span><span class="hr"></span><span class="cnt">{items.length}</span></h2>
            <div class="grid">
              {#each items.slice(0, shown) as cleat, i (cleat.id)}
                <SpecimenTile {cleat} index={Math.min(i, 24)} onselect={open} />
              {/each}
            </div>
            {#if items.length > shown}
              <button class="more" onclick={() => expand(String(y))}>+ {items.length - shown} more from {yearLabel(y)}</button>
            {/if}
          </section>
        {/each}
      {:else}
        <section class="cluster">
          <h2 class="ch"><span class="yr">Latest drops</span><span class="hr"></span><span class="cnt">{drops.length}</span></h2>
          <div class="grid">
            {#each drops as cleat, i (cleat.id)}
              <SpecimenTile {cleat} index={Math.min(i, 24)} onselect={open} />
            {/each}
          </div>
        </section>
      {/if}

      {#if loading && cleats.length === 0}
        <p class="empty">Ingesting the archive from the headless API…</p>
      {:else if cleats.length === 0}
        <p class="empty">No specimens match. <button onclick={clearAll}>reset</button></p>
      {/if}
    </main>
  </div>
</div>

{#if selected}
  <ProductViewer cleat={selected} {openRect} onclose={() => (selected = null)} />
{/if}

<style>
  .archive { display: flex; flex-direction: column; gap: 18px; }

  .controls {
    display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
    padding-bottom: 14px; border-bottom: 1px solid var(--line);
  }
  .search {
    flex: 1; min-width: 260px; display: flex; align-items: center; gap: 9px;
    background: var(--card); border: 1px solid var(--line); border-radius: 2px; padding: 10px 13px;
    color: var(--ink-faint);
  }
  .search:focus-within { border-color: var(--ink-faint); }
  .search input {
    flex: 1; background: none; border: 0; outline: none; color: var(--ink);
    font-family: var(--mono); font-size: 12.5px; letter-spacing: 0.02em;
  }
  .search input::placeholder { color: var(--ink-faint); }

  .modes { display: flex; border: 1px solid var(--line); border-radius: 2px; overflow: hidden; }
  .modes button {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
    background: var(--card); color: var(--ink-soft); border: 0; padding: 9px 14px; cursor: pointer; transition: all 0.2s;
  }
  .modes button.active { background: var(--accent); color: #fff; }
  .count { font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.1em; color: var(--ink-faint); text-transform: uppercase; }

  .body { display: grid; grid-template-columns: 184px 1fr; gap: 26px; align-items: start; }

  .rail { position: sticky; top: 84px; display: flex; flex-direction: column; gap: 22px; }
  .facet { display: flex; flex-direction: column; gap: 2px; }
  .fhead { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-faint); padding: 0 0 7px; border-bottom: 1px solid var(--line); margin-bottom: 5px; }
  .opt {
    display: flex; align-items: center; gap: 8px; width: 100%;
    background: none; border: 0; padding: 5px 4px; cursor: pointer; border-radius: 2px;
    font-family: var(--mono); font-size: 11.5px; color: var(--ink-soft); transition: background 0.15s, color 0.15s;
  }
  .opt:hover { background: #ebe6da; color: var(--ink); }
  .opt.on { color: var(--accent); }
  .ck { width: 9px; height: 9px; border: 1px solid var(--ink-faint); border-radius: 1px; flex-shrink: 0; }
  .opt.on .ck { background: var(--accent); border-color: var(--accent); }
  .sw { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 0 1px rgba(28,27,22,0.18) inset; }
  .lbl { flex: 1; text-align: left; text-transform: capitalize; }
  .num { color: var(--ink-faint); font-size: 10px; }
  .opt.on .num { color: var(--accent); }
  .clear {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--ink-soft); background: none; border: 1px solid var(--line); border-radius: 2px; padding: 8px; cursor: pointer; transition: all 0.2s;
  }
  .clear:hover { color: var(--ink); border-color: var(--ink-faint); }

  .grid-wrap { display: flex; flex-direction: column; gap: 30px; }
  .jump { display: flex; flex-wrap: wrap; gap: 6px; }
  .jump button {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.06em; color: var(--ink-soft);
    background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 4px 10px; cursor: pointer; transition: all 0.2s;
  }
  .jump button:hover { color: var(--accent); border-color: var(--accent); }
  .jump button em { font-style: normal; color: var(--ink-faint); margin-left: 3px; }

  .cluster { display: flex; flex-direction: column; gap: 14px; scroll-margin-top: 80px; }
  .ch { display: flex; align-items: center; gap: 14px; margin: 0; }
  .ch .yr { font-family: var(--serif); font-size: 22px; color: var(--ink); letter-spacing: -0.01em; }
  .ch .hr { flex: 1; height: 1px; background: var(--line); }
  .ch .cnt { font-family: var(--mono); font-size: 11px; color: var(--ink-faint); }

  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(208px, 1fr)); gap: 14px; }

  .more {
    align-self: start; margin-top: 4px;
    font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.06em; text-transform: uppercase;
    color: var(--ink-soft); background: none; border: 1px solid var(--line); border-radius: 999px;
    padding: 7px 14px; cursor: pointer; transition: all 0.2s;
  }
  .more:hover { color: var(--accent); border-color: var(--accent); }

  .empty { font-family: var(--mono); font-size: 13px; color: var(--ink-soft); padding: 40px 0; text-align: center; }
  .empty button { color: var(--accent); background: none; border: 0; cursor: pointer; font: inherit; text-decoration: underline; }

  @media (max-width: 760px) {
    .body { grid-template-columns: 1fr; }
    .rail { position: static; flex-direction: row; flex-wrap: wrap; gap: 16px; }
    .facet { flex: 1; min-width: 130px; }
  }
</style>
