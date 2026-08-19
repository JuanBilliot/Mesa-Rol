(function () {
  const M = window.MERP;
  const C = window.CAMINO;
  const K = window.COMBATE;
  const G = window.CRECIMIENTO || null;
  const P = window.PINCELADAS || null;
  const X = window.MECANICAS || null;
  const O = window.OBRA || null;
  const J = window.MEJORA9 || null;
  const OR = window.ORIGEN || null;
  const CP = window.CAPITULOS_PROF || null;
  const DV = window.DELVES || null;
  const XP = window.EXPANSION || null;
  const LS = "rol_merp_viaje_v2";

  const PELIGRO = {
    calmo: { act: 0, name: "Calmo", hint: "Pocos viajeros. El este puede parecer vacío." },
    vivo: { act: 40, name: "Camino vivo", hint: "Carretas, cotilleo, algún vivo en el recodo." },
    inquieto: { act: 75, name: "Inquieto", hint: "Rufianes, lobos, túmulos. El este no está vacío." },
    peligroso: { act: 110, name: "Peligroso", hint: "El camino tiene dientes. No promete llegada." },
  };

  function $(id) { return document.getElementById(id); }

  function showDie(roll) {
    if (!roll) return;
    $("dieTens").textContent = roll.tensDie === 10 ? "0" : String(roll.tensDie);
    $("dieUnits").textContent = roll.unitsDie === 10 ? "0" : String(roll.unitsDie);
    $("dieTotal").textContent = roll.value;
    if (J) {
      const el = $("lastRollCard");
      if (el) {
        el.innerHTML = J.rollCard({
          label: (pending && pending.label) || "Tirada",
          raw: roll.value,
          value: roll.value,
          mods: roll.open ? ["abierta"] : [],
        });
      }
    }
  }

  function appendRollCard(html) {
    if (!J || !html) return html || "";
    return html;
  }

  function tipBlock(phase) {
    if (!J) return "";
    return J.helpOnce("tip-" + phase, J.tip(phase));
  }

  function skillBonus(skillId) {
    const pj = window.ROL_PJ;
    if (!pj || !window.ROL_FICHA) return 0;
    const skill = M.SKILLS.find((s) => s.id === skillId);
    if (!skill) return 0;
    const t = window.ROL_FICHA.totals(pj);
    let n = window.ROL_FICHA.skillTotal(pj, skill, t).total;
    if (S.omen && (!S.omen.skill || S.omen.skill === skillId)) n += (S.omen.bonus || 0);
    if (O) {
      if (skillId === "percepcion") n += O.personalBonus(pj, "percep");
      if (skillId === "acechar") n += O.personalBonus(pj, "acechar");
      n += O.miedoPen(pj, { skill: skillId, night: isNight(S.hour), place: S.placeId });
    }
    if (S.wound === "brazo" && (skillId || "").indexOf("bo_") === 0) n -= 10;
    if (S.wound === "pierna" && (skillId === "trepar" || skillId === "nadar" || skillId === "montar")) n -= 10;
    if (window.ALMA && window.ALMA.skillBonus) n += window.ALMA.skillBonus(pj, skillId);
    if (window.ISTARI && window.ISTARI.spiritRollBonus) {
      const ctx = (skillId === "runas" || skillId === "dirigidos" || skillId === "objetos")
        ? "magia" : (skillId === "percepcion" ? "tr" : null);
      if (ctx) n += window.ISTARI.spiritRollBonus(pj, ctx);
    }
    return n;
  }

  function totals() {
    return window.ROL_FICHA ? window.ROL_FICHA.totals(window.ROL_PJ) : { CON: { total: 0 }, AGI: { total: 0 }, PRE: { total: 0 } };
  }

  function hasPj() {
    const pj = window.ROL_PJ;
    return !!(pj && pj.nombre && String(pj.nombre).trim());
  }

  function pjName() {
    return (window.ROL_PJ && window.ROL_PJ.nombre) || "viajero";
  }

  function maxPv() {
    return M.maxHits(window.ROL_PJ, totals());
  }

  function db() {
    let n = (totals().AGI && totals().AGI.total) || 0;
    if (S.shieldRounds > 0) n += S.shieldBonus || 10;
    if (XP && XP.playerArmorDb) n += XP.playerArmorDb(window.ROL_PJ);
    if (window.ALMA && window.ALMA.dbBonus) n += window.ALMA.dbBonus(window.ROL_PJ);
    if (window.VALAR_DON && window.VALAR_DON.dbBonus) n += window.VALAR_DON.dbBonus(window.ROL_PJ);
    return n;
  }

  function playerArmorLabel() {
    if (!XP) return "sin armadura";
    const a = XP.armorById(window.ROL_PJ && window.ROL_PJ.armorId);
    return a ? a.name : "sin armadura";
  }

  function narrate(html) {
    const el = $("storyText");
    el.innerHTML = html;
    el.scrollTop = 0;
    const story = el.closest(".story");
    if (!story) return;
    story.classList.remove("has-notice", "kind-pet", "kind-tesoro", "kind-reliquia", "kind-jefe", "kind-arco", "kind-encuentro", "kind-alma", "kind-sombra", "kind-valar");
    const n = el.querySelector(".story-notice");
    if (!n) return;
    story.classList.add("has-notice");
    ["kind-pet", "kind-tesoro", "kind-reliquia", "kind-jefe", "kind-arco", "kind-encuentro", "kind-alma", "kind-sombra", "kind-valar"].forEach((k) => {
      if (n.classList.contains(k)) story.classList.add(k);
    });
  }

  function notice(kind, html) {
    const tags = {
      pet: "Compañero",
      tesoro: "Tesoro",
      reliquia: "Reliquia",
      jefe: "Jefe",
      arco: "Arco principal",
      encuentro: "Encuentro",
      alma: "Arma de alma",
      sombra: "La Oscuridad",
      valar: "Un Vala",
    };
    return (
      '<aside class="story-notice kind-' + kind + '" role="note">' +
      '<p class="story-notice-tag">' + (tags[kind] || "Notorio") + "</p>" +
      html +
      "</aside>"
    );
  }

  function setTitle(t) { $("storyTitle").textContent = t; }

  function setScene(file, caption) {
    hideBattleArena();
    const img = $("sceneImg");
    const src = "assets/" + (file || "canon-sendero-bosque.png");
    if (img.getAttribute("src") !== src) img.src = src;
    $("sceneCaption").innerHTML = caption || "";
  }

  function playerPortraitUrl() {
    const pj = window.ROL_PJ;
    if (window.CHIBI && pj) {
      const raza = pj.raza || "dunedain";
      const look = window.CHIBI.ensure(pj.look || window.CHIBI.blankLook(raza), { raza: raza });
      if (window.CHIBI.portraitUrl) return window.CHIBI.portraitUrl(raza, look);
      return "assets/" + window.CHIBI.portraitSrc(raza, look) + "?v=3";
    }
    return "assets/chibi/chibi-dunedain.png";
  }

  function hideBattleArena() {
    const arena = $("battleArena");
    const fig = $("sceneFig");
    if (arena) arena.hidden = true;
    if (fig) fig.classList.remove("battle-on");
  }

  function showBattleArena(foe) {
    const arena = $("battleArena");
    const fig = $("sceneFig");
    if (!arena || !fig) {
      setScene(foe.image || "batalla-rufian.png", foe.look);
      return;
    }
    const img = $("sceneImg");
    if (img) img.removeAttribute("src"); // no tapa el arena
    arena.hidden = false;
    fig.classList.add("battle-on");
    const bg = $("battleBg");
    const foeImg = $("battleFoe");
    const youImg = $("battleYou");
    const foeFile = foe.image || "batalla-rufian.png";
    const portrait = foe.portrait || ("foes/" + (foe.id || "rufian") + ".png");
    if (bg) bg.src = "assets/" + (foe.bg || foeFile);
    if (foeImg) {
      foeImg.src = "assets/" + portrait;
      foeImg.alt = foe.name || "Adversario";
    }
    if (youImg) {
      youImg.src = playerPortraitUrl();
      youImg.alt = pjName();
      youImg.onerror = function () {
        if (youImg.dataset.fb) return;
        youImg.dataset.fb = "1";
        const raza = (window.ROL_PJ && window.ROL_PJ.raza) || "dunedain";
        youImg.src = "assets/chibi/chibi-" + raza + ".png";
      };
    }
    $("sceneCaption").innerHTML = foe.look || foe.name || "";
    refreshBattleHudMini();
  }

  function refreshBattleHudMini() {
    const el = $("battleHudMini");
    if (!el || !fight || !fight.foe) return;
    const f = fight.foe;
    const maxYou = maxPv();
    el.innerHTML =
      "<div><strong>" + pjName() + "</strong> " + S.hits + "/" + maxYou + "</div>" +
      '<div class="bh-foe"><strong>' + f.name + "</strong> " + Math.max(0, f.hitsNow) + "/" + f.hits + "</div>";
  }

  function battlePunch(who, amount, opts) {
    opts = opts || {};
    const wrap = $(who === "you" ? "battleYouWrap" : "battleFoeWrap");
    const fx = $(who === "you" ? "battleYouFx" : "battleFoeFx");
    if (wrap) {
      wrap.classList.remove("hit", "flash");
      void wrap.offsetWidth;
      wrap.classList.add("hit", "flash");
      setTimeout(() => wrap.classList.remove("flash"), 160);
      setTimeout(() => wrap.classList.remove("hit"), 380);
    }
    if (!fx) return;
    const span = document.createElement("span");
    span.className = "dmg-float" + (opts.crit ? " crit" : "") + (opts.miss ? " miss" : "") + (opts.heal ? " heal" : "");
    if (opts.miss) span.textContent = "¡Falló!";
    else if (opts.heal) span.textContent = "+" + amount;
    else span.textContent = "−" + amount;
    fx.appendChild(span);
    setTimeout(() => { if (span.parentNode) span.parentNode.removeChild(span); }, 1100);
    refreshBattleHudMini();
  }

  function log(msg) { $("mesaLog").textContent = msg; }

  function setMesaLive(on) {
    document.body.classList.toggle("mesa-live", !!on);
  }

  function goTab(id) {
    document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === id));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === id));
    setMesaLive(id === "mesa");
    if (id === "ficha" && window.ROL_FICHA) window.ROL_FICHA.refresh();
  }

  function phaseOf(hour) {
    const h = ((hour % 24) + 24) % 24;
    if (h < 6) return "noche cerrada";
    if (h < 10) return "mañana";
    if (h < 14) return "mediodía";
    if (h < 18) return "tarde";
    if (h < 20) return "atardecer";
    return "noche";
  }

  function isNight(hour) {
    return hour >= 20 || hour < 6;
  }

  function fmtHour(h) {
    return String(((h % 24) + 24) % 24).padStart(2, "0") + ":00";
  }

  function eye() {
    const pj = window.ROL_PJ;
    let out = "";
    if (pj) {
      if (pj.profesion === "montaraz" || pj.profesion === "explorador") {
        out = "<p class='eye'>Las huellas en el firme todavía hablan: quién pasó, y hace cuánto.</p>";
      } else if (pj.raza === "hobbit") {
        out = "<p class='eye'>Lo bajo, lo que huele a despensa o a trampa. Las caras que mienten mal.</p>";
      } else if (pj.profesion === "bardo") {
        out = "<p class='eye'>Quién habla demasiado. Quién calla. Qué se puede sacar con una copa.</p>";
      } else if (pj.profesion === "guerrero") {
        out = "<p class='eye'>Distancias. Manos. Quién tiene el sol de frente.</p>";
      } else if (pj.profesion === "animista" || pj.profesion === "mago") {
        out = "<p class='eye'>Lo que vibra debajo de lo visible. A veces solo polvo. A veces no.</p>";
      }
    }
    return out + brush("mirada", 0.35);
  }

  /** Pincelada contextual. chance 0–1. */
  function brush(mode, chance) {
    let out = "";
    if (P && P.html) {
      out += P.html({
        mode: mode || "camino",
        night: isNight(S.hour),
        weather: S.weather,
        weatherId: S.weather && S.weather.id,
        day: S.day,
        hour: S.hour,
        km: S.km,
      }, chance == null ? 0.72 : chance);
    }
    if (J && J.verbal) {
      const map = {
        camino: "camino", combate: "combate", victoria: "victoria", hub: "hub",
        camp: "camp", alba: "alba", llegada: "llegada", posada: "posada",
        quieto: "quieto", encuentro: "encuentro", rival: "rival", mirada: "camino",
      };
      out += J.verbal(map[mode] || "camino", (chance == null ? 0.55 : chance * 0.7));
    }
    return out;
  }

  function doGesto(g, then) {
    if (!g) return then && then();
    const line = P && P.line ? P.line({ mode: g.bucket === "sentido" ? "camino" : "camino", night: isNight(S.hour), weather: S.weather }) : "";
    if (g.xp) awardXp(g.xp, "gesto");
    if (g.energy) restEnergy(g.energy);
    if (g.item && window.ROL_PJ) {
      stowItem({
        kind: "kit",
        name: "Piedra lisa del camino",
        detail: "No sirve de casi nada. Pesó un segundo en la mano. Eso alcanzó.",
      });
    }
    paintHud();
    narrate(
      "<p>Te detenés un instante.</p>" +
      (line ? "<p class='brush'>" + line + "</p>" : "") +
      "<p class='mech'>" + (g.label || "Gesto") +
      (g.xp ? " · +" + g.xp + " PX" : "") +
      (g.energy ? " · +" + g.energy + " energía" : "") +
      "</p>"
    );
    setChoices([{ label: "Seguir", primary: true, fn: then || (() => renderRoad()) }]);
  }

  function savePj() {
    if (window.ROL_FICHA && window.ROL_PJ) {
      if (window.ALMA && window.ALMA.syncBirthTemple) window.ALMA.syncBirthTemple(window.ROL_PJ);
      window.ROL_FICHA.save(window.ROL_PJ);
      window.ROL_FICHA.refresh();
    }
  }

  function placeLabel() {
    const here = C.atPlace(S.km);
    return here ? here.name : (C.lastPlace(S.km).name + " (camino)");
  }

  function lootMeta(detail) {
    return { detail: detail || "Hallazgo", at: placeLabel(), day: S.day };
  }

  function eraLoot() {
    return (window.EPOCAS && window.EPOCAS.lootProfile && window.EPOCAS.lootProfile(window.ROL_PJ)) || { gold: 1 };
  }

  function rollReliquiaForEra() {
    const ep = eraLoot();
    return M.rollReliquiaLoot(null, {
      steps: ep.relicSteps,
      minSlots: ep.relicSlots ? ep.relicSlots[0] : 1,
      maxSlots: ep.relicSlots ? ep.relicSlots[1] : 3,
      names: ep.names,
      eraTag: ep.tag,
    });
  }

  function eraLootNote() {
    const line = window.EPOCAS && window.EPOCAS.lootLine && window.EPOCAS.lootLine(window.ROL_PJ);
    return line ? "<p class='mech'>" + line + "</p>" : "";
  }

  function gainGold(n, detail) {
    const pj = window.ROL_PJ;
    if (!pj || !window.ROL_FICHA) return 0;
    const raw = Number(n) || 0;
    if (raw <= 0) return 0;
    const ep = eraLoot();
    const scaled = Math.max(1, Math.round(raw * (ep.gold || 1)));
    const got = window.ROL_FICHA.addGold(pj, scaled, lootMeta(detail));
    paintHud();
    window.ROL_FICHA.refresh();
    return got;
  }

  function stowItem(item) {
    const pj = window.ROL_PJ;
    if (!pj || !window.ROL_FICHA) return null;
    const row = window.ROL_FICHA.addItem(pj, Object.assign({}, item, {
      at: item.at || placeLabel(),
      day: item.day != null ? item.day : S.day,
    }));
    paintHud();
    window.ROL_FICHA.refresh();
    return row;
  }

  function maybePetEncounter(then) {
    const pj = window.ROL_PJ;
    if (!XP || !pj || pj.pet) {
      if (then) then();
      return;
    }
    const pet = XP.rollPetEncounter();
    if (!pet) {
      if (then) then();
      return;
    }
    narrate(
      notice("pet",
        "<p>" + pet.look + "</p>" +
        "<p>Un compañero posible. No lo controlás: el Master tira su ataque y su defensa. Crece con vos.</p>"
      )
    );
    setChoices([
      {
        label: "Quedarse con vos",
        primary: true,
        fn: () => {
          pj.pet = pet;
          savePj();
          if (window.ROL_FICHA) window.ROL_FICHA.refresh();
          narrate(notice("pet", "<p><strong>" + pet.name + "</strong> elige quedarse. Lo ves en la ficha · equipo.</p>"));
          setChoices([{ label: "Seguir", primary: true, fn: then }]);
        },
      },
      { label: "Dejarlo ir", fn: then },
    ]);
  }

  /** Joya / reliquia de botín: bonus reales a habilidades, no se vende. */
  function findReliquia(then, leadIn) {
    if (!M.rollReliquiaLoot) {
      if (then) then();
      return;
    }
    const rel = rollReliquiaForEra();
    stowItem(rel);
    awardXp(120 + (eraLoot().relicSlots ? eraLoot().relicSlots[0] * 20 : 0), "reliquia");
    narrate(
      (leadIn || "<p>Entre el polvo, algo que no es moneda ni acero: una joya con peso de historia.</p>") +
      eraLootNote() +
      notice("reliquia",
        "<p><strong>" + rel.name + "</strong> · " + (rel.tipoName || "reliquia") + "</p>" +
        "<p>" + (rel.detail || "") + "</p>" +
        "<p class='mech'>Reliquia única · bonus a la hoja · no se vende. Está arriba en el zurrón y en Herencia · reliquias.</p>"
      )
    );
    paintHud();
    setChoices([{ label: "Guardar y seguir", primary: true, fn: then }]);
  }

  /** Arma de botín: legendarias raras + calidad normal. */
  function rollWeaponFind(rich) {
    const pj = window.ROL_PJ;
    const ep = eraLoot();
    if (XP && XP.pickLegendary) {
      const leg = XP.pickLegendary(pj, rich, null, ep.legendaryMult || 1);
      if (leg) {
        return stowItem(leg);
      }
    }
    const list = K.ARMAS;
    const arma = list[Math.floor(Math.random() * list.length)];
    const r = M.rollD100().value;
    let bonus = ep.weaponBonus || 0;
    const lv = (pj && pj.nivel) || 1;
    if (rich) {
      if (r >= 88 && lv >= 6) bonus += 15;
      else if (r >= 70) bonus += 10;
      else if (r >= 35) bonus += 5;
    } else {
      if (r >= 94 && lv >= 8) bonus += 15;
      else if (r >= 82) bonus += 10;
      else if (r >= 48) bonus += 5;
    }
    bonus = Math.min(35, bonus);
    const eraName = ep.tag && bonus >= 10 ? " · " + ep.tag : "";
    const name = arma.name + (bonus ? " +" + bonus : "") + eraName;
    const row = stowItem({
      kind: "arma",
      armaId: arma.id,
      bonus,
      name,
      detail: arma.blurb + (bonus ? " · calidad +" + bonus + " al ataque" : " · sin encantamiento, pero útil") +
        (ep.tag ? " · " + ep.tag : ""),
      legendary: bonus >= 20,
    });
    return row;
  }

  function offerEquip(weaponRow, then, storyExtra) {
    const pj = window.ROL_PJ;
    const cur = window.ROL_FICHA.weaponLabel(pj.arma, pj.armaBonus);
    const notable = !!(weaponRow.legendary || (Number(weaponRow.bonus) || 0) >= 10);
    const hallazgo =
      "<p><strong>Hallazgo:</strong> " + weaponRow.name + "</p>" +
      "<p>" + (weaponRow.detail || "") + "</p>" +
      "<p class='mech'>Ahora en la mano: " + cur + " · oro: " + (pj.oro || 0) + "</p>";
    narrate(
      (storyExtra || "") +
      (notable ? notice(weaponRow.legendary ? "reliquia" : "tesoro", hallazgo) : "<div class='loot-card'>" + hallazgo + "</div>")
    );
    setChoices([
      {
        label: "Equipar " + weaponRow.name,
        primary: true,
        fn: () => {
          const res = window.ROL_FICHA.equipItem(pj, weaponRow.id);
          paintHud();
          window.ROL_FICHA.refresh();
          narrate(
            "<p>" + (res.msg || "Equipado.") + "</p>" +
            "<p class='mech'>El cambio cuenta: bonus de arma y, si cambió el tipo, los grados de combate.</p>"
          );
          setChoices([{ label: "Seguir", primary: true, fn: then }]);
        },
      },
      {
        label: "Guardar en el zurrón",
        fn: () => {
          narrate("<p>La guardás. Queda en la <strong>hoja de viaje</strong> (pestaña Ficha), por si más adelante conviene.</p>");
          setChoices([{ label: "Seguir", primary: true, fn: then }]);
        },
      },
    ]);
  }

  function rollArmorLoot(rich, then) {
    if (!XP || !XP.rollArmorFind) return false;
    const arm = XP.rollArmorFind(rich);
    if (!arm) return false;
    stowItem(arm);
    if (then) {
      narrate("<p class='loot-card'><strong>" + arm.name + "</strong><br/>" + arm.detail + "</p>");
    }
    return arm;
  }

  function offerEquipArmor(armorRow, then, storyExtra) {
    const pj = window.ROL_PJ;
    const F = window.ROL_FICHA;
    const aid = armorRow.armorId || armorRow.id;
    const curDb = XP && XP.playerArmorDb ? XP.playerArmorDb(pj) : 0;
    const newDb = armorRow.db != null ? armorRow.db : (XP && XP.armorById ? (XP.armorById(aid).db || 0) : 0);
    const hallazgo =
      "<p><strong>Hallazgo:</strong> " + armorRow.name + "</p>" +
      "<p>" + (armorRow.detail || "") + "</p>" +
      "<p class='mech'>DB actual +" + curDb + " · esta pieza: +" + newDb + " DB</p>";
    narrate(
      (storyExtra || "") +
      (newDb >= 12 ? notice("tesoro", hallazgo) : "<div class='loot-card'>" + hallazgo + "</div>")
    );
    setChoices([
      {
        label: "Equipar " + armorRow.name,
        primary: true,
        fn: () => {
          F.grantArmorType(pj, aid);
          const res = F.selectArmor(pj, aid);
          paintHud();
          F.refresh();
          narrate(
            "<p>" + (res.msg || "Listo.") + "</p>" +
            "<p class='mech'>Queda tildada en la <strong>Ficha → Armadura</strong>. Podés cambiarla ahí cuando quieras.</p>"
          );
          setChoices([{ label: "Seguir", primary: true, fn: then }]);
        },
      },
      {
        label: "Guardar (elegir en la Ficha)",
        fn: () => {
          F.grantArmorType(pj, aid);
          paintHud();
          F.refresh();
          narrate(
            "<p>La pieza queda registrada. Andá a la <strong>Ficha → Armadura</strong> y tildá <strong>" +
            armorRow.name + "</strong> cuando quieras usarla.</p>"
          );
          setChoices([{ label: "Seguir", primary: true, fn: then }]);
        },
      },
    ]);
  }

  function myWeapon(foeArmor, melee) {
    const pj = window.ROL_PJ || {};
    if (!pj.arma && window.COMBATE) pj.arma = K.defaultArma(pj.profesion, pj.raza);
    const w = K.equipped(pj, skillBonus, foeArmor || "cuero", !!melee);
    if (w && window.ALMA && window.ALMA.soulInHand) {
      const live = window.ALMA.soulInHand(pj, pj.arma);
      if (live) w.name = live.name;
    } else if (w && pj.armaNacimiento && pj.arma === pj.armaNacimiento.armaId && pj.armaNacimiento.nombre) {
      w.name = pj.armaNacimiento.nombre;
    }
    return w;
  }

  function armaLine() {
    const w = myWeapon("cuero", false);
    const pj = window.ROL_PJ || {};
    const F = window.ROL_FICHA;
    const pend = S.xpPending ? " · +" + S.xpPending + " PX camino" : "";
    const need = M.xpToNext ? M.xpToNext(pj) : 0;
    const nextLine = need > 0
      ? " · faltan " + need + " al nv." + ((pj.nivel || 1) + 1)
      : (pj.nivel >= 50 ? " · espíritu alto" : " · listo para subir");
    const epithet = (pj.armaNacimiento && pj.arma === pj.armaNacimiento.armaId && !(window.ALMA && window.ALMA.soulInHand && window.ALMA.soulInHand(pj, pj.arma)))
      ? ""
      : (pj.armaEpithet ? " «" + pj.armaEpithet + "»" : "");
    const weaponName = (w ? w.name : "sin arma") + (pj.armaBonus ? " +" + pj.armaBonus : "") + epithet;
    const weaponHtml = F
      ? F.weaponLabelHtml(pj.arma, pj.armaBonus, pj) + (epithet ? " <span class='muted'>" + epithet + "</span>" : "")
      : weaponName;
    const sec = pj.arma2
      ? " · 2ª " + (F ? F.weaponLabelHtml(pj.arma2, pj.arma2Bonus, pj) : pj.arma2)
      : "";
    const armorHtml = F ? F.armorLabelHtml(pj.armorId) : playerArmorLabel();
    const alma = window.ALMA ? window.ALMA.summaryLine(pj) : "";
    const aura = window.ALMA ? window.ALMA.totalAura(pj) : 0;
    const almaBit = aura
      ? " · <span class='equipo-alma'>" + (alma || ("aura " + aura)) + "</span>"
      : "";
    return weaponHtml + sec + " · " + armorHtml + almaBit +
      (window.VALAR_DON && window.VALAR_DON.has(pj)
        ? " · " + window.VALAR_DON.hudChip(pj)
        : "") +
      " · " + (pj.oro || 0) + " oro · nv." + (pj.nivel || 1) +
      " · " + (pj.px || 0) + " PX" + nextLine + pend;
  }

  function defaultState() {
    return {
      km: 0,
      placeId: "hobbiton",
      homeId: "hobbiton",
      visited: ["hobbiton"],
      day: 1,
      hour: 8,
      pace: "andar",
      heading: 1,
      phase: "intro",
      peligro: "inquieto",
      energy: 100,
      hits: null,
      breeRoom: false,
      rumor: false,
      xpPending: 0,
      questsDone: [],
      questActive: null,
      callDone: false,
      callMission: null,
      callStage: 0,
      breeBeats: {},
      yermo: null,
      delve: null,
      shotBoost: 0,
      dbBoost: 0,
      leg: null,
      weather: null,
      omen: null,
      luckyCoin: false,
      rivalMet: 0,
      trainedDone: [],
      spellsBought: [],
      shieldRounds: 0,
      lightHours: 0,
      /* 50 mecánicas — estado */
      hunger: 25,
      badNights: 0,
      secondWindDay: -1,
      weaponWear: 0,
      scar: false,
      ambushBonus: 0,
      scoutBonus: 0,
      guideLegs: 0,
      stashGold: 0,
      debt: 0,
      momentum: 2,
      emptyLoot: 0,
      sessionSeed: null,
      guardUp: 0,
      dog: false,
      bountyId: null,
      bountiesDone: [],
      blessing: 0,
      disease: 0,
      campMode: "normal",
      inspiration: false,
      warCryReady: true,
      aimNext: false,
      mappedShorts: [],
      cookReady: false,
      lastPrayerDay: -1,
      /* obra · 100 ideas */
      season: null,
      worldEvent: null,
      journal: [],
      songs: [],
      achievements: [],
      honor: 50,
      guilt: 0,
      corruption: 0,
      wound: null,
      disarmed: false,
      mountedCombat: false,
      allyRounds: 0,
      wordOfPower: true,
      runesLeft: 2,
      priceMod: 1,
      flood: false,
      eclipse: false,
      fairToday: false,
      notes: [],
      minimalProse: false,
      ngPlus: false,
      maestroMode: false,
      audioOn: false,
      letters: [],
      chapterShown: {},
      ageDays: 0,
      vinculo: null,
      oficio: null,
      weightWarn: false,
      shadowHeat: 0,
      colimbos: null,
    };
  }

  let S = defaultState();
  let pending = null;
  let fight = null;
  let destPending = null;
  let marchBusy = false;
  let titleScreen = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) S = Object.assign(defaultState(), JSON.parse(raw));
    } catch (_) {
      S = defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(LS, JSON.stringify(S));
  }

  function here() {
    return C.atPlace(S.km) || null;
  }

  function lastTown() {
    return C.lastPlace(S.km);
  }

  function markVisited(id) {
    if (!id) return;
    S.visited = S.visited || [];
    if (S.visited.indexOf(id) < 0) S.visited.push(id);
  }

  /** XP de camino: se consolida al llegar a hub/ciudad. */
  function awardXp(n, why) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return;
    S.xpPending = (S.xpPending || 0) + n;
    if (why) log("+" + n + " PX (" + why + ") · pendientes " + S.xpPending);
  }

  function consolidateXp() {
    const pj = window.ROL_PJ;
    if (!pj) return 0;
    const n = S.xpPending || 0;
    if (n > 0) {
      pj.px = (Number(pj.px) || 0) + n;
      S.xpPending = 0;
      savePj();
    }
    return n;
  }

  function neighborsHere() {
    const p = here();
    let out = [];
    if (p && C.neighbors) {
      out = C.neighbors(p.id).map((n) => {
        const dest = n.place;
        const remain = dest ? Math.abs(dest.km - S.km) : n.km;
        return Object.assign({}, n, { km: remain });
      });
    } else {
      const east = C.nextPlace(S.km, 1);
      const west = C.nextPlace(S.km, -1);
      const from = lastTown();
      if (east) {
        const b = C.bearing ? C.bearing(from || { x: 0, y: 50 }, east) : { dir: "este", arrow: "→" };
        out.push({
          place: east,
          km: Math.abs(east.km - S.km),
          label: C.routeLabel ? C.routeLabel(from, east) : ("Hacia " + east.name),
          dir: b.dir,
          arrow: b.arrow,
        });
      }
      if (west) {
        const b = C.bearing ? C.bearing(from || { x: 100, y: 50 }, west) : { dir: "oeste", arrow: "←" };
        out.push({
          place: west,
          km: Math.abs(S.km - west.km),
          label: C.routeLabel ? C.routeLabel(from, west) : ("Hacia " + west.name),
          dir: b.dir,
          arrow: b.arrow,
        });
      }
    }
    const pj = window.ROL_PJ;
    const offered = (p) => {
      if (!p) return false;
      if (window.EPOCAS && window.EPOCAS.placeVisible && !window.EPOCAS.placeVisible(p, pj)) return false;
      if (window.EPOCAS && window.EPOCAS.placeUnlocked && !window.EPOCAS.placeUnlocked(p, pj, S.visited || [])) return false;
      return true;
    };
    if (window.EPOCAS) {
      out = out.filter((n) => offered(n.place));
    }
    return out;
  }

  function kmPer4h() {
    const terrain = C.terrainOf(S.km);
    const row = M.ST9[S.pace] || M.ST9.andar;
    const base = row[terrain] || row.camino;
    return base * (isNight(S.hour) ? M.nightSpeedFactor(window.ROL_PJ, true) : 1);
  }

  function hoursForKm(km) {
    const per = kmPer4h() || 15;
    return Math.max(4, Math.ceil(km / per) * 4);
  }

  function clampHits() {
    const max = maxPv();
    if (S.hits == null) S.hits = max;
    S.hits = Math.max(0, Math.min(max, S.hits));
  }

  function spendEnergy(n) {
    n = Number(n) || 0;
    if (S.energy <= 0 && n > 0) {
      S.hits = Math.max(1, (S.hits || 1) - 1);
    }
    S.energy = Math.max(0, Math.min(100, S.energy - n));
    if (n > 0) {
      S.hunger = Math.min(100, (S.hunger || 0) + Math.max(1, Math.round(n / 4)));
    }
  }

  function restEnergy(n) {
    S.energy = Math.max(0, Math.min(100, S.energy + n));
  }

  function feedHunger(amount) {
    S.hunger = Math.max(0, (S.hunger || 0) - (amount || 35));
  }

  function restHitsFromKit() {
    const pj = window.ROL_PJ;
    if (!pj || !pj.botin) return 0;
    return pj.botin.reduce((n, it) => n + (Number(it.restHits) || 0), 0);
  }

  function campHealAmount(interrupted) {
    const max = maxPv();
    const con = (totals().CON && totals().CON.total) || 0;
    let n = 6 + Math.round(max * (interrupted ? 0.08 : 0.22));
    if (con >= 10) n += 2;
    if (con >= 25) n += 2;
    n += restHitsFromKit();
    if (S.cookReady) {
      n += 5;
      S.cookReady = false;
    }
    if (X && X.campHealBonus) {
      const b = X.campHealBonus(window.ROL_PJ, S.campMode || "normal");
      n = Math.round(n * b.mult) + b.flat;
    }
    if (S.disease) n = Math.round(n * 0.6);
    if (interrupted) n = Math.max(3, Math.round(n * 0.5));
    return Math.max(interrupted ? 3 : 6, n);
  }

  function applyCampHeal(interrupted) {
    const max = maxPv();
    const before = S.hits;
    const gained = campHealAmount(interrupted);
    S.hits = Math.min(max, S.hits + gained);
    return { gained: S.hits - before, now: S.hits, max: max };
  }

  function healItems() {
    const pj = window.ROL_PJ;
    if (!pj || !window.ROL_FICHA) return [];
    window.ROL_FICHA.ensureBotin(pj);
    return pj.botin.filter((it) => it.heal && (it.uses == null || it.uses > 0));
  }

  function useHealItem(item, then) {
    const max = maxPv();
    const heal = Number(item.heal) || 8;
    const before = S.hits;
    S.hits = Math.min(max, S.hits + heal);
    const got = S.hits - before;
    const name = item.name || "objeto";
    if (window.ROL_FICHA && window.ROL_FICHA.consumeStack) {
      window.ROL_FICHA.consumeStack(window.ROL_PJ, item.id);
    } else if (item.uses != null) {
      item.uses -= 1;
      if (item.uses <= 0 && window.ROL_FICHA) window.ROL_FICHA.discardItem(window.ROL_PJ, item.id);
      else savePj();
    }
    paintHud();
    if (window.ROL_FICHA) window.ROL_FICHA.refresh();
    narrate(
      "<p>Usás <strong>" + name + "</strong>. El cuerpo acepta " + got + " PV.</p>" +
      "<p class='mech'>" + S.hits + "/" + max + " PV.</p>"
    );
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
    log("+" + got + " PV · " + (item.name || "curación"));
  }

  function tiredMod() {
    let n = 0;
    if (S.energy < 15) n -= 30;
    else if (S.energy < 35) n -= 15;
    else if (S.energy < 55) n -= 5;
    if ((S.hunger || 0) >= 70) n -= 10;
    if ((S.hunger || 0) >= 90) n -= 10;
    if ((S.badNights || 0) >= 2) n -= 5;
    if ((S.badNights || 0) >= 4) n -= 5;
    if (S.disease) n -= 8;
    if (S.scar) n += 2;
    return n;
  }

  function roadImage() {
    if (fight && fight.foe && fight.foe.image) return fight.foe.image;
    const here = C.atPlace(S.km);
    if (here && here.image) return here.image;
    if (S.km >= 563) return "trollshaws.png";
    if (S.km >= 370) return "amon-sul.png";
    if (isNight(S.hour)) return "camino-noche.png";
    return "camino-dia.png";
  }

  function syncLegState(dest) {
    if (!dest || dest._kmLeft == null || dest._kmLeft <= 0.4) {
      S.leg = null;
      return;
    }
    S.leg = {
      toId: dest.id,
      fromId: dest._fromId || null,
      legKm: dest._legKm,
      kmLeft: dest._kmLeft,
      startKm: dest._startKm,
    };
  }

  function restoreDestPending() {
    if (!S.leg || !S.leg.toId) return;
    const dest = C.placeById(S.leg.toId);
    if (!dest) {
      S.leg = null;
      return;
    }
    dest._legKm = S.leg.legKm;
    dest._kmLeft = S.leg.kmLeft;
    dest._startKm = S.leg.startKm;
    dest._fromId = S.leg.fromId;
    destPending = dest;
  }

  function placeMapPos(p) {
    if (!p) return { x: 50, y: 50 };
    if (window.EPOCAS && window.EPOCAS.displayPos) {
      return window.EPOCAS.displayPos(p, window.ROL_PJ);
    }
    return { x: p.x != null ? p.x : 50, y: p.y != null ? p.y : 50 };
  }

  function placeMapX(p) {
    return placeMapPos(p).x;
  }

  /** Posición del muñeco: el tramo (from→to) manda, no un km suelto que pise otro lugar. */
  function pawnMapPos() {
    const dest = destPending;
    const from = dest && dest._fromId ? C.placeById(dest._fromId) : null;
    const onLeg = !!(dest && dest._kmLeft > 0.4 && from);
    if (onLeg) {
      const leg = Math.max(0.5, dest._legKm || 1);
      const done = Math.max(0, Math.min(1, 1 - dest._kmLeft / leg));
      const a = placeMapPos(from);
      const b = placeMapPos(dest);
      return {
        x: a.x + (b.x - a.x) * done,
        y: a.y + (b.y - a.y) * done,
        from: from,
        to: dest,
        done: done,
        onRoad: true,
      };
    }
    const settled = C.atPlace(S.km);
    const p = settled || (dest && dest._kmLeft <= 0.4 ? dest : null) || lastTown();
    const pos = placeMapPos(p);
    return {
      x: pos.x,
      y: pos.y,
      from: p,
      to: null,
      done: 1,
      onRoad: false,
    };
  }

  function legProgressLine() {
    if (!destPending || destPending._legKm == null || destPending._kmLeft == null) return "";
    const left = Math.max(0, destPending._kmLeft);
    const leg = Math.max(1, destPending._legKm);
    const pct = Math.round(Math.max(0, Math.min(100, (1 - left / leg) * 100)));
    const from = destPending._fromId ? C.placeById(destPending._fromId) : null;
    const fromName = from ? (MAP_SHORT[from.id] || from.name) : "Camino";
    const toName = MAP_SHORT[destPending.id] || destPending.name;
    const per = Math.max(1, kmPer4h());
    const periods = Math.max(1, Math.ceil(left / per));
    return (
      '<div class="map-progress" aria-label="Progreso del tramo">' +
      '<div class="map-progress-labels">' +
      "<strong>" + fromName + " → " + toName + "</strong>" +
      "<span>" + Math.round(left) + " km · ~" + periods + "×4h · " + pct + "%</span>" +
      "</div>" +
      '<div class="map-progress-track"><i style="width:' + pct + '%"></i></div>' +
      "</div>"
    );
  }

  function pawnPortraitSrc() {
    return playerPortraitUrl();
  }

  function paintHud() {
    const hud = $("travelHud");
    if (titleScreen || S.phase === "intro" || S.phase === "needpj") {
      hud.hidden = true;
      return;
    }
    hud.hidden = false;
    if ($("paceSel") && $("paceSel").value !== S.pace) $("paceSel").value = S.pace;
    clampHits();
    const max = maxPv();
    const night = isNight(S.hour);
    $("clockTime").textContent = fmtHour(S.hour);
    $("clockPhase").textContent = "Día " + S.day + " · " + phaseOf(S.hour);
    $("clockFace").className = "clock-face" + (night ? " night" : "");
    $("clockFace").textContent = night ? "☽" : "☀";

    $("enVal").textContent = S.energy;
    $("enBar").style.width = S.energy + "%";
    $("enBar").parentElement.classList.toggle("low", S.energy < 35);
    $("pvVal").textContent = S.hits + " / " + max;
    $("pvBar").style.width = Math.round((S.hits / max) * 100) + "%";
    $("pvBar").parentElement.classList.toggle("low", S.hits < max * 0.4);

    const settled = C.atPlace(S.km);
    const cur = here();
    if (destPending && destPending._kmLeft > 0.4) {
      const left = Math.round(destPending._kmLeft);
      $("hudWhere").textContent =
        "En camino → " + (MAP_SHORT[destPending.id] || destPending.name) + " · " + left + " km";
    } else if (!settled) {
      const prev = C.lastPlace(S.km);
      const next = C.nextPlace(S.km, 1);
      $("hudWhere").textContent =
        "Camino · entre " + (MAP_SHORT[prev.id] || prev.name) +
        (next ? (" y " + (MAP_SHORT[next.id] || next.name)) : "");
    } else {
      $("hudWhere").textContent = settled.name;
    }
    const storyEl = $("hudStory");
    if (storyEl && XP && XP.storyStatus) {
      const st = XP.storyStatus(S);
      storyEl.textContent = st.hud || "";
      storyEl.hidden = !st.hud;
    }
    $("hudMeta").innerHTML =
      armaLine() +
      (S.weather && S.weather.name ? " · " + S.weather.name : "") +
      ((S.hunger || 0) >= 60 ? " · hambre" : "") +
      (S.wound ? " · herido" : "") +
      (tiredMod() < 0 ? " · cansancio" : "") +
      (window.ROL_PJ && window.ROL_PJ.pet
        ? " · <span class='fight-pet'>" + window.ROL_PJ.pet.name + " nv." + (window.ROL_PJ.pet.nivel || 1) + "</span>"
        : "");

    if (J) {
      J.ensureMomentum(S);
      const pj = window.ROL_PJ;
      const bits = [];
      bits.push("Ímpetu " + S.momentum + "/10");
      if (pj) bits.push("nv." + (pj.nivel || 1));
      if (fight && fight.foe) {
        bits.push((G && G.vsYouLabel) ? G.vsYouLabel(fight.foe, pj) : J.threatLabel(fight.foe));
        if (fight.queue && fight.queue.length) bits.push("+" + fight.queue.length);
      }
      if (G && G.shadowHud) {
        const sh = G.shadowHud(S);
        if (sh) bits.push(sh);
      }
      if (M.canLevelUp && pj && M.canLevelUp(pj)) bits.push("LISTO NIVEL");
      const extra = $("hudExtra");
      if (extra) extra.textContent = bits.filter(Boolean).join(" · ");
      const tipEl = $("hudTip");
      if (tipEl && !tipEl.dataset.locked) {
        tipEl.textContent = "";
      }
    }

    if (S.delve && !marchBusy && !(destPending && destPending._kmLeft > 0.4)) {
      paintDelveMap();
    } else {
      const mapEl = $("roadMap");
      if (mapEl) {
        mapEl.classList.remove("is-delve");
        mapEl.style.removeProperty("--delve-bg");
      }
      paintMap();
    }
  }

  function delveHistoryOf(pj, siteId) {
    if (!pj) return { cleared: {}, looted: {} };
    if (!pj.delveHistory) pj.delveHistory = {};
    if (!pj.delveHistory[siteId]) pj.delveHistory[siteId] = { cleared: {}, looted: {} };
    return pj.delveHistory[siteId];
  }

  function markDelvePersist(siteId, roomId, flags) {
    const pj = window.ROL_PJ;
    if (!pj || !siteId || !roomId) return;
    const h = delveHistoryOf(pj, siteId);
    if (flags && flags.cleared) h.cleared[roomId] = true;
    if (flags && flags.looted) h.looted[roomId] = true;
    savePj();
  }

  function paintDelveMap() {
    const el = $("roadMap");
    if (!el || !S.delve || !DV) return;
    const site = DV.get(S.delve.id);
    if (!site || !site.rooms) return;
    const pj = window.ROL_PJ;
    const hist = delveHistoryOf(pj, S.delve.id);
    const cleared = Object.assign({}, hist.cleared, S.delve.cleared || {});
    const looted = Object.assign({}, hist.looted, S.delve.looted || {});
    const cur = S.delve.roomId;
    const layout = DV.layoutFor ? DV.layoutFor(site) : {};
    const edges = DV.edgesForMap ? DV.edgesForMap(site, layout) : [];
    let svgEdges = "";
    edges.forEach((e) => {
      svgEdges +=
        '<line class="delve-edge" x1="' + e.x1 + '" y1="' + e.y1 + '" x2="' + e.x2 + '" y2="' + e.y2 + '"/>';
    });
    let nodes = "";
    site.rooms.forEach((r, i) => {
      const p = layout[r.id] || { x: 50, y: 50 };
      let cls = "delve-node";
      if (r.id === cur) cls += " here";
      else if (cleared[r.id]) cls += " done";
      if (looted[r.id]) cls += " looted";
      if (r.hidden) cls += " secret";
      if (r.boss) cls += " boss";
      const anchor = p.y > 78 ? "up" : (p.x < 22 ? "right" : (p.x > 78 ? "left" : (i % 2 ? "up" : "down")));
      const label = r.boss ? "☠ " + r.name : r.name;
      nodes +=
        '<div class="' + cls + '" data-anchor="' + anchor + '" style="left:' + p.x + '%;top:' + p.y + '%" title="' + r.name + '">' +
        '<span class="delve-node-dot"></span>' +
        '<span class="delve-node-name">' + label + "</span></div>";
    });
    el.classList.add("is-delve");
    el.classList.remove("map-follow", "is-leg");
    if (site.image) el.style.setProperty("--delve-bg", "url('assets/" + site.image + "')");
    else el.style.removeProperty("--delve-bg");
    const tall = site.rooms.length > 10 ? " tall" : "";
    el.innerHTML =
      '<div class="delve-map-wrap">' +
      '<p class="delve-map-title">' + (site.title || "Exploración") + "</p>" +
      '<div class="delve-map-graph' + tall + '">' +
      '<svg class="delve-map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + svgEdges + "</svg>" +
      nodes + "</div>" +
      '<p class="delve-map-legend"><span class="done">■</span> visitada · <span class="here">●</span> acá · <span class="boss">☠</span> jefe · <span class="secret">?</span> secreta</p>' +
      "</div>";
  }

  const MAP_SHORT = {
    hobbiton: "Hobbiton",
    frogmorton: "Frogmorton",
    brandivino: "Brandivino",
    bree: "Bree",
    "posada-abandonada": "Posada",
    "amon-sul": "Amon Sûl",
    "ultimo-puente": "Último Puente",
    "vado-bruinen": "Bruinen",
    rivendel: "Rivendel",
    "michel-delving": "Michel Delving",
    fornost: "Fornost",
    tharbad: "Tharbad",
    "paso-alto": "Paso Alto",
    "casa-beorn": "Beorn",
    "puertas-moria": "Moria",
    fangorn: "Fangorn",
    "abismo-helm": "Abismo de Helm",
    osgiliath: "Osgiliath",
    dale: "Dale",
    "puertos-grises": "Puertos Grises",
    caradhras: "Caradhras",
    "dol-guldur": "Dol Guldur",
    gundabad: "Gundabad",
    "bosque-verde": "Bosque Verde",
    lothlorien: "Lórien",
    edoras: "Edoras",
    isengard: "Isengard",
    "minas-tirith": "Minas Tirith",
    erebor: "Erebor",
    "ciudad-lago": "Ciudad del Lago",
    "minas-morgul": "Morgul",
    morannon: "Morannon",
    "barad-dur-vista": "Barad-dûr",
    "rhun-camp": "Rhûn",
    gondolin: "Gondolin",
    menegroth: "Menegroth",
    nargothrond: "Nargothrond",
    angband: "Angband",
    hithlum: "Hithlum",
    falas: "Falas",
    brethil: "Brethil",
    "ered-luin-puerta": "Ered Luin",
    eregion: "Eregion",
    lindon: "Lindon",
  };

  function mapCam(pawn) {
    return {
      x: Math.max(2, Math.min(98, Number(pawn.x) || 50)),
      y: Math.max(2, Math.min(98, Number(pawn.y) || 50)),
    };
  }

  function applyMapCam(canvas, pawn) {
    if (!canvas) return;
    const cam = mapCam(pawn);
    canvas.style.setProperty("--cam-x", cam.x.toFixed(1));
    canvas.style.setProperty("--cam-y", cam.y.toFixed(1));
  }

  const MAP_AR_FALLBACK = 1024 / 763;

  function mapAspect(plane) {
    if (!plane) return MAP_AR_FALLBACK;
    const img = plane.querySelector(".map-plane-img");
    const west = plane.classList.contains("map-era-west");
    const nw = img && img.naturalWidth;
    const nh = img && img.naturalHeight;
    if (nw > 8 && nh > 8) return west ? (nw / 2) / nh : nw / nh;
    return MAP_AR_FALLBACK;
  }

  function mapZoomNow(_onRoad, canvas, plane) {
    const extra = window.EPOCAS && window.EPOCAS.mapZoom
      ? window.EPOCAS.mapZoom(false) : 1.52;
    const cw = (canvas && canvas.clientWidth) || 1;
    const ch = (canvas && canvas.clientHeight) || 1;
    const ar = mapAspect(plane);
    const cover = Math.max(1, (ch * ar) / cw);
    return cover * extra;
  }

  let mapCamState = { left: null, top: null, z: 0, pw: 0, ph: 0, cw: 0, ch: 0 };

  function clampMapPan(left, top, cw, ch, pw, ph) {
    if (pw >= cw) left = Math.min(0, Math.max(cw - pw, left));
    else left = (cw - pw) / 2;
    if (ph >= ch) top = Math.min(0, Math.max(ch - ph, top));
    else top = (ch - ph) / 2;
    return { left: left, top: top };
  }

  function applyMapFrame(el, pawn, snap) {
    const canvas = el && el.querySelector(".map-canvas");
    const plane = el && el.querySelector(".map-plane");
    if (!canvas || !plane || !pawn) return;
    const z = mapZoomNow(false, canvas, plane);
    plane.style.setProperty("--z", z.toFixed(3));
    plane.style.setProperty("--gx", pawn.x.toFixed(2));
    plane.style.setProperty("--gy", pawn.y.toFixed(2));
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw < 8 || ch < 8) return;
    const pw = z * cw;
    const ph = pw / mapAspect(plane);
    const want = clampMapPan(
      cw / 2 - (pawn.x / 100) * pw,
      ch / 2 - (pawn.y / 100) * ph,
      cw, ch, pw, ph
    );
    let left = mapCamState.left;
    let top = mapCamState.top;
    if (left == null || top == null) {
      left = want.left;
      top = want.top;
    } else {
      if (mapCamState.cw > 8 && Math.abs(mapCamState.cw - cw) > 2) {
        left += (cw - mapCamState.cw) / 2;
      }
      if (mapCamState.ch > 8 && Math.abs(mapCamState.ch - ch) > 2) {
        top += (ch - mapCamState.ch) / 2;
      }
      const sx = left + (pawn.x / 100) * pw;
      const sy = top + (pawn.y / 100) * ph;
      const mx = Math.max(48, cw * 0.22);
      const my = Math.max(48, ch * 0.22);
      if (sx < mx) left += mx - sx;
      else if (sx > cw - mx) left -= sx - (cw - mx);
      if (sy < my) top += my - sy;
      else if (sy > ch - my) top -= sy - (ch - my);
      const held = clampMapPan(left, top, cw, ch, pw, ph);
      left = held.left;
      top = held.top;
    }
    left = Math.round(left);
    top = Math.round(top);
    const cssW = Math.round(pw) + "px";
    const cssH = Math.round(ph) + "px";
    if (plane.style.width !== cssW) plane.style.width = cssW;
    if (plane.style.height !== cssH) plane.style.height = cssH;
    if (snap) plane.classList.add("no-trans");
    plane.style.left = left + "px";
    plane.style.top = top + "px";
    mapCamState = { left: left, top: top, z: z, pw: pw, ph: ph, cw: cw, ch: ch };
    if (snap) {
      requestAnimationFrame(function () {
        const live = el.querySelector(".map-plane");
        if (live) live.classList.remove("no-trans");
      });
    }
  }

  let mapResizeObs = null;
  let mapResizeBox = { w: 0, h: 0 };
  function watchMapFrame(el) {
    if (!el || mapResizeObs) return;
    mapResizeObs = new ResizeObserver(function () {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (Math.abs(w - mapResizeBox.w) < 3 && Math.abs(h - mapResizeBox.h) < 3) return;
      mapResizeBox = { w: w, h: h };
      applyMapFrame(el, pawnMapPos(), true);
    });
    mapResizeObs.observe(el);
  }

  function syncMapFollow(el, pawn) {
    const pawnEl = el.querySelector(".map-pawn");
    el.classList.toggle("is-leg", !!(destPending && destPending._kmLeft > 0.4));
    el.classList.toggle("map-follow", !!pawn.onRoad);
    applyMapFrame(el, pawn);
    if (pawnEl) {
      pawnEl.style.left = pawn.x.toFixed(2) + "%";
      pawnEl.style.top = pawn.y.toFixed(2) + "%";
      pawnEl.classList.toggle("walking", !!pawn.onRoad);
      pawnEl.classList.toggle("parked", !pawn.onRoad);
    }
    if (!destPending || destPending._legKm == null) return;
    const left = Math.max(0, destPending._kmLeft);
    const leg = Math.max(1, destPending._legKm);
    const pct = Math.round(Math.max(0, Math.min(100, (1 - left / leg) * 100)));
    const per = Math.max(1, kmPer4h());
    const periods = Math.max(1, Math.ceil(left / per));
    const lab = el.querySelector(".map-progress-labels span");
    const bar = el.querySelector(".map-progress-track i");
    if (lab) lab.textContent = Math.round(left) + " km · ~" + periods + "×4h · " + pct + "%";
    if (bar) bar.style.width = pct + "%";
  }

  function paintMap() {
    const el = $("roadMap");
    if (!el) return;
    const pawn = pawnMapPos();
    const settled = C.atPlace(S.km);
    const cur = here();
    const neigh = neighborsHere();
    const neighIds = neigh.map((n) => n.place.id);
    const visited = S.visited || [];
    const canNav = !fight && !destPending && (S.phase === "travel" || S.phase === "place") && !pending;
    const legFromId = destPending && destPending._fromId;
    const legToId = destPending && destPending.id;

    const pj = window.ROL_PJ;
    const eraVis = (p) => {
      if (window.EPOCAS && window.EPOCAS.placeVisible && !window.EPOCAS.placeVisible(p, pj)) return false;
      if (window.EPOCAS && window.EPOCAS.placeUnlocked && !window.EPOCAS.placeUnlocked(p, pj, visited)) return false;
      return true;
    };

    const show = C.PLACES.filter((p) => {
      if (!eraVis(p)) return false;
      if (settled && p.id === settled.id) return true;
      if (cur && p.id === cur.id) return true;
      if (neighIds.indexOf(p.id) >= 0) return true;
      if (visited.indexOf(p.id) >= 0) return true;
      if (legFromId && p.id === legFromId) return true;
      if (legToId && p.id === legToId) return true;
      if (pawn.from && p.id === pawn.from.id) return true;
      if (pawn.to && p.id === pawn.to.id) return true;
      return false;
    });

    function placeName(p) {
      return MAP_SHORT[p.id] || p.name;
    }

    let lines = "";
    show.forEach((p) => {
      (p.links || []).forEach((l) => {
        const q = C.placeById(l.id);
        if (!q || !show.some((s) => s.id === q.id)) return;
        if (!eraVis(q)) return;
        if (p.id > q.id) return;
        const posP = placeMapPos(p);
        const posQ = placeMapPos(q);
        const x1 = posP.x;
        const y1 = posP.y;
        const x2 = posQ.x;
        const y2 = posQ.y;
        const onLeg =
          (legFromId && legToId &&
            ((p.id === legFromId && q.id === legToId) || (q.id === legFromId && p.id === legToId))) ||
          (pawn.onRoad && pawn.from && pawn.to &&
            ((p.id === pawn.from.id && q.id === pawn.to.id) || (q.id === pawn.from.id && p.id === pawn.to.id)));
        const hot = !onLeg && settled && (
          (p.id === settled.id && neighIds.indexOf(q.id) >= 0) ||
          (q.id === settled.id && neighIds.indexOf(p.id) >= 0)
        );
        lines +=
          '<svg class="map-edge' + (onLeg ? " active-leg" : hot ? " hot" : "") +
          '" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
          '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" /></svg>';
      });
    });

    const nodes = show.map((p) => {
      const pos = placeMapPos(p);
      const x = pos.x;
      const y = pos.y;
      const on = settled && settled.id === p.id && !pawn.onRoad;
      const goal = legToId && p.id === legToId;
      const origin = legFromId && p.id === legFromId;
      const adj = neighIds.indexOf(p.id) >= 0;
      const seen = visited.indexOf(p.id) >= 0;
      let cls = "map-node";
      if (on) cls += " here";
      else if (goal) cls += " goal";
      else if (origin) cls += " origin";
      else if (adj && canNav) cls += " go";
      else if (seen) cls += " past";
      else cls += " ahead";
      if (p.hub) cls += " hub";
      if (y < 40) cls += " lab-below";
      else cls += " lab-above";
      const tip = on
        ? p.name + " · estás aquí"
        : goal
          ? "Destino · " + p.name
          : adj
            ? "Partir hacia " + p.name
            : p.name;
      return (
        '<button type="button" class="' + cls + '" data-place="' + p.id + '"' +
        ' style="left:' + x + '%;top:' + y + '%" title="' + tip + '"' +
        (canNav && (on || adj) ? "" : on ? "" : " disabled") + ">" +
        '<span class="map-dot"></span>' +
        '<span class="map-lab">' + placeName(p) + "</span>" +
        "</button>"
      );
    }).join("");

    const pawnHtml =
      '<div class="map-pawn' + (pawn.onRoad ? " walking" : " parked") +
      '" style="left:' + pawn.x.toFixed(2) + "%;top:" + pawn.y.toFixed(2) + '%" title="' +
      pjName() + '">' +
      '<div class="map-pawn-fig"><img src="' + pawnPortraitSrc() + '" alt="" draggable="false" /></div>' +
      '<div class="map-pawn-base" aria-hidden="true"></div>' +
      "</div>";

    let sides = "";
    if (settled && settled.sides && canNav) {
      settled.sides.forEach((s) => {
        sides +=
          '<button type="button" class="map-chip side" data-side="' + s.id + '" data-place="' + settled.id + '"' +
          ' title="' + s.name + '">Desvío · ' + s.name + "</button>";
      });
    }

    const chips = canNav
      ? neigh.map((n) => {
          const bearing = n.dir && n.dir !== "hacia" ? ("Al " + n.dir) : "Hacia";
          return (
            '<button type="button" class="map-chip" data-place="' + n.place.id + '" title="' + n.label + '">' +
            '<span class="map-chip-arrow">' + (n.arrow || "→") + "</span>" +
            '<span class="map-chip-text"><em>' + bearing + "</em>" + n.place.name + "</span>" +
            "</button>"
          );
        }).join("") + sides
      : (destPending
        ? '<span class="map-legs-empty">En marcha · el muñeco avanza con cada periodo (Master)</span>'
        : "");

    el.classList.toggle("is-leg", !!(destPending && destPending._kmLeft > 0.4));
    el.classList.toggle("map-follow", !!pawn.onRoad);
    const eraSide = window.EPOCAS && window.EPOCAS.eraSide
      ? window.EPOCAS.eraSide(pj) : "east";
    const eraLab = window.EPOCAS ? window.EPOCAS.label(pj && pj.epoca) : "";
    const mapSrc = eraSide === "west"
      ? "assets/mapa-combined.png?v=2"
      : "assets/mapa-tierramedia.png?v=1";
    const structKey = [
      eraSide,
      mapSrc,
      show.map((p) => p.id).join(","),
      canNav ? "1" : "0",
      pawn.onRoad ? "1" : "0",
      (legFromId || "") + ">" + (legToId || ""),
      (settled && settled.id) || "",
    ].join("|");
    if (el.querySelector(".map-plane") && el.dataset.mapKey === structKey) {
      syncMapFollow(el, pawn);
      return;
    }
    el.dataset.mapKey = structKey;
    mapCamState = { left: null, top: null, z: 0, pw: 0, ph: 0, cw: 0, ch: 0 };
    el.innerHTML =
      legProgressLine() +
      (eraLab ? '<p class="map-era-label">Época · ' + eraLab + "</p>" : "") +
      '<div class="map-canvas">' +
      '<div class="map-plane map-era-' + eraSide +
      '" style="--gx:' + pawn.x.toFixed(2) + ";--gy:" + pawn.y.toFixed(2) + '">' +
      '<img class="map-plane-img" src="' + mapSrc + '" alt="" />' +
      lines + nodes + pawnHtml +
      "</div>" +
      '<div class="map-compass" title="Norte arriba"><span>N</span></div>' +
      "</div>" +
      '<div class="map-legs">' +
      (chips || '<span class="map-legs-empty">' +
        (canNav ? "Sin salidas desde acá" : "El mapa espera") +
        "</span>") +
      "</div>";

    el.onclick = (e) => {
      const btn = e.target.closest("[data-place], [data-side]");
      if (!btn || btn.disabled) return;
      onMapClick(btn.dataset.place, btn.dataset.side || null);
    };
    watchMapFrame(el);
    const img = el.querySelector(".map-plane-img");
    const frame = () => applyMapFrame(el, pawnMapPos(), true);
    if (img && !img.complete) img.addEventListener("load", frame, { once: true });
    requestAnimationFrame(frame);
  }

  function onMapClick(placeId, sideId) {
    if (fight || S.phase === "combat") {
      log("Ahora no: hay pelea.");
      return;
    }
    if (pending) {
      log("Primero la tirada pendiente.");
      return;
    }
    if (S.phase !== "travel" && S.phase !== "place") {
      log("El mapa espera el camino.");
      return;
    }
    if (sideId) {
      clearPending();
      enterSide(sideId);
      return;
    }
    const dest = C.placeById(placeId);
    if (!dest) return;
    const cur = here();
    if (cur && cur.id === dest.id) {
      clearPending();
      enterPlace(cur);
      return;
    }
    const link = neighborsHere().find((n) => n.place.id === dest.id);
    if (link) {
      clearPending();
      proposeLeg(dest, dest.km >= S.km ? 1 : -1, link.km, link);
      return;
    }
    log("No hay camino directo. Andá hito a hito.");
  }

  function clearPending() {
    pending = null;
    const btn = $("rollDice");
    btn.disabled = true;
    btn.classList.remove("primary", "pulse");
    btn.textContent = "Elegí una acción";
  }

  function askRoll(label, handler, open) {
    pending = { label, handler, open: !!open };
    const btn = $("rollDice");
    btn.disabled = false;
    btn.classList.add("primary", "pulse");
    btn.textContent = "Tirar · " + label;
    log("Sin tirada, no avanza. 2d10" + (open ? " abierta (96+ suma, 01–05 resta)." : "."));
  }

  function setChoices(items) {
    $("choices").innerHTML = items.map((c, i) =>
      '<button type="button" data-i="' + i + '"' + (c.primary ? ' class="primary"' : "") + ">" + c.label + "</button>"
    ).join("");
    $("choices").onclick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const item = items[Number(btn.dataset.i)];
      if (!item) return;
      if (item.ask) {
        Array.from($("choices").querySelectorAll("button")).forEach((b) => b.classList.remove("waiting"));
        btn.classList.add("waiting");
        askRoll(item.ask, item.fn, item.open);
        return;
      }
      clearPending();
      item.fn();
    };
  }

  function fireDice() {
    if (!pending) return;
    const roll = pending.open ? M.rollOpen() : M.rollD100();
    showDie(roll);
    const fn = pending.handler;
    clearPending();
    if (S.luckyCoin && roll.value <= 22) {
      narrate(
        ($("storyText").innerHTML || "") +
        "<p class='mech'>La moneda del barro pesa en el bolsillo. Esta tirada fue " + roll.value + ".</p>"
      );
      setChoices([
        { label: "Aceptar " + roll.value, primary: true, fn: () => fn(roll) },
        { label: "Gastar la moneda · tirar otra vez", fn: () => {
          S.luckyCoin = false;
          saveState();
          const r2 = M.rollOpen();
          showDie(r2);
          fn(r2);
        } },
      ]);
      return;
    }
    fn(roll);
  }

  function avoidanceMod() {
    let n = 50;
    n += M.ST9_AVOID_PACE[S.pace] || 0;
    n += tiredMod();
    if (S.weather && S.weather.avoid) n += S.weather.avoid;
    if (S.scoutBonus) n += S.scoutBonus;
    if (S.guideLegs > 0) n += 15;
    if (S.dog) n += 8;
    if (S.campMode === "vigilia") n += 10;
    if (S.campMode === "ruidosa") n -= 12;
    if (O) n += O.personalBonus(window.ROL_PJ, "avoid");
    if (S.worldEvent && S.worldEvent.avoid) n += S.worldEvent.avoid;
    const season = O && O.seasonOf(S.day);
    if (season && season.avoid) n += season.avoid;
    return n;
  }

  function activityMod(km, night) {
    const terrain = C.terrainOf(km);
    let n = M.ST9_ACTIVITY[terrain] || 0;
    n += (PELIGRO[S.peligro] || PELIGRO.inquieto).act;
    if (night) n -= 50;
    if (night && C.nocturnal(km)) n += 30;
    if (S.weather && S.weather.act) n += S.weather.act;
    if (night && G && G.moonPhase) {
      n += G.moonPhase(S.day).nightAct || 0;
    }
    if (S.lightHours > 0 && night) n -= 20;
    return n;
  }

  function advanceTime(hours) {
    S.hour += hours;
    if (S.lightHours > 0) S.lightHours = Math.max(0, S.lightHours - hours);
    while (S.hour >= 24) {
      S.hour -= 24;
      S.day += 1;
    }
  }

  function ensureWeather() {
    if (!G) return null;
    if (!S.weather || !S.weather.id) S.weather = G.rollWeather();
    return S.weather;
  }

  function refreshWeather() {
    if (!G) return null;
    S.weather = G.rollWeather();
    return S.weather;
  }

  function fameOf(placeId) {
    const pj = window.ROL_PJ;
    if (!pj || !pj.fame) return 0;
    return Number(pj.fame[placeId]) || 0;
  }

  function addFame(placeId, n) {
    const pj = window.ROL_PJ;
    if (!pj || !placeId) return;
    pj.fame = pj.fame || {};
    pj.fame[placeId] = Math.min(5, (Number(pj.fame[placeId]) || 0) + (n || 1));
    savePj();
  }

  function shopDiscount(place) {
    const f = fameOf(place && place.id);
    if (f >= 3) return 0.15;
    if (f >= 1) return 0.08;
    return 0;
  }

  function consumeOmen(skillId) {
    if (!S.omen) return;
    if (S.omen.skill && skillId && S.omen.skill !== skillId) return;
    S.omen = null;
    saveState();
  }

  /* ——— viaje: ST-9 / §5.24 — encuentro cada 4 h (Master); jornada ~4 periodos ——— */
  const MARCH_PERIODS_PER_DAY = 4;

  function periodsForKm(km) {
    return Math.max(1, Math.ceil(hoursForKm(km) / 4));
  }

  function ensureLegMeta(dest) {
    if (!dest) return;
    if (dest._legKm == null || dest._kmLeft == null) {
      const origin = C.atPlace(S.km) || lastTown();
      dest._kmLeft = Math.abs(dest.km - S.km);
      dest._startKm = origin ? origin.km : S.km;
      dest._legKm = origin ? Math.max(dest._kmLeft, Math.abs(dest.km - origin.km)) : dest._kmLeft;
      dest._fromId = origin ? origin.id : dest._fromId;
    }
  }

  /** Evitación + actividad: solo Master. El jugador no ve estos dados. */
  function masterEncounterCheck(densKm, night) {
    const avoTotal = M.rollOpen().value + avoidanceMod();
    const actTotal = M.rollOpen().value + activityMod(densKm, night);
    const density = C.densityOf(densKm);
    const diff = actTotal - avoTotal;
    let code = M.st10Lookup(diff, density);
    const region = (C.regionOf && C.regionOf(densKm)) || "yermo";
    if (!code && G && G.hunterChance) {
      const ch = G.hunterChance(S);
      const z = G.zonePressure ? G.zonePressure(region, S, window.ROL_PJ) : null;
      const mul = z && z.interesting ? 0.72 : 0.2;
      if (ch > 0 && Math.random() < ch * mul) {
        return { avoTotal, actTotal, diff, density, code: "h", hunt: true, region: region };
      }
    }
    return { avoTotal, actTotal, diff, density, code, region: region };
  }

  function travelChoices() {
    restoreDestPending();
    const cur = here();
    const items = [];
    if (destPending && destPending._kmLeft > 0.4) {
      items.push({
        label: "Seguir hacia " + destPending.name + " · " + Math.round(destPending._kmLeft) + " km",
        primary: true,
        fn: () => offerContinueLeg(destPending),
      });
    }
    if (cur) {
      items.push({ label: "Quedarse en " + cur.name, fn: () => enterPlace(cur) });
    }
    neighborsHere().forEach((n, i) => {
      if (destPending && destPending.id === n.place.id) return;
      const h = hoursForKm(n.km);
      const periods = periodsForKm(n.km);
      items.push({
        label: (n.arrow || "") + " " + (n.label || ("Hacia " + n.place.name)) + " · ~" + h + " h · " + periods + "×4h",
        primary: i === 0 && !(destPending && destPending._kmLeft > 0.4),
        fn: () => proposeLeg(n.place, n.place.km >= S.km ? 1 : -1, n.km, n),
      });
    });
    if (cur && cur.sides) {
      cur.sides.forEach((s) => {
        items.push({ label: "Desvío · " + s.name, fn: () => enterSide(s.id) });
      });
    }
    items.push({ label: "Acampar", fn: proposeCamp });
    items.push({
      label: "Descanso corto (1 h)",
      fn: () => mechShortRest(() => {
        restoreDestPending();
        if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
        else renderRoad();
      }),
    });
    if ((S.hunger || 0) >= 35) {
      items.push({
        label: "Comer provisiones",
        fn: () => mechEat(() => {
          restoreDestPending();
          if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
          else renderRoad();
        }),
      });
    }
    if (S.energy < 50 && S.secondWindDay !== S.day) {
      items.push({
        label: "Segundo aliento",
        fn: () => mechSecondWind(() => renderRoad()),
      });
    }
    items.push({
      label: "Explorar adelante",
      fn: () => mechScout(() => {
        restoreDestPending();
        if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
        else renderRoad();
      }),
    });
    if (isNight(S.hour)) {
      items.push({
        label: "Encender luz",
        fn: () => mechTorch(() => renderRoad()),
      });
    }
    items.push({
      label: "Orar / meditar",
      fn: () => mechPray(() => renderRoad()),
    });
    items.push({
      label: "Abrir bitácora",
      fn: () => {
        const j = (S.journal || []).slice(-6);
        narrate("<p><strong>Bitácora</strong></p>" + (j.length
          ? j.map((x) => "<p class='mech'>Día " + x.day + " · " + x.line + "</p>").join("")
          : "<p class='note'>El cuaderno espera la primera línea.</p>") +
          (O && S.worldEvent ? "<p class='mech'>Mundo: " + S.worldEvent.name + "</p>" : "") +
          (O ? "<p class='mech'>" + O.teYearLabel(S.day) + "</p>" : ""));
        setChoices([
          { label: "Exportar crónica", fn: obraExportChronicle },
          { label: "Código de mesa", fn: obraShareCode },
          { label: "Seguir", primary: true, fn: () => renderRoad() },
        ]);
      },
    });
    if (Math.random() < 0.35) {
      items.push({
        label: S.dog ? "Despedir al can" : "Llamar a un perro de camino (5 oro)",
        fn: () => mechDog(() => renderRoad()),
      });
    }
    if (P && P.gesto && Math.random() < 0.4) {
      const g = P.gesto();
      items.push({
        label: g.label,
        fn: () => doGesto(g, () => {
          restoreDestPending();
          if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
          else if (C.atPlace(S.km)) enterPlace(C.atPlace(S.km));
          else renderRoad();
        }),
      });
    }
    if (S.hits < maxPv()) {
      healItems().forEach((it) => {
        const lab = window.ROL_FICHA && window.ROL_FICHA.itemLabel
          ? window.ROL_FICHA.itemLabel(it)
          : it.name;
        items.push({
          label: "Usar " + lab + " (+" + it.heal + " PV)",
          fn: () => useHealItem(it, () => {
            restoreDestPending();
            if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
            else renderRoad();
          }),
        });
      });
    }
    return items;
  }

  function offerContinueLeg(dest) {
    if (!dest) return renderRoad();
    destPending = dest;
    syncLegState(dest);
    S.phase = "travel";
    const per = Math.max(1, kmPer4h());
    const leftKm = Math.max(0, dest._kmLeft);
    const left = Math.max(1, Math.ceil(leftKm / per));
    setScene(roadImage(), dest.caption);
    setTitle("Camino · hacia " + dest.name);
    narrate(
      "<p>El tramo sigue. Quedan ~" + Math.round(leftKm) +
      " km hacia " + dest.name + " — unos <strong>" + left + " periodos de 4 h</strong> (Master).</p>" +
      "<p>Cada día de marcha avanza hasta 4 periodos. El muñeco se mueve en el mapa; vos no tirás el encuentro.</p>" +
      brush("camino", 0.7) +
      eye()
    );
    setChoices([
      { label: "Día de marcha", primary: true, fn: startMarchDay },
      { label: "Explorar adelante", fn: () => mechScout(() => offerContinueLeg(dest)) },
      { label: "Acampar aquí", fn: proposeCamp },
    ]);
    log("Quedan " + Math.round(leftKm) + " km · " + left + "×4h (Master)");
    paintHud();
    saveState();
  }

  function proposeLeg(dest, heading, legKm, route) {
    restoreDestPending();
    if (destPending && destPending.id === dest.id && destPending._kmLeft > 0.4) {
      offerContinueLeg(destPending);
      return;
    }
    if (S.energy < 15) {
      setTitle("El cuerpo no da");
      narrate(
        "<p>Las piernas pesan como si el camino se hubiera metido en los huesos. Sin descanso, el siguiente tramo es una apuesta contra vos mismo.</p>" +
        "<p>Podés forzar —constitución, y duele igual— o plantar el campo y dejar que la noche decida.</p>"
      );
      setChoices([
        { label: "Forzar (CON)", ask: "Forzar marcha", open: true, fn: (r) => {
          const t = r.value + (totals().CON.total || 0);
          const band = M.mt2(t);
          if (!band.ok) {
            narrate("<p>" + band.label + " (" + t + "). Te sentás. No hay camino hoy.</p>");
            setChoices([{ label: "Acampar", primary: true, fn: proposeCamp }]);
            return;
          }
          awardXp(50, "forzar marcha");
          proposeLeg(dest, heading, legKm, route);
        } },
        { label: "Acampar", primary: true, fn: proposeCamp },
      ]);
      return;
    }
    S.heading = heading;
    destPending = dest;
    const origin = C.atPlace(S.km) || lastTown();
    const remain = Math.max(0.5, Math.abs(dest.km - S.km));
    const full = origin ? Math.max(remain, Math.abs(dest.km - origin.km)) : remain;
    dest._fromId = origin ? origin.id : null;
    dest._startKm = origin ? origin.km : S.km;
    dest._legKm = full;
    dest._kmLeft = remain;
    syncLegState(dest);
    const cur = origin;
    const phrase = route && route.label
      ? route.label
      : (C.routeLabel ? C.routeLabel(cur, dest) : ("Hacia " + dest.name));
    const arrow = (route && route.arrow) || (C.bearing ? C.bearing(cur, dest).arrow : "→");
    const hours = hoursForKm(remain);
    const periods = periodsForKm(remain);
    const days = Math.max(1, Math.ceil(periods / MARCH_PERIODS_PER_DAY));
    const already = full - remain;
    setScene(isNight(S.hour) ? "camino-noche.png" : "camino-dia.png", dest.caption);
    setTitle(arrow + " " + phrase);
    const wait = days > 1
      ? "Hay días de camino. El básico mide el peligro cada cuatro horas (§5.24): unas <strong>4 tiradas por jornada</strong>, las tira el Master — vos no las ves."
      : "El ST-9 cuenta periodos de 4 h. El Master tira a escondidas; el muñeco avanza en el mapa.";
    const wth = refreshWeather();
    obraTickWorld();
    const moon = G && G.moonPhase ? G.moonPhase(S.day) : null;
    const season = O && O.seasonOf(S.day);
    const evLine = S.worldEvent ? "<p class='mech'>" + S.worldEvent.name + ". " + S.worldEvent.line + "</p>" : "";
    narrate(
      "<p>" + phrase + ". " + wait + "</p>" +
      (season ? "<p class='mech'>" + season.name + ". " + season.line + "</p>" : "") +
      (wth ? "<p class='mech'>" + wth.name + ". " + wth.line +
        (moon ? " · " + moon.name : "") + "</p>" : "") +
      evLine +
      "<p class='mech'>~" + Math.round(remain) + " km restantes" +
      (already > 1 ? " · ya anduviste ~" + Math.round(already) + " km de este tramo" : "") +
      " · ~" + hours + " h · ~" + periods + " periodos · ~" + days + " jornada" + (days === 1 ? "" : "s") + "</p>" +
      "<p>Cada «Día de marcha» avanza hasta 4 periodos. Si el camino habla, lo ves; si no, solo el polvo y el muñeco.</p>" +
      brush("camino", 0.75) +
      eye()
    );
    setChoices([
      { label: "Día de marcha", primary: true, fn: startMarchDay },
      { label: "Explorar adelante", fn: () => mechScout(() => proposeLeg(dest, heading, legKm, route)) },
      { label: "Acampar antes", fn: proposeCamp },
      { label: "Todavía no", fn: () => {
        destPending = null;
        syncLegState(null);
        const h = C.atPlace(S.km);
        if (h) enterPlace(h);
        else renderRoad("Te quedás un rato más.");
      } },
    ]);
    log(phrase + " · " + Math.round(remain) + " km · " + periods + "×4h (Master)");
    saveState();
    paintHud();
  }

  function advanceAlong(dest, stepKm, hours) {
    const leg = dest._legKm || 1;
    dest._kmLeft = Math.max(0, (dest._kmLeft != null ? dest._kmLeft : leg) - stepKm);
    const done = 1 - (dest._kmLeft / leg);
    const start = dest._startKm != null ? dest._startKm : S.km;
    S.km = Math.round((start + (dest.km - start) * done) * 10) / 10;
    syncLegState(dest);
    advanceTime(hours);
  }

  function arriveDest(dest, quietPeriods) {
    const hours = hoursForKm(dest._legKm || Math.abs(dest.km - (dest._startKm || 0)));
    S.km = dest.km;
    S.placeId = dest.id;
    destPending = null;
    dest._kmLeft = 0;
    syncLegState(null);
    S.phase = "place";
    saveState();
    paintHud();
    setScene(dest.image, dest.caption);
    setTitle(dest.name);
    const calm = quietPeriods
      ? "<p class='mech'>" + quietPeriods + " periodo" + (quietPeriods === 1 ? "" : "s") + " de 4 h sin encuentro (ST-10 vacío).</p>"
      : "";
    narrate("<p>" + travelProse(dest, hours) + "</p>" + calm + obraChapter(dest) + brush("llegada", 0.85));
    if (O && O.appendJournal) O.appendJournal(S, "Llegada a " + dest.name);
    obraCheckAmbition();
    setChoices([{ label: "Entrar en " + dest.name, primary: true, fn: () => maybePetEncounter(() => enterPlace(dest)) }]);
    log(quietPeriods ? ("Tramo limpio · " + quietPeriods + "×4h") : "Llegada.");
  }

  function startMarchDay() {
    if (marchBusy) return;
    restoreDestPending();
    const dest = destPending;
    if (!dest) {
      renderRoad("No hay tramo en curso.");
      return;
    }
    ensureWeather();
    ensureLegMeta(dest);
    if (tryTollOrCaravan(null, () => beginMarchDay())) return;
    if (tryRivalOnMarch()) return;
    beginMarchDay();
  }

  function tryRivalOnMarch() {
    restoreDestPending();
    const dest = destPending;
    if (!dest) return false;
    if (G && Math.random() < 0.1 && (S.rivalMet || 0) < 4) {
      S.rivalMet = (S.rivalMet || 0) + 1;
      saveState();
      setTitle(G.RIVAL.name);
      narrate("<p>" + G.RIVAL.line + "</p>" + brush("rival", 1) + notice("encuentro", "<p><strong>" + G.RIVAL.name + "</strong>. El camino es ancho… o no.</p>"));
      setChoices([
        { label: "Ignorarlo y seguir", primary: true, fn: beginMarchDay },
        { label: "Aceptar el desafío", fn: () => startFight(G.RIVAL.foeId, {
          after: () => {
            awardXp(120, "rival");
            addFame(dest.id, 1);
            beginMarchDay();
          },
        }) },
        { label: "Regalarle 3 oro y pasar", fn: () => {
          const pj = window.ROL_PJ;
          if ((pj.oro || 0) >= 3) {
            pj.oro -= 3;
            savePj();
            narrate("<p>Garlo sonríe demasiado. El camino se abre.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: beginMarchDay }]);
          } else {
            narrate("<p>No hay oro. La sonrisa se cae.</p>");
            setChoices([{ label: "Pelear", primary: true, fn: () => startFight(G.RIVAL.foeId, {
              after: beginMarchDay,
            }) }]);
          }
        } },
      ]);
      return true;
    }
    return false;
  }

  function beginMarchDay() {
    restoreDestPending();
    const dest = destPending;
    if (!dest) return;
    ensureLegMeta(dest);
    marchBusy = true;
    clearPending();
    S.phase = "travel";
    setChoices([]);
    setTitle("Jornada · hacia " + dest.name);
    narrate(
      "<p>Arranca el día de marcha. El Master tira evitación y actividad <em>a escondidas</em> — hasta cuatro veces (cada 4 h). Vos mirás el mapa.</p>" +
      brush("camino", 0.5)
    );
    paintHud();
    saveState();
    setTimeout(() => runMarchPeriod(0, 0, ""), 480);
  }

  function densKmOnLeg(dest) {
    const frac = 1 - (dest._kmLeft / Math.max(1, dest._legKm));
    const start = dest._startKm != null ? dest._startKm : S.km;
    return start + (dest.km - start) * frac;
  }

  function runMarchPeriod(idx, quiet, storyAcc) {
    restoreDestPending();
    const dest = destPending;
    if (!dest) {
      marchBusy = false;
      return;
    }
    ensureLegMeta(dest);

    if (dest._kmLeft <= 0.4) {
      marchBusy = false;
      awardXp(40 + Math.round((dest._legKm || 0) / 10), "tramo completo");
      arriveDest(dest, quiet);
      return;
    }

    if (idx >= MARCH_PERIODS_PER_DAY) {
      marchBusy = false;
      endMarchDay(dest, quiet, storyAcc);
      return;
    }

    const night = isNight(S.hour);
    const per = Math.max(1, kmPer4h());
    const check = masterEncounterCheck(densKmOnLeg(dest), night);
    const weatherE = ((S.weather && S.weather.energy) || 0) + ((X && S.weather) ? X.weatherEnergyExtra(S.weather.id, window.ROL_PJ) : 0);

    if (check.code) {
      if (S.skipNextEnc) {
        S.skipNextEnc = false;
        const step = Math.min(dest._kmLeft, per);
        advanceAlong(dest, step, 4);
        spendEnergy(Math.min(14, 7) + weatherE);
        quiet += 1;
        awardXp(15, "periodo limpio");
        const line =
          "<p class='mech'>Periodo " + (idx + 1) + "/" + MARCH_PERIODS_PER_DAY +
          " · " + fmtHour(S.hour) + " · un silencio raro se come el encuentro.</p>";
        paintHud();
        narrate(storyAcc + line);
        setTimeout(() => runMarchPeriod(idx + 1, quiet, storyAcc + line), 700);
        return;
      }
      const step = Math.min(dest._kmLeft, per) * 0.85;
      advanceAlong(dest, step, 4);
      spendEnergy(Math.min(18, 6 + quiet) + weatherE);
      awardXp(25 + Math.round(step), "periodo ST-9");
      if (S.omen) consumeOmen(null);
      if (S.scoutBonus) S.scoutBonus = 0;
      if (S.guideLegs > 0) S.guideLegs -= 1;
      marchBusy = false;
      destPending = dest;
      syncLegState(dest);
      S.phase = "encounter";
      saveState();
      paintHud();
      narrate(
        storyAcc +
        "<p>El polvo cambia de tono. El Master ya midió el camino — <strong>hay encuentro</strong>.</p>" +
        (quiet ? "<p class='mech'>" + quiet + " periodo" + (quiet === 1 ? "" : "s") + " quietos antes.</p>" : "")
      );
      setTimeout(() => openEncounter(check.code, check), 350);
      return;
    }

    const step = Math.min(dest._kmLeft, per);
    advanceAlong(dest, step, 4);
    spendEnergy(Math.min(14, 7) + weatherE);
    quiet += 1;
    awardXp(15, "periodo limpio");
    if (S.scoutBonus) S.scoutBonus = Math.max(0, S.scoutBonus - 5);
    if (!S.luckyCoin && Math.random() < 0.04) S.luckyCoin = true;

    let extra = "";
    if (X && X.rollTravelQuirk && Math.random() < 0.16) {
      const q = X.rollTravelQuirk();
      if (q && q.apply) {
        q.apply(S, awardXp, gainGold);
        extra += "<p class='brush'>" + q.text + "</p>";
      }
    }
    if (J && Math.random() < 0.2) {
      extra += "<p class='mech'>Waypoint: " + J.waypointLine() + "</p>";
      J.addMomentum(S, 1);
    }

    const line =
      "<p class='mech'>Periodo " + (idx + 1) + "/" + MARCH_PERIODS_PER_DAY +
      " · " + fmtHour(S.hour) +
      (night ? " · noche" : "") +
      " · avance ~" + Math.round(step) + " km · quedan " + Math.round(dest._kmLeft) + " km</p>" +
      extra;
    paintHud();
    narrate(storyAcc + line + brush("camino", 0.25));
    saveState();
    setTimeout(() => runMarchPeriod(idx + 1, quiet, storyAcc + line), 720);
  }

  function endMarchDay(dest, quiet, storyAcc) {
    setTitle("Fin de jornada · hacia " + dest.name);
    narrate(
      (storyAcc || "") +
      "<p>La jornada cierra. El Master midió el camino hasta cuatro veces; esta vez el firme no soltó pelea de verdad.</p>" +
      "<p class='mech'>" + quiet + " periodo" + (quiet === 1 ? "" : "s") + " quietos · quedan ~" +
      Math.round(dest._kmLeft) + " km · " + fmtHour(S.hour) + "</p>" +
      brush("quieto", 0.7)
    );
    setChoices([
      { label: "Otro día de marcha", primary: true, fn: startMarchDay },
      { label: "Acampar", fn: proposeCamp },
      { label: "Explorar el entorno", fn: () => mechScout(() => offerContinueLeg(dest)) },
    ]);
    paintHud();
    saveState();
    log("Jornada limpia · " + quiet + "×4h");
  }

  function resolveLeg() {
    startMarchDay();
  }

  function resolveLegContinue() {
    beginMarchDay();
  }

  function travelProse(dest, hours) {
    const bits = {
      frogmorton:
        "El firme se ablanda. Aparecen setos más bajos, un perro que ladra una vez y se calla, el olor a lúpulo antes que el cartel. Frogmorton no se anuncia: se siente en las botas." +
        "</p><p>En la posada, las noticias ya recorrieron el seto: Bree sigue en pie, el Póney no cierra, y el este cobra caro a quienes van con la boca abierta.",
      brandivino:
        "El aire cambia antes que el agua. El Brandivino no se ve: se huele —hierba mojada, pez, madera vieja. El puente aparece como una frase que alguien dejó a medias." +
        "</p><p>Al este, menos chimeneas. La Comarca se queda atrás sin despedida.",
      bree:
        "Días de firme vacío. El seto de Bree se ve de lejos, más serio que cualquier muro de hobbit. No es bienvenida: es umbral." +
        "</p><p>Dentro hay mercado, colina, y una posada donde el mundo todavía se habla en voz baja. Fuera, el yermo espera.",
      "posada-abandonada":
        "El letrero cuelga de un solo clavo. Nadie ha barrido el patio en mucho tiempo. El camino sigue, pero la casa pide que mires —como piden las puertas que ya no cierran del todo." +
        "</p><p>Entre Bree y Amon Sûl hubo un techo. Ya no. Queda el eco de voces que quizá nunca fueron amables.",
      "amon-sul":
        "El yermo come el habla. Amon Sûl es una muela rota contra el cielo: anillo de piedra, viento, ninguna torre que merezca el nombre." +
        "</p><p>Desde arriba se ve el tramo que os comió los días. Dormir en la cima es de necios… o de dúnedain con prisa.",
      "ultimo-puente":
        "Piedra vieja, agua rápida. El Mitheithel no perdona el paso torpe. Al este el bosque ya no es de hobbits: es de cosas que prefieren la noche." +
        "</p><p>Entre las piedras, a veces, una hendidura que no está en los mapas de la Comarca.",
      "vado-bruinen":
        "El camino se estrecha. El agua habla más fuerte. Rivendel no se anuncia con carteles: se gana con cuidado, o se pierde en la corriente." +
        "</p><p>La piedra menos traidora no siempre es la más visible.",
      rivendel:
        "Cuando ya no lo buscás, el valle se abre. Cascadas, canto, techos élficos bajo los riscos — no es ciudad blanca ni mallorn: es Rivendel." +
        "</p><p>Los elfos no os echan. Tampoco os explican el mundo el primer día.",
      hobbiton:
        "El humo de las chimeneas te devuelve el tamaño de las cosas. Pan, setos, un camino que parece seguro porque todavía no se ha acabado.",
      tharbad:
        "El Gwathló huele a barro y a comercio cansado. El puente cojea. Tharbad no es gloria: es tránsito — y quien se queda demasiado, se oxida.",
      isengard:
        "Primero el anillo de piedra. Después Orthanc: negra, perfecta, ajena al valle verde. En 1700 T.E. aún es fortaleza de Gondor… pero el humo ya no promete nada bueno.",
      edoras:
        "La colina se alza sobre la hierba. Meduseld brilla como un casco al sol. Caballos, viento, y un orgullo que no necesita murallas de siete círculos.",
      "minas-tirith":
        "Blancos los siete círculos contra Mindolluin. No hay valle élfico aquí: hay piedra, puertas, y una Ciudadela que mira hacia el este como quien no duerme.",
      lothlorien:
        "El mallorn no es roble. La luz cae dorada entre plataformas. Lórien no se parece a Rivendel: se parece a un bosque que decidió ser reino.",
      erebor:
        "La Montaña Solitaria no pide permiso. Las puertas enanas cortan la roca. Dentro hay martillos; fuera, el frío del norte.",
      "ciudad-lago":
        "Pilotes, agua negra, humo de cocina. Esgaroth vive sobre el lago porque la tierra también muerde.",
      "casa-beorn":
        "Abejas del tamaño de un puño. Una casa larga. Un dueño que mide el mundo en honestidad, no en kilómetros.",
      "paso-alto":
        "El aire corta. El paso no es camino: es negociación con la montaña.",
      "puertas-moria":
        "El lago no refleja: absorbe. Las puertas esperan una palabra. Khazad-dûm no invita.",
      fangorn:
        "El bosque habla en voz baja. Fangorn no es atajo: es juicio con raíces.",
      "abismo-helm":
        "La roca se cierra. El Abismo recuerda cuernos y sangre. Hoy solo viento — y muralla.",
      osgiliath:
        "El Anduin parte la ciudad como una herida que no cicatriza. Osgiliath discute todavía con la guerra.",
      dale:
        "Bajo Erebor, Dale vende y recuerda. El mercado huele a madera nueva y a miedo viejo.",
      "puertos-grises":
        "El mar. Barcos grises. El oeste llama sin gritar.",
      caradhras:
        "El Cuerno Rojo. La nieve tiene opinión. No siempre coincide con la tuya.",
      "dol-guldur":
        "La colina negra. El aire sabe a ojo abierto. Acercarse ya es una decisión.",
      gundabad:
        "Humo en la nieve. Gundabad no es visita: es desafío.",
      fornost:
        "Aquí reinó el Norte. Quedan piedras y viento. Fornost no ofrece posada: ofrece memoria.",
      "michel-delving":
        "Más colinas, más cuentas. Michel Delving es la Comarca cuando se pone seria.",
    };
    return bits[dest.id] || ("El tramo se acaba. " + dest.name + " está delante.");
  }

  function renderRoad(extra) {
    restoreDestPending();
    if (destPending && destPending._kmLeft > 0.4) {
      offerContinueLeg(destPending);
      return;
    }
    S.phase = "travel";
    fight = null;
    const cur = here();
    setScene(roadImage(), (cur || C.lastPlace(S.km)).caption);
    setTitle(cur ? cur.name : "Tierra Media");
    const routes = neighborsHere().map((n) => n.label).join("; ");
    narrate(
      (extra ? "<p>" + extra + "</p>" : "") +
      "<p>" + (cur
        ? "Estás en <strong>" + cur.name + "</strong>." +
          (routes ? " Desde acá: " + routes + "." : " No hay camino abierto por ahora.")
        : "Entre hitos. Elegí rumbo en el mapa.") + "</p>" +
      (S.xpPending ? "<p class='mech'>PX de camino pendientes: +" + S.xpPending + " (se anotan en hoja al llegar a una ciudad).</p>" : "") +
      (G && G.shadowHeat(S) >= 12
        ? "<p class='mech'>" + G.shadowTier(S).line + "</p>"
        : "") +
      brush(cur && cur.hub ? "hub" : "camino", 0.8) +
      eye()
    );
    setChoices(travelChoices());
    paintHud();
    saveState();
  }

  /* ——— encuentros ——— */

  function openEncounter(code, meta) {
    meta = meta || {};
    if ((meta.hunt || (G && G.shouldHunt && G.shouldHunt(S, code, C.regionOf(S.km))))) {
      openHuntEncounter();
      return;
    }
    const region = C.regionOf(S.km);
    const enc = C.pickEncounter(region, code);
    const label = C.ENCOUNTER_LABEL[code] || code;
    S.phase = "encounter";
    setScene(enc.image || roadImage(), enc.title);
    setTitle(enc.title);
    narrate("<p>" + enc.setup + "</p>" + brush("encuentro", 0.75) + eye());
    const items = [];
    if (enc.ambush) {
      items.push({
        label: "Percibir la trampa",
        ask: "Percepción",
        open: true,
        primary: true,
        fn: (r) => {
          const t = r.value + skillBonus("percepcion") + tiredMod();
          const band = M.mt2(t);
          narrate("<p>" + band.label + " (" + t + ").</p><p>" + enc.setup + "</p>");
          if (band.ok) {
            log("Viste la trampa.");
            encounterFork(enc, false);
          } else {
            log("Emboscada.");
            startFight(enc.foe, { surprise: true, after: afterEncounter });
          }
        },
      });
    } else if (enc.social) {
      items.push({
        label: "Hablar / percibir",
        ask: "Percepción",
        open: true,
        primary: true,
        fn: (r) => socialResolve(enc, r),
      });
      items.push({
        label: "Acechar y dejarlos",
        ask: "Acechar",
        open: true,
        fn: (r) => stalkResolve(enc, r),
      });
      items.push({ label: "Pasar a la vista (sin tirada)", fn: () => {
        narrate("<p>Pasás. Te vieron; no pasó nada peor. A veces el básico también deja ir.</p>");
        setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
      } });
    } else {
      items.push({
        label: "Hablar / intimidar",
        ask: "Presencia",
        open: true,
        fn: (r) => {
          const t = r.value + (totals().PRE.total || 0) + tiredMod();
          const band = M.mt2(t);
          if (band.ok) {
            narrate("<p>" + band.label + " (" + t + "). Aflojan. No es amistad: es cálculo. El camino queda vuestro, con el corazón todavía alto.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
            log("Sin sangre.");
            return;
          }
          narrate("<p>" + band.label + " (" + t + "). No cuela. Las manos ya están en el arma.</p>");
          setChoices([{ label: "Al combate", primary: true, fn: () => startFight(enc.foe, { after: afterEncounter }) }]);
        },
      });
      items.push({
        label: "Plantar cara",
        primary: true,
        fn: () => startFight(enc.foe, { after: afterEncounter }),
      });
      items.push({
        label: "Acechar y golpear primero",
        ask: "Acechar",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("acechar") + tiredMod();
          if (M.mt2(t).ok) {
            S.ambushBonus = 15;
            awardXp(40, "emboscada");
            narrate("<p>Te colocás mejor. El primer golpe llega con ventaja.</p>");
            setChoices([{ label: "Atacar", primary: true, fn: () => startFight(enc.foe, { after: afterEncounter }) }]);
          } else {
            narrate("<p>Te ven moverte. Ellos primero.</p>");
            setChoices([{ label: "Aguantar", primary: true, fn: () => startFight(enc.foe, { surprise: true, after: afterEncounter }) }]);
          }
        },
      });
      items.push({
        label: "Sobornar (8 oro)",
        fn: () => {
          const pj = window.ROL_PJ;
          if ((pj.oro || 0) >= 8) {
            pj.oro -= 8;
            savePj();
            narrate("<p>El oro habla. El acero calla.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
          } else {
            narrate("<p>No alcanza. Se ríen.</p>");
            setChoices([{ label: "Pelear", primary: true, fn: () => startFight(enc.foe, { after: afterEncounter }) }]);
          }
        },
      });
      items.push({
        label: "Huir",
        ask: "Acechar / huir",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("acechar") + tiredMod();
          const band = M.mt2(t);
          if (band.ok) {
            spendEnergy(10);
            narrate("<p>" + band.label + ". Los dejás atrás. El cuerpo cobra lo suyo.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
            return;
          }
          narrate("<p>" + band.label + " (" + t + "). Os alcanzan. Ahora sí, asalto.</p>");
          setChoices([{ label: "Al combate", primary: true, fn: () => startFight(enc.foe, { surprise: true, after: afterEncounter }) }]);
        },
      });
    }
    setChoices(items);
    paintHud();
    log(label);
  }

  function openHuntEncounter() {
    const pj = window.ROL_PJ;
    const heat = G ? G.shadowHeat(S) : 0;
    const tier = G ? G.shadowTier(S) : { line: "Te buscaron." };
    const foeId = G ? G.hunterFoeId(pj, heat) : "orco";
    const pack = heat >= 48 ? 2 : 1;
    S.phase = "encounter";
    setScene("batalla-orco.png", "No es casualidad.");
    setTitle("Te buscaron");
    narrate(
      notice("sombra", "<p>" + tier.line + "</p><p>No es un peaje. No es un lobo perdido. Vinieron <em>por vos</em>.</p>") +
      "<p>La Oscuridad se enteró de que hay un poder en crecimiento. Quiere cortarlo ahora, no cuando sea tarde.</p>" +
      brush("encuentro", 1)
    );
    setChoices([
      {
        label: pack > 1 ? "Plantar cara · vienen de a varios" : "Plantar cara",
        primary: true,
        fn: () => startFight(foeId, {
          intent: "hunter",
          hunt: true,
          packSize: pack,
          after: afterEncounter,
        }),
      },
      {
        label: "Huir · todavía no es tu hora",
        ask: "Acechar / huir",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("acechar") + tiredMod() + 5;
          const band = M.mt2(t);
          if (band.ok) {
            if (G && G.addShadowHeat) G.addShadowHeat(S, 2);
            spendEnergy(12);
            narrate("<p>" + band.label + ". Los dejás atrás. El informe igual viaja: te vieron, y eso basta.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
            return;
          }
          narrate("<p>" + band.label + " (" + t + "). Os alcanzan. Ahora sí, asalto.</p>");
          setChoices([{
            label: "Aguantar",
            primary: true,
            fn: () => startFight(foeId, {
              intent: "hunter", hunt: true, packSize: pack, surprise: true, after: afterEncounter,
            }),
          }]);
        },
      },
    ]);
    paintHud();
    log("Caza de la Sombra");
  }

  function sceneMeasure(place) {
    const pj = window.ROL_PJ;
    const region = (place && place.region) || (C.regionOf && C.regionOf(S.km)) || "yermo";
    const peerId = G.pickPeerFoeId(pj, region);
    const huntId = G.hunterFoeId(pj, G.shadowHeat(S) || 20);
    const limitId = G.pickLimitFoeId(pj);
    const K = window.COMBATE;
    const nameOf = (id) => (K && K.FOES && K.FOES[id] && K.FOES[id].name) || id;
    setTitle("Medirme · " + (place ? place.name : "el yermo"));
    setScene(place && place.image ? place.image : roadImage(), "Al borde, no en la mesa.");
    narrate(
      notice("sombra", "<p>Nadie te obliga. Vos pedís la medida. El mundo —y lo que vive al este— escucha.</p>") +
      "<p>Al filo de " + (place ? place.name : "este lugar") + " el camino deja de ser posada. Acá se ve si tu poder es cuento o filo.</p>" +
      "<p class='mech'>A tu medida no es fácil: es igual. Lo que te busca viene porque tu nombre ya viaja. El límite puede matarte. Huir ahí no es cobardía: es saber.</p>"
    );
    setChoices([
      {
        label: "A mi medida · " + nameOf(peerId),
        primary: true,
        fn: () => startFight(peerId, { intent: "peer", keep: true, after: () => sceneHub(place) }),
      },
      {
        label: "Que me busquen · " + nameOf(huntId),
        fn: () => startFight(huntId, {
          intent: "hunter", hunt: true, keep: true,
          packSize: G.shadowHeat(S) >= 48 ? 2 : 1,
          after: () => sceneHub(place),
        }),
      },
      {
        label: "Hasta el límite · " + nameOf(limitId),
        fn: () => {
          narrate(
            notice("sombra", "<p>Esto te supera. El Master no suaviza. Si plantás cara, puede ser el final del capítulo — o la prueba que buscabas.</p>") +
            "<p><strong>" + nameOf(limitId) + "</strong> no vino a medirte: vino a cortar el problema.</p>"
          );
          setChoices([
            {
              label: "Igual plantar cara",
              primary: true,
              fn: () => startFight(limitId, {
                intent: "limit", overmatch: true, keep: true, after: () => sceneHub(place),
              }),
            },
            { label: "Todavía no", fn: () => sceneHub(place) },
          ]);
        },
      },
      { label: "Volver", fn: () => sceneHub(place) },
    ]);
  }

  function encounterFork(enc) {
    setChoices([
      { label: "Evitarlos", primary: true, fn: () => {
        narrate("<p>Dais el rodeo. Lodo extra, sangre menos.</p>");
        setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
      } },
      { label: "Plantar cara", fn: () => startFight(enc.foe, { after: afterEncounter }) },
    ]);
  }

  function socialResolve(enc, r) {
    const t = r.value + skillBonus("percepcion") + tiredMod();
    const band = M.mt2(t);
    S.rumor = S.rumor || band.ok;
    let extra = "";
    if (band.id === "absoluto") extra = " Te dan un dato que no pediste: al este de Bree el firme se rompe; Amon Sûl es mirador, no cama.";
    else if (band.ok) extra = " Hablan lo justo. Basta para no ser idiota en el próximo recodo.";
    else if (band.id === "parcial") extra = " Cortesía de camino, nada más. El dato se escapa.";
    else extra = " No hay nada. O no quieren dártelo. Seguí.";
    narrate("<p>" + extra.trim() + "</p>");
    setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
    log(band.label);
  }

  function stalkResolve(enc, r) {
    const t = r.value + skillBonus("acechar") + tiredMod();
    const band = M.mt2(t);
    if (band.ok) {
      narrate("<p>" + band.label + ". El zarzal os traga. Pasan sin saber que existís.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: afterEncounter }]);
      return;
    }
    narrate("<p>" + band.label + " (" + t + "). Una rama. Se detienen. Ahora es contacto, no sombra.</p>");
    setChoices([
      { label: "Salir a hablar", ask: "Percepción", open: true, primary: true, fn: (rr) => socialResolve(enc, rr) },
      { label: "Si se ponen feas, pelear", fn: () => startFight(enc.foe || "rufian", { after: afterEncounter }) },
    ]);
  }

  function afterEncounter() {
    restoreDestPending();
    const dest = destPending;
    S.phase = "travel";
    if (dest && dest._kmLeft > 0.4) {
      offerContinueLeg(dest);
      return;
    }
    if (dest) {
      arriveDest(dest, 0);
      return;
    }
    renderRoad("El camino otra vez.");
  }

  /* ——— combate por asaltos ——— */

  function startFight(foeId, opts) {
    opts = opts || {};
    const region = opts.region || ((C.regionOf && C.regionOf(S.km)) || "yermo");
    const master = M.rollD100().value;
    const hint = foeId || "rufian";
    const pl = (window.ROL_PJ && window.ROL_PJ.nivel) || 1;
    const z = G && G.zonePressure ? G.zonePressure(region, S, window.ROL_PJ) : null;
    let intent = opts.intent || (opts.hunt ? "hunter" : (opts.overmatch ? "limit" : null));
    if (!intent) {
      intent = (G && G.rollFightIntent && z) ? G.rollFightIntent(z) : "peer";
    }
    const pickOpts = {
      intent: intent,
      pjLevel: pl,
      keep: !!opts.keep,
      boss: !!opts.boss,
      heat: z ? z.heat : 0,
    };
    const resolvedId = K.pickFoeId ? K.pickFoeId(hint, opts.region || region, pickOpts) : hint;
    let packSize = opts.packSize || (K.rollPackSize ? K.rollPackSize(master, opts.region || region) : 1);
    if (opts.pack && opts.pack.length) packSize = opts.pack.length;
    if (intent === "prey") packSize = 1;
    if (intent === "limit") packSize = opts.packSize || 1;
    const ids = opts.pack && opts.pack.length
      ? opts.pack.slice()
      : [resolvedId].concat(
          Array.from({ length: Math.max(0, packSize - 1) }, () =>
            K.pickFoeId ? K.pickFoeId(hint, opts.region || region, pickOpts) : resolvedId
          )
        );
    const scaled = ids.map((id, i) => {
      let f = K.cloneFoe(id || "rufian");
      f._foeId = id || "rufian";
      f.nivelBase = f.nivel || 1;
      if ((!XP || !XP.scaleFoeByLevel) && K.masterScaleFoe) {
        f = Object.assign(f, K.masterScaleFoe(f, i === 0 ? master : M.rollD100().value));
      }
      if (XP && XP.scaleFoeByLevel) {
        const pj = window.ROL_PJ;
        const tier = XP.regionTier(opts.region || region);
        const eraMult = (window.EPOCAS && window.EPOCAS.dangerMult)
          ? window.EPOCAS.dangerMult(pj)
          : 1;
        f = XP.scaleFoeByLevel(f, (pj && pj.nivel) || 1, tier, eraMult, intent);
      }
      f.hitsNow = f.hits;
      return f;
    });
    const foe = scaled[0];
    if (opts.hunt || intent === "hunter") {
      foe.look = "No te miran como a un viajero. Te miran como a un problema que hay que cortar antes de que crezca.";
    }
    if (intent === "prey") {
      foe.look = (foe.look || "") + " Dudan. El que manda calcula si vale la pena.";
    }
    if (intent === "limit") {
      foe.look = (foe.look || "") + " Esto no es patrulla. Es el filo donde se conocen los límites.";
    }
    const pj0 = window.ROL_PJ;
    if (pj0 && XP && XP.normalizePet && pj0.pet) {
      pj0.pet = XP.normalizePet(pj0.pet);
      pj0.pet.hitsNow = pj0.pet.hits;
    }
    fight = {
      foe,
      queue: scaled.slice(1),
      masterDiff: master,
      round: 1,
      stun: 0,
      bleed: 0,
      act: 0,
      boss: !!opts.boss,
      after: opts.after || afterEncounter,
    };
    S.phase = S.delve ? "delve" : "combat";
    S.warCryReady = true;
    showBattleArena(foe);
    setTitle(foe.name + " · nv." + (foe.nivel || 1) + (fight.queue.length ? " · +" + fight.queue.length : ""));
    spendEnergy(6);
    const w0 = myWeapon(foe.armor, false);
    const packNote = fight.queue.length
      ? "<p class='mech'>Vienen de a varios: " + (fight.queue.length + 1) + " en total. Master " + master + ".</p>"
      : "<p class='mech'>El Master midió el peligro: " + master + ".</p>";
    const bossBit = (fight.boss || foe.boss)
      ? notice("jefe", "<p>☠ <strong>Jefe</strong>. " + foe.name + " no es patrulla.</p>")
      : "";
    const vs = G && G.vsYouLabel ? G.vsYouLabel(foe, pj0) : "";
    const lvCard =
      "<p class='loot-card'>Encuentro nv.<strong>" + (foe.nivel || 1) + "</strong>" +
      (vs ? " · " + vs : "") +
      "</p>";
    const measureBit = foe._intent === "limit" || opts.overmatch
      ? notice("sombra", "<p>Te supera. Huir no es cobardía: es conocer el límite.</p>")
      : foe._intent === "hunter" || opts.hunt
        ? notice("sombra", "<p>Vinieron por vos. La Oscuridad ya no espera a que el camino te entregue.</p>")
        : foe._intent === "prey"
          ? "<p class='mech'>Por debajo de vos. Tierra de este tipo todavía cría peaje y hambre chica.</p>"
          : "";
    const zoneBit = z && z.quiet && intent === "prey"
      ? "<p class='mech'>Zona quieta. El rufián no se volvió nazgûl porque vos subiste de nivel.</p>"
      : z && z.interesting && (intent === "peer" || intent === "hunter")
        ? "<p class='mech'>Lugar que importa. Emanás poder: acá sale quien puede hacerte frente.</p>"
        : "";
    narrate(
      combatStatus() +
      lvCard +
      bossBit +
      measureBit +
      zoneBit +
      "<p>" + foe.look + "</p>" +
      "<p>En la mano, " + w0.name.toLowerCase() + ". Diez segundos. El siguiente gesto es tuyo.</p>" +
      packNote
    );
    paintHud();
    if (opts.surprise) {
      setChoices([{ label: "Aguantar el primer golpe (sorpresa)", primary: true, fn: () => foeTurn(20) }]);
      log("Sorpresa: ellos primero.");
      return;
    }
    combatMenu();
  }

  function combatStatus() {
    const f = fight.foe;
    const maxYou = maxPv();
    const youPct = Math.max(0, Math.min(100, Math.round((S.hits / maxYou) * 100)));
    const foePct = Math.max(0, Math.min(100, Math.round((f.hitsNow / f.hits) * 100)));
    const foeEnergy = f.energy != null ? f.energy : Math.round(foePct);
    const pj = window.ROL_PJ || {};
    const wLabel = window.ROL_FICHA
      ? window.ROL_FICHA.weaponLabel(pj.arma, pj.armaBonus)
      : (pj.arma || "?");
    const wLabelHtml = window.ROL_FICHA
      ? window.ROL_FICHA.weaponLabelHtml(pj.arma, pj.armaBonus, pj)
      : wLabel;
    const w2 = pj.arma2
      ? (window.ROL_FICHA ? window.ROL_FICHA.weaponLabel(pj.arma2, pj.arma2Bonus) : pj.arma2)
      : null;
    const w2Html = pj.arma2 && window.ROL_FICHA
      ? window.ROL_FICHA.weaponLabelHtml(pj.arma2, pj.arma2Bonus, pj)
      : w2;
    const armorHtml = window.ROL_FICHA
      ? window.ROL_FICHA.armorLabelHtml(pj.armorId)
      : playerArmorLabel();
    refreshBattleHudMini();
    return (
      '<div class="fight-panel">' +
      '<div class="fight-side you">' +
      "<strong>" + pjName() + "</strong> · nv." + (pj.nivel || 1) +
      '<div class="fb-bar"><i style="width:' + youPct + '%"></i></div>' +
      "<span>" + S.hits + "/" + maxYou + " PV" +
      (fight.stun ? " · aturdido " + fight.stun : "") +
      (fight.bleed ? " · sangra " + fight.bleed : "") +
      "</span>" +
      "<em>Arma: " + wLabelHtml + (w2Html ? " · 2ª: " + w2Html : "") + "</em>" +
      "<em>Armadura: " + armorHtml + "</em>" +
      petFightLine(pj) +
      "</div>" +
      '<div class="fight-side foe">' +
      "<strong>" + f.name + "</strong>" +
      '<div class="fight-lv">Encuentro nv.' + (f.nivel || 1) +
      (G && G.vsYouLabel ? " · " + G.vsYouLabel(f, pj) : "") +
      "</div>" +
      '<div class="fb-bar foe"><i style="width:' + foePct + '%"></i></div>' +
      "<span>" + Math.max(0, f.hitsNow) + "/" + f.hits + " PV" +
      (f.stun ? " · aturdido " + f.stun : "") +
      (f.bleed ? " · sangra " + f.bleed : "") +
      "</span>" +
      '<div class="fb-bar energy"><i style="width:' + foeEnergy + '%"></i></div>' +
      "<span>Ímpetu " + foeEnergy + "%</span>" +
      "</div>" +
      "<p class='fight-round'>Asalto " + fight.round + "</p>" +
      "</div>"
    );
  }

  function drainFoeEnergy(n) {
    if (!fight || !fight.foe) return;
    fight.foe.energy = Math.max(0, (fight.foe.energy != null ? fight.foe.energy : 100) - n);
  }

  function swapToSecondary() {
    const pj = window.ROL_PJ;
    if (!pj || !pj.arma2 || !window.ROL_FICHA) {
      narrate(combatStatus() + "<p>No hay segunda arma en la cintura.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
      return;
    }
    const res = window.ROL_FICHA.swapWeapons(pj);
    paintHud();
    narrate(
      combatStatus() +
      "<p>" + (res.msg || "Cambiás de arma.") + " El asalto sigue siendo tuyo: el cambio es un gesto, no un ataque.</p>"
    );
    setChoices([{ label: "Atacar ahora", primary: true, fn: combatMenu }]);
  }

  function combatMenu() {
    if (!fight) return;
    applyBleed();
    if (S.hits <= 0) return downed();
    if (fight.foe.hitsNow <= 0) return victory();
    paintHud();
    setTitle(fight.foe.name + " · nv." + (fight.foe.nivel || 1));
    const melee = fight.round > 1;
    const w = myWeapon(fight.foe.armor, melee);
    const pj = window.ROL_PJ || {};
    let beat = fight.round === 1
      ? fight.foe.look
      : "El polvo no se asienta. Todavía hay alguien de pie.";
    if (melee && w.missile && pj.arma2) {
      beat += " Está encima: el arco estorba (−20). La secundaria espera en la cintura.";
    }
    narrate(combatStatus() + "<p>" + beat + "</p>" + brush("combate", fight.round === 1 ? 0.85 : 0.45) +
      tipBlock("combat") +
      (J ? J.helpOnce("combat1", "Primer combate: Atacar es directo; Cubrirte resta BO a cambio de defensa; Apuntar (arco) suma +10.") : "")
    );
    if (fight.stun > 0) {
      setChoices([
        { label: "Cubrirte — la cabeza no da para más", ask: "Parada", open: true, primary: true, fn: (r) => playerSwing(r, { parryFrac: 1 }) },
      ]);
      log("Aturdido.");
      return;
    }
    const items = [
      { label: "Atacar con " + w.name.toLowerCase(), ask: "Ataque", open: true, primary: true, fn: (r) => playerSwing(r, { parryFrac: 0 }) },
      { label: "Cubrirte y golpear", ask: "Ataque con parada", open: true, fn: (r) => playerSwing(r, { parryFrac: 0.5 }) },
    ];
    if (w.missile) {
      items.push({
        label: "Apuntar y disparar (+10, −8 energía)",
        ask: "Disparo apuntado",
        open: true,
        fn: (r) => playerSwing(r, { parryFrac: 0, aim: true }),
      });
    }
    if (J) {
      items.push({
        label: "Empujar el golpe (−10 energía, +12 BO)",
        ask: "Ataque empujado",
        open: true,
        fn: (r) => {
          spendEnergy(10);
          playerSwing(r, { parryFrac: 0, push: 12 });
        },
      });
      if ((S.momentum || 0) >= 3) {
        items.push({
          label: "Gastar ímpetu (+15 BO, −3 ímpetu)",
          ask: "Ataque con ímpetu",
          open: true,
          fn: (r) => {
            const sp = J.spendMomentum(S);
            playerSwing(r, { parryFrac: 0, mom: sp.ok ? sp.bonus : 0 });
          },
        });
      }
      items.push({
        label: "Provocar (−act enemigo)",
        ask: "Provocar",
        open: true,
        fn: (r) => {
          const t = r.value + (totals().PRE ? totals().PRE.total : 0) + tiredMod();
          if (M.mt2(t).ok) {
            fight.foe.act = (fight.foe.act || 0) - 12;
            if (J) J.addMomentum(S, 1);
            narrate(combatStatus() + "<p>La provocación clava. El otro pierde compostura.</p>" + (J ? J.verbal("combate", 0.7) : ""));
            setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
          } else {
            narrate(combatStatus() + "<p>No pica. Peor: te miró.</p>");
            setChoices([{ label: "Aguantar", primary: true, fn: () => foeTurn(5) }]);
          }
        },
      });
    }
    items.push({
      label: "Finta",
      ask: "Finta",
      open: true,
      fn: (r) => {
        const t = r.value + skillBonus("acechar") + tiredMod();
        if (M.mt2(t).ok) {
          fight.act = (fight.act || 0) + 15;
          narrate(combatStatus() + "<p>La finta abre un hueco. El próximo golpe llega más limpio.</p>");
          setChoices([{ label: "Aprovechar", primary: true, fn: combatMenu }]);
        } else {
          narrate(combatStatus() + "<p>No cuela. El otro no traga el teatro.</p>");
          setChoices([{ label: "Aguantar", primary: true, fn: () => foeTurn(5) }]);
        }
      },
    });
    if (S.warCryReady) {
      items.push({
        label: "Grito de guerra (+act)",
        fn: () => {
          S.warCryReady = false;
          fight.act = (fight.act || 0) + 12;
          spendEnergy(5);
          narrate(combatStatus() + "<p>La voz sale antes que el acero.</p>");
          setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
        },
      });
    }
    items.push({
      label: "Desarmar",
      ask: "Desarme",
      open: true,
      fn: (r) => {
        const t = r.value + skillBonus(w.skill || "bo_filo") + tiredMod();
        if (M.mt2(t).ok) {
          fight.foe.bo = Math.max(10, (fight.foe.bo || 40) - 25);
          narrate(combatStatus() + "<p>El arma del otro vuela. Queda más torpe.</p>");
          setChoices([{ label: "Seguir", primary: true, fn: () => foeTurn(0) }]);
        } else {
          narrate(combatStatus() + "<p>Fallás el desarme.</p>");
          setChoices([{ label: "Aguantar", primary: true, fn: () => foeTurn(5) }]);
        }
      },
    });
    items.push({
      label: "Usar el terreno",
      ask: "Terreno",
      open: true,
      fn: (r) => {
        const t = r.value + skillBonus("trepar") / 2 + skillBonus("acechar") / 2;
        if (M.mt2(t).ok) {
          fight.act = (fight.act || 0) + 10;
          fight.foe.act = (fight.foe.act || 0) - 8;
          narrate(combatStatus() + "<p>Empujás, desequilibrás, usás piedra y barro.</p>");
          setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
        } else {
          narrate(combatStatus() + "<p>El terreno no ayuda. Resbalás un poco.</p>");
          setChoices([{ label: "Aguantar", primary: true, fn: () => foeTurn(0) }]);
        }
      },
    });
    if ((window.ROL_PJ.oro || 0) >= 5 && !S.allyRounds) {
      items.push({
        label: "Gritar por ayuda (5 oro)",
        fn: () => {
          window.ROL_PJ.oro -= 5;
          savePj();
          S.allyRounds = 3;
          narrate(combatStatus() + "<p>Alguien aparece un momento. No es héroe: es ayuda.</p>");
          setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
        },
      });
    }
    if (O && S.wordOfPower) {
      items.push({
        label: "Palabra de poder (única)",
        fn: () => {
          S.wordOfPower = false;
          fight.foe.hitsNow = Math.max(0, fight.foe.hitsNow - 18);
          S.corruption = (S.corruption || 0) + 1;
          if (O.appendJournal) O.appendJournal(S, "Usó la palabra de poder.");
          narrate(combatStatus() + "<p>Una palabra antigua. El mundo obedece… y anota la deuda.</p>");
          if (fight.foe.hitsNow <= 0) setChoices([{ label: "Se acabó", primary: true, fn: victory }]);
          else setChoices([{ label: "Seguir", primary: true, fn: () => foeTurn(0) }]);
        },
      });
    }
    items.push({
      label: "Rendirse / pedir cuartel",
      fn: () => {
        const pj = window.ROL_PJ;
        const loss = Math.min(pj.oro || 0, 8 + Math.floor(Math.random() * 10));
        pj.oro = (pj.oro || 0) - loss;
        S.guilt = (S.guilt || 0) + 1;
        S.hits = Math.max(1, Math.floor(S.hits * 0.5));
        savePj();
        const after = fight.after;
        fight = null;
        hideBattleArena();
        S.phase = S.delve ? "delve" : "travel";
        narrate("<p>Cuartel. Perdés " + loss + " oro y un poco de orgullo. Seguís vivo.</p>");
        setChoices([{ label: "Arrastrarse", primary: true, fn: after || afterEncounter }]);
      },
    });
    if (healItems().length) {
      items.push({
        label: "Vendaje rápido (acción)",
        fn: () => {
          const it = healItems()[0];
          useHealItem(it, () => foeTurn(0));
        },
      });
    }
    if (pj.arma2) {
      const other = window.ROL_FICHA
        ? window.ROL_FICHA.weaponLabel(pj.arma2, pj.arma2Bonus)
        : "segunda arma";
      items.push({
        label: "Cambiar a " + other,
        fn: swapToSecondary,
      });
    }
    M.ensureSpells && M.ensureSpells(pj);
    const readySpells = combatReadySpells(pj);
    readySpells.forEach((sp) => {
      items.push({
        label: "Sortilegio · " + sp.name + " (" + sp.pp + " PP" +
          (sp.directed ? ", dirigidos" : "") + ")",
        fn: () => castSpell(sp, "combat"),
      });
    });
    if (!readySpells.length && (pj.spells || []).length) {
      const hasCombat = (pj.spells || []).some((id) => {
        const s = G && G.spellOf(id);
        return s && (s.where === "combat" || s.where === "any");
      });
      if (hasCombat) {
        items.push({
          label: "⚠ Sin sortilegios preparados (ficha → Sortilegios)",
          fn: () => {
            narrate("<p>Tenés hechizos aprendidos pero ninguno marcado para combate. Andá a la <strong>ficha</strong>, sección Sortilegios, y tildá los que querés usar.</p>");
            setChoices([{ label: "Volver al combate", primary: true, fn: combatMenu }]);
          },
        });
      }
    }
    items.push({
      label: (fight.foe && (fight.foe.overmatch || fight.foe._intent === "limit"))
        ? "Huir · esto te supera"
        : "Huir",
      ask: "Huir",
      open: true,
      fn: tryFleeFight,
    });
    setChoices(items);
  }

  function applyBleed() {
    if (fight.bleed) {
      S.hits -= fight.bleed;
      clampHits();
    }
    if (fight.foe.bleed) fight.foe.hitsNow -= fight.foe.bleed;
  }

  function playerSwing(roll, opts) {
    opts = opts || {};
    const pj = window.ROL_PJ;
    const w = myWeapon(fight.foe.armor, fight.round > 1);
    const foeName = fight.foe.name;
    const raw = (roll.parts && Math.abs(roll.parts[0])) || roll.value;
    const has = (id) => M.armaNacimientoHas && M.armaNacimientoHas(pj, id);
    let fumbleCap = w.meta.fumble;
    if (has("sin_pifia")) fumbleCap = 0;
    if (raw <= fumbleCap) {
      const prose = K.strikeProse({ you: true, foeName, weapon: w, fumble: true });
      battlePunch("you", 0, { miss: true });
      if (J) J.addMomentum(S, -1);
      narrate(
        combatStatus() + K.formatStrikeHtml(prose) +
        (J ? J.verbal("pifia", 0.85) : "") +
        (J ? J.rollCard({ label: "Pifia", raw: raw, mods: ["≤" + fumbleCap] }) : "")
      );
      setChoices([{ label: "Aguantar", primary: true, fn: () => foeTurn(0) }]);
      log("Pifia.");
      return;
    }
    const parry = Math.floor(w.bo * (opts.parryFrac || 0));
    const tired = tiredMod();
    const mods = ["BO " + w.bo];
    if (parry) mods.push("parada −" + parry);
    if (fight.act) mods.push("act " + (fight.act >= 0 ? "+" : "") + fight.act);
    if (tired) mods.push("cansancio " + tired);
    let bo = Math.max(0, w.bo - parry + fight.act + tired);
    if (has("primera_sangre") && !fight.birthFirstBlood) {
      bo += 12;
      mods.push("primera sangre +12");
      fight.birthFirstBlood = true;
    }
    if (S.shotBoost && w.missile) {
      bo += S.shotBoost;
      mods.push("shot +" + S.shotBoost);
      S.shotBoost = 0;
    }
    if (opts.aim || S.aimNext) {
      bo += 10;
      mods.push("apuntar +10");
      S.aimNext = false;
      spendEnergy(8);
    }
    if (opts.push) {
      bo += opts.push;
      mods.push("empuje +" + opts.push);
    }
    if (opts.mom) {
      bo += opts.mom;
      mods.push("ímpetu +" + opts.mom);
    }
    if (S.inspiration) {
      bo += 8;
      mods.push("inspiración +8");
      S.inspiration = false;
    }
    if (S.blessing > 0) {
      bo += 5;
      mods.push("bendición +5");
      S.blessing -= 1;
    }
    if (S.ambushBonus) {
      bo += S.ambushBonus;
      mods.push("emboscada +" + S.ambushBonus);
      S.ambushBonus = 0;
    }
    if (O) {
      const pb = O.personalBonus(pj, "combat");
      const est = O.estiloOf(pj);
      bo += pb || 0;
      bo += est.bo || 0;
      if (pb) mods.push("alma +" + pb);
      if (est.bo) mods.push("estilo +" + est.bo);
      if (pj && pj.miedo) {
        const pen = O.miedoPen(pj, { foe: fight.foe && fight.foe._foeId, night: isNight(S.hour) });
        bo += pen;
        if (pen) mods.push("miedo " + pen);
      }
    }
    if (S.allyRounds > 0) {
      bo += 8;
      mods.push("ayuda +8");
      S.allyRounds -= 1;
    }
    if (S.mountedCombat) { bo += 5; mods.push("montado +5"); }
    if (S.disarmed) { bo -= 25; mods.push("desarmado −25"); }
    let almaDmg = 0;
    if (window.ALMA && window.ALMA.combatMod) {
      const am = window.ALMA.combatMod(pj, fight.foe);
      if (am.bo) {
        bo += am.bo;
        (am.notes || []).forEach((n) => mods.push(n));
      }
      almaDmg = am.dmg || 0;
    }
    if (window.VALAR_DON && window.VALAR_DON.combatMod) {
      const vm = window.VALAR_DON.combatMod(pj, fight.foe);
      if (vm.bo) {
        bo += vm.bo;
        (vm.notes || []).forEach((n) => mods.push(n));
      }
    }
    const lit = window.VALAR_DON && window.VALAR_DON.lightsTheDark && window.VALAR_DON.lightsTheDark(pj);
    const nightLike = S.eclipse || (isNight(S.hour) && !(S.lightHours > 0) && !(M.nightSight && M.nightSight(pj)));
    const dark = nightLike && !lit;
    if (dark && !has("noche_amiga")) {
      bo -= 10;
      mods.push("noche −10");
    } else if (dark && has("noche_amiga")) {
      mods.push("noche amiga");
    } else if (lit && nightLike) {
      const night = window.VALAR_DON.nightLight ? window.VALAR_DON.nightLight(pj) : { bo: 6 + (window.VALAR_DON.nv(pj) || 1), note: "luz" };
      bo += night.bo || 0;
      mods.push(night.note || "luz de los Valar");
    }
    if (J) {
      const wc = J.weatherCombatMod(S);
      if (wc) { bo += wc; mods.push("clima " + wc); }
    }
    const wear = has("sin_desgaste") ? 0 : Math.min(15, (S.weaponWear || 0) * 2);
    if (wear) { bo -= wear; mods.push("desgaste −" + wear); }
    if (S.guardUp) {
      S.guardUp = 0;
    }
    fight.parryNow = parry;
    const total = roll.value + bo - fight.foe.bd;
    mods.push("vs BD " + fight.foe.bd);
    const card = J ? J.rollCard({
      label: opts.aim ? "Disparo apuntado" : "Ataque",
      raw: roll.value,
      total: total,
      mods: mods,
      tn: fight.foe.bd + 40,
    }) : "";
    const at = K.lookupAT(total, fight.foe.armor, w);
    if (at.miss) {
      const prose = K.strikeProse({ you: true, foeName, weapon: w, at, miss: true });
      battlePunch("foe", 0, { miss: true });
      if (J) J.addMomentum(S, -1);
      const petMiss = petAssistAttack();
      narrate(combatStatus() + K.formatStrikeHtml(prose) + card + (J ? J.verbal("combate", 0.4) : "") + petMiss);
      if (fight.foe.hitsNow <= 0) {
        setChoices([{ label: "Se acabó", primary: true, fn: victory }]);
        log("El compañero remató.");
        return;
      }
      setChoices([{ label: "Lo que viene", primary: true, fn: () => foeTurn(0) }]);
      log("Fallaste.");
      return;
    }
    fight.foe.hitsNow -= at.hits;
    if (almaDmg) fight.foe.hitsNow -= almaDmg;
    drainFoeEnergy(8 + at.hits);
    const petHit = petAssistAttack();
    if ((at.hits >= 8 || at.crit) && !has("sin_desgaste")) S.weaponWear = (S.weaponWear || 0) + 1;
    if (has("stun_1")) fight.foe.stun = (fight.foe.stun || 0) + 1;
    if (has("veneno") && at.hits > 0) fight.foe.bleed = (fight.foe.bleed || 0) + 1;
    battlePunch("foe", at.hits, { crit: !!at.crit });
    if (J) J.addMomentum(S, at.crit ? 2 : 1);
    if (at.crit) {
      let letter = at.crit;
      if (has("critico_cruel") && letter !== "E") {
        const bump = { A: "B", B: "C", C: "D", D: "E" };
        letter = bump[letter] || letter;
      }
      narrate(
        combatStatus() +
        "<p>" + (w.missile
          ? "La flecha encuentra carne — todavía no se sabe dónde, ni cuánto."
          : "El golpe entra de verdad. Algo se rompe — el crítico lo dirá.") + "</p>" +
        (has("critico_cruel") && letter !== at.crit ? "<p class='mech'>Crítico cruel: " + at.crit + " → " + letter + "</p>" : "") +
        (O ? "<p class='brush'>" + O.critLine() + "</p>" : "") +
        (J ? J.verbal("critico", 0.9) : "") + card
      );
      askRoll("¿Dónde hirió?", (cr) => {
        const c = K.resolveCrit(cr.value, letter, (w.meta && w.meta.crit) || w.crit || "tajo");
        if (has("sed_de_oro") && c.stun > 0) c.stun += 1;
        fight.foe.hitsNow -= c.extra;
        fight.foe.stun += c.stun;
        fight.foe.bleed += c.bleed;
        fight.foe.act += c.act;
        drainFoeEnergy(12 + c.extra);
        if (c.ko) fight.foe.hitsNow = 0;
        if (c.extra) battlePunch("foe", c.extra, { crit: true });
        showDie(cr);
        const prose = K.strikeProse({ you: true, foeName, weapon: w, at, crit: c });
        narrate(combatStatus() + K.formatStrikeHtml(prose) +
          (has("veneno") ? "<p class='mech'>Veneno del arma: el sangrado se agrava.</p>" : "") +
          (has("stun_1") ? "<p class='mech'>El arma aturde.</p>" : "") +
          petHit);
        if (fight.foe.hitsNow <= 0) {
          setChoices([{ label: "Se acabó", primary: true, fn: victory }]);
          return;
        }
        setChoices([{ label: "Lo que viene", primary: true, fn: () => foeTurn(0) }]);
      }, false);
      setChoices([]);
      return;
    }
    const prose = K.strikeProse({ you: true, foeName, weapon: w, at });
    narrate(
      combatStatus() + K.formatStrikeHtml(prose) + card + (J ? J.verbal("combate", 0.35) : "") +
      petHit +
      (almaDmg ? "<p class='mech'>El arma de alma reclama +" + almaDmg + ".</p>" : "") +
      (has("stun_1") ? "<p class='mech'>El arma aturde 1 asalto.</p>" : "") +
      (has("veneno") ? "<p class='mech'>Veneno: sangrado +1.</p>" : "")
    );
    if (fight.foe.hitsNow <= 0) {
      setChoices([{ label: "Se acabó", primary: true, fn: victory }]);
      return;
    }
    setChoices([{ label: "Lo que viene", primary: true, fn: () => foeTurn(0) }]);
  }

  function petFightLine(pj) {
    const pet = pj && pj.pet;
    if (!pet) return "";
    const now = pet.hitsNow != null ? pet.hitsNow : pet.hits;
    const down = now <= 0;
    return "<em class='fight-pet'>" + pet.name + " · nv." + (pet.nivel || 1) +
      " · BO " + (pet.bo || 0) + " · BD " + (pet.bd || 0) +
      " · " + Math.max(0, now) + "/" + (pet.hits || 0) + " PV" +
      (down ? " · caído este asalto" : "") + "</em>";
  }

  function petAssistAttack() {
    const pet = window.ROL_PJ && window.ROL_PJ.pet;
    if (!pet || !fight) return "";
    if (pet.hitsNow != null && pet.hitsNow <= 0) return "";
    const roll = M.rollOpen();
    const bo = Number(pet.bo) || 10;
    const total = roll.value + bo - (fight.foe.bd || 0);
    const at = K.lookupAT(total, fight.foe.armor, "daga");
    const verb = pet.species === "ave" ? "se lanza en picada" : "salta";
    if (at.miss) {
      return "<p class='mech'>" + pet.name + " " + verb +
        ". El Master tira " + roll.value + " + BO " + bo +
        " vs BD " + fight.foe.bd + " = " + total + ". No alcanza.</p>";
    }
    fight.foe.hitsNow -= at.hits;
    drainFoeEnergy(4 + at.hits);
    return "<p class='mech'>" + pet.name + " " + verb +
      ". Master " + roll.value + " + BO " + bo +
      " vs BD " + fight.foe.bd + " = " + total +
      " · " + at.hits + " PV" + (at.crit ? " · crítico " + at.crit : "") + ".</p>";
  }

  function petAssistDefense(incomingHits) {
    const pet = window.ROL_PJ && window.ROL_PJ.pet;
    if (!pet || !incomingHits) return { html: "", blocked: 0 };
    if (pet.hitsNow != null && pet.hitsNow <= 0) return { html: "", blocked: 0 };
    const roll = M.rollOpen();
    const bd = Number(pet.bd) || 10;
    const total = roll.value + bd;
    const band = M.mt2(total);
    if (!band.ok) {
      return {
        html: "<p class='mech'>" + pet.name + " intenta cubrir. Master " + roll.value +
          " + BD " + bd + " = " + total + ". " + band.label + ".</p>",
        blocked: 0,
      };
    }
    const blocked = Math.min(incomingHits, Math.max(1, Math.round(bd / 4)));
    pet.hitsNow = (pet.hitsNow != null ? pet.hitsNow : pet.hits) - Math.max(1, Math.round(blocked / 2));
    if (pet.hitsNow < 0) pet.hitsNow = 0;
    return {
      html: "<p class='mech'>" + pet.name + " se interpone. Master " + roll.value +
        " + BD " + bd + " = " + total + " · absorbe " + blocked +
        " · le quedan " + pet.hitsNow + " PV.</p>",
      blocked: blocked,
    };
  }

  function foeTurn(surpriseBo) {
    if (!fight) return;
    const f = fight.foe;
    if (window.ALMA && window.ROL_PJ && window.ROL_PJ.almas) {
      const orc = /orco|goblin|uruk|huarg/i.test((f._foeId || "") + " " + (f.name || ""));
      const terror = (window.ROL_PJ.almas || []).some((a) =>
        a.gift === "terror-orco" && window.ALMA && window.ALMA.weaponGiftActive(window.ROL_PJ, a)
      );
      if (orc && terror && Math.random() < 0.14) {
        narrate(combatStatus() + "<p class='mech'>Orcrist: el orco ve el filo y se quiebra un asalto.</p>");
        setChoices([{ label: "Aprovechar", primary: true, fn: combatMenu }]);
        return;
      }
    }
    if (fight.foe.stun > 0) {
      fight.foe.stun -= 1;
      narrate(
        combatStatus() +
        "<p>" + fight.foe.name + " no ataca. Se cubre a duras penas, con la cabeza todavía dando vueltas — el golpe anterior no le deja pensar en otra cosa.</p>"
      );
      endRound();
      return;
    }
    if (f.hitsNow > 0 && f.hitsNow <= f.hits * 0.3 && Math.random() < 0.35) {
      narrate(combatStatus() + "<p>" + f.name + " ve la muerte de cerca y huye. El polvo se lo traga.</p>");
      awardXp(120, "enemigo huye");
      const after = fight.after;
      fight = null;
      hideBattleArena();
      setChoices([{ label: "Seguir", primary: true, fn: after || afterEncounter }]);
      return;
    }
    const roll = M.rollOpen();
    showDie(roll);
    const wMeta = K.WEAPONS[fight.foe.weapon] || K.WEAPONS["espada corta"];
    const foeWeapon = {
      name: fight.foe.weapon || "arma",
      missile: false,
      meta: wMeta,
      crit: wMeta.crit,
    };
    const raw = (roll.parts && Math.abs(roll.parts[0])) || roll.value;
    if (raw <= wMeta.fumble) {
      const prose = K.strikeProse({ you: false, foeName: fight.foe.name, weapon: foeWeapon, fumble: true });
      battlePunch("foe", 0, { miss: true });
      narrate(combatStatus() + K.formatStrikeHtml(prose));
      endRound();
      return;
    }
    const theirBo = fight.foe.bo + (surpriseBo || 0) + (fight.foe.act || 0)
      + (fight.foe.hitsNow <= fight.foe.hits * 0.4 ? -10 : 0);
    const myBd = db() + (fight.parryNow || 0) + (S.dbBoost || 0) +
      ((O && O.estiloOf(window.ROL_PJ).db) || 0);
    const total = roll.value + theirBo - myBd;
    const armor = (XP && XP.playerArmorTier)
      ? XP.playerArmorTier(window.ROL_PJ)
      : "none";
    const at = K.lookupAT(total, armor, fight.foe.weapon);
    fight.parryNow = 0;
    if (at.miss) {
      const prose = K.strikeProse({ you: false, foeName: fight.foe.name, weapon: foeWeapon, at, miss: true });
      battlePunch("you", 0, { miss: true });
      narrate(combatStatus() + K.formatStrikeHtml(prose));
      endRound();
      return;
    }
    S.hits -= at.hits;
    const cover = petAssistDefense(at.hits);
    if (cover.blocked) S.hits += cover.blocked;
    clampHits();
    battlePunch("you", at.hits, { crit: !!at.crit });
    let crit = null;
    if (at.crit) {
      const cr = M.rollD100();
      crit = K.resolveCrit(cr.value, at.crit, foeWeapon.crit || "tajo");
      S.hits -= crit.extra;
      fight.stun += crit.stun;
      fight.bleed += crit.bleed;
      fight.act += crit.act;
      clampHits();
      if (crit.extra) battlePunch("you", crit.extra, { crit: true });
      if (!S.wound && Math.random() < 0.4) {
        S.wound = Math.random() < 0.5 ? "brazo" : "pierna";
        if (O && O.appendJournal) O.appendJournal(S, "Herida persistente: " + S.wound);
      }
    }
    const prose = K.strikeProse({
      you: false,
      foeName: fight.foe.name,
      weapon: foeWeapon,
      at,
      crit,
      toward: "self",
    });
    narrate(
      combatStatus() + K.formatStrikeHtml(prose) +
      cover.html
    );
    paintHud();
    if (S.hits <= 0) {
      setChoices([{ label: "Caés", primary: true, fn: downed }]);
      return;
    }
    endRound();
  }

  function endRound() {
    if (fight.stun > 0) fight.stun -= 1;
    if (S.shieldRounds > 0) S.shieldRounds -= 1;
    fight.round += 1;
    spendEnergy(4);
    saveState();
    setChoices([{ label: "Seguir", primary: true, fn: combatMenu }]);
  }

  function tryFleeFight(roll) {
    const over = fight && fight.foe && (fight.foe.overmatch || fight.foe._intent === "limit");
    const t = roll.value + skillBonus("acechar") + tiredMod() + (over ? 20 : 0);
    const band = M.mt2(t);
    if (band.ok) {
      spendEnergy(12);
      const after = fight && fight.after;
      const hunted = fight && fight.foe && fight.foe._intent === "hunter";
      fight = null;
      hideBattleArena();
      S.phase = S.delve ? "delve" : "travel";
      if (hunted && G && G.addShadowHeat) G.addShadowHeat(S, 2);
      narrate(
        "<p>" + band.label + ". Huís. No es gloria: es seguir teniendo nombre.</p>" +
        (over ? "<p class='mech'>Ese era el límite. Lo viste. Seguir vivo es parte de la medida.</p>" : "")
      );
      setChoices([{ label: "Seguir", primary: true, fn: after || afterEncounter }]);
      return;
    }
    narrate("<p>" + band.label + " (" + t + "). No hay zarzal que alcance. Vuelven a vos.</p>");
    setChoices([{ label: "Aguantar su ataque", primary: true, fn: () => foeTurn(10) }]);
  }

  function almaBondChoice(item, then) {
    if (!item || !window.ALMA) return [];
    return [{
      label: "Unir " + item.name + " al alma",
      primary: true,
      fn: () => {
        const res = window.ALMA.bond(window.ROL_PJ, item);
        savePj();
        if (window.ROL_FICHA && window.ROL_FICHA.refresh) window.ROL_FICHA.refresh();
        const live = window.ALMA.liveOf(window.ROL_PJ, item.almaId);
        const gift = live && window.ALMA.giftText ? window.ALMA.giftText(live) : "";
        narrate(
          "<p>" + ((res && res.msg) || "El objeto se une.") + "</p>" +
          (gift ? "<p class='mech'>" + gift + "</p>" : "")
        );
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
        paintHud();
      },
    }];
  }

  function victory() {
    const foe = fight && fight.foe;
    const name = foe ? foe.name : "el otro";
    const after = fight && fight.after;
    const pj = window.ROL_PJ;

    if (fight && fight.queue && fight.queue.length) {
      awardXp(180, "caída");
      const next = fight.queue.shift();
      fight.foe = next;
      fight.round = 1;
      fight.act = Math.max(0, (fight.act || 0) - 5);
      fight.stun = 0;
      showBattleArena(next);
      setTitle(next.name + (fight.queue.length ? " · +" + fight.queue.length : ""));
      narrate(
        combatStatus() +
        "<p>" + name + " cae. No alcanza: <strong>" + next.name + "</strong> ya está encima.</p>" +
        "<p>" + next.look + "</p>" +
        "<p class='mech'>+180 PX · quedan " + (fight.queue.length + 1) + " en pie (contándote a este).</p>"
      );
      paintHud();
      setChoices([{ label: "Seguir el asalto", primary: true, fn: combatMenu }]);
      return;
    }

    const wasBoss = !!(fight && fight.boss);
    const foeIdAlma = foe && (foe._foeId || foe.id);
    S.lastKill = foe ? {
      id: foe._foeId || foe.id,
      name: foe.name,
      nivel: foe.nivel,
      tier: foe.tier,
      boss: wasBoss || !!foe.boss,
    } : null;

    fight = null;
    hideBattleArena();
    if (S.dbBoost) S.dbBoost = 0;
    S.shieldRounds = 0;
    S.warCryReady = true;
    spendEnergy(8);
    let xpWin = J ? J.scaleVictoryXp(350, foe) : 350;
    if (foe && foe._intent === "prey") xpWin = Math.round(xpWin * 0.55);
    else if (foe && foe._intent === "hunter") xpWin = Math.round(xpWin * 1.28);
    else if (foe && foe._intent === "limit") xpWin = Math.round(xpWin * 1.5);
    awardXp(xpWin, "victoria");
    let shadowNote = "";
    if (G && G.addShadowHeat && foe) {
      const rose = G.addShadowHeat(S, G.heatFromVictory(foe, { boss: wasBoss, intent: foe._intent }));
      if (foe._intent === "prey") {
        shadowNote = "<p>No fue prueba. Fue el mundo enterándose de que ya no sos fácil.</p>";
      } else if (foe._intent === "hunter") {
        shadowNote = "<p>Cayó quien vino a cortarte. El este va a mandar otro — o algo peor.</p>";
      } else if (foe._intent === "limit") {
        shadowNote = notice("sombra", "<p>Te mediste con lo que te superaba. Y seguís de pie. Eso también viaja.</p>");
      }
      if (rose.rose) {
        shadowNote += notice("sombra", "<p><strong>" + rose.tier.label + "</strong>. " + rose.tier.line + "</p>");
      }
    }
    if (J) {
      J.postFightBreath(S);
      J.addMomentum(S, 2);
    }
    let epithetNote = "";
    let bountyNote = "";
    if (S.bountyId && X && X.BOUNTIES && foe) {
      const b = X.BOUNTIES.find((x) => x.id === S.bountyId);
      if (b && foe._foeId === b.foe) {
        const got = gainGold(b.gold, "Recompensa");
        awardXp(b.xp, "recompensa");
        S.bountiesDone = S.bountiesDone || [];
        if (S.bountiesDone.indexOf(b.id) < 0) S.bountiesDone.push(b.id);
        S.bountyId = null;
        bountyNote = "<p class='loot-card'>Cartel cumplido: +" + got + " oro · +" + b.xp + " PX</p>";
      }
    }
    if (pj) {
      pj.armaKills = (Number(pj.armaKills) || 0) + 1;
      if (!pj.armaEpithet && pj.armaKills >= 3 && G && Math.random() < 0.55) {
        pj.armaEpithet = G.pick(G.EPITHETS);
        epithetNote = "<p class='loot-card'>El arma ya no es solo acero: la gente va a decir <strong>«" + pj.armaEpithet + "»</strong>.</p>";
      }
      if (!pj.apodo && O && Math.random() < 0.35) {
        pj.apodo = O.nicknameFor(pj, placeLabel());
        epithetNote += "<p class='mech'>Empiezan a decirte: " + pj.apodo + "</p>";
      }
      if (Math.random() < 0.06) {
        pj.armaBonus = (Number(pj.armaBonus) || 0) + 5;
        epithetNote += "<p class='loot-card'>Entre el botín, un filo que no es corriente: el arma gana <strong>+5</strong> (eco legendario).</p>";
        if (O && O.markAchievement) O.markAchievement(S, "legendaria");
      }
      if (pj.pet && XP && XP.petGrowth) XP.petGrowth(pj.pet, Math.round(xpWin / 3));
      savePj();
    }
    let valarNote = "";
    const valarReveal = false;
    if (pj && window.VALAR_DON && window.VALAR_DON.growth) {
      valarNote = window.VALAR_DON.growth(pj, Math.round(xpWin * 0.4)) || "";
      if (valarNote) savePj();
    }
    let almaNote = "";
    let almaDrop = null;
    if (pj && window.ALMA) {
      almaNote = window.ALMA.growth(pj, Math.round(xpWin * 0.4)) || "";
      if (wasBoss) {
        const rolled = window.ALMA.rollFromBoss(pj, foeIdAlma);
        if (rolled && window.ROL_FICHA && window.ROL_FICHA.addItem) {
          almaDrop = window.ROL_FICHA.addItem(pj, rolled, { at: placeLabel(), day: S.day });
          almaNote += notice("alma",
            "<p>✦ <strong>" + almaDrop.name + "</strong> · «" + (almaDrop.epithet || "") + "»</p>" +
            "<p>" + (almaDrop.detail || "") + "</p>" +
            "<p class='mech'>Tier rojo. No sale de un cofre: el jefe lo soltó. Unila al alma y crece con vos.</p>");
        }
      }
      savePj();
    }
    if (O && O.appendJournal) O.appendJournal(S, "Victoria contra " + name);
    if (O && O.markAchievement) O.markAchievement(S, "victoria");
    S.honor = Math.min(100, (S.honor || 50) + 2);
    if (S.omen) consumeOmen(null);
    if (S.delve) {
      S.phase = "delve";
      saveState();
      paintHud();
      const site = delveSite();
      const room = delveRoom();
      setScene(valarReveal ? "rivendel.png" : (site ? site.image : roadImage()),
        valarReveal ? "El cielo se abre un instante." : (room ? room.name : "La sala"));
      setTitle(valarReveal ? "Una presencia" : ((site ? site.title : "Delve") + " · Victoria"));
      narrate(
        "<p>" + name + " cae. La piedra vuelve a tragarse el ruido; la sala queda otra vez tuya.</p>" +
        epithetNote + bountyNote + almaNote + shadowNote + valarNote +
        brush("victoria", 0.9) +
        (J ? J.verbal("victoria", 0.8) : "") +
        "<p class='mech'>+" + xpWin + " PX de combate" +
        (J ? " · +6 energía (aliento)" : "") + ".</p>"
      );
      setChoices(almaBondChoice(almaDrop, after || showDelveRoom).concat([
        { label: "Revisar la sala", ask: "Percepción", open: true, primary: !almaDrop, fn: (r) => searchPlace(r, after || showDelveRoom) },
        { label: "Seguir adelante", primary: !almaDrop, fn: () => { S.lastKill = null; (after || showDelveRoom)(); } },
      ]));
      log("Fin del combate (delve).");
      return;
    }
    S.phase = "travel";
    saveState();
    paintHud();
    setScene(valarReveal ? "rivendel.png" : roadImage(),
      valarReveal ? "El cielo se abre un instante." : "El camino, después.");
    setTitle(valarReveal ? "Una presencia" : "Quedó el camino");
    narrate(
      "<p>" + name + " ya no está de pie. El polvo baja despacio sobre un cuerpo que hace un momento quería tu muerte. El viento —si hay viento— no celebra: solo sigue.</p>" +
      epithetNote + bountyNote + almaNote + shadowNote + valarNote +
      brush("victoria", 0.9) +
      (J ? J.verbal("victoria", 0.8) : "") +
      "<p class='mech'>+" + xpWin + " PX de combate (pendientes hasta la próxima ciudad)" +
      (J ? " · +6 energía (aliento)" : "") + ".</p>" +
      "<p>Hay un zurrón, tal vez más. Revisar es arriesgar los dados del Master; seguir es dejar preguntas sin respuesta.</p>"
    );
    setChoices(almaBondChoice(almaDrop, after || afterEncounter).concat([
      { label: "Revisar el lugar", ask: "Percepción", open: true, primary: !almaDrop, fn: (r) => searchPlace(r, after || afterEncounter) },
      {
        label: "Interrogar / registrar con cuidado",
        ask: "Liderazgo",
        open: true,
        fn: (r) => {
          S.lastKill = null;
          const t = r.value + skillBonus("liderazgo") + skillBonus("percepcion") / 2;
          if (M.mt2(t).ok) {
            gainGold(3 + Math.floor(Math.random() * 8), "Interrogatorio");
            awardXp(40, "interrogar");
            if (Math.random() < 0.3) S.rumor = true;
            narrate("<p>Hay monedas. Hay una palabra. Alcanza.</p>");
          } else {
            narrate("<p>Nada útil. Solo el silencio después.</p>");
          }
          setChoices([{ label: "Seguir", primary: true, fn: after || afterEncounter }]);
        },
      },
      { label: "Seguir sin mirar", fn: () => { S.lastKill = null; (after || afterEncounter)(); } },
    ]));
    log("Fin del combate.");
  }

  function downed() {
    fight = null;
    hideBattleArena();
    S.lastKill = null;
    S.hits = 1;
    S.energy = 10;
    S.hour = 8;
    S.day += 1;
    S.phase = "travel";
    S.badNights = (S.badNights || 0) + 2;
    if (!S.scar && Math.random() < 0.55) S.scar = true;
    if (!S.disease && Math.random() < 0.35) S.disease = 1;
    saveState();
    paintHud();
    setScene("campamento.png", "Despertar barato. El básico no es novela: 0 PV es caer.");
    setTitle("Caíste");
    narrate(
      "<p>0 PV. El básico no te mata siempre de una: te apaga. Despertás al alba, destrozado, con 1 PV. Alguien no quiso el trabajo de enterrar — o no hubo nadie. El viaje sigue, más corto de orgullo.</p>" +
      (S.scar ? "<p class='mech'>Cicatriz: el cuerpo recuerda (+2 a tiradas por dureza, pero duele mirarse).</p>" : "") +
      (S.disease ? "<p class='mech'>Fiebre leve. Buscá curandero en ciudad (−8 a tiradas hasta curarte).</p>" : "")
    );
    setChoices([{ label: "Arrastrarse", primary: true, fn: () => {
      restoreDestPending();
      if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
      else renderRoad("Cada paso cuenta. Descansá en cuanto puedas.");
    } }]);
    log("Caído.");
  }



  /* ——— obra · 100 ideas (hooks) ——— */

  function obraTickWorld() {
    if (!O) return;
    S.season = O.seasonOf(S.day);
    if (!S.worldEvent || (S.worldEvent.day != null && S.day - S.worldEvent.day > 5)) {
      const ev = O.rollWorldEvent(S.day);
      if (ev) {
        S.worldEvent = ev;
        S.priceMod = ev.price || 1;
        S.flood = !!ev.blockSwim;
        S.eclipse = ev.id === "eclipse";
        S.fairToday = !!ev.shop;
        if (ev.disease && Math.random() < 0.25) S.disease = 1;
        if (O.appendJournal) O.appendJournal(S, ev.line);
      }
    }
  }

  function obraChapter(place) {
    if (!O || !place) return "";
    const title = O.chapterFor(place.id);
    if (!title) return "";
    S.chapterShown = S.chapterShown || {};
    if (S.chapterShown[place.id]) return "";
    S.chapterShown[place.id] = true;
    if (O.appendJournal) O.appendJournal(S, title);
    if (O.markAchievement) O.markAchievement(S, "cap-" + place.id);
    return "<p class='loot-card'>" + title + "</p>";
  }

  function obraCheckAmbition() {
    const pj = window.ROL_PJ;
    if (!pj || !O || !pj.ambicion) return;
    const a = O.AMBICIONES.find((x) => x.id === pj.ambicion);
    if (!a || pj.ambicionDone) return;
    let ok = false;
    if (a.place && S.placeId === a.place && (fameOf(a.place) >= (a.fame || 0))) ok = true;
    if (a.place && !a.fame && S.placeId === a.place && (S.visited || []).indexOf(a.place) >= 0) ok = true;
    if (a.gold && (pj.oro || 0) >= a.gold) ok = true;
    if (a.nivel && (pj.nivel || 1) >= a.nivel) ok = true;
    if (a.spell && (pj.spells || []).length) ok = true;
    if (ok) {
      pj.ambicionDone = true;
      awardXp(a.xp || 200, "ambición");
      savePj();
      if (O.appendJournal) O.appendJournal(S, "Ambición cumplida: " + a.name);
      if (O.markAchievement) O.markAchievement(S, "ambicion");
    }
  }

  function obraExportChronicle() {
    const pj = window.ROL_PJ;
    if (!O) return;
    const txt = O.exportChronicle(pj, S);
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cronica-" + ((pj && pj.nombre) || "viaje").replace(/\s+/g, "-") + ".txt";
    a.click();
    URL.revokeObjectURL(a.href);
    narrate("<p>La crónica se bajó a un archivo. El camino queda escrito.</p>");
    setChoices([{ label: "Seguir", primary: true, fn: () => renderRoad() }]);
  }

  function obraShareCode() {
    try {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ S: S, pj: window.ROL_PJ }))));
      narrate("<p class='mech'>Código de mesa (copiá a mano si querés guardar):</p><p class='note' style='word-break:break-all;font-size:0.75rem'>" + payload.slice(0, 280) + "…</p>");
    } catch (e) {
      narrate("<p>No se pudo armar el código.</p>");
    }
    setChoices([{ label: "Seguir", primary: true, fn: () => renderRoad() }]);
  }

  /* ——— 50 mecánicas ——— */

  function mechEat(then) {
    const pj = window.ROL_PJ;
    if (!X || !X.takeProvision(pj)) {
      narrate("<p>No hay provisiones en el zurrón. El hambre espera.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    feedHunger(40);
    restEnergy(8);
    savePj();
    paintHud();
    narrate("<p>Comés. El cuerpo deja de pelearse con vos un rato.</p><p class='mech'>Hambre " + S.hunger + "/100 · +8 energía</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechSecondWind(then) {
    if (S.secondWindDay === S.day) {
      narrate("<p>Hoy ya pediste ese milagro chico. El cuerpo no tiene otro.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    S.secondWindDay = S.day;
    restEnergy(35);
    saveState();
    paintHud();
    narrate("<p>Cerrás los ojos un segundo. El pecho responde. No es magia: es no rendirse todavía.</p><p class='mech'>+35 energía (1/día)</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechPray(then) {
    const pj = window.ROL_PJ;
    if (S.lastPrayerDay === S.day) {
      narrate("<p>Ya hablaste con lo alto hoy. No insistás.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    S.lastPrayerDay = S.day;
    if (M.ensureSpells) M.ensureSpells(pj);
    const max = M.maxPowerPoints ? M.maxPowerPoints(pj) : 0;
    if (max > 0) {
      pj.pp = Math.min(max, (pj.pp || 0) + 2);
      savePj();
    }
    awardXp(20, "oración");
    paintHud();
    narrate("<p>Un gesto. Un aliento. " + (max ? "Volvés un poco de poder." : "No hay lista de sortilegios, pero el silencio igual sirve.") + "</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechTorch(then) {
    const pj = window.ROL_PJ;
    const ok = X && (X.hasKit(pj, "antorcha") || X.hasKit(pj, "linterna") || X.hasKit(pj, "aceite"));
    if (!ok) {
      narrate("<p>Sin antorcha, linterna o aceite. La noche manda.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    S.lightHours = Math.max(S.lightHours || 0, 6);
    saveState();
    narrate("<p>Luz prestada. La noche retrocede un poco.</p><p class='mech'>Luz · 6 h</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechScout(then) {
    setChoices([{
      label: "Explorar adelante",
      ask: "Percepción",
      open: true,
      primary: true,
      fn: (r) => {
        const t = r.value + skillBonus("percepcion") + tiredMod();
        const band = M.mt2(t);
        spendEnergy(6);
        if (band.ok) {
          S.scoutBonus = 20;
          awardXp(40, "explorar");
          narrate("<p>" + band.label + ". Ves el tramo un poco mejor: quién pasó, dónde se esconde el problema.</p><p class='mech'>+20 evitación en la próxima marcha</p>");
        } else {
          S.scoutBonus = 5;
          narrate("<p>" + band.label + ". Algo intuís. No alcanza para mapear el peligro.</p>");
        }
        saveState();
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
      },
    }, { label: "Mejor no", fn: then }]);
  }

  function mechSharpen(then) {
    spendEnergy(4);
    S.shotBoost = (S.shotBoost || 0) + 4;
    S.weaponWear = Math.max(0, (S.weaponWear || 0) - 1);
    saveState();
    narrate("<p>Piedra, aceite, paciencia. El filo vuelve a opinar.</p><p class='mech'>+4 al próximo ataque · desgaste −1</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechForage(then) {
    setChoices([{
      label: "Buscar hierbas",
      ask: "Percepción",
      open: true,
      primary: true,
      fn: (r) => {
        const t = r.value + skillBonus("percepcion") + tiredMod();
        spendEnergy(8);
        if (M.mt2(t).ok) {
          stowItem({ kind: "curacion", name: "Hierbas del camino", heal: 10, uses: 1, detail: "Amargas. Funcionan." });
          awardXp(50, "hierbas");
          narrate("<p>Encontrás hojas útiles. No son milagro: son no sangrar tanto.</p>");
        } else {
          narrate("<p>Ortiga, barro, nada digno de guardar.</p>");
        }
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
      },
    }, { label: "Dejar", fn: then }]);
  }

  function mechCook(then) {
    const pj = window.ROL_PJ;
    if (!X || !X.takeProvision(pj)) {
      narrate("<p>Sin provisiones no hay cocina. Solo humo.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    feedHunger(50);
    S.cookReady = true;
    savePj();
    saveState();
    narrate("<p>Cocínás lo poco que hay. El cuerpo lo va a notar al dormir.</p><p class='mech'>Hambre baja · +5 PV extra al descanso</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechTrackPrey(then) {
    setChoices([{
      label: "Rastrear presa",
      ask: "Rastrear",
      open: true,
      primary: true,
      fn: (r) => {
        const t = r.value + skillBonus("rastrear") + tiredMod();
        spendEnergy(10);
        if (M.mt2(t).ok) {
          gainGold(4 + Math.floor(Math.random() * 6), "Caza menor");
          awardXp(60, "rastrear");
          feedHunger(15);
          narrate("<p>Hay carne. Poca. Suficiente.</p>");
        } else {
          narrate("<p>La presa te gana. Queda el cansancio.</p>");
        }
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
      },
    }, { label: "No", fn: then }]);
  }

  function mechShortRest(then) {
    advanceTime(1);
    restEnergy(18);
    feedHunger(-5);
    S.hunger = Math.min(100, (S.hunger || 0) + 5);
    paintHud();
    saveState();
    narrate("<p>Una hora. No es posada. Es no caer.</p><p class='mech'>+18 energía</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechDog(then) {
    if (S.dog) {
      S.dog = false;
      narrate("<p>El can se queda oliendo otra historia. Te quedás solo otra vez.</p>");
    } else if ((window.ROL_PJ.oro || 0) >= 5) {
      window.ROL_PJ.oro -= 5;
      S.dog = true;
      savePj();
      narrate("<p>Un perro de camino acepta pan y un sitio a tu lado. +8 evitación mientras te acompañe.</p>");
    } else {
      narrate("<p>El animal mira tu bolsillo vacío y se va.</p>");
    }
    saveState();
    paintHud();
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  function mechGamble(place) {
    const pj = window.ROL_PJ;
    setTitle("Dados · " + place.name);
    narrate("<p>Una mesa. Unos dados que no son los tuyos. Apuesta: 5 oro.</p><p class='mech'>Oro: " + (pj.oro || 0) + "</p>");
    setChoices([
      {
        label: "Apostar 5",
        ask: "Suerte",
        open: true,
        primary: true,
        fn: (r) => {
          if ((pj.oro || 0) < 5) {
            narrate("<p>No hay oro.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => hubRest(place) }]);
            return;
          }
          pj.oro -= 5;
          if (r.value >= 70) {
            pj.oro += 12;
            narrate("<p>Sale. +" + 7 + " oro neto. La mesa murmura.</p>");
          } else if (r.value >= 50) {
            pj.oro += 5;
            narrate("<p>Empate amable. Recuperás la apuesta.</p>");
          } else {
            narrate("<p>Perdés. El camino se vuelve un poco más largo.</p>");
          }
          savePj();
          paintHud();
          setChoices([
            { label: "Otra mano", fn: () => mechGamble(place) },
            { label: "A la cama", primary: true, fn: () => hubRest(place) },
          ]);
        },
      },
      { label: "Mejor no", fn: () => sceneHub(place) },
    ]);
  }

  function mechBuyRumor(place) {
    const pj = window.ROL_PJ;
    if ((pj.oro || 0) < 4) {
      narrate("<p>Los rumores también cobran.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    pj.oro -= 4;
    S.rumor = true;
    awardXp(80, "rumor");
    savePj();
    narrate("<p>Por cuatro monedas: alguien habla del este con la boca chica. Guardás el dato.</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
  }

  function mechHireGuide(place) {
    const pj = window.ROL_PJ;
    const cost = 12;
    if ((pj.oro || 0) < cost) {
      narrate("<p>El guía escupe y se va. Sin oro no hay compañía.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    pj.oro -= cost;
    S.guideLegs = 2;
    savePj();
    saveState();
    narrate("<p>Un local conoce atajos. Te acompaña un par de marchas (+15 evitación).</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
  }

  function mechStash(place) {
    const pj = window.ROL_PJ;
    setTitle("Cofre · " + place.name);
    narrate("<p>Podés dejar oro bajo techo. O sacarlo.</p><p class='mech'>Oro encima: " + (pj.oro || 0) + " · guardado: " + (S.stashGold || 0) + "</p>");
    setChoices([
      {
        label: "Guardar 10 oro",
        fn: () => {
          if ((pj.oro || 0) < 10) {
            narrate("<p>No alcanza.</p>");
          } else {
            pj.oro -= 10;
            S.stashGold = (S.stashGold || 0) + 10;
            savePj();
            saveState();
            narrate("<p>Diez oro menos en el cinturón. Más liviano. Más seguro… si volvés.</p>");
          }
          setChoices([{ label: "Seguir", primary: true, fn: () => mechStash(place) }]);
        },
      },
      {
        label: "Retirar 10 oro",
        fn: () => {
          if ((S.stashGold || 0) < 10) {
            narrate("<p>El cofre está flaco.</p>");
          } else {
            S.stashGold -= 10;
            pj.oro = (pj.oro || 0) + 10;
            savePj();
            saveState();
            narrate("<p>El cinturón vuelve a pesar.</p>");
          }
          setChoices([{ label: "Seguir", primary: true, fn: () => mechStash(place) }]);
        },
      },
      { label: "Volver", primary: true, fn: () => sceneHub(place) },
    ]);
  }

  function mechLoan(place) {
    const pj = window.ROL_PJ;
    if ((S.debt || 0) > 0) {
      narrate("<p>Ya debés " + S.debt + " oro. Primero eso.</p>");
      setChoices([
        {
          label: "Pagar deuda",
          fn: () => {
            if ((pj.oro || 0) < S.debt) {
              narrate("<p>No alcanza.</p>");
            } else {
              pj.oro -= S.debt;
              narrate("<p>Pagás " + S.debt + ". El prestamista sonríe poco.</p>");
              S.debt = 0;
              savePj();
              saveState();
            }
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
          },
        },
        { label: "Volver", fn: () => sceneHub(place) },
      ]);
      return;
    }
    pj.oro = (pj.oro || 0) + 15;
    S.debt = 20;
    savePj();
    saveState();
    narrate("<p>Te prestan 15. Debés 20. El este no perdona intereses.</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
  }

  function mechBountyBoard(place) {
    const list = (X && X.bountiesAt(place.id) || []).filter((b) => (S.bountiesDone || []).indexOf(b.id) < 0);
    setTitle("Recompensas · " + place.name);
    if (!list.length) {
      narrate("<p>El tablón está vacío o ya cobraste lo que había.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    narrate("<p>Carteles clavados con rabia útil.</p>" + (S.bountyId ? "<p class='mech'>Activa: " + S.bountyId + "</p>" : ""));
    const items = list.map((b) => ({
      label: b.name + " (+" + b.gold + " oro)",
      fn: () => {
        S.bountyId = b.id;
        saveState();
        narrate("<p>Aceptás: <strong>" + b.name + "</strong>. Si lo derribás, volvé a cobrar.</p>");
        setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      },
    }));
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function mechBlessing(place) {
    const sacred = ["rivendel", "lothlorien", "minas-tirith", "casa-beorn"];
    if (sacred.indexOf(place.id) < 0) {
      narrate("<p>Acá no hay altar que te reconozca.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    const pj = window.ROL_PJ;
    if ((pj.oro || 0) >= 3) pj.oro -= 3;
    S.blessing = 2;
    if (M.ensureSpells) {
      M.ensureSpells(pj);
      pj.pp = Math.min(M.maxPowerPoints(pj), (pj.pp || 0) + 1);
    }
    savePj();
    saveState();
    narrate("<p>Una ofrenda. Una mano en el pecho. El próximo combate te encuentra un poco menos solo (+5 BO, 2 asaltos).</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
  }

  function mechCureDisease(place) {
    if (!S.disease) {
      narrate("<p>No hay fiebre que curar hoy.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    const pj = window.ROL_PJ;
    if ((pj.oro || 0) < 10) {
      narrate("<p>El curandero pide 10 oro.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    pj.oro -= 10;
    S.disease = 0;
    savePj();
    saveState();
    narrate("<p>Amargo. Eficaz. La fiebre se va.</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
  }

  function mechRepairWeapon(place) {
    const pj = window.ROL_PJ;
    const cost = 8 + (S.weaponWear || 0) * 3;
    if ((S.weaponWear || 0) <= 0) {
      narrate("<p>El arma está bien. El herrero se encoge de hombros.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneSmith(place) }]);
      return;
    }
    if ((pj.oro || 0) < cost) {
      narrate("<p>Cuesta " + cost + " oro enderezar esto.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneSmith(place) }]);
      return;
    }
    pj.oro -= cost;
    S.weaponWear = 0;
    savePj();
    saveState();
    narrate("<p>Martillo, temple, silencio. El desgaste se va (−" + cost + " oro).</p>");
    setChoices([{ label: "Volver", primary: true, fn: () => sceneSmith(place) }]);
  }

  function tryTollOrCaravan(avoRoll, cont) {
    const pj = window.ROL_PJ;
    const roll = Math.random();
    if (roll < 0.08) {
      setTitle("Peaje");
      narrate("<p>Unos tipos con cara de puente inventado. Piden 6 oro.</p>");
      setChoices([
        {
          label: "Pagar 6",
          fn: () => {
            if ((pj.oro || 0) >= 6) {
              pj.oro -= 6;
              savePj();
              narrate("<p>Pagás. El camino se abre con una sonrisa fea.</p>");
              setChoices([{ label: "Seguir", primary: true, fn: () => cont(avoRoll) }]);
            } else {
              narrate("<p>No hay oro. Quieren pelea.</p>");
              setChoices([{ label: "Pelear", primary: true, fn: () => startFight("rufian", { after: () => cont(avoRoll) }) }]);
            }
          },
        },
        { label: "Negarse", fn: () => startFight("rufian", { after: () => cont(avoRoll) }) },
        {
          label: "Sobornar con 4 y labia",
          ask: "Liderazgo",
          open: true,
          fn: (r) => {
            const t = r.value + skillBonus("liderazgo");
            if (M.mt2(t).ok && (pj.oro || 0) >= 4) {
              pj.oro -= 4;
              savePj();
              narrate("<p>Tragan. Barato para ellos. Barato para vos.</p>");
              setChoices([{ label: "Seguir", primary: true, fn: () => cont(avoRoll) }]);
            } else {
              narrate("<p>No cuela.</p>");
              setChoices([{ label: "Pelear", primary: true, fn: () => startFight("rufian", { after: () => cont(avoRoll) }) }]);
            }
          },
        },
      ]);
      return true;
    }
    if (roll < 0.14) {
      setTitle("Caravana");
      narrate("<p>Carros, polvo, un mercader que todavía sonríe.</p>");
      const stock = (X && X.CARAVAN) || [];
      const items = stock.map((g) => ({
        label: "Comprar · " + g.name + " (" + g.cost + ")",
        fn: () => {
          if ((pj.oro || 0) < g.cost) {
            narrate("<p>No alcanza.</p>");
            setChoices([{ label: "Seguir", primary: true, fn: () => cont(avoRoll) }]);
            return;
          }
          pj.oro -= g.cost;
          if (g.kind === "provisiones") stowItem({ kind: "provisiones", name: g.name });
          else if (g.kind === "curacion") stowItem({ kind: "curacion", name: g.name, heal: g.heal || 8, uses: 1 });
          else if (g.kind === "boost") S.shotBoost = g.boost || 2;
          savePj();
          paintHud();
          narrate("<p>Trato hecho.</p>");
          setChoices([{ label: "Seguir la marcha", primary: true, fn: () => cont(avoRoll) }]);
        },
      }));
      items.push({ label: "Saludar y seguir", primary: true, fn: () => cont(avoRoll) });
      setChoices(items);
      return true;
    }
    if (roll < 0.18 && destPending) {
      setTitle("¿Atajo?");
      narrate("<p>Un risco / un vado. Si salís bien, acortás camino.</p>");
      setChoices([
        {
          label: "Trepar atajo",
          ask: "Trepar",
          open: true,
          fn: (r) => {
            const t = r.value + skillBonus("trepar") + tiredMod();
            spendEnergy(10);
            if (M.mt2(t).ok) {
              const cut = Math.min(destPending._kmLeft * 0.2, 25);
              destPending._kmLeft = Math.max(0.5, destPending._kmLeft - cut);
              syncLegState(destPending);
              awardXp(70, "atajo");
              S.mappedShorts = S.mappedShorts || [];
              if (S.mappedShorts.indexOf(destPending.id) < 0) S.mappedShorts.push(destPending.id);
              narrate("<p>Acortás ~" + Math.round(cut) + " km. El mapa gana una nota al margen.</p>");
            } else {
              S.hits = Math.max(1, S.hits - 3);
              narrate("<p>Resbalás. −3 PV. El atajo no era para vos.</p>");
            }
            paintHud();
            setChoices([{ label: "Seguir", primary: true, fn: () => cont(avoRoll) }]);
          },
        },
        {
          label: "Nadar / vado",
          ask: "Nadar",
          open: true,
          fn: (r) => {
            const t = r.value + skillBonus("nadar") + tiredMod();
            spendEnergy(12);
            if (M.mt2(t).ok) {
              const cut = Math.min(destPending._kmLeft * 0.15, 20);
              destPending._kmLeft = Math.max(0.5, destPending._kmLeft - cut);
              syncLegState(destPending);
              awardXp(60, "vado");
              narrate("<p>Cruzás. −" + Math.round(cut) + " km.</p>");
            } else {
              S.hits = Math.max(1, S.hits - 4);
              S.hunger = Math.min(100, (S.hunger || 0) + 10);
              narrate("<p>Tragas agua. −4 PV.</p>");
            }
            paintHud();
            setChoices([{ label: "Seguir", primary: true, fn: () => cont(avoRoll) }]);
          },
        },
        { label: "Ignorar", primary: true, fn: () => cont(avoRoll) },
      ]);
      return true;
    }
    return false;
  }


  /* ——— campamento ——— */

  function proposeCamp() {
    clearPending();
    setScene("campamento.png", "Fuego bajo. El básico: 8–12 h de marcha, el resto acampados.");
    setTitle("Campamento");
    const healers = healItems();
    narrate(
      "<p>Fuego bajo. Tres turnos. La noche tiene oídos.</p>" +
      brush("camp", 0.9) +
      "<p class='mech'><strong>Dormir</strong> alcanza: recupera energía y PV (no todos). La tirada de encuentro nocturno la hace el Master a escondidas.</p>"
    );
    const items = [
      {
        label: "Dormir",
        primary: true,
        fn: () => resolveCamp(),
      },
      {
        label: "Cantar junto al fuego",
        fn: () => {
          restEnergy(12);
          awardXp(25, "canción");
          S.inspiration = true;
          paintHud();
          narrate("<p>Una canción corta. El humo sube más derecho. El cuerpo cree un poco más en el mañana.</p><p class='mech'>+12 energía · +25 PX · inspiración lista (+8 al próximo ataque)</p>");
          setChoices([
            { label: "Dormir ahora", primary: true, fn: () => resolveCamp() },
            { label: "Volver", fn: proposeCamp },
          ]);
        },
      },
      { label: "Afilar el arma", fn: () => mechSharpen(proposeCamp) },
      { label: "Buscar hierbas", fn: () => mechForage(proposeCamp) },
      { label: "Cocinar una ración", fn: () => mechCook(proposeCamp) },
      { label: "Rastrear presa", fn: () => mechTrackPrey(proposeCamp) },
      { label: "Comer", fn: () => mechEat(proposeCamp) },
      {
        label: "Vigilia (más seguro, menos cura)",
        fn: () => {
          S.campMode = "vigilia";
          saveState();
          narrate("<p>Turnos de guardia. Dormís menos. El bosque respeta un poco más.</p>");
          setChoices([{ label: "Dormir en vigilia", primary: true, fn: () => resolveCamp() }]);
        },
      },
      {
        label: "Fogata grande (más cura, más riesgo)",
        fn: () => {
          S.campMode = "ruidosa";
          saveState();
          narrate("<p>La llama es generosa. También lo son los ojos que la ven.</p>");
          setChoices([{ label: "Dormir junto al fuego alto", primary: true, fn: () => resolveCamp() }]);
        },
      },
    ];
    M.ensureSpells && M.ensureSpells(window.ROL_PJ);
    const roadSpells = ((window.ROL_PJ && window.ROL_PJ.spells) || [])
      .map((id) => G && G.spellOf(id))
      .filter((s) => s && (s.where === "road" || s.where === "any"));
    roadSpells.forEach((sp) => {
      items.push({ label: "Sortilegio · " + sp.name, fn: () => castSpell(sp, "camp") });
    });
    if (S.hits < maxPv() && healers.length) {
      healers.forEach((it) => {
        const lab = window.ROL_FICHA && window.ROL_FICHA.itemLabel
          ? window.ROL_FICHA.itemLabel(it)
          : it.name;
        items.push({
          label: "Antes · " + lab + " (+" + it.heal + " PV)",
          fn: () => useHealItem(it, proposeCamp),
        });
      });
    }
    items.push({
      label: "No acampar",
      fn: () => {
        restoreDestPending();
        if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
        else if (C.atPlace(S.km)) enterPlace(C.atPlace(S.km));
        else renderRoad("Seguís de pie, por ahora.");
      },
    });
    setChoices(items);
  }

  function resolveCamp() {
    try {
      /* §5.24: una tirada nocturna — Master a escondidas (mismo criterio que marcha). */
      const check = masterEncounterCheck(S.km, true);
      /* Acampados: −10 a evitación (básico). Se re-calcula con el total ya armado. */
      const avoTotal = check.avoTotal - 10;
      const actTotal = check.actTotal;
      const diff = actTotal - avoTotal;
      const code = M.st10Lookup(diff, C.densityOf(S.km));
      S.hour = 8;
      S.day += 1;
      if (!code) S.badNights = Math.max(0, (S.badNights || 0) - 1);
      else S.badNights = (S.badNights || 0) + 1;
      restEnergy(code ? 35 : 70);
      const healed = applyCampHeal(!!code);
      saveState();
      paintHud();
      if (code) {
        narrate(
          "<p>El descanso alcanza a dejar <strong>+" + healed.gained + " PV</strong> (" + healed.now + "/" + healed.max +
          ") antes de que la noche se rompa.</p>"
        );
        setChoices([{ label: "Qué hay ahí", primary: true, fn: () => {
          openEncounter(code, { actTotal, avoTotal, diff, density: C.densityOf(S.km) });
        } }]);
        log("Noche rota · +" + healed.gained + " PV");
        return;
      }
      setScene(isNight(8) ? "camino-noche.png" : "camino-dia.png", "Alba.");
      let omenHtml = "";
      if (G && Math.random() < 0.55) {
        const om = G.rollOmen();
        S.omen = om;
        omenHtml = "<p class='mech'>Augurio: " + om.label +
          (om.bonus ? " (+" + om.bonus + (om.skill ? " a " + om.skill : "") + " una vez)" : "") +
          ".</p>";
        if (om.energy) restEnergy(om.energy);
        if (om.xp) awardXp(om.xp, "augurio");
      }
      if (S.luckyCoin) {
        omenHtml += "<p class='mech'>Todavía tenés esa moneda del barro.</p>";
      }
      if (O && Math.random() < 0.4) {
        omenHtml += "<p class='brush'>Sueño: " + O.dreamLine() + "</p>";
        if (O.appendJournal) O.appendJournal(S, "Sueño en el campamento.");
      }
      if (Math.random() < 0.12 && O) {
        omenHtml += "<p class='mech'>" + O.silenceLine() + "</p>";
      }
      narrate(
        "<p>Nada. El fuego se apaga solo. El cuerpo vuelve un poco: <strong>+" + healed.gained + " PV</strong> (" +
        healed.now + "/" + healed.max + "). No es una posada: es no amanecer igual de roto.</p>" + omenHtml +
        brush("alba", 0.95)
      );
      restoreDestPending();
      if (destPending && destPending._kmLeft > 0.4) {
        setChoices([{ label: "Retomar el tramo", primary: true, fn: () => offerContinueLeg(destPending) }]);
      } else {
        setChoices(travelChoices());
      }
      log("Noche quieta · +" + healed.gained + " PV");
      S.campMode = "normal";
    } catch (err) {
      console.error(err);
      narrate("<p>El descanso se corta raro. Igual amanecés un poco mejor.</p>");
      restEnergy(40);
      applyCampHeal(false);
      paintHud();
      setChoices([{ label: "Seguir", primary: true, fn: () => {
        restoreDestPending();
        if (destPending && destPending._kmLeft > 0.4) offerContinueLeg(destPending);
        else renderRoad();
      } }]);
    }
  }

  /* ——— botín: el Master tira a escondidas ——— */

  /** Contenido base de un cofre (antes de mermas por destrozar). */
  function rollChestHoard(rich) {
    const master = M.rollD100().value;
    const ep = eraLoot();
    const mult = rich ? 1.6 : 1;
    const gold = Math.max(1, Math.round((18 + (master % 28) + Math.floor(Math.random() * 22)) * mult));
    const bits = { gold, reliquia: null, weapon: null, junk: null, master };
    const relRoll = ep.relicChance != null ? ep.relicChance : (rich ? 0.28 : 0.12);
    if (master >= 55 && Math.random() < relRoll) {
      bits.reliquia = rollReliquiaForEra();
    }
    if (master >= 70 && Math.random() < (rich ? 0.4 : 0.22)) {
      bits.weapon = rollWeaponFind(!!rich);
    }
    if (!bits.reliquia && !bits.weapon && Math.random() < 0.35) {
      bits.junk = {
        kind: "provisiones",
        name: Math.random() < 0.5 ? "Frasco y vendas" : "Saco de viaje",
        detail: "Sacado del cofre. Sirve en el camino.",
        heal: Math.random() < 0.5 ? 6 : undefined,
      };
    }
    return bits;
  }

  function grantChestHoard(bits, then, lead) {
    const pj = window.ROL_PJ;
    let html = lead || "";
    if (bits.gold > 0) {
      const got = gainGold(bits.gold, "Cofre");
      html += "<p class='loot-card'><strong>+" + got + " oro</strong> · total <strong>" + (pj.oro || 0) + "</strong></p>";
    }
    if (bits.reliquia) {
      stowItem(bits.reliquia);
      html += "<p class='loot-card reliquia'><strong>" + bits.reliquia.name + "</strong><br/>" + (bits.reliquia.detail || "") +
        "<br/><span class='muted'>Reliquia · arriba en el zurrón</span></p>";
    }
    if (bits.junk) {
      stowItem(bits.junk);
      html += "<p class='loot-card'><strong>" + bits.junk.name + "</strong></p>";
    }
    awardXp(90 + (bits.reliquia ? 40 : 0), "cofre");
    paintHud();
    const arm = rollArmorLoot(!!bits.reliquia || bits.master >= 60);
    if (bits.weapon) {
      const lead = html + (arm ? "<p>También hay armadura doblada en un rincón.</p>" : "") + "<p>También hay un filo envuelto en trapo.</p>";
      if (arm) html += "<p class='loot-card'><strong>" + arm.name + "</strong><br/>" + arm.detail + "</p>";
      offerEquip(bits.weapon, then, lead);
      return;
    }
    if (arm) {
      offerEquipArmor(arm, then, html);
      return;
    }
    narrate(html || "<p>El cofre está vacío de verdad.</p>");
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
  }

  /**
   * Cofre con varios intentos: cerradura, trampa, dejarlo;
   * si se agotan las vías finas → destrozar (puede merma / inutilizar).
   */
  function offerChest(then, opts) {
    opts = opts || {};
    const state = {
      lockTried: false,
      trapTried: false,
      trapClear: false,
      trapSprung: false,
      rich: !!opts.rich,
    };
    const hoard = rollChestHoard(state.rich);

    function menu(extra) {
      narrate(
        (extra || "") +
        "<p>Un cofre cerrado. El candado sonríe mal." +
        (state.trapClear ? " La trampa ya no muerde." : state.trapSprung ? " La trampa ya saltó." : " Puede haber trampa.") +
        "</p>"
      );
      const items = [];
      items.push({
        label: state.lockTried ? "Reintentar cerradura" : "Abrir cerradura",
        ask: "Cerraduras",
        open: true,
        primary: !state.lockTried,
        fn: (r) => tryLock(r),
      });
      if (!state.trapClear) {
        items.push({
          label: state.trapTried ? "Insistir con la trampa" : "Buscar / desactivar trampa",
          ask: "Trampas",
          open: true,
          fn: (r) => tryTrap(r),
        });
      }
      if (state.lockTried && state.trapTried) {
        items.push({
          label: "Destrozarlo (último recurso)",
          ask: "Fuerza / maza",
          open: true,
          primary: true,
          fn: (r) => trySmash(r),
        });
      }
      items.push({ label: "Dejarlo", fn: then });
      setChoices(items);
    }

    function tryLock(r) {
      state.lockTried = true;
      let t = r.value + skillBonus("cerraduras") + tiredMod();
      if (state.trapClear) t += 15;
      if (state.trapSprung) t -= 5;
      if (M.mt2(t).ok) {
        grantChestHoard(hoard, then,
          "<p>Clic. El candado cede sin drama.</p>" +
          "<p class='mech'>Cerraduras " + t + "</p>"
        );
        return;
      }
      menu("<p>El candado gana. Los dedos duelen — pero el cofre sigue ahí. Podés probar otra vía.</p><p class='mech'>Fallaste (" + t + ").</p>");
    }

    function tryTrap(r) {
      state.trapTried = true;
      const t = r.value + skillBonus("trampas") + tiredMod();
      if (M.mt2(t).ok) {
        state.trapClear = true;
        awardXp(70, "trampa");
        menu("<p>Había un diente de metal. Ya no. El candado sigue, pero ahora es solo metal.</p><p class='mech'>+70 PX · trampa desactivada</p>");
        return;
      }
      /* Fallo: a veces salta, a veces no encontrás nada */
      if (Math.random() < 0.55) {
        state.trapSprung = true;
        state.trapClear = true; /* ya no hay trampa que desactivar */
        const dmg = 4 + Math.floor(Math.random() * 6);
        S.hits = Math.max(1, S.hits - dmg);
        paintHud();
        menu("<p>Trampa. −" + dmg + " PV. El mecanismo quedó gastado: ya no muerde, pero el candado sigue cerrado.</p>");
      } else {
        menu("<p>No encontrás el mecanismo — o no hay. El cofre no se inmuta.</p>");
      }
    }

    function trySmash(r) {
      const t = r.value + skillBonus("bo_contundente") + (totals().FUE ? totals().FUE.total : 0) + tiredMod();
      const master = M.rollD100().value;
      /* Master alto = cofre más duro */
      const barrier = 35 + Math.floor(master * 0.35);
      if (t < barrier - 25) {
        /* fracaso duro: inutilizado */
        spendEnergy(8);
        narrate(
          "<p>El golpe parte la madera… y el contenido. Queda un montón inútil: metal doblado, tela rota, monedas que se pierden en la grieta.</p>" +
          "<p class='mech'>Tu " + t + " vs cofre " + barrier + " (Master " + master + ") · destruido sin botín</p>"
        );
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
        return;
      }
      if (t < barrier) {
        spendEnergy(6);
        narrate(
          "<p>La madera aguanta. El hombro, no tanto. El cofre sigue cerrado — podés dejarlo o insistir.</p>" +
          "<p class='mech'>Tu " + t + " vs " + barrier + " (Master " + master + ")</p>"
        );
        setChoices([
          { label: "Insistir (destrozar otra vez)", ask: "Fuerza otra vez", open: true, primary: true, fn: (r2) => trySmash(r2) },
          { label: "Dejarlo", fn: then },
        ]);
        return;
      }
      /* Abre, pero con merma según qué tan justo fue */
      const margin = t - barrier;
      let keep = 1;
      let note = "";
      const ruin = M.rollD100().value;
      if (margin < 10) {
        /* apertura justa: alto riesgo de merma */
        if (ruin <= 25) {
          keep = 0;
          note = "El cofre se abre… y se deshace. Casi no queda nada aprovechable.";
        } else if (ruin <= 65) {
          keep = 0.45;
          note = "Se abre a golpes. Parte del contenido se pierde entre astillas.";
        } else {
          keep = 0.7;
          note = "Se abre feo, pero lo suficiente. Algo se salvó.";
        }
      } else if (margin < 25) {
        if (ruin <= 15) {
          keep = 0.55;
          note = "Un golpe limpio… casi. Un poco se pierde.";
        } else {
          keep = 0.85;
          note = "La madera cede. El contenido sobrevive bastante entero.";
        }
      } else {
        keep = ruin <= 8 ? 0.75 : 1;
        note = keep < 1
          ? "Abrís de un martillazo. Una moneda se esconde en la grieta para siempre."
          : "Un golpe limpio. El cofre se rinde sin cobrar peaje al botín.";
      }
      const salvaged = {
        gold: Math.max(0, Math.round(hoard.gold * keep)),
        reliquia: keep >= 0.6 ? hoard.reliquia : (keep >= 0.4 && Math.random() < 0.5 ? hoard.reliquia : null),
        weapon: keep >= 0.75 ? hoard.weapon : null,
        junk: keep >= 0.5 ? hoard.junk : null,
      };
      if (keep <= 0) {
        narrate("<p>" + note + "</p><p class='mech'>Destrozado · sin botín útil</p>");
        setChoices([{ label: "Seguir", primary: true, fn: then }]);
        return;
      }
      grantChestHoard(salvaged, then,
        "<p>" + note + "</p>" +
        "<p class='mech'>Tu " + t + " vs " + barrier + " · se conserva ~" + Math.round(keep * 100) + "% del contenido</p>"
      );
    }

    menu((opts.lead || "") + (J ? J.helpOnce("chest1", J.tip("chest")) : "") + (J ? J.verbal("cofre", 0.5) : ""));
  }

  function applyKillLoot(masterRoll, then) {
    const kill = S.lastKill;
    const ED = window.EDAD;
    if (!kill || !ED || !ED.dropFor) return false;
    S.lastKill = null;
    const pack = ED.dropFor(kill);
    if (!pack) return false;
    const pj = window.ROL_PJ;
    const [gMin, gMax] = pack.gold;
    const span = Math.max(0, gMax - gMin);
    const gold = gMin + Math.floor((masterRoll / 100) * span);
    const got = gainGold(gold, "Botín de " + pack.name);
    let html = "<p><strong>" + pack.name + "</strong> no suelta lo mismo que un peaje de Bree.</p>";
    html += "<p class='mech'>" + pack.flavor + "</p>";
    html += "<p class='loot-card'><strong>+" + got + " oro</strong> · total <strong>" + ((pj && pj.oro) || 0) + "</strong></p>";

    const unique = pack.unique;
    const uniqueOk = unique && (pack.band >= 6 || kill.boss) && masterRoll >= 38;
    const uniqueJunk = unique && unique.junk && pack.band <= 2;

    if (uniqueJunk || (pack.junk && pack.band <= 2 && !uniqueOk)) {
      const junk = uniqueJunk
        ? { kind: "chatarra", name: unique.name, detail: unique.detail }
        : (ED.JUNK
          ? ED.JUNK[Math.floor(Math.random() * ED.JUNK.length)]
          : { name: "Pañuelo sucio", detail: "Nada de canto." });
      stowItem({ kind: "chatarra", name: junk.name, detail: junk.detail });
      html += "<p class='loot-card'>" + junk.name + " — " + (junk.detail || "") + "</p>";
      narrate(html);
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      paintHud();
      return true;
    }

    if (uniqueOk && unique.relicOnly) {
      const rel = {
        kind: "reliquia",
        name: unique.name,
        detail: unique.detail,
        legendary: true,
      };
      stowItem(rel);
      html += notice("reliquia", "<p><strong>" + unique.name + "</strong></p><p>" + unique.detail + "</p>");
      narrate(html);
      setChoices([{ label: "Guardar y seguir", primary: true, fn: then }]);
      paintHud();
      return true;
    }

    if (uniqueOk && unique.armaId) {
      const w = stowItem({
        kind: "arma",
        name: unique.name,
        detail: unique.detail,
        arma: unique.armaId,
        armaId: unique.armaId,
        bonus: unique.bonus || 0,
        epithet: unique.epithet,
        legendary: true,
      });
      offerEquip(w || {
        name: unique.name,
        detail: unique.detail,
        bonus: unique.bonus,
        legendary: true,
      }, then, html);
      return true;
    }

    if (pack.relic && Math.random() < pack.relic && masterRoll >= 62) {
      findReliquia(then, html + "<p>Entre lo suyo, algo que no es de posada.</p>");
      return true;
    }
    if (pack.weapon && Math.random() < pack.weapon && masterRoll >= 55) {
      const w = rollWeaponFind(pack.band >= 4);
      offerEquip(w, then, html + "<p>También hay un filo que no es de campesino.</p>");
      return true;
    }
    narrate(html);
    setChoices([{ label: "Seguir", primary: true, fn: then }]);
    paintHud();
    return true;
  }

  function searchPlace(playerRoll, then) {
    const t = playerRoll.value + skillBonus("percepcion") + skillBonus("rastrear") / 2 + tiredMod();
    const band = M.mt2(t);
    const master = M.rollD100().value;
    const pj = window.ROL_PJ;
    if (!band.ok) {
      narrate("<p>Revolvés el barro, el zurrón, las piedras. Si había algo, se te escapó. El lugar no confiesa.</p>");
      if (J && J.emptyStreak(S, false)) {
        /* pity next will be better - flag */
        S.lootPity = true;
      }
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    if (applyKillLoot(master, then)) return;
    /* Menos vacío, más jugoso */
    let masterRoll = master;
    if (J && S.lootPity) {
      masterRoll = Math.max(master, 60);
      S.lootPity = false;
      S.emptyLoot = 0;
    }
    if (masterRoll <= 12) {
      narrate("<p>Buscaste bien. Está limpio: alguien ya pasó, o nunca hubo nada.</p>");
      if (J) J.emptyStreak(S, false);
      paintHud();
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    if (J) J.emptyStreak(S, true);
    if (masterRoll <= 42) {
      const n = 18 + (masterRoll % 28) + Math.floor(Math.random() * 14);
      const got = gainGold(n, "Monedas en el zurrón / el barro");
      awardXp(90, "hallazgo");
      narrate(
        "<p>En el zurrón, un peso que suena a metal.</p>" +
        "<p class='loot-card'><strong>+" + got + " piezas de oro</strong> · total ahora: <strong>" + (pj.oro || 0) + "</strong>" +
        "<br/><span class='muted'>" + (J ? J.lootQuality(got, false, false) : "") + "</span></p>"
      );
      paintHud();
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    if (masterRoll <= 58) {
      const n = 8 + (masterRoll % 14);
      const got = gainGold(n, "Provisiones y unas monedas");
      restEnergy(16);
      stowItem({
        kind: "provisiones",
        name: "Provisiones de camino",
        detail: "Pan duro, frasco, manta. El cuerpo agradece (+energía).",
      });
      if (Math.random() < 0.25) {
        stowItem({ kind: "curacion", name: "Vendas de viaje", detail: "Útiles en combate.", heal: 8, uses: 2 });
      }
      narrate(
        "<p>Pan duro, un frasco, una manta que no es tuya — y unas monedas olvidadas en un bolsillo.</p>" +
        "<p class='loot-card'><strong>Provisiones</strong> · energía recuperada · <strong>+" + got + " oro</strong> (total " + (pj.oro || 0) + ")</p>"
      );
      paintHud();
      setChoices([{ label: "Seguir", primary: true, fn: then }]);
      return;
    }
    if (masterRoll <= 78) {
      offerChest(then, { rich: masterRoll >= 70 });
      return;
    }
    if (masterRoll <= 90) {
      if (Math.random() < (eraLoot().relicChance || 0.32) * 0.85) {
        findReliquia(then, "<p>No es un filo. Es metal fino, viejo, y te mira como si te conociera.</p>");
        return;
      }
      const w = rollWeaponFind(false);
      const bonusGold = 8 + Math.floor(Math.random() * 16);
      const got = gainGold(bonusGold, "Botín junto al arma");
      offerEquip(
        w,
        then,
        "<p>Envuelta en trapo, algo que no es de campesino. El filo —o la cuerda— no miente. Unas monedas acompañan.</p>" +
        "<p class='loot-card'>+" + got + " oro</p>"
      );
      paintHud();
      return;
    }
    if (Math.random() < (eraLoot().relicChance || 0.32) * 0.75 && M.rollReliquiaLoot) {
      findReliquia(then, "<p>Detrás de las piedras, un brillo que no es rocío. No hace falta entrar: la joya ya está en tu mano.</p>");
      return;
    }
    setScene("cueva-tesoro.png", "Una boca de tierra. Frío.");
    narrate("<p>Detrás de las piedras, una hendidura. Un brillo que no es rocío. El Master ya tiró: vos no viste ese dado.</p>");
    setChoices([
      { label: "Entrar", primary: true, fn: () => sceneCueva(then, { rich: true }) },
      { label: "Dejarlo", fn: then },
    ]);
    paintHud();
  }

  function enterSide(id) {
    if (id === "colimbos") return sceneColimbos();
    if (id === "tumulos") return startDelve("tumulos", { backId: "bree" });
    if (id === "chet") return sceneChet();
    if (id === "cueva-trolls") return startDelve("cueva-trolls", { backId: "ultimo-puente" });
    if (id === "cueva-orcos") {
      const back = C.atPlace(S.km) || C.placeById("casa-beorn") || C.placeById("bree");
      return startDelve("cueva-orcos", { backId: back.id });
    }
    if (id === "guarida-ladrones") {
      const back = C.atPlace(S.km) || C.placeById("bree");
      return startDelve("guarida-ladrones", { backId: back.id });
    }
    if (id === "avanzada-orca") return startDelve("avanzada-orca", { backId: "paso-alto" });
    if (id === "criadero-trolls") return startDelve("criadero-trolls", { backId: "ultimo-puente" });
    if (id === "camino-perdido") {
      const back = C.atPlace(S.km) || C.placeById("fangorn");
      return startDelve("camino-perdido", { backId: back.id });
    }
    const eraDelves = {
      gondolin: "gondolin",
      menegroth: "menegroth",
      nargothrond: "nargothrond",
      angband: "angband",
      "hithlum-interior": "hithlum-interior",
      "falas-cavernas": "falas-cavernas",
      "tol-sirion": "tol-sirion",
      eregion: "eregion",
      lindon: "lindon",
      "himring-interior": "himring-interior",
      "dorthonion-camp": "dorthonion-camp",
      "nevrast-coast": "nevrast-coast",
      "ossiriand-trail": "ossiriand-trail",
    };
    if (eraDelves[id]) {
      const back = C.atPlace(S.km) || C.placeById(S.placeId);
      return startDelve(eraDelves[id], { backId: back && back.id });
    }
    if (DV && DV.get && DV.get(id)) {
      const back = C.atPlace(S.km) || C.placeById(S.placeId);
      return startDelve(id, { backId: back && back.id });
    }
  }

  function sceneChet() {
    advanceTime(3);
    spendEnergy(12);
    setScene("trollshaws.png", "Bosque de Chet. Caza, no guerra.");
    setTitle("Bosque de Chet");
    narrate("<p>Al norte de Bree el bosque es de verdad: robles, sombra, un sendero de cazadores. Archet queda cerca. Si hay algo, está entre las raíces — y a veces una boca de tierra que el mapa no nombra.</p>" + eye());
    setChoices([
      { label: "Rastrear", ask: "Rastrear", open: true, primary: true, fn: (r) => searchPlace(r, () => enterPlace(C.placeById("bree"))) },
      { label: "Seguir una boca de cueva", fn: () => startDelve("cueva-camino", { backId: "bree" }) },
      { label: "Volver a Bree", fn: () => enterPlace(C.placeById("bree")) },
    ]);
    paintHud();
  }

  /* ——— Delves: habitaciones, secretos, botín por tier ——— */

  function startDelve(siteId, opts) {
    opts = opts || {};
    if (!DV || !DV.get(siteId)) {
      narrate("<p>El lugar no responde (falta el módulo de delves). Volvé al camino.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => renderRoad() }]);
      return;
    }
    const site = DV.get(siteId);
    const tier = DV.tierOf(site, window.ROL_PJ);
    const effTier = DV.tierNum ? DV.tierNum(site, window.ROL_PJ) : site.tier;
    S.delve = {
      id: siteId,
      roomId: DV.startRoom(site),
      cleared: {},
      looted: {},
      secrets: {},
      fights: {},
      hours: 0,
      backId: opts.backId || (C.atPlace(S.km) && C.atPlace(S.km).id) || S.placeId || "bree",
    };
    S.phase = "delve";
    advanceTime(1);
    spendEnergy(6);
    saveState();
    setScene(site.image, site.title);
    setTitle(site.title);
    narrate(
      "<p class='loot-card'>Exploración · " + tier.label + " (tier " + effTier + (effTier !== site.tier ? " · base " + site.tier : "") + ")</p>" +
      (window.EPOCAS ? eraLootNote() : "") +
      "<p>Entrá como explorador. Las cámaras no se rinden en un solo golpe: hay pasillos, secretos, peligro y botín a escala de lo que este lugar merece.</p>" +
      "<p class='mech'>Podés avanzar sala a sala, buscar escondites (percepción) y salir cuando quieras — si encontrás la puerta.</p>" +
      eye()
    );
    setChoices([{ label: "Entrar", primary: true, fn: showDelveRoom }]);
    paintHud();
  }

  function delveSite() {
    return S.delve && DV ? DV.get(S.delve.id) : null;
  }

  function delveRoom() {
    const site = delveSite();
    if (!site || !S.delve) return null;
    return DV.roomById(site, S.delve.roomId);
  }

  function delveFoeFor(room, site) {
    return (room && room.boss) || (site && site.foe) || "orco";
  }

  function syncAllDelveQuestProgress() {
    const pj = window.ROL_PJ;
    if (!pj || !DV || !DV.SITES) return;
    let changed = false;
    pj.delveCompleted = pj.delveCompleted || {};
    Object.keys(DV.SITES).forEach((siteId) => {
      if (DV.isDelveComplete && DV.isDelveComplete(siteId, pj) && !pj.delveCompleted[siteId]) {
        pj.delveCompleted[siteId] = Date.now();
        changed = true;
      }
    });
    if (changed) savePj();
  }

  function delveQuestProgressLine(siteId) {
    const pj = window.ROL_PJ;
    if (!pj || !DV || !siteId) return "";
    const site = DV.get(siteId);
    const goal = site && site.questGoal;
    if (!goal) return "";
    const prog = DV.delveProgress ? DV.delveProgress(pj, siteId) : { cleared: {}, count: 0 };
    let line = "Salas visitadas: " + prog.count;
    if (goal.minRooms) line += " / mín. " + goal.minRooms;
    if (goal.rooms && goal.rooms.length) {
      const missing = goal.rooms.filter((rid) => !prog.cleared[rid]).map((rid) => {
        const r = DV.roomById(site, rid);
        return r ? r.name : rid;
      });
      if (missing.length) line += " · falta: " + missing.join(", ");
    }
    return line;
  }

  function delveQuestMet(siteId) {
    const pj = window.ROL_PJ;
    if (DV && DV.isDelveComplete) return DV.isDelveComplete(siteId, pj);
    return !!(pj && pj.delveCompleted && pj.delveCompleted[siteId]);
  }

  function syncDelveSessionProgress() {
    const pj = window.ROL_PJ;
    const d = S.delve;
    if (!pj || !d || !d.id) return;
    const h = delveHistoryOf(pj, d.id);
    Object.keys(d.cleared || {}).forEach((rid) => { h.cleared[rid] = true; });
    Object.keys(d.looted || {}).forEach((rid) => { h.looted[rid] = true; });
    savePj();
  }

  function maybeMarkDelveComplete(siteId) {
    syncDelveSessionProgress();
    const pj = window.ROL_PJ;
    if (!pj || !siteId || !DV || !DV.isDelveComplete) return false;
    if (!DV.isDelveComplete(siteId, pj)) return false;
    pj.delveCompleted = pj.delveCompleted || {};
    if (!pj.delveCompleted[siteId]) {
      pj.delveCompleted[siteId] = Date.now();
      savePj();
      return true;
    }
    return true;
  }

  function showDelveRoom() {
    const site = delveSite();
    const room = delveRoom();
    if (!site || !room || !S.delve) return;
    const tier = DV.tierOf(site, window.ROL_PJ);
    const d = S.delve;
    setScene(site.image, room.name);
    setTitle(site.title + " · " + room.name);
    const hist = delveHistoryOf(window.ROL_PJ, S.delve.id);
    const clearedAll = Object.assign({}, hist.cleared, d.cleared);
    const lootedAll = Object.assign({}, hist.looted, d.looted);
    const known = clearedAll[room.id] ? "<p class='mech'>Ya pasaste por aquí. El eco lo recuerda.</p>" : "";
    const lootGone = lootedAll[room.id] ? "<p class='mech'>El botín visible de esta sala ya salió.</p>" : "";
    narrate(
      "<p class='loot-card'>" + site.title + " · " + Math.round(d.hours || 0) + " h adentro</p>" +
      "<p><strong>" + room.name + "</strong>. " + room.prose + "</p>" +
      known + lootGone +
      eye()
    );

    if (!clearedAll[room.id] && room.foeChance && Math.random() < room.foeChance * (0.7 + tier.danger)) {
      d.cleared[room.id] = true;
      markDelvePersist(S.delve.id, room.id, { cleared: true });
      saveState();
      const bossLine = room.boss
        ? notice("jefe", "<p>☠ <strong>Jefe de la sala</strong>. Esto no es patrulla.</p>")
        : "";
      narrate(
        ($("storyText").innerHTML || "") +
        bossLine +
        "<p>El silencio se rompe. Acá no estás solo.</p>"
      );
      setChoices([{
        label: room.boss ? "Enfrentar al jefe" : "Combatir",
        primary: true,
        fn: () => startFight(delveFoeFor(room, site), {
          region: site.region || "yermo",
          packSize: room.boss ? 1 : undefined,
          boss: !!room.boss,
          after: () => {
            d.fights[room.id] = true;
            if (room.boss) d.bosses = d.bosses || {};
            if (room.boss) d.bosses[room.id] = true;
            awardXp(tier.xpRoom + (room.boss ? 180 : 0), room.boss ? "jefe-delve" : "delve-pelea");
            saveState();
            showDelveRoom();
          },
        }),
      }]);
      return;
    }
    d.cleared[room.id] = true;
    markDelvePersist(S.delve.id, room.id, { cleared: true });
    saveState();
    setChoices(delveChoices());
    paintHud();
  }

  function delveChoices() {
    const site = delveSite();
    const room = delveRoom();
    const d = S.delve;
    if (!site || !room || !d) return [];
    const tier = DV.tierOf(site, window.ROL_PJ);
    const items = [];

    const exits = DV.visibleExits(site, room, d.secrets);
    exits.forEach((r) => {
      items.push({
        label: (r.hidden ? "Secreto · " : "Ir · ") + r.name,
        primary: !r.hidden,
        fn: () => {
          d.roomId = r.id;
          d.hours = (d.hours || 0) + 0.5;
          advanceTime(0.5);
          spendEnergy(3 + Math.floor(site.tier / 2));
          saveState();
          showDelveRoom();
        },
      });
    });

    const hiddenTargets = [];
    if (room.secret && !d.secrets[room.secret]) hiddenTargets.push(room.secret);
    (site.rooms || []).forEach((r) => {
      if (r.hidden && r.secretOf === room.id && !d.secrets[r.id] && hiddenTargets.indexOf(r.id) < 0) {
        hiddenTargets.push(r.id);
      }
    });
    (room.exits || []).forEach((id) => {
      const r = DV.roomById(site, id);
      if (r && r.hidden && !d.secrets[r.id] && hiddenTargets.indexOf(id) < 0) hiddenTargets.push(id);
    });
    if (hiddenTargets.length) {
      hiddenTargets.forEach((hid) => {
        const dest = DV.roomById(site, hid);
        items.push({
          label: hiddenTargets.length > 1 && dest
            ? "Buscar escondite · " + dest.name
            : "Buscar escondite / pasaje",
          ask: "Percepción",
          open: true,
          fn: (roll) => delveSearch(roll, hid),
        });
      });
    } else if (Math.random() < 0.15 && !d.looted[room.id + "-scout"]) {
        items.push({
          label: "Rebuscar la sala",
          ask: "Percepción",
          open: true,
          fn: (roll) => {
            d.looted[room.id + "-scout"] = true;
            const t = roll.value + skillBonus("percepcion") + tiredMod();
            if (M.mt2(t).ok) {
              const n = tier.gold[0] + Math.floor(Math.random() * (tier.gold[1] - tier.gold[0]) * 0.35);
              const got = gainGold(n, "Restos en " + room.name);
              awardXp(Math.round(tier.xpRoom * 0.4), "rebuscar");
              narrate("<p>Entre el polvo, algo suena a moneda.</p><p class='loot-card'>+" + got + " oro</p>");
            } else {
              narrate("<p>Polvo. Nada más — o no lo ves.</p>");
            }
            setChoices([{ label: "Seguir", primary: true, fn: showDelveRoom }]);
            saveState();
          },
        });
    }

    if (room.loot && !d.looted[room.id]) {
      items.push({
        label: room.loot === "legend" ? "Reclamar el tesoro (leyenda)" : "Revisar el botín de la sala",
        primary: true,
        fn: () => delveTakeLoot(room),
      });
    }

    if (room.exitEast && site.exitAlt) {
      items.push({
        label: site.exitAlt.label,
        ask: "Hallar la salida este",
        open: true,
        fn: (roll) => {
          const t = roll.value + skillBonus("trepar") / 2 + skillBonus("rastrear") / 2 + tiredMod();
          const barrier = 45 + site.tier * 6;
          if (t >= barrier) {
            awardXp(300 + site.tier * 80, "salida-delve");
            const dest = C.placeById(site.exitAlt.id);
            const completed = maybeMarkDelveComplete(S.delve.id);
            S.delve = null;
            S.phase = "place";
            saveState();
            if (dest) enterPlace(dest);
            narrate(
              ($("storyText").innerHTML || "") +
              "<p class='loot-card'>Luz. Aire. Dejaste el interior atrás.</p>" +
              (completed ? "<p class='mech'>Exploración registrada — cumple requisitos de misión.</p>" : "")
            );
          } else {
            narrate("<p>La salida no cede. Algo se acerca por el eco.</p>");
            setChoices([{
              label: "Pelear",
              primary: true,
              fn: () => startFight(delveFoeFor(room, site), {
                region: site.region,
                after: showDelveRoom,
              }),
            }]);
          }
        },
      });
    }

    items.push({
      label: site.exitHint || "Salir",
      fn: leaveDelve,
    });

    if (d.hours >= 4) {
      items.push({
        label: "Acampar una noche adentro (arriesgado)",
        fn: () => {
          restEnergy(25);
          d.hours += 8;
          advanceTime(8);
          if (Math.random() < tier.danger * 0.8) {
            narrate("<p>El descanso dura poco. Pasos en la oscuridad.</p>");
            setChoices([{
              label: "Emboscada",
              primary: true,
              fn: () => startFight(delveFoeFor(room, site), {
                region: site.region,
                surprise: true,
                after: showDelveRoom,
              }),
            }]);
          } else {
            narrate("<p>Una noche rara. El cuerpo vuelve un poco. El lugar no perdona del todo.</p><p class='mech'>+25 energía</p>");
            setChoices([{ label: "Seguir explorando", primary: true, fn: showDelveRoom }]);
          }
          saveState();
          paintHud();
        },
      });
    }

    return items;
  }

  function delveSearch(roll, forceId) {
    const site = delveSite();
    const room = delveRoom();
    const d = S.delve;
    if (!site || !room || !d) return;
    const tier = DV.tierOf(site, window.ROL_PJ);
    const targetId = forceId || room.secret;
    const t = roll.value + skillBonus("percepcion") + tiredMod();
    const need = 35 + site.tier * 5;
    d.hours = (d.hours || 0) + 0.5;
    advanceTime(0.5);
    spendEnergy(4);
    if (t >= need) {
      d.secrets[targetId] = true;
      awardXp(tier.xpRoom, "secreto-delve");
      const hid = DV.roomById(site, targetId);
      narrate(
        "<p>La piedra cede un dedo. Hay un pasaje que no estaba en el primer vistazo.</p>" +
        (hid ? notice("tesoro", "<p>Descubriste: <strong>" + hid.name + "</strong></p>") : "")
      );
      setChoices([
        { label: "Entrar al secreto", primary: true, fn: () => {
          d.roomId = targetId;
          saveState();
          showDelveRoom();
        } },
        { label: "Quedarse un momento", fn: showDelveRoom },
      ]);
    } else {
      narrate("<p>Paredes. Polvo. Si hay secreto, no se deja ver todavía.</p>");
      if (Math.random() < tier.danger * 0.35) {
        setChoices([{
          label: "El ruido atrajo algo",
          primary: true,
          fn: () => startFight(delveFoeFor(room, site), {
            region: site.region,
            after: showDelveRoom,
          }),
        }]);
      } else {
        setChoices([{ label: "Seguir", primary: true, fn: showDelveRoom }]);
      }
    }
    saveState();
  }

  function delveTakeLoot(room) {
    const site = delveSite();
    const d = S.delve;
    if (!site || !room || !d || d.looted[room.id]) {
      showDelveRoom();
      return;
    }
    const tier = DV.tierOf(site, window.ROL_PJ);
    d.looted[room.id] = true;
    markDelvePersist(S.delve.id, room.id, { looted: true });
    const kind = room.loot;
    const gMin = tier.gold[0];
    const gMax = tier.gold[1];
    let gold = gMin + Math.floor(Math.random() * (gMax - gMin + 1));
    if (kind === "gold") gold = Math.round(gold * 0.55);
    if (kind === "rich" || kind === "chest") gold = Math.round(gold * 1.15);
    if (kind === "legend") gold = Math.round(gold * 1.45);
    awardXp(tier.xpRoom + (kind === "legend" ? 120 : 40), "botín-delve");

    const afterLoot = () => {
      saveState();
      paintHud();
      setChoices([{ label: "Seguir explorando", primary: true, fn: showDelveRoom }]);
    };

    if (kind === "chest" || kind === "rich" || kind === "legend") {
      const lead = kind === "legend"
        ? notice("tesoro", "<p>En <strong>" + room.name + "</strong> el peso se hace concreto. Esto no es botín de camino.</p>")
        : "<p>En <strong>" + room.name + "</strong> el peso se hace concreto. Hay un cofre.</p>";
      if (kind === "legend" || (kind === "rich" && Math.random() < tier.richLoot)) {
        const ep = eraLoot();
        const relChance = kind === "legend"
          ? Math.min(0.92, 0.75 * (ep.relicChance || 0.32) / 0.32)
          : Math.min(0.7, 0.4 * (ep.relicChance || 0.32) / 0.32);
        if (M.rollReliquiaLoot && Math.random() < relChance) {
          const rel = rollReliquiaForEra();
          stowItem(rel);
          const w = rollWeaponFind(true);
          offerEquip(w, () => {
            offerChest(afterLoot, { rich: true, lead: lead + eraLootNote() + "<p class='loot-card reliquia'><strong>" + rel.name + "</strong><br/>" + (rel.detail || "") + "</p>" });
          }, lead + eraLootNote() + "<p class='loot-card reliquia'><strong>" + rel.name + "</strong> · reliquia</p><p>Y un arma que no es de pueblo.</p>");
          return;
        }
        const w = rollWeaponFind(true);
        offerEquip(w, () => offerChest(afterLoot, { rich: kind !== "gold", lead: lead }), lead + "<p>También hay filo.</p>");
        return;
      }
      offerChest(afterLoot, { rich: true, lead: lead });
      return;
    }
    const got = gainGold(gold, site.title + " · " + room.name);
    narrate("<p>Recogés lo que la sala ofrece sin ceremonia.</p><p class='loot-card'><strong>+" + got + " oro</strong></p>");
    afterLoot();
  }

  function leaveDelve() {
    const site = delveSite();
    const d = S.delve;
    const siteId = d && d.id;
    const backId = (d && d.backId) || "bree";
    const roomsSeen = d ? Object.keys(d.cleared || {}).length : 0;
    const completed = siteId ? maybeMarkDelveComplete(siteId) : false;
    if (roomsSeen >= 3) awardXp(60 + roomsSeen * 20, "explorar-" + (siteId || "delve"));
    S.delve = null;
    S.phase = "place";
    saveState();
    const back = C.placeById(backId);
    const doneNote = completed ? notice("arco", "<p>Exploración clave completada — podés entregar misiones que lo exijan.</p>") : "";
    if (siteId === "cueva-trolls" && S.colimbos && S.colimbos.stage !== "done" && roomsSeen >= 2) {
      S.colimbos.cave = true;
      S.colimbos.stage = "return";
      saveState();
      sceneColimbos();
      if (doneNote) narrate(($("storyText").innerHTML || "") + doneNote);
      return;
    }
    if (siteId === "moria") {
      scenePuertasMoria(
        "<p class='loot-card'>Salís con polvo de Durin en la capa. Viste " + roomsSeen + " cámaras · ~" +
        Math.round((d && d.hours) || 0) + " h.</p>" + doneNote
      );
      return;
    }
    if (back) {
      enterPlace(back);
      narrate(
        ($("storyText").innerHTML || "") +
        "<p class='mech'>Dejás el interior. Cámaras vistas: " + roomsSeen + " · ~" + Math.round((d && d.hours) || 0) + " h adentro.</p>" +
        doneNote
      );
    } else {
      renderRoad("Salís al camino.");
    }
  }

  function sceneCueva(then, opts) {

    opts = opts || {};
    const rich = !!opts.rich;
    const den = opts.den || "cueva";
    setScene("cueva-tesoro.png", "El brillo no era rocío.");
    setTitle(den === "orco" ? "Cueva de orcos · botín" : den === "troll" ? "Hendidura · botín" : "La boca de tierra");
    const pj = window.ROL_PJ;
    const master = M.rollD100().value;
    const floor = rich ? 8 : 18;
    if (master <= floor) {
      const n = rich ? 12 + Math.floor(Math.random() * 18) : 1;
      const got = gainGold(n, "Restos en la cueva");
      narrate(
        "<p>Huesos, trapos, algo de metal. El eco. No es el gran hallazgo — pero no salís con las manos vacías.</p>" +
        "<p class='loot-card'>+" + got + " oro</p>"
      );
      paintHud();
      setChoices([{ label: "Salir", primary: true, fn: then }]);
      return;
    }
    if (master <= (rich ? 40 : 55)) {
      const n = Math.round((28 + (master % 24) + (rich ? 20 : 0)) * (rich ? 1.4 : 1));
      const got = gainGold(n, "Saco olvidado en la cueva");
      if (rich && Math.random() < (eraLoot().relicChance || 0.32)) {
        const rel = rollReliquiaForEra();
        stowItem(rel);
        narrate(
          "<p>Un saco olvidado. Piezas. Y algo que no es moneda.</p>" +
          "<p class='loot-card'><strong>+" + got + " oro</strong></p>" +
          "<p class='loot-card reliquia'><strong>" + rel.name + "</strong><br/>" + (rel.detail || "") + "</p>"
        );
        setChoices([{ label: "Salir", primary: true, fn: then }]);
      } else {
        narrate(
          "<p>Un saco olvidado. Piezas. Alguien no volvió a buscarlas.</p>" +
          "<p class='loot-card'><strong>+" + got + " oro</strong> · total <strong>" + (pj.oro || 0) + "</strong></p>"
        );
        setChoices([
          { label: "Revolver más (cofre)", primary: true, fn: () => offerChest(then, { rich: rich }) },
          { label: "Salir", fn: then },
        ]);
      }
      paintHud();
      return;
    }
    const n = Math.round((22 + (master % 20) + (rich ? 25 : 0)) * (rich ? 1.35 : 1));
    const got = gainGold(n, "Cueva · monedas junto al arma");
    const w = rollWeaponFind(true);
    offerEquip(
      w,
      () => {
        if (rich || master >= 75) {
          offerChest(then, {
            rich: true,
            lead: "<p>Más al fondo, un cofre clavado o olvidado. Todavía cerrado.</p>",
          });
        } else {
          then();
        }
      },
      "<p>Al fondo, envuelta en cuero crudo, un arma que no es de pueblo. Y unas piezas que suenan huecas en esta oscuridad.</p>" +
      "<p class='loot-card'><strong>+" + got + " oro</strong> · total <strong>" + (pj.oro || 0) + "</strong></p>"
    );
    paintHud();
  }

  function scenePosada() {
    setScene("posada-vacia.png", "El letrero cuelga de un clavo.");
    setTitle("La Posada Abandonada");
    const Y = CP && CP.YERMO;
    const y = CP ? CP.yermoProgress(S) : { posadaDone: false };
    const line = Y ? Y.posada[Math.min(y.posadaDone ? 2 : 0, Y.posada.length - 1)] : "";
    const cap = obraChapter(C.placeById("posada-abandonada"));
    narrate(
      (cap || "") +
      (Y ? "<p class='loot-card'>" + Y.title + "</p>" : "") +
      "<p>" + (line || "Entre Bree y Amon Sûl hubo un techo. Ya no.") + "</p>" +
      "<p>La puerta cede con un quejido. Dentro: polvo, una mesa, un hogar frío. Alguien durmió acá hace poco — o algo que no duerme.</p>" +
      eye()
    );
    setChoices([
      {
        label: "Revisar la planta baja",
        ask: "Percepción",
        open: true,
        primary: true,
        fn: (r) => {
          const master = M.rollD100().value;
          if (master >= 70) {
            narrate("<p>Un ruido arriba. No es la madera. " + (Y ? Y.posada[2] : "") + "</p>");
            setChoices([{
              label: "Subir",
              primary: true,
              fn: () => startFight("rufian", {
                after: () => {
                  if (CP) {
                    const yy = CP.yermoProgress(S);
                    yy.posadaDone = true;
                    yy.stage = Math.max(yy.stage, 2);
                  }
                  awardXp(120, "posada-yermo");
                  searchPlace({ value: 80, parts: [80] }, () => renderRoad("La posada a la espalda. El Yermo sigue."));
                },
              }),
            }]);
            return;
          }
          if (CP) {
            const yy = CP.yermoProgress(S);
            yy.posadaDone = true;
            yy.stage = Math.max(yy.stage, 2);
          }
          awardXp(80, "posada-revisar");
          searchPlace(r, () => renderRoad("La posada a la espalda. El yermo otra vez."));
        },
      },
      {
        label: "Bajar al sótano",
        ask: "Acechar",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("acechar") + tiredMod();
          if (M.mt2(t).ok) {
            narrate("<p>" + (Y ? Y.posada[2] : "Marcas de uñas. No de jabalí.") + " Hallás un sello de cera y un trapo con sangre seca.</p>");
            awardXp(100, "posada-sotano");
            gainGold(6, "Posada · restos");
            if (CP) CP.yermoProgress(S).posadaDone = true;
            setChoices([
              { label: "Seguir al este", primary: true, fn: () => renderRoad("Prueba en el bolsillo. El peñón delante.") },
              { label: "Quedarse un rato", fn: () => scenePosada() },
            ]);
          } else {
            narrate("<p>El sótano responde con pasos. No son tuyos.</p>");
            setChoices([{ label: "Emboscada", primary: true, fn: () => startFight("rufian", { surprise: true, after: () => scenePosada() }) }]);
          }
        },
      },
      { label: "Seguir el camino", fn: () => renderRoad("No hay que entrar a todas las casas.") },
    ]);
    saveState();
  }

  /* ——— Llamada: primera misión real ——— */

  function shouldOfferCall(place) {
    if (!OR || !place || S.callDone) return false;
    if (!place.hub) return false;
    if (place.id === S.homeId) return false;
    return true;
  }

  function routePlace(place, xpNote) {
    if (place.id === "hobbiton") return sceneHobbiton(xpNote);
    if (place.id === "frogmorton") return sceneFrogmorton(xpNote);
    if (place.id === "brandivino") return sceneBridge(xpNote);
    if (place.id === "bree") return sceneBreeGate(xpNote);
    if (place.id === "posada-abandonada") return scenePosada();
    if (place.id === "amon-sul") return sceneWeathertop();
    if (place.id === "ultimo-puente") return sceneLastBridge();
    if (place.id === "vado-bruinen") return sceneFord();
    if (place.id === "rivendel") return sceneRivendell(xpNote);
    if (place.id === "puertas-moria") return scenePuertasMoria(xpNote);
    if (place.id === "bosque-verde") return sceneBosqueVerde(xpNote);
    if (place.id === "fornost" && S.homeId === "fornost") return sceneFornostHome(xpNote);
    if (place.hub) return sceneHub(place, xpNote);
    return sceneGeneric(place, xpNote);
  }

  function enterPlace(place) {
    fight = null;
    destPending = null;
    syncLegState(null);
    S.km = place.km;
    S.placeId = place.id;
    S.phase = "place";
    markVisited(place.id);
    let xpNote = "";
    if (place.hub) {
      const gained = consolidateXp();
      if (gained) {
        xpNote = "<p class='loot-card'>La ciudad recibe el peso del camino: <strong>+" + gained + " PX</strong> a la hoja. Total: " + (window.ROL_PJ.px || 0) + " PX.</p>";
      }
    }
    const cap = obraChapter(place);
    if (cap) xpNote = (xpNote || "") + cap;
    saveState();
    paintHud();
    setScene(place.image, place.caption);
    if (shouldOfferCall(place)) {
      return sceneFirstCall(place, xpNote);
    }
    return routePlace(place, xpNote);
  }

  function sceneFirstCall(place, xpNote) {
    const call = OR.buildCall(window.ROL_PJ, place);
    S.callMission = call;
    S.callStage = 0;
    saveState();
    setTitle(call.name);
    setScene(place.image, place.caption);
    narrate(
      (xpNote || "") +
      "<p class='loot-card'>La llamada · misión real</p>" +
      "<p><strong>" + call.caller + "</strong> está acá. No es casualidad.</p>" +
      "<p>" + call.detail + "</p>" +
      "<p class='mech'>Esto no es un cartel de recompensas. Es el empujón que cierra el hogar a tu espalda — como Gandalf con Bilbo.</p>" +
      brush("encuentro", 0.9)
    );
    setChoices([
      {
        label: "Escuchar (" + call.stages[0].label + ")",
        primary: true,
        fn: () => advanceCall(place, 0),
      },
      {
        label: "Intentar rechazar",
        fn: () => {
          narrate(
            "<p>Decís que no. " + call.caller + " no insiste con la voz: insiste con la mirada. " +
            "«Entonces caminá igual. El este no pide permiso.» El rechazo queda a medias — la fibra ya está tironeada.</p>"
          );
          setChoices([{ label: "Aceptar a regañadientes", primary: true, fn: () => advanceCall(place, 0) }]);
        },
      },
    ]);
  }

  function advanceCall(place, stage) {
    const call = S.callMission;
    if (!call) return routePlace(place, "");
    const st = call.stages[stage];
    if (!st) return finishCall(place);
    S.callStage = stage;
    saveState();
    setTitle(call.name + " · " + st.label);
    narrate("<p>" + st.prose + "</p>" + (stage === 1 ? "<p class='mech'>Tu miedo y tu ambición están en el encargo. El Master ya lo midió.</p>" : ""));
    const next = stage + 1;
    if (next >= call.stages.length) {
      setChoices([{ label: "Dar el paso", primary: true, fn: () => finishCall(place) }]);
    } else {
      setChoices([{ label: call.stages[next].label, primary: true, fn: () => advanceCall(place, next) }]);
    }
  }

  function finishCall(place) {
    const call = S.callMission;
    S.callDone = true;
    S.questsDone = S.questsDone || [];
    if (call && S.questsDone.indexOf(call.id) < 0) S.questsDone.push(call.id);
    if (call) {
      awardXp(call.xp || 1500, call.name);
      if (call.gold) gainGold(call.gold, call.caller);
    }
    S.questActive = call ? call.id : null;
    if (O && O.appendJournal) O.appendJournal(S, "Llamada: " + (call && call.name) + " · " + (call && call.caller));
    saveState();
    paintHud();
    if (window.ROL_FICHA && window.ROL_FICHA.refresh) window.ROL_FICHA.refresh();
    narrate(
      "<p>Queda hecho. No con un sello: con los pies.</p>" +
      "<p class='loot-card'><strong>★ Primera misión principal cumplida</strong><br/>" +
      (call ? call.name : "La llamada") +
      "<br/>+" + (call ? call.xp : 1500) + " PX" + (call && call.gold ? " · +" + call.gold + " oro" : "") +
      "<br/><em>" + (call ? call.caller : "") + "</em></p>" +
      "<p>La ciudad sigue siendo ciudad. Vos ya no sos solo del hogar. El mapa se abrió. El arco de este lugar espera en <strong>Misiones del lugar</strong>.</p>"
    );
    const nextMain = XP && XP.nextMainQuest ? XP.nextMainQuest(place.id, S.questsDone) : null;
    const choices = [{
      label: "Entrar en " + place.name,
      primary: true,
      fn: () => {
        S.questActive = null;
        saveState();
        routePlace(place, "");
      },
    }];
    if (nextMain) {
      choices.unshift({
        label: "★ Primera misión principal: " + nextMain.name,
        primary: true,
        fn: () => acceptQuest(nextMain, place),
      });
    }
    setChoices(choices);
  }

  function sceneFornostHome(xpNote) {
    setTitle("Fornost · ruinas del Norte");
    narrate(
      (xpNote || "") +
      "<p>Murallas rotas. Viento en sindarin muerto. Acá creciste mirando lo que fue el reino.</p>" +
      "<p>Bree queda al sur. El Yermo, al este. El hogar de un dúnadan no es cómodo: es memoria.</p>" +
      eye()
    );
    setChoices(travelChoices());
  }

  function sceneBosqueVerde(xpNote) {
    const place = C.placeById("bosque-verde");
    setTitle("Bosque Verde · borde");
    setScene(place.image, place.caption);
    narrate(
      (xpNote || "") +
      "<p>Hojas densas. Arcos tensos. Al sur, una sombra que el capitán no nombra en voz alta.</p>" +
      "<p>Si este es tu hogar, el umbral ya te mide. Si llegaste de afuera, el bosque decide si entrás.</p>" +
      eye()
    );
    setChoices([
      { label: "Servicios del borde (mentor, misiones)", primary: true, fn: () => sceneHub(place, "") },
      { label: "Sendero de telarañas", fn: () => enterSide("cueva-orcos") },
      { label: "Mirar al sur (Dol Guldur)", ask: "Percepción", open: true, fn: (r) => {
        const t = r.value + skillBonus("percepcion");
        narrate(M.mt2(t).ok
          ? "<p>Humo negro, lejos. No de fogata. El ojo de la colina parece abierto.</p>"
          : "<p>Solo hojas. El sur finge inocencia.</p>");
        setChoices([{ label: "Volver", primary: true, fn: () => sceneBosqueVerde("") }]);
      } },
      { label: "Salir al camino", fn: () => renderRoad("El bosque a la espalda.") },
    ]);
  }

  function scenePuertasMoria(xpNote) {
    const place = C.placeById("puertas-moria");
    const doors = CP && CP.MORIA ? CP.MORIA.doors : null;
    setTitle("Puertas de Moria");
    setScene(place.image || "puertas-moria.png", place.caption);
    narrate(
      (xpNote || "") +
      (CP ? "<p class='loot-card'>" + CP.MORIA.title + "</p>" : "") +
      "<p>" + (doors ? doors[0] : "El lago no refleja: absorbe.") + "</p>" +
      "<p>" + (doors ? doors[2] : "Las puertas de Durin esperan una palabra.") + "</p>" +
      "<p class='mech'>Entrar es difícil. El Master tira la dificultad de las puertas; vos tirás abierta (lenguas / percepción / presencia).</p>" +
      eye()
    );
    const items = [
      {
        label: "Intentar las puertas (peligroso)",
        ask: "Puertas de Durin",
        open: true,
        primary: true,
        fn: (r) => tryEnterMoria(r),
      },
      { label: "Acampar en la orilla", fn: () => sceneCampNear(place) },
      { label: "Mirar el mapa / rutas", fn: () => renderRoad("El lago queda a un lado. El mapa, al otro.") },
    ];
    if (C.questsAt) {
      const qs = C.questsAt("puertas-moria").filter((q) => (S.questsDone || []).indexOf(q.id) < 0);
      if (qs.length) items.splice(1, 0, { label: "Misiones de las puertas", fn: () => sceneQuests(place) });
    }
    setChoices(items);
  }

  function tryEnterMoria(playerRoll) {
    const master = M.rollD100().value;
    const barrier = 55 + Math.floor(master * 0.45);
    const skill = Math.max(
      skillBonus("percepcion") || 0,
      (totals().PRE && totals().PRE.total) || 0,
      skillBonus("liderazgo") || 0
    );
    const total = playerRoll.value + Math.floor(skill / 2);
    if (total >= barrier) {
      awardXp(200, "entrar-moria");
      narrate(
        "<p>La palabra —o el gesto— alcanza. La piedra cede un dedo. El aire de dentro es más viejo que vos.</p>" +
        "<p class='mech'>Tu " + total + " vs puertas " + barrier + " (Master " + master + ") · +200 PX</p>" +
        "<p>Khazad-dûm no es un pasillo con un orco: son cámaras, puentes, secretos. La Comunidad tardó días. Vos también podés.</p>"
      );
      setChoices([{ label: "Entrar a Khazad-dûm (exploración)", primary: true, fn: () => startDelve("moria", { backId: "puertas-moria" }) }]);
      return;
    }
    spendEnergy(10);
    narrate(
      "<p>La piedra no cede. El lago parece reírse sin boca. Queda el camino — o insistir, más caro para el cuerpo.</p>" +
      "<p class='mech'>Tu " + total + " vs puertas " + barrier + " (Master " + master + ") · −10 energía</p>"
    );
    setChoices([
      { label: "Insistir (otra tirada)", ask: "Puertas otra vez", open: true, fn: (r) => tryEnterMoria(r) },
      { label: "Dejarlo", primary: true, fn: () => scenePuertasMoria("") },
    ]);
  }

  function sceneMoriaDepth(depth) {
    depth = Number(depth) || 0;
    S.placeId = "puertas-moria";
    S.phase = "place";
    const room = CP ? CP.moriaRoom(depth) : null;
    const whisper = CP && CP.MORIA.whispers
      ? CP.MORIA.whispers[depth % CP.MORIA.whispers.length]
      : "";
    setTitle(room ? ("Khazad-dûm · " + room.name) : ("Khazad-dûm · profundidad " + (depth + 1)));
    setScene("puertas-moria.png", room ? room.prose : "Oscuridad que no es noche.");
    const master = M.rollD100().value;
    narrate(
      (CP ? "<p class='loot-card'>" + CP.MORIA.title + " · sala " + (depth + 1) + "</p>" : "") +
      "<p>" + (room ? room.prose : "Pasillos bajos. Eco de algo que no es agua.") + "</p>" +
      (whisper ? "<p class='mech'>" + whisper + "</p>" : "") +
      "<p class='mech'>Master " + master + " · adentro el peligro escala. Podés empujar más profundo o salir.</p>"
    );
    const items = [
      {
        label: room && room.tone === "lore" ? "Leer las runas (encuentro posible)" : "Avanzar (encuentro)",
        primary: true,
        fn: () => {
          if (room && room.tone === "lore" && Math.random() < 0.45) {
            awardXp(120 + depth * 20, "runas-moria");
            narrate("<p>Las runas hablan de un señor llamado Balin… y de un final que no se escribió entero.</p><p class='loot-card'>+PX por saber de más</p>");
            setChoices([
              { label: "Más adentro", primary: true, fn: () => sceneMoriaDepth(depth + 1) },
              { label: "Salir a las puertas", fn: () => scenePuertasMoria("<p class='loot-card'>Salís con polvo de Durin en la capa.</p>") },
            ]);
            return;
          }
          startFight("moria", {
            region: "moria",
            after: () => {
              if (Math.random() < 0.35 && M.rollReliquiaLoot) {
                const rel = rollReliquiaForEra();
                stowItem(rel);
                narrate(
                  ($("storyText").innerHTML || "") +
                  "<p class='loot-card reliquia'>En un nicho: <strong>" + rel.name + "</strong><br/>" + (rel.detail || "") + "</p>"
                );
              }
              gainGold(8 + depth * 6 + (master % 12), "Botín de Moria");
              awardXp(80 + depth * 40, "moria");
              setChoices([
                { label: "Más adentro", primary: true, fn: () => sceneMoriaDepth(depth + 1) },
                { label: "Salir a las puertas", fn: () => scenePuertasMoria("<p class='loot-card'>Salís con polvo de Durin en la capa.</p>") },
              ]);
            },
          });
        },
      },
      {
        label: "Buscar tesoro (arriesgado)",
        ask: "Percepción en la oscuridad",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("percepcion") + tiredMod();
          if (t >= 40 + master * 0.3) {
            const n = 20 + depth * 10 + Math.floor(Math.random() * 25);
            const got = gainGold(n, "Tesoro de Moria");
            awardXp(100, "tesoro-moria");
            if (Math.random() < 0.4) stowItem(rollReliquiaForEra());
            narrate("<p>Hallás peso. Oro viejo. El eco aprueba a regañadientes.</p><p class='loot-card'>+" + got + " oro</p>");
            setChoices([{ label: "Seguir", primary: true, fn: () => sceneMoriaDepth(depth + 1) }]);
          } else {
            narrate("<p>El eco responde con pasos que no son tuyos.</p>");
            setChoices([{ label: "Emboscada", primary: true, fn: () => startFight("moria", { region: "moria", surprise: true, after: () => sceneMoriaDepth(depth) }) }]);
          }
        },
      },
      { label: "Salir a las puertas", fn: () => scenePuertasMoria("") },
    ];
    if (depth >= 2 || (room && room.tone === "exit")) {
      items.unshift({
        label: "Forzar la salida sur (hacia Lórien)",
        ask: "Salida de Moria",
        open: true,
        fn: (r) => {
          const master2 = M.rollD100().value;
          const barrier = 50 + Math.floor(master2 * 0.35);
          if (r.value + skillBonus("trepar") / 2 >= barrier) {
            awardXp(250, "cruzar-moria");
            const dest = C.placeById("lothlorien");
            S.km = dest.km;
            enterPlace(dest);
            narrate(
              ($("storyText").innerHTML || "") +
              "<p class='loot-card'>Luz de mallorn. Dejaste Khazad-dûm atrás · +250 PX</p>"
            );
          } else {
            narrate("<p>La salida no cede. Algo se acerca.</p>");
            setChoices([{ label: "Pelear", primary: true, fn: () => startFight("uruk", { region: "moria", after: () => sceneMoriaDepth(depth) }) }]);
          }
        },
      });
    }
    setChoices(items);
    paintHud();
    saveState();
  }

  function sceneCampNear(place) {
    restEnergy(20);
    advanceTime(6);
    narrate("<p>Fogata baja. El lago no duerme. Vos, un poco sí.</p><p class='mech'>+20 energía</p>");
    setChoices([{ label: "Volver a las puertas", primary: true, fn: () => scenePuertasMoria("") }]);
  }

  function sceneGeneric(place, xpNote) {
    setTitle(place.name);
    const hard = ["dol-guldur", "gundabad", "caradhras", "fangorn", "osgiliath", "isengard", "minas-morgul", "morannon", "barad-dur-vista"].indexOf(place.id) >= 0;
    const delveByPlace = {
      isengard: "isengard",
      "minas-morgul": "mordor-interior",
      morannon: "mordor-interior",
      "barad-dur-vista": "barad-dur",
      "dol-guldur": "dol-guldur",
      gundabad: "gundabad",
      angband: "angband",
      "tol-sirion": "tol-sirion",
    };
    const delveId = delveByPlace[place.id] || null;
    const delveIntro = {
      "mordor-interior": "<p>Los túneles bajo Morgul y Morannon no son un paseo: son días adentro, salas clave, y algo que mira desde las paredes.</p>",
      "barad-dur": "<p>Barad-dûr no es una vista desde lejos. Es la Torre Oscura: patios de orcos, forjas malditas, un trono donde la sombra respira. Entrar es perderse a propósito — y quizá no volver igual.</p>",
      isengard: "<p>Isengard no es un combate en la puerta: es el anillo, las forjas, Orthanc. Entrar es perderse a propósito.</p>",
      "dol-guldur": "<p>La colina no es un campamento: son fosos, celdas, un trono vacío. El Nigromante no está — queda la costumbre de Él.</p>",
      gundabad: "<p>La cuna de los orcos no se toma de un golpe. Cuarteles, forja sucia, un capitán que cree que la montaña es suya.</p>",
    };
    const delveLabel = {
      "mordor-interior": "Descender a los túneles (exploración larga)",
      "barad-dur": "Entrar a Barad-dûr (exploración épica)",
      isengard: "Entrar al anillo (exploración larga)",
      "dol-guldur": "Bajar a los fosos (exploración larga)",
      gundabad: "Entrar a la cuna (exploración larga)",
    };
    narrate(
      (xpNote || "") +
      "<p>" + (place.caption || place.name) + "</p>" +
      (delveIntro[delveId]
        || (hard
          ? "<p class='mech'>Lugar duro. El Master mide la entrada; adentro el nivel sube.</p>"
          : "<p>El mapa no termina acá. Hay rutas, riesgos, y —si el lugar lo permite— gente que enseña.</p>")) +
      eye()
    );
    const items = [];
    if (delveId) {
      items.push({
        label: delveLabel[delveId] || "Entrar (exploración larga)",
        primary: true,
        fn: () => startDelve(delveId, { backId: place.id }),
      });
    }
    if (hard && !delveId) {
      items.push({
        label: "Empujar hacia adentro (peligroso)",
        ask: "Entrar",
        open: true,
        primary: true,
        fn: (r) => {
          const master = M.rollD100().value;
          const barrier = 40 + Math.floor(master * 0.4);
          const total = r.value + Math.floor((skillBonus("acechar") + skillBonus("percepcion")) / 3);
          if (total >= barrier) {
            awardXp(100, "entrar-" + place.id);
            narrate("<p>Pasás. El sitio no te da la bienvenida — te tolera un rato.</p><p class='mech'>Tu " + total + " vs " + barrier + " (Master " + master + ")</p>");
            const foeHint = place.id === "fangorn" ? "bosque" : (place.region === "misty" || place.id === "gundabad" ? "misty" : "orco");
            setChoices([{
              label: "Lo que hay dentro",
              primary: true,
              fn: () => startFight(foeHint, {
                region: place.region || "yermo",
                after: () => {
                  gainGold(10 + Math.floor(Math.random() * 20), place.name);
                  sceneGeneric(place, "<p class='loot-card'>Salís con el corazón alto.</p>");
                },
              }),
            }]);
          } else {
            narrate("<p>No. El lugar cierra. Master " + master + " · tu " + total + " vs " + barrier + ".</p>");
            setChoices([{ label: "Quedarse al borde", primary: true, fn: () => sceneGeneric(place, "") }]);
          }
        },
      });
    }
    items.push(...travelChoices());
    setChoices(items);
  }

  function scenePatronTalk(place, patron) {
    const P = window.PATRONS;
    const pj = window.ROL_PJ;
    if (!P || !patron) return sceneHub(place);
    const line = P.talkLine(patron);
    const img = patron.portrait ? "assets/" + patron.portrait : "";
    setTitle(patron.name);
    setScene(place.image, patron.title);
    narrate(
      "<p class='loot-card'><strong>" + patron.name + "</strong><br/><em>" + patron.title + "</em></p>" +
      (img ? "<p class='patron-portrait'><img src='" + img + "' alt='' /></p>" : "") +
      "<p>«" + line + "»</p>" +
      "<p class='note'>No hay combate acá. " +
      (patron.sendsLieutenant ? "Pero lo que mande después, sí." : "Solo palabras — y consecuencias.") +
      "</p>"
    );
    const items = [
      { label: "Escuchar más", fn: () => scenePatronTalk(place, patron) },
    ];
    const EP = window.EPOCAS;
    const yearsPatrons = ["galadriel-patron", "melian", "cirdan", "varda", "eonwe-patron", "glorfindel-patron"];
    if (EP && pj && !EP.spansAges(pj.raza) && !EP.prolongedLife(pj) && yearsPatrons.indexOf(patron.id) >= 0) {
      items.push({
        label: "Pedir que los años no cierren",
        ask: "Presencia",
        open: true,
        fn: (r) => {
          const t = r.value + (totals().PRE.total || 0);
          const band = M.mt2(t);
          if (band.ok && EP.grantYears(pj, patron.id)) {
            savePj();
            narrate(
              "<p>«" + patron.name + "» no te hace elfo. Te deja los años abiertos: un don, no un derecho.</p>" +
              "<p class='loot-card'>Los años se alargan. Ahora podés recorrer Edades hacia adelante.</p>"
            );
          } else {
            narrate("<p>No. Los años de los mortales no se regatean en cada visita. " + band.label + " (" + Math.round(t) + ").</p>");
          }
          setChoices([{ label: "Volver", primary: true, fn: () => scenePatronTalk(place, patron) }]);
        },
      });
    }
    if (patron.sendsLieutenant || (patron.lieutenantPool && patron.lieutenantPool.length)) {
      items.push({
        label: "«Mandá a quien me mida» (teniente acorde a tu nivel)",
        ask: "Desafío",
        primary: true,
        fn: (r) => {
          const foeId = P.pickLieutenant(patron, (pj && pj.nivel) || 1);
          const t = r.value + skillBonus("liderazgo") + skillBonus("percepcion") / 2;
          narrate(
            "<p>«" + patron.name + "» no pelea. Alguien más aparece — acorde a vos, no a Él.</p>" +
            "<p class='mech'>Teniente · " + foeId + " · tu " + Math.round(t) + "</p>"
          );
          startFight(foeId, {
            region: place.region || "yermo",
            boss: false,
            after: () => sceneHub(place, "<p class='loot-card'>Volvés. El patron no aplaude — tampoco condena.</p>"),
          });
        },
      });
    }
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function scenePatrons(place) {
    const P = window.PATRONS;
    const EP = window.EPOCAS;
    const pj = window.ROL_PJ;
    if (!P) return sceneHub(place);
    const ep = (pj && pj.epoca) || (EP && EP.DEFAULT) || "comunidad";
    const list = P.forPlace(place.id, ep);
    if (!list.length) {
      narrate("<p>Nadie de esa escala se muestra acá — todavía.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    narrate("<p>Presencias que no pelean: hablan. Elegí con cuidado.</p>");
    setChoices(
      list.map((pat) => ({
        label: pat.name + " · " + pat.title,
        primary: true,
        fn: () => scenePatronTalk(place, pat),
      })).concat([{ label: "Volver", fn: () => sceneHub(place) }])
    );
  }

  function sceneEraTravel(place) {
    const EP = window.EPOCAS;
    const pj = window.ROL_PJ;
    if (!EP || !pj) return sceneHub(place);
    const cur = EP.current(pj);
    const dests = EP.LIST.filter((e) => e.id !== cur.id && EP.canReachEra(pj, e.id));
    setTitle(place.name + " · las Edades");
    const birthLab = EP.byId(EP.birthEra(pj)).short;
    let why = "<p>Naciste en <strong>" + birthLab + "</strong>. La historia va hacia adelante, no hacia atrás.</p>";
    if (EP.spansAges(pj.raza)) {
      why += "<p>Tu pueblo recorre las Edades hasta el final.</p>";
    } else if (EP.prolongedLife(pj)) {
      why += "<p>Algo mágico te alargó los años. Ahora podés seguir adelante, como quien no se le acaba el aliento.</p>";
    } else if (EP.birthEra(pj) === "comunidad") {
      why += "<p>Nacer en la Comunidad: los años alcanzan el reinado de Elessar. Nada más.</p>";
    } else {
      why += "<p>Una vida, esta Edad. La Forja, Beleriand o la paz temprana no se cruzan a pie: se mueren antes. Salvo magia que dé años de más.</p>";
    }
    narrate(
      "<p class='loot-card'>Las Edades que tu vida alcanza</p>" +
      why +
      "<p class='mech'>Época actual · <strong>" + cur.name + "</strong></p>" +
      (dests.length
        ? "<p class='note'>Nivel 5+. Coste: PP + oro + un día por salto. Cerrar una Edad (1ª, 2ª o 3ª) puede dejar un don: lo tira el Master, no se elige.</p>"
        : "<p>Acá se termina lo que tus años cubren.</p>")
    );
    const items = dests.map((e) => {
      const cost = EP.travelCost(pj, e.id);
      return {
        label: e.short + " (" + cost.pp + " PP, " + cost.gold + " oro, " + cost.days + " día(s))",
        ask: "Viajar al tiempo",
        primary: e.order > cur.order,
        fn: (r) => {
          const total = r.value + skillBonus("runas") + skillBonus("dirigidos") / 2;
          const barrier = 55 + Math.abs(e.order - cur.order) * 8;
          if (total < barrier) {
            narrate("<p>La grieta se cierra. Master " + barrier + " · tu " + Math.round(total) + ". El tiempo no cede hoy.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
            return;
          }
          if ((pj.pp || 0) < cost.pp || (pj.oro || 0) < cost.gold) {
            narrate("<p>Faltan recursos: " + cost.pp + " PP y " + cost.gold + " oro.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
            return;
          }
          pj.pp -= cost.pp;
          pj.oro -= cost.gold;
          advanceTime(cost.days * 24);
          const fromId = cur.id;
          const tgt = EP.applyTravel(pj, e.id);
          let valarNote = "";
          let valarReveal = false;
          if (window.VALAR_DON && window.VALAR_DON.tryGrantForAge) {
            const g = window.VALAR_DON.tryGrantForAge(pj, fromId, tgt.id, { day: S.day });
            if (g) {
              valarNote = window.VALAR_DON.sceneHtml(g, pj);
              valarReveal = true;
              if (window.ROL_FICHA && window.ROL_FICHA.refresh) window.ROL_FICHA.refresh();
            }
          }
          savePj();
          saveState();
          journal("Viaje temporal · " + tgt.short);
          paintHud();
          if (valarReveal) {
            setScene("rivendel.png", "El cielo se abre un instante.");
            setTitle("Una presencia");
          }
          narrate(
            "<p class='loot-card'><strong>" + tgt.name + "</strong></p>" +
            "<p>" + tgt.desc + "</p>" +
            "<p class='mech'>Tu " + Math.round(total) + " vs " + barrier + " · −" + cost.pp + " PP · −" + cost.gold + " oro</p>" +
            "<p>El mundo no es el mismo. Vos sí — pero con otra capa de historia encima.</p>" +
            (tgt.id === "anillos"
              ? "<p>Gondolin y Angband ya no están. Al oeste, <strong>Lindon</strong>. Al este, <strong>Eregion</strong>.</p>"
              : tgt.id === "silmarillion"
                ? "<p>Beleriand vuelve a existir. Gondolin, Doriath, el norte.</p>"
                : "<p>El mapa se recorre hacia Eriador: Bree, Rivendel, el este que conocés.</p>") +
            valarNote
          );
          setChoices([{ label: "Seguir en " + place.name, primary: true, fn: () => sceneHub(place) }]);
        },
      };
    });
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function hubVoice(place) {
    const id = place && place.id;
    const table = {
      hobbiton: {
        welcome: "El Camino del Frente huele a pan. Las puertas son redondas. Acá no hay herrero de epopeya: hay merienda, el Thain, y el este como rumor.",
        inn: "Merienda · casa y cama",
        people: "El Thain (o su escriba)",
        market: "Bywater · el Dragón Verde",
        affairs: "Recados de la colina",
        leave: "Camino del Frente",
      },
      frogmorton: {
        welcome: "No es Hobbiton. Es lodo, lúpulo y el Gallo Flotante. Las puertas no son redondas. El cartel se pudre a propósito.",
        inn: "El Gallo Flotante",
        people: "La tabernera",
        market: "Puesto del camino",
        affairs: "Noticias del seto",
        leave: "Seguir el firme",
      },
      bree: {
        welcome: "Bree no es la Comarca con más chimeneas. Es el umbral: hombres y hobbits, el Póney, el yermo al este.",
        inn: "El Póney Pisador",
        people: "Montaraces y maestros",
        market: "Plaza del mercado",
        affairs: "Carteles y rumores",
        leave: "Salir al yermo",
      },
      rivendel: {
        welcome: "No hay herrero de pueblo. Hay una Casa, agua, y señores que miden el tiempo distinto.",
        inn: "Techo de la Casa",
        people: "Los señores",
        market: "Dádivas y forja élfica",
        affairs: "El hilo de la historia",
        leave: "Partir del valle",
      },
      "minas-tirith": {
        welcome: "Piedra blanca. Niveles. El mercado no es el de Bree: acá se discute el sur en voz baja.",
        inn: "Casa de huéspedes",
        people: "La Ciudadela",
        market: "Mercado de la cuarta",
        affairs: "Asuntos de Gondor",
        leave: "Bajar las rampas",
      },
      edoras: {
        welcome: "Madera, viento, caballos. Meduseld no es una posada: es un techo que mide.",
        inn: "Mesón de la marca",
        people: "Jinetes y consejeros",
        market: "Feria del caballo",
        affairs: "Recados de Théoden",
        leave: "La llanura",
      },
      erebor: {
        welcome: "La Montaña no vende pan: vende peso. El eco de las cámaras llega hasta la plaza.",
        inn: "Posada bajo la puerta",
        people: "Señores de Erebor",
        market: "Lonja de la piedra",
        affairs: "Asuntos de la Montaña",
        leave: "El Dale",
      },
      tharbad: {
        welcome: "Puente, fango, gente que ya no es de un reino. Tharbad cobra en silencio.",
        inn: "Mesón del vado",
        people: "Patrón del puente",
        market: "Muelle",
        affairs: "Trabajos del Gwathló",
        leave: "El río",
      },
      "michel-delving": {
        welcome: "Mathom-house, colinas, el Alcalde. Hobbiton queda al este y se nota.",
        inn: "La taza del Alcalde",
        people: "El Alcalde",
        market: "Feria de la Comarca",
        affairs: "Cuentas y recados",
        leave: "Camino del Frente",
      },
      bywater: {
        welcome: "El Dragón Verde. Noticias que no caben en Hobbiton. Espuma primero, este después.",
        inn: "El Dragón Verde",
        people: "El tabernero",
        market: "Puesto de Bywater",
        affairs: "Cotilleo de la Comarca",
        leave: "Hacia Hobbiton",
      },
    };
    return table[id] || {
      welcome: place.caption || "El lugar tiene cara propia. No es la lista de siempre.",
      inn: "Posada",
      people: "Gente del lugar",
      market: "Mercado",
      affairs: "Asuntos",
      leave: "Salir al camino",
    };
  }

  function hubDelveChoices(place) {
    const map = {
      erebor: { label: "Bajar a las cámaras", id: "erebor" },
      lothlorien: { label: "Cavernas del Nimrodel", id: "lorien-borde" },
      gondolin: { label: "Amon Gwareth", id: "gondolin" },
      menegroth: { label: "Las Mil Cavernas", id: "menegroth" },
      nargothrond: { label: "Cavernas del Narog", id: "nargothrond" },
      hithlum: { label: "Túneles del norte", id: "hithlum-interior" },
      falas: { label: "Cavernas de Brithombar", id: "falas-cavernas" },
      eregion: { label: "Ruinas de Hollin", id: "eregion" },
      lindon: { label: "Salas bajo los Puertos", id: "lindon" },
      himring: { label: "Fortaleza del paso", id: "himring-interior" },
      nevrast: { label: "Cuevas de la costa", id: "nevrast-coast" },
      "minas-morgul": { label: "Túneles bajo Morgul", id: "mordor-interior" },
    };
    const row = map[place.id];
    if (!row) return [];
    return [{ label: row.label, fn: () => startDelve(row.id, { backId: place.id }) }];
  }

  function sceneHubInn(place) {
    const v = hubVoice(place);
    narrate("<p><strong>" + v.inn + "</strong>. Cama, cubas, el cuerpo que deja de discutir. Lo demás espera afuera.</p>");
    const items = [
      { label: "Descansar", primary: true, fn: () => hubRest(place) },
    ];
    if (place.id === "frogmorton") {
      items.push({
        label: "Escuchar en el Gallo",
        ask: "Percepción",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("percepcion");
          const band = M.mt2(t);
          S.rumor = S.rumor || band.ok;
          const CB = window.COLIMBOS;
          narrate(
            band.ok
              ? "<p>" + (CB ? CB.rumorFrog : "Hablan del Último Puente y de una posada que todavía atiende.") + "</p>"
              : "<p>Risa, cubas, un canto desafinado. El dato se escapa entre el humo.</p>"
          );
          setChoices([{ label: "Volver", primary: true, fn: () => sceneHubInn(place) }]);
        },
      });
    }
    items.push(
      { label: "Dados", fn: () => mechGamble(place) },
      { label: "Curandero", fn: () => mechCureDisease(place) },
      { label: "Curar herida vieja (15 oro)", fn: () => {
        const pj = window.ROL_PJ;
        if (!S.wound) narrate("<p>No hay herida vieja que curar.</p>");
        else if ((pj.oro || 0) < 15) narrate("<p>Cuesta 15 oro.</p>");
        else {
          pj.oro -= 15;
          S.wound = null;
          savePj();
          saveState();
          narrate("<p>El cuerpo cierra un capítulo.</p>");
        }
        setChoices([{ label: "Volver", primary: true, fn: () => sceneHubInn(place) }]);
      } },
      { label: "Fiado / deuda", fn: () => mechLoan(place) },
      { label: "Ofrenda", fn: () => mechBlessing(place) },
      { label: "A la calle", fn: () => sceneHub(place) }
    );
    setChoices(items);
  }

  function sceneHubPeople(place) {
    const pj = window.ROL_PJ;
    const mentor = C.mentorFor ? C.mentorFor(place, pj.raza) : place.mentor;
    const v = hubVoice(place);
    narrate("<p><strong>" + v.people + "</strong>. Quien enseña, quien mide, quien todavía tiene tiempo.</p>");
    const items = [
      { label: "Hablar con " + (mentor ? mentor.title : "un maestro"), primary: true, fn: () => talkMentor(place) },
      { label: "Mejorar habilidades", fn: () => sceneTrainers(place) },
      { label: "Medirme", fn: () => sceneMeasure(place) },
      { label: "Aprender sortilegios", fn: () => sceneSpellTeachers(place) },
    ];
    if (window.PATRONS && window.PATRONS.forPlace(place.id, (pj && pj.epoca) || "comunidad").length) {
      items.push({ label: "Presencias (si se aparecen)", fn: () => scenePatrons(place) });
    }
    items.push({ label: "A la calle", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneHubMarket(place) {
    const v = hubVoice(place);
    narrate("<p><strong>" + v.market + "</strong>. Precio, peso, y lo que no se grita.</p>");
    const items = [
      { label: "Comprar / vender", primary: true, fn: () => sceneShop(place) },
      { label: "Herrero", fn: () => sceneSmith(place) },
      { label: "Cofre", fn: () => mechStash(place) },
    ];
    if (C.shopTier && C.shopTier(place) >= 3) {
      items.push({ label: "Joyero · herencia", fn: () => sceneHerenciaCity(place) });
    }
    items.push({
      label: "Callejón (si hay)",
      fn: () => {
        const pj = window.ROL_PJ;
        const cost = Math.round(40 * (S.priceMod || 1));
        narrate("<p>Un callejón. Cosas que no se gritan. Arma +5 por " + cost + " oro.</p>");
        setChoices([
          {
            label: "Comprar (+5 arma, " + cost + " oro)",
            fn: () => {
              if ((pj.oro || 0) < cost) narrate("<p>No alcanza.</p>");
              else {
                pj.oro -= cost;
                pj.armaBonus = (Number(pj.armaBonus) || 0) + 5;
                S.corruption = (S.corruption || 0) + 1;
                savePj();
                narrate("<p>Trato hecho. El acero es bueno. El origen, no.</p>");
              }
              setChoices([{ label: "Volver", primary: true, fn: () => sceneHubMarket(place) }]);
            },
          },
          { label: "Salir", fn: () => sceneHubMarket(place) },
        ]);
      },
    });
    items.push({ label: "A la calle", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneHubAffairs(place) {
    const pj = window.ROL_PJ;
    const v = hubVoice(place);
    narrate("<p><strong>" + v.affairs + "</strong>. Lo que no es cama ni mercado: el hilo, el cartel, el desvío.</p>");
    const items = [
      { label: "Misiones", primary: true, fn: () => sceneQuests(place) },
      { label: "Historia · arco", fn: () => sceneStory(place) },
      { label: "Cartel de recompensas", fn: () => mechBountyBoard(place) },
      { label: "Comprar un rumor (4 oro)", fn: () => mechBuyRumor(place) },
      { label: "Contratar guía (12 oro)", fn: () => mechHireGuide(place) },
      { label: "Bitácora", fn: () => {
        const j = (S.journal || []).slice(-8);
        narrate("<p><strong>Bitácora</strong></p>" + (j.length
          ? j.map((x) => "<p class='mech'>Día " + x.day + " · " + x.line + "</p>").join("")
          : "<p>Todavía en blanco.</p>"));
        setChoices([{ label: "Volver", primary: true, fn: () => sceneHubAffairs(place) }]);
      } },
    ];
    hubDelveChoices(place).forEach((c) => items.push(c));
    if (window.EPOCAS && window.EPOCAS.canTravelAt(place, pj)) {
      items.push({ label: "Las Edades (si tu vida alcanza)", fn: () => sceneEraTravel(place) });
    }
    items.push({ label: "A la calle", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneHub(place, xpNote) {
    place = place || here();
    if (!place) return renderRoad();
    const pj = window.ROL_PJ;
    if (M.ensureSpells) M.ensureSpells(pj);
    const mentor = C.mentorFor ? C.mentorFor(place, pj.raza) : place.mentor;
    const nextNeed = M.xpToNext ? M.xpToNext(pj) : 10000;
    const fame = fameOf(place.id);
    const fameLine = fame >= 3
      ? " Acá ya te conocen: abren paso y bajan un poco los precios."
      : fame >= 1
        ? " Alguien asiente al verte. No sos del todo forastero."
        : "";
    const welcome = (S.lastHub === place.id && J)
      ? "<p class='mech'>Te vuelven a ver. La ciudad no olvida del todo.</p>"
      : "";
    S.lastHub = place.id;
    const ready = M.canLevelUp && M.canLevelUp(pj)
      ? "<p class='loot-card'>Listo para subir de nivel con el mentor.</p>"
      : "";
    const st = XP && XP.storyStatus ? XP.storyStatus(S) : null;
    const storyCard = st
      ? "<p class='loot-card'><strong>" + st.hud + "</strong><br/>" + st.line +
        (st.next ? "<br/>" + st.next : "") + "</p>"
      : "";
    const voice = hubVoice(place);
    setTitle(place.name);
    setScene(place.image, place.caption);
    narrate(
      (xpNote || "") + welcome + ready + storyCard +
      "<p><strong>" + place.name + "</strong>. " + voice.welcome + fameLine + "</p>" +
      (mentor ? "<p>Hay quien escucha: <em>" + mentor.title + "</em>.</p>" : "") +
      "<p class='mech'>Nivel " + (pj.nivel || 1) + " · " + (pj.px || 0) + " PX · faltan " + nextNeed +
      (J ? " · " + J.xpBar(pj, M) : "") +
      " · PP " + (pj.pp || 0) + "/" + (M.maxPowerPoints ? M.maxPowerPoints(pj) : 0) +
      (fame ? " · fama " + fame : "") +
      (G && G.shadowHeat(S) >= 12 ? " · Sombra " + G.shadowTier(S).label : "") + "</p>" +
      (G && G.shadowHeat(S) >= 12
        ? notice("sombra", "<p>" + G.shadowTier(S).line + "</p>")
        : "") +
      tipBlock("hub") +
      brush("hub", 0.88) +
      (J ? J.verbal("hub", 0.55) : "") +
      (window.EPOCAS ? window.EPOCAS.hubLine(pj) : "") +
      eye()
    );
    setChoices([
      { label: voice.inn, primary: true, fn: () => sceneHubInn(place) },
      { label: voice.people, fn: () => sceneHubPeople(place) },
      { label: voice.market, fn: () => sceneHubMarket(place) },
      { label: voice.affairs, fn: () => sceneHubAffairs(place) },
      { label: voice.leave, fn: () => renderRoad(place.name + " a la espalda.") },
    ]);
  }

  function combatReadySpells(pj) {
    if (!pj) return [];
    M.ensureSpells && M.ensureSpells(pj);
    const ready = pj.spellReady || [];
    return ready
      .map((id) => G && G.spellOf(id))
      .filter((s) => s && (s.where === "combat" || s.where === "any"));
  }

  function applySpellEffects(sp, extraOut) {
    extraOut = extraOut || { html: "" };
    if (sp.heal) {
      const before = S.hits;
      S.hits = Math.min(maxPv(), S.hits + sp.heal);
      extraOut.html += "<p class='loot-card'>+" + (S.hits - before) + " PV</p>";
    }
    if (sp.db) {
      S.shieldRounds = sp.rounds || 3;
      S.shieldBonus = sp.db;
      extraOut.html += "<p class='mech'>Escudo activo · +" + sp.db + " BD por " + S.shieldRounds + " asaltos.</p>";
    }
    if (sp.light) {
      S.lightHours = 8;
      extraOut.html += "<p class='mech'>Luz sin humo · 8 h.</p>";
    }
    if (sp.rumor) {
      S.rumor = true;
      awardXp(80, "orientar");
      extraOut.html += "<p>El este se aclara un poco en la cabeza.</p>";
    }
    if (sp.calm && fight) {
      fight.foe.act = Math.max(-20, (fight.foe.act || 0) - 15);
      extraOut.html += "<p>El adversario pierde filo. Por un momento.</p>";
    }
    return extraOut;
  }

  function spellAfterCast(sp, ctx, extraHtml, rollCard) {
    paintHud();
    saveState();
    savePj();
    narrate(
      "<p><strong>" + sp.name + "</strong>. " + sp.blurb + "</p>" +
      (extraHtml || "") + (rollCard || "") +
      "<p class='mech'>PP " + (window.ROL_PJ.pp || 0) + "/" + M.maxPowerPoints(window.ROL_PJ) + "</p>"
    );
    if (ctx === "combat") {
      setChoices([{ label: "El asalto sigue", primary: true, fn: () => foeTurn(0) }]);
    } else if (ctx === "camp") {
      setChoices([{ label: "Volver al fuego", primary: true, fn: proposeCamp }]);
    } else {
      setChoices([{ label: "Seguir", primary: true, fn: () => renderRoad() }]);
    }
  }

  function castSpellDirectedResolve(sp, ctx, roll) {
    const pj = window.ROL_PJ;
    if (!sp || !pj) return;
    const dir = skillBonus("dirigidos");
    const atk = sp.atkBonus || 0;
    const mods = ["dirigidos " + (dir >= 0 ? "+" : "") + dir];
    if (atk) mods.push("hechizo +" + atk);
    let extra = "";
    let rollCard = J ? J.rollCard({
      label: "Sort. dirigidos · " + sp.name,
      raw: roll.value,
      mods: mods,
    }) : "";
    let success = false;

    if (sp.attack && fight && fight.foe) {
      const total = roll.value + dir + atk - fight.foe.bd;
      mods.push("vs BD " + fight.foe.bd);
      rollCard = J ? J.rollCard({
        label: "Sort. dirigidos · " + sp.name,
        raw: roll.value,
        total: total,
        mods: mods,
        tn: fight.foe.bd + 40,
      }) : "";
      const at = K.lookupAT(total, fight.foe.armor, w);
      if (!at.miss) {
        fight.foe.hitsNow -= at.hits;
        drainFoeEnergy(6 + at.hits);
        battlePunch("foe", at.hits, { crit: !!at.crit });
        extra = "<p class='loot-card'>" + fight.foe.name + " · −" + at.hits + " PV</p>";
        if (at.crit) extra += "<p class='mech'>Crítico " + at.crit + ".</p>";
        success = true;
      } else {
        extra = "<p>La forma se disuelve antes de morder.</p>";
      }
    } else {
      const tn = sp.tn || 55;
      const total = roll.value + dir + atk;
      rollCard = J ? J.rollCard({
        label: "Sort. dirigidos · " + sp.name,
        raw: roll.value,
        total: total,
        mods: mods,
        tn: tn,
      }) : "";
      success = total >= tn;
      if (!success) {
        extra = "<p>La intención no alcanza. El gesto se queda a medias.</p>";
      } else {
        const out = applySpellEffects(sp, { html: "" });
        extra = out.html;
      }
    }

    const cost = success ? sp.pp : Math.ceil(sp.pp / 2);
    pj.pp -= cost;
    if (!success) extra += "<p class='mech'>Fallo · −" + cost + " PP (mitad).</p>";
    if (fight && fight.foe && fight.foe.hitsNow <= 0) {
      paintHud();
      saveState();
      savePj();
      narrate(
        "<p><strong>" + sp.name + "</strong>. " + sp.blurb + "</p>" +
        (extra || "") + (rollCard || "") +
        "<p class='mech'>PP " + (pj.pp || 0) + "/" + M.maxPowerPoints(pj) + "</p>"
      );
      setChoices([{ label: "Se acabó", primary: true, fn: victory }]);
      return;
    }
    spellAfterCast(sp, ctx, extra, rollCard);
  }

  function castSpell(sp, ctx) {
    const pj = window.ROL_PJ;
    if (!sp || !pj) return;
    M.ensureSpells(pj);
    if ((pj.pp || 0) < sp.pp) {
      narrate("<p>No alcanzan los puntos de poder. El gesto se queda a medias.</p>");
      setChoices([{ label: "Seguir", primary: true, fn: () => {
        if (ctx === "combat") combatMenu();
        else if (ctx === "camp") proposeCamp();
        else renderRoad();
      } }]);
      return;
    }
    if (sp.directed) {
      narrate(
        "<p><strong>" + sp.name + "</strong>. Concentrás la Esencia…</p>" +
        "<p class='mech'>Tirada de Sort. dirigidos · " + sp.pp + " PP si acierta (mitad si falla).</p>"
      );
      setChoices([
        {
          label: "Lanzar · " + sp.name,
          ask: "Sort. dirigidos",
          open: true,
          primary: true,
          fn: (r) => castSpellDirectedResolve(sp, ctx, r),
        },
        {
          label: "Cancelar",
          fn: () => {
            if (ctx === "combat") combatMenu();
            else if (ctx === "camp") proposeCamp();
            else renderRoad();
          },
        },
      ]);
      return;
    }
    pj.pp -= sp.pp;
    savePj();
    const out = applySpellEffects(sp, { html: "" });
    spellAfterCast(sp, ctx, out.html, "");
  }

  function sceneTrainers(place) {
    const list = (G && G.trainersAt(place.id) || []).filter((t) => (S.trainedDone || []).indexOf(t.id) < 0);
    setTitle("Maestros · " + place.name);
    if (!list.length) {
      narrate("<p>Hoy no hay quien enseñe algo nuevo acá — o ya tomaste lo que este lugar da.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    narrate("<p>Gente que cobra en oro y en atención. Un grado bien puesto vale más que una espada nueva.</p>" +
      "<p class='mech'>Máx. 3 grados entrenados por habilidad (se quedan al subir de nivel).</p>");
    const items = list.map((t) => {
      const sk = M.SKILLS.find((s) => s.id === t.skill);
      return {
        label: t.name + " · " + (sk ? sk.label : t.skill) + " (" + t.cost + " oro)",
        fn: () => tryTrain(t, place),
      };
    });
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function tryTrain(t, place) {
    const pj = window.ROL_PJ;
    const cur = (pj.trained && pj.trained[t.skill]) || 0;
    if (cur >= 3) {
      narrate("<p>En esa habilidad ya exprimiste lo que un maestro de camino puede dar.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneTrainers(place) }]);
      return;
    }
    if ((pj.oro || 0) < t.cost) {
      narrate("<p>No alcanza el oro. El maestro no regala músculos.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneTrainers(place) }]);
      return;
    }
    setTitle(t.name);
    narrate("<p>" + t.line + "</p><p><em>" + t.practice + "</em></p><p class='mech'>" + t.cost + " oro · oro ahora: " + pj.oro + "</p>");
    setChoices([{
      label: "Practicar",
      ask: "Entrenamiento",
      open: true,
      primary: true,
      fn: (r) => {
        const total = r.value + skillBonus(t.skill) + tiredMod();
        const band = M.mt2(total);
        pj.oro -= t.cost;
        S.trainedDone = S.trainedDone || [];
        if (band.ok) {
          const got = M.addTrainedRank(pj, t.skill, 1);
          S.trainedDone.push(t.id);
          addFame(place.id, 1);
          awardXp(150, "entrenamiento");
          savePj();
          saveState();
          const sk = M.SKILLS.find((s) => s.id === t.skill);
          narrate(
            "<p>" + band.label + ". El cuerpo guarda la lección.</p>" +
            "<p class='loot-card'><strong>+" + got + " grado</strong> en " + (sk ? sk.label : t.skill) +
            " · −" + t.cost + " oro</p>"
          );
        } else {
          savePj();
          narrate(
            "<p>" + band.label + ". Pagaste igual: el maestro no devuelve. Queda el dolor útil y un poco de experiencia.</p>" +
            "<p class='mech'>−" + t.cost + " oro</p>"
          );
          awardXp(60, "entrenamiento fallido");
          if (total >= 70) {
            S.trainedDone.push(t.id);
            M.addTrainedRank(pj, t.skill, 1);
            savePj();
            narrate(($("storyText").innerHTML || "") + "<p class='loot-card'>Aun así, algo se te quedó: <strong>+1 grado</strong>.</p>");
          }
        }
        window.ROL_FICHA && window.ROL_FICHA.refresh();
        setChoices([{ label: "Volver a los maestros", primary: true, fn: () => sceneTrainers(place) }]);
      },
    }, { label: "No ahora", fn: () => sceneTrainers(place) }]);
  }

  function sceneSmith(place) {
    const pj = window.ROL_PJ;
    const tier = C.shopTier ? C.shopTier(place) : 1;
    const cap = G ? G.smithCap(tier) : 5;
    setTitle("Herrero · " + place.name);
    if (cap <= 0) {
      narrate("<p>Acá no hay fragua que merezca el nombre.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    const bonus = Number(pj.armaBonus) || 0;
    const fails = Number(pj.smithFails) || 0;
    const wLabel = window.ROL_FICHA ? window.ROL_FICHA.weaponLabel(pj.arma, pj.armaBonus) : "arma";
    const cost1 = G.smithAttemptCost(bonus, 1, fails, tier);
    const cost5 = G.smithAttemptCost(bonus, 5, fails, tier);
    const cost10 = G.smithAttemptCost(bonus, 10, fails, tier);
    const cityNote = tier >= 3
      ? "<p class='mech'>Fragua de ciudad grande: el temple falla menos, las pifias duelen menos y el reintento no se encarece tanto.</p>"
      : "<p class='note'>Bajo +5 casi no falla. De +5 en adelante el Master tira la resistencia del metal.</p>";
    const soul = pj.armaNacimiento && pj.arma === pj.armaNacimiento.armaId
      ? "<p class='note'>Arma de nacimiento «" + (pj.armaNacimiento.nombre || "sin nombre") +
        "»: el <strong>+</strong> se puede templear; slots y rasgos de personalidad <strong>no se modifican</strong>.</p>"
      : "";
    narrate(
      "<p>Carbón, martillo, olor a metal caliente. Este lugar <strong>ayuda</strong> hasta +" + cap +
      " (más fácil debajo del tope). Más arriba se puede intentar: cuesta oro y puede fallar — el arma no se rompe.</p>" +
      "<p>En la mano: <strong>" + wLabel + "</strong>" +
      (pj.armaEpithet ? " «" + pj.armaEpithet + "»" : "") + ".</p>" +
      soul +
      "<p class='mech'>Oro: " + (pj.oro || 0) +
      " · intento +1 = " + cost1 +
      " · +5 = " + cost5 +
      " · +10 = " + cost10 +
      (fails ? " · fallos previos ×" + fails + " (reintento más caro)" : "") + "</p>" +
      cityNote
    );
    const items = [
      {
        label: "Intentar +1 · " + cost1 + " oro",
        ask: "Temple +1",
        open: true,
        primary: bonus < 5,
        fn: (r) => trySmith(place, 1, r),
      },
      {
        label: "Intentar +5 · " + cost5 + " oro",
        ask: "Temple +5",
        open: true,
        primary: bonus >= 5 && bonus < 15,
        fn: (r) => trySmith(place, 5, r),
      },
      {
        label: "Intentar +10 · " + cost10 + " oro",
        ask: "Temple +10",
        open: true,
        fn: (r) => trySmith(place, 10, r),
      },
    ];
    items.push({ label: "Reparar arma (desgaste)", fn: () => mechRepairWeapon(place) });
    items.push({ label: "Comprar arma nueva (mercado)", fn: () => sceneShop(place) });
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function trySmith(place, step, roll) {
    const pj = window.ROL_PJ;
    const tier = C.shopTier ? C.shopTier(place) : 1;
    const bonus = Number(pj.armaBonus) || 0;
    const fails = Number(pj.smithFails) || 0;
    const cost = G.smithAttemptCost(bonus, step, fails, tier);
    if ((pj.oro || 0) < cost) {
      narrate("<p>El herrero mira el bolsillo vacío. Sin pago, no hay martillo.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneSmith(place) }]);
      return;
    }
    pj.oro -= cost;
    const res = G.smithAttempt(roll, bonus, step, tier);
    if (res.ok) {
      pj.armaBonus = bonus + step;
      pj.smithFails = 0;
      if (pj.armaNacimiento && pj.arma === pj.armaNacimiento.armaId) {
        pj.armaNacimiento.temple = pj.armaBonus;
      }
      savePj();
      paintHud();
      narrate(
        "<p>El martillo habla. El metal cede — esta vez.</p>" +
        "<p class='loot-card'><strong>" +
        (window.ROL_FICHA ? window.ROL_FICHA.weaponLabel(pj.arma, pj.armaBonus) : ("+" + pj.armaBonus)) +
        "</strong> · −" + cost + " oro</p>" +
        "<p class='mech'>" + res.detail + "</p>"
      );
    } else if (res.softFail) {
      /* Ciudad grande: fallo blando — reembolso parcial, no suma pifia dura */
      const back = Math.round(cost * (tier >= 4 ? 0.55 : 0.4));
      pj.oro += back;
      savePj();
      paintHud();
      narrate(
        "<p>El temple no prende del todo — pero el maestro de la ciudad no cobra entero. " +
        "«Volvé mañana; el metal ya escuchó.» El arma sigue intacta.</p>" +
        "<p class='loot-card'>Sin mejora · −" + (cost - back) + " oro neto (devolvió " + back + ") · sin fallo duro</p>" +
        "<p class='mech'>" + res.detail + "</p>"
      );
    } else {
      const addFail = tier >= 3 ? (Math.random() < 0.45 ? 0 : 1) : 1;
      pj.smithFails = fails + addFail;
      savePj();
      paintHud();
      narrate(
        "<p>El temple no prende. El arma sigue intacta — pero el oro del intento ya es del herrero." +
        (tier >= 3 && !addFail
          ? " En esta fragua el maestro se encoge de hombros: no cuenta como pifia de tramo."
          : " Volver a intentar en esta altura sale más caro.") +
        "</p>" +
        "<p class='loot-card'>Sin mejora · −" + cost + " oro · fallos en tramo: " + pj.smithFails + "</p>" +
        "<p class='mech'>" + res.detail + "</p>"
      );
    }
    setChoices([{ label: "Seguir en la fragua", primary: true, fn: () => sceneSmith(place) }]);
  }

  function sceneHerenciaCity(place) {
    const pj = window.ROL_PJ;
    const tier = C.shopTier ? C.shopTier(place) : 0;
    setTitle("Joyero · herencia · " + place.name);
    if (tier < 3) {
      narrate("<p>Acá no hay quien toque una reliquia de casa con manos limpias. Eso es de ciudad grande.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    if (!pj.herencia) {
      pj.herencia = { tipo: "amuleto", tipoName: "Amuleto", nombre: "Pieza nueva de camino", slots: [] };
    }
    const h = pj.herencia;
    h.slots = h.slots || [];
    const maxSlots = M.herenciaMaxSlotsForTier ? M.herenciaMaxSlotsForTier(tier) : 4;
    const skills = (M.herenciaSkillOpts && M.herenciaSkillOpts()) || M.SKILLS;
    const lines = h.slots.length
      ? h.slots.map((s, i) => {
          const sk = M.SKILLS.find((x) => x.id === s.skill);
          return "<li><strong>#" + (i + 1) + "</strong> +" + s.bonus + " " + (sk ? sk.label : s.skill) + "</li>";
        }).join("")
      : "<li>Sin slots todavía.</li>";
    const addCost = M.herenciaAddSlotCost(tier, h.slots.length);
    narrate(
      "<p>En " + place.name + " hay manos que entienden metal viejo y voluntad de casa. " +
      "Pueden <strong>agregar un slot</strong> a tu herencia o <strong>reforzar</strong> uno que ya tenga.</p>" +
      "<p><strong>" + (h.nombre || "Herencia") + "</strong> · " + (h.tipoName || h.tipo || "reliquia") + "</p>" +
      "<ul class='herencia-slots'>" + lines + "</ul>" +
      "<p class='mech'>Slots " + h.slots.length + "/" + maxSlots +
      " · oro " + (pj.oro || 0) +
      " · nuevo slot: " + addCost + " oro" +
      (tier >= 4 ? " · capital: hasta 5 slots" : " · ciudad: hasta 4 slots") + "</p>"
    );
    const items = [];
    if (h.slots.length < maxSlots) {
      items.push({
        label: "Agregar slot · " + addCost + " oro",
        primary: true,
        fn: () => {
          if ((pj.oro || 0) < addCost) {
            narrate("<p>No alcanza el oro.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHerenciaCity(place) }]);
            return;
          }
          const used = h.slots.map((s) => s.skill);
          const pool = skills.filter((s) => used.indexOf(s.id) < 0);
          if (!pool.length) {
            narrate("<p>No quedan habilidades libres para otro slot.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHerenciaCity(place) }]);
            return;
          }
          narrate("<p>¿A qué habilidad va el nuevo slot? Empieza en +10; después se puede reforzar.</p>");
          setChoices(pool.slice(0, 10).map((sk) => ({
            label: sk.label,
            fn: () => {
              pj.oro -= addCost;
              h.slots.push({ skill: sk.id, bonus: 10 });
              pj.herencia = M.normalizeHerencia(h) || h;
              savePj();
              if (window.ROL_FICHA) window.ROL_FICHA.refresh();
              awardXp(80, "herencia-slot");
              narrate(
                "<p>El joyero trabaja en silencio. La pieza acepta un hilo más de voluntad.</p>" +
                "<p class='loot-card'>Nuevo slot · +" + 10 + " " + sk.label + " · −" + addCost + " oro</p>"
              );
              setChoices([{ label: "Seguir", primary: true, fn: () => sceneHerenciaCity(place) }]);
            },
          })).concat([{ label: "Cancelar", fn: () => sceneHerenciaCity(place) }]));
        },
      });
    }
    h.slots.forEach((s, i) => {
      const sk = M.SKILLS.find((x) => x.id === s.skill);
      const step = 5;
      const boostCost = M.herenciaBoostSlotCost(tier, s.bonus, step);
      items.push({
        label: "Reforzar #" + (i + 1) + " (+" + step + " " + (sk ? sk.label : s.skill) + ") · " + boostCost + " oro",
        fn: () => {
          if ((pj.oro || 0) < boostCost) {
            narrate("<p>No alcanza.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneHerenciaCity(place) }]);
            return;
          }
          pj.oro -= boostCost;
          s.bonus = (Number(s.bonus) || 0) + step;
          pj.herencia = M.normalizeHerencia(h) || h;
          savePj();
          if (window.ROL_FICHA) window.ROL_FICHA.refresh();
          awardXp(50, "herencia-boost");
          narrate(
            "<p>Un golpe de precisión. El slot responde.</p>" +
            "<p class='loot-card'>+" + s.bonus + " " + (sk ? sk.label : s.skill) + " · −" + boostCost + " oro</p>"
          );
          setChoices([{ label: "Seguir", primary: true, fn: () => sceneHerenciaCity(place) }]);
        },
      });
      items.push({
        label: "Cambiar habilidad del #" + (i + 1),
        fn: () => {
          const used = h.slots.map((x) => x.skill);
          const pool = skills.filter((sk2) => sk2.id === s.skill || used.indexOf(sk2.id) < 0);
          const swapCost = Math.round(40 * Math.max(3, tier) / 3);
          narrate("<p>Reorientar el slot cuesta " + swapCost + " oro. El bonus se mantiene.</p>");
          setChoices(pool.slice(0, 10).map((sk2) => ({
            label: sk2.label + (sk2.id === s.skill ? " (igual)" : ""),
            fn: () => {
              if (sk2.id === s.skill) {
                sceneHerenciaCity(place);
                return;
              }
              if ((pj.oro || 0) < swapCost) {
                narrate("<p>No alcanza.</p>");
                setChoices([{ label: "Volver", primary: true, fn: () => sceneHerenciaCity(place) }]);
                return;
              }
              pj.oro -= swapCost;
              s.skill = sk2.id;
              pj.herencia = M.normalizeHerencia(h) || h;
              savePj();
              if (window.ROL_FICHA) window.ROL_FICHA.refresh();
              narrate("<p>La voluntad de la pieza se acomoda a otra mano.</p><p class='loot-card'>−" + swapCost + " oro</p>");
              setChoices([{ label: "Seguir", primary: true, fn: () => sceneHerenciaCity(place) }]);
            },
          })).concat([{ label: "Cancelar", fn: () => sceneHerenciaCity(place) }]));
        },
      });
    });
    items.push({ label: "Volver a la ciudad", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneSpellTeachers(place) {
    const pj = window.ROL_PJ;
    setTitle("Sortilegios · " + place.name);
    if (!G || !G.canLearnMagic(pj)) {
      narrate("<p>Acá no hay quien te enseñe magia — o tu oficio no abre esa puerta.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    const dom = G.pjDominio(pj);
    const list = G.spellTeachersAt(place.id).filter((t) => {
      if ((pj.spells || []).indexOf(t.spell) >= 0) return false;
      return G.spellMatchesDominio(pj, t.spell);
    });
    if (!list.length) {
      narrate("<p>Ya aprendiste lo que este lugar enseña para tu dominio, o no hay maestro hoy.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    M.ensureSpells(pj);
    narrate(
      "<p>Palabras viejas. Gestos que no son teatro. " +
      (dom === "ese" ? "Esencia: dirigir, no rogar." : "Canalización: pedir, no exigir.") + "</p>" +
      "<p class='mech'>PP " + (pj.pp || 0) + "/" + M.maxPowerPoints(pj) +
      " · sortilegios: " + ((pj.spells || []).length ? pj.spells.join(", ") : "ninguno") +
      " · preparados: " + ((pj.spellReady || []).length) + "/" + G.maxSpellReady(pj) + "</p>"
    );
    const items = list.map((t) => {
      const sp = G.spellOf(t.spell);
      return {
        label: (sp ? sp.name : t.spell) + " · " + t.cost + " oro",
        fn: () => {
          if ((pj.oro || 0) < t.cost) {
            narrate("<p>El maestro no enseña a crédito.</p>");
            setChoices([{ label: "Volver", primary: true, fn: () => sceneSpellTeachers(place) }]);
            return;
          }
          narrate("<p>" + t.line + "</p><p><em>" + t.title + "</em> espera tu decisión.</p>");
          setChoices([
            {
              label: "Aprender (−" + t.cost + " oro)",
              primary: true,
              fn: () => {
                pj.oro -= t.cost;
                M.learnSpell(pj, t.spell);
                const spLearn = G.spellOf(t.spell);
                if (spLearn && (spLearn.where === "combat" || spLearn.where === "any")) {
                  const maxR = G.maxSpellReady(pj);
                  if ((pj.spellReady || []).length < maxR) {
                    pj.spellReady.push(t.spell);
                    pj._spellReadyInit = true;
                  }
                }
                addFame(place.id, 1);
                awardXp(200, "sortilegio");
                savePj();
                narrate(
                  "<p>La lección queda. No es poder barato: es una herramienta con costo.</p>" +
                  "<p class='loot-card'><strong>" + (sp ? sp.name : t.spell) + "</strong> aprendido · −" + t.cost + " oro</p>"
                );
                setChoices([{ label: "Volver", primary: true, fn: () => sceneSpellTeachers(place) }]);
              },
            },
            { label: "Todavía no", fn: () => sceneSpellTeachers(place) },
          ]);
        },
      };
    });
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function talkMentor(place) {
    const pj = window.ROL_PJ;
    const mentor = C.mentorFor ? C.mentorFor(place, pj.raza) : place.mentor;
    const title = mentor ? mentor.title : "alguien sabio";
    setTitle("Consejo · " + place.name);
    narrate(
      "<p>" + (mentor && mentor.line ? mentor.line : "Escuchás más de lo que esperabas.") + "</p>" +
      "<p>" + title + " mide tu camino — no tus medallas.</p>"
    );
    const items = [];
    if (M.canLevelUp && M.canLevelUp(pj)) {
      items.push({
        label: "Pedir enseñanza · subir de nivel",
        primary: true,
        fn: () => {
          const prev = pj.nivel;
          M.applyLevelUp(pj);
          if (window.VALAR_DON && window.VALAR_DON.growth) {
            window.VALAR_DON.growth(pj, 80);
          }
          savePj();
          let heatBit = "";
          if (G && G.addShadowHeat) {
            const rose = G.addShadowHeat(S, 6);
            heatBit = "<p>El nombre crece. En el este, alguien anota.</p>";
            if (rose.rose) {
              heatBit += notice("sombra", "<p><strong>" + rose.tier.label + "</strong>. " + rose.tier.line + "</p>");
            }
          }
          narrate(
            "<p>La enseñanza no es magia barata: es repetición, dolor útil, memoria en los músculos.</p>" +
            "<p class='loot-card'><strong>Nivel " + prev + " → " + pj.nivel + "</strong> · grados CGT-4 aplicados</p>" +
            heatBit
          );
          setChoices([{ label: "Volver a la ciudad", primary: true, fn: () => sceneHub(place) }]);
        },
      });
    } else {
      items.push({
        label: "Escuchar (aún no alcanza para subir)",
        fn: () => {
          awardXp(120, "consejo");
          narrate(
            "<p>No hay nivel hoy. Hay una frase que te va a servir, y un poco de experiencia.</p>" +
            "<p class='mech'>Faltan " + (M.xpToNext ? M.xpToNext(pj) : "?") + " PX para el siguiente nivel.</p>"
          );
          setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
        },
      });
    }
    items.push({ label: "Retirarte", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneShop(place) {
    const pj = window.ROL_PJ;
    const tier = C.shopTier ? C.shopTier(place) : 1;
    const stock = (C.shopFor ? C.shopFor(place) : (C.SHOP || [])).slice();
    const tierName = ["nada", "pueblo", "encrucijada", "gran ciudad", "capital"][tier] || ("tier " + tier);
    const disc = shopDiscount(place);
    setTitle("Mercado · " + place.name);
    if (!stock.length) {
      narrate("<p>Acá no hay mercado que merezca el nombre. Solo el camino y lo que traigas puesto.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    narrate(
      "<p>Puestos, olor a cuero y a pan. La calidad depende del lugar: esto es <strong>" + tierName + "</strong> (importancia " + tier + "/4).</p>" +
      "<p class='mech'>Oro: " + (pj.oro || 0) +
      (disc ? " · fama: −" + Math.round(disc * 100) + "% en precios" : "") +
      " · Armas buenas solo en ciudades que las forjan.</p>"
    );
    const items = stock.map((g) => {
      const cost = Math.max(1, Math.round(g.cost * (1 - disc)));
      return {
        label: "Comprar · " + g.name + " (" + cost + " oro)",
        fn: () => buyItem(Object.assign({}, g, { cost: cost }), place),
      };
    });
    items.push({
      label: "Regatear un puesto",
      ask: "Regateo",
      open: true,
      fn: (r) => {
        const t = r.value + skillBonus("liderazgo") + tiredMod();
        const band = M.mt2(t);
        if (band.ok) {
          addFame(place.id, 1);
          narrate("<p>" + band.label + ". El mercader cede un poco. La fama ayuda la próxima vez.</p>");
        } else {
          narrate("<p>" + band.label + ". Se ríe. El precio queda igual — o peor en su cabeza.</p>");
        }
        setChoices([{ label: "Seguir en el mercado", primary: true, fn: () => sceneShop(place) }]);
      },
    });
    items.push({ label: "Vender del zurrón", primary: true, fn: () => sceneSell(place) });
    items.push({ label: "Salir del mercado", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneSell(place) {
    const pj = window.ROL_PJ;
    window.ROL_FICHA.ensureBotin(pj);
    const sellables = pj.botin.filter((x) =>
      x.kind !== "oro" && x.kind !== "reliquia" && x.kind !== "herencia" && !x.unsellable && !x.unique
    );
    setTitle("Vender · " + place.name);
    if (!sellables.length) {
      narrate("<p>El zurrón no tiene nada que un mercader quiera. O solo tiene oro — y el oro no se vende a sí mismo.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneShop(place) }]);
      return;
    }
    narrate(
      "<p>El mercader mira sin entusiasmo. Paga poco: es el precio de viajar liviano.</p>" +
      "<p class='mech'>Oro ahora: " + (pj.oro || 0) + "</p>"
    );
    const items = sellables.map((it) => {
      const price = window.ROL_FICHA.sellStackValue
        ? window.ROL_FICHA.sellStackValue(it)
        : window.ROL_FICHA.sellValue(it);
      const label = window.ROL_FICHA.itemLabel
        ? window.ROL_FICHA.itemLabel(it)
        : (it.name || "objeto");
      return {
        label: "Vender " + label + " (" + price + " oro)",
        fn: () => {
          const res = window.ROL_FICHA.sellItem(pj, it.id);
          paintHud();
          window.ROL_FICHA.refresh();
          narrate("<p>" + res.msg + "</p><p class='mech'>Oro: " + (pj.oro || 0) + "</p>");
          setChoices([
            { label: "Vender otra cosa", primary: true, fn: () => sceneSell(place) },
            { label: "Volver al mercado", fn: () => sceneShop(place) },
          ]);
        },
      };
    });
    items.push({ label: "Volver", fn: () => sceneShop(place) });
    setChoices(items);
  }

  function buyItem(g, place) {
    const pj = window.ROL_PJ;
    if ((pj.oro || 0) < g.cost) {
      narrate("<p>No alcanza. El mercader no regatea con la cara: regatea con el bolsillo.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneShop(place) }]);
      return;
    }
    if (g.kind === "arma") {
      sceneBuyWeapon(g, place);
      return;
    }
    pj.oro -= g.cost;
    if (g.kind === "provisiones") {
      stowItem({ kind: "provisiones", name: g.name, detail: g.detail });
      restEnergy(25);
    } else if (g.kind === "curacion") {
      S.hits = Math.min(maxPv(), (S.hits || 0) + (g.heal || 15));
    } else if (g.kind === "boost") {
      S.shotBoost = g.boost || 5;
    } else if (g.kind === "info") {
      awardXp(200, "mapa/rumor");
    } else if (g.kind === "db") {
      S.dbBoost = (S.dbBoost || 0) + (g.db || 5);
    }
    savePj();
    paintHud();
    narrate("<p>Comprás <strong>" + g.name + "</strong>. " + (g.detail || "") + "</p><p class='mech'>Oro restante: " + pj.oro + "</p>");
    setChoices([
      { label: "Seguir en el mercado", primary: true, fn: () => sceneShop(place) },
      { label: "Vender del zurrón", fn: () => sceneSell(place) },
    ]);
  }

  function sceneBuyWeapon(g, place) {
    const pj = window.ROL_PJ;
    const list = (K && K.ARMAS) || [];
    setTitle("Herrero · " + place.name);
    narrate(
      "<p>" + (g.detail || "El herrero espera.") + "</p>" +
      "<p class='mech'>Costo: " + g.cost + " oro · calidad +" + (g.bonus || 0) + " · oro ahora: " + (pj.oro || 0) + "</p>"
    );
    const items = list.map((a) => ({
      label: a.name + (g.bonus ? " +" + g.bonus : ""),
      fn: () => {
        if ((pj.oro || 0) < g.cost) {
          narrate("<p>Se te escapó el oro.</p>");
          setChoices([{ label: "Volver", primary: true, fn: () => sceneShop(place) }]);
          return;
        }
        pj.oro -= g.cost;
        const name = a.name + (g.bonus ? " +" + g.bonus : "");
        const row = stowItem({
          kind: "arma",
          armaId: a.id,
          bonus: g.bonus || 0,
          name,
          detail: a.blurb + (g.bonus ? " · calidad +" + g.bonus + " al ataque" : " · forja corriente"),
        });
        savePj();
        paintHud();
        offerEquip(row, () => sceneShop(place), "<p>El herrero asiente. El acero es tuyo.</p>");
      },
    }));
    items.push({ label: "Sin comprar", fn: () => sceneShop(place) });
    setChoices(items);
  }

  function sceneStory(place) {
    const st = XP && XP.storyStatus ? XP.storyStatus(S) : null;
    setTitle("Historia principal");
    if (!st) {
      narrate("<p>El hilo todavía no se dejó ver.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    const tag = {
      dormida: "dormida",
      vigente: "vigente",
      disponible: "disponible",
      explorar: "falta explorar",
      entregar: "para entregar",
      viajar: "viajá",
      cerrada: "cerrada",
    }[st.state] || st.state;
    narrate(
      notice("arco",
        "<p><strong>★ " + st.name + "</strong> · " + tag +
        (st.total ? " · " + (st.step || 0) + "/" + st.total : "") + "</p>" +
        "<p>" + st.line + "</p>" +
        (st.detail ? "<p>" + st.detail + "</p>" : "") +
        "<p class='mech'>" + st.next + "</p>"
      ) +
      "<p class='muted'>Esto no es un encargo de cartel. Es el arco de tu personaje — la primera arma de la historia.</p>"
    );
    const items = [];
    if (st.placeId === place.id && (st.state === "vigente" || st.state === "disponible" || st.state === "entregar" || st.state === "explorar")) {
      items.push({ label: "Ir a misiones del lugar", primary: true, fn: () => sceneQuests(place) });
    }
    items.push({ label: "Volver", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function sceneQuests(place) {
    const side = (C.questsAt ? C.questsAt(place.id) : []).filter((q) => (S.questsDone || []).indexOf(q.id) < 0);
    const main = XP && XP.nextMainQuest ? XP.nextMainQuest(place.id, S.questsDone) : null;
    const list = main ? [main].concat(side.filter((q) => !q.main)) : side;
    setTitle("Misiones · " + place.name);
    if (!list.length) {
      narrate("<p>Por ahora, nadie pide nada que no hayas hecho — o el silencio es la misión.</p>");
      setChoices([{ label: "Volver", primary: true, fn: () => sceneHub(place) }]);
      return;
    }
    let intro = "<p>Hay trabajo. No siempre heroico. Siempre útil.</p>";
    if (main && main.arcTitle) {
      intro = notice("arco", "<p><strong>Arco principal · " + main.arcTitle + "</strong></p><p>La historia no termina en una misión.</p>") + intro;
    }
    narrate(intro);
    const items = list.map((q) => ({
      label: (q.main ? "★ " : "") + q.name + " (+" + q.xp + " PX)",
      fn: () => acceptQuest(q, place),
    }));
    items.push({ label: "Otro día", fn: () => sceneHub(place) });
    setChoices(items);
  }

  function acceptQuest(q, place) {
    S.questActive = q.id;
    if (q.main) S.storyHub = place.id;
    saveState();
    paintHud();
    if (window.ROL_FICHA && window.ROL_FICHA.refresh) window.ROL_FICHA.refresh();
    const needs = q.requiresDelve;
    const delveSite = needs && DV ? DV.get(needs) : null;
    const done = needs ? delveQuestMet(needs) : true;
    let reqLine = "";
    if (needs && !done) {
      const progLine = delveQuestProgressLine(needs);
      reqLine =
        "<p class='mech'>Requisito: explorar <strong>" + (delveSite ? delveSite.title : needs) +
        "</strong> (salas clave). Todavía no está completo." +
        (progLine ? "<br/>" + progLine : "") + "</p>";
    } else if (needs && done) {
      reqLine = "<p class='mech'>Exploración cumplida — andá a <strong>Misiones del lugar</strong> y elegí <strong>Entregar prueba de exploración</strong>.</p>";
    }
    narrate(
      (q.main
        ? notice("arco", "<p><strong>" + q.name + "</strong></p><p>" + q.detail + "</p>")
        : "<p><strong>" + q.name + "</strong>. " + q.detail + "</p>") +
      reqLine +
      "<p>El Master no te muestra todos los dados. Vos sí el tuyo.</p>"
    );
    if (needs && !done) {
      setChoices([
        {
          label: "Ir a explorar primero",
          primary: true,
          fn: () => startDelve(needs, { backId: place.id }),
        },
        { label: "Volver al tablero", fn: () => sceneQuests(place) },
      ]);
      return;
    }
    setChoices([{
      label: needs ? "Entregar prueba de exploración" : "Resolver la misión",
      ask: "Misión",
      open: true,
      primary: true,
      fn: (r) => {
        const t = r.value + skillBonus("percepcion") + skillBonus("rastrear") / 2 + tiredMod();
        const band = M.mt2(t);
        if (!band.ok && Math.random() > 0.45) {
          narrate("<p>" + band.label + ". El asunto se pone feo.</p>");
          setChoices([{ label: "Pelear", primary: true, fn: () => startFight("rufian", { after: () => finishQuest(q, place, true) }) }]);
          return;
        }
        finishQuest(q, place, !!band.ok);
      },
    }]);
  }

  function finishQuest(q, place, ok) {
    S.questActive = null;
    if (ok) {
      S.questsDone = S.questsDone || [];
      if (S.questsDone.indexOf(q.id) < 0) S.questsDone.push(q.id);
      awardXp(q.xp, q.name);
      if (q.gold) gainGold(q.gold, "Recompensa · " + q.name);
      addFame(place.id, 1);
      let skillNote = "";
      if (q.skill && M.addTrainedRank) {
        const got = M.addTrainedRank(window.ROL_PJ, q.skill, q.skillRanks || 1);
        if (got) {
          const sk = M.SKILLS.find((s) => s.id === q.skill);
          skillNote = "<p class='loot-card'><strong>+" + got + " grado</strong> en " + (sk ? sk.label : q.skill) + "</p>";
          window.ROL_FICHA && window.ROL_FICHA.refresh();
        }
      }
      const nextMain = XP && XP.nextMainQuest ? XP.nextMainQuest(place.id, S.questsDone) : null;
      let storyNote = "";
      if (q.main) {
        if (nextMain) {
          storyNote = notice("arco",
            "<p><strong>★ Misión principal cumplida</strong></p>" +
            "<p>" + q.name + "</p>" +
            "<p class='mech'>Arco · " + (q.arcTitle || "") +
            ". Siguiente vigente: " + nextMain.name +
            ". Para tomarla: Misiones del lugar · hablá con " +
            ((place.mentor && place.mentor.title) || "quien enseña acá") +
            " en " + place.name + ".</p>"
          );
        } else {
          storyNote = notice("arco",
            "<p><strong>★ Arco cerrado</strong></p>" +
            "<p>" + (q.arcTitle || place.name) + " está escrito en tu historia.</p>" +
            "<p class='mech'>La misión principal de este lugar: terminada. El mapa puede pedir otro hub.</p>"
          );
        }
      }
      narrate(
        "<p>Hecho. No siempre con gloria: con el trabajo terminado.</p>" +
        storyNote +
        "<p class='loot-card'><strong>+" + q.xp + " PX</strong>" + (q.gold ? " · +" + q.gold + " oro" : "") + "</p>" +
        skillNote
      );
      paintHud();
      if (window.ROL_FICHA && window.ROL_FICHA.refresh) window.ROL_FICHA.refresh();
      if (nextMain) {
        setChoices([
          { label: "★ Siguiente: " + nextMain.name, primary: true, fn: () => acceptQuest(nextMain, place) },
          { label: "Volver a la ciudad", fn: () => sceneHub(place) },
        ]);
        saveState();
        return;
      }
    } else {
      awardXp(Math.round(q.xp * 0.25), "misión parcial");
      narrate("<p>A medias. El mundo no siempre paga entero — pero algo aprendiste.</p>");
    }
    saveState();
    paintHud();
    setChoices([{ label: "Volver a la ciudad", primary: true, fn: () => sceneHub(place) }]);
  }

  function hubRest(place) {
    restEnergy(100);
    S.hits = maxPv();
    feedHunger(60);
    S.badNights = 0;
    const pj = window.ROL_PJ;
    if (M.ensureSpells) {
      M.ensureSpells(pj);
      pj.pp = M.maxPowerPoints(pj);
      savePj();
    }
    advanceTime(10);
    awardXp(30, "descanso en ciudad");
    let gossip = "";
    if (Math.random() < 0.55) {
      const lines = [
        "En la cocina alguien dice que el este está más inquieto que el mes pasado.",
        "Un arriero jura haber visto humo donde no hay pueblo.",
        "La tabernera: «Si vas solo, no cuentes las monedas en la mesa.»",
        "Un niño imita un orco. Nadie se ríe del todo.",
        "Hablan de un tipo bajo, capa remendada, que cobra peajes inventados.",
      ];
      gossip = "<p>" + lines[Math.floor(Math.random() * lines.length)] + "</p>";
      awardXp(40, "cotilleo");
      S.rumor = true;
    }
    paintHud();
    narrate(
      "<p>Cama de verdad. El cuerpo deja de discutir. Mañana el mapa sigue siendo grande.</p>" +
      gossip +
      brush("posada", 0.9) +
      "<p class='mech'>PV y PP a tope · hambre calmada.</p>"
    );
    setChoices([
      { label: "A la calle", primary: true, fn: () => sceneHub(place) },
      { label: "Una mano de dados antes", fn: () => mechGamble(place) },
    ]);
  }

  function sceneHobbiton(xpNote) {
    sceneHub(C.placeById("hobbiton"), xpNote);
  }

  function sceneFrogmorton(xpNote) {
    sceneHub(C.placeById("frogmorton"), xpNote);
  }

  function sceneBridge() {
    setTitle("Puente del Brandivino");
    narrate(
      "<p>Tablones. Agua oscura. Un Bounder os desea suerte sin sonreír: del otro lado el camino se queda sin chimeneas, y él lo sabe.</p>" +
      "<p>Hasta Bree todavía hay jornada. Ya no es de pueblo: el seto queda lejos y las granjas, más. El río no pregunta a dónde vais. Solo si sabéis cruzar.</p>" +
      eye()
    );
    setChoices(travelChoices());
  }

  function sceneBreeGate(xpNote) {
    setTitle("Bree · Entrada Oeste");
    setScene("bree-seto.png", "El seto. El Camino Verde baja al sur.");
    const B = CP && CP.BREE;
    const beat = CP ? CP.markBreeBeat(S, "gate") : null;
    if (beat && beat.xp) awardXp(beat.xp, "bree-seto");
    const gateLine = B ? B.gate[Math.floor(Math.random() * B.gate.length)] : "";
    narrate(
      (xpNote || "") +
      (B ? "<p class='loot-card'>" + B.title + "</p>" : "") +
      "<p>" + (gateLine || "El seto es más serio que cualquier muro de la Comarca.") + "</p>" +
      "<p>Guardia os mira el calzado y la cara. Desde Bree el mundo se abre: este al yermo, norte a Fornost, sur a Tharbad, y los desvíos que la gente nombra en voz baja.</p>" +
      eye()
    );
    setChoices([
      { label: "La villa · cinco cosas", primary: true, fn: () => sceneHub(C.placeById("bree")) },
      { label: "El Póney Pisador", fn: scenePony },
      { label: "Plaza del mercado", fn: sceneMarket },
      { label: "Subir la colina", ask: "Percepción", open: true, fn: hillLook },
      { label: "Las Quebradas de los Túmulos", fn: () => {
        if (CP) CP.markBreeBeat(S, "tumulos");
        enterSide("tumulos");
      } },
      { label: "Bosque de Chet", fn: () => {
        if (CP) CP.markBreeBeat(S, "chet");
        enterSide("chet");
      } },
      { label: "Salir al camino (Yermo)", fn: () => {
        if (CP) {
          const y = CP.yermoProgress(S);
          y.stage = Math.max(y.stage, 1);
        }
        renderRoad("El seto a la espalda. El yermo delante.");
      } },
    ]);
    saveState();
  }

  function scenePony() {
    setScene("poney.png", "Vigas, lámparas, oídos.");
    setTitle("El Póney Pisador");
    const B = CP && CP.BREE;
    if (CP) {
      const beat = CP.markBreeBeat(S, "pony");
      if (beat && beat.xp) awardXp(beat.xp, "bree-pony");
    }
    const bits = B
      ? "<p>" + B.pony.barliman + "</p><p>" + B.pony.ferny + "</p><p>" + B.pony.stranger + "</p>"
      : "<p>Sala baja. Vigas que han oído demasiadas mentiras.</p>";
    narrate(
      bits +
      (S.breeRoom
        ? "<p>Tenés cama arriba. El ruido de abajo llega igual: risas, un vaso, alguien que habla demasiado.</p>"
        : "<p>Una habitación sale barata si no preguntás de más. El calor de la sala es un lujo después del firme.</p>") +
      eye()
    );
    const items = [
      { label: "Escuchar rumores", ask: "Percepción", open: true, primary: true, fn: ponyRumor },
      { label: "Hablar con Butterbur", ask: "Presencia", open: true, fn: ponyTalk },
      { label: "Observar a Ferny", ask: "Acechar", open: true, fn: (r) => {
        const t = r.value + skillBonus("acechar");
        narrate(M.mt2(t).ok
          ? "<p>" + (B ? B.pony.ferny : "Ferny escupe cerca de tu bota.") + " Ves un sobre asomar bajo su capa. Ruta al Yermo, precio de traidor.</p>"
          : "<p>Te ve mirar. La sonrisa se pone más barata.</p>");
        setChoices([{ label: "Volver a la barra", primary: true, fn: scenePony }]);
      } },
      { label: S.breeRoom ? "Dormir" : "Tomar habitación y dormir", fn: ponySleep },
      { label: "A la calle", fn: () => sceneBreeGate("") },
    ];
    setChoices(items);
    saveState();
  }

  function ponyRumor(r) {
    const t = r.value + skillBonus("percepcion");
    const band = M.mt2(t);
    S.rumor = S.rumor || band.ok;
    const deep = CP && CP.BREE && band.ok
      ? CP.BREE.rumorsDeep[Math.floor(Math.random() * CP.BREE.rumorsDeep.length)]
      : null;
    const CB = window.COLIMBOS;
    const colimboLine = (CB && band.ok && !(S.colimbos && S.colimbos.stage === "done"))
      ? "<p>" + CB.rumorBree + "</p>"
      : "";
    narrate(
      band.ok
        ? "<p>" + (deep || "Tres hilos: peaje falso, Quebradas, Amon Sûl.") + "</p>" + colimboLine
        : "<p>Risa, cubas, un canto desafinado. La sala está llena de ruido y vacía de secretos… o vos no llegaste a tiempo para oírlos.</p>"
    );
    setChoices([{ label: "Seguir en el Póney", primary: true, fn: scenePony }]);
  }

  function ponyTalk(r) {
    const t = r.value + (totals().PRE.total || 0);
    const band = M.mt2(t);
    narrate(
      band.ok
        ? "<p>" + (CP && CP.BREE ? CP.BREE.pony.barliman : "Butterbur habla de más.") +
          " Os invitan a la mesa. Un Hojaclara habla de Archet y del Bosque de Chet. Un hombre del sur calla cuando nombrás la Casa del este.</p>"
        : "<p>Son corteses y cortos. Forastero es forastero, incluso en Bree.</p>"
    );
    setChoices([{ label: "Volver a la barra", primary: true, fn: scenePony }]);
  }

  function ponySleep() {
    S.breeRoom = true;
    S.hour = 8;
    S.day += 1;
    restEnergy(100);
    S.hits = maxPv();
    saveState();
    paintHud();
    setTitle("Mañana en Bree");
    narrate("<p>Cama. El seto vale por el dado de la noche. PV y energía, llenos." +
      (CP && CP.BREE ? "</p><p>" + CP.BREE.pony.song + "</p>" : "</p>"));
    setChoices([
      { label: "A la calle", primary: true, fn: () => sceneBreeGate("") },
      { label: "Salir al camino", fn: () => renderRoad("Bree a la espalda.") },
    ]);
  }

  function sceneMarket() {
    setScene("bree-seto.png", "Cisterna, puestos, el seto al fondo.");
    setTitle("Plaza del mercado");
    if (CP) {
      const beat = CP.markBreeBeat(S, "market");
      if (beat && beat.xp) awardXp(beat.xp, "bree-mercado");
    }
    narrate("<p>Pan, cuero, clavos. Nadie vende un mapa bueno del este. El mercado es ruido; el dato está en el Póney. Un niño imita un orco: nadie se ríe del todo.</p>");
    setChoices([
      { label: "Al Póney", primary: true, fn: scenePony },
      { label: "Comprar provisiones (tienda)", fn: () => sceneShop(C.placeById("bree")) },
      { label: "A la calle", fn: () => sceneBreeGate("") },
    ]);
    saveState();
  }

  function hillLook(r) {
    const t = r.value + skillBonus("percepcion");
    const band = M.mt2(t);
    if (CP) {
      const beat = CP.markBreeBeat(S, "hill");
      if (beat && beat.xp) awardXp(beat.xp, "bree-colina");
    }
    setScene("bree-seto.png", "La colina. El yermo al este.");
    setTitle("Colina de Bree");
    narrate(
      "<p>Subís. Abajo el seto dibuja un medio círculo. Al este el Gran Camino se adelgaza.</p>" +
      "<p>" + band.label + " (" + t + "). " +
      (band.ok ? "Humo lejano al este-sur: no es Bree. Campamento en el Camino Verde, o algo que quiere parecerlo. El Yermo ya te mira." : "Nubes. El este es una raya ocre.") + "</p>"
    );
    setChoices([{ label: "Bajar", primary: true, fn: () => sceneBreeGate("") }]);
    saveState();
  }

  function sceneWeathertop() {
    setTitle("Amon Sûl");
    const Y = CP && CP.YERMO;
    const y = CP ? CP.yermoProgress(S) : {};
    if (y) {
      y.amonDone = true;
      y.stage = Math.max(y.stage || 0, 4);
    }
    const line = Y ? Y.amonSul[Math.floor(Math.random() * Y.amonSul.length)] : "";
    narrate(
      (Y ? "<p class='loot-card'>" + Y.title + "</p>" : "") +
      "<p>" + (line || "Subida corta, viento largo.") + "</p>" +
      "<p>Dormir arriba es de necios o de dúnedain con prisa. El yermo que os comió los días se ve entero. Al oeste, Bree es un humo. Al este, el camino se traga el color.</p>" +
      eye()
    );
    awardXp(100, "amon-sul");
    setChoices([
      {
        label: "Bajar a las ruinas de la Atalaya (exploración)",
        primary: true,
        fn: () => startDelve("amon-sul", { backId: "amon-sul" }),
      },
      {
        label: "Vigilar el este (percepción)",
        ask: "Percepción",
        open: true,
        fn: (r) => {
          const t = r.value + skillBonus("percepcion");
          narrate(M.mt2(t).ok
            ? "<p>" + (Y ? Y.amonSul[1] : "Fogata vieja en la cima.") + " Ves polvo de jinetes — o de algo que quiere parecerlo.</p>"
            : "<p>Solo viento. El peñón no regala visiones gratis.</p>");
          setChoices([{ label: "Bajar al camino", primary: true, fn: () => renderRoad("Amon Sûl a la espalda.") }]);
        },
      },
      { label: "Acampar a media ladera (más seguro)", fn: proposeCamp },
      { label: "Seguir el Gran Camino", fn: () => renderRoad("El peñón queda atrás. El Último Puente, adelante.") },
    ]);
    saveState();
  }

  function sceneColimbos() {
    const CB = window.COLIMBOS;
    const st = CB ? CB.state(S) : (S.colimbos = S.colimbos || { stage: "inn" });
    setScene("trollshaws.png", CB ? CB.innCaption : "Páramo Largo");
    setTitle(CB ? CB.title : "Páramo Largo");
    saveState();

    if (st.stage === "done") {
      narrate(
        "<p>La Última Posada sigue. Los Colimbos no hacen fiesta: sirven sidra y miran el páramo como quien ya contó las ovejas.</p>" +
        "<p>La hendidura queda al norte. El puente, al sur. El este no se volvió más amable — solo un poco más conocido.</p>" +
        eye()
      );
      setChoices([
        { label: "La hendidura otra vez", fn: () => startDelve("cueva-trolls", { backId: "ultimo-puente" }) },
        { label: "Volver al puente", primary: true, fn: () => enterPlace(C.placeById("ultimo-puente")) },
      ]);
      return;
    }

    if (st.stage === "return" || st.cave) {
      const gold = gainGold(18, "Colimbos · vuelta");
      awardXp(400, "colimbos");
      st.stage = "done";
      saveState();
      narrate(
        "<p>Volvés con barro hasta las rodillas y el olor de la hendidura en la capa. En la posada, una mujer de Rhudaur —Colimbo, como el resto de la casa— no pregunta cuántos eran. Pregunta si el pastor vuelve. La respuesta no es suave. Ella asiente igual: eso también es un oficio.</p>" +
        "<p>Te dejan el rincón junto al fuego. Hay pan, sidra, y un saquito que no es limosna: es el precio de que alguien haya ido.</p>" +
        "<p class='loot-card'>+" + gold + " oro · +400 PX · Los Colimbos de Páramo Largo</p>" +
        eye()
      );
      setChoices([
        { label: "Quedarse la noche", fn: () => {
          restEnergy(80);
          S.hits = Math.min(maxPv(), S.hits + 8);
          advanceTime(10);
          paintHud();
          enterPlace(C.placeById("ultimo-puente"));
        } },
        { label: "Al puente", primary: true, fn: () => enterPlace(C.placeById("ultimo-puente")) },
      ]);
      return;
    }

    if (st.tracked) {
      narrate(
        "<p>El páramo se estrecha. Tres pares de huellas, demasiado grandes para lobo, demasiado torpes para hombre. El olor a carne vieja no es del ganado.</p>" +
        "<p>Entre las piedras, una hendidura. El básico la nombra: acá empieza lo que el camino no dibuja.</p>" +
        eye()
      );
      setChoices([
        {
          label: "Entrar a la hendidura",
          primary: true,
          fn: () => {
            st.stage = "cave";
            saveState();
            startDelve("cueva-trolls", { backId: "ultimo-puente" });
          },
        },
        { label: "Volver a la posada", fn: () => { st.stage = "inn"; saveState(); sceneColimbos(); } },
      ]);
      return;
    }

    if (st.heard) {
      narrate(
        "<p>Los Colimbos no dramatizan. Falta un pastor. Falta ganado. Al norte, el Páramo Largo: juncos, barro, un bosque que no es de hobbits. Dicen tres formas al atardecer. Dicen que los lobos de acá no marcan territorio: lo vacían.</p>" +
        "<p>Nadie te contrata con un cartel. Te miran el calzado y el arma y esperan que entiendas.</p>" +
        eye()
      );
      setChoices([
        {
          label: "Rastrear el páramo",
          ask: "Rastrear",
          open: true,
          primary: true,
          fn: (r) => {
            const t = r.value + skillBonus("rastrear") + tiredMod();
            const band = M.mt2(t);
            advanceTime(3);
            spendEnergy(12);
            if (band.ok) {
              st.tracked = true;
              st.stage = "marsh";
              saveState();
              awardXp(120, "colimbos-rastro");
              sceneColimbos();
              return;
            }
            narrate("<p>" + band.label + " (" + t + "). El barro se come las huellas. Un lobo —este sí es lobo— no está de acuerdo con tu oficio.</p>");
            setChoices([{
              label: "El lobo",
              primary: true,
              fn: () => startFight("lobo", { after: () => {
                st.tracked = true;
                st.stage = "marsh";
                saveState();
                sceneColimbos();
              } }),
            }]);
          },
        },
        { label: "Preguntar otra vez", fn: () => { st.heard = true; sceneColimbos(); } },
        { label: "Al puente", fn: () => enterPlace(C.placeById("ultimo-puente")) },
      ]);
      return;
    }

    narrate(
      "<p>Piedra modesta, techo que gotea a propósito. La Última Posada: el punto civilizado más al este del camino viejo. Pastores de Rhudaur, un cazador que no se presenta, sidra que sabe a manzana y a bodega.</p>" +
      "<p>Detrás del mostrador, los Colimbos. No son hobbits. No son de Bree. Son la casa que no cerró cuando el reino se fue.</p>" +
      eye()
    );
    setChoices([
      {
        label: "Hablar con la casa",
        ask: "Percepción",
        open: true,
        primary: true,
        fn: (r) => {
          const t = r.value + skillBonus("percepcion");
          const band = M.mt2(t);
          st.heard = true;
          st.stage = "talk";
          saveState();
          if (band.ok) awardXp(80, "colimbos-oido");
          sceneColimbos();
        },
      },
      { label: "Pedir sidra y oír", fn: () => {
        st.heard = true;
        st.stage = "talk";
        saveState();
        sceneColimbos();
      } },
      { label: "Volver al puente", fn: () => enterPlace(C.placeById("ultimo-puente")) },
    ]);
  }

  function sceneLastBridge() {
    const CB = window.COLIMBOS;
    const done = CB && CB.done(S);
    setTitle("Último Puente");
    setScene("trollshaws.png", "El Mitheithel. Después, el páramo.");
    narrate(
      "<p>El puente aguanta. Al norte, el Páramo Largo: juncos, una posada de piedra que todavía atiende. Los Colimbos. Al este, el bosque de los trolls.</p>" +
      (done
        ? "<p>Ya fuiste. El puente no cambió. Vos sí, un poco.</p>"
        : "<p>Esto no es una hendidura en el menú: es la aventura que el básico pone cuando el camino ya llegó al bosque.</p>") +
      eye()
    );
    const items = [
      { label: done ? "La Última Posada (otra vez)" : "Los Colimbos · Páramo Largo", primary: true, fn: sceneColimbos },
    ];
    if (done) {
      items.push({ label: "La hendidura de las piedras", fn: () => startDelve("cueva-trolls", { backId: "ultimo-puente" }) });
      items.push({ label: "Cueva de orcos (bosque)", fn: () => startDelve("cueva-orcos", { backId: "ultimo-puente" }) });
    }
    items.push({ label: "El camino", fn: () => renderRoad("El puente a la espalda.") });
    setChoices(items.concat(travelChoices().filter((c) => !/Colimbos|hendidura|Desvío/.test(c.label || ""))));
  }

  function sceneFord() {
    setTitle("Vado del Bruinen");
    const daylight = S.hour >= 8 && S.hour < 18;
    narrate("<p>El vado. De día, con cuidado, se pasa. De noche es maniobra — y el dado es tuyo.</p>" + eye());
    const items = [];
    if (daylight) {
      items.push({ label: "Cruzar de día", primary: true, fn: () => {
        S.km = C.placeById("rivendel").km;
        enterPlace(C.placeById("rivendel"));
      } });
    } else {
      items.push({
        label: "Cruzar de noche (nadar)",
        ask: "Nadar",
        open: true,
        primary: true,
        fn: (r) => {
          const t = r.value + skillBonus("nadar") + tiredMod();
          const band = M.mt2(t);
          if (band.ok) {
            S.km = C.placeById("rivendel").km;
            enterPlace(C.placeById("rivendel"));
            return;
          }
          narrate("<p>" + band.label + " (" + t + "). El agua os empuja. Mañana.</p>");
          setChoices([{ label: "Acampar", primary: true, fn: proposeCamp }]);
        },
      });
    }
    setChoices(items.concat(travelChoices()));
  }

  function sceneRivendell(xpNote) {
    restEnergy(40);
    sceneHub(C.placeById("rivendel"), (xpNote || "") +
      "<p>El valle se abre cuando ya no lo buscás. Canto, agua, un techo que no es posada. Los elfos no os echan —tampoco os explican el mundo el primer día.</p>" +
      "<p>Desde acá el mapa <em>sigue</em>: Paso Alto, Moria, Lórien, Beorn, el Lago, Erebor… Rivendel no es el final del libro. Es un capítulo con buena cama.</p>"
    );
  }

  /* ——— intro ——— */

  function intro() {
    fight = null;
    destPending = null;
    syncLegState(null);
    titleScreen = true;
    clearPending();
    if (!hasPj()) {
      S.phase = "needpj";
      paintHud();
      setScene("canon-sendero-bosque.png", "Primero la ficha.");
      setTitle("La mesa");
      narrate("<p>Sin personaje no hay quien tire. El §3 primero.</p>");
      setChoices([{ label: "Ir a crear personaje", primary: true, fn: () => goTab("crear") }]);
      return;
    }
    paintHud();
    setScene("camino-dia.png", "Comarca → Bree → Rivendel.");
    setTitle("Antes de salir");
    narrate(
      "<p>" + pjName() + ". El este no es un pasillo: hay posadas que ya no atienden, túmulos que no deberían abrirse, un bosque al norte de Bree, una hendidura más allá del último puente.</p>" +
      "<p>Elegí cómo de vivo está el mundo esta vez. El Director tira lo suyo a escondidas. Vos, lo vuestro, a la vista. Si no tirás cuando hay riesgo, el camino no avanza.</p>"
    );
    setChoices([
      { label: PELIGRO.calmo.name, fn: () => begin("calmo") },
      { label: PELIGRO.vivo.name, fn: () => begin("vivo") },
      { label: PELIGRO.inquieto.name + " (recomendado)", primary: true, fn: () => begin("inquieto") },
      { label: PELIGRO.peligroso.name, fn: () => begin("peligroso") },
    ].concat(
      (function () {
        try {
          const raw = localStorage.getItem(LS);
          if (!raw) return [];
          const st = JSON.parse(raw);
          if (st.phase && st.phase !== "intro" && st.phase !== "needpj") {
            return [{ label: "Seguir el viaje guardado", fn: resume }];
          }
        } catch (_) {}
        return [];
      }())
    ));
    log("Elegí el pulso. El origen lo marca tu raza.");
  }

  function begin(peligro) {
    const kept = peligro;
    titleScreen = false;
    S = defaultState();
    S.peligro = kept;
    S.hits = maxPv();
    S.energy = 100;
    S.phase = "place";
    const ori = OR ? OR.forPj(window.ROL_PJ) : { placeId: "hobbiton", homeName: "Hobbiton", youth: "" };
    let home = C.placeById(ori.placeId) || C.placeById("hobbiton");
    const pj = window.ROL_PJ;
    const ep = window.EPOCAS && pj ? window.EPOCAS.current(pj) : null;
    if (ep && ep.map === "beleriand") {
      if (pj.raza === "sindar" || pj.raza === "silvano") {
        home = C.placeById("falas") || C.placeById("gondolin") || home;
      } else {
        home = C.placeById("gondolin") || C.placeById("hithlum") || home;
      }
    } else if (ep && ep.id === "anillos") {
      home = C.placeById("lindon") || C.placeById("eregion") || home;
    }
    if (window.EPOCAS && !window.EPOCAS.placeVisible(home, pj)) {
      home = (window.EPOCAS.activePlaces(pj)[0]) || home;
    }
    S.homeId = home.id;
    S.km = home.km;
    S.placeId = home.id;
    S.visited = [home.id];
    if (J) {
      S.momentum = 2;
      S.sessionSeed = J.sessionSeed();
    }
    saveState();
    const p = PELIGRO[kept];
    setTitle("Origen · " + home.name);
    narrate(
      (OR ? OR.prologueHtml(window.ROL_PJ) : "<p>Salís de Hobbiton.</p>") +
      "<p>" + p.hint + "</p>" +
      (J ? "<p class='mech'>" + S.sessionSeed + "</p>" : "") +
      tipBlock("travel") +
      (J ? J.helpOnce("open_dice", "Tirada abierta: 96+ suma dados; 01–05 puede restar. El Master también tira, a veces sin que lo veas.") : "")
    );
    setChoices([{
      label: "Abrir los ojos en " + home.name,
      primary: true,
      fn: () => enterPlace(home),
    }]);
    paintHud();
  }

  function resume() {
    titleScreen = false;
    restoreDestPending();
    syncAllDelveQuestProgress();
    clampHits();
    paintHud();
    if (S.delve && S.delve.id && DV) {
      S.phase = "delve";
      showDelveRoom();
      return;
    }
    const cur = here();
    if (destPending && destPending._kmLeft > 0.4) {
      afterEncounter();
      return;
    }
    if (S.phase === "place" && cur) {
      enterPlace(cur);
      return;
    }
    renderRoad("Retomás.");
  }

  function dismissSplash() {
    const el = $("splash");
    if (!el || el.hidden) return;
    el.classList.add("out");
    setTimeout(() => { el.hidden = true; }, 700);
  }

  function enterMesa() {
    dismissSplash();
    goTab("mesa");
    intro();
  }

  function wireUi() {
    setMesaLive(false);
    document.querySelectorAll(".tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab === "mesa") dismissSplash();
        goTab(btn.dataset.tab);
        if (btn.dataset.tab === "mesa" && (titleScreen || S.phase === "needpj" || S.phase === "intro")) intro();
      });
    });
    $("rollDice")?.addEventListener("click", fireDice);
    $("splashEnter")?.addEventListener("click", enterMesa);
    $("resetViaje")?.addEventListener("click", () => {
      localStorage.removeItem(LS);
      S = defaultState();
      intro();
    });
    $("paceSel")?.addEventListener("change", (e) => {
      S.pace = e.target.value;
      saveState();
      paintHud();
    });
  }

  function bootMesa() {
    if (window.MUNDO && window.MUNDO.install) window.MUNDO.install();
    if (XP) {
      if (XP.mergeFoes) XP.mergeFoes();
      if (XP.mergeWorld) XP.mergeWorld();
    }
    if (window.BELERIAND && window.BELERIAND.mergeWorld) window.BELERIAND.mergeWorld();
    if (window.EDAD && window.EDAD.merge) window.EDAD.merge();
    loadState();
    restoreDestPending();
    syncAllDelveQuestProgress();
    intro();
  }

  window.ROL_MESA = { init, intro, paintHud, enterMesa, dismissSplash };

  function init() {
    wireUi();
    bootMesa();
    watchMapFrame($("roadMap"));
  }
})();
