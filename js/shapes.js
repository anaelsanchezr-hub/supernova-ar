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
