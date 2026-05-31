# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Supernova AR is a mobile web AR experience — a single `index.html` file with no build system, no dependencies to install, and no tests. It runs directly in a mobile browser.

## Running the Project

Open `index.html` directly in a browser, or serve it locally:

```bash
# Python
python -m http.server 8080

# Node.js (npx)
npx serve .
```

For mobile testing, use ngrok or a local network URL so the phone can access it (camera requires HTTPS or localhost).

## Architecture

Everything lives in `index.html`. The file has five logical sections (marked with comments):

1. **Three.js setup** — PerspectiveCamera + WebGLRenderer with `alpha: true` so the canvas overlays the camera feed. Antialias is disabled for mobile performance.
2. **Particle shape generators** — Pre-computed Float32Arrays for each shape (esfera, corazón, saturno). Shapes are morphed by lerping `positions` toward `targetPositions` each frame.
3. **State management** — Plain variables (`targetScale`, `targetRotationX/Y`, `currentShapeIndex`) that MediaPipe writes and the animation loop reads.
4. **MediaPipe Hands tracking** — `modelComplexity: 0` for mobile CPU. Runs at 480×360 resolution. Landmark indices used: 0 (wrist), 4 (thumb tip), 8/12/16/20 (finger tips).
5. **Animation loop** — `requestAnimationFrame` lerps all state toward targets; auto-rotates when no hand is detected.

## Key Constraints

- **Mobile-first**: keep particle count ≤ 3000, resolution ≤ 480×360, avoid heavy shaders.
- **Camera unlock pattern**: the start button is required — iOS/Android block `getUserMedia` without a user gesture.
- **CDN dependencies**: Three.js loads from Skypack, MediaPipe from jsDelivr. No local installs.
- **Gesture cooldown**: `changeShape()` has a 1500ms debounce (`lastGestureTime`) to prevent rapid accidental triggers.

## Adding New Shapes

Add a new key to the `shapes` object with a `Float32Array` of `particleCount * 3` values (x, y, z interleaved). The shape will automatically appear in the rotation cycle — no other changes needed.
