/**
 * Objetos de alma · tier rojo.
 * No dropean en cofres: solo jefes. Crecen con el portador.
 *
 * Huecos (a la vez): 1 collar · 2 anillos · 1 arma · 1 armadura ·
 * 1 casco · 1 botas · 1 capa · 1 piedra de bolsillo.
 * Unir no te cambia el arma de la mano: el arco sigue siendo tuyo.
 */
window.ALMA = (function () {
  const SLOT_CAP = {
    collar: 1,
    anillo: 2,
    arma: 1,
    armadura: 1,
    casco: 1,
    botas: 1,
    capa: 1,
    piedra: 1,
  };

  const SLOT_LABEL = {
    collar: "Collar",
    anillo: "Anillo",
    arma: "Arma",
    armadura: "Armadura",
    casco: "Casco",
    botas: "Botas",
    capa: "Capa",
    piedra: "Piedra de bolsillo",
  };

  const ITEMS = [
    {
      id: "glamdring", name: "Glamdring", slot: "arma", armaId: "espada-ancha",
      bonus: 24, gift: "luz", epithet: "Martillo del enemigo",
      detail: "Espada de Gondolin. Brilla cuando el mal está cerca. El acero tiene memoria — y te elige.",
      prefer: ["balrog-menor", "sombra-necromante", "guardian-sombra"],
    },
    {
      id: "orcrist", name: "Orcrist", slot: "arma", armaId: "espada-ancha",
      bonus: 23, gift: "terror-orco", epithet: "Hiende-orcos",
      detail: "Los goblins la nombran y callan. No es un filo: es una sentencia.",
      prefer: ["dragon-menor", "capitan-gundabad", "capitan-avanzada", "madre-troll"],
    },
    {
      id: "aeglos-eco", name: "Aeglos · eco", slot: "arma", armaId: "lanza",
      bonus: 22, gift: "hielo", epithet: "Punta de Gil-galad",
      detail: "Una lanza que recuerda nieve y juramento. El aire se afila alrededor.",
      prefer: ["numenoreano-negro", "tumulario-rey", "capitan-gundabad"],
    },
    {
      id: "anillo-eregion", name: "Anillo de Eregion", slot: "anillo",
      bonus: 0, gift: "essencia", epithet: "Sello de Celebrimbor",
      detail: "No es el Único. Es un anillo menor de los herreros de Ost-in-Edhil. El metal piensa.",
      prefer: ["sombra-necromante", "numenoreano-negro", "espectro-morgul"],
    },
    {
      id: "anillo-mirdain", name: "Anillo de los Mírdain", slot: "anillo",
      bonus: 0, gift: "sello", epithet: "Segunda mano",
      detail: "El otro sello. No compite con el de Eregion: se hablan. Uno por mano.",
      prefer: ["numenoreano-negro", "dragon-menor", "capitan-gundabad"],
    },
    {
      id: "collar-feanor", name: "Collar de la Primera Forja", slot: "collar",
      bonus: 0, gift: "aura-fea", epithet: "Eco de Fëanor",
      detail: "No guarda un Silmaril. Guarda el gesto: luz que no pide permiso. Quema un poco el cuello — y el nombre.",
      prefer: ["balrog-menor", "dragon-menor", "guardian-sombra"],
    },
    {
      id: "malla-gondolin", name: "Malla de Gondolin · eco", slot: "armadura", armorId: "malla",
      bonus: 8, gift: "placa", epithet: "Forja oculta",
      detail: "No es la coraza de Turgon. Es el gesto: eslabones que recuerdan un reino bajo tierra.",
      prefer: ["balrog-menor", "capitan-gundabad", "madre-troll"],
    },
    {
      id: "yelmo-norte", name: "Yelmo del Norte", slot: "casco",
      bonus: 0, gift: "yelmo", epithet: "Mirada de Fornost",
      detail: "Un casco que todavía escucha sindarin muerto. El viento entra; el miedo, menos.",
      prefer: ["tumulario-rey", "sombra-necromante", "espectro-morgul"],
    },
    {
      id: "botas-grises", name: "Botas de los Senderos", slot: "botas",
      bonus: 0, gift: "senda", epithet: "Paso que no se oye",
      detail: "Cuero de camino largo. El barro no cuenta el rastro si no quiere.",
      prefer: ["capitan-avanzada", "guardian-sombra", "madre-troll"],
    },
    {
      id: "capa-galadhrim", name: "Capa de hoja y sombra", slot: "capa",
      bonus: 0, gift: "manto", epithet: "Tejido de Lórien",
      detail: "No es un manto de Galadriel. Es el truco: hoja, sombra, y que te miren sin verte.",
      prefer: ["guardian-sombra", "sombra-necromante", "elfo-oscuro"],
    },
    {
      id: "piedra-eregion", name: "Piedra de Ost-in-Edhil", slot: "piedra",
      bonus: 0, gift: "piedra-ese", epithet: "Pensamiento en el bolsillo",
      detail: "Calavera de vidrio, no de ojo. Cabe en la palma. El metal de Eregion enseña en silencio.",
      prefer: ["numenoreano-negro", "sombra-necromante", "balrog-menor"],
    },
  ];

  const GIFT_LABEL = {
    luz: "Luz contra la Sombra",
    "terror-orco": "Terror de orco",
    essencia: "Pensamiento de Eregion",
    sello: "Sello de la otra mano",
    "aura-fea": "Aura de la Primera Forja",
    hielo: "Frío de Aeglos",
    placa: "Eslabones de Gondolin",
    yelmo: "Mirada del Norte",
    senda: "Paso de los Senderos",
    manto: "Hoja y sombra",
    "piedra-ese": "Vidrio que piensa",
  };

  function byId(id) {
    return ITEMS.find((x) => x.id === id) || null;
  }

  function migrateSlot(slot, almaId) {
    if (slot === "joya") {
      if (almaId === "anillo-eregion" || almaId === "anillo-mirdain") return "anillo";
      return "collar";
    }
    return slot || "arma";
  }

  function migratePj(pj) {
    if (!pj) return pj;
    (pj.almas || []).forEach((a) => {
      if (!a) return;
      a.slot = migrateSlot(a.slot, a.almaId);
    });
    (pj.botin || []).forEach((it) => {
      if (it && it.kind === "alma") it.slot = migrateSlot(it.slot, it.almaId);
    });
    syncBirthTemple(pj);
    return pj;
  }

  function syncBirthTemple(pj) {
    const an = pj && pj.armaNacimiento;
    if (!an || !an.armaId) return;
    const soulHere = (pj.almas || []).some((a) => a.slot === "arma" && a.armaId === pj.arma);
    if (pj.arma === an.armaId && !soulHere) {
      an.temple = Number(pj.armaBonus) || 0;
    }
  }

  function ownedIds(pj) {
    const out = {};
    (pj.almas || []).forEach((a) => { if (a && a.almaId) out[a.almaId] = true; });
    (pj.botin || []).forEach((it) => {
      if (it && it.kind === "alma" && it.almaId) out[it.almaId] = true;
    });
    return out;
  }

  function makeItem(tpl) {
    return {
      kind: "alma",
      godlike: true,
      unique: true,
      unsellable: true,
      almaId: tpl.id,
      slot: tpl.slot,
      armaId: tpl.armaId || null,
      armorId: tpl.armorId || null,
      bonus: tpl.bonus || 0,
      nivel: 1,
      xp: 0,
      aura: 4,
      gift: tpl.gift,
      name: tpl.name,
      epithet: tpl.epithet,
      detail: tpl.detail + " · se une al alma y crece con vos",
    };
  }

  function liveOf(pj, almaId) {
    return (pj.almas || []).find((a) => a.almaId === almaId) || null;
  }

  function taken(pj, slot) {
    return (pj.almas || []).filter((a) => a.slot === slot);
  }

  function syncBotin(pj, live) {
    if (!pj.botin || !live) return;
    pj.botin.forEach((it) => {
      if (it.kind === "alma" && it.almaId === live.almaId) {
        it.nivel = live.nivel;
        it.xp = live.xp;
        it.aura = live.aura;
        it.bonus = live.bonus;
        it.slot = live.slot;
      }
    });
  }

  function liveBonus(pj, almaId) {
    const live = liveOf(pj, almaId);
    const tpl = byId(almaId);
    if (live && live.bonus != null) return live.bonus;
    return tpl ? tpl.bonus : 0;
  }

  function totalAura(pj) {
    return (pj.almas || []).reduce((n, a) => n + (Number(a.aura) || 0), 0);
  }

  function weaponGiftActive(pj, alma) {
    if (!alma || alma.slot !== "arma") return false;
    return pj.arma === alma.armaId;
  }

  function giftText(alma) {
    if (!alma) return "";
    const nv = alma.nivel || 1;
    const name = GIFT_LABEL[alma.gift] || alma.gift;
    if (alma.gift === "luz") return name + " · +BO vs sombra (orco, espectro, troll) +" + (8 + nv * 2) + " · solo si esa arma está en la mano";
    if (alma.gift === "terror-orco") return name + " · orcos pueden quebrarse · +" + (4 + nv) + " daño vs orco · en la mano";
    if (alma.gift === "essencia") return name + " · +" + (2 + nv) + " a percepción / magia";
    if (alma.gift === "sello") return name + " · +" + (2 + nv) + " DB";
    if (alma.gift === "aura-fea") return name + " · +" + (2 + nv) + " DB · aura que se siente";
    if (alma.gift === "hielo") return name + " · +" + (6 + nv * 2) + " BO si el enemigo es grande o jefe · en la mano";
    if (alma.gift === "placa") return name + " · +" + (6 + nv * 2) + " DB";
    if (alma.gift === "yelmo") return name + " · +" + (2 + nv) + " percepción";
    if (alma.gift === "senda") return name + " · +" + (2 + nv) + " acechar / trepar / rastrear";
    if (alma.gift === "manto") return name + " · +" + (3 + nv) + " acechar";
    if (alma.gift === "piedra-ese") return name + " · +" + (2 + nv) + " magia";
    return name;
  }

  function unbind(pj, almaId) {
    if (!pj) return { ok: false, msg: "Nada que desunir." };
    migratePj(pj);
    const live = liveOf(pj, almaId);
    if (!live) return { ok: false, msg: "Eso no está unido al alma." };
    syncBotin(pj, live);
    pj.almas = pj.almas.filter((a) => a.almaId !== almaId);
    return {
      ok: true,
      msg: live.name + " se desune. Queda en el zurrón — el hueco queda libre.",
    };
  }

  function bond(pj, item) {
    if (!pj || !item || item.kind !== "alma") return { ok: false, msg: "Eso no es un objeto de alma." };
    migratePj(pj);
    item.slot = migrateSlot(item.slot, item.almaId);
    pj.almas = pj.almas || [];
    const exists = liveOf(pj, item.almaId);
    if (exists) {
      return { ok: true, msg: item.name + " ya está unida a tu alma.", already: true };
    }
    const cap = SLOT_CAP[item.slot] || 1;
    const held = taken(pj, item.slot);
    if (held.length >= cap) {
      if (cap === 1) {
        unbind(pj, held[0].almaId);
      } else {
        const names = held.map((a) => a.name).join(" y ");
        return {
          ok: false,
          msg: "Ya tenés " + cap + " " + (SLOT_LABEL[item.slot] || item.slot).toLowerCase() +
            "s unidos (" + names + "). Desuní uno y elegí cuál te conviene.",
        };
      }
    }
    const live = {
      almaId: item.almaId,
      slot: item.slot,
      armaId: item.armaId || null,
      armorId: item.armorId || null,
      name: item.name,
      epithet: item.epithet,
      gift: item.gift,
      bonus: item.bonus || 0,
      nivel: item.nivel || 1,
      xp: item.xp || 0,
      aura: item.aura || 4,
    };
    pj.almas.push(live);
    /* Unir NO cambia el arma de la mano. El arco se queda. */
    return {
      ok: true,
      msg: item.name + " se une a tu alma · " + (SLOT_LABEL[item.slot] || item.slot) +
        " «" + (item.epithet || "") + "». " +
        (item.slot === "arma"
          ? "Para usarla, equipoala de primaria o secundaria."
          : "Crece cuando vos crecés."),
    };
  }

  function growth(pj, xpGain) {
    if (!pj || !pj.almas || !pj.almas.length) return "";
    let note = "";
    pj.almas.forEach((a) => {
      a.xp = (a.xp || 0) + (xpGain || 0);
      const need = Math.round(90 * Math.pow(a.nivel || 1, 1.35));
      if (a.xp >= need) {
        a.xp -= need;
        a.nivel = (a.nivel || 1) + 1;
        a.aura = (a.aura || 0) + 3;
        a.bonus = (a.bonus || 0) + 2;
        if (a.slot === "arma") {
          const b = liveBonus(pj, a.almaId);
          if (pj.arma === a.armaId) pj.armaBonus = b;
          if (pj.arma2 === a.armaId) pj.arma2Bonus = b;
        }
        syncBotin(pj, a);
        note += "<p class='mech'>" + a.name + " despierta un poco más · nv." + a.nivel + " · aura " + a.aura + "</p>";
      } else {
        syncBotin(pj, a);
      }
    });
    return note;
  }

  function combatMod(pj, foe) {
    const out = { bo: 0, dmg: 0, db: 0, notes: [] };
    if (!pj || !pj.almas) return out;
    const f = foe || {};
    const id = (f._foeId || f.id || "").toLowerCase();
    const name = (f.name || "").toLowerCase();
    const evil = /orco|goblin|uruk|espectro|tumul|troll|balrog|warg|huarg|morgul|sombra|dragon/.test(id + " " + name);
    const orc = /orco|goblin|uruk|huarg/.test(id + " " + name);
    pj.almas.forEach((a) => {
      const nv = a.nivel || 1;
      if (a.gift === "luz" && evil && weaponGiftActive(pj, a)) {
        out.bo += 8 + nv * 2;
        out.notes.push("Glamdring +" + (8 + nv * 2));
      }
      if (a.gift === "terror-orco" && orc && weaponGiftActive(pj, a)) {
        out.dmg += 4 + nv;
        out.notes.push("Orcrist +" + (4 + nv));
      }
      if (a.gift === "hielo" && weaponGiftActive(pj, a) && (f.boss || (f.hits || 0) >= 40)) {
        out.bo += 6 + nv * 2;
        out.notes.push("Aeglos +" + (6 + nv * 2));
      }
      if (a.gift === "aura-fea") out.db += 2 + nv;
      if (a.gift === "sello") out.db += 2 + nv;
      if (a.gift === "placa") out.db += 6 + nv * 2;
    });
    return out;
  }

  function skillBonus(pj, skillId) {
    if (!pj || !pj.almas) return 0;
    let n = 0;
    pj.almas.forEach((a) => {
      const nv = a.nivel || 1;
      if (a.gift === "essencia") {
        if (skillId === "percepcion" || skillId === "rastrear" || (skillId && skillId.indexOf("mag") === 0)) {
          n += 2 + nv;
        }
      }
      if (a.gift === "yelmo" && skillId === "percepcion") n += 2 + nv;
      if (a.gift === "senda" && (skillId === "acechar" || skillId === "trepar" || skillId === "rastrear")) n += 2 + nv;
      if (a.gift === "manto" && skillId === "acechar") n += 3 + nv;
      if (a.gift === "piedra-ese" && skillId && skillId.indexOf("mag") === 0) n += 2 + nv;
    });
    return n;
  }

  function dbBonus(pj) {
    if (!pj || !pj.almas) return 0;
    let n = 0;
    pj.almas.forEach((a) => {
      const nv = a.nivel || 1;
      if (a.gift === "aura-fea") n += 2 + nv;
      if (a.gift === "sello") n += 2 + nv;
      if (a.gift === "placa") n += 6 + nv * 2;
    });
    return n;
  }

  function rollFromBoss(pj, foeId, rng) {
    const rnd = rng || Math.random;
    if (rnd() > 0.72) return null;
    const owned = ownedIds(pj);
    let pool = ITEMS.filter((t) => !owned[t.id]);
    if (!pool.length) return null;
    const pref = pool.filter((t) => (t.prefer || []).indexOf(foeId) >= 0);
    if (pref.length && rnd() < 0.7) pool = pref;
    const tpl = pool[Math.floor(rnd() * pool.length)];
    return makeItem(tpl);
  }

  function summaryLine(pj) {
    if (!pj || !pj.almas || !pj.almas.length) return "";
    return pj.almas.map((a) => {
      const slot = SLOT_LABEL[a.slot] || a.slot;
      return slot + " · " + a.name + " nv." + (a.nivel || 1) + " · aura " + (a.aura || 0);
    }).join(" · ");
  }

  function soulInHand(pj, armaId) {
    if (!pj || !armaId) return null;
    return (pj.almas || []).find((a) => a.slot === "arma" && a.armaId === armaId) || null;
  }

  return {
    ITEMS,
    SLOT_CAP,
    SLOT_LABEL,
    byId,
    makeItem,
    bond,
    unbind,
    growth,
    liveOf,
    liveBonus,
    totalAura,
    giftText,
    combatMod,
    skillBonus,
    dbBonus,
    rollFromBoss,
    summaryLine,
    migratePj,
    syncBirthTemple,
    syncBotin,
    taken,
    soulInHand,
    weaponGiftActive,
  };
})();
