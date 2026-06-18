import { writable } from 'svelte/store';
import type { Cleat } from '$lib/types';

export const showEntryFlow = writable(false);
export const preselectedCleat = writable<Cleat | null>(null);
