/**
 * Combate MERP: parrillas AT/CT del básico (tablas-at.js) + CST-1 (armas).
 * El ritmo sigue el ejemplo de Naug; el resultado sale de la tabla del arma, no de una fórmula única.
 */
window.COMBATE = (function () {
  /* AT compacto de respaldo si no carga tablas-at.js. El libro va por arma. */
  const AT = {
    none:       { miss: 8,  div: 7,  a: 86 },
    cuero:      { miss: 18, div: 8,  a: 95 },
    endurecido: { miss: 32, div: 9,  a: 105 },
    malla:      { miss: 42, div: 10, a: 113 },
    coraza:     { miss: 52, div: 11, a: 122 },
  };

  /** CST-1: lo que el jugador elige. El BO sale de la habilidad + mods de arma. */
  const ARMAS = [
    { id: "daga", name: "Daga", skill: "bo_filo", fumble: 1, crit: "perforación", vsMail: -15, vsOther: 0, missile: false,
      blurb: "Casi no pifia. Contra malla o coraza, el filo se ríe de vos (−15)." },
    { id: "espada-corta", name: "Espada corta", skill: "bo_filo", fumble: 2, crit: "tajo", vsMail: -10, vsOther: 10, missile: false,
      blurb: "Ágil. +10 contra carne; −10 contra hierro." },
    { id: "espada-ancha", name: "Espada ancha", skill: "bo_filo", fumble: 3, crit: "tajo", vsMail: 0, vsOther: 0, missile: false,
      blurb: "El filo de siempre. Sin trampas, sin regalos." },
    { id: "lanza", name: "Lanza", skill: "bo_filo", fumble: 3, crit: "perforación", vsMail: 0, vsOther: 5, missile: false,
      blurb: "Alcance. El primero en llegar no siempre es el más fuerte." },
    { id: "hacha", name: "Hacha", skill: "bo_filo", fumble: 4, crit: "tajo", vsMail: 5, vsOther: 0, missile: false,
      blurb: "Come malla (+5). La pifia es más ancha (≤4)." },
    { id: "maza", name: "Maza", skill: "bo_contundente", fumble: 2, crit: "aplastamiento", vsMail: 0, vsOther: 0, missile: false,
      blurb: "No corta: parte. Hueso, casco, escudo." },
    { id: "arco-corto", name: "Arco corto", skill: "bo_proyectil", fumble: 4, crit: "perforación", vsMail: 0, vsOther: 0, missile: true,
      blurb: "Distancia. Cuando ya están encima, el arco estorba (−20)." },
    { id: "arco-largo", name: "Arco largo", skill: "bo_proyectil", fumble: 5, crit: "perforación", vsMail: 0, vsOther: 0, missile: true,
      blurb: "El de los montaraces. Pifia ≤5. Mismo problema cuerpo a cuerpo." },
  ];

  const WEAPONS = {
    "espada corta": { fumble: 2, crit: "tajo", skill: "bo_filo" },
    "espada ancha": { fumble: 3, crit: "tajo", skill: "bo_filo" },
    hacha: { fumble: 4, crit: "tajo", skill: "bo_filo" },
    daga: { fumble: 1, crit: "perforación", skill: "bo_filo" },
    maza: { fumble: 2, crit: "aplastamiento", skill: "bo_contundente" },
    garrote: { fumble: 4, crit: "aplastamiento", skill: "bo_contundente" },
    espadon: { fumble: 5, crit: "tajo", skill: "bo_2manos" },
  };

  const DEFAULT_ARMA = {
    guerrero: "espada-ancha",
    explorador: "espada-corta",
    montaraz: "arco-largo",
    mago: "daga",
    animista: "maza",
    bardo: "espada-corta",
  };

  const FOES = {
    rufian: {
      id: "rufian", name: "Rufián del camino", nivel: 1,
      look: "Chaqueta remendada, sonrisa de peaje inventado. El de la porra habla; el otro mira tus manos.",
      bo: 35, bd: 10, armor: "cuero", hits: 20, weapon: "espada corta", shield: true,
      image: "batalla-rufian.png",
      portrait: "foes/rufian.png",
    },
    bandido: {
      id: "bandido", name: "Bandido del yermo", nivel: 2,
      look: "Capa corta, arco a la espalda, cicatriz en el labio. No inventa peajes: cobra silencio.",
      bo: 42, bd: 12, armor: "cuero", hits: 22, weapon: "espada corta", shield: false,
      image: "batalla-rufian.png",
      portrait: "foes/rufian.png",
    },
    lobo: {
      id: "lobo", name: "Lobo del yermo", nivel: 2,
      look: "Costillas, ojos amarillos. No ladra: calcula si sos presa o trabajo de más.",
      bo: 40, bd: 20, armor: "none", hits: 24, weapon: "daga", shield: false,
      image: "batalla-lobo.png",
      portrait: "foes/lobo.png",
    },
    "lobo-alfa": {
      id: "lobo-alfa", name: "Lobo alfa", nivel: 3,
      look: "Más grande. La manada calla cuando él avanza. El yermo le debe respeto.",
      bo: 48, bd: 22, armor: "none", hits: 30, weapon: "daga", shield: false,
      image: "batalla-lobo.png",
      portrait: "foes/lobo.png",
    },
    borracho: {
      id: "borracho", name: "Sureño borracho", nivel: 1,
      look: "Aliento a cerveza, acento del río. Busca pelea barata detrás de la posada.",
      bo: 30, bd: 5, armor: "cuero", hits: 18, weapon: "garrote", shield: false,
      image: "batalla-callejon.png",
      portrait: "foes/borracho.png",
    },
    orco: {
      id: "orco", name: "Orco", nivel: 3,
      look: "Cuero endurecido, espada corta, escudo redondo. No huye. Tampoco habla.",
      bo: 50, bd: 10, armor: "endurecido", hits: 22, weapon: "espada corta", shield: true,
      image: "batalla-orco.png",
      portrait: "foes/orco.png",
    },
    "orco-arquero": {
      id: "orco-arquero", name: "Orco arquero", nivel: 3,
      look: "Flechas negras, sonrisa rota. Prefiere distancia; si te acercás, el cuchillo alcanza.",
      bo: 45, bd: 8, armor: "cuero", hits: 18, weapon: "espada corta", shield: false,
      image: "batalla-orco.png",
      portrait: "foes/orco.png",
    },
    uruk: {
      id: "uruk", name: "Uruk", nivel: 4,
      look: "Más alto que un orco común. Escudo dentado. Huele a forja y a orden cruel.",
      bo: 58, bd: 15, armor: "malla", hits: 28, weapon: "espada ancha", shield: true,
      image: "batalla-orco.png",
      portrait: "foes/orco.png",
    },
    goblin: {
      id: "goblin", name: "Goblin de las minas", nivel: 2,
      look: "Chillido, daga corta, ojos de pozo. En Moria vienen de a muchos.",
      bo: 38, bd: 8, armor: "cuero", hits: 16, weapon: "daga", shield: false,
      image: "batalla-orco.png",
      portrait: "foes/orco.png",
    },
    tumulario: {
      id: "tumulario", name: "Algo en el túmulo", nivel: 4,
      look: "Frío que no es de la noche. Una figura con joyas de rey muerto y ojos que no parpadean.",
      bo: 55, bd: 15, armor: "malla", hits: 28, weapon: "espada ancha", shield: false,
      image: "tumulos.png",
      portrait: "foes/tumulario.png",
    },
    troll: {
      id: "troll", name: "Troll de piedra", nivel: 5,
      look: "Demasiado grande para el recodo. Piedra que camina. El bosque no canta.",
      bo: 60, bd: 5, armor: "coraza", hits: 40, weapon: "garrote", shield: false,
      image: "trollshaws.png",
      portrait: "foes/troll.png",
    },
    "troll-cueva": {
      id: "troll-cueva", name: "Troll de cueva", nivel: 5,
      look: "Piel más pálida. Huele a humedad y a huesos viejos. Odia la luz.",
      bo: 62, bd: 8, armor: "coraza", hits: 44, weapon: "garrote", shield: false,
      image: "trollshaws.png",
      portrait: "foes/troll.png",
    },
    warg: {
      id: "warg", name: "Warg", nivel: 4,
      look: "Lobo de guerra. Montura de orco sin orco encima — peor.",
      bo: 52, bd: 18, armor: "none", hits: 32, weapon: "daga", shield: false,
      image: "batalla-lobo.png",
      portrait: "foes/lobo.png",
    },
    araña: {
      id: "araña", name: "Araña del bosque negro", nivel: 4,
      look: "Patas como lanzas. Hilo que no es de sastre. El aire sabe a veneno dulce.",
      bo: 48, bd: 20, armor: "none", hits: 26, weapon: "daga", shield: false,
      image: "batalla-lobo.png",
      portrait: "foes/lobo.png",
    },
    espectros: {
      id: "espectros", name: "Sombra del túmulo", nivel: 5,
      look: "No es carne. Es memoria con hambre. El frío entra por la cicatriz.",
      bo: 58, bd: 25, armor: "none", hits: 30, weapon: "espada ancha", shield: false,
      image: "tumulos.png",
      portrait: "foes/tumulario.png",
    },
  };

  /** Variantes por región / hint de encuentro. */
  const FOE_VARIANTS = {
    rufian: ["rufian", "bandido", "borracho"],
    lobo: ["lobo", "lobo-alfa", "warg"],
    orco: ["orco", "orco-arquero", "uruk", "goblin"],
    troll: ["troll", "troll-cueva"],
    tumulario: ["tumulario", "espectros"],
    moria: ["goblin", "orco", "orco-arquero", "uruk", "troll-cueva"],
    yermo: ["rufian", "bandido", "lobo", "lobo-alfa", "borracho"],
    misty: ["orco", "goblin", "uruk", "warg", "troll"],
    bosque: ["lobo", "araña", "bandido", "orco-arquero"],
  };

  /** Qué puede aparecer en el camino según el nivel del PJ. */
  const ROAD_TIERS = [
    { min: 1, ids: ["rufian", "borracho", "lobo", "bandido"] },
    { min: 3, ids: ["orco", "lobo-alfa", "warg", "goblin", "ladron-caravana"] },
    { min: 5, ids: ["uruk", "troll", "tumulario", "orco-montana", "orco-arquero"] },
    { min: 8, ids: ["capitan-avanzada", "uruk-elite", "troll-colosal", "warg-alfa", "espectro-morgul"] },
    { min: 12, ids: ["nazgul", "teniente-sauron", "guardian-sombra", "numenoreano-negro", "tumulario-rey"] },
    { min: 16, ids: ["istari-corrupto", "maiar-corrupto", "teniente-barad", "balrog-menor", "sombra-necromante"] },
  ];

  function foeNivelOf(id) {
    const f = FOES[id];
    return f ? (Number(f.nivel) || 1) : 1;
  }

  function gatherFoePool(hint, region, pj, opts) {
    opts = opts || {};
    const ids = [];
    const add = (arr) => {
      (arr || []).forEach((id) => {
        if (id && ids.indexOf(id) < 0) ids.push(id);
      });
    };
    if (FOE_VARIANTS[hint]) add(FOE_VARIANTS[hint]);
    if (FOE_VARIANTS[region]) add(FOE_VARIANTS[region]);
    if (window.EPOCAS && window.EPOCAS.foePoolFor && pj) {
      add(window.EPOCAS.foePoolFor(pj, region || hint));
    }
    const XP = window.EXPANSION;
    if (XP && XP.FOE_POOLS) add(XP.FOE_POOLS[region]);

    const localOnly = opts.intent === "prey" || opts.local;
    if (localOnly) return ids.filter((id) => FOES[id]);

    const pl = (pj && pj.nivel) || 1;
    const tier = (XP && XP.regionTier) ? XP.regionTier(region) : 2;
    const heat = Number(opts.heat) || 0;
    let cap = 2 + tier * 2;
    if (opts.intent === "hunter") cap += 3;
    if (heat >= 48) cap += 2;
    if (heat >= 72) cap += 2;
    cap = Math.min(pl + 2, cap);

    ROAD_TIERS.forEach((t) => {
      (t.ids || []).forEach((id) => {
        if (foeNivelOf(id) <= cap) add([id]);
      });
    });
    if (XP && XP.FOE_POOLS) {
      if (tier >= 3) add(XP.FOE_POOLS.misty);
      if (tier >= 4) add(XP.FOE_POOLS["dol-guldur"]);
      if (tier >= 5 || (opts.intent === "hunter" && heat >= 48 && tier >= 3)) {
        add(XP.FOE_POOLS.mordor);
      }
    }
    return ids.filter((id) => FOES[id] && (localOnly || foeNivelOf(id) <= cap + 3));
  }

  function pickFoeId(hint, region, opts) {
    opts = opts || {};
    const pj = window.ROL_PJ;
    const pl = Number(opts.pjLevel) || (pj && pj.nivel) || 1;
    const intent = opts.intent;

    if (opts.keep || opts.boss) {
      if (hint && FOES[hint]) return hint;
    }
    if (intent === "prey") {
      if (hint && FOES[hint] && foeNivelOf(hint) <= 4) return hint;
      const local = gatherFoePool(hint, region, pj, { intent: "prey", local: true });
      if (local.length) return local[Math.floor(Math.random() * local.length)];
      return "rufian";
    }
    if ((intent === "hunter" || intent === "limit") && hint && FOES[hint] && !FOE_VARIANTS[hint]) {
      return hint;
    }
    if (hint && FOES[hint] && foeNivelOf(hint) >= pl - 3) {
      return hint;
    }

    const pool = gatherFoePool(hint, region, pj, opts);
    if (!pool.length) return (hint && FOES[hint]) ? hint : "rufian";

    const scored = pool.map((id) => {
      const n = foeNivelOf(id);
      return { id: id, n: n };
    });
    let cand = scored;
    if (intent === "peer" || intent === "hunter") {
      const floor = Math.min(5, Math.max(3, Math.floor(pl / 4)));
      const worthy = scored.filter((x) => x.n >= floor);
      if (worthy.length) cand = worthy;
      cand = cand.slice().sort((a, b) => b.n - a.n);
    }
    const top = cand.slice(0, Math.min(6, cand.length));
    return top[Math.floor(Math.random() * top.length)].id;
  }

  /** El Master tira: escala dificultad del adversario (y a veces suma compañeros). */
  function masterScaleFoe(foe, masterRoll) {
    const m = Number(masterRoll) || 50;
    const out = Object.assign({}, foe);
    if (m >= 90) {
      out.bo = (out.bo || 40) + 15;
      out.hits = (out.hits || 20) + 12;
      out.hitsNow = out.hits;
      out.nivel = (out.nivel || 1) + 2;
      out.name = out.name + " (cruel)";
    } else if (m >= 70) {
      out.bo = (out.bo || 40) + 8;
      out.hits = (out.hits || 20) + 6;
      out.hitsNow = out.hits;
      out.nivel = (out.nivel || 1) + 1;
      out.name = out.name + " (duro)";
    } else if (m <= 20) {
      out.bo = Math.max(15, (out.bo || 40) - 8);
      out.hits = Math.max(10, (out.hits || 20) - 4);
      out.hitsNow = out.hits;
      out.name = out.name + " (torpe)";
    }
    return out;
  }

  function rollPackSize(masterRoll, region) {
    const m = Number(masterRoll) || 50;
    if (region === "moria" || region === "misty") {
      if (m >= 75) return 3;
      if (m >= 45) return 2;
      return 1;
    }
    if (m >= 96) return 3;
    if (m >= 88) return 2;
    return 1;
  }

  function armaById(id) {
    return ARMAS.find((a) => a.id === id) || ARMAS.find((a) => a.id === "espada-ancha");
  }

  function defaultArma(profesion, raza) {
    if (raza === "hobbit") return "arco-corto";
    return DEFAULT_ARMA[profesion] || "espada-corta";
  }

  function equipped(pj, skillBonusFn, foeArmor, melee, which) {
    const slot = which === 2 ? "arma2" : "arma";
    const bonusSlot = which === 2 ? "arma2Bonus" : "armaBonus";
    const armaId = (pj && pj[slot]) || (pj && pj.arma);
    const arma = armaById(armaId);
    let bo = skillBonusFn(arma.skill) + (Number(pj && pj[bonusSlot]) || 0);
    const mail = foeArmor === "malla" || foeArmor === "coraza";
    bo += mail ? arma.vsMail : arma.vsOther;
    if (arma.missile && melee) bo -= 20;
    return {
      id: arma.id,
      name: arma.name,
      skill: arma.skill,
      bo: bo,
      missile: !!arma.missile,
      meta: { fumble: arma.fumble, crit: arma.crit, skill: arma.skill },
      blurb: arma.blurb,
      slot: which === 2 ? 2 : 1,
    };
  }

  function cloneFoe(id) {
    const src = FOES[id] || FOES.rufian;
    return Object.assign({}, src, {
      hitsNow: src.hits,
      stun: 0,
      bleed: 0,
      act: 0,
      nivel: src.nivel || 1,
      energy: 100,
    });
  }

  function lookupAT(total, armor, weapon) {
    if (window.TABLAS_AT && window.TABLAS_AT.lookupAT) {
      return window.TABLAS_AT.lookupAT(total, armor, weapon);
    }
    const spec = AT[armor] || AT.cuero;
    if (total < spec.miss) return { hits: 0, crit: null, miss: true };
    const hits = Math.min(22, Math.max(1, Math.floor((total - spec.miss) / spec.div)));
    let crit = null;
    if (total >= spec.a + 40) crit = "E";
    else if (total >= spec.a + 30) crit = "D";
    else if (total >= spec.a + 20) crit = "C";
    else if (total >= spec.a + 10) crit = "B";
    else if (total >= spec.a) crit = "A";
    return { hits, crit, miss: false };
  }

  /** Zona herida según severidad (para prosa + miembros). */
  function locForBand(band) {
    const table = {
      scratch: ["costado", "hombro", "antebrazo"],
      clean: ["hombro", "muslo", "costillas"],
      stun: ["sien", "sien", "nuca", "mandíbula"],
      bleed: ["brazo", "brazo", "pierna", "costado"],
      hard: ["brazo", "pierna", "rodilla", "vientre"],
      drop: ["pecho", "vientre", "cadera"],
      kill: ["garganta", "pecho", "sien"],
    };
    const arr = table[band] || table.clean;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function resolveCrit(raw, letter, type) {
    if (window.TABLAS_AT && window.TABLAS_AT.resolveCrit) {
      return window.TABLAS_AT.resolveCrit(raw, letter, type);
    }
    const bump = { A: 0, B: 12, C: 24, D: 38, E: 55 };
    const n = raw + (bump[letter] || 0);
    let band = "scratch";
    let base;
    if (n <= 20) {
      band = "scratch";
      base = { extra: 1, stun: 0, bleed: 0, act: 0, ko: false };
    } else if (n <= 40) {
      band = "clean";
      base = { extra: 3, stun: 0, bleed: 0, act: -10, ko: false };
    } else if (n <= 60) {
      band = "stun";
      base = { extra: 6, stun: 1, bleed: 0, act: 0, ko: false };
    } else if (n <= 80) {
      band = "bleed";
      base = { extra: 8, stun: 2, bleed: 1, act: -10, ko: false };
    } else if (n <= 100) {
      band = "hard";
      base = { extra: 12, stun: 3, bleed: 2, act: -20, ko: false };
    } else if (n <= 115) {
      band = "drop";
      base = { extra: 15, stun: 4, bleed: 3, act: -30, ko: true };
    } else {
      band = "kill";
      base = { extra: 25, stun: 6, bleed: 0, act: 0, ko: true };
    }
    const loc = locForBand(band);
    const useless = (band === "hard" || band === "bleed") &&
      (loc === "brazo" || loc === "pierna" || loc === "rodilla" || loc === "antebrazo");
    const short = {
      scratch: "Un rozón. Arde y ya.",
      clean: "Golpe limpio. El cuerpo protesta.",
      stun: "La cabeza le da vueltas.",
      bleed: "Abre carne. La sangre no espera.",
      hard: "Crítico de los que se recuerdan.",
      drop: "Cae. El combate, para él, se acabó.",
      kill: "El cuerpo dice basta.",
    };
    return Object.assign({}, base, {
      band,
      loc,
      useless: !!useless,
      letter: letter || "",
      text: short[band],
    });
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function weaponVoice(weapon) {
    const w = weapon || {};
    const name = (w.name || "arma").toLowerCase();
    const missile = !!w.missile || /arco/.test(w.id || "") || /arco/.test(name);
    const crit = (w.meta && w.meta.crit) || w.crit || "tajo";
    const art = name.indexOf("la ") === 0 || name.indexOf("el ") === 0 ? name : (/^[aeiouáéíóú]/.test(name) ? "el " + name : "la " + name);

    if (missile) {
      return {
        missile: true,
        crit,
        name,
        ready: pickOne([
          "La mano busca la cuerda sin pensarlo",
          "Alzás " + art + " un palmo, midiendo el aliento del otro",
          "El mundo se reduce al ojo de la flecha",
          "No hay discurso: solo tensión y un segundo robado",
          "El viento corta de costado; igual tensás",
          "Una respiración. Otra. " + art.replace(/^./, (c) => c.toUpperCase()) + " responde",
        ]),
        release: pickOne([
          "la cuerda muerde el aire",
          "el silbido sale limpio",
          "la flecha se va como una mentira dicha en voz baja",
          "soltás: el cuerpo ya no puede desdecirse",
          "el disparo parte el instante en dos",
        ]),
        projectile: pickOne(["la flecha", "el dardo", "el proyectil"]),
        verb: pickOne(["clava", "encuentra", "rompe", "abre"]),
      };
    }
    if (crit === "aplastamiento" || /maza|garrote/.test(name)) {
      return {
        missile: false,
        crit: "aplastamiento",
        name,
        ready: pickOne([
          "Alzás " + art + " como quien levanta una sentencia",
          "El peso en la muñeca promete hueso roto",
          "No buscás elegancia: buscás terminar esto",
          art.replace(/^./, (c) => c.toUpperCase()) + " describe un arco corto y feo",
        ]),
        release: pickOne([
          "el golpe cae como un martillo de fragua",
          "el impacto habla más fuerte que cualquier grito",
          "el arma encuentra masa, no aire",
          "todo el cuerpo empuja detrás del golpe",
        ]),
        projectile: pickOne(["el impacto", "el mazazo", "la contundencia"]),
        verb: pickOne(["parte", "aplasta", "quiebra", "dobla"]),
      };
    }
    if (crit === "perforación" || /daga/.test(name)) {
      return {
        missile: false,
        crit: "perforación",
        name,
        ready: pickOne([
          "Acercás " + art + " a la distancia donde ya no hay charla",
          "El acero corto busca el hueco entre costuras",
          "Un paso adentro: la pelea se vuelve íntima",
          art.replace(/^./, (c) => c.toUpperCase()) + " brilla apenas, suficiente",
        ]),
        release: pickOne([
          "la punta encuentra lo que el ojo ya había marcado",
          "entrás de costado, sin pedir permiso",
          "el acero desaparece un instante en carne",
          "no hay arco amplio: solo precisión cruel",
        ]),
        projectile: pickOne(["la punta", "el acero", "la hoja corta"]),
        verb: pickOne(["entra", "perfora", "clava", "busca"]),
      };
    }
    return {
      missile: false,
      crit: "tajo",
      name,
      ready: pickOne([
        "Blandís " + art + " y el aire cambia de opinión",
        "El filo dibuja una línea que el otro aún no ve",
        "Un paso, un giro de muñeca: vieja costumbre de sobrevivir",
        art.replace(/^./, (c) => c.toUpperCase()) + " saluda primero",
        "No hay tiempo para nombres. Solo para el corte",
      ]),
      release: pickOne([
        "el filo busca carne con hambre antigua",
        "el tajo parte el gesto a medias",
        "metal y cuero discuten; gana el metal",
        "el golpe entra diagonal, sin pedantería",
        "la hoja canta un segundo y se calla en el impacto",
      ]),
      projectile: pickOne(["el filo", "la hoja", "el acero"]),
      verb: pickOne(["abre", "hiende", "corta", "marca"]),
    };
  }

  /** Línea mecánica bajo la prosa: −20 PV · aturdido 1 · brazo inutilizado */
  function effectsLine(hits, crit) {
    const parts = [];
    const dmg = (Number(hits) || 0) + (crit ? Number(crit.extra) || 0 : 0);
    if (dmg > 0) parts.push("−" + dmg + " PV");
    if (crit) {
      if (crit.stun) parts.push("aturdido " + crit.stun + (crit.stun === 1 ? " asalto" : " asaltos"));
      if (crit.bleed) parts.push("sangra +" + crit.bleed + "/asalto");
      if (crit.useless && crit.loc) parts.push(crit.loc + " inutilizado");
      else if (crit.act <= -20) parts.push("penalizado");
      if (crit.ko) parts.push("cae");
    }
    return parts.join(" · ");
  }

  function aftermath(crit, loc, foe, you) {
    if (!crit) {
      return pickOne([
        "Da un paso atrás, como si el piso se hubiera ido un instante.",
        "Todavía respira. Eso no significa que haya ganado el asalto.",
        "El polvo no se asienta; la pelea sigue escribiendo.",
        "Un gemido corto. Nada más — todavía.",
      ]);
    }
    if (crit.band === "scratch") {
      return pickOne([
        "Arde. No es más — todavía.",
        "Un roce que insulta más que hiere.",
        "Sangre poca. Orgullo, menos.",
      ]);
    }
    if (crit.band === "clean") {
      return pickOne([
        "Se da cuenta demasiado tarde: el cuerpo ya protesta.",
        "Los próximos gestos le van a salir torpes.",
        "No es mortal. Es una promesa de que lo siguiente sí puede serlo.",
      ]);
    }
    if (crit.band === "stun") {
      return pickOne([
        "La cabeza le da vueltas. Un asalto sin atacar: a lo sumo cubrirse.",
        "El mundo se le inclina. El arma pesa de más.",
        "Parpadea. En ese parpadeo, el combate le pertenece a otro.",
      ]);
    }
    if (crit.band === "bleed" || crit.band === "hard") {
      if (crit.useless) {
        return pickOne([
          "Ese " + loc + " queda inutilizado. Se retuerce; la sangre no pide permiso.",
          "El " + loc + " ya no obedece. El dolor escribe más fuerte que el odio.",
          "Inútil. Ese " + loc + " es un recuerdo reciente y caro.",
        ]);
      }
      return pickOne([
        "Abre carne de verdad. La sangre no espera al siguiente golpe.",
        "El suelo aprende el color de esta pelea.",
        "Le cuesta tenerse en pie; el orgullo no alcanza para cerrar la herida.",
      ]);
    }
    if (crit.band === "drop") {
      return pickOne([
        "Cae. Para él, el combate se acabó entre el polvo y un gemido corto.",
        "Las rodillas firman la rendición antes que la boca.",
        "Se acaba de pie: el cuerpo elige el barro.",
      ]);
    }
    return pickOne([
      "El cuerpo dice basta. No hay segundo aliento.",
      "El silencio que deja un enemigo en el suelo es más elocuente que cualquier grito.",
      (you ? foe : "Vos") + " ya no cuenta para esta historia — no de pie.",
    ]);
  }

  /**
   * Prosa de golpe: historia primero, números después.
   * opts: { you, foeName, weapon, at, crit?, toward: "foe"|"self", miss?, fumble? }
   */
  function strikeProse(opts) {
    opts = opts || {};
    const foe = opts.foeName || "el adversario";
    const v = weaponVoice(opts.weapon);
    const toward = opts.toward || "foe";
    const you = toward === "self" ? false : !!opts.you;
    const locArt = (loc) =>
      (loc === "sien" || loc === "nuca" || loc === "mandíbula" || loc === "garganta" ? "la " : "su ") + loc;

    if (opts.fumble) {
      if (you) {
        return {
          story: pickOne([
            v.ready + " — y " + v.name + " se tuerce. El golpe se va al barro. Un asalto perdido.",
            "La prisa traiciona. " + v.name + " no encuentra el ángulo; el aire se pone más fino.",
            "Pifia. El arma discute con la mano y gana el barro.",
          ]),
          mech: "pifia · asalto perdido",
        };
      }
      return {
        story: pickOne([
          foe + " pifia. El arma se le va como si hubiera olvidado para qué sirve.",
          foe + " tropieza con su propia furia. Respirás.",
          "El golpe enemigo se deshace solo. La suerte, a veces, es una aliada muda.",
        ]),
        mech: "pifia enemiga",
      };
    }

    if (opts.miss || (opts.at && opts.at.miss)) {
      if (you) {
        return {
          story: pickOne([
            v.ready + ". " + (v.missile
              ? "El proyectil silba y se clava en nada que sangra. " + foe + " sigue de pie."
              : v.release + "… y encuentra aire, o escudo."),
            "Casi. La palabra más cara del combate. " + foe + " no cede terreno.",
            v.ready + ". El otro se mueve medio paso — suficiente.",
          ]),
          mech: "fallo",
        };
      }
      return {
        story: pickOne([
          "El golpe de " + foe.toLowerCase() + " silba al lado. El aire es vuestro.",
          foe + " ataca el sitio donde estabas hace un segundo.",
          "Pasás por debajo del arco del arma. Todavía intacto.",
        ]),
        mech: "fallo enemigo",
      };
    }

    const at = opts.at || { hits: 0 };
    const crit = opts.crit || null;
    const loc = crit && crit.loc ? crit.loc : (at.hits >= 12 ? "costillas" : "costado");
    const mech = effectsLine(at.hits, crit);

    if (!you) {
      let story = pickOne([
        foe + " llega.",
        "El turno del otro no pide permiso.",
        foe + " responde con toda la fealdad del oficio.",
      ]) + " ";
      if (crit) {
        story += "El cuerpo lo registra antes que la cabeza: el golpe da de lleno en " + loc + ". ";
        story += aftermath(crit, loc, foe, false);
      } else {
        story += "Duele en " + loc + ". " + aftermath(null, loc, foe, false);
      }
      return { story: story, mech: mech };
    }

    let story = v.ready + ". " + v.release.replace(/^./, (c) => c.toUpperCase()) + ". ";
    if (v.missile) {
      story += pickOne([
        foe + " tambalea cuando " + v.projectile + " " + v.verb + " de lleno en " + locArt(loc) + ".",
        v.projectile.replace(/^./, (c) => c.toUpperCase()) + " " + v.verb + " " + locArt(loc) + " de " + foe.toLowerCase() + ".",
        "No hay duda del impacto: " + locArt(loc) + " de " + foe.toLowerCase() + " lo confiesa.",
      ]) + " ";
    } else {
      story += pickOne([
        v.projectile.replace(/^./, (c) => c.toUpperCase()) + " " + v.verb + " " + locArt(loc) + " de " + foe.toLowerCase() + ".",
        foe + " recibe el oficio completo en " + locArt(loc) + ".",
        "El contacto es limpio — limpio y cruel — en " + locArt(loc) + ".",
      ]) + " ";
    }
    story += aftermath(crit, loc, foe, true);
    return { story: story, mech: mech };
  }

  function formatStrikeHtml(prose) {
    if (!prose) return "";
    let html = "<p>" + prose.story + "</p>";
    if (prose.mech) html += "<p class='mech'>" + prose.mech + "</p>";
    return html;
  }

  return {
    AT, ARMAS, WEAPONS, FOES, FOE_VARIANTS, ROAD_TIERS,
    armaById, defaultArma, equipped,
    lookupAT, resolveCrit, cloneFoe,
    pickFoeId, masterScaleFoe, rollPackSize,
    weaponVoice, effectsLine, strikeProse, formatStrikeHtml,
  };
})();
