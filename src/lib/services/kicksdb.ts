import { KICKS_DB_API_KEY } from '$env/static/private';
import type { Cleat } from '$lib/types';
import { deriveColorFamilies, colorwayLabel } from '$lib/data/palette';
import { circaYear } from './release-years';

const BASE_URL = 'https://api.kicks.dev/v3';

// KicksDB v3 returns `{ data: [...] }`. Each product carries real StockX imagery
// (`image`, `gallery`), the silhouette in `secondary_category`, and a prose
// `description` we mine for the release date. We derive colorFamily + releaseYear
// here so the (future) /api/ingest pipeline and the live read path agree.

function stripHtml(s: string): string {
  return (s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

const MONTHS: Record<string, string> = {
  january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
  july: '07', august: '08', september: '09', october: '10', november: '11', december: '12',
};

// StockX descriptions usually say "Released on May 5, 2024". Fall back to any
// 4-digit year; if neither, the specimen is Undated (sentinel 0) — never guessed.
function parseReleaseDate(description: string): string {
  const t = stripHtml(description);
  const m = t.match(/Released on (\w+)\s+(\d{1,2}),?\s+(\d{4})/i);
  if (m && MONTHS[m[1].toLowerCase()]) {
    return `${m[3]}-${MONTHS[m[1].toLowerCase()]}-${m[2].padStart(2, '0')}`;
  }
  const y = t.match(/\b(19|20)\d{2}\b/);
  return y ? `${y[0]}-01-01` : '';
}

function yearOf(releaseDate: string): number {
  const y = Number.parseInt(releaseDate.slice(0, 4), 10);
  return Number.isFinite(y) && y > 1900 ? y : 0;
}

/** Map one raw KicksDB product → our derived `Cleat`. catalogNo assigned later.
 *  `silhouetteLabel` overrides KicksDB's inconsistent taxonomy (adidas products
 *  report `secondary_category: "Soccer"`); the ingest query knows the real line. */
export function normalizeProduct(p: any, silhouetteLabel?: string): Cleat {
  const silhouette = silhouetteLabel || p.secondary_category || p.model || 'Boot';
  const releaseDate = parseReleaseDate(p.description);
  // year of release is the primary axis: precise date if the prose has it, else
  // the documented generation→year map, else Undated.
  const releaseYear = yearOf(releaseDate) || circaYear(p.title || '');
  // StockX titles are often pack/athlete names ("Rising Gem Pack") with no color
  // words — fall back to the description, which lists the palette.
  let colorFamily = deriveColorFamilies(p.title || '');
  if (colorFamily.length === 0) colorFamily = deriveColorFamilies(p.description || '').slice(0, 3);
  const colorway = colorwayLabel(p.title || '') || colorwayLabel(p.description || '') || colorFamily.join(' / ') || '—';
  return {
    id: `cleat:${p.id || p.slug}`,
    name: p.title || p.model || 'Untitled',
    brand: p.brand || 'Unknown',
    silhouette,
    style: colorway,
    colorway,
    colorFamily,
    releaseDate,
    releaseYear,
    catalogNo: '',
    imageUrl: p.image || (Array.isArray(p.gallery) ? p.gallery[0] : '') || '',
    description: stripHtml(p.description) || `${p.brand} ${silhouette}.`,
    tags: [p.product_type, p.gender].filter(Boolean),
    parents: [],
    children: [],
  };
}

export async function searchCleats(query: string, limit = 8, silhouetteLabel?: string, page = 1): Promise<Cleat[]> {
  const response = await fetch(
    `${BASE_URL}/stockx/products?query=${encodeURIComponent(query)}&limit=${limit}&page=${page}`,
    { headers: { Authorization: `Bearer ${KICKS_DB_API_KEY}` } }
  );

  if (!response.ok) {
    console.error('KicksDB Error:', response.status, await response.text());
    throw new Error(`KicksDB API failed: ${response.statusText}`);
  }

  const data = await response.json();
  return (data.data || []).map((p: any) => normalizeProduct(p, silhouetteLabel));
}
