/**
 * Épocas · viaje temporal, mapa horizontal, ciudades por edad.
 */
window.EPOCAS = (function () {
  const LIST = [
    {
      id: "silmarillion", name: "Primera Edad · Silmarillion", short: "Silmarillion", order: 1,
      danger: 1.55, mapShift: 0,
      desc: "Beleriand. Gondolin, Doriath, Angband. Todo más pesado.",
      foes: ["maiar-corrupto", "balrog-lord", "dragon-glaurung", "feanor-rey", "glorfindel-valar", "galadriel-joven", "arana-madre", "ungoliant-hija", "orco-angband", "feanoriano", "noldor-exilio", "eonwe"],
      map: "beleriand",
    },
    {
      id: "anillos", name: "Segunda Edad · Forja de los Anillos", short: "Forja de anillos", order: 2,
      danger: 1.35, mapShift: 50,
      desc: "Eregion, Lindon. Sauron maestro de engaño. Puerta de las Ered Luin une tiempos.",
      foes: ["annatar", "teniente-sauron", "istari-corrupto", "elfo-oscuro", "numenoreano-negro", "nazgul", "eonwe", "galadriel-joven"],
      map: "transition",
    },
    {
      id: "paz", name: "Tercera Edad · Años de paz", short: "Años de paz", order: 3,
      danger: 0.82, mapShift: 50,
      desc: "Sauron caído. Beleriand ya no existe — Eriador respira.",
      foes: ["orco", "goblin", "bandido", "lobo", "tumulario"],
      map: "third-age",
    },
    {
      id: "comunidad", name: "Tercera Edad · Comunidad del Anillo", short: "Comunidad", order: 4,
      danger: 1.0, mapShift: 50, default: true,
      desc: "1700 T.E. El mapa del juego. Sauron despierta.",
      foes: null, map: "third-age",
    },
    {
      id: "elessar", name: "Cuarta Edad · Reinado de Elessar", short: "Elessar", order: 5,
      danger: 0.72, mapShift: 50,
      desc: "Paz frágil. Mordor vacío. Cicatrices.",
      foes: ["bandido", "orco-montana", "dunlendino", "ladron-caravana"],
      map: "third-age",
    },
  ];

  const DEFAULT = "comunidad";

  /** Viven lo bastante para nacer en el Silmarillion y llegar al final. */
  const AGELESS = ["istari", "noldor", "sindar", "silvano", "medio-elfo"];

  function spansAges(raza) {
    return AGELESS.indexOf(raza) >= 0;
  }

  function birthEra(pj) {
    if (!pj) return DEFAULT;
    return pj.epocaNacimiento || pj.epoca || DEFAULT;
  }

  function erasForRace(_raza) {
    return LIST.slice();
  }

  function clampEpoca(_raza, epocaId) {
    if (LIST.some((e) => e.id === epocaId)) return epocaId;
    return DEFAULT;
  }

  function prolongedLife(pj) {
    if (!pj) return false;
    if (pj.vidaProlongada) return true;
    if (window.VALAR_DON && window.VALAR_DON.has && window.VALAR_DON.has(pj)) return true;
    const almas = pj.almas || [];
    if (almas.some((a) => a && (a.gift === "essencia" || a.gift === "anos"))) return true;
    return false;
  }

  function grantYears(pj, why) {
    if (!pj) return false;
    if (spansAges(pj.raza) || pj.vidaProlongada) return false;
    pj.vidaProlongada = true;
    pj.vidaProlongadaPor = why || "don";
    return true;
  }

  /**
   * Elfos/Istari: hacia adelante desde el nacimiento, hasta el final.
   * Mortales: se quedan en su Edad, salvo Comunidad → Elessar.
   * Magia que alarga la vida: mismas reglas que un elfo (adelante, no atrás).
   */
  function canReachEra(pj, targetId) {
    if (!targetId || !pj) return false;
    const birth = birthEra(pj);
    if (targetId === birth) return true;
    const from = byId(birth).order || 4;
    const to = byId(targetId).order || 4;
    if (to < from) return false;
    if (spansAges(pj.raza) || prolongedLife(pj)) return true;
    if (birth === "comunidad" && targetId === "elessar") return true;
    return false;
  }

  function hasEraHop(pj) {
    if (!pj) return false;
    const cur = pj.epoca || DEFAULT;
    return LIST.some((e) => e.id !== cur && canReachEra(pj, e.id));
  }

  function eraLifespanNote(raza, epocaId) {
    const ep = byId(epocaId);
    const desc = ep ? ep.desc + " " : "";
    if (spansAges(raza)) {
      return desc + "Istari y Elfos: nacer en una Edad y construir la historia hacia el final.";
    }
    if (epocaId === "comunidad") {
      return desc + "Los años alcanzan el reinado de Elessar. No más atrás ni a la Forja — salvo magia que alargue la vida.";
    }
    return desc + "Una vida, esta Edad. No llegás a las otras, a menos que algo mágico te dé años de más.";
  }

  /**
   * Calidad de botín por época.
   * Primera Edad: magia suelta, artefactos colosales. Tercera/Cuarta: mundo más apagado.
   */
  const LOOT = {
    silmarillion: {
      gold: 2.6, delveShift: 2, weaponBonus: 15, legendaryMult: 3.8,
      relicChance: 0.62, relicSteps: [40, 50, 75, 100, 100],
      relicSlots: [3, 5], magicPP: 1.45,
      tag: "Primera Edad",
      lootLine: "Artefacto de la Primera Edad · la magia aún no pide permiso.",
      names: [
        "Gemma de Fëanor", "Anillo de Gondolin", "Broche de Melian", "Hoja de Doriath",
        "Sortija de mithril primigenio", "Talismán de Thangorodrim (roto)", "Pluma de Thorondor",
        "Lágrima de Silmaril (falsa)", "Cinta del juramento", "Sello de Turgon",
        "Amuleto del Sirion", "Piedra de Himring", "Sortija de Finrod", "Gema de Angband (purificada)",
      ],
    },
    anillos: {
      gold: 1.75, delveShift: 1, weaponBonus: 10, legendaryMult: 2.4,
      relicChance: 0.48, relicSteps: [25, 40, 50, 75, 100],
      relicSlots: [2, 4], magicPP: 1.25,
      tag: "Segunda Edad",
      lootLine: "Forja de los Gwaith · poder antes de la caída.",
      names: [
        "Anillo menor de Eregion", "Broche de Celebrimbor", "Sortija de Annatar (maldita)",
        "Gema de los Puertos Grises", "Talismán de Hollin", "Sello numenóreano temprano",
        "Pluma de Lindon", "Cinta de los herreros", "Amuleto de la Forja",
      ],
    },
    paz: {
      gold: 0.72, delveShift: -1, weaponBonus: 3, legendaryMult: 0.55,
      relicChance: 0.22, relicSteps: [5, 10, 15, 20, 25, 30],
      relicSlots: [1, 2], magicPP: 0.88,
      tag: "Años de paz",
      lootLine: "Reliquia menor · el mundo respira, el poder también duerme.",
      names: [
        "Anillo de granjero", "Broche de Arnor", "Sortija de posada", "Amuleto de Bree",
        "Talismán olvidado", "Piedra de camino",
      ],
    },
    comunidad: {
      gold: 1.0, delveShift: 0, weaponBonus: 5, legendaryMult: 1.0,
      relicChance: 0.32, relicSteps: [5, 10, 15, 20, 25, 30, 40, 50],
      relicSlots: [1, 3], magicPP: 1.0,
      tag: "Comunidad",
      lootLine: null,
      names: null,
    },
    elessar: {
      gold: 0.58, delveShift: -1, weaponBonus: 2, legendaryMult: 0.45,
      relicChance: 0.18, relicSteps: [5, 10, 15, 20],
      relicSlots: [1, 2], magicPP: 0.82,
      tag: "Cuarta Edad",
      lootLine: "Resto de la guerra · útil, no legendario.",
      names: [
        "Medalla de paz", "Sortija de guarnición", "Broche de cicatriz", "Anillo de posada",
      ],
    },
  };

  function lootProfile(pj) {
    const id = (pj && pj.epoca) || DEFAULT;
    return LOOT[id] || LOOT.comunidad;
  }

  function lootLine(pj) {
    const p = lootProfile(pj);
    return p.lootLine || null;
  }

  const RACE_PORTAL = {
    hobbit: { placeId: "hobbiton", label: "Comarca" },
    umli: { placeId: "hobbiton", label: "Comarca" },
    enano: { placeId: "erebor", label: "Erebor" },
    wose: { placeId: "fangorn", label: "Fangorn" },
    humano: { placeId: "bree", label: "Bree" },
    dunedain: { placeId: "minas-tirith", label: "Minas Tirith" },
    rohir: { placeId: "edoras", label: "Edoras" },
    beornida: { placeId: "casa-beorn", label: "Casa de Beorn" },
    "medio-elfo": { placeId: "rivendel", label: "Rivendel" },
    silvano: { placeId: "lothlorien", label: "Lórien" },
    sindar: { placeId: "lothlorien", label: "Lórien" },
    noldor: { placeId: "puertos-grises", label: "Puertos Grises" },
    istari: { placeId: "rivendel", label: "Rivendel" },
  };

  function byId(id) {
    return LIST.find((e) => e.id === id) || LIST.find((e) => e.default) || LIST[0];
  }

  function current(pj) {
    return byId((pj && pj.epoca) || DEFAULT);
  }

  function dangerMult(pj) {
    return current(pj).danger || 1;
  }

  function label(id) {
    return byId(id).short || byId(id).name;
  }

  function mapShift(pj) {
    return current(pj).mapShift != null ? current(pj).mapShift : 68;
  }

  /** Lugar visible en la época actual. */
  function placeVisible(place, pj) {
    if (!place) return false;
    const ep = (pj && pj.epoca) || DEFAULT;
    if (place.eras && place.eras.length) {
      return place.eras.indexOf(ep) >= 0;
    }
    if (place.map === "beleriand") {
      return ep === "silmarillion";
    }
    if (ep === "silmarillion" && place.map !== "beleriand" && !place.eras) {
      return place.id === "ered-luin-puerta" || place.id === "puertos-grises";
    }
    return true;
  }

  /** Existe en el disco; no se ofrece hasta que el camino ya llegó al este. */
  function placeUnlocked(place, pj, visited) {
    if (!placeVisible(place, pj)) return false;
    if (place.unveil !== "mordor") return true;
    const v = visited || [];
    return v.indexOf("minas-tirith") >= 0 || v.indexOf("osgiliath") >= 0 || v.indexOf("pelargir") >= 0;
  }

  function activePlaces(pj) {
    const C = window.CAMINO;
    if (!C || !C.PLACES) return [];
    return C.PLACES.filter((p) => placeVisible(p, pj));
  }

  function portalFor(raza, epocaId) {
    const ep = epocaId || DEFAULT;
    /* Rivendel no existe en 1ª Edad: el umbral es la Puerta de las Ered Luin. */
    if (ep === "silmarillion") {
      if (raza === "istari" || raza === "medio-elfo" || raza === "hobbit" || raza === "humano" || raza === "dunedain") {
        return { placeId: "ered-luin-puerta", label: "Puerta de las Ered Luin" };
      }
      if (raza === "sindar" || raza === "silvano") {
        return { placeId: "falas", label: "Falas · Brithombar" };
      }
    }
    if (ep === "anillos" && (raza === "istari" || raza === "medio-elfo")) {
      return { placeId: "ered-luin-puerta", label: "Puerta de las Ered Luin" };
    }
    return RACE_PORTAL[raza] || RACE_PORTAL.humano;
  }

  function canTravelAt(place, pj) {
    if (!place || !pj) return false;
    if (!hasEraHop(pj)) return false;
    if ((Number(pj.nivel) || 1) < 5) return false;
    const portal = portalFor(pj.raza, pj.epoca);
    if (portal.placeId === place.id) return true;
    if (place.id === "ered-luin-puerta" && placeVisible(place, pj)) return true;
    return false;
  }

  function travelCost(pj, targetId) {
    const cur = current(pj);
    const tgt = byId(targetId);
    const jump = Math.abs((tgt.order || 0) - (cur.order || 0));
    return { pp: 15 + jump * 10, gold: 20 + jump * 15, days: 1 + jump };
  }

  function applyTravel(pj, targetId) {
    if (!canReachEra(pj, targetId)) return current(pj);
    const tgt = byId(targetId);
    pj.epoca = tgt.id;
    pj.epocaViajes = (pj.epocaViajes || 0) + 1;
    return tgt;
  }

  function foePoolFor(pj, region) {
    const ep = current(pj);
    const XP = window.EXPANSION;
    const K = window.COMBATE;
    const regionPool = (XP && XP.FOE_POOLS && XP.FOE_POOLS[region])
      || (K && K.FOE_VARIANTS && K.FOE_VARIANTS[region]);
    if (regionPool && regionPool.length) {
      if (ep.foes && ep.foes.length) {
        const merged = regionPool.slice();
        ep.foes.forEach((id) => { if (merged.indexOf(id) < 0) merged.push(id); });
        return merged;
      }
      return regionPool.slice();
    }
    if (ep.foes && ep.foes.length) return ep.foes.slice();
    if (XP && XP.FOE_POOLS && XP.FOE_POOLS[region]) return XP.FOE_POOLS[region].slice();
    if (K && K.FOE_VARIANTS && K.FOE_VARIANTS[region]) return K.FOE_VARIANTS[region].slice();
    return ["rufian"];
  }

  function hubLine(pj) {
    const ep = current(pj);
    const loot = lootProfile(pj);
    let extra = "";
    if (loot.tag && loot.gold >= 1.5) {
      extra = " · Botín " + loot.tag.toLowerCase() + " (×" + loot.gold.toFixed(1) + " oro · reliquias potentes)";
    } else if (loot.tag && loot.gold < 0.85) {
      extra = " · Botín apagado (" + loot.tag + ")";
    }
    return "<p class='mech'>Época · <strong>" + ep.short + "</strong> — " + ep.desc + extra + "</p>";
  }

  /**
   * Anclas 0–100 sobre mapa-tierramedia.png (Tierra Media, Forja en adelante).
   */
  const ANCHOR_TA = {
    "puertos-grises": [19, 24],
    lindon: [18, 26],
    "ered-luin-puerta": [17, 20],
    "michel-delving": [24, 33],
    hobbiton: [25, 32],
    frogmorton: [26, 32],
    brandivino: [27, 33],
    bree: [32, 30],
    "posada-abandonada": [35, 31],
    "amon-sul": [38, 28],
    fornost: [32, 22],
    tharbad: [34, 48],
    "ultimo-puente": [42, 28],
    "vado-bruinen": [44, 28],
    rivendel: [47, 27],
    "paso-alto": [50, 26],
    caradhras: [49, 30],
    eregion: [46, 40],
    "puertas-moria": [49, 43],
    lothlorien: [52, 47],
    fangorn: [50, 54],
    isengard: [42, 54],
    edoras: [48, 62],
    "abismo-helm": [45, 60],
    "casa-beorn": [56, 32],
    "bosque-verde": [58, 34],
    "dol-guldur": [56, 44],
    gundabad: [50, 16],
    erebor: [64, 24],
    dale: [65, 26],
    "ciudad-lago": [66, 28],
    "minas-tirith": [57, 68],
    osgiliath: [59, 68],
    "minas-morgul": [62, 70],
    morannon: [63, 62],
    "rhun-camp": [78, 46],
    "umbar-muelles": [50, 84],
  };

  /** Punto 0–100 sobre el panel de la época actual (nunca las dos edades a la vez). */
  function displayPos(place, pj) {
    if (!place) return { x: 50, y: 50 };
    const ep = current(pj);
    if (ep.id === "silmarillion") {
      return {
        x: Number(place.x) != null ? Number(place.x) : 50,
        y: Number(place.y) != null ? Number(place.y) : 50,
      };
    }
    const a = ANCHOR_TA[place.id];
    return {
      x: a ? a[0] : (Number(place.x) || 50),
      y: a ? a[1] : (Number(place.y) != null ? Number(place.y) : 50),
    };
  }

  function displayX(place, pj) {
    return displayPos(place, pj).x;
  }

  function displayY(place, pj) {
    return displayPos(place, pj).y;
  }

  function eraSide(pj) {
    return current(pj).id === "silmarillion" ? "west" : "east";
  }

  /* Multiplicador sobre el encuadre que cubre el recuadro (sin estirar el pergamino).
     Fijo: si cambia al andar, el plano se reencuadra y el mapa “se acomoda”. */
  function mapZoom(_onRoad) {
    return 1.52;
  }

  return {
    LIST, DEFAULT, LOOT, RACE_PORTAL, ANCHOR_TA, AGELESS,
    byId, current, dangerMult, label, mapShift, lootProfile, lootLine,
    spansAges, birthEra, erasForRace, clampEpoca, canReachEra,
    prolongedLife, grantYears, hasEraHop, eraLifespanNote,
    placeVisible, placeUnlocked, activePlaces, portalFor,
    canTravelAt, travelCost, applyTravel, foePoolFor, hubLine,
    displayPos, displayX, displayY, eraSide, mapZoom,
  };
})();
