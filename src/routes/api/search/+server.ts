import { json } from '@sveltejs/kit';
import { searchCleats } from '$lib/services/kicksdb';
import { upsertCleat } from '$lib/services/surreal';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
  const query = url.searchParams.get('q');
  
  if (!query) {
    return json({ products: [] });
  }

  try {
    const products = await searchCleats(query);
    
    // Background upsert to SurrealDB to build the "Wiki Truth"
    // We don't await this to keep the search response fast
    Promise.all(products.map(p => upsertCleat(p))).catch(err => {
      console.error('Background upsert failed:', err);
    });

    return json({ products });
  } catch (err) {
    return json({ error: (err as Error).message }, { status: 500 });
  }
};
