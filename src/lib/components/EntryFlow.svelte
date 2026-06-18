<script lang="ts">
  import { useMachine } from '@xstate/svelte';
  import { entryFlowMachine } from '$lib/stores/entry-flow';
  import { searchTerm$, filteredCleats$, wikiCleats$ } from '$lib/stores/cleats';
  import { toSvelteStore } from '$lib/utils/rx-to-svelte';
  import { showEntryFlow, preselectedCleat } from '$lib/stores/ui';
  import { onMount, onDestroy } from 'svelte';
  import CleatCard from './CleatCard.svelte';
  
  const { snapshot, send } = useMachine(entryFlowMachine);
  const searchResults = toSvelteStore(filteredCleats$, []);
  const wikiResults = toSvelteStore(wikiCleats$, []);
  
  let parentSearch = $state('');

  onMount(() => {
    let preselected;
    preselectedCleat.subscribe(val => preselected = val)();
    if (preselected) {
      send({ type: 'SELECT', cleat: preselected });
    }
  });

  onDestroy(() => {
    preselectedCleat.set(null);
  });

  function handleSelect(cleat: any) {
    send({ type: 'SELECT', cleat });
  }

  async function handleSave() {
    send({ type: 'SUBMIT' });
  }

  function addParent(parentId: string) {
    send({ type: 'ADD_PARENT', parentId });
    parentSearch = '';
  }

  let filteredWiki = $derived(
    ($wikiResults || []).filter(c => 
      c.name.toLowerCase().includes(parentSearch.toLowerCase()) &&
      !$snapshot.context.parents.includes(c.id) &&
      c.id !== $snapshot.context.selectedCleat?.id
    )
  );
</script>

<div class="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-0 md:p-8">
  <div class="bg-zinc-900 w-full h-full md:max-w-6xl md:max-h-[90vh] md:rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-white/10">
    <header class="p-6 border-b border-white/5 flex justify-between items-center bg-black/50">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-primary flex-center">
          <span class="i-ph-lightning-fill text-white"></span>
        </div>
        <h2 class="text-2xl font-black italic uppercase tracking-tighter text-white">
          Inflow <span class="text-primary">Engine</span>
        </h2>
      </div>
      <button 
        class="w-10 h-10 rounded-full bg-white/5 flex-center hover:bg-red-500/20 hover:text-red-500 transition-all text-white/50"
        aria-label="Close"
        onclick={() => showEntryFlow.set(false)}
      >
        <span class="i-ph-x-bold text-xl"></span>
      </button>
    </header>

    <div class="flex-1 overflow-auto p-8">
      {#if $snapshot.matches('idle') || $snapshot.matches('searching')}
        <div class="max-w-2xl mx-auto mb-12">
          <div class="relative group">
            <div class="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
            <input 
              type="text" 
              placeholder="Type model name (e.g. Mercurial Elite)..." 
              class="relative w-full p-6 bg-black rounded-2xl border border-white/10 text-xl text-white placeholder-white/20 outline-none focus:border-primary transition-all"
              oninput={(e) => searchTerm$.next(e.currentTarget.value)}
            />
            <div class="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2 text-white/20">
              <span class="text-sm font-bold uppercase tracking-widest">KicksDB</span>
              <span class="i-ph-magnifying-glass-bold text-2xl"></span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {#each $searchResults as cleat}
            <button 
              class="group relative aspect-square rounded-2xl overflow-hidden bg-black border border-white/5 hover:border-primary/50 transition-all"
              onclick={() => handleSelect(cleat)}
            >
              <img 
                src={cleat.imageUrl} 
                alt={cleat.name} 
                class="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-4 flex flex-col justify-end">
                <p class="text-[10px] text-primary font-black uppercase tracking-widest mb-1">{cleat.brand}</p>
                <h4 class="text-white font-bold leading-tight group-hover:text-primary transition-colors">{cleat.name}</h4>
              </div>
            </button>
          {/each}
        </div>
      {/if}

      {#if $snapshot.matches('definingLineage') || $snapshot.matches('saving')}
        <div class="flex flex-col lg:flex-row gap-12 h-full">
          <div class="w-full lg:w-2/5 flex flex-col gap-6">
            <div class="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl">
              <img 
                src={$snapshot.context.selectedCleat?.imageUrl} 
                alt={$snapshot.context.selectedCleat?.name} 
                class="w-full h-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
              <div class="absolute bottom-6 left-6 right-6">
                <span class="px-3 py-1 bg-primary text-white text-[10px] font-black rounded-full uppercase mb-2 inline-block">New Entry</span>
                <h3 class="text-3xl font-black text-white italic uppercase tracking-tighter">
                  {$snapshot.context.selectedCleat?.name}
                </h3>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
                <p class="text-[10px] text-white/30 uppercase font-black mb-1">Release</p>
                <p class="text-white font-bold">{$snapshot.context.selectedCleat?.releaseDate || 'N/A'}</p>
              </div>
              <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
                <p class="text-[10px] text-white/30 uppercase font-black mb-1">Colorway</p>
                <p class="text-white font-bold truncate">{$snapshot.context.selectedCleat?.style || 'N/A'}</p>
              </div>
            </div>
          </div>
          
          <div class="flex-1 flex flex-col">
            <h3 class="text-xl font-bold text-white mb-2 italic uppercase tracking-tight">Lineage Mapping</h3>
            <p class="text-white/40 text-sm mb-6">Select the previous generation(s) to establish the evolutionary DAG.</p>
            
            <div class="flex-1 min-h-[200px] bg-black/40 rounded-3xl border-2 border-dashed border-white/5 flex flex-col p-6">
              {#if $snapshot.context.parents.length === 0}
                <div class="flex-1 flex-center flex-col gap-4 text-white/20">
                  <div class="w-16 h-16 rounded-full border-2 border-dashed border-current flex-center">
                    <span class="i-ph-tree-structure-bold text-3xl"></span>
                  </div>
                  <p class="font-bold uppercase tracking-widest text-xs">No ancestors linked</p>
                </div>
              {:else}
                <div class="flex flex-wrap gap-4">
                  {#each $snapshot.context.parents as parentId}
                    <div class="px-4 py-2 bg-primary/20 text-primary border border-primary/30 rounded-full font-bold text-sm flex items-center gap-2">
                      {parentId}
                      <button class="i-ph-x-bold text-xs hover:text-white transition-colors" onclick={() => send({ type: 'REMOVE_PARENT', parentId })} aria-label="Remove parent"></button>
                    </div>
                  {/each}
                </div>
              {/if}
              
              <div class="mt-auto pt-6 border-t border-white/5 relative">
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 i-ph-magnifying-glass text-white/20"></span>
                  <input 
                    type="text" 
                    placeholder="Search existing wiki models..." 
                    bind:value={parentSearch}
                    class="w-full pl-12 pr-4 py-4 bg-white/5 rounded-xl border border-white/10 text-white focus:border-primary outline-none"
                    disabled={$snapshot.matches('saving')}
                  />
                </div>

                {#if parentSearch.length > 0}
                  <div class="absolute bottom-full left-0 right-0 mb-2 bg-zinc-800 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-48 overflow-auto">
                    {#each filteredWiki as wikiCleat}
                      <button 
                        class="w-full p-3 flex items-center gap-3 hover:bg-white/5 text-left border-b border-white/5 last:border-none"
                        onclick={() => addParent(wikiCleat.id)}
                        disabled={$snapshot.matches('saving')}
                      >
                        <img src={wikiCleat.imageUrl} alt="" class="w-8 h-8 rounded object-cover" />
                        <div>
                          <p class="text-white text-sm font-bold">{wikiCleat.name}</p>
                          <p class="text-white/40 text-[10px] uppercase font-black">{wikiCleat.brand}</p>
                        </div>
                      </button>
                    {/each}
                  </div>
                {/if}
              </div>
            </div>
            
            <div class="mt-8 flex gap-4">
              <button 
                class="flex-1 py-5 bg-white/5 text-white/70 font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all border border-white/10"
                onclick={() => { send({ type: 'BACK' }); showEntryFlow.set(false); }}
                disabled={$snapshot.matches('saving')}
              >
                Cancel
              </button>
              <button 
                class="flex-1 py-5 bg-primary text-white font-black uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(79,70,229,0.4)] transition-all flex-center gap-3"
                onclick={handleSave}
                disabled={$snapshot.matches('saving')}
              >
                {#if $snapshot.matches('saving')}
                  <span class="i-ph-circle-notch-bold animate-spin"></span>
                  Saving...
                {:else}
                  <span class="i-ph-database-fill"></span>
                  Commit to Wiki
                {/if}
              </button>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>
