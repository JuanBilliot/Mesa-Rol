/**
 * Tablas mínimas del Básico (Joc) para ficha y tiradas.
 * Autoridad: el PDF. Esto es el motor jugable.
 */
window.MERP = (function () {
  const STATS = ["FUE", "AGI", "CON", "INT", "I", "PRE"];
  const STAT_NAMES = {
    FUE: "Fuerza",
    AGI: "Agilidad",
    CON: "Constitución",
    INT: "Inteligencia",
    I: "Intuición",
    PRE: "Presencia",
    APA: "Apariencia",
  };

  /** BT-1 · Valar y Maiar: stats >102 escalan +5 bonus por punto. */
  function bonusFromValue(v) {
    const n = Number(v) || 0;
    if (window.ISTARI && window.ISTARI.bonusAbove102) {
      const hi = window.ISTARI.bonusAbove102(n);
      if (hi != null) return hi;
    }
    if (n >= 102) return 35;
    if (n >= 101) return 30;
    if (n >= 100) return 25;
    if (n >= 98) return 20;
    if (n >= 95) return 15;
    if (n >= 90) return 10;
    if (n >= 75) return 5;
    if (n >= 25) return 0;
    if (n >= 10) return -5;
    if (n >= 5) return -10;
    if (n >= 3) return -15;
    if (n >= 2) return -20;
    if (n >= 1) return -25;
    return 0;
  }

  function powerPointsPerLevel(v) {
    const n = Number(v) || 0;
    if (n >= 102) return 4;
    if (n >= 101) return 3;
    if (n >= 100) return 3;
    if (n >= 98) return 2;
    if (n >= 95) return 2;
    if (n >= 90) return 1;
    if (n >= 75) return 1;
    return 0;
  }

  /** BT-4 / §2.31 */
  function rankBonus(rank) {
    const r = Math.max(0, Number(rank) || 0);
    if (r === 0) return -25;
    if (r === 1) return 5;
    if (r <= 10) return 5 * r;
    if (r <= 20) return 50 + 2 * (r - 10);
    return 70 + (r - 20);
  }

  /** BT-3 (PJ jugables; orcos/trolls en data extra) */
  const RACES = [
    { id: "hobbit", name: "Hobbit", fue: -20, agi: 15, con: 15, int: 0, i: -5, pre: -5, ese: 50, can: 20, ve: 30, enf: 15 },
    { id: "umli", name: "Umli", fue: 5, agi: 0, con: 10, int: 0, i: -5, pre: -5, ese: 20, can: 0, ve: 5, enf: 5 },
    { id: "enano", name: "Enano", fue: 5, agi: -5, con: 15, int: 0, i: -5, pre: -5, ese: 40, can: 0, ve: 10, enf: 10 },
    { id: "wose", name: "Wose", fue: 0, agi: 0, con: 5, int: 0, i: 0, pre: -5, ese: 20, can: 0, ve: 0, enf: 0 },
    { id: "humano", name: "Humano (campesino/burgués)", fue: 5, agi: 0, con: 0, int: 0, i: 0, pre: 0, ese: 0, can: 0, ve: 0, enf: 0 },
    { id: "dunedain", name: "Dúnadan", fue: 5, agi: 0, con: 10, int: 0, i: 0, pre: 5, ese: 0, can: 0, ve: 5, enf: 5 },
    { id: "rohir", name: "Rohir", fue: 5, agi: 0, con: 0, int: 0, i: 0, pre: 0, ese: 0, can: 0, ve: 0, enf: 0 },
    { id: "beornida", name: "Beórnida", fue: 5, agi: 0, con: 0, int: 0, i: 0, pre: 0, ese: 0, can: 0, ve: 0, enf: 0 },
    { id: "medio-elfo", name: "Medio elfo", fue: 5, agi: 5, con: 5, int: 0, i: 0, pre: 5, ese: 0, can: 0, ve: 5, enf: 50 },
    { id: "silvano", name: "Elfo silvano", fue: 0, agi: 10, con: 0, int: 0, i: 5, pre: 5, ese: 0, can: 0, ve: 10, enf: 100 },
    { id: "sindar", name: "Elfo Sindar", fue: 0, agi: 10, con: 5, int: 0, i: 5, pre: 10, ese: 0, can: 0, ve: 10, enf: 100 },
    { id: "noldor", name: "Elfo Noldor", fue: 0, agi: 15, con: 10, int: 5, i: 5, pre: 15, ese: 0, can: 0, ve: 10, enf: 100 },
    { id: "istari", name: "Istari (Maiar)", fue: -20, agi: 0, con: 10, int: 15, i: 15, pre: 15, ese: 100, can: 100, ve: 40, enf: 40 },
  ];

  /** BT-6 */
  const PROFESSIONS = [
    { id: "guerrero", name: "Guerrero", primary: "FUE", dominio: null, bonuses: { armas: 3, general: 1, fisico: 2 } },
    { id: "explorador", name: "Explorador", primary: "AGI", dominio: null, bonuses: { armas: 1, general: 1, subterfugio: 2, percepcion: 3 } },
    { id: "mago", name: "Mago", primary: "INT", dominio: "ese", bonuses: { runas: 2, objetos: 2, dirigidos: 3, base: 2 } },
    { id: "animista", name: "Animista", primary: "I", dominio: "can", bonuses: { runas: 1, objetos: 1, general: 1, percepcion: 1, dirigidos: 2, base: 2 } },
    { id: "montaraz", name: "Montaraz", primary: "CON", dominio: "can", bonuses: { armas: 2, percepcion: 2, acechar: 2, general: 3 } },
    { id: "bardo", name: "Bardo", primary: "PRE", dominio: "ese", bonuses: { armas: 1, general: 1, subterfugio: 1, magicas: 1, base: 1, percepcion: 1 } },
  ];

  /** BT-2: stat que alimenta cada habilidad */
  const SKILL_STAT = {
    mm_sin: "AGI",
    mm_cuero: "AGI",
    mm_cuero_end: "AGI",
    mm_malla: "FUE",
    mm_coraza: "FUE",
    bo_filo: "FUE",
    bo_contundente: "FUE",
    bo_2manos: "FUE",
    bo_asta: "FUE",
    bo_arrojadiza: "AGI",
    bo_proyectil: "AGI",
    trepar: "AGI",
    montar: "I",
    nadar: "AGI",
    rastrear: "INT",
    emboscar: null,
    acechar: "PRE",
    cerraduras: "INT",
    trampas: "I",
    runas: "INT",
    objetos: "I",
    dirigidos: "AGI",
    percepcion: "I",
    liderazgo: "PRE",
    fisico: "CON",
    db: "AGI",
    tr_ese: "INT",
    tr_can: "I",
    tr_ve: "CON",
    tr_enf: "CON",
  };

  const SKILLS = [
    { id: "mm_sin", group: "mm", label: "Sin armadura", maxRank: 2, armorPen: 0 },
    { id: "mm_cuero", group: "mm", label: "Cuero", maxRank: 3, armorPen: 0 },
    { id: "mm_cuero_end", group: "mm", label: "Cuero endurecido", maxRank: 5, armorPen: 0 },
    { id: "mm_malla", group: "mm", label: "Cota de malla", maxRank: 7, armorPen: 0 },
    { id: "mm_coraza", group: "mm", label: "Coraza", maxRank: 9, armorPen: -60 },
    { id: "bo_filo", group: "bo", label: "Armas de filo" },
    { id: "bo_contundente", group: "bo", label: "Armas contundentes" },
    { id: "bo_2manos", group: "bo", label: "A dos manos" },
    { id: "bo_asta", group: "bo", label: "Armas de asta" },
    { id: "bo_arrojadiza", group: "bo", label: "Arrojadizas" },
    { id: "bo_proyectil", group: "bo", label: "Proyectiles" },
    { id: "trepar", group: "gen", label: "Trepar" },
    { id: "montar", group: "gen", label: "Montar" },
    { id: "nadar", group: "gen", label: "Nadar" },
    { id: "rastrear", group: "gen", label: "Rastrear" },
    { id: "emboscar", group: "sub", label: "Emboscar" },
    { id: "acechar", group: "sub", label: "Acechar / esconderse" },
    { id: "cerraduras", group: "sub", label: "Abrir cerraduras" },
    { id: "trampas", group: "sub", label: "Desactivar trampas" },
    { id: "runas", group: "mag", label: "Leer runas" },
    { id: "objetos", group: "mag", label: "Usar objetos" },
    { id: "dirigidos", group: "mag", label: "Sortilegios dirigidos" },
    { id: "percepcion", group: "otr", label: "Percepción" },
    { id: "liderazgo", group: "otr", label: "Liderazgo e influencia" },
    { id: "fisico", group: "otr", label: "Desarrollo físico" },
  ];

  /** Reliquia de nacimiento / herencia: única, no vendible, slots a habilidades reales. */
  const HERENCIA_TIPOS = [
    { id: "collar", name: "Collar" },
    { id: "anillo", name: "Anillo" },
    { id: "capa", name: "Capa" },
    { id: "botas", name: "Botas" },
    { id: "guantes", name: "Guantes" },
    { id: "broche", name: "Broche" },
    { id: "cinturon", name: "Cinturón" },
    { id: "amuleto", name: "Amuleto" },
    { id: "pendiente", name: "Pendiente" },
    { id: "brazalete", name: "Brazalete" },
    { id: "fíbula", name: "Fíbula" },
    { id: "piedra", name: "Piedra / talismán" },
  ];
  const HERENCIA_BUDGET = null; /* sin tope de puntos: puede ser poderosísima */
  const HERENCIA_MAX_SLOTS = 3; /* creación */
  const HERENCIA_ABS_MAX_SLOTS = 5; /* en ciudad grande se pueden agregar */
  const HERENCIA_MAX_PER = null; /* sin tope por slot */
  const HERENCIA_STEPS = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100];

  /** Arma de nacimiento: 5 slots + rasgos de personalidad. Inmutables tras crear (el + sí se temple). */
  const ARMA_NAC_MAX_SLOTS = 5;
  const ARMA_NAC_TRAIT_PICK = 2; /* elegís hasta 2 rasgos especiales */
  const ARMA_NAC_TRAITS = [
    { id: "sin_pifia", name: "Sin pifia", desc: "El arma no traiciona: ignorás el umbral de pifia CST-1." },
    { id: "veneno", name: "Filo envenenado", desc: "Cada golpe que hiere deja veneno (sangrado leve persistente)." },
    { id: "stun_1", name: "Aturde siempre", desc: "Todo golpe que conecta aturde 1 asalto (aunque no saque crítico)." },
    { id: "sin_desgaste", name: "Sin desgaste", desc: "El filo no se embota con el uso. No suma desgaste." },
    { id: "primera_sangre", name: "Primera sangre", desc: "+12 BO en el primer ataque de cada combate." },
    { id: "critico_cruel", name: "Crítico cruel", desc: "Los críticos suben un grado (A→B… D→E)." },
    { id: "sed_de_oro", name: "Sed de victoria", desc: "+1 asalto de aturdimiento extra en críticos con stun." },
    { id: "noche_amiga", name: "Ojo en la noche", desc: "Con esta arma no sufrís −10 BO por oscuridad." },
  ];

  function armaNacTraitOf(id) {
    return ARMA_NAC_TRAITS.find((t) => t.id === id) || null;
  }

  function normalizeArmaNacimiento(raw, armaId) {
    if (!raw || !armaId) return null;
    const skills = herenciaSkillOpts();
    const okSkill = {};
    skills.forEach((s) => { okSkill[s.id] = true; });
    const used = {};
    const slots = (raw.slots || [])
      .filter((s) => s && s.skill && okSkill[s.skill] && Number(s.bonus) > 0)
      .slice(0, ARMA_NAC_MAX_SLOTS)
      .map((s) => {
        used[s.skill] = true;
        return { skill: s.skill, bonus: Math.max(1, Math.round(Number(s.bonus) || 0)) };
      });
    const traitIds = {};
    ARMA_NAC_TRAITS.forEach((t) => { traitIds[t.id] = true; });
    const traits = (raw.traits || [])
      .filter((id) => traitIds[id])
      .filter((id, i, arr) => arr.indexOf(id) === i)
      .slice(0, ARMA_NAC_TRAIT_PICK);
    if (!slots.length && !traits.length) return null;
    return {
      armaId: armaId,
      locked: true,
      nombre: (raw.nombre && String(raw.nombre).trim()) || "",
      slots,
      traits,
    };
  }

  function armaNacimientoBonus(pj, skillId) {
    if (!pj || !skillId || !pj.armaNacimiento) return 0;
    const an = pj.armaNacimiento;
    if (!an.slots || !an.slots.length) return 0;
    /* Solo mientras la portás como primaria */
    if (pj.arma !== an.armaId) return 0;
    return slotsBonus(an.slots, skillId);
  }

  function armaNacimientoHas(pj, traitId) {
    if (!pj || !pj.armaNacimiento || !traitId) return false;
    if (pj.arma !== pj.armaNacimiento.armaId) return false;
    return (pj.armaNacimiento.traits || []).indexOf(traitId) >= 0;
  }

  /** Ciudad grande = shopTier ≥ 3 (Rivendel, Lórien, Edoras, Erebor, Minas Tirith…). */
  function herenciaMaxSlotsForTier(tier) {
    const t = Number(tier) || 0;
    if (t >= 4) return HERENCIA_ABS_MAX_SLOTS;
    if (t >= 3) return 4;
    return HERENCIA_MAX_SLOTS;
  }

  function herenciaAddSlotCost(tier, currentSlots) {
    const t = Math.max(3, Number(tier) || 3);
    const n = Math.max(0, Number(currentSlots) || 0);
    return Math.round(120 * t * (1 + n * 0.55));
  }

  function herenciaBoostSlotCost(tier, currentBonus, step) {
    const t = Math.max(3, Number(tier) || 3);
    const cur = Math.max(0, Number(currentBonus) || 0);
    const s = Math.max(5, Number(step) || 5);
    return Math.round((s * 8) * t * (1 + Math.floor(cur / 20)));
  }

  /** Habilidades elegibles para slots de herencia (las que se tiran / importan al viaje). */
  function herenciaSkillOpts() {
    return SKILLS.filter((s) =>
      s.group === "bo" || s.group === "gen" || s.group === "sub" || s.group === "mag" || s.group === "otr" ||
      s.id === "mm_sin" || s.id === "mm_cuero"
    );
  }

  function herenciaSpent(h) {
    if (!h || !h.slots) return 0;
    return h.slots.reduce((n, s) => n + (Number(s.bonus) || 0), 0);
  }

  function slotsBonus(slots, skillId) {
    if (!slots || !skillId) return 0;
    return slots.reduce((n, s) => n + (s.skill === skillId ? (Number(s.bonus) || 0) : 0), 0);
  }

  function herenciaBonus(pj, skillId) {
    if (!pj || !skillId) return 0;
    let n = 0;
    if (pj.herencia && pj.herencia.slots) n += slotsBonus(pj.herencia.slots, skillId);
    (pj.reliquias || []).forEach((r) => { n += slotsBonus(r.slots, skillId); });
    (pj.botin || []).forEach((it) => {
      if (it && it.kind === "reliquia") n += slotsBonus(it.slots, skillId);
    });
    n += armaNacimientoBonus(pj, skillId);
    return n;
  }

  function normalizeHerencia(h) {
    if (!h || !h.tipo) return null;
    const tipo = HERENCIA_TIPOS.find((t) => t.id === h.tipo) || HERENCIA_TIPOS[0];
    const slots = (h.slots || [])
      .filter((s) => s && s.skill && Number(s.bonus) > 0)
      .slice(0, HERENCIA_ABS_MAX_SLOTS)
      .map((s) => ({
        skill: s.skill,
        bonus: Math.max(1, Math.round(Number(s.bonus) || 0)),
      }));
    if (!slots.length) return null;
    return {
      tipo: tipo.id,
      tipoName: tipo.name,
      nombre: (h.nombre && String(h.nombre).trim()) || (tipo.name + " de la casa"),
      slots,
      unique: true,
      unsellable: true,
    };
  }

  const RELIQUIA_NOMBRES = [
    "Anillo de camino", "Collar de túmulo", "Broche élfico gastado", "Cinta de montaraz",
    "Pendiente de Durin", "Amuleto del Bruinen", "Sortija sin nombre", "Talismán de barro y oro",
    "Guantelete de un solo uso eterno", "Capa-hechizo hecha jirones", "Piedra de Amon Sûl",
    "Hueso tallado de Beorn", "Sello de la Ciudadela", "Lágrima de mallorn",
  ];

  function rollReliquiaLoot(rng, opts) {
    opts = opts || {};
    const rnd = rng || Math.random;
    const tipos = HERENCIA_TIPOS;
    const skills = herenciaSkillOpts();
    const tipo = tipos[Math.floor(rnd() * tipos.length)];
    const steps = opts.steps || HERENCIA_STEPS;
    const minS = opts.minSlots != null ? opts.minSlots : 1;
    const maxS = opts.maxSlots != null ? opts.maxSlots : 3;
    const names = opts.names || RELIQUIA_NOMBRES;
    const eraTag = opts.eraTag || null;
    let nSlots = minS;
    if (maxS > minS) {
      const span = maxS - minS + 1;
      nSlots = minS + Math.floor(rnd() * span);
    }
    const used = {};
    const slots = [];
    for (let i = 0; i < nSlots; i++) {
      let sk = skills[Math.floor(rnd() * skills.length)];
      let guard = 0;
      while (used[sk.id] && guard++ < 20) sk = skills[Math.floor(rnd() * skills.length)];
      used[sk.id] = true;
      const power = steps[Math.floor(rnd() * steps.length)];
      slots.push({ skill: sk.id, bonus: power });
    }
    const name = names[Math.floor(rnd() * names.length)];
    const detail = slots.map((s) => {
      const sk = SKILLS.find((x) => x.id === s.skill);
      return "+" + s.bonus + " " + (sk ? sk.label : s.skill);
    }).join(" · ");
    return {
      kind: "reliquia",
      unique: true,
      unsellable: true,
      tipo: tipo.id,
      tipoName: tipo.name,
      name: name,
      detail: (eraTag ? eraTag + " · " : "") + tipo.name + " hallado · " + detail + " · no se vende",
      slots: slots,
      restHits: 0,
      eraTag: eraTag || null,
    };
  }

  function d10() {
    return 1 + Math.floor(Math.random() * 10);
  }

  /** 2d10 percentual. tens/units: 1–10; 10 cuenta como 0 en su posición. 00 → 100 */
  function rollD100() {
    const tensDie = d10();
    const unitsDie = d10();
    const tens = tensDie === 10 ? 0 : tensDie;
    const units = unitsDie === 10 ? 0 : unitsDie;
    let value = tens * 10 + units;
    if (value === 0) value = 100;
    return { tensDie, unitsDie, tens, units, value };
  }

  /** Tirada abierta MERP: 96–00 suma otra; 01–05 (solo la primera) resta. */
  function rollOpen() {
    const first = rollD100();
    const parts = [first.value];
    let value = first.value;
    if (first.value >= 96) {
      let extra;
      do {
        extra = rollD100();
        parts.push(extra.value);
        value += extra.value;
      } while (extra.value >= 96);
    } else if (first.value <= 5) {
      let extra;
      do {
        extra = rollD100();
        parts.push(-extra.value);
        value -= extra.value;
      } while (extra.value >= 96);
    }
    return { tensDie: first.tensDie, unitsDie: first.unitsDie, tens: first.tens, units: first.units, value, parts };
  }

  /**
   * ST-9: km cada 4 h. * maniobra / 4 h; ** maniobra / 2 h.
   * Terreno: camino | despejado | bosque | abrupto | abrupto_bosque | montanoso
   */
  const ST9 = {
    sigiloso:  { camino: 6,    despejado: 6,    bosque: 4.5,  abrupto: 3,    abrupto_bosque: 3,   montanoso: 1.5, maneuver: 0 },
    cauteloso: { camino: 12,   despejado: 10.5, bosque: 6,    abrupto: 6,    abrupto_bosque: 4.5, montanoso: 3,   maneuver: 0 },
    andar:     { camino: 15,   despejado: 12,   bosque: 9,    abrupto: 7.5,  abrupto_bosque: 4.5, montanoso: 3,   maneuver: 0 },
    correr:    { camino: 22.5, despejado: 18,   bosque: 13.5, abrupto: 10.5, abrupto_bosque: 6,   montanoso: 4.5, maneuver: 4 },
    trote:     { camino: 22.5, despejado: 18,   bosque: 13.5, abrupto: 10.5, abrupto_bosque: 6,   montanoso: 4.5, maneuver: 4, mounted: true },
    galope:    { camino: 37.5, despejado: 27,   bosque: 18,   abrupto: 15,   abrupto_bosque: 9,   montanoso: 6,   maneuver: 2, mounted: true },
  };

  const PACE_LABEL = {
    sigiloso: "Sigiloso",
    cauteloso: "Andar cauteloso",
    andar: "Andar",
    correr: "Correr / andar",
    trote: "Trote",
    galope: "Galope",
  };

  const ST9_ACTIVITY = { camino: 30, despejado: 20, bosque: -10, abrupto: -15, abrupto_bosque: -30, montanoso: -40 };
  const ST9_AVOID_PACE = { sigiloso: 50, cauteloso: 20, andar: 0, correr: -10, trote: -20, galope: -40 };

  /** ST-10: códigos social/salvaje. s observación · e básico · c contacto · h hostil · a ataque · t emboscada */
  const ST10 = [
    { max: 30,  denso: "s/-", moderado: "-/-", escaso: "-/-", deshabitado: "-/-", desolado: "-/-" },
    { max: 50,  denso: "e/-", moderado: "s/-", escaso: "-/s", deshabitado: "-/s", desolado: "-/-" },
    { max: 60,  denso: "e/-", moderado: "s/-", escaso: "s/s", deshabitado: "-/s", desolado: "-/-" },
    { max: 70,  denso: "c/-", moderado: "c/-", escaso: "s/s", deshabitado: "-/s", desolado: "-/s" },
    { max: 80,  denso: "c/-", moderado: "c/s", escaso: "s/s", deshabitado: "-/s", desolado: "-/s" },
    { max: 90,  denso: "c/-", moderado: "c/s", escaso: "c/s", deshabitado: "-/s", desolado: "-/s" },
    { max: 100, denso: "h/s", moderado: "c/s", escaso: "c/s", deshabitado: "-/h", desolado: "-/h" },
    { max: 120, denso: "h/h", moderado: "c/s", escaso: "c/h", deshabitado: "s/h", desolado: "-/h" },
    { max: 140, denso: "a/h", moderado: "h/h", escaso: "h/h", deshabitado: "c/h", desolado: "s/a" },
    { max: 160, denso: "a/a", moderado: "a/h", escaso: "h/h", deshabitado: "c/h", desolado: "c/a" },
    { max: 180, denso: "a/a", moderado: "a/a", escaso: "a/h", deshabitado: "h/a", desolado: "h/a" },
    { max: 200, denso: "t/a", moderado: "a/a", escaso: "a/a", deshabitado: "a/a", desolado: "a/t" },
    { max: Infinity, denso: "t/t", moderado: "t/t", escaso: "t/t", deshabitado: "t/t", desolado: "t/t" },
  ];

  function st10Lookup(diff, density) {
    const row = ST10.find((r) => diff <= r.max) || ST10[ST10.length - 1];
    const cell = row[density] || "-/-";
    const [social, wild] = cell.split("/");
    if (social === "-" && wild === "-") return null;
    if (social !== "-" && wild !== "-") {
      return (rollD100().value <= 50 ? wild : social);
    }
    return social !== "-" ? social : wild;
  }

  function nightSight(pj) {
    if (!pj) return false;
    const dark = ["enano", "silvano", "sindar", "noldor", "medio-elfo"];
    if (dark.indexOf(pj.raza) >= 0) return true;
    return (pj.historial || []).indexOf("infra") >= 0;
  }

  /** Básico §5.21: si nadie ve de noche → ~10 %; si el PJ ve (elfo/enano/infra) → normal. */
  function nightSpeedFactor(pj, night) {
    if (!night) return 1;
    return nightSight(pj) ? 1 : 0.1;
  }

  /** PV: 10 + bonus CON + 5/grado de desarrollo físico (máx 10 grados a +5). */
  function maxHits(pj, totals) {
    const con = totals && totals.CON ? totals.CON.total : 0;
    const rank = (pj && pj.ranks && pj.ranks.fisico) || 0;
    const fromRank = Math.min(rank, 10) * 5 + Math.max(0, rank - 10) * 2;
    return Math.max(8, 10 + con + fromRank);
  }

  /**
   * MT-2 (maniobra estática), bandas del básico:
   * fallo absoluto / fallo / parcial / casi / éxito / absoluto.
   */
  function mt2(total) {
    if (total <= -26) return { id: "pifia", ok: false, label: "Fallo absoluto" };
    if (total <= 4) return { id: "pifia", ok: false, label: "Fallo absoluto" };
    if (total <= 75) return { id: "fallo", ok: false, label: "Fallo" };
    if (total <= 90) return { id: "parcial", ok: false, label: "Éxito parcial" };
    if (total <= 110) return { id: "exito", ok: true, label: "Éxito" };
    return { id: "absoluto", ok: true, label: "Éxito absoluto" };
  }

  /** CGT-4 puntos de desarrollo por profesión (aprendizaje / cada nivel) */
  const DEV_POINTS = {
    guerrero:    { mm: 3, armas: 5, gen: 2, sub: 2, mag: 0, fis: 3, idi: 0, sort: 0 },
    mago:        { mm: 0, armas: 0, gen: 2, sub: 0, mag: 5, fis: 1, idi: 2, sort: 5 },
    animista:    { mm: 1, armas: 1, gen: 2, sub: 1, mag: 2, fis: 1, idi: 2, sort: 5 },
    explorador:  { mm: 1, armas: 3, gen: 3, sub: 5, mag: 0, fis: 2, idi: 1, sort: 0 },
    montaraz:    { mm: 2, armas: 3, gen: 4, sub: 2, mag: 0, fis: 2, idi: 1, sort: 1 },
    bardo:       { mm: 0, armas: 2, gen: 2, sub: 2, mag: 3, fis: 1, idi: 3, sort: 2 },
  };

  const FORBIDDEN = {
    hobbit: ["mago", "bardo"],
    enano: ["mago", "bardo"],
    umli: ["mago", "bardo"],
    istari: ["guerrero", "explorador", "montaraz", "bardo"],
  };

  /** CGT-5 adolescencia (ICE/Joc). Historial Dúnadan = 3 (ejemplo Varak). */
  function adol(o) {
    const z = {
      mm_sin: 0, mm_cuero: 0, mm_cuero_end: 0, mm_malla: 0,
      bo_filo: 0, bo_contundente: 0, bo_2manos: 0, bo_arrojadiza: 0, bo_proyectil: 0, bo_asta: 0,
      trepar: 0, montar: 0, nadar: 0, rastrear: 0,
      emboscar: 0, acechar: 0, cerraduras: 0, trampas: 0,
      runas: 0, objetos: 0, fisico: 0, percepcion: 0,
      spellPct: 0, langExtra: 0, historial: 4,
    };
    return Object.assign(z, o);
  }
  const ADOLESCENCE = {
    enano: adol({ mm_sin: 1, mm_cuero_end: 1, mm_malla: 3, bo_contundente: 4, bo_arrojadiza: 1, trepar: 1, cerraduras: 1, trampas: 1, fisico: 3, percepcion: 2, spellPct: 5, langExtra: 4, historial: 4 }),
    umli: adol({ mm_sin: 1, mm_cuero: 3, mm_cuero_end: 3, bo_contundente: 3, bo_2manos: 1, bo_arrojadiza: 1, trepar: 0, acechar: 1, fisico: 2, percepcion: 1, spellPct: 5, langExtra: 3, historial: 4 }),
    noldor: adol({ mm_sin: 1, bo_filo: 1, bo_proyectil: 1, trepar: 0, montar: 1, nadar: 1, acechar: 2, runas: 2, objetos: 1, fisico: 1, percepcion: 3, spellPct: 40, langExtra: 10, historial: 2 }),
    sindar: adol({ mm_sin: 1, bo_filo: 1, bo_proyectil: 2, trepar: 1, montar: 1, nadar: 2, acechar: 3, runas: 1, objetos: 1, fisico: 1, percepcion: 3, spellPct: 30, langExtra: 8, historial: 3 }),
    silvano: adol({ mm_sin: 1, bo_filo: 1, bo_proyectil: 3, trepar: 2, montar: 1, nadar: 2, acechar: 4, runas: 1, fisico: 1, percepcion: 3, spellPct: 20, langExtra: 6, historial: 4 }),
    "medio-elfo": adol({ mm_sin: 1, mm_cuero_end: 1, mm_malla: 1, bo_filo: 1, bo_proyectil: 2, trepar: 1, montar: 1, nadar: 3, acechar: 2, runas: 1, fisico: 1, percepcion: 1, spellPct: 15, langExtra: 4, historial: 3 }),
    hobbit: adol({ mm_sin: 1, mm_cuero: 1, bo_arrojadiza: 2, bo_proyectil: 2, trepar: 1, nadar: 1, acechar: 5, cerraduras: 1, trampas: 1, fisico: 1, percepcion: 4, spellPct: 0, langExtra: 3, historial: 5 }),
    beornida: adol({ mm_sin: 1, bo_2manos: 1, bo_arrojadiza: 1, trepar: 2, acechar: 4, fisico: 2, percepcion: 1, spellPct: 5, langExtra: 3, historial: 3 }),
    dunedain: adol({ mm_sin: 1, mm_cuero_end: 1, mm_malla: 2, bo_filo: 2, bo_2manos: 1, bo_proyectil: 1, bo_asta: 1, montar: 2, nadar: 1, fisico: 2, percepcion: 0, spellPct: 5, langExtra: 6, historial: 3 }),
    rohir: adol({ mm_sin: 1, mm_malla: 2, bo_filo: 2, bo_asta: 1, montar: 8, fisico: 2, percepcion: 1, spellPct: 3, langExtra: 4, historial: 3 }),
    humano: adol({ mm_sin: 1, mm_cuero: 1, bo_filo: 1, bo_proyectil: 1, nadar: 1, fisico: 2, percepcion: 1, spellPct: 3, langExtra: 4, historial: 4 }),
    wose: adol({ mm_sin: 1, mm_cuero: 1, bo_filo: 2, bo_arrojadiza: 4, trepar: 3, acechar: 4, fisico: 2, percepcion: 1, spellPct: 5, langExtra: 2, historial: 5 }),
    istari: adol({ mm_sin: 2, runas: 4, objetos: 3, dirigidos: 4, percepcion: 2, fisico: 1, spellPct: 85, langExtra: 10, historial: 1 }),
  };

  const HISTORIAL_OPTS = [
    { id: "obs", cost: 1, name: "Muy observador", desc: "+10 percepción y rastrear (como Varak)" },
    { id: "reflejos", cost: 1, name: "Reflejos rápidos", desc: "+5 BD y +5 a todas las BO" },
    { id: "carisma", cost: 1, name: "Carismático", desc: "+10 liderazgo / influencia" },
    { id: "mov", cost: 1, name: "Maniobras de movimiento", desc: "+10 a MM" },
    { id: "resist", cost: 1, name: "Resistencia", desc: "+10 a las TR (esencia, canalización, veneno o enfermedad — a elegir)" },
    { id: "infra", cost: 1, name: "Infravisión", desc: "Ver calor en la oscuridad, 30 m" },
    { id: "animal", cost: 1, name: "Empatía animal", desc: "Compañero leal; +25 con esa especie" },
    { id: "objeto10", cost: 1, name: "Objeto +10", desc: "Arma o herramienta mágica +10" },
    { id: "hab_prim", cost: 1, name: "Grados no profesionales", desc: "+2 grados en una habilidad primaria" },
    { id: "stats", cost: 1, name: "Incremento de características", desc: "+2 a una característica, o +1 a tres" },
    { id: "idioma", cost: 1, name: "Idioma", desc: "Un idioma hasta grado 5" },
    { id: "oro", cost: 1, name: "Opción monetaria", desc: "Tirada de oro extra (ST / CGT-2)" },
  ];

  function professionBonus(prof, skillId, nivel) {
    const n = Number(nivel) || 1;
    const b = (prof && prof.bonuses) || {};
    const bo = ["bo_filo", "bo_contundente", "bo_2manos", "bo_asta", "bo_arrojadiza", "bo_proyectil"];
    const gen = ["trepar", "montar", "nadar", "rastrear"];
    const sub = ["emboscar", "acechar", "cerraduras", "trampas"];
    const mag = ["runas", "objetos", "dirigidos"];
    const mm = ["mm_sin", "mm_cuero", "mm_cuero_end", "mm_malla", "mm_coraza"];
    let v = 0;
    if (bo.includes(skillId) && b.armas) v += b.armas * n;
    if (gen.includes(skillId) && b.general) v += b.general * n;
    if (sub.includes(skillId) && b.subterfugio) v += b.subterfugio * n;
    if (mag.includes(skillId) && b.magicas) v += b.magicas * n;
    if (mm.includes(skillId) && b.mov) v += b.mov * n;
    if (skillId === "percepcion" && b.percepcion) v += b.percepcion * n;
    if (skillId === "fisico" && b.fisico) v += b.fisico * n;
    if (skillId === "acechar" && b.acechar) v += b.acechar * n;
    if (skillId === "runas" && b.runas) v += b.runas * n;
    if (skillId === "objetos" && b.objetos) v += b.objetos * n;
    if (skillId === "dirigidos" && b.dirigidos) v += b.dirigidos * n;
    return v;
  }

  function blankCharacter() {
    const ranks = {};
    SKILLS.forEach((s) => { ranks[s.id] = 0; });
    const stats = {};
    STATS.forEach((k) => { stats[k] = 50; });
    return {
      nombre: "",
      raza: "dunedain",
      estatura: "",
      peso: "",
      pelo: "",
      ojos: "",
      actitud: "",
      especial: "",
      profesion: "montaraz",
      dominio: "can",
      nivel: 1,
      stats,
      apaRoll: 50,
      idiomas: ["Oestron"],
      ranks,
      especialBonus: {},
      spellChance: 0,
      px: 10000,
      historial: [],
      arma: "espada-corta",
      armaBonus: 0,
      arma2: null,
      arma2Bonus: 0,
      trained: {},
      spells: [],
      spellReady: [],
      pp: 0,
      fame: {},
      armaKills: 0,
      armaEpithet: "",
      armaNacimiento: null,
      herencia: null,
      reliquias: [],
      oro: 12,
      botin: [],
      look: window.CHIBI ? window.CHIBI.blankLook("dunedain") : null,
      epoca: "comunidad",
    };
  }

  function rollSixStats() {
    const rolls = [];
    while (rolls.length < 6) {
      const r = rollD100().value;
      if (r >= 20) rolls.push(r);
    }
    return rolls;
  }

  /** 1 pt = +1 grado; 3 pts = +2 (máx +2/nivel). MM: 1:1 sin tope de +2. */
  function ranksFromPoints(pts, isMM) {
    pts = Number(pts) || 0;
    if (pts <= 0) return 0;
    if (isMM) return pts;
    if (pts >= 3) return 2;
    if (pts >= 1) return 1;
    return 0;
  }

  function addRanks(ranks, skillId, pts, isMM) {
    if (!skillId || pts <= 0) return;
    ranks[skillId] = (ranks[skillId] || 0) + ranksFromPoints(pts, isMM);
  }

  /** Reparte puntos CGT-4 entre habilidades, máx 3 pts (→ +2 grados) por habilidad / nivel. */
  function distribute(ranks, pts, skillIds, isMM) {
    let left = Number(pts) || 0;
    if (left <= 0 || !skillIds || !skillIds.length) return;
    if (isMM) {
      addRanks(ranks, skillIds[0], left, true);
      return;
    }
    for (let i = 0; i < skillIds.length && left > 0; i++) {
      const take = Math.min(3, left);
      addRanks(ranks, skillIds[i], take, false);
      left -= take;
    }
  }

  function weaponSkillFor(armaId, raceId) {
    if (window.COMBATE && armaId) {
      const a = window.COMBATE.armaById(armaId);
      if (a && a.skill) return a.skill;
    }
    if (raceId === "hobbit" || raceId === "silvano") return "bo_proyectil";
    if (raceId === "enano") return "bo_contundente";
    return "bo_filo";
  }

  function armorSkillFor(raceId, profId) {
    if (raceId === "hobbit") return "mm_cuero";
    if (raceId === "enano") return "mm_malla";
    if (profId === "guerrero") return "mm_malla";
    if (profId === "mago" || profId === "bardo") return "mm_sin";
    if (profId === "animista") return "mm_cuero";
    return "mm_cuero_end";
  }

  /** Prioridades CGT-4 por profesión (qué conviene desarrollar). */
  const SPEND = {
    guerrero: {
      sub: ["emboscar", "acechar", "trampas", "cerraduras"],
      gen: ["trepar", "montar", "nadar", "rastrear"],
      mag: ["objetos", "runas", "dirigidos"],
    },
    explorador: {
      sub: ["acechar", "trampas", "cerraduras", "emboscar"],
      gen: ["rastrear", "trepar", "montar", "nadar"],
      mag: ["objetos", "runas", "dirigidos"],
    },
    montaraz: {
      sub: ["acechar", "emboscar", "trampas", "cerraduras"],
      gen: ["rastrear", "montar", "trepar", "nadar"],
      mag: ["runas", "objetos", "dirigidos"],
    },
    mago: {
      sub: ["acechar", "cerraduras", "trampas", "emboscar"],
      gen: ["rastrear", "trepar", "nadar", "montar"],
      mag: ["dirigidos", "runas", "objetos"],
    },
    animista: {
      sub: ["acechar", "trampas", "emboscar", "cerraduras"],
      gen: ["rastrear", "montar", "trepar", "nadar"],
      mag: ["dirigidos", "runas", "objetos"],
    },
    bardo: {
      sub: ["acechar", "cerraduras", "trampas", "emboscar"],
      gen: ["montar", "rastrear", "trepar", "nadar"],
      mag: ["runas", "objetos", "dirigidos"],
    },
  };

  /**
   * Un nivel de aprendizaje (CGT-4), coherente con arma + profesión.
   * Los puntos de armas van a la habilidad del arma elegida.
   */
  function applyLevelPackage(ranks, profId, raceId, armaId) {
    const dp = DEV_POINTS[profId] || DEV_POINTS.montaraz;
    const spend = SPEND[profId] || SPEND.montaraz;
    const weapon = weaponSkillFor(armaId, raceId);
    const armor = armorSkillFor(raceId, profId);
    addRanks(ranks, weapon, dp.armas, false);
    addRanks(ranks, armor, dp.mm, true);
    distribute(ranks, dp.sub, spend.sub, false);
    distribute(ranks, dp.gen, spend.gen, false);
    addRanks(ranks, "fisico", dp.fis, false);
    distribute(ranks, dp.mag, spend.mag, false);
    return (dp.sort || 0) * 20;
  }

  /** @deprecated usar rebuildRanks */
  function applyApprenticeship(ranks, profId, raceId, armaId) {
    return applyLevelPackage(ranks, profId, raceId, armaId);
  }

  /**
   * Recalcula grados desde cero:
   * CGT-5 (adolescencia) + CGT-4 × nivel (arma + oficio) + historial (hab_prim).
   */
  function rebuildRanks(pj) {
    const ranks = {};
    SKILLS.forEach((s) => { ranks[s.id] = 0; });
    const ad = ADOLESCENCE[pj.raza] || ADOLESCENCE.humano;
    SKILLS.forEach((s) => { ranks[s.id] = Number(ad[s.id]) || 0; });

    let spell = Number(ad.spellPct) || 0;
    const levels = Math.max(1, Math.min(20, Number(pj.nivel) || 1));
    for (let L = 1; L <= levels; L++) {
      spell += applyLevelPackage(ranks, pj.profesion, pj.raza, pj.arma);
    }

    if ((pj.historial || []).indexOf("hab_prim") >= 0) {
      const w = weaponSkillFor(pj.arma, pj.raza);
      ranks[w] = (ranks[w] || 0) + 2;
    }

    const trained = pj.trained || {};
    Object.keys(trained).forEach((id) => {
      const n = Number(trained[id]) || 0;
      if (n) ranks[id] = (ranks[id] || 0) + n;
    });

    pj.ranks = ranks;
    pj.spellChance = spell;
    return ranks;
  }

  /** Grados ganados por maestros / misiones de entrenamiento (persisten al subir nivel). */
  function addTrainedRank(pj, skillId, n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n || !skillId) return 0;
    pj.trained = pj.trained || {};
    const cur = Number(pj.trained[skillId]) || 0;
    if (cur >= 3) return 0;
    const add = Math.min(n, 3 - cur);
    pj.trained[skillId] = cur + add;
    rebuildRanks(pj);
    return add;
  }

  function maxPowerPoints(pj) {
    if (!pj) return 0;
    if (window.ISTARI && window.ISTARI.isIstari(pj)) {
      const m = window.ISTARI.maxPP(pj);
      if (m != null) {
        const extra = (window.VALAR_DON && window.VALAR_DON.ppBonus) ? window.VALAR_DON.ppBonus(pj) : 0;
        return m + extra;
      }
    }
    const prof = PROFESSIONS.find((p) => p.id === pj.profesion);
    const dom = pj.dominio || (prof && prof.dominio);
    if (!dom) return 0;
    const domainStat = dom === "ese" ? "INT" : "I";
    const base = powerPointsPerLevel(pj.stats && pj.stats[domainStat]);
    return Math.max(0, base * Math.max(1, Number(pj.nivel) || 1));
  }

  function ensureSpells(pj) {
    if (!pj) return;
    if (!Array.isArray(pj.spells)) pj.spells = [];
    if (!Array.isArray(pj.spellReady)) pj.spellReady = [];
    pj.spellReady = pj.spellReady.filter((id) => pj.spells.indexOf(id) >= 0);
    const max = (window.CRECIMIENTO && window.CRECIMIENTO.maxSpellReady)
      ? window.CRECIMIENTO.maxSpellReady(pj) : 3;
    if (pj.spellReady.length > max) pj.spellReady = pj.spellReady.slice(0, max);
    if (!pj._spellReadyInit && pj.spells.length) {
      const combat = pj.spells.filter((id) => {
        const sp = window.CRECIMIENTO && window.CRECIMIENTO.spellOf(id);
        return sp && (sp.where === "combat" || sp.where === "any");
      });
      pj.spellReady = combat.slice(0, max);
      pj._spellReadyInit = true;
    }
    if (!pj._magoStarterSpells && pj.profesion === "mago") {
      const dom = pj.dominio || "ese";
      if (dom === "ese" && pj.spells.length === 0) {
        learnSpell(pj, "chispa");
        learnSpell(pj, "curacion-menor");
        pj.spellReady = ["chispa", "curacion-menor"];
        pj._spellReadyInit = true;
        pj._magoStarterSpells = true;
      }
    }
    const maxPp = maxPowerPoints(pj);
    if (pj.pp == null || pj.pp > maxPp) pj.pp = maxPp;
    if (pj.pp < 0) pj.pp = 0;
  }

  function toggleSpellReady(pj, spellId) {
    ensureSpells(pj);
    const max = (window.CRECIMIENTO && window.CRECIMIENTO.maxSpellReady)
      ? window.CRECIMIENTO.maxSpellReady(pj) : 3;
    const idx = pj.spellReady.indexOf(spellId);
    if (idx >= 0) {
      pj.spellReady.splice(idx, 1);
      return { ok: true, on: false, msg: "Sacado del loadout de combate." };
    }
    if (pj.spells.indexOf(spellId) < 0) {
      return { ok: false, msg: "No conocés ese sortilegio." };
    }
    if (pj.spellReady.length >= max) {
      return { ok: false, msg: "Máximo " + max + " sortilegios preparados (subí de nivel para más)." };
    }
    pj.spellReady.push(spellId);
    pj._spellReadyInit = true;
    return { ok: true, on: true, msg: "Listo para combate." };
  }

  function learnSpell(pj, spellId) {
    if (!pj || !spellId) return false;
    if (!Array.isArray(pj.spells)) pj.spells = [];
    if (pj.spells.indexOf(spellId) >= 0) return false;
    pj.spells.push(spellId);
    return true;
  }

  const KIT_CAP = 10;
  const KIT_OPTS = [
    { id: "vendas", name: "Vendas", kind: "curacion", heal: 8, uses: 1,
      desc: "Lino limpio. Cierra un corte; no hace milagros." },
    { id: "hierbas", name: "Hierbas curativas", kind: "curacion", heal: 14, uses: 1,
      desc: "Hojas amargas. Mejor que las vendas, peor que un lecho." },
    { id: "yesca", name: "Yesca y pedernal", kind: "kit",
      desc: "Fuego en tres golpes, si el viento no manda." },
    { id: "soga", name: "Soga (15 m)", kind: "kit",
      desc: "Cáñamo. Puentes, pozos, y a veces un amigo." },
    { id: "cantimplora", name: "Cantimplora", kind: "kit",
      desc: "Cuero encerado. El camino seca la boca antes que las piernas." },
    { id: "manta", name: "Manta de lana", kind: "kit", restHits: 3,
      desc: "El frío come PV. Esta manta se los discute un poco." },
    { id: "raciones", name: "Raciones (3 días)", kind: "provisiones",
      desc: "Pan duro, queso, cecina. No es posada: es no caer." },
    { id: "linterna", name: "Linterna", kind: "kit",
      desc: "Hojalata y vidrio. Sin aceite, es un adorno." },
    { id: "aceite", name: "Aceite (frasco)", kind: "kit",
      desc: "Para la linterna… o para un gozne que no quiere." },
    { id: "tienda", name: "Tienda ligera", kind: "kit", restHits: 2,
      desc: "Lona y estacas. Un techo que no es casa, pero es techo." },
    { id: "antorcha", name: "Antorchas (3)", kind: "kit",
      desc: "Alquitrán y trapo. Huelen. Alumbran." },
    { id: "cuchillo", name: "Cuchillo de monte", kind: "kit",
      desc: "No es arma de guerra. Corta cuerda, queso y zarza." },
    { id: "aguja", name: "Aguja e hilo", kind: "kit",
      desc: "Remiendo de capa y de piel, si no hay médico." },
    { id: "mapa", name: "Mapa tosco de Eriador", kind: "kit",
      desc: "Tinta de posada. Mentiras útiles, si se leen con duda." },
    { id: "capa-lluvia", name: "Capa de lluvia", kind: "kit",
      desc: "Lana encerada. El Gran Camino no espera el sol." },
    { id: "odre", name: "Odre de cerveza", kind: "provisiones",
      desc: "Ánimo líquido. No cura: convence al cuerpo de seguir." },
    { id: "silbato", name: "Silbato de hueso", kind: "kit",
      desc: "Para hallar al compañero. O para que el bosque te halle a vos." },
    { id: "estaca", name: "Estacas y mazo", kind: "kit",
      desc: "Tienda, lazo, o una puerta que no debería abrirse." },
    { id: "sal", name: "Sal y especias", kind: "provisiones",
      desc: "Carne que dura. Y un poco de dignidad en el rancho." },
    { id: "saco", name: "Saco de dormir", kind: "kit", restHits: 2,
      desc: "Lona rellena. El suelo sigue siendo suelo, pero menos." },
  ];

  function kitOf(id) {
    return KIT_OPTS.find((k) => k.id === id) || null;
  }

  function buildFromChargen(draft) {
    const pj = blankCharacter();
    pj.nombre = draft.nombre || "Sin nombre";
    pj.raza = draft.raza;
    pj.profesion = draft.profesion;
    pj.dominio = draft.dominio;
    pj.stats = Object.assign({}, draft.stats);
    pj.apaRoll = draft.apaRoll || rollD100().value;
    pj.nivel = 1;
    pj.px = 10000;
    pj.historial = draft.historial || [];
    pj.arma = draft.arma || (window.COMBATE ? window.COMBATE.defaultArma(pj.profesion, pj.raza) : "espada-corta");
    pj.armaBonus = 0;
    pj.armaNacimiento = normalizeArmaNacimiento(draft.armaNacimiento, pj.arma);
    pj.oro = draft.oro != null ? draft.oro : 8 + Math.floor(Math.random() * 12);
    pj.botin = [];
    pj.trained = {};
    pj.spells = [];
    pj.pp = 0;
    pj.fame = {};
    pj.armaKills = 0;
    pj.armaEpithet = "";
    pj.herencia = normalizeHerencia(draft.herencia);
    pj.reliquias = [];
    pj.personalidad = draft.personalidad || null;
    pj.miedo = draft.miedo || null;
    pj.ambicion = draft.ambicion || null;
    pj.estiloPelea = draft.estiloPelea || "agresivo";
    pj.secreto = draft.secreto || null;
    pj.juramento = draft.juramento || "";
    pj.apodo = null;
    pj.ambicionDone = false;
    pj.epoca = (function () {
      const EP = window.EPOCAS;
      const raw = draft.epoca || "comunidad";
      return EP && EP.clampEpoca ? EP.clampEpoca(draft.raza, raw) : raw;
    }());
    pj.epocaNacimiento = draft.epocaNacimiento || pj.epoca;
    pj.epocaViajes = 0;
    (draft.kit || []).forEach((id) => {
      const g = kitOf(id);
      if (!g) return;
      pj.botin.push({
        id: "kit-" + g.id + "-" + Math.random().toString(36).slice(2, 7),
        kind: g.kind,
        kitId: g.id,
        name: g.name,
        detail: g.desc,
        heal: g.heal || 0,
        uses: g.uses != null ? g.uses : null,
        restHits: g.restHits || 0,
        ts: Date.now(),
      });
    });
    pj.especialBonus = {};
    const tags = [];
    (pj.historial || []).forEach((id) => {
      if (id === "obs") {
        pj.especialBonus.percepcion = (pj.especialBonus.percepcion || 0) + 10;
        pj.especialBonus.rastrear = (pj.especialBonus.rastrear || 0) + 10;
        tags.push("muy observador");
      }
      if (id === "reflejos") {
        ["bo_filo", "bo_contundente", "bo_2manos", "bo_asta", "bo_arrojadiza", "bo_proyectil"].forEach((k) => {
          pj.especialBonus[k] = (pj.especialBonus[k] || 0) + 5;
        });
        tags.push("reflejos rápidos");
      }
      if (id === "mov") {
        ["mm_sin", "mm_cuero", "mm_cuero_end", "mm_malla", "mm_coraza"].forEach((k) => {
          pj.especialBonus[k] = (pj.especialBonus[k] || 0) + 10;
        });
        tags.push("aptitud de movimiento");
      }
      if (id === "carisma") tags.push("carismático");
      if (id === "infra") tags.push("infravisión");
      if (id === "animal") tags.push("empatía animal");
      if (id === "objeto10") {
        pj.armaBonus = (pj.armaBonus || 0) + 10;
        tags.push("arma +10");
      }
      if (id === "hab_prim") tags.push("+2 grados arma elegida");
      if (id === "stats") {
        pj.stats[draft.statBump || "CON"] = Math.min(102, (pj.stats[draft.statBump || "CON"] || 50) + 2);
        tags.push("características +2");
      }
      if (id === "idioma") {
        pj.idiomas = (pj.idiomas || []).concat(["Sindarin"]);
        tags.push("idioma extra");
      }
      if (id === "oro") tags.push("oro extra");
      if (id === "resist") tags.push("resistencia +10 TR");
    });
    pj.especial = tags.join(" · ");
    if (window.CHIBI) {
      pj.look = window.CHIBI.ensure(draft.look, { raza: pj.raza, profesion: pj.profesion, arma: pj.arma });
      const lab = window.CHIBI.labels(pj.look);
      if (!pj.pelo) pj.pelo = lab.pelo;
      if (!pj.ojos) pj.ojos = lab.ojos;
    }
    rebuildRanks(pj);
    ensureSpells(pj);
    if (pj.profesion === "mago" && pj.dominio === "ese") {
      learnSpell(pj, "chispa");
      learnSpell(pj, "curacion-menor");
      pj.spellReady = ["chispa", "curacion-menor"];
      pj._spellReadyInit = true;
    }
    if (window.ISTARI && window.ISTARI.initSpirit) window.ISTARI.initSpirit(pj);
    pj.pp = maxPowerPoints(pj);
    return pj;
  }
  function xpThreshold(nivel) {
    return Math.max(1, Number(nivel) || 1) * 10000;
  }

  function xpToNext(pj) {
    const n = Math.max(1, Number(pj.nivel) || 1);
    return Math.max(0, xpThreshold(n + 1) - (Number(pj.px) || 0));
  }

  function canLevelUp(pj) {
    const n = Math.max(1, Number(pj.nivel) || 1);
    return (Number(pj.px) || 0) >= xpThreshold(n + 1);
  }

  function applyLevelUp(pj) {
    if (!canLevelUp(pj)) return false;
    pj.nivel = (Number(pj.nivel) || 1) + 1;
    if (window.ISTARI && window.ISTARI.onLevelUp) window.ISTARI.onLevelUp(pj);
    rebuildRanks(pj);
    ensureSpells(pj);
    pj.pp = maxPowerPoints(pj);
    return true;
  }

  return {
    STATS,
    STAT_NAMES,
    RACES,
    PROFESSIONS,
    SKILLS,
    SKILL_STAT,
    DEV_POINTS,
    FORBIDDEN,
    ADOLESCENCE,
    HISTORIAL_OPTS,
    bonusFromValue,
    powerPointsPerLevel,
    rankBonus,
    professionBonus,
    KIT_OPTS,
    KIT_CAP,
    kitOf,
    HERENCIA_TIPOS,
    HERENCIA_BUDGET,
    HERENCIA_MAX_SLOTS,
    HERENCIA_ABS_MAX_SLOTS,
    HERENCIA_MAX_PER,
    HERENCIA_STEPS,
    ARMA_NAC_MAX_SLOTS,
    ARMA_NAC_TRAIT_PICK,
    ARMA_NAC_TRAITS,
    armaNacTraitOf,
    normalizeArmaNacimiento,
    armaNacimientoBonus,
    armaNacimientoHas,
    herenciaSkillOpts,
    herenciaSpent,
    herenciaBonus,
    herenciaMaxSlotsForTier,
    herenciaAddSlotCost,
    herenciaBoostSlotCost,
    normalizeHerencia,
    rollReliquiaLoot,
    rollD100,
    rollOpen,
    rollSixStats,
    blankCharacter,
    buildFromChargen,
    rebuildRanks,
    weaponSkillFor,
    armorSkillFor,
    applyLevelPackage,
    applyApprenticeship,
    xpThreshold,
    xpToNext,
    canLevelUp,
    applyLevelUp,
    addTrainedRank,
    maxPowerPoints,
    ensureSpells,
    learnSpell,
    toggleSpellReady,
    ST9,
    PACE_LABEL,
    ST9_ACTIVITY,
    ST9_AVOID_PACE,
    st10Lookup,
    nightSight,
    nightSpeedFactor,
    maxHits,
    mt2,
  };
})();
