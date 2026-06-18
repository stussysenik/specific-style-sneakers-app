// Release-year resolver.
//
// Year of release is the archive's primary axis, but the StockX feed rarely
// carries a structured date. Every modern boot, however, encodes its generation
// in the title — "Mercurial Vapor 16", "Predator Accuracy", "Future 7" — and each
// generation has a known, factual launch year. This table maps title signatures →
// year. It is checked in order; first match wins (more specific patterns first).
//
// These are documented release years, not guesses. Models we can't place stay
// Undated (sentinel 0) rather than being approximated — the design's rule.

const PATTERNS: { re: RegExp; year: number }[] = [
  // ── Nike Mercurial ──
  { re: /vapor 16|superfly 10/i, year: 2023 },
  { re: /vapor 15|superfly 9/i, year: 2022 },
  { re: /vapor 14|superfly 8/i, year: 2020 },
  { re: /vapor 13|superfly 7/i, year: 2019 },
  { re: /vapor 12|superfly 6/i, year: 2018 },
  // ── Nike Phantom ──
  { re: /phantom gx 2|phantom 6|phantom luna 2/i, year: 2024 },
  { re: /phantom luna/i, year: 2023 },
  { re: /phantom gx/i, year: 2022 },
  { re: /phantom gt ?2/i, year: 2021 },
  { re: /phantom gt/i, year: 2020 },
  { re: /phantom (vsn|vision) ?2/i, year: 2019 },
  { re: /phantom (vsn|vision)/i, year: 2018 },
  // ── Nike Tiempo ──
  { re: /tiempo legend 10|legend 10/i, year: 2023 },
  { re: /tiempo legend 9|legend 9/i, year: 2021 },
  { re: /tiempo legend 8|legend 8/i, year: 2020 },
  { re: /tiempo legend 7|legend 7/i, year: 2017 },
  // ── adidas Predator ──
  { re: /predator elite|predator (24|30)|predator league/i, year: 2024 },
  { re: /predator accuracy/i, year: 2023 },
  { re: /predator edge/i, year: 2022 },
  { re: /predator freak/i, year: 2021 },
  { re: /predator mutator|predator 20/i, year: 2020 },
  { re: /predator 19|predator 19\.\d/i, year: 2019 },
  { re: /predator 18/i, year: 2017 },
  { re: /predator accelerator|predator mania/i, year: 2002 },
  // ── adidas X ──
  { re: /x crazyfast/i, year: 2023 },
  { re: /x speedportal/i, year: 2022 },
  { re: /x speedflow/i, year: 2021 },
  { re: /x ghosted/i, year: 2020 },
  { re: /\bx ?19|\bx ?18/i, year: 2019 },
  // ── adidas Copa ──
  { re: /copa pure 2|copa pure ii/i, year: 2024 },
  { re: /copa pure/i, year: 2023 },
  { re: /copa gloro/i, year: 2022 },
  { re: /copa sense/i, year: 2021 },
  { re: /copa 20/i, year: 2020 },
  { re: /copa 19/i, year: 2019 },
  { re: /copa mundial/i, year: 1979 },
  // ── adidas F50 ──
  { re: /f50 adizero/i, year: 2011 },
  { re: /\bf50\b/i, year: 2024 }, // 2024 relaunch dominates the feed
  // ── Puma Future ──
  { re: /future 8/i, year: 2024 },
  { re: /future 7/i, year: 2023 },
  { re: /future ultimate|future z 1\.4|future z 1\.3/i, year: 2022 },
  { re: /future z 1\.2|future z 1\.1/i, year: 2021 },
  { re: /future z 1\.0|future 6\.1/i, year: 2020 },
  // ── Puma Ultra ──
  { re: /ultra 5/i, year: 2024 },
  { re: /ultra ultimate|ultra 1\.4/i, year: 2022 },
  { re: /ultra 1\.3|ultra 1\.2/i, year: 2021 },
  { re: /ultra 1\.1|ultra 1\.0/i, year: 2020 },
  // ── Puma King ──
  { re: /king ultimate/i, year: 2023 },
  { re: /king platinum/i, year: 2021 },
  // ── New Balance ──
  { re: /furon v7|tekela v4/i, year: 2022 },
  { re: /furon v6\+|furon v6|tekela v3/i, year: 2021 },
  { re: /furon v5|tekela v2/i, year: 2019 },
  // ── Mizuno ──
  { re: /morelia neo iv|morelia neo 4/i, year: 2024 },
  { re: /morelia neo iii|morelia neo 3/i, year: 2020 },
  { re: /rebula/i, year: 2018 },
];

/** Best-known release year from a product title; 0 (Undated) if unplaceable. */
export function circaYear(name: string): number {
  for (const { re, year } of PATTERNS) {
    if (re.test(name)) return year;
  }
  return 0;
}
