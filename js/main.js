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

// ── changeShape helper ──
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
