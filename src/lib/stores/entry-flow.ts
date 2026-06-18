import { createMachine, assign, fromPromise } from 'xstate';
import type { Cleat } from '$lib/types';

export const entryFlowMachine = createMachine({
  id: 'entryFlow',
  initial: 'idle',
  context: {
    selectedCleat: null as Cleat | null,
    searchResults: [] as Cleat[],
    parents: [] as string[],
  },
  states: {
    idle: {
      on: {
        SEARCH: 'searching',
        SELECT: {
          target: 'definingLineage',
          actions: assign({
            selectedCleat: ({ event }) => event.cleat,
          }),
        },
      },
    },
    searching: {
      on: {
        SELECT: {
          target: 'definingLineage',
          actions: assign({
            selectedCleat: ({ event }) => event.cleat,
          }),
        },
        CANCEL: 'idle',
      },
    },
    definingLineage: {
      on: {
        ADD_PARENT: {
          actions: assign({
            parents: ({ context, event }) => [...context.parents, event.parentId],
          }),
        },
        REMOVE_PARENT: {
          actions: assign({
            parents: ({ context, event }) => context.parents.filter(id => id !== event.parentId),
          }),
        },
        SUBMIT: 'saving',
        BACK: 'searching',
        CANCEL: 'idle',
      },
    },
    saving: {
      invoke: {
        src: fromPromise(async ({ input }) => {
          if (!input.selectedCleat) return;
          
          const response = await fetch('/api/wiki/upsert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cleat: input.selectedCleat,
              parents: input.parents
            })
          });
          
          if (!response.ok) throw new Error('Failed to save to Wiki');
          return await response.json();
        }),
        input: ({ context }) => context,
        onDone: {
          target: 'idle',
          actions: assign({
            selectedCleat: null,
            parents: [],
          }),
        },
        onError: {
          target: 'definingLineage',
          actions: ({ event }) => alert(`Error: ${event.error}`),
        },
      },
    },
  },
});
