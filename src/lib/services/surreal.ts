import db from './db';
import type { Cleat } from '$lib/types';

export async function upsertCleat(cleat: Cleat) {
  try {
    // Upsert into 'cleat' table
    await db.query(
      'UPDATE type::thing("cleat", $id) SET name = $name, brand = $brand, style = $style, releaseDate = $releaseDate, imageUrl = $imageUrl, description = $description, tags = $tags',
      {
        id: cleat.id.replace('cleat:', ''),
        name: cleat.name,
        brand: cleat.brand,
        style: cleat.style,
        releaseDate: cleat.releaseDate,
        imageUrl: cleat.imageUrl,
        description: cleat.description,
        tags: cleat.tags
      }
    );
  } catch (err) {
    console.error('SurrealDB Upsert Error:', err);
  }
}

export async function linkCleats(parentId: string, childId: string) {
  try {
    await db.query(
      'RELATE type::thing("cleat", $parent)->evolves_to->type::thing("cleat", $child)',
      {
        parent: parentId.replace('cleat:', ''),
        child: childId.replace('cleat:', '')
      }
    );
  } catch (err) {
    console.error('SurrealDB Link Error:', err);
  }
}
