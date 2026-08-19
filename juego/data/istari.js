/**
 * Istari · espíritu Maiar vs cuerpo mortal.
 * Gandalf (1→3) son hitos de referencia, no techo. Stats >102 vía Valar y Maiar.
 */
window.ISTARI = (function () {
  /** Etapas Gandalf — referencia MERP, no bloquean progresión. */
  const STAGES = [
    { id: "llegada", name: "Recién llegado", spiritMin: 25, spiritMax: 34, note: "Espíritu recuerda más de lo que el cuerpo aguanta." },
    { id: "gris", name: "Gandalf (1) · llegada", spiritMin: 35, spiritMax: 44, note: "Cuerpo nv.~35 · espíritu ~70." },
    { id: "guerra", name: "Gandalf (2) · Guerra del Anillo", spiritMin: 45, spiritMax: 54, note: "El Gris antes del Abismo." },
    { id: "blanco", name: "Gandalf (3) · el Blanco", spiritMin: 55, spiritMax: 69, note: "Referencia alta — no es el límite del juego." },
    { id: "legendario", name: "Más allá del Blanco", spiritMin: 70, spiritMax: 999, note: "Sin techo. Tu nombre en la historia." },
  ];

  function isIstari(pj) {
    return pj && pj.raza === "istari";
  }

  /** Espíritu inicial: ~3× cuerpo al crear, mínimo 25. */
  function initSpirit(pj) {
    if (!isIstari(pj)) return pj;
    const cuerpo = Math.max(1, Number(pj.nivel) || 1);
    if (pj.espirituNivel == null) {
      pj.espirituNivel = Math.max(25, cuerpo * 3 + 15);
    }
    if (pj.espirituStats == null) {
      pj.espirituStats = {};
      const base = pj.stats || {};
      ["INT", "I", "PRE", "CON"].forEach((k) => {
        pj.espirituStats[k] = Math.min(110, Math.max(95, (Number(base[k]) || 50) + 35));
      });
    }
    if (pj.manifestacion == null) pj.manifestacion = 0.35;
    return pj;
  }

  function ensure(pj) {
    if (!isIstari(pj)) return pj;
    initSpirit(pj);
    const cuerpo = Math.max(1, Number(pj.nivel) || 1);
    pj.espirituNivel = Math.max(pj.espirituNivel, cuerpo + 10);
    return pj;
  }

  function stageOf(pj) {
    const s = Number(pj && pj.espirituNivel) || 25;
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (s >= STAGES[i].spiritMin) return STAGES[i];
    }
    return STAGES[0];
  }

  /** Bonus MERP para stats >102 (Valar y Maiar). */
  function bonusAbove102(v) {
    const n = Number(v) || 0;
    if (n <= 102) return null;
    if (n >= 110) return 75 + (n - 110) * 5;
    if (n >= 105) return 50;
    if (n >= 100) return 25;
    return 35;
  }

  /** PP/nivel Maia vs normal según stat de dominio. */
  function ppPerLevel(statVal, isMaia) {
    const n = Number(statVal) || 0;
    if (n >= 110) return isMaia ? 12 + (n - 110) : 8 + Math.floor((n - 110) * 0.5);
    if (n >= 105) return isMaia ? 7 : 5;
    if (n >= 100) return isMaia ? 3 : 3;
    if (n >= 98) return isMaia ? 2 : 2;
    if (n >= 90) return isMaia ? 1 : 1;
    return 0;
  }

  /** Stat efectiva para tiradas: cuerpo o espíritu según contexto. */
  function statFor(pj, statKey, context) {
    if (!isIstari(pj)) {
      return Number(pj.stats && pj.stats[statKey]) || 50;
    }
    ensure(pj);
    const cuerpo = Number(pj.stats && pj.stats[statKey]) || 50;
    const esp = Number(pj.espirituStats && pj.espirituStats[statKey]) || cuerpo + 30;
    const ctx = context || "general";
    if (ctx === "tr" || ctx === "resist" || ctx === "runas" || ctx === "magia" || ctx === "espiritu") {
      return Math.max(cuerpo, esp);
    }
    if (ctx === "fisico" || ctx === "combate") return cuerpo;
    return Math.round(cuerpo * (1 - pj.manifestacion) + esp * pj.manifestacion);
  }

  /** Nivel para escalar enemigos — siempre el cuerpo, nunca el espíritu. */
  function combatLevel(pj) {
    return Math.max(1, Number(pj && pj.nivel) || 1);
  }

  /** Bonus extra en TR / resistencia / canalización. */
  function spiritRollBonus(pj, context) {
    if (!isIstari(pj)) return 0;
    ensure(pj);
    const gap = (Number(pj.espirituNivel) || 25) - (Number(pj.nivel) || 1);
    if (context === "tr" || context === "resist") return Math.min(40, Math.floor(gap * 0.6));
    if (context === "runas" || context === "magia") return Math.min(25, Math.floor(gap * 0.35));
    return 0;
  }

  function maxPP(pj) {
    if (!isIstari(pj)) return null;
    ensure(pj);
    const dom = pj.dominio === "ese" ? "INT" : "I";
    const stat = statFor(pj, dom, "espiritu");
    const per = ppPerLevel(stat, true);
    const cuerpo = Math.max(1, Number(pj.nivel) || 1);
    const esp = Math.max(1, Number(pj.espirituNivel) || cuerpo);
    return Math.max(0, Math.round(per * cuerpo + per * (esp - cuerpo) * 0.4));
  }

  function onLevelUp(pj) {
    if (!isIstari(pj)) return;
    ensure(pj);
    pj.espirituNivel = (Number(pj.espirituNivel) || 25) + 1;
    if (Math.random() < 0.35) {
      const keys = ["INT", "I", "PRE", "CON"];
      const k = keys[Math.floor(Math.random() * keys.length)];
      pj.espirituStats[k] = Math.min(115, (Number(pj.espirituStats[k]) || 95) + 1);
    }
    if ((pj.nivel || 1) % 5 === 0) {
      pj.manifestacion = Math.min(0.85, (Number(pj.manifestacion) || 0.35) + 0.03);
    }
  }

  function sheetHtml(pj) {
    if (!isIstari(pj)) return "";
    ensure(pj);
    const st = stageOf(pj);
    const dom = pj.dominio === "ese" ? "INT" : "I";
    const pp = maxPP(pj);
    const rows = ["INT", "I", "PRE", "CON"].map((k) => {
      const c = Number(pj.stats[k]) || 50;
      const e = Number(pj.espirituStats[k]) || c;
      return "<tr><td>" + k + "</td><td>" + c + "</td><td class='reliquia-mark'>" + e + "</td></tr>";
    }).join("");
    return (
      "<div class='istari-sheet'>" +
      "<h2>Istari · cuerpo y espíritu</h2>" +
      "<p class='note'>El <strong>cuerpo</strong> pelea y camina. El <strong>espíritu</strong> resiste, lanza sortilegios y recuerda Valinor. " +
      "Gandalf el Blanco es referencia — no techo.</p>" +
      "<p class='loot-card'><strong>" + st.name + "</strong><br/>" + st.note + "</p>" +
      "<table class='stats'><thead><tr><th>Stat</th><th>Cuerpo</th><th>Espíritu</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<p class='mech'>Nivel cuerpo <strong>" + (pj.nivel || 1) + "</strong> · espíritu <strong>" + (pj.espirituNivel || "?") +
      "</strong> · manifestación " + Math.round((pj.manifestacion || 0.35) * 100) + "% · PP máx ~" + (pp || 0) + "</p>" +
      (window.VALAR_DON && window.VALAR_DON.has(pj)
        ? "<p class='loot-card'>" + window.VALAR_DON.hudChip(pj) + " " +
          (window.VALAR_DON.hueLine ? window.VALAR_DON.hueLine(pj) : (pj.valarDon.istariHue + " · " + pj.valarDon.name)) +
          "</p>"
        : "") +
      "<p class='note'>TR, resistencia y runas usan espíritu cuando conviene. Combate escala por nivel de cuerpo.</p>" +
      "</div>"
    );
  }

  return {
    STAGES,
    isIstari,
    initSpirit,
    ensure,
    stageOf,
    bonusAbove102,
    ppPerLevel,
    statFor,
    combatLevel,
    spiritRollBonus,
    maxPP,
    onLevelUp,
    sheetHtml,
  };
})();
