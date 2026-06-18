<script lang="ts">
  import type { Cleat } from '$lib/types';
  import { FAMILY_INK, type ColorFamily } from '$lib/data/palette';
  import Specimen from './Specimen.svelte';
  import { gsap } from 'gsap';
  import { onMount } from 'svelte';

  let { cleat, openRect = null, onclose } = $props<{
    cleat: Cleat;
    openRect?: DOMRect | null;
    onclose?: () => void;
  }>();

  let root: HTMLDivElement;
  let hero: HTMLDivElement;
  let floatEl: HTMLDivElement;
  let ctx: gsap.Context;
  let floatTween: gsap.core.Tween | null = null;
  let closing = false;

  const yearLabel = $derived(cleat.releaseYear === 0 ? 'Undated' : String(cleat.releaseYear));
  const ghost = $derived(cleat.releaseYear === 0 ? '— — — —' : String(cleat.releaseYear));

  function cssSelector(): string {
    return `[data-flip-id="${cleat.id.replace(/"/g, '\\"')}"]`;
  }

  function morphFrom(rect: DOMRect | null) {
    const heroRect = hero.getBoundingClientRect();
    const from = rect ?? heroRect;
    gsap.set(hero, {
      x: from.left - heroRect.left,
      y: from.top - heroRect.top,
      scaleX: from.width / heroRect.width,
      scaleY: from.height / heroRect.height,
      transformOrigin: '0 0',
    });
    return gsap.to(hero, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.72, ease: 'expo.out' });
  }

  function startFloat() {
    floatTween = gsap.to(floatEl, {
      y: '-=16', rotation: -1.2, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true,
    });
  }

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.set(root, { autoAlpha: 0 });
      const tl = gsap.timeline();
      tl.to(root, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' })
        .add(morphFrom(openRect), '<')
        .from('.ghost-year', { autoAlpha: 0, scale: 1.12, duration: 0.9, ease: 'expo.out' }, '<0.05')
        .from('.spine > *', { y: 26, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out' }, '<0.15')
        .add(startFloat, '>-0.2');
    }, root);

    return () => ctx?.revert();
  });

  function close() {
    if (closing) return;
    closing = true;
    floatTween?.kill();
    const heroRect = hero.getBoundingClientRect();
    const tile = document.querySelector(cssSelector());
    const target = (tile?.getBoundingClientRect() as DOMRect) ?? openRect;
    const tl = gsap.timeline({ onComplete: () => onclose?.() });
    tl.to('.spine > *', { y: 16, autoAlpha: 0, stagger: 0.03, duration: 0.25, ease: 'power2.in' }, 0)
      .to('.ghost-year', { autoAlpha: 0, duration: 0.3 }, 0);
    if (target) {
      tl.to(hero, {
        x: target.left - heroRect.left,
        y: target.top - heroRect.top,
        scaleX: target.width / heroRect.width,
        scaleY: target.height / heroRect.height,
        transformOrigin: '0 0',
        duration: 0.5,
        ease: 'expo.inOut',
      }, 0);
    }
    tl.to(root, { autoAlpha: 0, duration: 0.3 }, 0.25);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') close();
  }
</script>

<svelte:window on:keydown={onKey} />

<div class="viewer" bind:this={root} role="dialog" aria-modal="true" aria-label={cleat.name}>
  <button class="scrim" aria-label="Close" onclick={close}></button>

  <div class="stage">
    <span class="ghost-year" aria-hidden="true">{ghost}</span>

    <div class="hero" bind:this={hero}>
      <div class="float" bind:this={floatEl}>
        <Specimen {cleat} seed={3} detail />
      </div>
    </div>

    <aside class="spine">
      <div class="row top">
        <span class="cat">{cleat.catalogNo}</span>
        <button class="x" onclick={close} aria-label="Close viewer">ESC ✕</button>
      </div>

      <h2 class="title">{cleat.name}</h2>
      <p class="silhouette">{cleat.brand} · {cleat.silhouette} silhouette</p>

      <dl class="fields">
        <div><dt>Brand</dt><dd>{cleat.brand}</dd></div>
        <div><dt>Silhouette</dt><dd>{cleat.silhouette}</dd></div>
        <div><dt>Colorway</dt><dd>{cleat.colorway}</dd></div>
        <div><dt>Release</dt><dd>{cleat.releaseDate || '—'} <em>({yearLabel})</em></dd></div>
      </dl>

      <div class="families">
        {#each cleat.colorFamily ?? [] as fam}
          <span class="chip"><i style="background:{FAMILY_INK[fam as ColorFamily]}"></i>{fam}</span>
        {/each}
      </div>

      <p class="desc">{cleat.description}</p>

      <div class="tags">
        {#each cleat.tags as t}<span>#{t}</span>{/each}
      </div>

      <!-- curiosity-blocks teaser (design D5) — wired to /api/cleats/:id/blocks later -->
      <div class="curiosities">
        <span class="ctitle">Curiosities</span>
        <div class="block-add">+ add block · note · link · “player wore it”</div>
      </div>

      <div class="actions">
        <button class="save">＋ Save to collection</button>
      </div>
    </aside>
  </div>
</div>

<style>
  .viewer { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; }
  .scrim {
    position: absolute; inset: 0; border: 0; cursor: pointer;
    background:
      radial-gradient(120% 120% at 30% 20%, rgba(207, 58, 34, 0.05), transparent 55%),
      rgba(244, 241, 234, 0.78);
    backdrop-filter: blur(7px);
  }

  .stage {
    position: relative;
    width: min(1120px, 94vw);
    height: min(660px, 88vh);
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    gap: 12px;
    padding: 24px;
  }

  .ghost-year {
    position: absolute; left: -10px; top: -38px;
    font-family: var(--serif); font-weight: 600;
    font-size: clamp(120px, 22vw, 280px); line-height: 1;
    color: transparent; -webkit-text-stroke: 1px rgba(28, 27, 22, 0.1);
    letter-spacing: -0.04em; pointer-events: none; z-index: 0;
  }

  .hero {
    position: relative; z-index: 1;
    display: flex; align-items: center; justify-content: center;
    filter: drop-shadow(0 30px 45px rgba(28, 27, 22, 0.22));
  }
  .float { width: 100%; }

  .spine {
    position: relative; z-index: 2; align-self: center;
    display: flex; flex-direction: column; gap: 12px;
    background: rgba(255, 255, 255, 0.86);
    border: 1px solid var(--line);
    border-radius: 3px; padding: 22px 24px;
    backdrop-filter: blur(6px);
    box-shadow: 0 24px 60px -30px rgba(28, 27, 22, 0.45);
    max-height: 100%; overflow-y: auto;
  }

  .row.top { display: flex; justify-content: space-between; align-items: center; }
  .cat { font-family: var(--mono); font-size: 11px; letter-spacing: 0.16em; color: var(--accent); }
  .x {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em;
    color: var(--ink-soft); background: none; border: 1px solid var(--line);
    border-radius: 2px; padding: 4px 8px; cursor: pointer; transition: all 0.2s;
  }
  .x:hover { color: var(--ink); border-color: var(--ink-faint); }

  .title {
    font-family: var(--serif);
    font-size: clamp(26px, 3.2vw, 38px);
    line-height: 1.04; letter-spacing: -0.02em; color: var(--ink); margin: 0;
  }
  .silhouette { font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-soft); margin: 0; }

  .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; margin: 4px 0; }
  .fields div { display: flex; flex-direction: column; gap: 2px; border-top: 1px solid var(--line); padding-top: 7px; }
  dt { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-faint); }
  dd { font-family: var(--serif); font-size: 14px; color: var(--ink); margin: 0; }
  dd em { font-style: normal; color: var(--accent); font-size: 12px; }

  .families { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
    color: var(--ink-soft); background: #faf8f2; border: 1px solid var(--line); border-radius: 999px; padding: 3px 9px 3px 7px;
  }
  .chip i { width: 8px; height: 8px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(28,27,22,0.15) inset; }

  .desc {
    font-family: var(--serif); font-size: 13.5px; line-height: 1.5; color: var(--ink-soft); margin: 2px 0;
    display: -webkit-box; -webkit-line-clamp: 4; line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
  }

  .tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .tags span { font-family: var(--mono); font-size: 10px; color: var(--ink-faint); }

  .curiosities { border-top: 1px solid var(--line); padding-top: 12px; display: flex; flex-direction: column; gap: 7px; }
  .ctitle { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink-faint); }
  .block-add {
    font-family: var(--mono); font-size: 11px; color: var(--ink-soft);
    border: 1px dashed var(--line); border-radius: 3px; padding: 10px; cursor: pointer; transition: all 0.2s;
  }
  .block-add:hover { color: var(--accent); border-color: var(--accent); }

  .actions { margin-top: 2px; }
  .save {
    width: 100%; font-family: var(--mono); font-size: 12px; letter-spacing: 0.06em;
    color: #fff; background: var(--accent); border: 0; border-radius: 3px; padding: 11px; cursor: pointer;
    transition: transform 0.15s, filter 0.2s;
  }
  .save:hover { filter: brightness(1.05); transform: translateY(-1px); }

  @media (max-width: 860px) {
    .stage { grid-template-columns: 1fr; height: auto; max-height: 92vh; overflow-y: auto; }
  }
</style>
