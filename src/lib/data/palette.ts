// Palette map (design D3 / task 2.1).
//
// colorway is free text from the ingest source ("Black/Volt/White"). We tokenize
// it against this fixed synonym map to derive one or more `colorFamily` tags. The
// same families drive (a) the color facet, (b) the chip colors in the UI, and
// (c) the tint of the illustrated SVG specimen. Deriving once at ingest turns
// color search into a trivial set-membership query.
//
// This is the *seam* the SurrealDB ingest pipeline will reuse verbatim — the map
// lives here so the render layer and the (later) `/api/ingest` endpoint agree.

export type ColorFamily =
  | 'black' | 'white' | 'grey' | 'silver' | 'gold'
  | 'red' | 'orange' | 'yellow' | 'green' | 'blue'
  | 'purple' | 'pink' | 'brown';

/** Canonical ink for each family — chosen to read well on a near-black ground. */
export const FAMILY_INK: Record<ColorFamily, string> = {
  black: '#3a3a40',
  white: '#ece7dc',
  grey: '#8b8b93',
  silver: '#c2c6cc',
  gold: '#d9a441',
  red: '#e0392b',
  orange: '#ef6a2b',
  yellow: '#e8c533',
  green: '#3fa65a',
  blue: '#3b7bd4',
  purple: '#8559c4',
  pink: '#e065a3',
  brown: '#8a5a3b',
};

// Synonym → family. Lower-cased tokens, including the culture-specific names
// (volt→green, crimson/university red→red) the design called out explicitly.
const SYNONYMS: Record<string, ColorFamily> = {
  black: 'black', anthracite: 'black', obsidian: 'black', ink: 'black', onyx: 'black', oil: 'black',
  white: 'white', bone: 'white', cream: 'white', sail: 'white', platinum: 'white', phantom: 'white', triple: 'white',
  grey: 'grey', gray: 'grey', smoke: 'grey', wolf: 'grey', concrete: 'grey', iron: 'grey',
  silver: 'silver', chrome: 'silver', metallic: 'silver',
  gold: 'gold', golden: 'gold', wheat: 'gold',
  red: 'red', crimson: 'red', university: 'red', siren: 'red', scarlet: 'red', infrared: 'red', ember: 'red', chile: 'red',
  orange: 'orange', tangerine: 'orange', mango: 'orange', sunset: 'orange', lava: 'orange', total: 'orange', copper: 'orange',
  yellow: 'yellow', lemon: 'yellow', citron: 'yellow', sulphur: 'yellow', solar: 'yellow',
  volt: 'green', green: 'green', lime: 'green', mint: 'green', spinach: 'green', jade: 'green', emerald: 'green', hyper: 'green',
  blue: 'blue', navy: 'blue', cobalt: 'blue', royal: 'blue', racer: 'blue', aqua: 'blue', teal: 'blue', glacier: 'blue', marine: 'blue',
  purple: 'purple', violet: 'purple', grape: 'purple', amethyst: 'purple', indigo: 'purple',
  pink: 'pink', fuchsia: 'pink', magenta: 'pink', rose: 'pink', berry: 'pink', flamingo: 'pink',
  brown: 'brown', tan: 'brown', mocha: 'brown', sand: 'brown', leather: 'brown', chocolate: 'brown',
};

const unmapped = new Set<string>();

/**
 * Derive the ordered, de-duplicated list of color families from a colorway
 * string. Unmapped tokens are logged once (design risk: keep the map honest).
 */
export function deriveColorFamilies(colorway: string): ColorFamily[] {
  const families: ColorFamily[] = [];
  for (const raw of colorway.split(/[\/,&\s]+/)) {
    const token = raw.trim().toLowerCase();
    if (!token) continue;
    const family = SYNONYMS[token];
    if (family) {
      if (!families.includes(family)) families.push(family);
    } else if (!unmapped.has(token)) {
      unmapped.add(token);
      // eslint-disable-next-line no-console
      console.debug(`[palette] unmapped colorway token: "${token}"`);
    }
  }
  return families;
}

/** Primary tint for an illustrated specimen — first derived family, or steel. */
export function tintFor(families: ColorFamily[]): string {
  return families.length ? FAMILY_INK[families[0]] : '#6b6b73';
}

/**
 * Human-readable colorway label: the original color words found in a free-text
 * string (e.g. a product title), Title-cased and de-duplicated. "adidas Predator
 * Brain Dead Black White" → "Black / White". Empty if no color words present.
 */
export function colorwayLabel(text: string): string {
  const seen = new Set<string>();
  const words: string[] = [];
  for (const raw of text.split(/[\/,&\s]+/)) {
    const token = raw.trim().toLowerCase();
    if (token && SYNONYMS[token] && !seen.has(token)) {
      seen.add(token);
      words.push(token[0].toUpperCase() + token.slice(1));
    }
  }
  return words.join(' / ');
}
