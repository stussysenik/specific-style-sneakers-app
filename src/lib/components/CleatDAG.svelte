<script lang="ts">
  import { dag$ } from '$lib/stores/cleats';
  import { toSvelteStore } from '$lib/utils/rx-to-svelte';
  import type { Cleat } from '$lib/types';
  
  const allCleats = toSvelteStore(dag$, []);
  
  // Basic layout logic for DAG
  function computeLayout(cleats: Cleat[]) {
    const levels: Map<string, number> = new Map();
    const visited: Set<string> = new Set();

    function getLevel(id: string): number {
      if (levels.has(id)) return levels.get(id)!;
      const cleat = cleats.find(c => c.id === id);
      if (!cleat || cleat.parents.length === 0) {
        levels.set(id, 0);
        return 0;
      }
      
      const parentLevels = cleat.parents.map(p => getLevel(p));
      const level = Math.max(...parentLevels) + 1;
      levels.set(id, level);
      return level;
    }

    cleats.forEach(c => getLevel(c.id));

    const nodesByLevel: Cleat[][] = [];
    levels.forEach((level, id) => {
      if (!nodesByLevel[level]) nodesByLevel[level] = [];
      const cleat = cleats.find(c => c.id === id);
      if (cleat) nodesByLevel[level].push(cleat);
    });

    return nodesByLevel;
  }

  let layout = $derived($allCleats ? computeLayout($allCleats) : []);
  
  const NODE_WIDTH = 200;
  const NODE_HEIGHT = 80;
  const LEVEL_GAP = 150;
  const NODE_GAP = 40;

  function getPos(level: number, index: number, totalInLevel: number) {
    const x = level * (NODE_WIDTH + LEVEL_GAP) + 100;
    const y = index * (NODE_HEIGHT + NODE_GAP) + 100;
    return { x, y };
  }
</script>

<div class="w-full h-full overflow-auto bg-gray-900 p-20 relative min-h-[800px]">
  <svg class="absolute inset-0 pointer-events-none w-[3000px] h-[3000px]">
    <defs>
      <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
        <polygon points="0 0, 10 3.5, 0 7" fill="#4f46e5" />
      </marker>
    </defs>
    
    {#if $allCleats}
      {#each $allCleats as cleat}
        {#each cleat.children as childId}
          {@const parentLevel = layout.findIndex(l => l.some(c => c.id === cleat.id))}
          {@const parentIndex = layout[parentLevel].findIndex(c => c.id === cleat.id)}
          {@const childLevel = layout.findIndex(l => l.some(c => c.id === childId))}
          {@const childIndex = layout[childLevel].findIndex(c => c.id === childId)}
          
          {#if parentLevel !== -1 && childLevel !== -1}
            {@const start = getPos(parentLevel, parentIndex, layout[parentLevel].length)}
            {@const end = getPos(childLevel, childIndex, layout[childLevel].length)}
            
            <path 
              d="M {start.x + NODE_WIDTH} {start.y + NODE_HEIGHT/2} 
                 C {start.x + NODE_WIDTH + LEVEL_GAP/2} {start.y + NODE_HEIGHT/2},
                   {end.x - LEVEL_GAP/2} {end.y + NODE_HEIGHT/2},
                   {end.x} {end.y + NODE_HEIGHT/2}"
              stroke="#4f46e5" 
              stroke-width="2"
              fill="none"
              marker-end="url(#arrowhead)"
              class="opacity-40"
            />
          {/if}
        {/each}
      {/each}
    {/if}
  </svg>

  <div class="relative z-10 flex">
    {#each layout as levelNodes, level}
      <div class="flex flex-col gap-[40px]" style="margin-right: {LEVEL_GAP}px">
        {#each levelNodes as cleat, index}
          <div 
            class="group relative w-[200px] h-[80px] bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 flex items-center gap-3 transition-all hover:bg-white/20 hover:scale-105 cursor-pointer"
            id={cleat.id}
          >
            <img src={cleat.imageUrl} alt={cleat.name} class="w-12 h-12 object-cover rounded-lg bg-black" />
            <div class="flex-1 min-w-0">
              <p class="text-[10px] text-primary font-bold uppercase tracking-wider">{cleat.brand}</p>
              <h4 class="text-white text-xs font-bold truncate">{cleat.name}</h4>
              <p class="text-gray-400 text-[9px]">{cleat.releaseDate}</p>
            </div>
          </div>
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  div::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  div::-webkit-scrollbar-track {
    background: #111827;
  }
  div::-webkit-scrollbar-thumb {
    background: #374151;
    border-radius: 10px;
  }
</style>
