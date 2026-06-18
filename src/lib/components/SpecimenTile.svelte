<script lang="ts">
  import type { Cleat } from '$lib/types';
  import { FAMILY_INK, type ColorFamily } from '$lib/data/palette';
  import Specimen from './Specimen.svelte';

  let { cleat, index = 0, onselect } = $props<{
    cleat: Cleat;
    index?: number;
    onselect?: (cleat: Cleat) => void;
  }>();

  const yearLabel = $derived(cleat.releaseYear === 0 ? 'UNDATED' : String(cleat.releaseYear));
</script>

<button
  class="tile"
  style="--i:{index}"
  onclick={() => onselect?.(cleat)}
  aria-label={`Open ${cleat.name}, ${cleat.brand}, ${yearLabel}`}
>
  <header class="meta">
    <span class="cat">{cleat.catalogNo}</span>
    <span class="swatches">
      {#each (cleat.colorFamily ?? []).slice(0, 3) as fam}
        <span class="dot" style="background:{FAMILY_INK[fam as ColorFamily]}" title={fam}></span>
      {/each}
    </span>
  </header>

  <div class="plate" data-flip-id={cleat.id}>
    <Specimen {cleat} seed={index} />
  </div>

  <footer class="label">
    <span class="name">{cleat.name}</span>
    <span class="sub">{cleat.brand} · {yearLabel}</span>
  </footer>
</button>

<style>
  .tile {
    display: flex;
    flex-direction: column;
    text-align: left;
    width: 100%;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 2px;
    padding: 0;
    cursor: pointer;
    color: inherit;
    overflow: hidden;
    transition: border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
    animation: rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    animation-delay: calc(min(var(--i) * 20ms, 420ms)); /* clamp for large grids */
  }
  .tile:hover {
    border-color: var(--accent);
    transform: translateY(-3px);
    box-shadow: 0 14px 30px -16px rgba(28, 27, 22, 0.4);
  }
  .tile:focus-visible { outline: 1px solid var(--accent); outline-offset: 2px; }

  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 11px 5px;
  }
  .cat { font-family: var(--mono); font-size: 10px; letter-spacing: 0.14em; color: var(--ink-faint); }
  .swatches { display: flex; gap: 4px; }
  .dot { width: 7px; height: 7px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(28, 27, 22, 0.18) inset; }

  .plate {
    aspect-ratio: 16 / 11;
    padding: 8px 14px 12px;
    background: #fff; /* matches the white StockX bg → seamless, no blend cost */
    border-bottom: 1px solid var(--line-soft);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 12px 14px;
  }
  .name {
    font-family: var(--serif);
    font-size: 14.5px;
    line-height: 1.18;
    color: var(--ink);
    letter-spacing: -0.01em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .sub {
    font-family: var(--mono);
    font-size: 10.5px;
    letter-spacing: 0.08em;
    color: var(--ink-soft);
    text-transform: uppercase;
  }

  @keyframes rise {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
