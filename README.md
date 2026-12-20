# ASCII Wood Background

GPU-accelerated (WebGL2) procedural botanical wood ASCII backgrounds built on [`asciify-engine`](https://asciify.org/docs) — **8 real-life wood GLSL shaders**, tactile physics, TypeScript definitions, and a drop-in React component.

**[Live Interactive Demo →](https://morimomo.github.io/ascii-wood-background/)**

![Burmese Teak ASCII Wood Background](assets/teak.png)

---

## Highlights & Technical Craft

- **8 Procedural GLSL ES 3.00 Wood Shaders** — Rendered at infinite resolution on WebGL2 with zero external texture assets.
- **Botanical Timber Anatomy:**
  - Tilted 3D cylindrical **cathedral arches** & ring-deflecting knots (*Burmese Teak*)
  - Organic **heartwood-to-sapwood** boundaries (*Black Walnut*)
  - Quarter-sawn straight rings crossed by **medullary ray flecks** (*White Oak*)
  - Multi-octave domain-warped **marbled grain swirls** (*Olivewood*)
  - 3×3 Voronoi **alligator-char fissures** & ash ridges (*Shou Sugi Ban*)
  - Interlocked **dual-tone zebra bands** (*African Zebrawood*)
  - Chatoyant **tiger-flame curls** & birdseye knots (*Curly Maple*)
  - Concentric **end-grain trunk rings** with radial drying checks (*End-Grain Redwood*)
- **Tactile Physics:** Cursor movement casts a warm raking studio light across wood luster and medullary rays; clicking sends an **anisotropic acoustic knock wave** (`woodKnockTap`) traveling ~2.2× faster along wood fibers than across them.
- **Production Component Architecture:** Per-instance shader & parameter isolation (multiple independent wood cards run simultaneously without shared state), SSR guards, automatic `clear` zone support around typography, and full TypeScript `.d.ts` definitions.

---

## 8 Timber Specimens

| Burmese Teak (`teak`) | Black Walnut (`walnut`) |
| :---: | :---: |
| ![Burmese Teak](assets/teak.png) | ![Black Walnut](assets/walnut.png) |
| **White Oak (`whiteOak`)** | **Olivewood (`olivewood`)** |
| ![White Oak](assets/white-oak.png) | ![Olivewood](assets/olivewood.png) |
| **Shou Sugi Ban (`shouSugiBan`)** | **Zebrawood (`zebrawood`)** |
| ![Shou Sugi Ban](assets/shou-sugi-ban.png) | ![Zebrawood](assets/zebrawood.png) |
| **Curly Maple (`curlyMaple`)** | **End-Grain Redwood (`endGrain`)** |
| ![Curly Maple](assets/curly-maple.png) | ![End-Grain Redwood](assets/end-grain.png) |

### Multi-Instance Component Isolation
Three independent `createWoodBackground()` instances running simultaneously with separate species, light/dark themes, monochrome ink, and cleared title plates:

![Multi-Instance Component Demo](assets/component-demo.png)

---

## Quick Start

### Install from GitHub (React / Vite / Next.js)

```bash
npm i github:MoriMomo/ascii-wood-background asciify-engine
```

```jsx
import AsciiBackground from 'ascii-wood-background/react';

// 1. Absolute background layer inside a relative container
export function Hero() {
  return (
    <section style={{ position: 'relative', minHeight: '100vh' }}>
      <AsciiBackground species="teak" clear="h1" />
      <h1 style={{ position: 'relative', zIndex: 1 }}>Living Timber</h1>
    </section>
  );
}

// 2. Self-contained wrapper around children
export function Card() {
  return (
    <AsciiBackground species="zebrawood" theme="light" clear="h2" style={{ minHeight: 320 }}>
      <h2>Quartered Zebrawood</h2>
    </AsciiBackground>
  );
}
```

> **Next.js App Router:** Add `'use client';` as the first line if importing `AsciiBackground.jsx` directly into a Server Component tree.

### Vanilla JS / Zero-Build HTML

Map `asciify-engine/backgrounds` and `asciify-engine/field` via a browser `<script type="importmap">`:

```html
<script type="importmap">
{
  "imports": {
    "asciify-engine/backgrounds": "https://esm.sh/asciify-engine@5.1.36/backgrounds",
    "asciify-engine/field": "https://esm.sh/asciify-engine@5.1.36/field"
  }
}
</script>
<script type="module">
  import { createWoodBackground } from './wood-presets.js';

  const bg = createWoodBackground(document.getElementById('hero'), {
    species: 'olivewood',
    theme: 'light',
    clear: '#headline',
  });
</script>
```

### Run the Demo Locally

```bash
npx serve .
```

> **Windows + Python note:** `python -m http.server` often serves `.js` as `text/plain` on Windows, which blocks ES modules. Use `npx serve .` or map `.js` to `text/javascript`.

---

## API & Props Reference

### `createWoodBackground(target, options)`

- `species`: `'teak' | 'walnut' | 'whiteOak' | 'olivewood' | 'shouSugiBan' | 'zebrawood' | 'curlyMaple' | 'endGrain'` (default `'teak'`)
- `colorMode`: `'species' | 'monochrome'` (default `'species'`)
- `theme`: `'light' | 'dark'` (default `'light'`)
- `cellSize`: `number` (default per species, `9`–`10`)
- `lightStrength`: `number` (default `0.85`)
- `grainScale`: `number` (default `1`)
- `speed`: `number` (`0` = still, default `1`)
- `interactive`: `boolean` (raking light + anisotropic knock, default `true`)
- `clear`: `HTMLElement | RefObject | string | false` (default `false`)
- `opacity`: `number` (default `0.95`)

Returns `{ setSpecies, setColorMode, setTheme, setLightStrength, setGrainScale, update, play, pause, destroy, handle }`.

### `<AsciiBackground />` Props

All options above, plus `theme="auto"` (auto-follows `data-theme="dark"` / `.dark` on `<html>` and `<body>`), `zIndex`, `className`, `style`, `children`, and `ref` (`{ setSpecies, setColorMode, setTheme, update, play, pause, pulse }`).

---

## License

[MIT](LICENSE) © 2026 MoriMomo
