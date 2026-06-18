<script lang="ts">
  import type { ColorFamily } from '$lib/data/palette';
  import { tintFor, FAMILY_INK } from '$lib/data/palette';

  // A stylized side-profile soccer cleat, drawn from the derived colorFamily.
  // No external image: the archive renders illustrated specimens (provenance-safe,
  // offline-safe). When a real `imageUrl` is ingested it can replace this; the
  // broken-media fallback (design 5.3) lands back here.
  let {
    families = [] as ColorFamily[],
    seed = 0,
    detail = false, // detail view → richer linework
  } = $props();

  // amt: +toward white, -toward black, 0..1 magnitude
  function shade(hex: string, amt: number): string {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const target = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (target - r) * p);
    g = Math.round(g + (target - g) * p);
    b = Math.round(b + (target - b) * p);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  const tint = $derived(tintFor(families));
  // Second family (if any) accents the vamp/stripe — gives two-tone colorways depth.
  const accent = $derived(families[1] ? FAMILY_INK[families[1]] : shade(tint, 0.28));
  const sole = $derived(shade(tint, -0.5));
  const vamp = $derived(shade(tint, -0.22));
  const highlight = $derived(shade(tint, 0.34));

  // tiny deterministic variation so the grid doesn't look stamped
  const lean = $derived((seed % 5) - 2); // -2..2 px instep nudge
  const studs = [96, 148, 206, 268, 326, 372];
</script>

<svg class="boot" viewBox="0 0 440 240" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true">
  <!-- ground shadow -->
  <ellipse cx="232" cy="214" rx="168" ry="13" fill="#000" opacity="0.32" />

  <!-- soleplate -->
  <path
    d="M70 182 C 64 176, 70 172, 86 172 L 392 172 C 408 172, 414 178, 404 186 L 96 192 C 78 193, 72 189, 70 182 Z"
    fill={sole}
  />
  <!-- studs -->
  {#each studs as x, i}
    <path d="M{x - 9} 186 L {x + 9} 186 L {x + 4} 204 L {x - 4} 204 Z" fill={shade(sole, -0.15)} />
    {#if i % 2 === 0}<line x1={x} y1="188" x2={x} y2="202" stroke={shade(sole, 0.2)} stroke-width="1.4" opacity="0.5" />{/if}
  {/each}

  <!-- upper body -->
  <path
    d="M70 176
       C 52 150, 56 116, 84 {106 + lean}
       C 104 99, 124 104, 138 116
       C 158 132, 196 122, 232 122
       C 300 122, 352 142, 404 170
       C 412 175, 410 180, 398 180
       L 92 180
       C 78 180, 72 180, 70 176 Z"
    fill={tint}
    stroke={shade(tint, -0.62)}
    stroke-width="1.5"
  />

  <!-- vamp panel (toe box) -->
  <path
    d="M250 126 C 312 130, 356 148, 402 172 C 406 175, 404 179, 396 179 L 236 168 C 232 150, 238 134, 250 126 Z"
    fill={vamp}
    opacity="0.92"
  />

  <!-- speed stripe / brand-abstract swoosh -->
  <path
    d="M150 160 C 210 150, 280 150, 360 164 C 300 158, 220 158, 152 168 Z"
    fill={accent}
    opacity="0.9"
  />

  <!-- heel counter -->
  <path d="M70 176 C 56 152, 58 122, 82 110 C 70 130, 70 156, 84 176 Z" fill={shade(tint, -0.32)} />

  <!-- collar opening -->
  <path
    d="M86 {108 + lean} C 104 100, 126 104, 140 116 C 124 112, 104 110, 92 120 C 86 116, 84 112, 86 {108 + lean} Z"
    fill={shade(tint, -0.45)}
  />

  <!-- laces -->
  {#each [0, 1, 2, 3] as i}
    <line
      x1={150 + i * 26} y1={128 + i * 2}
      x2={170 + i * 26} y2={150 + i * 2}
      stroke={highlight} stroke-width="2.4" stroke-linecap="round" opacity="0.85"
    />
  {/each}

  {#if detail}
    <!-- stitch + topline detail only when hero-sized -->
    <path
      d="M138 116 C 196 124, 300 126, 396 168"
      fill="none" stroke={highlight} stroke-width="1.2" stroke-dasharray="2 5" opacity="0.7"
    />
    <circle cx="120" cy="150" r="2.2" fill={highlight} opacity="0.8" />
  {/if}

  <!-- top highlight sheen -->
  <path
    d="M150 126 C 220 120, 300 130, 388 162"
    fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.14"
  />
</svg>

<style>
  .boot {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
</style>
