import * as THREE from 'three';
import { initBackground, updateBackground, initBloom, renderBloom } from './effects.js';
import { showOnboarding } from './ui.js';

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

showOnboarding((mode) => {
  console.log('Mode selected:', mode);
  animate();
});
