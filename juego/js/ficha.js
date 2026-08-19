(function () {
  const M = window.MERP;
  const LS = "rol_merp_ficha_v1";

  function $(id) { return document.getElementById(id); }

  function raceOf(id) {
    return M.RACES.find((r) => r.id === id) || M.RACES[0];
  }
  function profOf(id) {
    return M.PROFESSIONS.find((p) => p.id === id) || M.PROFESSIONS[0];
  }

  function load() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return M.blankCharacter();
  }

  function save(pj) {
    if (window.ALMA && window.ALMA.syncBirthTemple) window.ALMA.syncBirthTemple(pj);
    localStorage.setItem(LS, JSON.stringify(pj));
  }

  function totals(pj) {
    const race = raceOf(pj.raza);
    const out = {};
    M.STATS.forEach((k) => {
      const valor = Number(pj.stats[k]) || 0;
      const normal = M.bonusFromValue(valor);
      const raza = Number(race[k.toLowerCase()]) || 0;
      out[k] = { valor, normal, raza, total: normal + raza };
    });
    const apaBase = Number(pj.apaRoll) || 0;
    const apa = Math.min(100, apaBase + (out.PRE.total || 0));
    out.APA = { valor: apaBase, normal: out.PRE.total, raza: 0, total: apa };
    return out;
  }

  function skillTotal(pj, skill, t) {
    const rank = Number(pj.ranks[skill.id]) || 0;
    const grado = M.rankBonus(rank);
    const st = M.SKILL_STAT[skill.id];
    const carac = st && t[st] ? t[st].total : 0;
    const pen = skill.armorPen || 0;
    const profB = M.professionBonus(profOf(pj.profesion), skill.id, pj.nivel || 1);
    const esp = (pj.especialBonus && pj.especialBonus[skill.id]) || 0;
    const her = M.herenciaBonus ? M.herenciaBonus(pj, skill.id) : 0;
    const almaB = window.ALMA && window.ALMA.skillBonus ? window.ALMA.skillBonus(pj, skill.id) : 0;
    const valarB = window.VALAR_DON && window.VALAR_DON.skillBonus ? window.VALAR_DON.skillBonus(pj, skill.id) : 0;
    let petB = 0;
    if (pj.pet && (pj.pet.species === "ave" || pj.pet.help === "scout")) {
      if (skill.id === "percepcion" || skill.id === "rastrear") petB = 4 + (pj.pet.nivel || 1);
    }
    return { rank, grado, carac, pen, profB, esp, her, almaB, petB, valarB, total: grado + carac + pen + profB + esp + her + almaB + petB + valarB };
  }

  function renderIdentity(pj) {
    $("raza").innerHTML = M.RACES.map(
      (r) => '<option value="' + r.id + '"' + (pj.raza === r.id ? " selected" : "") + ">" + r.name + "</option>"
    ).join("");
    $("profesion").innerHTML = M.PROFESSIONS.map(
      (p) => '<option value="' + p.id + '"' + (pj.profesion === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    ["nombre", "estatura", "peso", "pelo", "ojos", "actitud", "especial"].forEach((k) => {
      const el = $(k);
      if (el) el.value = pj[k] || "";
    });
    $("nivel").value = pj.nivel || 1;
    $("apaRoll").value = pj.apaRoll || 50;
    $("oro").value = pj.oro || 0;
    const xpEl = $("xpLine");
    if (xpEl) {
      const need = M.xpToNext ? M.xpToNext(pj) : 0;
      xpEl.innerHTML =
        (pj.px || 0) + " PX · nivel " + (pj.nivel || 1) +
        (need ? " · faltan " + need + " para el siguiente" : " · tope") +
        (window.VALAR_DON && window.VALAR_DON.has(pj)
          ? " · " + window.VALAR_DON.hudChip(pj)
          : "");
    }
    if ($("arma") && window.COMBATE) {
      if (!pj.arma) pj.arma = window.COMBATE.defaultArma(pj.profesion, pj.raza);
      $("arma").innerHTML = window.COMBATE.ARMAS.map((a) =>
        '<option value="' + a.id + '"' + (pj.arma === a.id ? " selected" : "") + ">" + a.name + "</option>"
      ).join("");
      const w = window.COMBATE.armaById(pj.arma);
      const blurb = $("armaBlurb");
      if (blurb && w) {
        blurb.textContent = w.name + " · " + w.blurb + (pj.armaBonus ? " · bonus de arma +" + pj.armaBonus : "");
      }
    }
  }

  function renderStats(pj) {
    const t = totals(pj);
    const body = M.STATS.map((k) => {
      const row = t[k];
      return (
        "<tr><td>" + M.STAT_NAMES[k] + "</td><td>" + k + "</td>" +
        '<td><input type="number" min="1" max="102" data-stat="' + k + '" value="' + row.valor + '" /></td>' +
        "<td>" + (row.normal >= 0 ? "+" : "") + row.normal + "</td>" +
        "<td>" + (row.raza >= 0 ? "+" : "") + row.raza + "</td>" +
        "<td><strong>" + (row.total >= 0 ? "+" : "") + row.total + "</strong></td></tr>"
      );
    }).join("");
    const apa = t.APA;
    $("statsBody").innerHTML = body +
      "<tr><td>Apariencia</td><td>APA</td><td>" + apa.valor + " + PRE</td><td colspan='2'>tope 100</td><td><strong>" + apa.total + "</strong></td></tr>";
    const prof = profOf(pj.profesion);
    const race = raceOf(pj.raza);
    const dom = pj.dominio || prof.dominio;
    const domainStat = dom === "ese" ? "INT" : dom === "can" ? "I" : null;
    const ppBase = domainStat ? M.powerPointsPerLevel(pj.stats[domainStat]) : 0;
    const ppMax = M.maxPowerPoints ? M.maxPowerPoints(pj) : ppBase * (Number(pj.nivel) || 1);
    if (M.ensureSpells) M.ensureSpells(pj);
    const spellNames = (pj.spells || []).map((id) => {
      const sp = window.CRECIMIENTO && window.CRECIMIENTO.spellOf(id);
      return sp ? sp.name : id;
    });
    const readyN = (pj.spellReady || []).length;
    const maxReady = window.CRECIMIENTO && window.CRECIMIENTO.maxSpellReady
      ? window.CRECIMIENTO.maxSpellReady(pj) : 0;
    $("metaPj").textContent =
      (dom === "ese" ? "Dominio: Esencia" : dom === "can" ? "Dominio: Canalización" : "Sin dominio mágico") +
      " · PP " + (pj.pp != null ? pj.pp : ppMax) + "/" + ppMax +
      (spellNames.length ? " · " + spellNames.join(", ") : "") +
      (readyN ? " · " + readyN + "/" + maxReady + " listos" : "") +
      " · TR veneno raza +" + race.ve + " · TR enf +" + race.enf;
  }

  function renderSpells(pj) {
    const box = $("spellSheet");
    const lista = $("spellLista");
    const nota = $("spellNota");
    if (!box || !lista) return;
    if (M.ensureSpells) M.ensureSpells(pj);
    const prof = profOf(pj.profesion);
    const dom = pj.dominio || prof.dominio;
    if (!dom || !window.CRECIMIENTO) {
      box.style.display = "none";
      return;
    }
    box.style.display = "";
    const maxReady = window.CRECIMIENTO.maxSpellReady(pj);
    const ready = pj.spellReady || [];
    const dirSk = M.SKILLS.find((s) => s.id === "dirigidos");
    const dirBonus = dirSk ? skillTotal(pj, dirSk, totals(pj)).total : 0;
    if (nota) {
      nota.textContent =
        (dom === "ese"
          ? "Esencia · tirada de Sort. dirigidos para hechizos marcados."
          : "Canalización · sin tirada; gastás PP al lanzar.") +
        " Preparados para combate: " + ready.length + "/" + maxReady +
        " (subí de nivel cada 3 para +1 slot). Bonus dirigidos actual: " +
        (dirBonus >= 0 ? "+" : "") + dirBonus + ".";
    }
    const known = pj.spells || [];
    if (!known.length) {
      lista.innerHTML = "<p class='note'>Todavía no aprendiste sortilegios. Buscá maestros en ciudades.</p>";
      return;
    }
    lista.innerHTML = known.map((id) => {
      const sp = window.CRECIMIENTO.spellOf(id);
      if (!sp) return "";
      const on = ready.indexOf(id) >= 0;
      const tags = [];
      if (sp.directed) tags.push("dirigidos");
      if (sp.attack) tags.push("ataque");
      if (sp.heal) tags.push("cura");
      if (sp.db) tags.push("BD");
      if (sp.where === "combat") tags.push("combate");
      else if (sp.where === "road") tags.push("camino");
      else if (sp.where === "any") tags.push("cualquier");
      const tagHtml = tags.map((t) => '<span class="spell-tag">' + t + "</span>").join("");
      return (
        '<label class="spell-opt' + (on ? " ready" : "") + '">' +
        '<input type="checkbox" data-spell-ready="' + id + '"' + (on ? " checked" : "") + " />" +
        "<div><strong>" + sp.name + "</strong> · " + sp.pp + " PP" + tagHtml +
        "<div class='spell-meta'>" + sp.blurb + "</div></div></label>"
      );
    }).join("");
  }

  function renderSkills(pj) {
    const t = totals(pj);
    const weapon = M.weaponSkillFor ? M.weaponSkillFor(pj.arma, pj.raza) : null;
    const body = $("skillsBody");
    if (!body) return;
    body.innerHTML = M.SKILLS.map((s) => {
      const row = skillTotal(pj, s, t);
      const mark = weapon && s.id === weapon ? ' class="skill-arma"' : "";
      const trained = (pj.trained && pj.trained[s.id]) || 0;
      const herMark = row.her ? " H+" + row.her : "";
      return (
        "<tr" + mark + "><td>" + s.label + (weapon && s.id === weapon ? " · arma" : "") +
        (trained ? " · +" + trained + " entreno" : "") +
        (row.her ? " · herencia" : "") + "</td>" +
        "<td>" + row.rank + "</td>" +
        "<td>" + (row.grado >= 0 ? "+" : "") + row.grado + "</td>" +
        "<td>" + (row.carac >= 0 ? "+" : "") + row.carac + "</td>" +
        "<td>" + (row.pen ? row.pen : "—") +
        (row.profB ? " P" + (row.profB >= 0 ? "+" : "") + row.profB : "") +
        (row.esp ? " E" + (row.esp >= 0 ? "+" : "") + row.esp : "") +
        herMark + "</td>" +
        "<td><strong>" + (row.total >= 0 ? "+" : "") + row.total + "</strong></td></tr>"
      );
    }).join("");
  }

  function reliquiaCardHtml(r, tag, hallazgo) {
    if (!r || !r.slots || !r.slots.length) return "";
    const lines = r.slots.map((s) => {
      const sk = M.SKILLS.find((x) => x.id === s.skill);
      return "<li><strong>+" + s.bonus + "</strong> " + (sk ? sk.label : s.skill) + "</li>";
    }).join("");
    const title = r.nombre || r.name || "Reliquia";
    return (
      "<p class='herencia-card" + (hallazgo ? " reliquia-hallazgo" : "") + "'>" +
      (hallazgo ? "<span class='reliquia-tag'>Reliquia</span> " : "") +
      "<strong>" + title + "</strong> · " +
      (r.tipoName || r.tipo || "objeto") +
      (tag ? " <span class='muted'>(" + tag + ")</span>" : " <span class='muted'>(único · no se vende)</span>") +
      "</p><ul class='herencia-slots'>" + lines + "</ul>"
    );
  }

  function renderHerencia(pj) {
    const box = $("herenciaBox");
    if (!box) return;
    const h = pj.herencia;
    const O = window.OBRA;
    let alma = "";
    if (O) {
      const bits = [];
      if (pj.personalidad) {
        const p = O.PERSONALIDADES.find((x) => x.id === pj.personalidad);
        bits.push("Personalidad: " + (p ? p.name : pj.personalidad));
      }
      if (pj.miedo) {
        const m = O.MIEDOS.find((x) => x.id === pj.miedo);
        bits.push("Miedo: " + (m ? m.name : pj.miedo));
      }
      if (pj.ambicion) {
        const a = O.AMBICIONES.find((x) => x.id === pj.ambicion);
        bits.push("Ambición: " + (a ? a.name : pj.ambicion) + (pj.ambicionDone ? " ✓" : ""));
      }
      if (pj.estiloPelea) {
        const e = O.ESTILOS.find((x) => x.id === pj.estiloPelea);
        bits.push("Estilo: " + (e ? e.name : pj.estiloPelea));
      }
      if (pj.secreto && pj.secreto !== "ninguno") {
        const s = O.SECRETOS.find((x) => x.id === pj.secreto);
        bits.push("Secreto: " + (s ? s.name : pj.secreto));
      }
      if (pj.juramento) bits.push("Juramento: " + pj.juramento);
      if (pj.apodo) bits.push("Apodo: " + pj.apodo);
      if (bits.length) alma = "<ul class='herencia-slots'>" + bits.map((b) => "<li>" + b + "</li>").join("") + "</ul>";
    }
    const found = []
      .concat(pj.reliquias || [])
      .concat((pj.botin || []).filter((it) => it && it.kind === "reliquia"));
    let cards = "";
    if (pj.armaNacimiento) {
      const an = pj.armaNacimiento;
      const slotLines = (an.slots || []).map((s) => {
        const sk = M.SKILLS.find((x) => x.id === s.skill);
        return "<li><strong>+" + s.bonus + "</strong> " + (sk ? sk.label : s.skill) + "</li>";
      }).join("");
      const traitLines = (an.traits || []).map((id) => {
        const t = M.armaNacTraitOf && M.armaNacTraitOf(id);
        return "<li>" + (t ? ("<strong>" + t.name + "</strong> — " + t.desc) : id) + "</li>";
      }).join("");
      cards +=
        "<p class='herencia-card'><strong>" + (an.nombre || "Arma de nacimiento") + "</strong> · " +
        (an.armaId || pj.arma) +
        " <span class='muted'>(nacimiento · slots/rasgos fijos · el + se templea)</span></p>" +
        (slotLines ? "<ul class='herencia-slots'>" + slotLines + "</ul>" : "") +
        (traitLines ? "<ul class='herencia-slots'>" + traitLines + "</ul>" : "");
    }
    if (h && h.slots && h.slots.length) {
      cards += reliquiaCardHtml(h, "nacimiento · no se vende", false);
    }
    if (window.VALAR_DON) cards += window.VALAR_DON.cardHtml(pj);
    found.forEach((r) => {
      cards += reliquiaCardHtml(r, "hallazgo · no se vende · bonus activos", true);
    });
    (pj.almas || []).forEach((a) => {
      const gift = window.ALMA && window.ALMA.giftText ? window.ALMA.giftText(a) : "";
      const slot = (window.ALMA && window.ALMA.SLOT_LABEL && window.ALMA.SLOT_LABEL[a.slot]) || a.slot || "";
      cards +=
        "<p class='herencia-card alma-card'><span class='reliquia-tag alma-tag'>Alma</span> " +
        "<strong>" + a.name + "</strong> · " + slot + " · " + (a.epithet || "") +
        " <span class='muted'>(nv." + (a.nivel || 1) + " · aura " + (a.aura || 0) + " · unida)</span></p>" +
        (gift ? "<ul class='herencia-slots'><li>" + gift + "</li></ul>" : "");
    });
    if (!cards) {
      box.innerHTML = (alma || "<p class='note'>Sin reliquias todavía.</p>") +
        (alma ? "<p class='note'>Alma del personaje (obra).</p>" : "<p class='note'>Nacimiento al crear · joyas también en botines de batalla.</p>");
      return;
    }
    box.innerHTML = cards + (alma ? "<p class='note'>Alma del personaje</p>" + alma : "");
  }

  function ensureBotin(pj) {
    if (!Array.isArray(pj.botin)) pj.botin = [];
    return pj.botin;
  }

  function lootId() {
    return "b" + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36);
  }

  function weaponLabel(armaId, bonus) {
    const w = window.COMBATE ? window.COMBATE.armaById(armaId) : null;
    const name = w ? w.name : (armaId || "arma");
    const b = Number(bonus) || 0;
    return name + (b ? " +" + b : "");
  }

  function armorLabel(armorId) {
    const XP = window.EXPANSION;
    const a = XP && XP.armorById ? XP.armorById(armorId) : null;
    return a ? a.name : "Sin armadura";
  }

  function weaponLabelHtml(armaId, bonus, pj) {
    const who = pj || window.ROL_PJ;
    const A = window.ALMA;
    const live = who && A && A.soulInHand ? A.soulInHand(who, armaId) : null;
    if (live && (who.arma === armaId || who.arma2 === armaId)) {
      const b = A.liveBonus(who, live.almaId);
      return '<span class="equipo-alma">' + live.name + " +" + b + " · nv." + (live.nivel || 1) + "</span>";
    }
    const an = who && who.armaNacimiento;
    if (an && armaId === an.armaId && an.nombre) {
      const b = Number(bonus) || 0;
      return '<span class="equipo-arma">' + an.nombre + (b ? " +" + b : "") + "</span>";
    }
    return '<span class="equipo-arma">' + weaponLabel(armaId, bonus) + "</span>";
  }

  function armorLabelHtml(armorId) {
    const XP = window.EXPANSION;
    const a = XP && XP.armorById ? XP.armorById(armorId) : null;
    const name = a ? a.name : "Sin armadura";
    const db = a && a.db ? " · +" + a.db + " DB" : "";
    const cls = !armorId || armorId === "sin" ? "equipo-armadura muted" : "equipo-armadura";
    return '<span class="' + cls + '">' + name + db + "</span>";
  }

  /** Consumibles y kits simples se apilan; armas/reliquias/únicos, no. */
  function canStackItem(item) {
    if (!item || item.unique || item.unsellable) return false;
    const k = item.kind;
    if (k === "arma" || k === "oro" || k === "herencia" || k === "reliquia" || k === "alma") return false;
    if (k === "provisiones" || k === "curacion") return true;
    if (k === "kit" && !(Number(item.restHits) > 0)) return true;
    return false;
  }

  function stackFingerprint(item) {
    const per = item.usesPer != null ? item.usesPer : (item.uses != null ? item.uses : "");
    return [
      item.kind || "",
      item.name || "",
      item.kitId || "",
      item.heal != null ? String(item.heal) : "",
      per !== "" ? String(per) : "",
      item.restHits != null ? String(item.restHits) : "",
    ].join("|");
  }

  function stackEquals(a, b) {
    return canStackItem(a) && canStackItem(b) && stackFingerprint(a) === stackFingerprint(b);
  }

  function itemQty(item) {
    return Math.max(1, Number(item && item.qty) || 1);
  }

  function itemLabel(item) {
    const q = itemQty(item);
    const base = item.name || "Objeto";
    return q > 1 ? base + " ×" + q : base;
  }

  /** Une duplicados viejos del zurrón (partidas sin apilado). */
  function compactBotin(pj) {
    if (!pj || !Array.isArray(pj.botin)) return pj && pj.botin;
    mergeGoldLog(pj);
    if (pj.botin.length < 2) return pj.botin;
    const golds = pj.botin.filter((x) => x && x.kind === "oro");
    const out = golds.slice();
    pj.botin.forEach((it) => {
      if (!it || it.kind === "oro") return;
      if (!canStackItem(it)) {
        out.push(it);
        return;
      }
      if (it.uses != null && it.usesPer == null) it.usesPer = it.uses;
      const q = itemQty(it);
      it.qty = q;
      const hit = out.find((x) => stackEquals(x, it));
      if (!hit) {
        out.push(it);
        return;
      }
      hit.qty = itemQty(hit) + q;
      if (it.detail && !hit.detail) hit.detail = it.detail;
      if ((it.ts || 0) > (hit.ts || 0)) hit.ts = it.ts;
      /* conservar el tope con más usos restantes */
      if (it.uses != null && hit.uses != null && it.uses > hit.uses) hit.uses = it.uses;
      if (it.usesPer != null) hit.usesPer = hit.usesPer || it.usesPer;
    });
    pj.botin = out;
    return pj.botin;
  }

  /**
   * Gasta 1 unidad del stack (o 1 uso de curación).
   * Devuelve el ítem tocado o null.
   */
  function consumeStack(pj, itemId) {
    ensureBotin(pj);
    const idx = pj.botin.findIndex((x) => x.id === itemId);
    if (idx < 0) return null;
    const it = pj.botin[idx];
    if (it.uses != null) {
      if (it.usesPer == null) it.usesPer = it.uses;
      it.uses -= 1;
      if (it.uses <= 0) {
        const q = itemQty(it) - 1;
        if (q <= 0) {
          pj.botin.splice(idx, 1);
        } else {
          it.qty = q;
          it.uses = it.usesPer;
        }
      }
    } else {
      const q = itemQty(it) - 1;
      if (q <= 0) pj.botin.splice(idx, 1);
      else it.qty = q;
    }
    save(pj);
    return it;
  }

  /** Une entradas sueltas de oro en un diario. No re-suma un diario ya acumulado. */
  function mergeGoldLog(pj) {
    if (!pj || !Array.isArray(pj.botin)) return;
    const golds = pj.botin.filter((x) => x && x.kind === "oro");
    if (!golds.length) return;
    const journals = golds.filter((g) => g.journal);
    const extras = golds.filter((g) => !g.journal);
    if (journals.length === 1 && extras.length === 0) return;

    let amount = 0;
    let picks = 0;
    if (journals.length) {
      /* Varios diarios = el mismo acumulado duplicado: nos quedamos con el mayor, no la suma. */
      journals.forEach((g) => {
        amount = Math.max(amount, Number(g.amount) || 0);
        picks = Math.max(picks, Number(g.picks) || 0);
      });
      extras.forEach((g) => {
        amount += Number(g.amount) || 0;
        picks += Number(g.picks) || 1;
      });
    } else {
      amount = extras.reduce((s, g) => s + (Number(g.amount) || 0), 0);
      picks = extras.reduce((s, g) => s + (Number(g.picks) || 1), 0);
    }
    pj.botin = pj.botin.filter((x) => !x || x.kind !== "oro");
    if (amount > 0 || picks > 0) {
      pj.botin.unshift({
        id: "gold-journal",
        kind: "oro",
        journal: true,
        amount: amount,
        picks: picks,
        name: picks + (picks === 1 ? " hallazgo de oro" : " hallazgos de oro"),
        detail: "Hallado (diario): " + amount + " · bolsillo ahora: " + (Number(pj.oro) || 0),
        ts: Date.now(),
      });
    }
  }

  /** Suma oro al bolsillo; una sola línea de diario (no una por hallazgo). */
  function addGold(pj, amount, meta) {
    meta = meta || {};
    const n = Math.max(0, Math.round(Number(amount) || 0));
    if (n <= 0) return 0;
    pj.oro = (Number(pj.oro) || 0) + n;
    ensureBotin(pj);
    mergeGoldLog(pj);
    let log = pj.botin.find((x) => x.kind === "oro" && x.journal);
    if (!log) {
      log = {
        id: "gold-journal",
        kind: "oro",
        journal: true,
        amount: 0,
        picks: 0,
        name: "Diario de monedas",
        detail: "",
        ts: Date.now(),
      };
      pj.botin.unshift(log);
    }
    log.amount = (Number(log.amount) || 0) + n;
    log.picks = (Number(log.picks) || 0) + 1;
    log.name = log.picks + (log.picks === 1 ? " hallazgo de oro" : " hallazgos de oro");
    log.detail = "Hallado (diario): " + log.amount + " · bolsillo: " + pj.oro + (meta.detail ? " · " + meta.detail : "");
    if (meta.at) log.at = meta.at;
    if (meta.day != null) log.day = meta.day;
    log.ts = Date.now();
    const i = pj.botin.indexOf(log);
    if (i > 0) {
      pj.botin.splice(i, 1);
      pj.botin.unshift(log);
    }
    save(pj);
    return n;
  }

  /** Guarda un objeto/arma/provisiones en el zurrón (apila similares). */
  function addItem(pj, item) {
    ensureBotin(pj);
    compactBotin(pj);
    const incoming = Object.assign({}, item);
    const addQty = Math.max(1, Number(incoming.qty) || 1);
    incoming.qty = addQty;
    if (incoming.uses != null && incoming.usesPer == null) {
      incoming.usesPer = incoming.uses;
    }
    if (canStackItem(incoming)) {
      const hit = pj.botin.find((x) => stackEquals(x, incoming));
      if (hit) {
        hit.qty = itemQty(hit) + addQty;
        if (incoming.uses != null) {
          hit.usesPer = hit.usesPer || incoming.usesPer || incoming.uses;
          if (hit.uses == null) hit.uses = hit.usesPer;
          /* si el nuevo viene más lleno que el tope actual, preferir el más útil arriba */
          if (incoming.uses > hit.uses) hit.uses = incoming.uses;
        }
        if (incoming.detail) hit.detail = incoming.detail;
        if (incoming.at) hit.at = incoming.at;
        if (incoming.day != null) hit.day = incoming.day;
        hit.ts = Date.now();
        const i = pj.botin.indexOf(hit);
        if (i > 0) {
          pj.botin.splice(i, 1);
          pj.botin.unshift(hit);
        }
        save(pj);
        return hit;
      }
    }
    pj.botin.unshift(Object.assign({
      id: lootId(),
      ts: Date.now(),
    }, incoming));
    if (incoming.kind === "armadura") {
      grantArmorType(pj, incoming.armorId || incoming.id);
    }
    save(pj);
    return pj.botin[0];
  }

  /**
   * Equipa un arma del botín (o une un tesoro de alma).
   * slot: 1 primaria (default) | 2 secundaria.
   * Las armas de alma NO pisan el arco: van a la mano que elijas.
   */
  function stashHand(pj, asSecond) {
    const key = asSecond ? "arma2" : "arma";
    const bonusKey = asSecond ? "arma2Bonus" : "armaBonus";
    const prevId = pj[key];
    const prevBonus = Number(pj[bonusKey]) || 0;
    const prevLabel = prevId ? weaponLabel(prevId, prevBonus) : "vacío";
    if (!prevId) return { prevId: null, prevBonus: 0, prevLabel };

    const an = pj.armaNacimiento;
    const A = window.ALMA;
    const soul = A && A.soulInHand ? A.soulInHand(pj, prevId) : null;
    if (an && prevId === an.armaId && !soul) {
      an.temple = prevBonus;
    }
    if (soul) {
      if (A.syncBotin) A.syncBotin(pj, soul);
      return { prevId, prevBonus, prevLabel, soul: true };
    }
    if (an && prevId === an.armaId) {
      const bag = pj.botin.find((x) => x && x.nacimiento && x.armaId === prevId);
      if (bag) {
        bag.bonus = prevBonus;
        bag.name = an.nombre || bag.name;
      } else {
        pj.botin.unshift({
          id: lootId(),
          kind: "arma",
          armaId: prevId,
          bonus: prevBonus,
          nacimiento: true,
          unsellable: true,
          unique: true,
          name: an.nombre || "Arma de nacimiento",
          detail: "Arma de nacimiento · «" + (an.nombre || "") + "» · volvió al zurrón",
          ts: Date.now(),
        });
      }
      return { prevId, prevBonus, prevLabel, birth: true };
    }
    pj.botin.unshift({
      id: lootId(),
      kind: "arma",
      armaId: prevId,
      bonus: prevBonus,
      name: prevLabel,
      detail: asSecond ? "Era secundaria · volvió al zurrón" : "Desequipada · volvió al zurrón",
      ts: Date.now(),
    });
    return { prevId, prevBonus, prevLabel };
  }

  function ensureBirthInBag(pj) {
    const an = pj && pj.armaNacimiento;
    if (!an || !an.armaId) return;
    const soulHere = window.ALMA && window.ALMA.soulInHand && window.ALMA.soulInHand(pj, pj.arma);
    const inHand = (pj.arma === an.armaId && !soulHere) || pj.arma2 === an.armaId;
    const inBag = (pj.botin || []).some((x) => x && x.nacimiento && x.armaId === an.armaId);
    if (inHand || inBag) return;
    const temple = an.temple != null ? Number(an.temple) : 0;
    pj.botin = pj.botin || [];
    pj.botin.unshift({
      id: lootId(),
      kind: "arma",
      armaId: an.armaId,
      bonus: temple,
      nacimiento: true,
      unsellable: true,
      unique: true,
      name: an.nombre || "Arma de nacimiento",
      detail: "Arma de nacimiento · «" + (an.nombre || "") + "» · no se vende · el temple viaja con ella",
      ts: Date.now(),
    });
  }

  function restoreBirthWeapon(pj) {
    const an = pj && pj.armaNacimiento;
    if (!an || !an.armaId) return { ok: false, msg: "No hay arma de nacimiento en esta ficha." };
    const soulOnPrimary = window.ALMA && window.ALMA.soulInHand && window.ALMA.soulInHand(pj, pj.arma);
    if (pj.arma === an.armaId && !soulOnPrimary) {
      return { ok: true, msg: "«" + (an.nombre || "el arma de nacimiento") + "» ya está en la mano.", already: true };
    }
    const temple = an.temple != null ? Number(an.temple) : 0;
    const curId = pj.arma;
    const curBonus = Number(pj.armaBonus) || 0;
    if (pj.arma2) stashHand(pj, true);
    if (curId && curId !== an.armaId) {
      pj.arma2 = curId;
      pj.arma2Bonus = curBonus;
    }
    pj.arma = an.armaId;
    pj.armaBonus = temple;
    pj.botin = (pj.botin || []).filter((it) => !(it && it.nacimiento && it.armaId === an.armaId));
    if (M.rebuildRanks) M.rebuildRanks(pj);
    save(pj);
    const w2 = pj.arma2
      ? " · secundaria: " + (window.ALMA && window.ALMA.soulInHand(pj, pj.arma2)
        ? window.ALMA.soulInHand(pj, pj.arma2).name
        : weaponLabel(pj.arma2, pj.arma2Bonus))
      : "";
    return {
      ok: true,
      msg: "Volviste a «" + (an.nombre || "el arma de nacimiento") + "»" +
        (temple ? " +" + temple : "") + w2 + ".",
    };
  }

  function equipItem(pj, itemId, slot) {
    ensureBotin(pj);
    const idx = pj.botin.findIndex((x) => x.id === itemId);
    if (idx < 0) return { ok: false, msg: "No está en el zurrón." };
    const item = pj.botin[idx];
    const asSecond = slot === 2;
    const key = asSecond ? "arma2" : "arma";
    const bonusKey = asSecond ? "arma2Bonus" : "armaBonus";

    if (item.kind === "alma" && item.slot !== "arma") {
      if (!window.ALMA) return { ok: false, msg: "Falta el módulo de alma." };
      const res = window.ALMA.bond(pj, item);
      save(pj);
      return res;
    }

    if (item.kind === "alma" && item.slot === "arma") {
      if (!window.ALMA) return { ok: false, msg: "Falta el módulo de alma." };
      if (!window.ALMA.liveOf(pj, item.almaId)) {
        const b = window.ALMA.bond(pj, item);
        if (!b.ok) return b;
      }
      const prev = stashHand(pj, asSecond);
      pj[key] = item.armaId;
      pj[bonusKey] = window.ALMA.liveBonus(pj, item.almaId);
      if (!asSecond && M.rebuildRanks) M.rebuildRanks(pj);
      save(pj);
      return {
        ok: true,
        msg: (asSecond ? "Secundaria: " : "En la mano: ") + item.name +
          (prev.prevId ? " (antes: " + prev.prevLabel + ")" : ""),
      };
    }

    if (item.kind !== "arma") return { ok: false, msg: "Eso no es un arma para la mano." };

    const prev = stashHand(pj, asSecond);
    const at = pj.botin.indexOf(item);
    if (at >= 0) pj.botin.splice(at, 1);
    pj[key] = item.armaId;
    pj[bonusKey] = Number(item.bonus) || 0;
    if (item.nacimiento && pj.armaNacimiento && item.armaId === pj.armaNacimiento.armaId) {
      pj.armaNacimiento.temple = pj[bonusKey];
    }
    if (!asSecond && M.rebuildRanks) M.rebuildRanks(pj);
    save(pj);
    const nextLabel = item.nacimiento && pj.armaNacimiento
      ? (pj.armaNacimiento.nombre || weaponLabel(pj[key], pj[bonusKey]))
      : weaponLabel(pj[key], pj[bonusKey]);
    return {
      ok: true,
      msg: (asSecond ? "Secundaria: " : "En la mano: ") + nextLabel +
        (prev.prevId ? " (antes: " + prev.prevLabel + ")" : ""),
      prev: prev.prevLabel,
      next: nextLabel,
    };
  }

  function ensureArmorOwned(pj) {
    if (!pj.armorOwned || typeof pj.armorOwned !== "object") pj.armorOwned = { sin: true };
    pj.armorOwned.sin = true;
    if (!pj.armorId) pj.armorId = "sin";
    armorInBotin(pj).forEach((it) => {
      const aid = it.armorId || it.id;
      if (aid && aid !== "sin") pj.armorOwned[aid] = true;
    });
    if (pj.armorId && pj.armorId !== "sin") pj.armorOwned[pj.armorId] = true;
    if (pj.armorId !== "sin" && !pj.armorOwned[pj.armorId]) pj.armorId = "sin";
    return pj.armorOwned;
  }

  function grantArmorType(pj, armorId) {
    if (!armorId || armorId === "sin") return;
    ensureArmorOwned(pj);
    pj.armorOwned[armorId] = true;
    save(pj);
  }

  function selectArmor(pj, armorId) {
    ensureArmorOwned(pj);
    const id = armorId || "sin";
    if (id !== "sin" && !pj.armorOwned[id]) {
      return { ok: false, msg: "Todavía no tenés " + (armorCatalogEntry(id)?.name || "esa armadura") + ". Hallala en el camino." };
    }
    const prevId = pj.armorId || "sin";
    const prevDb = armorCatalogEntry(prevId) ? (armorCatalogEntry(prevId).db || 0) : 0;
    pj.armorId = id;
    const newDb = armorCatalogEntry(id) ? (armorCatalogEntry(id).db || 0) : 0;
    save(pj);
    const name = armorCatalogEntry(id)?.name || "Sin armadura";
    return {
      ok: true,
      msg: "Usás " + name + (prevDb !== newDb ? " · DB +" + prevDb + " → +" + newDb : "") + ".",
      prevDb,
      newDb,
    };
  }

  function renderArmorPicker(pj) {
    const box = $("armaduraOpciones");
    const note = $("armaduraNota");
    if (!box) return;
    ensureArmorOwned(pj);
    const XP = window.EXPANSION;
    const list = XP && XP.ARMORS ? XP.ARMORS : [{ id: "sin", name: "Sin armadura", db: 0 }];
    const cur = pj.armorId || "sin";
    const curDb = XP && XP.playerArmorDb ? XP.playerArmorDb(pj) : 0;
    box.innerHTML = list.map((a) => {
      const owned = !!pj.armorOwned[a.id];
      const checked = cur === a.id;
      const db = a.db ? " · +" + a.db + " DB" : "";
      return (
        '<label class="armadura-opt' + (owned ? "" : " locked") + (checked ? " active" : "") + '">' +
        '<input type="radio" name="armorPick" value="' + a.id + '"' +
        (checked ? " checked" : "") +
        (owned ? "" : " disabled") + " />" +
        '<span class="armadura-opt-name">' + a.name + "</span>" +
        '<span class="armadura-opt-db">' + db + "</span>" +
        "</label>"
      );
    }).join("");
    if (note) {
      note.textContent =
        "Tildá la que llevás puesta. Suma a la defensa (DB). " +
        "Las que aún no tenés aparecen apagadas hasta que las encuentres. " +
        "Actual: +" + curDb + " DB.";
    }
  }

  function armorCatalogEntry(armorId) {
    const XP = window.EXPANSION;
    return XP && XP.armorById ? XP.armorById(armorId) : null;
  }

  function armorInBotin(pj) {
    ensureBotin(pj);
    return pj.botin.filter((x) => x.kind === "armadura");
  }

  function canChangeArmor(pj) {
    ensureArmorOwned(pj);
    return Object.keys(pj.armorOwned).filter((k) => k !== "sin" && pj.armorOwned[k]).length > 0;
  }

  function armorSwapOptions(pj) {
    return [];
  }

  /** Intercambia primaria ↔ secundaria (sin tocar el zurrón). */
  function swapWeapons(pj) {
    if (!pj.arma2) return { ok: false, msg: "No tenés segunda arma equipada." };
    const an = pj.armaNacimiento;
    if (an && pj.arma === an.armaId) an.temple = Number(pj.armaBonus) || 0;
    if (an && pj.arma2 === an.armaId) an.temple = Number(pj.arma2Bonus) || 0;
    const a = pj.arma;
    const ab = Number(pj.armaBonus) || 0;
    pj.arma = pj.arma2;
    pj.armaBonus = Number(pj.arma2Bonus) || 0;
    pj.arma2 = a;
    pj.arma2Bonus = ab;
    if (an && pj.arma === an.armaId) an.temple = Number(pj.armaBonus) || 0;
    if (M.rebuildRanks) M.rebuildRanks(pj);
    save(pj);
    return {
      ok: true,
      msg: "Cambiás a " + weaponLabel(pj.arma, pj.armaBonus) +
        " · en la cintura: " + weaponLabel(pj.arma2, pj.arma2Bonus),
    };
  }

  /** Precio de reventa (mercaderes pagan poco). Por unidad. */
  function sellValue(item) {
    if (!item || item.kind === "oro") return 0;
    if (item.kind === "herencia" || item.kind === "reliquia" || item.kind === "alma" || item.unsellable || item.unique) return 0;
    if (item.kind === "arma") {
      const b = Number(item.bonus) || 0;
      return Math.max(4, 6 + b * 5 + (b >= 10 ? 8 : 0));
    }
    if (item.kind === "provisiones") return 2;
    if (item.kind === "curacion") return 5;
    if (item.kind === "armadura") return Math.max(6, (Number(item.db) || 0) * 2);
    return 3;
  }

  function sellStackValue(item) {
    return sellValue(item) * itemQty(item);
  }

  function sellItem(pj, itemId) {
    ensureBotin(pj);
    const idx = pj.botin.findIndex((x) => x.id === itemId);
    if (idx < 0) return { ok: false, msg: "No está en el zurrón.", gold: 0 };
    const item = pj.botin[idx];
    if (item.kind === "oro") return { ok: false, msg: "Eso ya es oro.", gold: 0 };
    if (item.kind === "herencia" || item.kind === "reliquia" || item.kind === "alma" || item.unsellable || item.unique) {
      return { ok: false, msg: "Eso no se vende. Es reliquia.", gold: 0 };
    }
    const q = itemQty(item);
    const gold = sellValue(item) * q;
    const armorSold = item.kind === "armadura" ? (item.armorId || item.id) : null;
    pj.botin.splice(idx, 1);
    if (armorSold) {
      const still = pj.botin.some((x) => x.kind === "armadura" && (x.armorId || x.id) === armorSold);
      if (!still && pj.armorId !== armorSold && pj.armorOwned) delete pj.armorOwned[armorSold];
    }
    pj.oro = (Number(pj.oro) || 0) + gold;
    save(pj);
    return {
      ok: true,
      msg: "Vendés " + itemLabel(item) + " por " + gold + " piezas.",
      gold,
      name: itemLabel(item),
    };
  }

  function discardItem(pj, itemId) {
    ensureBotin(pj);
    const it = pj.botin.find((x) => x.id === itemId);
    if (it && (it.kind === "alma" || it.unsellable || it.unique)) return;
    pj.botin = pj.botin.filter((x) => x.id !== itemId);
    save(pj);
  }

  function renderArco(pj) {
    const box = $("arcoBox");
    if (!box) return;
    const XP = window.EXPANSION;
    if (!XP || !XP.storyStatus) {
      box.innerHTML = "<p class='note'>El arco se lee cuando la mesa está cargada.</p>";
      return;
    }
    let S = null;
    try {
      S = JSON.parse(localStorage.getItem("rol_merp_viaje_v2") || "null");
    } catch (_) {}
    if (!S) {
      box.innerHTML = "<p class='note'>Todavía no hay viaje. La llamada espera la primera ciudad que no sea tu hogar.</p>";
      return;
    }
    const st = XP.storyStatus(S);
    const tag = {
      dormida: "dormida",
      vigente: "vigente",
      disponible: "disponible",
      explorar: "falta explorar",
      entregar: "para entregar",
      viajar: "viajá",
      cerrada: "cerrada",
    }[st.state] || st.state;
    box.innerHTML =
      "<div class='arco-card'>" +
      "<div class='arco-tag'>★ " + tag +
      (st.total ? " · " + (st.step || 0) + "/" + st.total : "") + "</div>" +
      "<p><strong>" + st.name + "</strong></p>" +
      "<p>" + st.line + "</p>" +
      (st.detail ? "<p class='muted'>" + st.detail + "</p>" : "") +
      "<p class='arco-next'>" + st.next + "</p>" +
      "</div>";
  }

  function petCardHtml(pj) {
    if (!pj || !pj.pet) return "";
    const XP = window.EXPANSION;
    if (XP && XP.normalizePet) pj.pet = XP.normalizePet(pj.pet);
    const pet = pj.pet;
    const need = XP && XP.petXpNeed ? XP.petXpNeed(pet) : 0;
    const xp = pet.xp || 0;
    const now = pet.hitsNow != null ? pet.hitsNow : pet.hits;
    return (
      "<div class='pet-card'>" +
      "<p><span class='reliquia-tag'>Compañero</span> <strong>" + pet.name + "</strong> · nv." + (pet.nivel || 1) + "</p>" +
      "<p class='muted'>" + (pet.look || "No se modifica. El Master tira por él.") + "</p>" +
      "<ul class='herencia-slots'>" +
      "<li><strong>BO " + (pet.bo || 0) + "</strong> · BD " + (pet.bd || 0) +
      " · PV " + Math.max(0, now) + "/" + (pet.hits || 0) + "</li>" +
      "<li>Ataque y defensa · el Master tira cada asalto</li>" +
      (pet.species === "ave" || pet.help === "scout"
        ? "<li>Vigilia: +percepción / rastrear</li>" : "") +
      "<li>PX " + xp + (need ? " / " + need + " al nv." + ((pet.nivel || 1) + 1) : "") + "</li>" +
      "</ul>" +
      "<p class='note'>No se edita. Crece con las victorias.</p>" +
      "</div>"
    );
  }

  function renderViaje(pj) {
    const resumen = $("viajeResumen");
    const equipo = $("viajeEquipo");
    const lista = $("viajeBotin");
    if (!resumen || !lista) return;
    ensureBotin(pj);
    mergeGoldLog(pj);
    if (window.ALMA && window.ALMA.migratePj) window.ALMA.migratePj(pj);
    ensureBirthInBag(pj);
    const armas = pj.botin.filter((x) => x.kind === "arma").length;
    const reliquias = pj.botin.filter((x) => x.kind === "reliquia" || x.kind === "herencia").length;
    const almas = pj.botin.filter((x) => x.kind === "alma").length;
    const oroLog = pj.botin.find((x) => x.kind === "oro" && x.journal);
    const items = pj.botin.filter((x) => x.kind !== "oro");
    const unidades = items.reduce((n, it) => n + itemQty(it), 0);
    const hallazgos = items.length + (oroLog ? 1 : 0);
    resumen.textContent =
      (pj.oro || 0) + " piezas de oro · " +
      hallazgos + (hallazgos === 1 ? " registro" : " registros") +
      (unidades !== items.length ? " (" + unidades + " ud.)" : "") +
      " en el zurrón" +
      (oroLog && oroLog.picks ? " · " + oroLog.picks + " hallazgos de moneda" : "") +
      (reliquias ? " · " + reliquias + (reliquias === 1 ? " reliquia" : " reliquias") : "") +
      (almas ? " · " + almas + (almas === 1 ? " objeto de alma" : " objetos de alma") : "") +
      (armas ? " · " + armas + (armas === 1 ? " arma" : " armas") + " guardada(s)" : "");

    if (equipo) {
      const w = window.COMBATE ? window.COMBATE.armaById(pj.arma) : null;
      const w2 = pj.arma2 && window.COMBATE ? window.COMBATE.armaById(pj.arma2) : null;
      const XP = window.EXPANSION;
      equipo.innerHTML =
        "<strong>Primaria:</strong> " + weaponLabelHtml(pj.arma, pj.armaBonus, pj) +
        (w ? " <span class='muted'>· " + w.blurb + "</span>" : "") +
        "<br/><strong>Secundaria:</strong> " +
        (pj.arma2
          ? weaponLabelHtml(pj.arma2, pj.arma2Bonus, pj) + (w2 ? " <span class='muted'>· " + w2.blurb + "</span>" : "")
          : "<span class='muted'>ninguna (equipá desde el zurrón)</span>") +
        "<br/><strong>Armadura:</strong> " + armorLabelHtml(pj.armorId) +
        " <span class='muted'>· tildá arriba en Armadura</span>" +
        petCardHtml(pj) +
        (window.ALMA && (pj.almas || []).length
          ? "<br/><strong>Alma:</strong> <span class='equipo-alma'>" + window.ALMA.summaryLine(pj) + "</span>"
          : "") +
        (window.VALAR_DON && window.VALAR_DON.has(pj)
          ? "<br/><strong>Don:</strong> " + window.VALAR_DON.hudChip(pj) + " " +
            (window.VALAR_DON.summaryLine ? window.VALAR_DON.summaryLine(pj) : (pj.valarDon.name + " nv." + (pj.valarDon.nivel || 1)))
          : "") +
        (pj.armaNacimiento && (pj.arma !== pj.armaNacimiento.armaId || (window.ALMA && window.ALMA.soulInHand && window.ALMA.soulInHand(pj, pj.arma)))
          ? "<br/><button type='button' class='lab primary' data-birth='1'>Volver a «" +
            (pj.armaNacimiento.nombre || "el arma de nacimiento") + "»</button>" +
            " <span class='muted'>vuelve a primaria; lo que tengas en la mano pasa a secundaria</span>"
          : "");
    }

    if (!items.length && !oroLog) {
      lista.innerHTML = "<li class='viaje-empty'>Todavía no hay botín de viaje. Lo que encuentres en la mesa aparece acá.</li>";
      return;
    }

    const rankKind = (it) => {
      if (it.kind === "alma") return -1;
      if (it.nacimiento || it.kind === "reliquia" || it.kind === "herencia") return 0;
      if (it.kind === "arma") return 1;
      if (it.kind === "armadura") return 2;
      return 3;
    };

    function rowHtml(it) {
      const where = [it.at, it.day != null ? "día " + it.day : ""].filter(Boolean).join(" · ");
      const price = sellStackValue(it);
      const isRel = it.kind === "reliquia" || it.kind === "herencia";
      let actions = "";
      if (it.kind === "alma") {
        const bound = window.ALMA && window.ALMA.liveOf(pj, it.almaId);
        const slotName = (window.ALMA && window.ALMA.SLOT_LABEL && window.ALMA.SLOT_LABEL[it.slot]) || it.slot || "Alma";
        const cap = (window.ALMA && window.ALMA.SLOT_CAP && window.ALMA.SLOT_CAP[it.slot]) || 1;
        const used = window.ALMA && window.ALMA.taken ? window.ALMA.taken(pj, it.slot).length : 0;
        let extra = "";
        if (it.slot === "arma") {
          extra =
            '<button type="button" class="lab primary" data-equip="' + it.id + '">Primaria</button>' +
            '<button type="button" class="lab" data-equip2="' + it.id + '">Secundaria</button>';
        }
        if (bound) {
          extra +=
            '<span class="reliquia-mark">' + slotName + " · unida · nv." + (bound.nivel || 1) + "</span>" +
            '<button type="button" class="lab" data-unbind="' + it.almaId + '">Desunir</button>';
        } else {
          extra +=
            '<button type="button" class="lab primary" data-bond="' + it.id + '">Unir al alma</button>' +
            '<span class="reliquia-mark">' + slotName + " · " + used + "/" + cap + " · única</span>";
        }
        actions = extra;
      } else if (it.kind === "arma") {
        const birth = it.nacimiento ? '<span class="reliquia-mark">Nacimiento · no se vende</span>' : "";
        actions =
          '<button type="button" class="lab primary" data-equip="' + it.id + '">Primaria</button>' +
          '<button type="button" class="lab" data-equip2="' + it.id + '">Secundaria</button>' +
          (it.nacimiento || it.unsellable
            ? birth
            : '<button type="button" class="lab" data-sell="' + it.id + '">Vender (' + price + ')</button>' +
              '<button type="button" class="lab" data-drop="' + it.id + '">Dejar</button>');
      } else if (it.kind === "armadura") {
        actions =
          '<span class="reliquia-mark">Tildá en Armadura ↑</span>' +
          '<button type="button" class="lab" data-sell="' + it.id + '">Vender (' + price + ')</button>' +
          '<button type="button" class="lab" data-drop="' + it.id + '">Dejar</button>';
      } else if (isRel || it.unsellable || it.unique) {
        actions = '<span class="reliquia-mark">Única · bonus activos · no se vende</span>';
      } else {
        actions =
          '<button type="button" class="lab" data-sell="' + it.id + '">Vender (' + price + ')</button>' +
          '<button type="button" class="lab" data-drop="' + it.id + '">Dejar</button>';
      }
      const usesNote = it.uses != null
        ? (itemQty(it) > 1
          ? " · " + it.uses + "/" + (it.usesPer || it.uses) + " usos en el tope"
          : " · " + it.uses + " uso" + (it.uses === 1 ? "" : "s"))
        : "";
      const title = it.kind === "alma"
        ? "<span class='reliquia-tag alma-tag'>Alma</span> " + (it.name || "Sin nombre") +
          (it.epithet ? " · «" + it.epithet + "»" : "") +
          " · " + ((window.ALMA && window.ALMA.SLOT_LABEL && window.ALMA.SLOT_LABEL[it.slot]) || it.slot || "") +
          " · nv." + (it.nivel || 1) + " · aura " + (it.aura || 0)
        : it.nacimiento
        ? "<span class='reliquia-tag'>Nacimiento</span> " + (it.name || itemLabel(it))
        : isRel
        ? "<span class='reliquia-tag'>Reliquia</span> " + (it.name || "Sin nombre")
        : (it.legendary ? "<span class='reliquia-tag'>Legendario</span> " : "") + itemLabel(it);
      return (
        "<li class='viaje-item kind-" + (it.kind || "obj") + (it.legendary ? " kind-legend" : "") + "'>" +
        "<div class='viaje-item-main'>" +
        "<strong>" + title + "</strong>" +
        (it.detail ? "<span>" + it.detail + usesNote + "</span>" : (usesNote ? "<span>" + usesNote.replace(/^ · /, "") + "</span>" : "")) +
        (where ? "<em>" + where + "</em>" : "") +
        "</div>" +
        (actions ? "<div class='viaje-item-actions'>" + actions + "</div>" : "") +
        "</li>"
      );
    }

    const groups = [
      { id: "oro", label: "Oro · diario", items: oroLog ? [oroLog] : [] },
      { id: "alma", label: "Alma", items: items.filter((x) => x.kind === "alma") },
      { id: "rel", label: "Reliquias", items: items.filter((x) => x.kind === "reliquia" || x.kind === "herencia" || x.nacimiento) },
      { id: "arma", label: "Armas", items: items.filter((x) => x.kind === "arma" && !x.nacimiento) },
      { id: "arm", label: "Armaduras", items: items.filter((x) => x.kind === "armadura") },
      { id: "cons", label: "Provisiones y kits", items: items.filter((x) => x.kind === "provisiones" || x.kind === "curacion" || x.kind === "kit") },
      { id: "obj", label: "Objetos", items: items.filter((x) =>
        ["alma", "reliquia", "herencia", "arma", "armadura", "provisiones", "curacion", "kit"].indexOf(x.kind) < 0 && !x.nacimiento
      ) },
    ];

    lista.innerHTML = groups.filter((g) => g.items.length).map((g) => {
      const sorted = g.items.slice().sort((a, b) => rankKind(a) - rankKind(b));
      const body = sorted.map(rowHtml).join("");
      return (
        "<li class='viaje-group'><p class='viaje-group-title'>" + g.label +
        " <span class='muted'>(" + sorted.length + ")</span></p><ul class='viaje-group-list'>" + body + "</ul></li>"
      );
    }).join("");
  }

  function lookCtx(pj) {
    return { raza: pj.raza, profesion: pj.profesion, arma: pj.arma, nombre: pj.nombre, look: pj.look };
  }

  function paintChibi(pj) {
    if (window.CHIBI) pj.look = window.CHIBI.ensure(pj.look, lookCtx(pj));
    const stage = $("fichaChibi");
    if (window.CHIBI && stage) window.CHIBI.mount(stage, pj.look, lookCtx(pj));
    const dock = $("fichaLook");
    if (!dock || !window.CHIBI) return;
    dock.innerHTML = window.CHIBI.editorHtml(pj.look, lookCtx(pj));
    if (!dock.dataset.bound) {
      window.CHIBI.bindEditor(dock, () => window.ROL_PJ && window.ROL_PJ.look, () => {
        const live = window.ROL_PJ;
        if (!live || !live.look) return;
        const lab = window.CHIBI.labels(live.look);
        live.pelo = lab.pelo;
        live.ojos = lab.ojos;
        if ($("pelo")) $("pelo").value = live.pelo;
        if ($("ojos")) $("ojos").value = live.ojos;
        save(live);
        if (window.CHIBI && stage) window.CHIBI.mount(stage, live.look, lookCtx(live));
        dock.innerHTML = window.CHIBI.editorHtml(live.look, lookCtx(live));
      });
      dock.dataset.bound = "1";
    }
  }

  function renderEspiritu(pj) {
    const box = $("istariSheet");
    if (!box) return;
    if (window.ISTARI && window.ISTARI.isIstari(pj)) {
      box.innerHTML = window.ISTARI.sheetHtml(pj);
    } else {
      box.innerHTML = "";
    }
  }

  function paintAll(pj) {
    renderIdentity(pj);
    renderEspiritu(pj);
    renderStats(pj);
    renderSkills(pj);
    renderSpells(pj);
    renderArmorPicker(pj);
    renderHerencia(pj);
    renderArco(pj);
    renderViaje(pj);
    paintChibi(pj);
  }

  function syncRanks(pj, note) {
    M.rebuildRanks(pj);
    paintAll(pj);
    save(pj);
    if (note) $("fichaLog").textContent = note;
  }

  function bind(pj) {
    $("fichaForm").addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset.stat) {
        pj.stats[t.dataset.stat] = Number(t.value);
        renderStats(pj);
        renderSkills(pj);
        save(pj);
        return;
      }
      if (t.id === "arma") {
        const prev = pj.arma;
        if (pj.armaNacimiento && prev === pj.armaNacimiento.armaId) {
          pj.armaNacimiento.temple = Number(pj.armaBonus) || 0;
        }
        pj.arma = t.value;
        if (pj.armaNacimiento && pj.arma === pj.armaNacimiento.armaId) {
          pj.armaBonus = Number(pj.armaNacimiento.temple) || 0;
          syncRanks(pj, "Volviste al arma de nacimiento «" + (pj.armaNacimiento.nombre || "") + "»");
        } else {
          pj.armaBonus = 0;
          syncRanks(pj, "Arma de catálogo · bonus de arma a +0 (equipá desde el zurrón si era mágica)");
        }
        return;
      }
      if (t.id === "nivel") {
        const prev = Math.max(1, Number(pj.nivel) || 1);
        let next = Math.max(1, Number(t.value) || 1);
        t.value = next;
        pj.nivel = next;
        if (window.ISTARI && window.ISTARI.ensure) window.ISTARI.ensure(pj);
        syncRanks(
          pj,
          "Nivel " + prev + " → " + next +
            " · grados = adolescencia + CGT-4 ×" + next +
            " (arma: " + (M.weaponSkillFor(pj.arma, pj.raza) || "?") + ")"
        );
        return;
      }
      if (t.id === "profesion") {
        pj.profesion = t.value;
        const p = profOf(pj.profesion);
        if (p.dominio) pj.dominio = p.dominio;
        else pj.dominio = null;
        syncRanks(pj, "Profesión → reparto CGT-4 recalculado");
        paintChibi(pj);
        return;
      }
      if (t.id === "raza") {
        pj.raza = t.value;
        if (window.CHIBI) pj.look = window.CHIBI.blankLook(pj.raza);
        syncRanks(pj, "Raza → adolescencia CGT-5 + CGT-4 recalculados");
        paintChibi(pj);
        return;
      }
      if (t.id === "oro") {
        pj.oro = Number(t.value) || 0;
        renderViaje(pj);
        save(pj);
        return;
      }
      if (t.id && t.id in pj) {
        pj[t.id] = t.type === "number" ? Number(t.value) : t.value;
        if (t.id === "apaRoll") renderStats(pj);
        if (t.id === "nombre") paintChibi(pj);
        save(pj);
      }
    });

    const armorSheet = $("armaduraSheet");
    if (armorSheet && !armorSheet.dataset.bound) {
      armorSheet.addEventListener("change", (e) => {
        if (e.target.name !== "armorPick") return;
        const res = selectArmor(pj, e.target.value);
        paintAll(pj);
        $("fichaLog").textContent = res.msg || "";
        if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
      });
      armorSheet.dataset.bound = "1";
    }

    const spellSheet = $("spellSheet");
    if (spellSheet && !spellSheet.dataset.bound) {
      spellSheet.addEventListener("change", (e) => {
        const cb = e.target.closest("[data-spell-ready]");
        if (!cb) return;
        const id = cb.dataset.spellReady;
        const res = M.toggleSpellReady(pj, id);
        if (!res.ok) {
          cb.checked = !cb.checked;
          $("fichaLog").textContent = res.msg || "No se pudo cambiar.";
          return;
        }
        renderSpells(pj);
        renderStats(pj);
        save(pj);
        $("fichaLog").textContent = res.msg || "";
      });
      spellSheet.dataset.bound = "1";
    }

    const viaje = $("viajeBotin");
    if (viaje) {
      viaje.addEventListener("click", (e) => {
        const eq = e.target.closest("[data-equip]");
        const eq2 = e.target.closest("[data-equip2]");
        const sell = e.target.closest("[data-sell]");
        const drop = e.target.closest("[data-drop]");
        const bond = e.target.closest("[data-bond]");
        const unbind = e.target.closest("[data-unbind]");
        if (bond) {
          const item = pj.botin.find((x) => x.id === bond.dataset.bond);
          const res = item && window.ALMA ? window.ALMA.bond(pj, item) : { ok: false, msg: "No está." };
          save(pj);
          paintAll(pj);
          $("fichaLog").textContent = res.msg || "";
          if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
          return;
        }
        if (unbind) {
          const res = window.ALMA ? window.ALMA.unbind(pj, unbind.dataset.unbind) : { ok: false, msg: "No." };
          save(pj);
          paintAll(pj);
          $("fichaLog").textContent = res.msg || "";
          if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
          return;
        }
        if (eq) {
          const res = equipItem(pj, eq.dataset.equip, 1);
          paintAll(pj);
          $("fichaLog").textContent = res.msg || "";
          if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
          return;
        }
        if (eq2) {
          const res = equipItem(pj, eq2.dataset.equip2, 2);
          paintAll(pj);
          $("fichaLog").textContent = res.msg || "";
          if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
          return;
        }
        if (sell) {
          const res = sellItem(pj, sell.dataset.sell);
          paintAll(pj);
          $("fichaLog").textContent = res.msg || "";
          return;
        }
        if (drop) {
          discardItem(pj, drop.dataset.drop);
          paintAll(pj);
          $("fichaLog").textContent = "Dejaste el objeto.";
        }
      });
    }

    const equipo = $("viajeEquipo");
    if (equipo && !equipo.dataset.bound) {
      equipo.addEventListener("click", (e) => {
        const birth = e.target.closest("[data-birth]");
        if (!birth) return;
        const res = restoreBirthWeapon(pj);
        paintAll(pj);
        $("fichaLog").textContent = res.msg || "";
        if (window.ROL_MESA && window.ROL_MESA.paintHud) window.ROL_MESA.paintHud();
      });
      equipo.dataset.bound = "1";
    }

    $("rollStats").addEventListener("click", () => {
      const rolls = [];
      while (rolls.length < 6) {
        const r = M.rollD100().value;
        if (r >= 20) rolls.push(r);
      }
      rolls.sort((a, b) => b - a);
      const prof = profOf(pj.profesion);
      const assigned = { FUE: rolls[1], AGI: rolls[2], CON: rolls[3], INT: rolls[4], I: rolls[5], PRE: rolls[0] };
      assigned[prof.primary] = Math.max(90, rolls[0]);
      pj.stats = assigned;
      pj.apaRoll = M.rollD100().value;
      paintAll(pj);
      save(pj);
      $("fichaLog").textContent = "Tiradas: " + rolls.join(", ") + " · primario " + prof.primary + " ≥ 90";
    });
    $("resetPj").addEventListener("click", () => {
      const fresh = M.blankCharacter();
      Object.keys(pj).forEach((k) => delete pj[k]);
      Object.assign(pj, fresh);
      syncRanks(pj, "Ficha en blanco · grados por reglas.");
    });
  }

  function refresh() {
    const pj = window.ROL_PJ;
    if (!pj) return;
    paintAll(pj);
  }

  function init() {
    const pj = load();
    window.ROL_PJ = pj;
    if (!pj.arma && window.COMBATE) pj.arma = window.COMBATE.defaultArma(pj.profesion, pj.raza);
    ensureBotin(pj);
    mergeGoldLog(pj);
    if (window.ALMA && window.ALMA.migratePj) window.ALMA.migratePj(pj);
    if (window.ISTARI && window.ISTARI.ensure) window.ISTARI.ensure(pj);
    if (window.EXPANSION && window.EXPANSION.normalizePet && pj.pet) {
      pj.pet = window.EXPANSION.normalizePet(pj.pet);
    }
    ensureBirthInBag(pj);
    ensureArmorOwned(pj);
    compactBotin(pj);
    M.rebuildRanks(pj);
    save(pj);
    paintAll(pj);
    bind(pj);
  }

  window.ROL_FICHA = {
    init, refresh, totals, skillTotal, load, save,
    addGold, addItem, equipItem, grantArmorType, selectArmor, ensureArmorOwned, swapWeapons,
    restoreBirthWeapon,
    sellItem, sellValue, sellStackValue, discardItem,
    consumeStack, itemLabel, itemQty, compactBotin,
    renderViaje, weaponLabel, weaponLabelHtml, armorLabel, armorLabelHtml,
    armorInBotin, canChangeArmor, renderArmorPicker, ensureBotin,
  };
})();
