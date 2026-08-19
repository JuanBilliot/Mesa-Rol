/**
 * Retratos Mini Epics predefinidos.
 * Archivo: assets/chibi/variants/{raza}-{pelo}.png (fallback: chibi-{raza}.png)
 */
window.CHIBI = (function () {
  const HAIR = [
    { id: "castano", name: "castaño", hex: "#7a4a28" },
    { id: "oscuro", name: "castaño oscuro", hex: "#3a2416" },
    { id: "negro", name: "negro", hex: "#1a1410" },
    { id: "rubio", name: "rubio", hex: "#d4b46a" },
    { id: "cobrizo", name: "cobrizo", hex: "#b04a24" },
    { id: "plateado", name: "plateado", hex: "#c8c4b8" },
    { id: "blanco", name: "blanco", hex: "#efe8dc" },
  ];
  const EYES = [
    { id: "pardo", name: "pardos", hex: "#3a2418" },
    { id: "verde", name: "verdes", hex: "#1e3a28" },
    { id: "gris", name: "grises", hex: "#3a4244" },
    { id: "azul", name: "azules", hex: "#1c3048" },
    { id: "miel", name: "miel", hex: "#6a4a18" },
  ];
  const STYLES = [
    { id: "corto", name: "Corto" },
    { id: "rizado", name: "Rizado" },
    { id: "largo", name: "Largo" },
    { id: "trenza", name: "Trenza" },
    { id: "moño", name: "Moño" },
  ];
  const BEARDS = [
    { id: "none", name: "Sin barba" },
    { id: "corta", name: "Corta" },
    { id: "larga", name: "Larga" },
  ];
  const RACE_LOOK = {
    hobbit: { hairId: "castano", eyeId: "pardo", hairStyle: "rizado", beard: "none" },
    umli: { hairId: "oscuro", eyeId: "pardo", hairStyle: "corto", beard: "larga" },
    enano: { hairId: "negro", eyeId: "pardo", hairStyle: "corto", beard: "larga" },
    wose: { hairId: "oscuro", eyeId: "pardo", hairStyle: "largo", beard: "corta" },
    humano: { hairId: "castano", eyeId: "pardo", hairStyle: "corto", beard: "none" },
    dunedain: { hairId: "oscuro", eyeId: "pardo", hairStyle: "corto", beard: "none" },
    rohir: { hairId: "rubio", eyeId: "azul", hairStyle: "trenza", beard: "none" },
    beornida: { hairId: "oscuro", eyeId: "pardo", hairStyle: "rizado", beard: "corta" },
    "medio-elfo": { hairId: "castano", eyeId: "gris", hairStyle: "largo", beard: "none" },
    silvano: { hairId: "cobrizo", eyeId: "verde", hairStyle: "largo", beard: "none" },
    sindar: { hairId: "plateado", eyeId: "gris", hairStyle: "largo", beard: "none" },
    noldor: { hairId: "negro", eyeId: "gris", hairStyle: "largo", beard: "none" },
    istari: { hairId: "plateado", eyeId: "gris", hairStyle: "largo", beard: "larga" },
  };
  const PAINTED = {
    hobbit: "chibi/chibi-hobbit.png",
    umli: "chibi/chibi-umli.png",
    enano: "chibi/chibi-enano.png",
    wose: "chibi/chibi-wose.png",
    humano: "chibi/chibi-humano.png",
    dunedain: "chibi/chibi-dunedain.png",
    rohir: "chibi/chibi-rohir.png",
    beornida: "chibi/chibi-beornida.png",
    "medio-elfo": "chibi/chibi-medio-elfo.png",
    silvano: "chibi/chibi-silvano.png",
    sindar: "chibi/chibi-sindar.png",
    noldor: "chibi/chibi-noldor.png",
    istari: "chibi/chibi-istari.png",
  };

  function hairOf(id) { return HAIR.find((h) => h.id === id) || HAIR[0]; }
  function eyeOf(id) { return EYES.find((e) => e.id === id) || EYES[0]; }
  function paintedSrc(raza) { return PAINTED[raza] || PAINTED.dunedain; }
  function raceDefaults(raza) {
    return Object.assign(
      { hairId: "castano", eyeId: "pardo", hairStyle: "corto", beard: "none" },
      RACE_LOOK[raza] || {}
    );
  }
  function blankLook(raza) {
    const d = raceDefaults(raza || "dunedain");
    return { hairId: d.hairId, eyeId: d.eyeId, hairStyle: d.hairStyle, beard: d.beard, touched: {} };
  }
  function ensure(look, ctx) {
    const raza = (ctx && ctx.raza) || "dunedain";
    const d = raceDefaults(raza);
    const out = look && typeof look === "object" ? look : blankLook(raza);
    out.touched = out.touched || {};
    if (!out.hairId || !out.touched.hair) out.hairId = d.hairId;
    if (!out.eyeId || !out.touched.eyes) out.eyeId = d.eyeId;
    if (!out.hairStyle || !out.touched.style) out.hairStyle = d.hairStyle;
    if (!out.beard || !out.touched.beard) out.beard = d.beard;
    if (!hairOf(out.hairId)) out.hairId = d.hairId;
    if (!eyeOf(out.eyeId)) out.eyeId = d.eyeId;
    return out;
  }
  function labels(look) {
    return { pelo: hairOf(look.hairId).name, ojos: eyeOf(look.eyeId).name };
  }

  /** Retrato = Mini Epic pintado de la raza. Sin tintes: ensuciaban un cuadrado gris. */
  function portraitSrc(raza, look) {
    return paintedSrc(raza);
  }

  function portraitUrl(raza, look) {
    return "assets/" + paintedSrc(raza) + "?v=6";
  }

  function mount(el, look, ctx, opts) {
    if (!el) return;
    ctx = ctx || {};
    opts = opts || {};
    const raza = ctx.raza || "dunedain";
    const L = ensure(look, ctx);
    const name = ctx.nombre || "";
    const token = !!opts.token;
    el.classList.add("chibi-stage");
    if (token) el.classList.add("chibi-token");
    else el.classList.remove("chibi-token");

    const img = document.createElement("img");
    img.className = "chibi-paint";
    img.alt = name || raza;
    img.draggable = false;
    img.src = portraitUrl(raza, L);
    el.innerHTML = "";
    el.appendChild(img);
    if (name && !token) {
      const cap = document.createElement("p");
      cap.className = "chibi-name";
      cap.textContent = name;
      el.appendChild(cap);
    }
  }

  function mountToken(el, look, ctx) {
    mount(el, look, ctx, { token: true });
  }

  function swatches(list, key, current) {
    return list.map((item) =>
      '<button type="button" class="swatch' + (item.id === current ? " on" : "") +
      '" data-look="' + key + '" data-id="' + item.id + '" title="' + item.name +
      '" style="--sw:' + item.hex + '"></button>'
    ).join("");
  }

  function editorHtml(look, ctx) {
    const L = ensure(look, ctx);
    return (
      '<div class="look-edit">' +
      "<p class='look-kicker'>Aspecto</p>" +
      "<p class='look-hint'>El retrato es la figurita Mini Epic de la raza. Cambiá Dúnadan / Sindar / Hobbit y se ve otra. No hay figuritas extra de pelo o barba: el tinte automático era ese cuadrado gris.</p>" +
      "</div>"
    );
  }

  function bindEditor(root, lookOrGet, onChange) {
    if (!root) return;
    function current() {
      return typeof lookOrGet === "function" ? lookOrGet() : lookOrGet;
    }
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-look][data-id]");
      if (!btn) return;
      const look = current();
      if (!look) return;
      look[btn.dataset.look] = btn.dataset.id;
      look.touched = look.touched || {};
      if (btn.dataset.look === "hairId") look.touched.hair = true;
      if (btn.dataset.look === "eyeId") look.touched.eyes = true;
      onChange(look);
    });
    root.addEventListener("change", (e) => {
      const sel = e.target.closest("select[data-look]");
      if (!sel) return;
      const look = current();
      if (!look) return;
      look[sel.dataset.look] = sel.value;
      look.touched = look.touched || {};
      if (sel.dataset.look === "hairStyle") look.touched.style = true;
      if (sel.dataset.look === "beard") look.touched.beard = true;
      onChange(look);
    });
  }

  return {
    HAIR, EYES, STYLES, BEARDS, PAINTED,
    blankLook, ensure, labels, raceDefaults, paintedSrc, portraitSrc, portraitUrl,
    mount, mountToken, editorHtml, bindEditor,
  };
})();
