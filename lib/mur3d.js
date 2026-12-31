/* Vue 3D du mur d'une demande, en image, pour la miniature du devis PDF (navigateur uniquement).
   Elle est construite à partir de l'aperçu enregistré avec la demande (plan à plat, en cm) :
   on retrouve donc exactement les formes, les couleurs et les retouches du client. */
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

// Couleurs des miroirs dans l'aperçu (mêmes valeurs que MIRRORS dans lib/artdeco-engine.js), avec leur reflet clair
const MIROIRS = { '#bcc2c6': '#EEF1F3', '#b59a68': '#E2D0A6', '#c9a95c': '#F0DFA8', '#7d7a75': '#C9C6C0' };
const lin = c => new THREE.Color(c).convertSRGBToLinear();
const num = (el, a) => parseFloat(el.getAttribute(a) || '0') || 0;
const hex = v => (/^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : null);

/** Contours d'une pièce de l'aperçu (points en cm, y vers le bas). */
function contours(el) {
  if (el.tagName === 'path') {
    const d = (el.getAttribute('d') || '').replace(/[^MLHVAQCZ0-9 .,\-e]/gi, '');
    const r = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    return r.paths.flatMap(p => p.subPaths.map(s => s.getPoints(14)));
  }
  const s = new THREE.Shape();
  if (el.tagName === 'ellipse') s.absellipse(num(el, 'cx'), num(el, 'cy'), num(el, 'rx'), num(el, 'ry'), 0, Math.PI * 2, false, 0);
  else {
    const x = num(el, 'x'), y = num(el, 'y'), w = num(el, 'width'), h = num(el, 'height'), r = Math.min(num(el, 'rx'), w / 2, h / 2);
    if (!(w > 0 && h > 0)) return [];
    s.moveTo(x + r, y); s.lineTo(x + w - r, y);
    if (r) s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r);
    if (r) s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h);
    if (r) s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r);
    if (r) s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  }
  return [s.getPoints(14)];
}

/** Forme 3D à partir d'un contour : y vers le haut, points en double retirés. */
function forme(pts, H) {
  const q = [];
  for (const p of pts) { const v = new THREE.Vector2(p.x, H - p.y), l = q[q.length - 1]; if (!l || l.distanceTo(v) > 0.01) q.push(v); }
  if (q.length > 1 && q[0].distanceTo(q[q.length - 1]) <= 0.01) q.pop();
  return q.length > 2 ? new THREE.Shape(q) : null;
}

/** Salon clair que reflètent les miroirs. */
function reflets(renderer) {
  const es = new THREE.Scene(), M = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
  const salle = new THREE.Mesh(new THREE.BoxGeometry(1200, 500, 1200), M(lin('#cfc5b6'))); salle.position.y = 200; es.add(salle);
  const plan = (w, h, x, y, z, rx, ry, m) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); es.add(o); };
  plan(1200, 1200, 0, -49, 0, -Math.PI / 2, 0, M(lin('#9c8a70')));
  plan(1200, 1200, 0, 449, 0, Math.PI / 2, 0, M(lin('#f6f1e9')));
  plan(420, 300, -160, 190, 595, 0, Math.PI, M(new THREE.Color(2.4, 2.3, 2.15)));
  plan(380, 300, -595, 190, 80, 0, Math.PI / 2, M(new THREE.Color(1.6, 1.52, 1.4)));
  plan(260, 330, 330, 175, 595, 0, Math.PI, M(lin('#e4d9c8')));
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(es, 0.04, 1, 3000); pm.dispose();
  es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return t;
}

/**
 * Image JPEG (data URL) du mur en 3D, ou null si l'aperçu est illisible ou si la 3D n'est pas disponible.
 * @param {string} svg aperçu enregistré avec la demande
 * @param {number} larg largeur de l'image en pixels
 * @param {number} haut hauteur de l'image en pixels
 * @returns {string | null}
 */
export function mur3dImage(svg, larg, haut) {
  let renderer = null;
  const jeter = [];
  try {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), root = doc.documentElement;
    const [, , W, H] = (root.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    if (root.tagName !== 'svg' || !(W > 0 && H > 0)) return null;
    const mur = hex(root.querySelector(':scope > rect')?.getAttribute('fill')) || '#f3f0e7';
    const pieces = [...root.querySelectorAll(':scope > g path, :scope > g rect, :scope > g ellipse')];
    if (!pieces.length || pieces.length > 1500) return null;
    const coupe = root.querySelector('clipPath rect');
    const cx = coupe ? num(coupe, 'x') : 0, cy = coupe ? num(coupe, 'y') : 0;

    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(larg, haut, false);
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
    const envRT = reflets(renderer), env = envRT.texture; jeter.push(envRT);

    const sc = new THREE.Scene(); sc.background = lin('#f3ece1');
    const std = o => { const m = new THREE.MeshStandardMaterial(o); jeter.push(m); return m; };
    const mesh = (geo, mat) => { jeter.push(geo); const m = new THREE.Mesh(geo, mat); sc.add(m); return m; };
    const X = W + 2400;
    const fond = mesh(new THREE.PlaneGeometry(X, H), std({ color: lin(mur), roughness: 0.93 })); fond.position.set(W / 2, H / 2, -0.2); fond.receiveShadow = true;
    const plafond = mesh(new THREE.PlaneGeometry(X, 1600), std({ color: lin('#f3ece1'), roughness: 0.9, emissive: lin('#cfc3b2'), emissiveIntensity: 0.55 })); plafond.rotation.x = Math.PI / 2; plafond.position.set(W / 2, H, 800);
    const sol = mesh(new THREE.PlaneGeometry(X, 1600), std({ color: lin('#d8c4a5'), roughness: 0.3, envMap: env, envMapIntensity: 0.7 })); sol.rotation.x = -Math.PI / 2; sol.position.set(W / 2, 0, 800); sol.receiveShadow = true;

    // Lumières : fenêtre en haut à gauche pour lire le relief, spots chauds au plafond
    sc.add(new THREE.HemisphereLight(lin('#fff0dc'), lin('#6b5642'), 0.38));
    const cle = new THREE.DirectionalLight(lin('#fff4e6'), 0.42); cle.position.set(W / 2 - H * 0.55, H * 1.35, H * 0.9); cle.target.position.set(W / 2, H / 2, 0);
    cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.bias = -0.0008; cle.shadow.normalBias = 0.4;
    const e = Math.max(W, H) * 0.75 + 40; Object.assign(cle.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: H * 4 + 400 }); sc.add(cle, cle.target);
    const face = new THREE.DirectionalLight(lin('#f1ece6'), 0.16); face.position.set(W / 2 + 300, H * 0.5, 700); face.target.position.set(W / 2, H / 2, 0); sc.add(face, face.target);
    const n = Math.min(6, Math.max(2, Math.round(W / 85)));
    for (let i = 0; i < n; i++) {
      const x = W * (i + 0.5) / n, sp = new THREE.SpotLight(lin('#ffd09a'), 1.1, 0, 0.75, 0.85, 1);
      sp.position.set(x, H - 2, 16); sp.target.position.set(x, H * 0.05, 0); sc.add(sp, sp.target);
    }

    const plans = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -cy), new THREE.Plane(new THREE.Vector3(0, -1, 0), H - cy), new THREE.Plane(new THREE.Vector3(1, 0, 0), -cx), new THREE.Plane(new THREE.Vector3(-1, 0, 0), W - cx)];
    const commun = { envMap: env, clippingPlanes: plans, clipShadows: true };
    const mats = new Map();
    const matiere = c => {
      if (!mats.has(c)) {
        const hi = MIROIRS[c];
        mats.set(c, hi
          ? [std({ ...commun, color: lin(c).lerp(lin(hi), 0.35), metalness: 1, roughness: 0.06, envMapIntensity: 1.15 }), std({ ...commun, color: lin(c).multiplyScalar(0.45), metalness: 0.9, roughness: 0.32, envMapIntensity: 0.8 })]
          : std({ ...commun, color: lin(c), roughness: 0.5, envMapIntensity: 0.45, side: THREE.DoubleSide }));
      }
      return mats.get(c);
    };
    for (const el of pieces) {
      const c = hex(el.getAttribute('fill')); if (!c) continue;
      const miroir = Boolean(MIROIRS[c]);
      for (const pts of contours(el)) {
        const s = forme(pts, H); if (!s) continue;
        const larg1 = Math.max(...pts.map(p => p.x)) - Math.min(...pts.map(p => p.x)), b = Math.min(0.6, larg1 * 0.04);
        const m = mesh(new THREE.ExtrudeGeometry(s, miroir
          ? { depth: 0.7, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.3, bevelOffset: -0.3, bevelSegments: 2 }
          : { depth: Math.max(1.6, larg1 * 0.13), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 }), matiere(c));
        m.position.z = miroir ? 0.1 : 0; m.castShadow = true; m.receiveShadow = !miroir;
      }
    }

    // Vue de trois quarts, mur entier dans l'image
    const cam = new THREE.PerspectiveCamera(32, larg / haut, 1, 9000), vise = new THREE.Vector3(W / 2, H * 0.49, 0), f = Math.tan(cam.fov * Math.PI / 360);
    const dist = Math.max(H * 0.57 / f, (W * 0.54 + 12) / (f * cam.aspect)), yaw = 0.42;
    cam.position.set(vise.x + Math.sin(yaw) * dist, Math.max(40, vise.y + dist * 0.03), Math.cos(yaw) * dist); cam.lookAt(vise);
    renderer.render(sc, cam);
    return renderer.domElement.toDataURL('image/jpeg', 0.9);
  } catch (err) {
    console.warn('Vue 3D du devis indisponible', err);
    return null;
  } finally {
    jeter.forEach(o => o.dispose());
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
  }
}
