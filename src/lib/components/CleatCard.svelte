<script lang="ts">
  import type { Cleat } from '$lib/types';
  import { showEntryFlow, preselectedCleat } from '$lib/stores/ui';
  
  let { cleat } = $props<{ cleat: Cleat }>();

  function handleAddToWiki() {
    preselectedCleat.set(cleat);
    showEntryFlow.set(true);
  }
</script>

<div 
  class="group bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 relative border border-gray-200 p-4 m-2"
>
  <img 
    src={cleat.imageUrl} 
    alt={cleat.name} 
    class="w-full h-48 object-cover rounded-lg"
  />
  
  <!-- Add to Wiki Overlay -->
  <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl pointer-events-none">
    <button 
      class="px-6 py-3 bg-primary text-white font-black uppercase tracking-wider rounded-full pointer-events-auto hover:scale-105 transition-transform flex items-center gap-2 shadow-xl"
      onclick={handleAddToWiki}
    >
      <span class="i-ph-plus-bold"></span>
      Add to Wiki
    </button>
  </div>

  <div class="mt-4">
    <div class="flex justify-between items-start">
      <h3 class="text-xl font-bold text-gray-900 leading-tight">
        {cleat.name}
      </h3>
      <span 
        class="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800"
      >
        {cleat.brand}
      </span>
    </div>
    
    <p class="mt-2 text-sm text-gray-600 line-clamp-2">
      {cleat.description}
    </p>
    
    <div class="mt-4 flex flex-wrap gap-2">
      {#each cleat.tags as tag}
        <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
          #{tag}
        </span>
      {/each}
    </div>
    
    <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
      <span>Released: {cleat.releaseDate}</span>
      <span class="i-ph-arrow-right-bold group-hover:text-primary transition-colors"></span>
    </div>
  </div>
</div>
