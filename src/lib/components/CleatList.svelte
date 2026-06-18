<script lang="ts">
  import { timeList$ } from '$lib/stores/cleats';
  import { toSvelteStore } from '$lib/utils/rx-to-svelte';
  import CleatCard from './CleatCard.svelte';
  
  const cleats = toSvelteStore(timeList$, []);
</script>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
  {#if $cleats}
    {#each $cleats as cleat (cleat.id)}
      <CleatCard {cleat} />
    {/each}
  {:else}
    <div class="col-span-full flex-center h-64">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  {/if}
</div>
