<script lang="ts">
  import type { Cleat } from '$lib/types';
  import BootSpecimen from './BootSpecimen.svelte';

  let { cleat, detail = false, seed = 0 } = $props<{ cleat: Cleat; detail?: boolean; seed?: number }>();

  // Real photo when we have one; the illustrated specimen is the broken-media
  // fallback so the grid never shows a torn-image icon (design 5.3).
  let broken = $state(false);
</script>

{#if cleat.imageUrl && !broken}
  <img
    class="photo"
    class:blend={detail}
    src={cleat.imageUrl}
    alt={cleat.name}
    loading="lazy"
    onerror={() => (broken = true)}
  />
{:else}
  <BootSpecimen families={cleat.colorFamily ?? []} {detail} {seed} />
{/if}

<style>
  .photo {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  /* multiply only on the single hero image (viewer) — too costly per-tile at scale */
  .photo.blend { mix-blend-mode: multiply; }
</style>
