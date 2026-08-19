/**
 * Visor del maniquí Blender (glb).
 * Raza estira la figura; look (pelo) aún no — piezas en Blender después.
 */
window.MANIQUI = (function () {
  const STRETCH = {
    hobbit: 0.72,
    umli: 0.78,
    enano: 0.76,
    wose: 0.92,
    humano: 1.0,
    dunedain: 1.02,
    rohir: 1.04,
    beornida: 1.1,
    "medio-elfo": 1.05,
    silvano: 1.06,
    sindar: 1.06,
    noldor: 1.07,
  };
  const SKIN = {
    hobbit: 0xe8b888,
    umli: 0xc89462,
    enano: 0xd09a68,
    wose: 0x8a5a30,
    humano: 0xd8a878,
    dunedain: 0xe0b890,
    rohir: 0xe8c090,
    beornida: 0xc89058,
    "medio-elfo": 0xecc8a0,
    silvano: 0xf0d0a8,
    sindar: 0xf2d8b4,
    noldor: 0xf4dcb8,
  };

  const state = {
    el: null,
    renderer: null,
    scene: null,
    camera: null,
    root: null,
    model: null,
    raf: 0,
    t0: 0,
    ready: null,
    THREE: null,
  };

  function dispose() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    if (state.renderer) {
      state.renderer.dispose();
      const canvas = state.renderer.domElement;
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
    state.renderer = null;
    state.scene = null;
    state.camera = null;
    state.root = null;
    state.model = null;
    state.el = null;
  }

  function tick(now) {
    state.raf = requestAnimationFrame(tick);
    if (!state.renderer || !state.scene || !state.camera) return;
    const t = (now - state.t0) * 0.001;
    if (state.root) {
      state.root.rotation.y = Math.sin(t * 0.35) * 0.25;
      state.root.position.y = Math.sin(t * 1.2) * 0.01;
    }
    state.renderer.render(state.scene, state.camera);
  }

  function applyLook(ctx) {
    ctx = ctx || {};
    const raza = ctx.raza || "dunedain";
    const scale = STRETCH[raza] || 1;
    const hex = SKIN[raza] || SKIN.dunedain;
    if (state.root) {
      state.root.scale.setScalar(scale);
    }
    if (state.model && state.THREE) {
      state.model.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m || !m.color) return;
          if (m.name === "Eye" || (m.name && m.name.indexOf("Eye") >= 0)) return;
          m.color.setHex(hex);
        });
      });
    }
  }

  function ensureEngine() {
    if (state.ready) return state.ready;
    state.ready = import("./vendor/three.module.js").then((THREE) => {
      state.THREE = THREE;
      return import("./vendor/jsm/loaders/GLTFLoader.js").then((mod) => {
        return { THREE: THREE, GLTFLoader: mod.GLTFLoader };
      });
    });
    return state.ready;
  }

  function mount(el, ctx) {
    if (!el) return;
    if (state.el === el && state.renderer && state.model) {
      applyLook(ctx);
      return;
    }
    dispose();
    state.el = el;
    el.classList.add("chibi-stage");
    el.innerHTML = "<p class='look-hint' style='padding:1rem'>Cargando maniquí Blender…</p>";

    ensureEngine().then(({ THREE, GLTFLoader }) => {
      if (state.el !== el) return;
      const w = el.clientWidth || 260;
      const h = Math.max(340, Math.round(w * 1.35));

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xc4b08a);

      const camera = new THREE.PerspectiveCamera(28, w / h, 0.05, 30);
      camera.position.set(1.15, 1.25, 2.5);
      camera.lookAt(0, 0.95, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "auto";
      el.innerHTML = "";
      el.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xfff2dc, 0x3a2c22, 1.0));
      const key = new THREE.DirectionalLight(0xffffff, 0.9);
      key.position.set(1.5, 2.4, 1.8);
      scene.add(key);

      const ground = new THREE.Mesh(
        new THREE.CircleGeometry(0.45, 28),
        new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.22 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0.01;
      scene.add(ground);

      const root = new THREE.Group();
      scene.add(root);

      state.renderer = renderer;
      state.scene = scene;
      state.camera = camera;
      state.root = root;
      state.t0 = performance.now();
      state.raf = requestAnimationFrame(tick);

      const loader = new GLTFLoader();
      loader.load(
        "assets/maniqui/maniqui.glb",
        (gltf) => {
          if (state.el !== el) return;
          const model = gltf.scene;
          model.traverse((o) => {
            if (o.isMesh) {
              o.castShadow = true;
              o.receiveShadow = true;
            }
          });
          // centrar / asentar
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          model.position.x -= center.x;
          model.position.z -= center.z;
          model.position.y -= box.min.y;
          const targetH = 1.55;
          if (size.y > 0.01) model.scale.setScalar(targetH / size.y);
          root.add(model);
          state.model = model;
          applyLook(ctx);
        },
        undefined,
        (err) => {
          el.innerHTML = "<p class='look-hint' style='padding:1rem'>No cargó el maniquí. ¿Abriste por http?</p>";
          console.error(err);
        }
      );
    }).catch((err) => {
      el.innerHTML = "<p class='look-hint' style='padding:1rem'>Falta el motor 3D (módulos).</p>";
      console.error(err);
    });
  }

  function setLook(ctx) {
    applyLook(ctx);
  }

  return { mount: mount, setLook: setLook, dispose: dispose };
})();
