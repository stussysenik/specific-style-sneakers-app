import { json } from '@sveltejs/kit';
import db from '$lib/services/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
  try {
    // Query all cleats and their relationships
    // This query fetches cleats and their outgoing 'evolves_to' edges
    const result = await db.query(`
      SELECT *, 
             (SELECT id FROM ->evolves_to->cleat) AS children,
             (SELECT id FROM <-evolves_to<-cleat) AS parents
      FROM cleat
    `);

    const cleats = result[0] || [];
    
    return json({ cleats });
  } catch (err) {
    console.error('Wiki DAG API Error:', err);
    return json({ error: (err as Error).message }, { status: 500 });
  }
};
