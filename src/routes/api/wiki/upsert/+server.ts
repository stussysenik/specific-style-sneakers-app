import { json } from '@sveltejs/kit';
import { upsertCleat, linkCleats } from '$lib/services/surreal';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  const { cleat, parents } = await request.json();

  try {
    // 1. Upsert the cleat itself
    await upsertCleat(cleat);

    // 2. Link all parents (Lineage edges)
    if (parents && parents.length > 0) {
      await Promise.all(
        parents.map((parentId: string) => linkCleats(parentId, cleat.id))
      );
    }

    return json({ success: true });
  } catch (err) {
    console.error('Wiki Upsert API Error:', err);
    return json({ error: (err as Error).message }, { status: 500 });
  }
};
