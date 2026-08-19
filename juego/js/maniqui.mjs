/**
 * Figura Mini Epics en Three.js.
 * Raza = PNG base; pelo/ojos/barba recolorean la textura (luminancia).
 */
import * as THREE from "three";

const FIG = {
  hobbit: "assets/maniqui/figuras/figura-hobbit.png",
  umli: "assets/maniqui/figuras/figura-umli.png",
  enano: "assets/maniqui/figuras/figura-enano.png",
  wose: "assets/maniqui/figuras/figura-wose.png",
  humano: "assets/maniqui/figuras/figura-humano.png",
  dunedain: "assets/maniqui/figuras/figura-dunedain.png",
  rohir: "assets/maniqui/figuras/figura-rohir.png",
  beornida: "assets/maniqui/figuras/figura-beornida.png",
  "medio-elfo": "assets/maniqui/figuras/figura-medio-elfo.png",
  silvano: "assets/maniqui/figuras/figura-silvano.png",
  sindar: "assets/maniqui/figuras/figura-sindar.png",
  noldor: "assets/maniqui/figuras/figura-noldor.png",
};

const STRETCH = {
  hobbit: 0.88,
  umli: 0.9,
  enano: 0.9,
  wose: 0.96,
  humano: 1.0,
  dunedain: 1.02,
  rohir: 1.03,
  beornida: 1.05,
  "medio-elfo": 1.03,
  silvano: 1.04,
  sindar: 1.04,
  noldor: 1.05,
};

const HAIR = {
  castano: [122, 74, 40],
  oscuro: [58, 36, 22],
  negro: [26, 20, 16],
  rubio: [212, 180, 106],
  cobrizo: [176, 74, 36],
  plateado: [200, 196, 184],
  blanco: [239, 232, 220],
};

const EYE = {
  pardo: [58, 36, 24],
  verde: [30, 58, 40],
  gris: [58, 66, 68],
  azul: [28, 48, 72],
  miel: [106, 74, 24],
};

const state = {
  el: null,
  renderer: null,
  scene: null,
  camera: null,
  pivot: null,
  card: null,
  mat: null,
  raf: 0,
  t0: 0,
  raza: "",
  lookKey: "",
  baseCache: {},
  canvas: null,
  ctx: null,
  pending: null,
};

function dispose() {
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0;
  if (state.mat && state.mat.map) state.mat.map.dispose();
  if (state.mat) state.mat.dispose();
  if (state.renderer) {
    state.renderer.dispose();
    const c = state.renderer.domElement;
    if (c && c.parentNode) c.parentNode.removeChild(c);
  }
  state.renderer = null;
  state.scene = null;
  state.camera = null;
  state.pivot = null;
  state.card = null;
  state.mat = null;
  state.el = null;
  state.raza = "";
  state.lookKey = "";
}

function tick(now) {
  state.raf = requestAnimationFrame(tick);
  if (!state.renderer) return;
  const t = (now - state.t0) * 0.001;
  if (state.pivot) state.pivot.rotation.y = Math.sin(t * 0.35) * 0.16;
  state.renderer.render(state.scene, state.camera);
}

function sizeFor(el) {
  const w = Math.max(el.clientWidth || 260, 220);
  const h = Math.max(Math.round(w * 1.4), 320);
  return { w, h };
}

function frameCamera() {
  if (!state.camera || !state.pivot) return;
  const box = new THREE.Box3().setFromObject(state.pivot);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const h = Math.max(size.y, 0.01);
  const dist = h * 2.05;
  state.camera.position.set(dist * 0.08, center.y * 0.95, dist);
  state.camera.near = 0.05;
  state.camera.far = dist * 20;
  state.camera.lookAt(0, center.y * 0.92, 0);
  state.camera.updateProjectionMatrix();
}

function lum(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexRgb(arr) {
  return arr || [58, 36, 22];
}

function isGreen(r, g, b) {
  return g > r + 10 && g > b + 6;
}

function isSkinny(r, g, b) {
  const L = lum(r, g, b);
  return L > 95 && r > 110 && g > 75 && b > 55 && r >= g && g >= b - 15;
}

function isLeather(r, g, b, y, h) {
  // cuerpo / capa baja: marrones medios
  if (y < h * 0.45) return false;
  const L = lum(r, g, b);
  return L > 40 && L < 130 && r > g && g >= b - 5 && !isGreen(r, g, b);
}

function classify(r, g, b, a, x, y, w, h) {
  if (a < 28) return null;
  if (isGreen(r, g, b)) return null;
  const L = lum(r, g, b);
  const ny = y / h;
  const nx = x / w;

  // ojos: banda facial, oscuros, no verde
  if (ny > 0.18 && ny < 0.34 && nx > 0.28 && nx < 0.72 && L < 70 && !isSkinny(r, g, b)) {
    // dos huecos aproximados
    const left = nx > 0.32 && nx < 0.48;
    const right = nx > 0.52 && nx < 0.68;
    if ((left || right) && r < 90 && g < 80) return "eye";
  }

  // pelo: tercio superior, oscuro/castaño (no piel)
  if (ny < 0.40 && L < 110 && !isSkinny(r, g, b) && r < 140) {
    if (L < 100 || (r > g && g >= b - 8 && L < 120)) return "hair";
  }

  // barba / stubble: mandíbula
  if (ny > 0.28 && ny < 0.48 && nx > 0.32 && nx < 0.68 && L < 95 && !isSkinny(r, g, b)) {
    if (r < 120 && g < 100 && !isLeather(r, g, b, y, h)) return "beard";
  }
  return null;
}

function tintPixel(d, i, target, strength) {
  const r = d[i];
  const g = d[i + 1];
  const b = d[i + 2];
  const L = lum(r, g, b);
  const tL = Math.max(lum(target[0], target[1], target[2]), 8);
  const k = L / tL;
  const nr = Math.min(255, target[0] * k);
  const ng = Math.min(255, target[1] * k);
  const nb = Math.min(255, target[2] * k);
  const s = Math.max(0, Math.min(1, strength));
  d[i] = r * (1 - s) + nr * s;
  d[i + 1] = g * (1 - s) + ng * s;
  d[i + 2] = b * (1 - s) + nb * s;
}

function towardSkin(d, i, skin, strength) {
  const r = d[i];
  const g = d[i + 1];
  const b = d[i + 2];
  const L = lum(r, g, b);
  const sL = lum(skin[0], skin[1], skin[2]);
  const k = Math.max(0.55, Math.min(1.25, L / Math.max(sL, 1)));
  const nr = Math.min(255, skin[0] * k);
  const ng = Math.min(255, skin[1] * k);
  const nb = Math.min(255, skin[2] * k);
  const s = Math.max(0, Math.min(1, strength));
  d[i] = r * (1 - s) + nr * s;
  d[i + 1] = g * (1 - s) + ng * s;
  d[i + 2] = b * (1 - s) + nb * s;
}

function sampleSkin(src, w, h) {
  // mejilla aprox
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = Math.floor(h * 0.30); y < Math.floor(h * 0.40); y++) {
    for (let x = Math.floor(w * 0.55); x < Math.floor(w * 0.68); x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] < 40) continue;
      if (isSkinny(src[i], src[i + 1], src[i + 2])) {
        r += src[i]; g += src[i + 1]; b += src[i + 2]; n++;
      }
    }
  }
  if (n < 20) return [210, 170, 135];
  return [r / n, g / n, b / n];
}

function paintLook(base, look) {
  const w = base.width;
  const h = base.height;
  const canvas = state.canvas;
  const ctx = state.ctx;
  canvas.width = w;
  canvas.height = h;
  ctx.putImageData(base, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const src = base.data;
  const hair = hexRgb(HAIR[look.hairId] || HAIR.oscuro);
  const eye = hexRgb(EYE[look.eyeId] || EYE.pardo);
  const beard = look.beard || "none";
  const skin = sampleSkin(src, w, h);
  const style = look.hairStyle || "corto";
  const hairStrength = style === "largo" || style === "trenza" ? 0.92 : 0.85;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const kind = classify(src[i], src[i + 1], src[i + 2], src[i + 3], x, y, w, h);
      if (kind === "hair") tintPixel(d, i, hair, hairStrength);
      else if (kind === "eye") tintPixel(d, i, eye, 0.9);
      else if (kind === "beard") {
        if (beard === "none") towardSkin(d, i, skin, 0.78);
        else tintPixel(d, i, hair, beard === "larga" ? 0.95 : 0.75);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function pushCanvasTexture(raza) {
  if (!state.mat || !state.canvas) return;
  const tex = new THREE.CanvasTexture(state.canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  if (state.mat.map) state.mat.map.dispose();
  state.mat.map = tex;
  state.mat.needsUpdate = true;

  const aspect = state.canvas.width / Math.max(state.canvas.height, 1);
  const height = 1.55;
  const width = height * aspect;
  if (state.card) {
    state.card.geometry.dispose();
    state.card.geometry = new THREE.PlaneGeometry(width, height);
    state.card.position.y = height * 0.5;
  }
  if (state.pivot) state.pivot.scale.setScalar(STRETCH[raza] || 1);
  frameCamera();
}

function lookKey(ctx) {
  const look = (ctx && ctx.look) || {};
  return [
    ctx.raza || "dunedain",
    look.hairId || "oscuro",
    look.eyeId || "pardo",
    look.hairStyle || "corto",
    look.beard || "none",
  ].join("|");
}

function ensureBase(raza) {
  return new Promise((resolve, reject) => {
    if (state.baseCache[raza]) {
      resolve(state.baseCache[raza]);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const cx = c.getContext("2d", { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      const data = cx.getImageData(0, 0, c.width, c.height);
      state.baseCache[raza] = data;
      resolve(data);
    };
    img.onerror = reject;
    img.src = (FIG[raza] || FIG.dunedain) + "?v=2";
  });
}

async function rebuild(ctx) {
  ctx = ctx || {};
  const raza = FIG[ctx.raza] ? ctx.raza : "dunedain";
  const look = ctx.look || {};
  const key = lookKey({ raza, look });
  if (key === state.lookKey && state.mat && state.mat.map) return;
  const token = {};
  state.pending = token;
  try {
    const base = await ensureBase(raza);
    if (state.pending !== token) return;
    if (!state.canvas) {
      state.canvas = document.createElement("canvas");
      state.ctx = state.canvas.getContext("2d", { willReadFrequently: true });
    }
    paintLook(base, look);
    if (state.pending !== token) return;
    state.raza = raza;
    state.lookKey = key;
    pushCanvasTexture(raza);
  } catch (e) {
    console.error(e);
  }
}

function applyLook(ctx) {
  rebuild(ctx);
}

function mount(el, ctx) {
  if (!el) return;
  if (state.el === el && state.renderer && state.card) {
    applyLook(ctx);
    return;
  }
  dispose();
  state.el = el;
  el.classList.add("chibi-stage");
  el.innerHTML = "";

  const { w, h } = sizeFor(el);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb8a888);
  const camera = new THREE.PerspectiveCamera(28, w / h, 0.05, 40);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(w, h, false);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "auto";
  renderer.domElement.style.aspectRatio = "3 / 4";
  el.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0x6a5848, 1.05));
  const key = new THREE.DirectionalLight(0xfff5e8, 0.75);
  key.position.set(1.5, 2.8, 2.2);
  scene.add(key);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 48),
    new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.22 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const pivot = new THREE.Group();
  scene.add(pivot);
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.1,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), mat);
  card.position.y = 0.75;
  pivot.add(card);

  state.renderer = renderer;
  state.scene = scene;
  state.camera = camera;
  state.pivot = pivot;
  state.card = card;
  state.mat = mat;
  state.t0 = performance.now();
  state.raf = requestAnimationFrame(tick);

  applyLook(ctx);
}

window.MANIQUI = { mount, setLook: applyLook, dispose };
