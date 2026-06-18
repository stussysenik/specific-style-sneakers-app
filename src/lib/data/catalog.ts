// The catalog seam.
//
// Today this returns a seeded set of silhouettes (design migration step 3). The
// render layer only ever calls `loadCatalog()` / `queryCatalog()` — it never sees
// where the data comes from. When SurrealDB Cloud is provisioned, swap the bodies
// of these two functions to `fetch('/api/search?...')` and the grid + product
// viewer keep working unchanged. That is the whole point of keeping derivations
// (colorFamily, releaseYear, catalogNo) here, matching the future `/api/ingest`.

import type { Cleat } from '$lib/types';
import { deriveColorFamilies } from './palette';

// Raw specimen shape — exactly the fields a curator (or KicksDB) supplies. The
// derived archive fields are computed below, never hand-authored, so the seed and
// the real ingest pipeline can never drift.
interface RawSpecimen {
  code: string; // silhouette short code, e.g. "MCV" → catalog number prefix
  name: string;
  brand: string;
  silhouette: string;
  colorway: string;
  releaseDate: string; // ISO-ish; '' → Undated
  description: string;
  tags: string[];
}

const SEED: RawSpecimen[] = [
  { code: 'MCV', name: 'Mercurial Vapor', brand: 'Nike', silhouette: 'Mercurial', colorway: 'Volt / Black', releaseDate: '1998-04-01', description: 'The original speed boot — Ronaldo R9, banana-yellow, foam-injected synthetic.', tags: ['speed', 'fg', 'icon'] },
  { code: 'MCV', name: 'Mercurial Superfly', brand: 'Nike', silhouette: 'Mercurial', colorway: 'Crimson / Total Orange', releaseDate: '2016-08-12', description: 'Flyknit collar, carbon plate. The high-cut speed era.', tags: ['speed', 'flyknit', 'fg'] },
  { code: 'PRD', name: 'Predator Accelerator', brand: 'adidas', silhouette: 'Predator', colorway: 'Black / Red', releaseDate: '1998-05-20', description: 'Rubber swerve elements. Zidane, Beckham — the control monolith.', tags: ['control', 'classic', 'icon'] },
  { code: 'PRD', name: 'Predator Mania', brand: 'adidas', silhouette: 'Predator', colorway: 'Champagne / Black', releaseDate: '2002-03-01', description: 'The most coveted Predator. Re-issued by demand two decades on.', tags: ['control', 'grail'] },
  { code: 'PRD', name: 'Predator Edge', brand: 'adidas', silhouette: 'Predator', colorway: 'Solar Red / Core Black', releaseDate: '2022-02-09', description: 'Facet rubber Zone Skin. The modern control statement.', tags: ['control', 'fg'] },
  { code: 'TMP', name: 'Tiempo Legend', brand: 'Nike', silhouette: 'Tiempo', colorway: 'Black / White', releaseDate: '2005-09-15', description: 'Kangaroo leather heritage line — touch over speed.', tags: ['leather', 'heritage', 'fg'] },
  { code: 'TMP', name: 'Tiempo Legend 9', brand: 'Nike', silhouette: 'Tiempo', colorway: 'University Red / Bright Crimson', releaseDate: '2021-11-04', description: 'FlyTouch leather, quilted instep. Classic feel, modern guts.', tags: ['leather', 'fg'] },
  { code: 'CFX', name: 'Copa Mundial', brand: 'adidas', silhouette: 'Copa', colorway: 'Black / White', releaseDate: '1979-01-01', description: 'The longest-selling boot ever made. Kangaroo upper, gum sole.', tags: ['leather', 'heritage', 'grail'] },
  { code: 'CFX', name: 'Copa Pure', brand: 'adidas', silhouette: 'Copa', colorway: 'Sky Blue / White', releaseDate: '2023-01-18', description: 'Soft fold-over tongue revival of the Copa silhouette.', tags: ['leather', 'fg'] },
  { code: 'PHN', name: 'Phantom GX', brand: 'Nike', silhouette: 'Phantom', colorway: 'Pink Blast / Volt', releaseDate: '2023-04-10', description: 'Gripknit, asymmetric lacing — the playmaker boot.', tags: ['control', 'agility'] },
  { code: 'XSP', name: 'X Speedflow', brand: 'adidas', silhouette: 'X', colorway: 'Royal Blue / Solar Yellow', releaseDate: '2021-07-21', description: 'Featherweight Speedframe — pure acceleration.', tags: ['speed', 'lightweight'] },
  { code: 'XSP', name: 'X Crazyfast', brand: 'adidas', silhouette: 'X', colorway: 'Lucid Lemon / Black', releaseDate: '2023-09-01', description: 'Aerocage speed plate. The successor to Speedflow.', tags: ['speed', 'fg'] },
  { code: 'ULT', name: 'Future Ultimate', brand: 'Puma', silhouette: 'Future', colorway: 'Fast Yellow / Purple', releaseDate: '2023-03-01', description: 'FUZIONFIT360 adaptive cage — Neymar agility line.', tags: ['agility', 'fg'] },
  { code: 'ULT', name: 'Ultra Ultimate', brand: 'Puma', silhouette: 'Ultra', colorway: 'Fire Orchid / Silver', releaseDate: '2022-10-01', description: 'SpeedUnit razor-thin upper — Puma’s lightest.', tags: ['speed', 'lightweight'] },
  { code: 'MOR', name: 'Morelia Neo III', brand: 'Mizuno', silhouette: 'Morelia', colorway: 'Black / Gold', releaseDate: '2020-06-01', description: 'Japanese kangaroo leather craftsmanship — featherweight heritage.', tags: ['leather', 'lightweight', 'grail'] },
  { code: 'FRN', name: 'Furon v6', brand: 'New Balance', silhouette: 'Furon', colorway: 'Lava / Black', releaseDate: '2021-02-01', description: 'FantomFit speed boot — Sterling Shepard, lean and direct.', tags: ['speed', 'fg'] },
  { code: 'TEK', name: 'Tekela v4', brand: 'New Balance', silhouette: 'Tekela', colorway: 'Aqua / White', releaseDate: '2022-05-01', description: 'Knit control boot — soft-touch ball mastery.', tags: ['control'] },
  // Undated specimens — provenance unknown. Kept, not guessed (design: explicit bucket).
  { code: 'PRD', name: 'Predator Precision (prototype)', brand: 'adidas', silhouette: 'Predator', colorway: 'White / Gold / Blue', releaseDate: '', description: 'Unverified release window. Held for provenance research.', tags: ['control', 'undated'] },
  { code: 'MCV', name: 'Mercurial R9 (test sample)', brand: 'Nike', silhouette: 'Mercurial', colorway: 'Blue / Silver', releaseDate: '', description: 'Sample colorway, no retail record located.', tags: ['speed', 'undated'] },
];

function parseYear(releaseDate: string): number {
  const year = Number.parseInt(releaseDate.slice(0, 4), 10);
  return Number.isFinite(year) && year > 1900 ? year : 0; // 0 = Undated sentinel
}

let counters: Record<string, number> = {};
function catalogNo(code: string, year: number): string {
  counters[code] = (counters[code] ?? 0) + 1;
  const yy = year === 0 ? '00' : String(year).slice(2);
  return `${code}-${yy}·${String(counters[code]).padStart(2, '0')}`;
}

/** Promote a raw specimen to the derived `Cleat` the render layer consumes. */
function normalize(raw: RawSpecimen): Cleat {
  const releaseYear = parseYear(raw.releaseDate);
  const colorFamily = deriveColorFamilies(raw.colorway);
  return {
    id: `cleat:${raw.code}-${raw.name}`.toLowerCase().replace(/[^a-z0-9:]+/g, '-'),
    name: raw.name,
    brand: raw.brand,
    style: raw.colorway,
    colorway: raw.colorway,
    colorFamily,
    releaseDate: raw.releaseDate,
    releaseYear,
    catalogNo: catalogNo(raw.code, releaseYear),
    silhouette: raw.silhouette,
    imageUrl: '', // illustrated specimen; real photos slot in here at ingest
    description: raw.description,
    tags: raw.tags,
    parents: [],
    children: [],
  };
}

let cache: Cleat[] | null = null;

/**
 * Full archive. Today: ingest real KicksDB products via /api/catalog (real
 * photos). If the API is unreachable or empty, fall back to the illustrated SVG
 * seed so the archive never renders blank (design 5.3 spirit). Swap the fetch URL
 * to /api/search once SurrealDB Cloud is the read path — nothing else changes.
 */
export async function loadCatalog(): Promise<Cleat[]> {
  if (cache) return cache;
  try {
    const res = await fetch('/api/catalog');
    const data = await res.json();
    if (Array.isArray(data.cleats) && data.cleats.length) {
      cache = data.cleats as Cleat[];
      return cache;
    }
  } catch (err) {
    console.warn('[catalog] live ingest failed, using illustrated seed', err);
  }
  counters = {};
  cache = SEED.map(normalize);
  return cache;
}

export interface Facets {
  brand: Record<string, number>;
  silhouette: Record<string, number>;
  releaseYear: Record<string, number>;
  colorFamily: Record<string, number>;
}

export interface CatalogQuery {
  q?: string;
  brand?: string[];
  silhouette?: string[];
  releaseYear?: number[];
  colorFamily?: string[];
}

/**
 * Client-side stand-in for the SurrealDB full-text + facet query (tasks 3.1/3.2).
 * Returns the filtered result *and* facet counts computed over the active filter
 * set — the same `{ cleats, facets }` contract the endpoint will return.
 */
export async function queryCatalog(query: CatalogQuery = {}): Promise<{ cleats: Cleat[]; facets: Facets }> {
  const all = await loadCatalog();
  const term = query.q?.trim().toLowerCase() ?? '';

  const matches = (c: Cleat) => {
    if (term) {
      const hay = `${c.name} ${c.brand} ${c.silhouette} ${c.colorway}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    if (query.brand?.length && !query.brand.includes(c.brand)) return false;
    if (query.silhouette?.length && !query.silhouette.includes(c.silhouette ?? '')) return false;
    if (query.releaseYear?.length && !query.releaseYear.includes(c.releaseYear ?? 0)) return false;
    if (query.colorFamily?.length && !query.colorFamily.some((f) => c.colorFamily?.includes(f as any))) return false;
    return true;
  };

  const cleats = all.filter(matches);

  // Facet counts honor the active text query but are computed independently per
  // dimension so a brand toggle still shows the other brands' counts.
  const facets: Facets = { brand: {}, silhouette: {}, releaseYear: {}, colorFamily: {} };
  for (const c of all) {
    if (term) {
      const hay = `${c.name} ${c.brand} ${c.silhouette} ${c.colorway}`.toLowerCase();
      if (!hay.includes(term)) continue;
    }
    facets.brand[c.brand] = (facets.brand[c.brand] ?? 0) + 1;
    if (c.silhouette) facets.silhouette[c.silhouette] = (facets.silhouette[c.silhouette] ?? 0) + 1;
    const yearKey = String(c.releaseYear ?? 0);
    facets.releaseYear[yearKey] = (facets.releaseYear[yearKey] ?? 0) + 1;
    for (const fam of c.colorFamily ?? []) facets.colorFamily[fam] = (facets.colorFamily[fam] ?? 0) + 1;
  }

  return { cleats, facets };
}
