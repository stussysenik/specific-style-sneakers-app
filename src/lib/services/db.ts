import { Surreal } from 'surrealdb.js';
import { browser } from '$app/environment';

const db = new Surreal();

export async function initDb() {
  try {
    if (browser) {
      // Browser: use IndexedDB for persistence
      await db.connect('indxdb://cleatwiki');
    } else {
      // Server: use in-memory for now (or a real URL if provided in env)
      await db.connect('mem://');
    }
    
    await db.use({ namespace: 'cleatwiki', database: 'cleats' });
    console.log(`SurrealDB connected to ${browser ? 'IndexedDB' : 'Memory'}`);
  } catch (err) {
    console.error('Failed to connect to SurrealDB', err);
  }
}

export default db;
