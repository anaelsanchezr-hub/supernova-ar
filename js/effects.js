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
