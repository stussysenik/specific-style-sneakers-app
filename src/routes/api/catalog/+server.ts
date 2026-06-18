import { json } from '@sveltejs/kit';
import { searchCleats } from '$lib/services/kicksdb';
import type { Cleat } from '$lib/types';
import type { RequestHandler } from './$types';

// Stands in for the SurrealDB-backed read path until Cloud is provisioned (design
// D2). It performs the *ingest* — pulling real KicksDB products across the seed
// silhouettes — then serves them. When SurrealDB is live, this becomes
// POST /api/ingest (write to SurrealDB) and reads move to GET /api/search.

// query → canonical silhouette label (KicksDB's own taxonomy is unreliable).
// The archive is built *around* the headless API: each line is paginated deep,
// deduped, and merged into one catalogue.
const SILHOUETTES: { q: string; label: string }[] = [
  { q: 'nike mercurial', label: 'Mercurial' },
  { q: 'nike phantom', label: 'Phantom' },
  { q: 'nike tiempo legend', label: 'Tiempo' },
  { q: 'adidas predator', label: 'Predator' },
  { q: 'adidas copa', label: 'Copa' },
  { q: 'adidas f50', label: 'F50' },
  { q: 'adidas x soccer', label: 'X' },
  { q: 'puma future', label: 'Future' },
  { q: 'puma ultra', label: 'Ultra' },
  { q: 'puma king', label: 'King' },
  { q: 'new balance furon', label: 'Furon' },
  { q: 'new balance tekela', label: 'Tekela' },
  { q: 'mizuno morelia', label: 'Morelia' },
  { q: 'mizuno rebula', label: 'Rebula' },
];

const PAGES_PER_LINE = 3; // up to 300 products per silhouette query
const PAGE_SIZE = 100; // KicksDB max per page

let cache: Cleat[] | null = null;

async function ingestLine(q: string, label: string): Promise<Cleat[]> {
  const out: Cleat[] = [];
  for (let page = 1; page <= PAGES_PER_LINE; page++) {
    const batch = await searchCleats(q, PAGE_SIZE, label, page).catch((e) => {
      console.error(`ingest "${q}" p${page} failed:`, e);
      return [] as Cleat[];
    });
    out.push(...batch);
    if (batch.length < PAGE_SIZE) break; // last page reached
  }
  return out;
}

function assignCatalogNos(cleats: Cleat[]): Cleat[] {
  const counters: Record<string, number> = {};
  return cleats.map((c) => {
    const code = (c.silhouette || 'GEN').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'GEN';
    counters[code] = (counters[code] ?? 0) + 1;
    const yy = c.releaseYear === 0 ? '00' : String(c.releaseYear).slice(2);
    return { ...c, catalogNo: `${code}-${yy}·${String(counters[code]).padStart(2, '0')}` };
  });
}

export const GET: RequestHandler = async ({ url }) => {
  if (url.searchParams.get('refresh')) cache = null;
  if (cache) return json({ cleats: cache, source: 'cache' });

  try {
    const batches = await Promise.all(SILHOUETTES.map((s) => ingestLine(s.q, s.label)));

    // boot makers only — keeps fashion collabs (Gucci, Balenciaga, Kith…) out.
    const BOOT_BRANDS = /^(nike|adidas|puma|new balance|mizuno|umbro|lotto|diadora|joma|under armour|hummel|concave)$/i;
    // a soccer signal in the name/description; silhouette names guarantee real cleats pass.
    const SOCCER = /(soccer|football|cleat|firm.?ground|predator|mercurial|tiempo|copa|phantom|morelia|furon|tekela|future|ultra|\bking\b|f50|rebula|\b(fg|sg|ag|tf|mg)\b)/i;
    // apparel & accessories leak in on broad queries ("adidas X" → shorts, track pants).
    const NOT_FOOTWEAR = /\b(short|shorts|pant|pants|jersey|jacket|hoodie|tee|t-shirt|shirt|sock|socks|glove|gloves|bag|backpack|ball|tracksuit|track top|crew|sweat|beanie|cap|hat|kit|jumper|vest|tights)\b/i;

    const seen = new Set<string>();
    let all: Cleat[] = [];
    for (const batch of batches) {
      for (const c of batch) {
        if (!c.imageUrl || seen.has(c.id)) continue; // only specimens with real imagery
        if (!BOOT_BRANDS.test(c.brand)) continue;
        if (NOT_FOOTWEAR.test(c.name)) continue;
        if (!SOCCER.test(`${c.name} ${c.description}`)) continue;
        seen.add(c.id);
        all.push(c);
      }
    }

    // year of release is the primary axis: newest first, Undated (0) last.
    all.sort((a, b) => {
      const ay = a.releaseYear ?? 0, by = b.releaseYear ?? 0;
      if (ay === 0 && by !== 0) return 1;
      if (by === 0 && ay !== 0) return -1;
      return by - ay || (a.silhouette ?? '').localeCompare(b.silhouette ?? '') || a.name.localeCompare(b.name);
    });
    all = assignCatalogNos(all);

    if (all.length) cache = all;
    return json({ cleats: all, source: 'kicksdb' });
  } catch (err) {
    return json({ cleats: [], error: (err as Error).message }, { status: 200 });
  }
};
