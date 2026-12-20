# ASCII Wood Background

GPU-accelerated (WebGL2) procedural botanical wood backgrounds built on [`asciify-engine`](https://asciify.org/docs).

## 8 Real-Life Wood Species
- **Burmese Teak** (`teak`) — flat-sawn cathedral arches, deflected knots, oiled mineral streaks
- **American Black Walnut** (`walnut`) — crown-cut sweeping figure with heartwood-to-sapwood transition
- **Quarter-Sawn White Oak** (`whiteOak`) — straight vertical rings crossed by pale medullary ray flecks
- **Mediterranean Olivewood** (`olivewood`) — swirling marbled honey-gold and chocolate-umber grain ribbons
- **Shou Sugi Ban** (`shouSugiBan`) — charred cedar fractured into alligator-char scales with soot fissures
- **African Zebrawood** (`zebrawood`) — bold alternating espresso and golden-ochre interlocked stripes
- **Curly Tiger Maple** (`curlyMaple`) — lustrous horizontal tiger-flame curls with scattered birdseye dimples
- **End-Grain Redwood** (`endGrain`) — concentric trunk cross-section rings with radial drying checks

Moving the cursor casts a warm raking studio light across the grain; clicking sends an anisotropic acoustic knock wave traveling faster along the wood fibers than across them.

## Files
- `wood-presets.js` / `wood-presets.d.ts` — 8 procedural GLSL wood shaders, `woodKnockTap`, and multi-instance `createWoodBackground()`
- `AsciiBackground.jsx` / `AsciiBackground.d.ts` — React component wrapping `createWoodBackground()`
- `package.json` — package exports (`"."` and `"./react"`) + TypeScript types
- `index.html` — Timber Specimen Archive demo + live multi-instance component preview

## Run the Demo
ES modules require a local HTTP server:

    npx serve .

> **Windows + Python note:** `python -m http.server` often serves `.js` as `text/plain` on Windows, which blocks ES modules. Use `npx serve .` or map `.js` to `text/javascript`.

## Use in a React / Vite / Next.js Project
Install `asciify-engine`, then copy `wood-presets.js`, `wood-presets.d.ts`, `AsciiBackground.jsx`, and `AsciiBackground.d.ts` (or install this folder as a local package):

    npm i asciify-engine

    import AsciiBackground from './components/AsciiBackground/AsciiBackground';

    // 1. Background layer inside a relative container:
    <section style={{ position: 'relative', minHeight: '100vh' }}>
      <AsciiBackground species="teak" />
      <h1 style={{ position: 'relative', zIndex: 1 }}>Living Timber</h1>
    </section>

    // 2. Self-contained wrapper with automatic text clearing:
    <AsciiBackground species="zebrawood" clear="h1" style={{ minHeight: 320 }}>
      <h1>Living Timber</h1>
    </AsciiBackground>

Next.js App Router: add `'use client';` at the top of `AsciiBackground.jsx`.

## Multi-Instance Safe
Each `createWoodBackground()` / `<AsciiBackground />` creates its own isolated shader effects and knock-tap state, so multiple wood cards with different species, themes (`light`/`dark`), and `colorMode` (`species`/`monochrome`) run cleanly side-by-side.

## Props (`<AsciiBackground />`)
`species`, `colorMode` (`'species' | 'monochrome'`), `theme` (`'auto' | 'light' | 'dark'`), `finish`, `charset`, `cellSize`, `speed`, `interactive`, `lightStrength`, `grainScale`, `clear` (`HTMLElement | RefObject | string | false`), `opacity`, `zIndex`, `className`, `style`, `children`.
