import { readable, type Readable } from 'svelte/store';
import type { Observable } from 'rxjs';

export function toSvelteStore<T>(observable: Observable<T>, initialValue?: T): Readable<T | undefined> {
  return readable(initialValue, (set) => {
    const subscription = observable.subscribe(set);
    return () => subscription.unsubscribe();
  });
}
