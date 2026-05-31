# Supernova AR — Full Portfolio Redesign

**Date:** 2026-05-31  
**Status:** Approved  
**Goal:** Transform the existing single-file AR prototype into a polished artistic portfolio piece with a Cosmos visual identity, dual desktop/mobile modes, and shareable experience.

---

## Vision

An interactive 3D particle art experience that works for two audiences simultaneously:
- **Portfolio visitors (desktop)** — arrive via link, see a stunning auto-animated cosmos without needing a phone or camera
- **Mobile users (AR)** — activate the camera and control particle sculptures with hand gestures

Aesthetic direction: **Cosmos** — nebula background, animated star field, bloom glow, purple-indigo-cyan palette, each shape feels like a celestial object.

---

## Architecture

### File Structure

```
supernova-ar/
├── index.html         # markup, loads all modules
├── css/
│   └── style.css      # all styles, onboarding animations, overlay
└── js/
    ├── main.js        # orchestrator: init, mode switching, animation loop
    ├── shapes.js      # Float32Array generators for all 6 shapes
    ├── effects.js     # EffectComposer, UnrealBloomPass, nebula/star layers
    └── ui.js          # onboarding sequence, overlay, screenshot
```

### Mode Detection

On load, `main.js` checks `('ontouchstart' in window) && !!navigator.mediaDevices`. 
- **Desktop / no camera:** launches directly into Showcase mode after onboarding
- **Mobile / camera available:** onboarding offers both "ACTIVAR AR" and "VER SHOWCASE" buttons

A mode-toggle button (top-right corner) is always visible to switch between modes at any time.

---

## Visual Design

### Post-Processing — Bloom

`EffectComposer` + `UnrealBloomPass` wraps the main renderer. Parameters tuned for mobile performance (strength: 1.2, radius: 0.4, threshold: 0.1). The bloom color crossfades (lerp) when the active shape changes, shifting the entire scene's light temperature.

### Background — Animated Nebula

Two independent particle layers rendered behind the main sculpture:

| Layer | Count | Description |
|---|---|---|
| Star field | 1500 | Tiny white/blue points, near-static, give depth |
| Nebula drift | 800 | Large, very transparent purple/indigo particles drifting slowly |

### Color Palette by Shape

| Shape | Primary | Accent |
|---|---|---|
| Esfera | Cyan `#00ffff` | White |
| Corazón | Nebula pink `#f472b6` | Fuchsia |
| Saturno | Gold `#fbbf24` | Orange |
| Galaxia | Violet `#a78bfa` | Indigo |
| ADN | Emerald `#34d399` | Cyan |
| Constelación | Star white `#e2e8f0` | Ice blue |

Color transitions use `material.color.lerp()` each frame — same pattern as the existing codebase.

---

## Shapes

All shapes live in `shapes.js` as functions returning `Float32Array` of length `particleCount * 3` (x, y, z interleaved). Particle count stays at 3000 for mobile performance.

### Existing (kept)
- `esfera()` — Fibonacci sphere
- `corazon()` — parametric heart curve
- `saturno()` — sphere body + ring disk

### New
- `galaxia()` — logarithmic spiral arms (2 arms, ~60% in disk center, ~40% in arms)
- `adn()` — two interlocked helices + rungs between them; each helix uses a different color accent
- `constelacion()` — fixed star positions based on Orion constellation scaled to scene units, with faint line connections rendered as a second `LineSegments` object

---

## Desktop Showcase Mode

Auto-cycle loop managed by `main.js`:

```
Load → Onboarding → "EXPLORAR" → fade in
  → Shape: Esfera, bloom color: cyan
  → After 8s: morph to Corazón (2s transition) + bloom shifts to pink
  → After 8s: morph to Saturno + bloom shifts to gold
  → ... cycles through all 6 shapes indefinitely
```

Rotation in showcase mode: continuous slow Y-axis rotation (0.003 rad/frame) + gentle X wobble (sin wave, amplitude 0.001).

---

## Mobile AR Mode

Keeps existing MediaPipe Hands logic (`modelComplexity: 0`, 480×360, 1 hand). Gesture mapping unchanged:

| Gesture | Action |
|---|---|
| Pinch (thumb + index) | Scale shape |
| Open hand | Change shape (1500ms debounce) |
| Move wrist | Rotate shape |

New: hand detection status indicator styled to match Cosmos theme (replaces plain text).

---

## Onboarding Sequence

Managed by `ui.js`. Renders over the canvas before experience starts.

```
1. "SUPERNOVA AR" fades in with glow pulse (800ms)
2. Subtitle fades in: "Interactive 3D particle art · AR experience" (400ms)
3. Button(s) appear:
   - Desktop: single "EXPLORAR" button
   - Mobile: "ACTIVAR AR" (primary) + "VER SHOWCASE" (secondary)
4. On button click: onboarding fades out (400ms), experience fades in
```

---

## Persistent UI Overlay

Always-visible overlay (bottom of screen, low opacity until hovered):

```
SUPERNOVA AR                    [📷]
Three.js · MediaPipe Hands
github: anaelsanchezr-hub
```

- **Left:** project name + tech stack + GitHub handle
- **Right:** screenshot button

### Screenshot

`renderer.domElement.toDataURL('image/png')` captures the full canvas (particles + bloom + nebula). Creates a temporary `<a>` element and triggers download. Works on iOS and Android without external libraries.

---

## Performance Constraints

- Particle count: 3000 (unchanged)
- Camera resolution: 480×360 (unchanged)
- Bloom disabled or reduced on devices with `devicePixelRatio < 1.5` or low memory (check `navigator.deviceMemory < 4`)
- Nebula background particles skip position updates when tab is hidden (`document.visibilityState`)

---

## Out of Scope

- Audio reactivity (microphone input) — deferred to a future iteration
- Two-hand gestures — deferred
- Social sharing via Web Share API — screenshot download is sufficient for v1
- Custom user-drawn shapes — too complex for this iteration
