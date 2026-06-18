<script lang="ts">
  import 'virtual:uno.css';
  import '@unocss/reset/tailwind.css';

  let { children } = $props();
</script>

<div class="shell">
  <header class="topbar">
    <a class="wordmark" href="/">
      <span class="glyph">◳</span>
      <span class="word">SPECIMEN<span class="thin">/ARCHIVE</span></span>
    </a>
    <nav>
      <a href="/" class="on">Archive</a>
      <a href="/dag">Evolution</a>
    </nav>
    <span class="sub">soccer cleats · catalogued</span>
  </header>

  <main>{@render children()}</main>

  <footer class="foot">
    <span>SPECIMEN/ARCHIVE — a scientific catalogue of football boots</span>
    <span class="mono">v0 · cloud-backed · solo</span>
  </footer>
</div>

<style>
  :global(:root) {
    --serif: 'Fraunces', Georgia, 'Times New Roman', serif;
    --mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;

    --paper: #f4f1ea;
    --card: #ffffff;
    --ink: #1c1b16;
    --ink-soft: #6c6759;
    --ink-faint: #a39d8f;
    --line: #e4dfd2;
    --line-soft: #efebe0;
    --accent: #cf3a22;
    --accent-soft: #f3ddd5;
  }
  :global(body) { margin: 0; background: var(--paper); color: var(--ink); }
  :global(*) { box-sizing: border-box; }
  :global(::selection) { background: var(--accent); color: #fff; }

  .shell { min-height: 100vh; display: flex; flex-direction: column; }

  .topbar {
    position: sticky; top: 0; z-index: 50;
    display: flex; align-items: center; gap: 28px;
    padding: 0 26px; height: 64px;
    background: rgba(244, 241, 234, 0.86);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
  }
  .wordmark { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
  .glyph { font-size: 18px; color: var(--accent); }
  .word { font-family: var(--mono); font-size: 13px; font-weight: 700; letter-spacing: 0.22em; }
  .word .thin { color: var(--ink-faint); font-weight: 400; }

  nav { display: flex; gap: 4px; }
  nav a {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--ink-soft); text-decoration: none; padding: 6px 10px; border-radius: 2px; transition: color 0.2s;
  }
  nav a:hover { color: var(--ink); }
  nav a.on { color: var(--accent); }

  .sub { margin-left: auto; font-family: var(--mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-faint); }

  main { flex: 1; width: 100%; max-width: 1280px; margin: 0 auto; padding: 30px 26px 60px; }

  .foot {
    display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 22px 26px; border-top: 1px solid var(--line);
    font-family: var(--serif); font-size: 12px; color: var(--ink-faint);
  }
  .foot .mono { font-family: var(--mono); letter-spacing: 0.08em; }

  @media (max-width: 760px) { .sub { display: none; } main { padding: 22px 16px 48px; } }
</style>
