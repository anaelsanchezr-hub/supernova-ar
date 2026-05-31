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
