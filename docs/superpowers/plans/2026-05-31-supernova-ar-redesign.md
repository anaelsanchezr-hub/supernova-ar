# Supernova AR — Full Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor Supernova AR from a single-file prototype into a polished portfolio piece with Cosmos visual identity, dual desktop/mobile modes, bloom post-processing, 6 particle shapes, and a shareable screenshot feature.

**Architecture:** Four ES modules (`shapes.js`, `effects.js`, `ui.js`, `main.js`) wired via an importmap in `index.html`. `main.js` orchestrates two modes — Showcase (auto-cycle, no camera) and AR (MediaPipe hand gestures). `EffectComposer` + `UnrealBloomPass` replaces the plain renderer call; `preserveDrawingBuffer: true` on the renderer enables canvas screenshot capture.

**Tech Stack:** Three.js 0.152.2 (ES modules via importmap on jsdelivr CDN), MediaPipe Hands 0.4 (global script tags), vanilla ES modules, GitHub Pages.

---

### Task 1: File Scaffold + importmap

**Files:**
- Modify: `index.html`
- Create: `css/style.css`
- Create: `js/main.js`, `js/shapes.js`, `js/effects.js`, `js/ui.js`
- Create: `tests/test-shapes.html`

- [ ] **Step 1: Create directories**

```bash
mkdir -p css js tests
```

- [ ] **Step 2: Create empty stub files**

`css/style.css` — empty file (content in Task 5).
`js/shapes.js`, `js/effects.js`, `js/ui.js` — each with a single comment `// stub`.
`js/main.js` — empty file.

- [ ] **Step 3: Replace index.html**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>Supernova AR</title>
  <link rel="stylesheet" href="css/style.css">

  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/"
    }
  }
  </script>

  <!-- MediaPipe — not ES modules, must load as global scripts -->
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>
</head>
<body>
  <video id="ar-video" playsinline muted autoplay></video>
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 4: Verify page loads**

```bash
python -m http.server 8080
```

Open `http://localhost:8080`. Expected: blank dark page, zero console errors.

- [ ] **Step 5: Commit**

```bash
git add index.html css/ js/ tests/
git commit -m "feat: scaffold multi-file structure with importmap"
```

---

### Task 2: shapes.js — 6 Particle Shapes

**Files:**
- Modify: `js/shapes.js`

- [ ] **Step 1: Write constants and config**

```js
export const PARTICLE_COUNT = 3000;

export const SHAPE_CONFIG = {
  esfera:       { color: 0x00ffff, bloomColor: '#00ffff' },
  corazon:      { color: 0xf472b6, bloomColor: '#f472b6' },
  saturno:      { color: 0xfbbf24, bloomColor: '#fbbf24' },
  galaxia:      { color: 0xa78bfa, bloomColor: '#a78bfa' },
  adn:          { color: 0x34d399, bloomColor: '#34d399' },
  constelacion: { color: 0xe2e8f0, bloomColor: '#e2e8f0' },
};

export const SHAPE_KEYS = Object.keys(SHAPE_CONFIG);
```

- [ ] **Step 2: Write esfera, corazon, saturno (ported from original)**

```js
function buildEsfera() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const phi = Math.acos(-1 + (2 * i) / PARTICLE_COUNT);
    const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
    const r = 10;
    pts[i * 3]     = r * Math.cos(theta) * Math.sin(phi);
    pts[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    pts[i * 3 + 2] = r * Math.cos(phi);
  }
  return pts;
}

function buildCorazon() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = Math.random() * Math.PI * 2;
    const s = Math.random() * 0.5 + 0.5;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts[i * 3]     = x * 0.6 * s;
    pts[i * 3 + 1] = y * 0.6 * s;
    pts[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  return pts;
}

function buildSaturno() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  const bodyCount = Math.floor(PARTICLE_COUNT * 0.4);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    if (i < bodyCount) {
      const phi = Math.acos(-1 + (2 * i) / bodyCount);
      const theta = Math.sqrt(bodyCount * Math.PI) * phi;
      const r = 5;
      pts[i * 3]     = r * Math.cos(theta) * Math.sin(phi);
      pts[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      pts[i * 3 + 2] = r * Math.cos(phi);
    } else {
      const angle = Math.random() * Math.PI * 2;
      const radius = 8 + Math.random() * 6;
      pts[i * 3]     = Math.cos(angle) * radius;
      pts[i * 3 + 1] = (Math.random() - 0.5) * 1;
      pts[i * 3 + 2] = Math.sin(angle) * radius;
    }
  }
  return pts;
}
```

- [ ] **Step 3: Write galaxia**

```js
function buildGalaxia() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  const arms = 2;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = (i / PARTICLE_COUNT) * Math.PI * 4;
    const arm = i % arms;
    const armAngle = (arm / arms) * Math.PI * 2;
    const r = 1.5 + t * 1.2;
    const spread = (Math.random() - 0.5) * 0.4 * r;
    const angle = t + armAngle;
    pts[i * 3]     = Math.cos(angle) * r + spread;
    pts[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
    pts[i * 3 + 2] = Math.sin(angle) * r + spread;
  }
  return pts;
}
```

- [ ] **Step 4: Write adn**

```js
function buildAdn() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  const turns = 3;
  const helixRadius = 4;
  const helixHeight = 20;
  const rungsCount = Math.floor(PARTICLE_COUNT * 0.15);
  const strandCount = PARTICLE_COUNT - rungsCount;
  const strandA = Math.floor(strandCount / 2);

  for (let i = 0; i < strandA; i++) {
    const t = (i / strandA) * Math.PI * 2 * turns;
    const y = (i / strandA) * helixHeight - helixHeight / 2;
    pts[i * 3]     = Math.cos(t) * helixRadius;
    pts[i * 3 + 1] = y;
    pts[i * 3 + 2] = Math.sin(t) * helixRadius;
  }
  for (let i = strandA; i < strandCount; i++) {
    const j = i - strandA;
    const t = (j / strandA) * Math.PI * 2 * turns + Math.PI;
    const y = (j / strandA) * helixHeight - helixHeight / 2;
    pts[i * 3]     = Math.cos(t) * helixRadius;
    pts[i * 3 + 1] = y;
    pts[i * 3 + 2] = Math.sin(t) * helixRadius;
  }
  for (let i = strandCount; i < PARTICLE_COUNT; i++) {
    const j = i - strandCount;
    const progress = j / rungsCount;
    const t = progress * Math.PI * 2 * turns;
    const y = progress * helixHeight - helixHeight / 2;
    const lerpT = Math.random();
    const ax = Math.cos(t) * helixRadius,      az = Math.sin(t) * helixRadius;
    const bx = Math.cos(t + Math.PI) * helixRadius, bz = Math.sin(t + Math.PI) * helixRadius;
    pts[i * 3]     = ax + (bx - ax) * lerpT;
    pts[i * 3 + 1] = y;
    pts[i * 3 + 2] = az + (bz - az) * lerpT;
  }
  return pts;
}
```

- [ ] **Step 5: Write constelacion + line data**

```js
// Orion stars in scene units (-12 to +12 range)
const ORION_STARS = [
  [-1.5,  5.5, 0],  // 0 Meissa (head)
  [-3.5,  3.0, 0],  // 1 Betelgeuse (right shoulder)
  [ 3.5,  2.5, 0],  // 2 Bellatrix (left shoulder)
  [-1.5,  0.5, 0],  // 3 Mintaka (belt right)
  [ 0.0,  0.0, 0],  // 4 Alnilam (belt center)
  [ 1.5, -0.5, 0],  // 5 Alnitak (belt left)
  [-3.5, -4.5, 0],  // 6 Saiph (right foot)
  [ 3.0, -5.0, 0],  // 7 Rigel (left foot)
];

const ORION_LINES = [[0,1],[0,2],[1,3],[2,3],[3,4],[4,5],[5,6],[5,7]];

function buildConstelacion() {
  const pts = new Float32Array(PARTICLE_COUNT * 3);
  const perStar = Math.floor(PARTICLE_COUNT / ORION_STARS.length);
  for (let s = 0; s < ORION_STARS.length; s++) {
    const [sx, sy, sz] = ORION_STARS[s];
    const start = s * perStar;
    const end = s === ORION_STARS.length - 1 ? PARTICLE_COUNT : start + perStar;
    for (let i = start; i < end; i++) {
      const spread = 0.4 + Math.random() * 0.6;
      pts[i * 3]     = sx + (Math.random() - 0.5) * spread;
      pts[i * 3 + 1] = sy + (Math.random() - 0.5) * spread;
      pts[i * 3 + 2] = sz + (Math.random() - 0.5) * 1.5;
    }
  }
  return pts;
}

export function getConstellationLines() {
  const positions = [];
  for (const [a, b] of ORION_LINES) {
    positions.push(...ORION_STARS[a], ...ORION_STARS[b]);
  }
  return new Float32Array(positions);
}
```

- [ ] **Step 6: Export buildShapes()**

```js
export function buildShapes() {
  return {
    esfera:       buildEsfera(),
    corazon:      buildCorazon(),
    saturno:      buildSaturno(),
    galaxia:      buildGalaxia(),
    adn:          buildAdn(),
    constelacion: buildConstelacion(),
  };
}
```

- [ ] **Step 7: Commit**

```bash
git add js/shapes.js
git commit -m "feat: shapes.js with 6 particle shapes and Cosmos color config"
```

---

### Task 3: Test Shapes

**Files:**
- Modify: `tests/test-shapes.html`

- [ ] **Step 1: Write test harness**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Shape Tests</title>
  <style>
    body { font-family: monospace; background: #111; color: #eee; padding: 1rem; }
    .pass { color: #34d399; }
    .fail { color: #f87171; }
  </style>
  <script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.module.js" } }</script>
</head>
<body>
<h2>Shape Tests</h2>
<div id="output"></div>
<script type="module">
  import { PARTICLE_COUNT, SHAPE_KEYS, buildShapes, getConstellationLines } from '../js/shapes.js';

  const out = document.getElementById('output');
  let passed = 0, failed = 0;

  function assert(desc, condition) {
    const el = document.createElement('p');
    el.className = condition ? 'pass' : 'fail';
    el.textContent = (condition ? '✓' : '✗') + ' ' + desc;
    out.appendChild(el);
    condition ? passed++ : failed++;
  }

  const shapes = buildShapes();

  for (const key of SHAPE_KEYS) {
    assert(`${key}: length === ${PARTICLE_COUNT * 3}`, shapes[key].length === PARTICLE_COUNT * 3);
    assert(`${key}: no NaN values`, !Array.from(shapes[key]).some(Number.isNaN));
  }

  const lines = getConstellationLines();
  assert('constelacion lines: is Float32Array', lines instanceof Float32Array);
  assert('constelacion lines: length multiple of 6', lines.length % 6 === 0);

  const summary = document.createElement('p');
  summary.style.marginTop = '1rem';
  summary.textContent = `${passed} passed, ${failed} failed`;
  out.appendChild(summary);
</script>
</body>
</html>
```

- [ ] **Step 2: Run tests**

Open `http://localhost:8080/tests/test-shapes.html`.

Expected output:
```
✓ esfera: length === 9000
✓ esfera: no NaN values
... (same for all 6 shapes)
✓ constelacion lines: is Float32Array
✓ constelacion lines: length multiple of 6
14 passed, 0 failed
```

- [ ] **Step 3: Commit**

```bash
git add tests/test-shapes.html
git commit -m "test: shape generator validation (14 assertions)"
```

---

### Task 4: effects.js — Background + Bloom

**Files:**
- Modify: `js/effects.js`

- [ ] **Step 1: Write complete effects.js**

```js
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

let nebulaMesh;
let composer;
let targetBloomColor = new THREE.Color(0x00ffff);

export function initBackground(scene) {
  // Star field — 1500 tiny near-static white/blue points
  const starGeo = new THREE.BufferGeometry();
  const starPts = new Float32Array(1500 * 3);
  for (let i = 0; i < 1500; i++) {
    const r = 80 + Math.random() * 60;
    const phi = Math.acos(-1 + Math.random() * 2);
    const theta = Math.random() * Math.PI * 2;
    starPts[i * 3]     = r * Math.cos(theta) * Math.sin(phi);
    starPts[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    starPts[i * 3 + 2] = r * Math.cos(phi);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPts, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.25, color: 0xccddff, transparent: true, opacity: 0.7,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })));

  // Nebula drift — 800 large transparent purple particles
  const nebGeo = new THREE.BufferGeometry();
  const nebPts = new Float32Array(800 * 3);
  for (let i = 0; i < 800; i++) {
    const r = 40 + Math.random() * 50;
    const phi = Math.acos(-1 + Math.random() * 2);
    const theta = Math.random() * Math.PI * 2;
    nebPts[i * 3]     = r * Math.cos(theta) * Math.sin(phi);
    nebPts[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
    nebPts[i * 3 + 2] = r * Math.cos(phi);
  }
  nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPts, 3));
  nebulaMesh = new THREE.Points(nebGeo, new THREE.PointsMaterial({
    size: 5, color: 0x6d28d9, transparent: true, opacity: 0.055,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  scene.add(nebulaMesh);
}

export function updateBackground() {
  if (!nebulaMesh) return;
  nebulaMesh.rotation.y += 0.0003;
  nebulaMesh.rotation.x += 0.0001;
}

export function initBloom(renderer, scene, camera) {
  const renderPass = new RenderPass(scene, camera);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.2,  // strength
    0.4,  // radius
    0.1   // threshold
  );

  if (navigator.deviceMemory && navigator.deviceMemory < 4) {
    bloomPass.strength = 0.7;
  }

  composer = new EffectComposer(renderer);
  composer.addPass(renderPass);
  composer.addPass(bloomPass);

  window.addEventListener('resize', () => {
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  return bloomPass;
}

export function setBloomTargetColor(hexString) {
  targetBloomColor.setStyle(hexString);
}

export function renderBloom(materialColor) {
  materialColor.lerp(targetBloomColor, 0.03);
  if (composer) composer.render();
}
```

- [ ] **Step 2: Wire background into main.js to verify**

Write `js/main.js`:
```js
import * as THREE from 'three';
import { initBackground, updateBackground, initBloom, renderBloom } from './effects.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 30;

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

initBackground(scene);
initBloom(renderer, scene, camera);

const testColor = new THREE.Color(0x00ffff);

function animate() {
  requestAnimationFrame(animate);
  updateBackground();
  renderBloom(testColor);
}
animate();
```

- [ ] **Step 3: Verify in browser**

Open `http://localhost:8080`. Expected: star field visible on dark background, faint purple nebula, no console errors about missing modules.

- [ ] **Step 4: Commit**

```bash
git add js/effects.js js/main.js
git commit -m "feat: animated nebula background and UnrealBloom post-processing"
```

---

### Task 5: css/style.css + ui.js — Onboarding

**Files:**
- Modify: `css/style.css`
- Modify: `js/ui.js`

- [ ] **Step 1: Write css/style.css**

```css
* { box-sizing: border-box; }

body {
  margin: 0;
  overflow: hidden;
  background: #050510;
  color: #fff;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

canvas { display: block; }
video { display: none; }

/* ── Onboarding ── */
#onboarding {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at center, #0d0520 0%, #050510 70%);
  z-index: 100;
  transition: opacity 0.4s ease;
}

#onboarding.fade-out { opacity: 0; pointer-events: none; }

.logo {
  font-size: clamp(2rem, 8vw, 3.5rem);
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #00ffff;
  animation: glow-pulse 2s ease-in-out infinite alternate;
}

.tagline {
  margin-top: 0.5rem;
  font-size: clamp(0.75rem, 3vw, 1rem);
  color: rgba(255,255,255,0.45);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

@keyframes glow-pulse {
  from { text-shadow: 0 0 20px #00ffff, 0 0 40px rgba(0,255,255,0.2); }
  to   { text-shadow: 0 0 45px #00ffff, 0 0 90px rgba(0,255,255,0.5); }
}

.onboarding-buttons {
  margin-top: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
}

.btn-primary {
  padding: 0.9rem 2.5rem;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: transparent;
  color: #00ffff;
  border: 2px solid #00ffff;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(0,255,255,0.25);
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: rgba(0,255,255,0.08);
  box-shadow: 0 0 35px rgba(0,255,255,0.5);
}

.btn-secondary {
  padding: 0.6rem 1.8rem;
  font-size: 0.85rem;
  background: transparent;
  color: rgba(255,255,255,0.4);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover { color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.5); }

/* ── Persistent overlay ── */
#overlay {
  position: fixed;
  bottom: 1rem;
  left: 1rem;
  right: 1rem;
  display: none;
  justify-content: space-between;
  align-items: flex-end;
  z-index: 50;
  pointer-events: none;
}

#overlay.visible { display: flex; }

.overlay-info {
  font-size: 0.68rem;
  color: rgba(255,255,255,0.28);
  line-height: 1.7;
  letter-spacing: 0.05em;
}

.overlay-info strong {
  display: block;
  color: rgba(255,255,255,0.55);
  font-size: 0.78rem;
  letter-spacing: 0.2em;
}

.btn-screenshot {
  pointer-events: all;
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 50%;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.1rem;
  transition: background 0.2s;
}

.btn-screenshot:hover { background: rgba(255,255,255,0.16); }

/* ── Mode toggle ── */
#mode-toggle {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 50;
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 20px;
  padding: 0.4rem 0.9rem;
  font-size: 0.72rem;
  color: rgba(255,255,255,0.45);
  cursor: pointer;
  transition: all 0.2s;
  display: none;
}

#mode-toggle.visible { display: block; }
#mode-toggle:hover { background: rgba(255,255,255,0.14); color: rgba(255,255,255,0.9); }

/* ── AR status ── */
#ar-status {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 50;
  font-size: 0.68rem;
  color: rgba(255,255,255,0.4);
  display: none;
}

#ar-status.visible { display: block; }
```

- [ ] **Step 2: Write ui.js — showOnboarding()**

```js
const isMobileAR = 'ontouchstart' in window && !!navigator.mediaDevices;

export function showOnboarding(onComplete) {
  const el = document.createElement('div');
  el.id = 'onboarding';
  el.innerHTML = `
    <div class="logo">SUPERNOVA AR</div>
    <div class="tagline">Interactive 3D particle art · AR experience</div>
    <div class="onboarding-buttons">
      ${isMobileAR
        ? `<button class="btn-primary" id="btn-ar">ACTIVAR AR</button>
           <button class="btn-secondary" id="btn-showcase">Ver showcase</button>`
        : `<button class="btn-primary" id="btn-showcase">EXPLORAR</button>`}
    </div>
  `;
  document.body.appendChild(el);

  function dismiss(mode) {
    el.classList.add('fade-out');
    setTimeout(() => { el.remove(); onComplete(mode); }, 400);
  }

  document.getElementById('btn-showcase').addEventListener('click', () => dismiss('showcase'));
  if (isMobileAR) {
    document.getElementById('btn-ar').addEventListener('click', () => dismiss('ar'));
  }
}
```

- [ ] **Step 3: Write ui.js — overlay, screenshot, mode toggle, AR status**

```js
export function initOverlay(canvas) {
  const el = document.createElement('div');
  el.id = 'overlay';
  el.innerHTML = `
    <div class="overlay-info">
      <strong>SUPERNOVA AR</strong>
      Three.js · MediaPipe Hands<br>
      github: anaelsanchezr-hub
    </div>
    <button class="btn-screenshot" id="btn-screenshot" title="Capturar">📷</button>
  `;
  document.body.appendChild(el);
  el.classList.add('visible');

  document.getElementById('btn-screenshot').addEventListener('click', () => {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supernova-ar.png';
    a.click();
  });
}

export function initModeToggle(currentMode, onToggle) {
  const btn = document.createElement('button');
  btn.id = 'mode-toggle';
  btn.classList.add('visible');
  btn.textContent = currentMode === 'ar' ? '🖥 Showcase' : '📱 Probar AR';
  btn.addEventListener('click', onToggle);
  document.body.appendChild(btn);
  return btn;
}

export function setModeToggleLabel(btn, mode) {
  btn.textContent = mode === 'ar' ? '🖥 Showcase' : '📱 Probar AR';
}

export function initArStatus() {
  const el = document.createElement('div');
  el.id = 'ar-status';
  document.body.appendChild(el);
}

export function setArStatus(text, visible) {
  const el = document.getElementById('ar-status');
  if (!el) return;
  el.textContent = text;
  el.className = visible ? 'visible' : '';
}
```

- [ ] **Step 4: Verify onboarding in browser**

Update the import in `js/main.js` — add at the top:
```js
import { showOnboarding } from './ui.js';
```
Wrap the existing `animate()` call inside `showOnboarding((mode) => { animate(); });`.

Open `http://localhost:8080`. Expected: onboarding screen with glow animation, clicking button fades out and stars/nebula appear.

- [ ] **Step 5: Commit**

```bash
git add css/style.css js/ui.js js/main.js
git commit -m "feat: Cosmos onboarding, overlay, screenshot, and mode toggle UI"
```

---

### Task 6: main.js — Core Setup + Particle Sculpture

**Files:**
- Modify: `js/main.js`

- [ ] **Step 1: Replace main.js with complete core setup**

```js
import * as THREE from 'three';
import { buildShapes, getConstellationLines, SHAPE_CONFIG, SHAPE_KEYS, PARTICLE_COUNT } from './shapes.js';
import { initBackground, updateBackground, initBloom, setBloomTargetColor, renderBloom } from './effects.js';
import { showOnboarding, initOverlay, initModeToggle, setModeToggleLabel, initArStatus, setArStatus } from './ui.js';

// ── Scene ──
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 30;

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ── Background + bloom ──
initBackground(scene);
initBloom(renderer, scene, camera);

// ── Particle sculpture ──
const shapes = buildShapes();
const positions = new Float32Array(shapes.esfera);
const targetPositions = new Float32Array(shapes.esfera);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  size: 0.3, color: 0x00ffff, transparent: true, opacity: 0.85,
  blending: THREE.AdditiveBlending, depthWrite: false,
});
const particles = new THREE.Points(geometry, material);
scene.add(particles);

// ── Constellation lines ──
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.BufferAttribute(getConstellationLines(), 3));
const lineMat = new THREE.LineBasicMaterial({
  color: 0xe2e8f0, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending,
});
const constellationLines = new THREE.LineSegments(lineGeo, lineMat);
constellationLines.visible = false;
scene.add(constellationLines);

// ── State ──
let currentShapeIndex = 0;
let lastGestureTime = 0;
let targetScale = 1;
let targetRotationX = 0;
let targetRotationY = 0;
let handDetected = false;
let activeMode = 'showcase';
let showcaseTimer = 0;
let lastTimestamp = 0;
let animating = false;

const SHOWCASE_INTERVAL = 8000;
```

- [ ] **Step 2: Write changeShape() helper**

```js
function changeShape(index) {
  const key = SHAPE_KEYS[index];
  const cfg = SHAPE_CONFIG[key];
  for (let i = 0; i < targetPositions.length; i++) {
    targetPositions[i] = shapes[key][i];
  }
  // Only set the target — renderBloom() lerps material.color toward it each frame,
  // creating a smooth color crossfade instead of a snap.
  setBloomTargetColor(cfg.bloomColor);
  constellationLines.visible = key === 'constelacion';
}
```

- [ ] **Step 3: Verify page loads with no console errors**

Open `http://localhost:8080`. At this point the page shows a blank screen (no animate loop yet) — that's expected. Confirm no import errors in console.

- [ ] **Step 4: Commit**

```bash
git add js/main.js
git commit -m "feat: main.js core scene setup, particle sculpture, and state"
```

---

### Task 7: main.js — Showcase Mode + Animation Loop

**Files:**
- Modify: `js/main.js`

- [ ] **Step 1: Write animate() loop — append to main.js**

```js
function animate(timestamp = 0) {
  requestAnimationFrame(animate);
  const delta = Math.min(timestamp - lastTimestamp, 100); // cap at 100ms
  lastTimestamp = timestamp;

  // Morph particles toward target
  let needsUpdate = false;
  for (let i = 0; i < positions.length; i++) {
    const diff = targetPositions[i] - positions[i];
    if (Math.abs(diff) > 0.01) { positions[i] += diff * 0.05; needsUpdate = true; }
  }
  if (needsUpdate) geometry.attributes.position.needsUpdate = true;

  // Scale
  particles.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

  // Background
  updateBackground();

  if (activeMode === 'showcase') {
    particles.rotation.y += 0.003;
    particles.rotation.x += (Math.sin(timestamp * 0.0003) * 0.3 - particles.rotation.x) * 0.002;

    showcaseTimer += delta;
    if (showcaseTimer >= SHOWCASE_INTERVAL) {
      showcaseTimer = 0;
      currentShapeIndex = (currentShapeIndex + 1) % SHAPE_KEYS.length;
      changeShape(currentShapeIndex);
    }
  } else {
    if (handDetected) {
      particles.rotation.y += (targetRotationY - particles.rotation.y) * 0.1;
      particles.rotation.x += (targetRotationX - particles.rotation.x) * 0.1;
    } else {
      particles.rotation.y += 0.005;
      if (SHAPE_KEYS[currentShapeIndex] === 'saturno') {
        particles.rotation.x += (0.5 - particles.rotation.x) * 0.05;
      } else {
        particles.rotation.x += 0.002;
      }
    }
  }

  renderBloom(material.color);
}
```

- [ ] **Step 2: Write startShowcase() and startAR() stubs — append to main.js**

```js
function startShowcase() {
  activeMode = 'showcase';
  showcaseTimer = 0;
  changeShape(0);
  setArStatus('', false);
  if (!animating) { animating = true; animate(); }
}

function startAR() {
  activeMode = 'ar';
  // Full implementation in Task 8
  if (!animating) { animating = true; animate(); }
}
```

- [ ] **Step 3: Wire onboarding — append to main.js**

```js
showOnboarding((mode) => {
  initOverlay(renderer.domElement);
  initArStatus();
  const modeToggle = initModeToggle(mode, () => {
    if (activeMode === 'showcase') {
      startAR();
      setModeToggleLabel(modeToggle, 'ar');
    } else {
      startShowcase();
      setModeToggleLabel(modeToggle, 'showcase');
    }
  });
  if (mode === 'ar') startAR();
  else startShowcase();
});
```

- [ ] **Step 4: Verify showcase mode end-to-end**

Open `http://localhost:8080`. Expected:
- Onboarding with glowing logo
- Click EXPLORAR → particles appear with bloom, stars behind them
- Shapes morph every 8 seconds, bloom color shifts with each shape
- Constellation lines appear when constelacion is active
- Overlay shows project name + screenshot button

- [ ] **Step 5: Commit**

```bash
git add js/main.js
git commit -m "feat: showcase mode with auto-cycle, Cosmos bloom, and full animation loop"
```

---

### Task 8: main.js — AR Mode (MediaPipe Integration)

**Files:**
- Modify: `js/main.js`

- [ ] **Step 1: Replace the startAR() stub with full implementation**

Find and replace the `function startAR()` stub:

```js
let arCameraInstance = null;

function startAR() {
  activeMode = 'ar';
  setArStatus('Iniciando cámara...', true);

  const videoEl = document.getElementById('ar-video');

  // eslint-disable-next-line no-undef
  const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });
  hands.setOptions({
    maxNumHands: 1, modelComplexity: 0,
    minDetectionConfidence: 0.6, minTrackingConfidence: 0.6,
  });

  hands.onResults((results) => {
    setArStatus('Tracking activo 🟢', true);
    if (results.multiHandLandmarks?.length > 0) {
      handDetected = true;
      const lm = results.multiHandLandmarks[0];
      const thumbTip = lm[4], indexTip = lm[8];
      const middleTip = lm[12], ringTip = lm[16], pinkyTip = lm[20], wrist = lm[0];

      const dx = thumbTip.x - indexTip.x, dy = thumbTip.y - indexTip.y;
      targetScale = Math.max(0.5, Math.min(3.0, Math.sqrt(dx * dx + dy * dy) * 10));

      const threshold = 0.45;
      const isOpen = [indexTip, middleTip, ringTip, pinkyTip]
        .every((tip) => Math.abs(tip.y - wrist.y) > threshold);

      if (isOpen) {
        const now = Date.now();
        if (now - lastGestureTime > 1500) {
          lastGestureTime = now;
          currentShapeIndex = (currentShapeIndex + 1) % SHAPE_KEYS.length;
          changeShape(currentShapeIndex);
        }
      }

      targetRotationY = (wrist.x - 0.5) * Math.PI * 3;
      targetRotationX = (wrist.y - 0.5) * Math.PI * 3;
    } else {
      handDetected = false;
      targetScale = 1;
    }
  });

  // eslint-disable-next-line no-undef
  arCameraInstance = new Camera(videoEl, {
    onFrame: async () => { await hands.send({ image: videoEl }); },
    width: 480, height: 360,
  });
  arCameraInstance.start();

  if (!animating) { animating = true; animate(); }
}
```

- [ ] **Step 2: Verify AR mode on desktop (simulated)**

Open `http://localhost:8080` on a touch laptop or Chrome DevTools with touch emulation. Click ACTIVAR AR (if shown) or toggle via mode button. Expected: camera permission prompt appears, no console errors.

- [ ] **Step 3: Verify AR mode on mobile**

Serve via local network or ngrok. On a mobile phone, open the URL, tap ACTIVAR AR, hold up a hand. Expected:
- Pinch scales the sculpture
- Open hand changes shape (color shifts with bloom)
- Moving wrist rotates the sculpture

- [ ] **Step 4: Commit**

```bash
git add js/main.js
git commit -m "feat: AR mode with MediaPipe hand tracking — pinch, open hand, rotate"
```

---

### Task 9: .gitignore + Final Verification + Deploy

**Files:**
- Create/Modify: `.gitignore`

- [ ] **Step 1: Update .gitignore**

```
.superpowers/
```

- [ ] **Step 2: Full desktop checklist**

Open `http://localhost:8080`. Confirm each item:
- [ ] Onboarding logo glows and pulses
- [ ] Fade transition into experience is smooth
- [ ] Stars visible across background
- [ ] Nebula cloud drifts slowly
- [ ] Bloom glow on particles visible
- [ ] All 6 shapes cycle (watch 60+ seconds): esfera → corazon → saturno → galaxia → adn → constelacion
- [ ] Each shape has its own bloom color (cyan, pink, gold, violet, green, white)
- [ ] Constellation lines appear only on constelacion
- [ ] Overlay shows project name, tech stack, GitHub handle
- [ ] Screenshot button downloads a PNG of the scene

- [ ] **Step 3: Final commit + push**

```bash
git add .gitignore
git commit -m "chore: add .superpowers to gitignore"
git push origin main
```

- [ ] **Step 4: Verify GitHub Pages**

Open your GitHub Pages URL (`https://anaelsanchezr-hub.github.io/supernova-ar/`). Confirm showcase mode loads and runs. Check mobile via the same URL.
