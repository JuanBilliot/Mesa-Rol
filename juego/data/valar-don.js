/**
 * Don de los Valar · marca de alma. No es botín. No se elige. No se vende.
 */
window.VALAR_DON = (function () {
  const GIFT = {
    id: "estela-elentari",
    valar: "Varda Elentári",
    valarTitle: "Reina de las Estrellas",
    name: "Estela de Elentári",
    epithet: "La luz que no pide permiso",
    colorId: "indigo-ilmen",
    colorName: "Índigo de Ilmen",
    color: "#8ea2ff",
    colorInk: "#e8edff",
    istariHue: "el de la Estela",
    detail:
      "No es un Anillo de Poder. No cabe en el zurrón. Varda te miró y dejó una estrella viva en el alma: un sello índigo que crece cuando vos crecés. La luz de los Valar habita ahí. Ilumina. No se apaga.",
  };

  function has(pj) {
    return !!(pj && pj.valarDon && pj.valarDon.id);
  }

  function nv(pj) {
    return has(pj) ? Math.max(1, Number(pj.valarDon.nivel) || 1) : 0;
  }

  function shouldAwaken(pj, foe, opts) {
    opts = opts || {};
    if (!pj || pj.raza !== "istari" || has(pj)) return false;
    if ((Number(pj.nivel) || 1) < 10) return false;
    const id = ((foe && (foe._foeId || foe.id)) || "").toLowerCase();
    const name = ((foe && foe.name) || "").toLowerCase();
    const blob = id + " " + name;
    if (/balrog|sauron-sombra|glaurung|ungoliant|maiar-corrupto|gothmog|carcharoth|dragon-primera|annatar|feanor-rey|teniente-barad|rey-brujo|saruman|narlach/.test(blob)) {
      return true;
    }
    if (opts.boss || (foe && foe.boss)) return true;
    if (foe && foe._intent === "limit") return true;
    if (foe && (foe.nivel || 1) >= 18 && /orco|uruk|nazg|sombra|espectro|troll|warg|morgul/.test(blob)) {
      return true;
    }
    return false;
  }

  function grant(pj, meta) {
    if (!pj || has(pj)) return pj.valarDon;
    const don = {
      id: GIFT.id,
      valar: GIFT.valar,
      valarTitle: GIFT.valarTitle,
      name: GIFT.name,
      epithet: GIFT.epithet,
      colorId: GIFT.colorId,
      colorName: GIFT.colorName,
      color: GIFT.color,
      colorInk: GIFT.colorInk,
      istariHue: GIFT.istariHue,
      detail: GIFT.detail,
      nivel: 1,
      xp: 0,
      day: (meta && meta.day) || 0,
    };
    pj.valarDon = don;
    pj.manifestacion = Math.min(0.92, (Number(pj.manifestacion) || 0.35) + 0.08);
    return don;
  }

  function sceneHtml(don) {
    if (!don) return "";
    return (
      '<aside class="story-notice kind-valar" role="note">' +
      '<p class="story-notice-tag">Un Vala</p>' +
      "<p>El viento se detiene. No hay orco. No hay polvo. Hay <strong>" + don.valar + "</strong> · " +
      don.valarTitle + ".</p>" +
      "<p>No pregunta si querés el don. Los Valar no regatean. Te mira como se mira una estrella que acaba de nacer — y deja en vos un color que los otros Istari no llevan.</p>" +
      "<p><strong>" + don.colorName + "</strong>. " + don.istariHue + ".</p>" +
      "<p>✦ <strong>" + don.name + "</strong> · «" + don.epithet + "»</p>" +
      "<p>" + don.detail + "</p>" +
      "<p class='mech'>No ocupa hueco. No se vende. No se elige. Es parte del alma. Crece con vos. La luz vive en el sello.</p>" +
      "</aside>"
    );
  }

  function giftLines(pj) {
    if (!has(pj)) return [];
    const n = nv(pj);
    return [
      "BO vs sombra +" + (14 + n * 4) + " (orco, espectro, troll, balrog, nazgûl)",
      "DB +" + (10 + n * 3),
      "PP máx +" + (6 + n * 2),
      "Percepción / runas / dirigidos +" + (5 + n * 2),
      "La noche no apaga: la luz del sello ilumina (+BO en tiniebla)",
      "TR contra miedo y esencia +" + (8 + n * 2),
      "Aura: los de la Oscuridad dudan un asalto al verte",
    ];
  }

  function cardHtml(pj) {
    if (!has(pj)) return "";
    const d = pj.valarDon;
    const lines = giftLines(pj).map((t) => "<li>" + t + "</li>").join("");
    return (
      "<div class='valar-don-card' style='--valar:" + d.color + ";--valar-ink:" + d.colorInk + "'>" +
      "<p class='herencia-card valar-card'>" +
      "<span class='reliquia-tag valar-tag'>Don de los Valar</span> " +
      "<strong>" + d.name + "</strong> · " + d.colorName +
      " <span class='muted'>«" + d.epithet + "» · nv." + (d.nivel || 1) + " · no ocupa hueco</span></p>" +
      "<p class='valar-don-who'>" + d.valar + " · " + d.valarTitle + " · tu marca: <em>" + d.istariHue + "</em></p>" +
      "<p class='note'>" + d.detail + "</p>" +
      "<ul class='herencia-slots valar-slots'>" + lines + "</ul>" +
      "</div>"
    );
  }

  function hudChip(pj) {
    if (!has(pj)) return "";
    const d = pj.valarDon;
    return "<span class='valar-chip' style='--valar:" + d.color + "'>" + d.colorName + "</span>";
  }

  function growth(pj, xpGain) {
    if (!has(pj)) return "";
    const d = pj.valarDon;
    d.xp = (d.xp || 0) + (xpGain || 0);
    const need = Math.round(140 * Math.pow(d.nivel || 1, 1.42));
    if (d.xp < need) return "";
    d.xp -= need;
    d.nivel = (d.nivel || 1) + 1;
    return "<p class='mech valar-grow'>La Estela despierta · nv." + d.nivel + " · " + d.colorName + " más viva.</p>";
  }

  function combatMod(pj, foe) {
    const out = { bo: 0, db: 0, dmg: 0, notes: [] };
    if (!has(pj)) return out;
    const n = nv(pj);
    const f = foe || {};
    const blob = ((f._foeId || f.id || "") + " " + (f.name || "")).toLowerCase();
    const evil = /orco|goblin|uruk|espectro|tumul|troll|balrog|warg|huarg|morgul|sombra|dragon|nazg|annatar|sauron/.test(blob);
    out.db += 10 + n * 3;
    if (evil) {
      out.bo += 14 + n * 4;
      out.notes.push("Estela +" + (14 + n * 4));
    }
    return out;
  }

  function skillBonus(pj, skillId) {
    if (!has(pj)) return 0;
    const n = nv(pj);
    const add = 5 + n * 2;
    if (skillId === "percepcion" || skillId === "runas" || skillId === "dirigidos" || skillId === "objetos") {
      return add;
    }
    return 0;
  }

  function dbBonus(pj) {
    if (!has(pj)) return 0;
    return 10 + nv(pj) * 3;
  }

  function ppBonus(pj) {
    if (!has(pj)) return 0;
    return 6 + nv(pj) * 2;
  }

  function lightsTheDark(pj) {
    return has(pj);
  }

  function trBonus(pj) {
    if (!has(pj)) return 0;
    return 8 + nv(pj) * 2;
  }

  return {
    GIFT,
    has,
    nv,
    shouldAwaken,
    grant,
    sceneHtml,
    giftLines,
    cardHtml,
    hudChip,
    growth,
    combatMod,
    skillBonus,
    dbBonus,
    ppBonus,
    lightsTheDark,
    trBonus,
  };
})();
