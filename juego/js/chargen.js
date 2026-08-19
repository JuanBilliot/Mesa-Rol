(function () {
  const M = window.MERP;
  const draft = {
    step: 0,
    nombre: "",
    raza: "dunedain",
    profesion: "montaraz",
    dominio: "can",
    rolls: [],
    assign: { FUE: null, AGI: null, CON: null, INT: null, I: null, PRE: null },
    apaRoll: 50,
    historial: [],
    statBump: "CON",
    arma: "",
    armaNacimiento: {
      nombre: "",
      slots: [],
      traits: [],
    },
    kit: [],
    herencia: {
      tipo: "collar",
      nombre: "",
      slots: [],
    },
    personalidad: "cauto",
    miedo: "tumulos",
    ambicion: "rivendel",
    estiloPelea: "astuto",
    secreto: "ninguno",
    juramento: "",
    look: window.CHIBI ? window.CHIBI.blankLook("dunedain") : { hairId: "negro", eyeId: "gris", hairStyle: "largo", beard: "none", touched: {} },
    epoca: "comunidad",
  };

  function $(id) { return document.getElementById(id); }

  function race() {
    return M.RACES.find((r) => r.id === draft.raza) || M.RACES[0];
  }
  function prof() {
    return M.PROFESSIONS.find((p) => p.id === draft.profesion) || M.PROFESSIONS[0];
  }
  function adol() {
    return M.ADOLESCENCE[draft.raza] || M.ADOLESCENCE.humano;
  }
  function forbidden() {
    return M.FORBIDDEN[draft.raza] || [];
  }

  function remainingRolls() {
    const used = Object.values(draft.assign).filter((v) => v != null);
    const pool = draft.rolls.slice();
    used.forEach((u) => {
      const i = pool.indexOf(u);
      if (i >= 0) pool.splice(i, 1);
    });
    return pool;
  }

  function historialBudget() {
    return adol().historial || 0;
  }

  function herBudget() {
    return Infinity;
  }

  function herSpent() {
    return M.herenciaSpent ? M.herenciaSpent(draft.herencia) : 0;
  }

  function render() {
    const steps = ["Identidad", "Dados", "Oficio", "Historial", "Herencia", "Listo"];
    $("cgSteps").innerHTML = steps.map((s, i) =>
      '<span class="' + (i === draft.step ? "on" : "") + '">' + (i + 1) + ". " + s + "</span>"
    ).join("");
    $("cgBody").innerHTML = [step0, step1, step2, step3, step4, step5][draft.step]();
    bindStep();
    paintChibi();
  }

  function lookCtx() {
    return {
      raza: draft.raza,
      profesion: draft.profesion,
      arma: draft.arma || (window.COMBATE ? window.COMBATE.defaultArma(draft.profesion, draft.raza) : "espada-corta"),
      nombre: draft.nombre,
      look: draft.look,
    };
  }

  function paintChibi() {
    if (window.CHIBI) draft.look = window.CHIBI.ensure(draft.look, lookCtx());
    const stage = $("cgChibi");
    if (window.CHIBI && stage) window.CHIBI.mount(stage, draft.look, lookCtx());
    const dock = $("cgLook");
    if (!dock || !window.CHIBI) return;
    if (!dock.dataset.bound) {
      dock.innerHTML = window.CHIBI.editorHtml(draft.look, lookCtx());
      window.CHIBI.bindEditor(dock, () => draft.look, () => {
        const lab = window.CHIBI.labels(draft.look);
        draft.pelo = lab.pelo;
        draft.ojos = lab.ojos;
        if (window.CHIBI && stage) window.CHIBI.mount(stage, draft.look, lookCtx());
        dock.innerHTML = window.CHIBI.editorHtml(draft.look, lookCtx());
      });
      dock.dataset.bound = "1";
    } else {
      dock.innerHTML = window.CHIBI.editorHtml(draft.look, lookCtx());
    }
  }

  function step0() {
    const EP = window.EPOCAS;
    const eras = EP ? EP.erasForRace(draft.raza) : [];
    const eraOpts = eras.map((e) =>
      '<option value="' + e.id + '"' + (draft.epoca === e.id ? " selected" : "") + ">" + e.name + "</option>"
    ).join("");
    const note = EP && EP.eraLifespanNote
      ? EP.eraLifespanNote(draft.raza, draft.epoca)
      : "";
    return (
      "<p class='note'>§3 del básico. El retrato es la figurita Mini Epic de la raza. Elegí Sindar y ves un elfo; Hobbit, un hobbit. Sin recortes ni tintes.</p>" +
      "<p class='note'>El origen sigue la raza. La primera ciudad que no sea tu hogar dispara la <em>misión real</em>.</p>" +
      '<label class="field">Nombre <input id="cgNombre" value="' + (draft.nombre || "") + '" /></label>' +
      '<label class="field">Raza / cultura <select id="cgRaza">' +
      M.RACES.map((r) => '<option value="' + r.id + '"' + (draft.raza === r.id ? " selected" : "") + ">" + r.name + "</option>").join("") +
      "</select></label>" +
      (eraOpts
        ? '<label class="field">Época de nacimiento <select id="cgEpoca">' + eraOpts + "</select></label>" +
          "<p class='note' id='cgEpocaNote'>" + note + "</p>"
        : "") +
      "<p class='note' id='cgRaceNote'></p>" +
      '<div class="row-actions"><button type="button" class="lab primary" id="cgNext">Seguir →</button></div>'
    );
  }

  function step1() {
    const chips = (draft.rolls.length ? draft.rolls : ["—"]).map((n) => "<em>" + n + "</em>").join(" ");
    const pool = remainingRolls();
    const rows = M.STATS.map((k) => {
      const cur = draft.assign[k];
      const opts = ["<option value=''>—</option>"].concat(
        (cur != null ? [cur] : []).concat(pool).map((n) =>
          "<option value='" + n + "'" + (cur === n ? " selected" : "") + ">" + n + "</option>"
        )
      );
      return "<tr><td>" + M.STAT_NAMES[k] + "</td><td>" + k + "</td><td><select data-asg='" + k + "'>" + opts.join("") + "</select></td></tr>";
    }).join("");
    return (
      "<p class='note'>Seis tiradas 1–100, <strong>menores de 20 se tiran de nuevo</strong>. Asignalas vos. El primario de la profesión se sube a 90 en el paso siguiente si hace falta.</p>" +
      '<div class="row-actions"><button type="button" class="lab primary" id="cgRoll">Tirar 2d10 ×6</button></div>' +
      "<p class='dice-line'>Tiradas: " + chips + "</p>" +
      "<table class='stats'><thead><tr><th>Característica</th><th></th><th>Valor</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      '<div class="row-actions"><button type="button" class="lab" id="cgBack">← Atrás</button><button type="button" class="lab primary" id="cgNext">Seguir →</button></div>'
    );
  }

  function step2() {
    const ban = forbidden();
    const opts = M.PROFESSIONS.map((p) => {
      const no = ban.indexOf(p.id) >= 0;
      return "<option value='" + p.id + "'" + (draft.profesion === p.id ? " selected" : "") + (no ? " disabled" : "") + ">" +
        p.name + " (primaria " + p.primary + ")" + (no ? " — no para esta raza" : "") + "</option>";
    }).join("");
    const p = prof();
    const needDom = !p.dominio;
    return (
      "<p class='note'>Enanos y hobbits no pueden ser mago ni bardo (§3.4). Istari: solo mago o animista. Nivel 1 · 10.000 PX.</p>" +
      '<label class="field">Profesión <select id="cgProf">' + opts + "</select></label>" +
      (needDom
        ? '<label class="field">Dominio de magia <select id="cgDom">' +
          '<option value="ese"' + (draft.dominio === "ese" ? " selected" : "") + ">Esencia</option>" +
          '<option value="can"' + (draft.dominio === "can" ? " selected" : "") + ">Canalización</option>" +
          "</select></label>"
        : "<p class='note'>Dominio automático: " + (p.dominio === "ese" ? "Esencia" : "Canalización") + "</p>") +
      "<p class='note'>Si " + p.primary + " &lt; 90, pasa a 90.</p>" +
      '<div class="row-actions"><button type="button" class="lab" id="cgBack">← Atrás</button><button type="button" class="lab primary" id="cgNext">Seguir →</button></div>'
    );
  }

  function step3() {
    const n = historialBudget();
    const spent = draft.historial.length;
    const boxes = M.HISTORIAL_OPTS.map((o) => {
      const on = draft.historial.indexOf(o.id) >= 0;
      return (
        '<label class="hist"><input type="checkbox" data-hist="' + o.id + '"' + (on ? " checked" : "") +
        ( !on && spent >= n ? " disabled" : "") + " /> <strong>" + o.name + "</strong> — " + o.desc + "</label>"
      );
    }).join("");
    return (
      "<p class='note'>Puntos de historial por raza (CGT-5): <strong>" + n + "</strong>. Gastados: " + spent + ".</p>" +
      "<div class='hist-list'>" + boxes + "</div>" +
      '<div class="row-actions"><button type="button" class="lab" id="cgBack">← Atrás</button><button type="button" class="lab primary" id="cgNext">Seguir →</button></div>'
    );
  }

  function step4() {
    if (!draft.herencia) draft.herencia = { tipo: "collar", nombre: "", slots: [] };
    const h = draft.herencia;
    const tipos = M.HERENCIA_TIPOS || [];
    const skills = (M.herenciaSkillOpts && M.herenciaSkillOpts()) || M.SKILLS;
    const maxSlots = M.HERENCIA_MAX_SLOTS || 3;
    const spent = herSpent();

    const tipoOpts = tipos.map((t) =>
      "<option value='" + t.id + "'" + (h.tipo === t.id ? " selected" : "") + ">" + t.name + "</option>"
    ).join("");

    const slotRows = (h.slots || []).map((s, i) => {
      const skOpts = skills.map((sk) =>
        "<option value='" + sk.id + "'" + (s.skill === sk.id ? " selected" : "") + ">" + sk.label + "</option>"
      ).join("");
      return (
        "<div class='herencia-slot' data-slot='" + i + "'>" +
        "<select data-her-skill='" + i + "'>" + skOpts + "</select>" +
        "<label class='her-bonus-lab'>+ <input type='number' min='1' max='999' step='1' data-her-bonus='" + i +
        "' value='" + (Number(s.bonus) || 5) + "' /></label>" +
        "<button type='button' class='lab' data-her-del='" + i + "'>Quitar</button>" +
        "</div>"
      );
    }).join("");

    return (
      "<p class='note'><strong>Reliquia de nacimiento / herencia.</strong> Un objeto único de tu casa: no entra al zurrón, no se vende. " +
      "Hasta <strong>" + maxSlots + " slots</strong> a habilidades reales en creación. " +
      "En ciudades grandes (Rivendel, Edoras, Erebor, Minas Tirith…) un joyero puede agregar más slots y reforzarlos. " +
      "<strong>Sin tope de poder</strong>: el número es libre (puede ser monstruoso). " +
      "Suma actual de bonus: <strong>+" + spent + "</strong>.</p>" +
      '<label class="field">Tipo <select id="cgHerTipo">' + tipoOpts + "</select></label>" +
      '<label class="field">Nombre <input id="cgHerNombre" placeholder="ej. Collar del abuelo" value="' +
        (h.nombre || "").replace(/"/g, "&quot;") + '" /></label>' +
      "<div class='herencia-slots-ed'>" + (slotRows || "<p class='note'>Todavía sin slots. Agregá uno.</p>") + "</div>" +
      '<div class="row-actions">' +
      '<button type="button" class="lab" id="cgHerAdd"' + (h.slots.length >= maxSlots ? " disabled" : "") + ">＋ Slot</button>" +
      '<button type="button" class="lab" id="cgHerClear">Sin herencia</button>' +
      "</div>" +
      almaBlock() +
      '<div class="row-actions"><button type="button" class="lab" id="cgBack">← Atrás</button><button type="button" class="lab primary" id="cgNext">Seguir →</button></div>'
    );
  }

  function almaBlock() {
    const O = window.OBRA;
    if (!O) return "";
    const pers = O.PERSONALIDADES.map((p) =>
      "<option value='" + p.id + "'" + (draft.personalidad === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    const mied = O.MIEDOS.map((p) =>
      "<option value='" + p.id + "'" + (draft.miedo === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    const amb = O.AMBICIONES.map((p) =>
      "<option value='" + p.id + "'" + (draft.ambicion === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    const est = O.ESTILOS.map((p) =>
      "<option value='" + p.id + "'" + (draft.estiloPelea === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    const sec = O.SECRETOS.map((p) =>
      "<option value='" + p.id + "'" + (draft.secreto === p.id ? " selected" : "") + ">" + p.name + "</option>"
    ).join("");
    return (
      "<hr style='border:0;border-top:1px solid rgba(212,163,90,0.3);margin:1rem 0' />" +
      "<p class='note'><strong>Alma del personaje</strong> (obra): personalidad, miedo, ambición, estilo de pelea, secreto, juramento. Modifican tiradas y el relato.</p>" +
      '<label class="field">Personalidad <select id="cgPers">' + pers + "</select></label>" +
      '<label class="field">Miedo <select id="cgMiedo">' + mied + "</select></label>" +
      '<label class="field">Ambición <select id="cgAmb">' + amb + "</select></label>" +
      '<label class="field">Estilo de pelea <select id="cgEstilo">' + est + "</select></label>" +
      '<label class="field">Secreto <select id="cgSec">' + sec + "</select></label>" +
      '<label class="field">Juramento <input id="cgJura" placeholder="ej. No abandonar a un herido" value="' +
        (draft.juramento || "").replace(/"/g, "&quot;") + '" /></label>'
    );
  }

  function step5() {
    const preview = previewPj();
    const armas = (window.COMBATE && window.COMBATE.ARMAS) || [];
    if (!draft.arma) draft.arma = window.COMBATE ? window.COMBATE.defaultArma(draft.profesion, draft.raza) : "espada-corta";
    if (!draft.armaNacimiento) draft.armaNacimiento = { nombre: "", slots: [], traits: [] };
    const an = draft.armaNacimiento;
    an.slots = an.slots || [];
    an.traits = an.traits || [];
    const armaOpts = armas.map((a) =>
      "<option value='" + a.id + "'" + (draft.arma === a.id ? " selected" : "") + ">" + a.name + "</option>"
    ).join("");
    const arma = armas.find((a) => a.id === draft.arma);
    const skills = (M.herenciaSkillOpts && M.herenciaSkillOpts()) || M.SKILLS;
    const maxSlots = M.ARMA_NAC_MAX_SLOTS || 5;
    const maxTraits = M.ARMA_NAC_TRAIT_PICK || 2;
    const traits = M.ARMA_NAC_TRAITS || [];
    const slotRows = an.slots.map((s, i) => {
      const skOpts = skills.map((sk) =>
        "<option value='" + sk.id + "'" + (s.skill === sk.id ? " selected" : "") + ">" + sk.label + "</option>"
      ).join("");
      return (
        "<div class='herencia-slot' data-arma-slot='" + i + "'>" +
        "<select data-arma-skill='" + i + "'>" + skOpts + "</select>" +
        "<label class='her-bonus-lab'>+ <input type='number' min='1' max='999' step='1' data-arma-bonus='" + i +
        "' value='" + (Number(s.bonus) || 10) + "' /></label>" +
        "<button type='button' class='lab' data-arma-del='" + i + "'>Quitar</button>" +
        "</div>"
      );
    }).join("");
    const traitBoxes = traits.map((t) => {
      const on = an.traits.indexOf(t.id) >= 0;
      const full = !on && an.traits.length >= maxTraits;
      return (
        '<label class="hist"><input type="checkbox" data-arma-trait="' + t.id + '"' + (on ? " checked" : "") +
        (full ? " disabled" : "") + " /> <strong>" + t.name + "</strong> — " + t.desc + "</label>"
      );
    }).join("");
    const kit = M.KIT_OPTS || [];
    const cap = M.KIT_CAP || 10;
    const taken = (draft.kit || []).length;
    const kitBoxes = kit.map((o) => {
      const on = (draft.kit || []).indexOf(o.id) >= 0;
      return (
        '<label class="hist"><input type="checkbox" data-kit="' + o.id + '"' + (on ? " checked" : "") +
        (!on && taken >= cap ? " disabled" : "") + " /> <strong>" + o.name + "</strong> — " + o.desc + "</label>"
      );
    }).join("");
    const her = preview.herencia;
    const herLine = her
      ? "<p class='loot-card'><strong>" + her.nombre + "</strong> · " + her.tipoName + " · " +
        her.slots.map((s) => {
          const sk = M.SKILLS.find((x) => x.id === s.skill);
          return "+" + s.bonus + " " + (sk ? sk.label : s.skill);
        }).join(" · ") + "</p>"
      : "<p class='note'>Sin reliquia de herencia.</p>";
    return (
      "<p class='note'>Elegí el <strong>arma de nacimiento</strong>: no es solo acero. Tiene hasta <strong>" + maxSlots +
      " slots</strong> a habilidades y hasta <strong>" + maxTraits +
      " rasgos</strong> de personalidad. Eso <em>no se puede cambiar después</em>. El bonus de temple (+5, +10…) sí se puede subir en el herrero.</p>" +
      "<p><strong>" + preview.nombre + "</strong> · " + race().name + " · " + prof().name +
      " · " + (preview.especial || "sin rasgos extra") + "</p>" +
      herLine +
      '<label class="field">Arma <select id="cgArma">' + armaOpts + "</select></label>" +
      (arma ? "<p class='note'>" + arma.blurb + " · pifia ≤ " + arma.fumble + " · crítico de " + arma.crit + "</p>" : "") +
      '<label class="field">Apodo del arma <input id="cgArmaNom" placeholder="ej. Aguijón, Orcrist…" value="' +
        (an.nombre || "").replace(/"/g, "&quot;") + '" /></label>' +
      "<p class='note'><strong>Slots del arma</strong> (" + an.slots.length + "/" + maxSlots +
      "). Suman a habilidades mientras la llevés como primaria.</p>" +
      "<div class='herencia-slots-ed'>" + (slotRows || "<p class='note'>Sin slots todavía.</p>") + "</div>" +
      '<div class="row-actions">' +
      '<button type="button" class="lab" id="cgArmaSlotAdd"' + (an.slots.length >= maxSlots ? " disabled" : "") + ">＋ Slot del arma</button>" +
      "</div>" +
      "<p class='note'><strong>Personalidad del arma</strong> (elegí hasta " + maxTraits +
      "). Inmutable: sin pifia, veneno, aturde, sin desgaste…</p>" +
      "<div class='hist-list'>" + traitBoxes + "</div>" +
      "<p class='note'>Zurrón: elegí hasta <strong>" + cap + "</strong> cosas. Llevás " + taken + "/" + cap + ".</p>" +
      "<div class='hist-list kit-list'>" + kitBoxes + "</div>" +
      '<div class="row-actions"><button type="button" class="lab" id="cgBack">← Atrás</button>' +
      '<button type="button" class="lab primary" id="cgCommit">Escribir en la hoja RS-1</button></div>'
    );
  }

  function previewPj() {
    const stats = {};
    M.STATS.forEach((k) => { stats[k] = Number(draft.assign[k]) || 50; });
    const p = prof();
    if ((stats[p.primary] || 0) < 90) stats[p.primary] = 90;
    const dominio = p.dominio || draft.dominio || "can";
    const EP = window.EPOCAS;
    const epoca = EP ? EP.clampEpoca(draft.raza, draft.epoca) : "comunidad";
    return M.buildFromChargen({
      nombre: draft.nombre,
      raza: draft.raza,
      profesion: draft.profesion,
      dominio,
      stats,
      apaRoll: draft.apaRoll,
      historial: draft.historial,
      statBump: draft.statBump,
      arma: draft.arma,
      armaNacimiento: draft.armaNacimiento,
      kit: draft.kit || [],
      herencia: draft.herencia,
      personalidad: draft.personalidad,
      miedo: draft.miedo,
      ambicion: draft.ambicion,
      estiloPelea: draft.estiloPelea,
      secreto: draft.secreto,
      juramento: draft.juramento,
      look: draft.look,
      pelo: draft.pelo,
      ojos: draft.ojos,
      epoca: epoca,
      epocaNacimiento: epoca,
    });
  }

  function bindStep() {
    $("cgNombre")?.addEventListener("input", (e) => {
      draft.nombre = e.target.value;
      paintChibi();
    });
    $("cgRaza")?.addEventListener("change", (e) => {
      draft.raza = e.target.value;
      if (window.EPOCAS) draft.epoca = window.EPOCAS.clampEpoca(draft.raza, draft.epoca);
      if (window.CHIBI) draft.look = window.CHIBI.blankLook(draft.raza);
      raceNote();
      const ban = forbidden();
      if (ban.indexOf(draft.profesion) >= 0) draft.profesion = draft.raza === "istari" ? "mago" : "montaraz";
      paintChibi();
      render();
    });
    $("cgEpoca")?.addEventListener("change", (e) => {
      draft.epoca = e.target.value;
      const note = $("cgEpocaNote");
      if (note && window.EPOCAS && window.EPOCAS.eraLifespanNote) {
        note.textContent = window.EPOCAS.eraLifespanNote(draft.raza, draft.epoca);
      }
    });
    raceNote();
    $("cgRoll")?.addEventListener("click", () => {
      draft.rolls = M.rollSixStats();
      draft.assign = { FUE: null, AGI: null, CON: null, INT: null, I: null, PRE: null };
      draft.apaRoll = M.rollD100().value;
      render();
    });
    $("cgBody").querySelectorAll("[data-asg]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const k = sel.dataset.asg;
        draft.assign[k] = sel.value === "" ? null : Number(sel.value);
        render();
      });
    });
    $("cgProf")?.addEventListener("change", (e) => {
      draft.profesion = e.target.value;
      const p = prof();
      if (p.dominio) draft.dominio = p.dominio;
      render();
      paintChibi();
    });
    $("cgDom")?.addEventListener("change", (e) => { draft.dominio = e.target.value; });
    $("cgBody").querySelectorAll("[data-hist]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.hist;
        if (cb.checked) {
          if (draft.historial.length < historialBudget()) draft.historial.push(id);
        } else {
          draft.historial = draft.historial.filter((x) => x !== id);
        }
        render();
      });
    });

    $("cgHerTipo")?.addEventListener("change", (e) => {
      draft.herencia.tipo = e.target.value;
    });
    $("cgHerNombre")?.addEventListener("input", (e) => {
      draft.herencia.nombre = e.target.value;
    });
    $("cgHerAdd")?.addEventListener("click", () => {
      const maxSlots = M.HERENCIA_MAX_SLOTS || 3;
      if ((draft.herencia.slots || []).length >= maxSlots) return;
      const opts = (M.herenciaSkillOpts && M.herenciaSkillOpts()) || M.SKILLS;
      const used = (draft.herencia.slots || []).map((s) => s.skill);
      const pick = opts.find((s) => used.indexOf(s.id) < 0) || opts[0];
      draft.herencia.slots = draft.herencia.slots || [];
      draft.herencia.slots.push({ skill: pick.id, bonus: 20 });
      render();
    });
    $("cgHerClear")?.addEventListener("click", () => {
      draft.herencia = { tipo: "collar", nombre: "", slots: [] };
      render();
    });
    $("cgPers")?.addEventListener("change", (e) => { draft.personalidad = e.target.value; });
    $("cgMiedo")?.addEventListener("change", (e) => { draft.miedo = e.target.value; });
    $("cgAmb")?.addEventListener("change", (e) => { draft.ambicion = e.target.value; });
    $("cgEstilo")?.addEventListener("change", (e) => { draft.estiloPelea = e.target.value; });
    $("cgSec")?.addEventListener("change", (e) => { draft.secreto = e.target.value; });
    $("cgJura")?.addEventListener("input", (e) => { draft.juramento = e.target.value; });
    $("cgBody").querySelectorAll("[data-her-skill]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const i = Number(sel.dataset.herSkill);
        if (draft.herencia.slots[i]) draft.herencia.slots[i].skill = sel.value;
        render();
      });
    });
    $("cgBody").querySelectorAll("[data-her-bonus]").forEach((inp) => {
      const commit = () => {
        const i = Number(inp.dataset.herBonus);
        if (!draft.herencia.slots[i]) return;
        const n = Math.max(1, Math.round(Number(inp.value) || 1));
        draft.herencia.slots[i].bonus = n;
        if (String(inp.value) !== String(n)) inp.value = String(n);
      };
      inp.addEventListener("change", () => {
        commit();
        render();
      });
      inp.addEventListener("blur", () => {
        commit();
        render();
      });
    });
    $("cgBody").querySelectorAll("[data-her-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.herDel);
        draft.herencia.slots.splice(i, 1);
        render();
      });
    });

    $("cgNext")?.addEventListener("click", () => {
      if (draft.step === 0 && !draft.nombre.trim()) draft.nombre = "Viajero";
      if (draft.step === 1) {
        if (!draft.rolls.length) {
          $("cgBody").insertAdjacentHTML("beforeend", "<p class='log'>Primero tirás los dados.</p>");
          return;
        }
        if (M.STATS.some((k) => draft.assign[k] == null)) {
          $("cgBody").insertAdjacentHTML("beforeend", "<p class='log'>Asigná las seis tiradas.</p>");
          return;
        }
      }
      if (draft.step === 4 && (draft.herencia.slots || []).length > (M.HERENCIA_MAX_SLOTS || 3)) {
        $("cgBody").insertAdjacentHTML("beforeend", "<p class='log'>Máximo 3 slots de herencia.</p>");
        return;
      }
      if (draft.step < 5) { draft.step += 1; render(); }
    });
    $("cgBack")?.addEventListener("click", () => { if (draft.step > 0) { draft.step -= 1; render(); } });
    $("cgCommit")?.addEventListener("click", commit);
    $("cgArma")?.addEventListener("change", (e) => { draft.arma = e.target.value; render(); paintChibi(); });
    $("cgArmaNom")?.addEventListener("input", (e) => {
      if (!draft.armaNacimiento) draft.armaNacimiento = { nombre: "", slots: [], traits: [] };
      draft.armaNacimiento.nombre = e.target.value;
    });
    $("cgArmaSlotAdd")?.addEventListener("click", () => {
      if (!draft.armaNacimiento) draft.armaNacimiento = { nombre: "", slots: [], traits: [] };
      const maxSlots = M.ARMA_NAC_MAX_SLOTS || 5;
      if ((draft.armaNacimiento.slots || []).length >= maxSlots) return;
      const opts = (M.herenciaSkillOpts && M.herenciaSkillOpts()) || M.SKILLS;
      const used = (draft.armaNacimiento.slots || []).map((s) => s.skill);
      const pick = opts.find((s) => used.indexOf(s.id) < 0) || opts[0];
      draft.armaNacimiento.slots = draft.armaNacimiento.slots || [];
      draft.armaNacimiento.slots.push({ skill: pick.id, bonus: 15 });
      render();
    });
    $("cgBody").querySelectorAll("[data-arma-skill]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const i = Number(sel.dataset.armaSkill);
        if (draft.armaNacimiento && draft.armaNacimiento.slots[i]) {
          draft.armaNacimiento.slots[i].skill = sel.value;
          render();
        }
      });
    });
    $("cgBody").querySelectorAll("[data-arma-bonus]").forEach((inp) => {
      const commitBonus = () => {
        const i = Number(inp.dataset.armaBonus);
        if (!draft.armaNacimiento || !draft.armaNacimiento.slots[i]) return;
        const n = Math.max(1, Math.round(Number(inp.value) || 1));
        draft.armaNacimiento.slots[i].bonus = n;
        if (String(inp.value) !== String(n)) inp.value = String(n);
      };
      inp.addEventListener("change", () => { commitBonus(); render(); });
      inp.addEventListener("blur", () => { commitBonus(); render(); });
    });
    $("cgBody").querySelectorAll("[data-arma-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.armaDel);
        if (draft.armaNacimiento) draft.armaNacimiento.slots.splice(i, 1);
        render();
      });
    });
    $("cgBody").querySelectorAll("[data-arma-trait]").forEach((cb) => {
      cb.addEventListener("change", () => {
        if (!draft.armaNacimiento) draft.armaNacimiento = { nombre: "", slots: [], traits: [] };
        const id = cb.dataset.armaTrait;
        const maxT = M.ARMA_NAC_TRAIT_PICK || 2;
        draft.armaNacimiento.traits = draft.armaNacimiento.traits || [];
        if (cb.checked) {
          if (draft.armaNacimiento.traits.indexOf(id) < 0 && draft.armaNacimiento.traits.length < maxT) {
            draft.armaNacimiento.traits.push(id);
          }
        } else {
          draft.armaNacimiento.traits = draft.armaNacimiento.traits.filter((x) => x !== id);
        }
        render();
      });
    });
    $("cgBody").querySelectorAll("[data-kit]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.kit;
        draft.kit = draft.kit || [];
        const cap = (window.MERP && window.MERP.KIT_CAP) || 10;
        if (cb.checked) {
          if (draft.kit.indexOf(id) < 0 && draft.kit.length < cap) draft.kit.push(id);
        } else {
          draft.kit = draft.kit.filter((x) => x !== id);
        }
        render();
      });
    });
  }

  function raceNote() {
    const el = $("cgRaceNote");
    if (!el) return;
    const a = adol();
    const ban = forbidden();
    el.textContent =
      "Historial: " + a.historial + " pts · idiomas extra: " + a.langExtra +
      " · lista de sortilegios " + a.spellPct + "%" +
      (draft.raza === "istari" ? " · Maiar encarnado: solo mago o animista" : "") +
      (ban.length ? " · no puede ser " + ban.join("/") : "");
  }

  function commit() {
    const assigned = M.STATS.every((k) => draft.assign[k] != null);
    if (!assigned) {
      draft.step = 1;
      render();
      return;
    }
    if (draft.herencia && draft.herencia.slots && draft.herencia.slots.length && !String(draft.herencia.nombre || "").trim()) {
      const tipo = (M.HERENCIA_TIPOS || []).find((t) => t.id === draft.herencia.tipo);
      draft.herencia.nombre = (tipo ? tipo.name : "Reliquia") + " de la casa";
    }
    if (draft.armaNacimiento && !String(draft.armaNacimiento.nombre || "").trim()) {
      const armas = (window.COMBATE && window.COMBATE.ARMAS) || [];
      const a = armas.find((x) => x.id === draft.arma);
      draft.armaNacimiento.nombre = a ? a.name : "Arma de nacimiento";
    }
    const pj = previewPj();
    const live = window.ROL_PJ;
    Object.keys(live).forEach((k) => delete live[k]);
    Object.assign(live, pj);
    if (window.ROL_FICHA) {
      window.ROL_FICHA.save(live);
      window.ROL_FICHA.refresh();
    }
    const an = pj.armaNacimiento;
    const armaSoul = an
      ? " El arma <em>" + (an.nombre || pj.arma) + "</em>: " +
        (an.slots || []).length + " slots · " +
        ((an.traits || []).map((id) => {
          const t = M.armaNacTraitOf && M.armaNacTraitOf(id);
          return t ? t.name : id;
        }).join(", ") || "sin rasgos") + "."
      : "";
    $("cgBody").innerHTML =
      "<p class='loot-card'>Listo. <strong>" + pj.nombre + "</strong> quedó en la hoja." +
      (pj.herencia ? " Lleva consigo: <em>" + pj.herencia.nombre + "</em>." : "") +
      armaSoul +
      "</p>" +
      '<div class="row-actions"><button type="button" class="lab primary" id="cgToFicha">Ver ficha</button></div>';
    $("cgToFicha")?.addEventListener("click", () => {
      document.querySelector('.tabs button[data-tab="ficha"]')?.click();
    });
  }

  function init() {
    render();
  }

  window.ROL_CHARGEN = { init, render };
})();
