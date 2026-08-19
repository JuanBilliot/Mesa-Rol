/**
 * Crecimiento en hubs: maestros, forja, sortilegios.
 * También semillas de “mundo vivo” (clima, fama, etc.) — la mesa las descubre sola.
 */
window.CRECIMIENTO = (function () {
  const TRAINERS = [
    {
      id: "tr-bree-arco",
      at: "bree",
      skill: "bo_proyectil",
      name: "Arquillo del Póney",
      title: "un arquero de Bree",
      cost: 18,
      line: "La cuerda habla antes que la flecha. Tres tardes. Después, el camino.",
      practice: "Tirar a un poste tras el establo",
    },
    {
      id: "tr-bree-acechar",
      at: "bree",
      skill: "acechar",
      name: "Sombra del seto",
      title: "un montaraz de paso",
      cost: 16,
      line: "Bree hace ruido. Aprender a no ser parte del ruido.",
      practice: "Cruzar el patio sin que el perro ladre",
    },
    {
      id: "tr-rivendel-perc",
      at: "rivendel",
      skill: "percepcion",
      name: "Oído del valle",
      title: "un elfo de la Casa",
      cost: 22,
      line: "El Bruinen canta mentiras y verdades. Distinguilas.",
      practice: "Escuchar tres capas del río",
    },
    {
      id: "tr-rivendel-runas",
      at: "rivendel",
      skill: "runas",
      name: "Letras viejas",
      title: "un escriba de Imladris",
      cost: 28,
      line: "Una runa mal leída es un precipicio elegante.",
      practice: "Copiar un verso sindarin sin error",
    },
    {
      id: "tr-tharbad-cerr",
      at: "tharbad",
      skill: "cerraduras",
      name: "Llaves del Gwathló",
      title: "un cerrajero de almacén",
      cost: 20,
      line: "Los mercaderes pagan por puertas. Yo pago por quien las entiende.",
      practice: "Abrir un candado oxidado sin romperlo",
    },
    {
      id: "tr-beorn-rastrear",
      at: "casa-beorn",
      skill: "rastrear",
      name: "Huella en el barro",
      title: "Beorn (si está de humor)",
      cost: 12,
      line: "El bosque escribe. Si no leés, te escribe encima.",
      practice: "Seguir una pista de jabalí hasta el arroyo",
    },
    {
      id: "tr-edoras-montar",
      at: "edoras",
      skill: "montar",
      name: "Silla de la Marca",
      title: "un jinete de éored",
      cost: 25,
      line: "El caballo no perdona mentiras en las piernas.",
      practice: "Dar una vuelta a la colina sin caer",
    },
    {
      id: "tr-lorien-acechar",
      at: "lothlorien",
      skill: "acechar",
      name: "Paso entre mallorn",
      title: "un Galadhrim",
      cost: 30,
      line: "Acá el suelo recuerda. Vos también podés.",
      practice: "Cruzar una plataforma sin crujir",
    },
    {
      id: "tr-erebor-filo",
      at: "erebor",
      skill: "bo_filo",
      name: "Filo de la Montaña",
      title: "un maestro de armas",
      cost: 26,
      line: "El acero enano no perdona muñecas flojas.",
      practice: "Cortar un tronco marcado en tres golpes",
    },
    {
      id: "tr-tirith-lider",
      at: "minas-tirith",
      skill: "liderazgo",
      name: "Voz de la Ciudadela",
      title: "un sargento de guardia",
      cost: 24,
      line: "Mandar no es gritar. Es que te crean cuando hablás bajo.",
      practice: "Dar una orden a tres reclutas que no te conocen",
    },
    {
      id: "tr-hobbiton-perc",
      at: "hobbiton",
      skill: "percepcion",
      name: "Chisme útil",
      title: "una tía con oídos largos",
      cost: 8,
      line: "En la Comarca, enterarse es un arte. Y un deporte.",
      practice: "Sacar tres noticias de una sola taza de té",
    },
    {
      id: "tr-ciudad-lago-nadar",
      at: "ciudad-lago",
      skill: "nadar",
      name: "Agua fría",
      title: "un remador de Esgaroth",
      cost: 14,
      line: "Si caés del muelle, el lago no espera tu dignidad.",
      practice: "Nadar hasta el pilote marcado y volver",
    },
  ];

  const SPELLS = {
    "cura-ligera": {
      id: "cura-ligera",
      name: "Cura ligera",
      dominio: "can",
      pp: 2,
      heal: 14,
      where: "any",
      blurb: "Canalizás un aliento cálido. La herida cierra un poco.",
    },
    "luz": {
      id: "luz",
      name: "Luz",
      dominio: "can",
      pp: 1,
      light: true,
      where: "road",
      blurb: "Una llama sin humo. La noche se hace menos dueña.",
    },
    "escudo": {
      id: "escudo",
      name: "Escudo",
      dominio: "can",
      pp: 3,
      db: 10,
      rounds: 3,
      where: "combat",
      blurb: "Una pared breve de voluntad. El golpe duele menos.",
    },
    "calma": {
      id: "calma",
      name: "Calma animal",
      dominio: "can",
      pp: 2,
      calm: true,
      where: "encounter",
      blurb: "La sangre se enfría. A veces el otro también.",
    },
    "orientar": {
      id: "orientar",
      name: "Orientar",
      dominio: "can",
      pp: 1,
      rumor: true,
      where: "road",
      blurb: "Una brújula interior. El este deja de mentir del todo.",
    },
    "chispa": {
      id: "chispa",
      name: "Chispa",
      dominio: "ese",
      pp: 2,
      directed: true,
      attack: true,
      atkBonus: 8,
      where: "combat",
      blurb: "Un gesto seco. La chispa busca carne.",
    },
    "rayo-menor": {
      id: "rayo-menor",
      name: "Rayo menor",
      dominio: "ese",
      pp: 4,
      directed: true,
      attack: true,
      atkBonus: 18,
      where: "combat",
      blurb: "Fuerza enfocada. Duele como un martillo pequeño.",
    },
    "escudo-mental": {
      id: "escudo-mental",
      name: "Escudo mental",
      dominio: "ese",
      pp: 3,
      directed: true,
      db: 12,
      rounds: 2,
      tn: 52,
      where: "combat",
      blurb: "Voluntad dura. El golpe se desvía un poco.",
    },
    "curacion-menor": {
      id: "curacion-menor",
      name: "Curación menor",
      dominio: "ese",
      pp: 3,
      directed: true,
      heal: 12,
      tn: 48,
      where: "any",
      blurb: "Tejido que obedece. No es milagro: es cuidado rápido.",
    },
    "dispersar": {
      id: "dispersar",
      name: "Dispersar",
      dominio: "ese",
      pp: 2,
      directed: true,
      calm: true,
      tn: 58,
      where: "combat",
      blurb: "Empujás la intención ajena. A veces cede.",
    },
  };

  const SPELL_TEACHERS = [
    {
      id: "sp-rivendel-cura",
      at: "rivendel",
      spell: "cura-ligera",
      cost: 40,
      title: "un sanador de la Casa",
      line: "La canalización no es deseo: es servicio. Aprendé a pedir poco y bien.",
    },
    {
      id: "sp-rivendel-luz",
      at: "rivendel",
      spell: "luz",
      cost: 25,
      title: "un maestro de lámparas",
      line: "La luz élfica no quema leña. Quema duda.",
    },
    {
      id: "sp-lorien-escudo",
      at: "lothlorien",
      spell: "escudo",
      cost: 55,
      title: "un guardián del Nimrodel",
      line: "El valle os presta un muro. No lo gastéis en vanidad.",
    },
    {
      id: "sp-beorn-calma",
      at: "casa-beorn",
      spell: "calma",
      cost: 30,
      title: "Beorn",
      line: "Los animales entienden. Los hombres, a veces. Probá.",
    },
    {
      id: "sp-tirith-orientar",
      at: "minas-tirith",
      spell: "orientar",
      cost: 35,
      title: "un sacerdote de Meneltarma (eco)",
      line: "Gondor aún recuerda cómo pedir dirección al cielo.",
    },
    {
      id: "sp-bree-cura",
      at: "bree",
      spell: "cura-ligera",
      cost: 48,
      title: "una curandera del Mercado",
      line: "No soy elfa. Pero el cuerpo es el cuerpo, y el rezo sirve.",
    },
    {
      id: "sp-rivendel-chispa",
      at: "rivendel",
      spell: "chispa",
      cost: 35,
      title: "un erudito del Concilio",
      line: "La Esencia no pide permiso al acero. Pide precisión.",
    },
    {
      id: "sp-rivendel-cura-ese",
      at: "rivendel",
      spell: "curacion-menor",
      cost: 42,
      title: "un sanador de la Casa (Esencia)",
      line: "Dirigir la vida ajena es más difícil que canalizarla. Empezá por la tuya.",
    },
    {
      id: "sp-lorien-rayo",
      at: "lothlorien",
      spell: "rayo-menor",
      cost: 65,
      title: "un guardián del Nimrodel",
      line: "En el valle enseñan a no gastar la fuerza en vanidad. Pero a veces hay que herir.",
    },
    {
      id: "sp-lorien-escudo-ese",
      at: "lothlorien",
      spell: "escudo-mental",
      cost: 50,
      title: "Galadriel (eco)",
      line: "Un muro de mente. Breve, como todo lo bello bajo la Sombra.",
    },
    {
      id: "sp-tirith-dispersar",
      at: "minas-tirith",
      spell: "dispersar",
      cost: 40,
      title: "un loremaster de la Ciudadela",
      line: "Gondor recuerda cómo apartar el miedo — o el filo — un instante.",
    },
    {
      id: "sp-beorn-dispersar",
      at: "casa-beorn",
      spell: "dispersar",
      cost: 28,
      title: "Beorn",
      line: "Los animales entienden. Los hombres, a veces. Probá.",
    },
  ];

  const WEATHER = [
    { id: "claro", name: "Cielo claro", energy: 0, act: 0, avoid: 0, line: "El camino se ve entero." },
    { id: "viento", name: "Viento del este", energy: 2, act: 5, avoid: -5, line: "El este empuja. Las capas hablan." },
    { id: "lluvia", name: "Lluvia fina", energy: 4, act: -10, avoid: 5, line: "Barro. El mundo se achica al ancho de una bota." },
    { id: "niebla", name: "Niebla", energy: 3, act: 15, avoid: -10, line: "La niebla inventa formas. Algunas muerden." },
    { id: "calor", name: "Calor seco", energy: 5, act: 0, avoid: 0, line: "La cantimplora pesa más que la espada." },
    { id: "helada", name: "Helada", energy: 4, act: -5, avoid: 0, line: "El aliento se ve. Los dedos, menos." },
  ];

  const OMENS = [
    { id: "halcon", label: "Un halcón cruza el alba", skill: "percepcion", bonus: 8 },
    { id: "cuervo", label: "Un cuervo se posa y se va", skill: "acechar", bonus: 8 },
    { id: "corza", label: "Una corza os mira sin miedo", skill: null, bonus: 5, energy: 8 },
    { id: "piedra", label: "Una piedra con marca vieja", skill: "rastrear", bonus: 8 },
    { id: "humo", label: "Humo lejano, amistoso", skill: null, bonus: 0, xp: 40 },
  ];

  const RIVAL = {
    id: "garlo",
    name: "Garlo el Corto",
    foeId: "rufian",
    line: "Un tipo bajo, capa remendada, sonrisa de peaje: «Otra vez el mismo camino, ¿eh?»",
  };

  const EPITHETS = [
    "la Quebrada", "del Seto", "Sin Nombre", "de la Niebla", "del Alba",
    "Sedienta", "del Bruinen", "Cortavientos", "de Tres Cicatrices", "la Paciente",
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function trainersAt(placeId) {
    return TRAINERS.filter((t) => t.at === placeId);
  }

  function spellTeachersAt(placeId) {
    return SPELL_TEACHERS.filter((t) => t.at === placeId);
  }

  function spellOf(id) {
    return SPELLS[id] || null;
  }

  function smithCap(tier) {
    if (tier >= 4) return 20;
    if (tier >= 3) return 15;
    if (tier >= 2) return 10;
    if (tier >= 1) return 5;
    return 0;
  }

  /**
   * Coste de INTENTAR un salto de temple.
   * Conversión base: +1 → 1 oro · +5 → 50 · +10 → 1000.
   * Escala con la altura actual del arma y con fallos previos en ese tramo.
   */
  function smithAttemptCost(currentBonus, step, fails, tier) {
    const s = Number(step) || 1;
    let base = 1;
    if (s >= 10) base = 1000;
    else if (s >= 5) base = 50;
    else base = Math.max(1, s);
    const cur = Math.max(0, Number(currentBonus) || 0);
    const height = 1 + Math.floor(cur / 5);
    const weight = smithFailWeight(tier);
    const failMult = 1 + Math.max(0, Number(fails) || 0) * 0.85 * weight;
    let cost = Math.max(1, Math.round(base * height * failMult));
    /* Ciudad grande: el intento en sí es un poco más barato (maestros) */
    const t = Number(tier) || 0;
    if (t >= 4) cost = Math.max(1, Math.round(cost * 0.82));
    else if (t >= 3) cost = Math.max(1, Math.round(cost * 0.9));
    return cost;
  }

  /** Compat: coste “seguro” viejo (ya no se usa como compra automática). */
  function smithCost(currentBonus, step) {
    return smithAttemptCost(currentBonus, step || 5, 0);
  }

  /**
   * Tirada de temple: el Master tira la resistencia del metal;
   * el jugador tira abierta. Bajo +5 casi no falla; de +5 en adelante sube.
   * Mejor herrero (tier) ayuda. El arma NUNCA se rompe.
   */
  function smithAttempt(playerRoll, currentBonus, step, tier) {
    const cur = Math.max(0, Number(currentBonus) || 0);
    const s = Number(step) || 1;
    const t = Math.max(0, Number(tier) || 0);
    const master = (window.MERP && window.MERP.rollD100)
      ? window.MERP.rollD100().value
      : (1 + Math.floor(Math.random() * 100));
    const raw = (playerRoll && playerRoll.value != null) ? playerRoll.value : 50;
    /* Ciudad grande: herreros de verdad — más ayuda y metal menos cruel */
    let aid = t * 10;
    if (t >= 4) aid += 28;
    else if (t >= 3) aid += 18;
    else if (t >= 2) aid += 6;
    if (cur < smithCap(t)) aid += 12;
    let easy = 0;
    if (cur < 5) easy = 40;
    else if (cur < 10) easy = 12;
    else if (cur < 15) easy = 0;
    else easy = -8;
    if (t >= 3) easy += 10; /* pifias más raras en fragua buena */
    if (t >= 4) easy += 6;
    let hard = Math.floor(cur * 1.4) + (s >= 10 ? 22 : s >= 5 ? 8 : 0);
    if (t >= 3) hard = Math.max(0, hard - 12);
    if (t >= 4) hard = Math.max(0, hard - 8);
    const total = raw + aid + easy;
    const barrier = master + hard;
    const ok = total >= barrier;
    const margin = total - barrier;
    /* Fallo blando: cerca del éxito en ciudad grande → no cuenta como pifia dura */
    const softFail = !ok && t >= 3 && margin >= -15;
    const fumble = !ok && raw <= 5 && t < 3; /* pifia fea solo en fragua menor */
    return {
      ok,
      softFail,
      fumble,
      master,
      total,
      barrier,
      margin,
      step: s,
      nextBonus: cur + s,
      detail: "Tu " + total + " vs metal " + barrier + " (Master " + master + ")" +
        (t >= 3 ? " · fragua de ciudad" : ""),
    };
  }

  /** Mult de reintento tras fallo: en ciudad grande duele menos. */
  function smithFailWeight(tier) {
    const t = Number(tier) || 0;
    if (t >= 4) return 0.35;
    if (t >= 3) return 0.5;
    return 1;
  }

  function pjDominio(pj) {
    if (!pj) return null;
    const p = (window.MERP && window.MERP.PROFESSIONS || []).find((x) => x.id === pj.profesion);
    return pj.dominio || (p && p.dominio) || null;
  }

  function canLearnMagic(pj) {
    const dom = pjDominio(pj);
    return dom === "can" || dom === "ese";
  }

  function spellMatchesDominio(pj, spellId) {
    const sp = spellOf(spellId);
    if (!sp) return false;
    return sp.dominio === pjDominio(pj);
  }

  /** Sortilegios que podés marcar listos para combate (2–5 según nivel). */
  function maxSpellReady(pj) {
    const n = Math.max(1, Number(pj && pj.nivel) || 1);
    return Math.min(5, 2 + Math.floor((n - 1) / 3));
  }

  function moonPhase(day) {
    const p = ((Number(day) || 1) % 28);
    if (p < 3 || p > 25) return { id: "nueva", name: "Luna nueva", nightAct: 10 };
    if (p >= 12 && p <= 16) return { id: "llena", name: "Luna llena", nightAct: -15 };
    return { id: "media", name: "Luna creciente/menguante", nightAct: 0 };
  }

  function rollWeather() {
    return pick(WEATHER);
  }

  function rollOmen() {
    return pick(OMENS);
  }

  /* ——— La Oscuridad te nombra ——— */
  const SHADOW_TIERS = [
    { min: 0, id: "nadie", label: "Nadie", line: "La Oscuridad aún no te nombra." },
    { min: 12, id: "rumor", label: "Rumor", line: "En las posadas ya se cuenta de alguien que no se deja. El este tiene oídos." },
    { min: 28, id: "marcado", label: "Marcado", line: "Hay rastros que no son de lobo. Te buscan con un nombre a medias." },
    { min: 48, id: "caza", label: "Caza", line: "Patrullas con orden: encontrarte. Un poder en crecimiento pone en jaque planes que no se dicen en voz alta." },
    { min: 72, id: "jaque", label: "Jaque", line: "La Oscuridad te midió. Quiere cortarte antes de que el nombre se vuelva leyenda." },
  ];

  function isDarkFoe(foe) {
    const s = ((foe && (foe._foeId || foe.id)) || "") + " " + ((foe && foe.name) || "");
    return /orco|uruk|warg|huarg|troll|nazg|sombra|espectro|tumul|sauron|annatar|balrog|goblin|morgul|dunlend/.test(s.toLowerCase());
  }

  function shadowHeat(S) {
    return Math.max(0, Math.min(100, Number(S && S.shadowHeat) || 0));
  }

  function shadowTier(S) {
    const h = shadowHeat(S);
    let t = SHADOW_TIERS[0];
    SHADOW_TIERS.forEach((x) => { if (h >= x.min) t = x; });
    return t;
  }

  function addShadowHeat(S, n) {
    if (!S || !n) return { heat: shadowHeat(S), rose: false, tier: shadowTier(S) };
    const before = shadowTier(S);
    S.shadowHeat = Math.max(0, Math.min(100, shadowHeat(S) + n));
    const after = shadowTier(S);
    return {
      heat: S.shadowHeat,
      rose: after.min > before.min,
      fell: after.min < before.min,
      tier: after,
      before: before,
    };
  }

  function heatFromVictory(foe, opts) {
    opts = opts || {};
    const intent = (foe && foe._intent) || opts.intent || "peer";
    let n = 0;
    if (opts.boss || (foe && foe.boss)) n += 8;
    if (intent === "hunter") n += 7;
    else if (intent === "limit") n += 11;
    else if (intent === "prey") n += isDarkFoe(foe) ? 1 : 0;
    else n += isDarkFoe(foe) ? 3 : 1;
    if (foe && (foe.nivel || 1) >= 7) n += 2;
    return n;
  }

  function hunterChance(S) {
    const h = shadowHeat(S);
    if (h < 12) return 0;
    if (h < 28) return 0.14;
    if (h < 48) return 0.30;
    if (h < 72) return 0.48;
    return 0.64;
  }

  function hunterFoeId(pj, heat) {
    const lv = (pj && pj.nivel) || 1;
    const h = heat != null ? heat : 40;
    if (h >= 72 && lv >= 6) {
      return pick(["teniente-sauron", "numenoreano-negro", "nazgul", "uruk-elite", "capitan-avanzada"]);
    }
    if (h >= 48) return pick(["uruk", "uruk-elite", "capitan-avanzada", "orco-mordor", "warg-alfa"]);
    if (h >= 28) return pick(["orco", "uruk", "warg", "orco-arquero"]);
    return pick(["orco", "warg", "bandido"]);
  }

  function pickPeerFoeId(pj, region) {
    const K = window.COMBATE;
    const XP = window.EXPANSION;
    const pool = (window.EPOCAS && window.EPOCAS.foePoolFor && window.EPOCAS.foePoolFor(pj, region))
      || (XP && XP.FOE_POOLS && XP.FOE_POOLS[region])
      || (K && K.FOE_VARIANTS && K.FOE_VARIANTS[region])
      || ["rufian"];
    const pl = (pj && pj.nivel) || 1;
    let best = pool[0] || "rufian";
    let bestD = 99;
    pool.forEach((id) => {
      const f = K && K.FOES && K.FOES[id];
      if (!f) return;
      const d = Math.abs((f.nivel || 1) - pl);
      if (d < bestD) { bestD = d; best = id; }
    });
    return best;
  }

  function pickLimitFoeId(pj) {
    const lv = (pj && pj.nivel) || 1;
    if (lv < 4) return pick(["uruk", "troll", "tumulario"]);
    if (lv < 7) return pick(["capitan-avanzada", "troll-cueva", "uruk-elite", "tumulario-rey"]);
    return pick(["nazgul", "teniente-sauron", "numenoreano-negro", "balrog-menor"]);
  }

  function vsYouLabel(foe, pj) {
    if (!foe) return "";
    const d = (foe.nivel || 1) - ((pj && pj.nivel) || 1);
    if (foe._intent === "prey" || d <= -3) return "Por debajo de vos";
    if (d <= -1) return "No te iguala";
    if (d <= 1) return "A tu medida";
    if (d <= 3) return "Te busca de verdad";
    return "Te supera";
  }

  function shadowHud(S) {
    const t = shadowTier(S);
    if (t.id === "nadie") return "";
    return "Sombra · " + t.label;
  }

  function zonePressure(region, S, pj) {
    const XP = window.EXPANSION;
    const tier = (XP && XP.regionTier) ? XP.regionTier(region) : 2;
    const heat = shadowHeat(S);
    const lv = (pj && pj.nivel) || 1;
    const quiet = region === "comarca" || region === "bree";
    const interesting = tier >= 3;
    return {
      region: region || "yermo",
      tier: tier,
      heat: heat,
      lv: lv,
      quiet: quiet,
      interesting: interesting,
    };
  }

  /** En tierra quieta el bajo nivel existe. En tierra que importa —y si te buscan— sale quien te puede hacer frente. */
  function rollFightIntent(z) {
    z = z || {};
    const heat = z.heat || 0;
    const lv = z.lv || 1;
    if (z.quiet) {
      if (heat >= 48 && Math.random() < 0.28) return "hunter";
      if (heat >= 28 && Math.random() < 0.14) return "hunter";
      if (lv >= 8 && Math.random() < 0.18) return "peer";
      return "prey";
    }
    if (z.interesting) {
      if (heat >= 28 && Math.random() < 0.22 + Math.min(0.35, heat / 180)) return "hunter";
      if (Math.random() < 0.10) return "prey";
      return "peer";
    }
    if (heat >= 28 && Math.random() < 0.18) return "hunter";
    if (Math.random() < 0.42) return "prey";
    return "peer";
  }

  function shouldHunt(S, code, region) {
    let ch = hunterChance(S);
    if (ch <= 0) return false;
    const z = zonePressure(region, S, window.ROL_PJ);
    if (z.quiet) ch *= 0.42;
    else if (z.tier >= 4) ch *= 1.35;
    else if (z.interesting) ch *= 1.12;
    if (code === "h" || code === "a" || code === "t") return Math.random() < ch;
    if (code === "c") return Math.random() < ch * 0.5;
    return Math.random() < ch * 0.18;
  }

  return {
    TRAINERS,
    SPELLS,
    SPELL_TEACHERS,
    WEATHER,
    OMENS,
    RIVAL,
    EPITHETS,
    trainersAt,
    spellTeachersAt,
    spellOf,
    smithCap,
    smithCost,
    smithAttemptCost,
    smithAttempt,
    smithFailWeight,
    canLearnMagic,
    pjDominio,
    spellMatchesDominio,
    maxSpellReady,
    moonPhase,
    rollWeather,
    rollOmen,
    pick,
    SHADOW_TIERS,
    isDarkFoe,
    shadowHeat,
    shadowTier,
    addShadowHeat,
    heatFromVictory,
    hunterChance,
    shouldHunt,
    hunterFoeId,
    pickPeerFoeId,
    pickLimitFoeId,
    vsYouLabel,
    shadowHud,
    zonePressure,
    rollFightIntent,
  };
})();
