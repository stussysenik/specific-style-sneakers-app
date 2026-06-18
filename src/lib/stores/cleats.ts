import { BehaviorSubject, map, combineLatest, switchMap, debounceTime, tap, of, catchError, from } from 'rxjs';
import type { Cleat } from '$lib/types';

export const cleats$ = new BehaviorSubject<Cleat[]>([]);
export const wikiCleats$ = new BehaviorSubject<Cleat[]>([]); // Data already in SurrealDB
export const searchTerm$ = new BehaviorSubject<string>('');
export const wikiSearchTerm$ = new BehaviorSubject<string>('');
export const loading$ = new BehaviorSubject<boolean>(false);

// External KicksDB Search
searchTerm$.pipe(
  debounceTime(300),
  tap(() => loading$.next(true)),
  switchMap(term => {
    if (!term) return of([]);
    return from(fetch(`/api/search?q=${encodeURIComponent(term)}`).then(res => res.json())).pipe(
      map(data => data.products || []),
      catchError(err => {
        console.error('Search failed:', err);
        return of([]);
      })
    );
  }),
  tap(() => loading$.next(false))
).subscribe(products => {
  cleats$.next(products);
});

// Local Wiki Search (Placeholder for SurrealDB query)
wikiSearchTerm$.pipe(
  debounceTime(150),
  switchMap(term => {
    return wikiCleats$.pipe(
      map(cleats => cleats.filter(c => 
        c.name.toLowerCase().includes(term.toLowerCase()) || 
        c.style.toLowerCase().includes(term.toLowerCase())
      ))
    );
  })
).subscribe();

export const filteredCleats$ = cleats$;

export const timeList$ = filteredCleats$.pipe(
  map(cleats => [...cleats].sort((a, b) => 
    new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
  ))
);

export const dag$ = new BehaviorSubject<Cleat[]>([]);

export async function refreshWiki() {
  try {
    const res = await fetch('/api/wiki/dag');
    const data = await res.json();
    if (data.cleats) {
      wikiCleats$.next(data.cleats);
      dag$.next(data.cleats);
    }
  } catch (err) {
    console.error('Failed to refresh wiki:', err);
  }
}
