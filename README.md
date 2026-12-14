# PURE CHAOS®

> **Beautiful things happen when things fall apart.**

An experimental, immersive 3D website built with React, Vite, Three.js and React Three Fiber. Design direction: **Liquid Anarchy** — deep ink-black, liquid chrome, electric acid-lime accents, blood-orange highlights, oversized asymmetric typography, grain and glass.

---

## Quick start

```bash
# from the project root
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (port `5173`, hot reload) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build on port `4173` |

---

## Tech stack

- **React 18** + **Vite 5** — application shell and build tooling
- **Three.js 0.169** + **React Three Fiber 8** + **@react-three/drei 9** — WebGL scene
- **GSAP 3** + **ScrollTrigger** — scroll-scrubbed timelines and entrance choreography
- **Lenis 1.1** — smooth scrolling, driven by the GSAP ticker
- **Framer Motion 11** — loader `AnimatePresence` and in-view reveals
- **Custom CSS** — design system, no UI framework

---

## Features (Phase 1)

### 1. Loading experience
Black curtain loader with an animated percentage counter, glyph-scramble line, boot-sequence copy, and distorted **PURE CHAOS** typography produced by an SVG `feTurbulence` / `feDisplacementMap` filter. Two opaque blades split apart on completion to reveal the live page.

### 2. Hero section
Full-bleed hero with a 280 `svh` scroll distance and a sticky viewport.
- Oversized chrome-gradient **PURE** (top-left) and outlined **CHAOS®** (bottom-right) — deliberately asymmetrical anchors
- Subtitle: *BEAUTIFUL THINGS HAPPEN WHEN THINGS FALL APART.*
- Real WebGL **liquid chrome sculpture** floating in the negative space — an `IcosahedronGeometry` displaced by `MeshDistortMaterial`, with a lime emissive core, a lime wireframe shell and two orbiting torus rings
- Floating experimental labels (FIG. 001, SCROLL AXIS, GRAVITY, SUBJECT TEMP, COORD, DISINTEGRATION INDEX)
- Scroll indicator at the bottom

### 3. Cursor interaction
Default cursor replaced by a custom two-layer ring + dot.
- Smooth `gsap.quickTo` follow with magnetic pull toward `[data-magnetic]` elements
- Distinct states — `is-hover`, `is-drag`, `is-text` — plus contextual labels
- Auto-disabled on touch devices

### 4. Scroll transition
Scrubbed by ScrollTrigger as the hero scrolls away:
- Hero letters fly apart per-character (`yPercent` / `xPercent` / `opacity` / `scaleY`)
- The sculpture scales, rotates and fragments; orbiting shards are flung outward
- The page background brightens via a transition layer
- Hands off to the **TransitionBand** section (marquee, telemetry read-out, working **AGITATE THE SUBJECT** button)

---

## Project structure

```
pure chaos/
├── index.html                 # Fonts, favicon, root mount
├── vite.config.js             # React plugin, deps pre-bundling
├── package.json
└── src/
    ├── main.jsx               # React root
    ├── App.jsx                # App shell: hooks, lazy canvas, page layers
    ├── components/
    │   ├── Preloader.jsx      # Curtain loader
    │   ├── Hero.jsx           # Hero + scroll timeline
    │   ├── CustomCursor.jsx   # Magnetic cursor
    │   ├── TransitionBand.jsx # Post-hero band + AGITATE control
    │   ├── CanvasFallback.jsx # Static fallback when WebGL is unavailable
    │   └── SceneErrorBoundary.jsx
    ├── scene/
    │   ├── ChaosCanvas.jsx    # <Canvas>, tone mapping, adaptive DPR
    │   ├── ChromeSculpture.jsx# Liquid chrome subject
    │   ├── OrbitShards.jsx    # Orbiting shards
    │   ├── LightRig.jsx       # Environment + Lightformers + lights
    │   └── CameraRig.jsx      # Pointer parallax + scroll dolly
    ├── hooks/
    │   ├── useLenisScroll.js
    │   ├── useGlobalPointer.js
    │   ├── usePrefersReducedMotion.js
    │   ├── useIsTouchDevice.js
    │   └── useWebGLSupport.js
    ├── lib/
    │   └── chaosState.js      # Module store bridging DOM/GSAP ↔ useFrame
    └── styles/
        ├── global.css
        ├── loader.css
        ├── hero.css
        ├── cursor.css
        └── band.css
```

### Architecture note
A module-level store (`src/lib/chaosState.js`) acts as the bridge between the DOM/GSAP world and the React Three Fiber render loop. GSAP timelines and pointer handlers **write** to it; the R3F `useFrame` callbacks **read** from it. This keeps high-frequency data out of React state, so nothing re-renders per frame.

---

## Performance & accessibility

- **Code-split WebGL** — the Three.js bundle is lazy-loaded (`React.lazy`) so the initial shell paints fast
- **Adaptive rendering** — drei `AdaptiveDpr` / `AdaptiveEvents`, capped DPR, reduced particle/geometry quality on touch devices
- **Resource disposal** — all geometries and materials are disposed on unmount
- **No external HDR** — chrome reflections come from a procedural `Environment` + `Lightformer` rig
- **Reduced motion** — `prefers-reduced-motion` collapses every animation to a static state
- **Graceful WebGL failure** — feature detection + error boundary + static `CanvasFallback`
- **Responsive** — desktop and mobile layouts, `svh` viewport units

---

## Browser support

Requires a modern browser with WebGL 2 (Chrome, Edge, Safari, Firefox — recent versions). When WebGL is unavailable the site falls back to a static composition instead of failing.

---

## Phase status

- [x] **Phase 1** — loading experience, hero, cursor, scroll transition
- [ ] Phase 2 — remaining sections *(next)*
