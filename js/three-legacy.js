/* ==========================================================================
   three.js r160 for the 3D pages (drive, hospital, studio)
   These pages were written for three.js r128. This loads r160 — the same copy the
   home page uses, so it is usually already in the browser's cache — and switches on
   r160's own compatibility settings so the pages look exactly as before:
   - colours are used as written (the pages convert them themselves, as r128 did)
   - lights use the older brightness model, and point/spot lights fade the old way
   - the renderer starts in the old default colour output
   Then it runs the page's main script (marked type="text/x-three-main").
   ========================================================================== */
import * as T from 'three';

const THREE = Object.assign({}, T);
THREE.ColorManagement.enabled = false;

THREE.WebGLRenderer = class extends T.WebGLRenderer {
  constructor(o) { super(o); this.useLegacyLights = true; this.outputColorSpace = T.LinearSRGBColorSpace; }
};
THREE.PointLight = class extends T.PointLight {
  constructor(color, intensity, distance = 0, decay = 1) { super(color, intensity, distance, decay); }
};
THREE.SpotLight = class extends T.SpotLight {
  constructor(color, intensity, distance = 0, angle = Math.PI / 3, penumbra = 0, decay = 1) { super(color, intensity, distance, angle, penumbra, decay); }
};

window.THREE = THREE;

let ran = false;
export function runMain() {
  if (ran) return; ran = true;
  document.querySelectorAll('script[type="text/x-three-main"]').forEach(s => {
    const n = document.createElement('script'); n.textContent = s.textContent; s.replaceWith(n);
  });
}
export { THREE };
