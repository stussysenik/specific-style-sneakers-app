<script lang="ts">
  import CleatDAG from '$lib/components/CleatDAG.svelte';
  import { refreshWiki } from '$lib/stores/cleats';
  import { onMount } from 'svelte';

  onMount(() => {
    refreshWiki();
  });
</script>

<div class="px-4">
  <div class="mb-8">
    <h2 class="text-3xl font-black text-gray-900 tracking-tight">Evolutionary DAG</h2>
    <p class="text-gray-500 mt-1">Tracing the lineage of every silhouette.</p>
  </div>
  
  <div class="bg-white rounded-2xl shadow-inner border border-gray-100 min-h-[600px]">
    <CleatDAG />
  </div>
</div>
