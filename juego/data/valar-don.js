/**
 * Dones de los Valar · marcas de alma. No son botín. No se eligen. No se venden.
 *
 * Un don por Edad canónica que el PJ cierra (1ª, 2ª, 3ª). El Master tira 2d10
 * percentual: el número nombra al Vala, no la calidad del don. Todos son inmensos.
 * 1 → Tulkas (el más joven). 100 → Manwë (el Rey). El jugador no elige.
 */
window.VALAR_DON = (function () {
  const MAX_DONES = 3;
  const AGE_NAME = { 1: "Primera Edad", 2: "Segunda Edad", 3: "Tercera Edad", 4: "Cuarta Edad" };

  /**
   * Tabla de destino 01–100. Bandas más anchas abajo: Tulkas aparece más.
   * Manwë es un solo número. No es que el 1 sea peor: es otro trono.
   */
  const DESTINY = [
    { max: 12, id: "risa-astaldo" },
    { max: 20, id: "paso-nessa" },
    { max: 28, id: "flor-vana" },
    { max: 36, id: "reposo-este" },
    { max: 44, id: "hilo-vaire" },
    { max: 52, id: "sueno-irmo" },
    { max: 60, id: "cuerno-nahar" },
    { max: 68, id: "lagrima-nienna" },
    { max: 76, id: "mirada-namo" },
    { max: 84, id: "temple-mahal" },
    { max: 91, id: "verde-kelvar" },
    { max: 96, id: "voz-aguas" },
    { max: 99, id: "estela-elentari" },
    { max: 100, id: "aliento-taniquetil" },
  ];

  const GIFTS = [
    {
      id: "risa-astaldo",
      valar: "Tulkas Astaldo",
      valarTitle: "El Valiente",
      rank: 1,
      rankNote: "el más joven de los Valar · el que ríe en la guerra",
      name: "Risa de Astaldo",
      epithet: "El golpe que ríe",
      colorId: "oro-tulkas",
      colorName: "Oro del Valiente",
      color: "#f0c14a",
      colorInk: "#fff4d0",
      istariHue: "el de la Risa",
      detail:
        "Tulkas llegó último a Arda. No es menor: es el puño. Te deja el cuerpo que no retrocede cuando el fuego tiene nombre.",
      lights: false,
      skills: ["fisico"],
      boEvil: [16, 4],
      boWhen: /balrog|gothmog|dragon|glaurung/,
      boWhenAmt: [10, 3],
      db: [10, 3],
      pp: [2, 1],
      tr: [10, 3],
      extra: function () {
        return ["No huís el primer asalto contra un señor de la Oscuridad", "El cuerpo pelea como si todavía riera"];
      },
    },
    {
      id: "paso-nessa",
      valar: "Nessa",
      valarTitle: "La Danzarina",
      rank: 2,
      rankNote: "esposa de Tulkas · el paso que no se alcanza",
      name: "Paso que no se alcanza",
      epithet: "La danza que esquiva el hierro",
      colorId: "coral-nessa",
      colorName: "Coral de la Danza",
      color: "#ff8a6b",
      colorInk: "#ffe8e0",
      istariHue: "el de la Danza",
      detail:
        "Nessa no golpea. Pasa. Te deja los pies que el dardo ya no encuentra y la risa de quien llegó antes.",
      lights: false,
      skills: ["acechar", "trepar", "montar"],
      db: [16, 4],
      pp: [4, 2],
      tr: [8, 2],
      extra: function () {
        return ["DB de quien no está donde apuntaron", "Acechar y huir como cierva, no como cobarde"];
      },
    },
    {
      id: "flor-vana",
      valar: "Vána",
      valarTitle: "La Siempre Joven",
      rank: 3,
      rankNote: "hermana de Yavanna · la flor que no se acaba",
      name: "Flor que no se acaba",
      epithet: "La primavera que insiste",
      colorId: "dorado-vana",
      colorName: "Dorado de Vána",
      color: "#e8c84a",
      colorInk: "#fff6d0",
      istariHue: "el de la Flor",
      detail:
        "Vána no promete inmortalidad. Promete que lo que se rompió puede volver a abrirse. Te deja un verano adentro.",
      lights: false,
      skills: ["montar", "percepcion"],
      db: [8, 2],
      pp: [8, 3],
      tr: [12, 3],
      extra: function () {
        return ["TR contra veneno, peste y desesperación", "El aliento vuelve más rápido después del golpe"];
      },
    },
    {
      id: "reposo-este",
      valar: "Estë",
      valarTitle: "La Sanadora",
      rank: 4,
      rankNote: "esposa de Irmo · el reposo que cura de verdad",
      name: "Reposo de Lórellin",
      epithet: "La herida que acepta cerrarse",
      colorId: "perla-este",
      colorName: "Perla de Estë",
      color: "#c8d4dc",
      colorInk: "#eef4f8",
      istariHue: "el del Reposo",
      detail:
        "Estë no grita. Apaga. Te deja el silencio en el que el cuerpo se acuerda de cómo estaba antes de la guerra.",
      lights: false,
      skills: ["fisico"],
      db: [12, 3],
      pp: [8, 3],
      tr: [14, 4],
      extra: function () {
        return ["El descanso rinde el doble", "TR contra herida, veneno y quebranto"];
      },
    },
    {
      id: "hilo-vaire",
      valar: "Vairë",
      valarTitle: "La Tejedora",
      rank: 5,
      rankNote: "esposa de Mandos · el tapiz que no olvida",
      name: "Hilo que recuerda",
      epithet: "Lo que ya estaba tejido",
      colorId: "vino-vaire",
      colorName: "Vino del Tapiz",
      color: "#a45a78",
      colorInk: "#f8e4ec",
      istariHue: "el del Hilo",
      detail:
        "Vairë no predice. Recuerda. Te deja ver el dibujo que el resto todavía pisa a ciegas.",
      lights: false,
      skills: ["runas", "percepcion", "objetos"],
      db: [8, 2],
      pp: [6, 2],
      tr: [10, 3],
      extra: function () {
        return ["Runas y reliquias hablan más claro", "El pasado no te miente"];
      },
    },
    {
      id: "sueno-irmo",
      valar: "Irmo Lórien",
      valarTitle: "Señor de los Sueños",
      rank: 6,
      rankNote: "hermano de Mandos · la visión que llega dormida",
      name: "Sueño de Lórien",
      epithet: "El aviso que no pide permiso",
      colorId: "lila-irmo",
      colorName: "Lila de Lórien",
      color: "#b48ad4",
      colorInk: "#f4e8ff",
      istariHue: "el del Sueño",
      detail:
        "Irmo no ordena. Sueña por vos. Te deja un ojo cerrado que igual ve el este.",
      lights: false,
      skills: ["percepcion", "dirigidos", "runas"],
      db: [8, 2],
      pp: [10, 3],
      tr: [8, 2],
      extra: function () {
        return ["Los presagios llegan antes que el polvo", "Sortilegios dirigidos como quien ya soñó el golpe"];
      },
    },
    {
      id: "cuerno-nahar",
      valar: "Oromë",
      valarTitle: "Señor de la Caza",
      rank: 7,
      rankNote: "Aratar · el cazador que protege lo vivo",
      name: "Cuerno de Nahar",
      epithet: "La caza que protege lo vivo",
      colorId: "rojo-orome",
      colorName: "Rojo del Cuerno",
      color: "#d45a3a",
      colorInk: "#ffe4dc",
      istariHue: "el de la Caza",
      detail:
        "Oromë no caza por crueldad. Te deja el oído del cazador y el paso que alcanza a lo que huye hacia el este.",
      lights: false,
      skills: ["rastrear", "acechar", "montar"],
      boWhen: /warg|huarg|lobo|orco|uruk|goblin|carcharoth/,
      boWhenAmt: [16, 4],
      db: [8, 2],
      pp: [4, 2],
      tr: [8, 2],
      extra: function () {
        return ["Perseguir sin perder el rastro", "BO contra bestia y orco"];
      },
    },
    {
      id: "lagrima-nienna",
      valar: "Nienna",
      valarTitle: "Señora de la Piedad",
      rank: 8,
      rankNote: "Aratar · el duelo que enseña, no el que pudre",
      name: "Lágrima que enseña",
      epithet: "El duelo que no pudre",
      colorId: "gris-nienna",
      colorName: "Gris de la Piedad",
      color: "#9aa6c4",
      colorInk: "#e8ecf6",
      istariHue: "el de la Piedad",
      detail:
        "Nienna no premia la matanza. Mira el dolor que no se volvió veneno y deja una lágrima que enseña a seguir.",
      lights: false,
      skills: ["percepcion", "liderazgo"],
      db: [8, 2],
      pp: [8, 2],
      tr: [16, 4],
      extra: function () {
        return ["TR contra miedo, desesperación y esencia", "El duelo no te quiebra: te afila"];
      },
    },
    {
      id: "mirada-namo",
      valar: "Námo Mandos",
      valarTitle: "Juez de los Muertos",
      rank: 9,
      rankNote: "Aratar · el sino que ya estaba escrito",
      name: "Mirada de Mandos",
      epithet: "El sino que ya estaba escrito",
      colorId: "violeta-mandos",
      colorName: "Violeta del Sino",
      color: "#8b6bc9",
      colorInk: "#efe4ff",
      istariHue: "el del Sino",
      detail:
        "Mandos no negocia. Señala. Los que ya deberían estar muertos lo sienten, y vacilan.",
      lights: false,
      skills: ["runas", "percepcion"],
      boWhen: /espectro|tumul|nazg|morgul|rey-brujo|sombra/,
      boWhenAmt: [18, 4],
      db: [8, 2],
      pp: [6, 2],
      tr: [14, 3],
      extra: function () {
        return ["BO contra no-muertos y nazgûl", "TR contra miedo de ultratumba"];
      },
    },
    {
      id: "temple-mahal",
      valar: "Aulë",
      valarTitle: "Herrero de Arda",
      rank: 10,
      rankNote: "Aratar · el golpe que no se dobla",
      name: "Temple de Mahal",
      epithet: "El golpe que no se dobla",
      colorId: "ambar-aule",
      colorName: "Ámbar de la Forja",
      color: "#e0a45a",
      colorInk: "#ffe8c8",
      istariHue: "el de la Forja",
      detail:
        "Aulë no te da un anillo. Te deja el temple: el acero, el hueso y la voluntad aguantan un golpe más.",
      lights: false,
      skills: ["objetos", "fisico"],
      boWhen: /troll|dragon|glaurung|balrog/,
      boWhenAmt: [14, 3],
      db: [16, 4],
      pp: [4, 2],
      tr: [8, 2],
      extra: function () {
        return ["El cuerpo aguanta como yunque", "Usar objetos y reliquias como si los hubiera visto nacer"];
      },
    },
    {
      id: "verde-kelvar",
      valar: "Yavanna Kementári",
      valarTitle: "Reina de la Tierra",
      rank: 11,
      rankNote: "Aratar · lo vivo se acuerda de vos",
      name: "Verde que no cede",
      epithet: "Lo vivo se acuerda de vos",
      colorId: "hoja-yavanna",
      colorName: "Verde de Kementári",
      color: "#6dbf6a",
      colorInk: "#e4ffe0",
      istariHue: "el de la Hoja",
      detail:
        "Yavanna no corona héroes. Corona raíces. Donde pisás, lo vivo se niega a morir del todo.",
      lights: false,
      skills: ["rastrear", "montar"],
      db: [14, 4],
      pp: [6, 2],
      tr: [12, 3],
      extra: function () {
        return ["Lo salvaje no te muerde primero", "Rastrear como quien lee corteza"];
      },
    },
    {
      id: "voz-aguas",
      valar: "Ulmo",
      valarTitle: "Señor de las Aguas",
      rank: 12,
      rankNote: "Aratar · el que más camina la Tierra sin bajar del mar",
      name: "Voz de las Aguas",
      epithet: "El consejo que llega mojado",
      colorId: "verde-ulmo",
      colorName: "Verde de las Profundidades",
      color: "#3ec7b4",
      colorInk: "#d7fff6",
      istariHue: "el del Mar",
      detail:
        "Ulmo no se muestra. Deja humedad en el oído y un camino que el mapa no tenía. El agua recuerda a quienes escuchan.",
      lights: false,
      skills: ["nadar", "percepcion"],
      db: [12, 3],
      pp: [12, 3],
      tr: [10, 3],
      extra: function () {
        return ["El agua avisa: percepción junto a ríos y costas", "PP que vuelven como marea"];
      },
    },
    {
      id: "estela-elentari",
      valar: "Varda Elentári",
      valarTitle: "Reina de las Estrellas",
      rank: 13,
      rankNote: "Aratar · la luz que Morgoth nunca pudo apagar",
      name: "Estela de Elentári",
      epithet: "La luz que no pide permiso",
      colorId: "indigo-ilmen",
      colorName: "Índigo de Ilmen",
      color: "#8ea2ff",
      colorInk: "#e8edff",
      istariHue: "el de la Estela",
      detail:
        "No es un Anillo de Poder. Varda te miró y dejó una estrella viva en el alma. Ilumina. No se apaga.",
      lights: true,
      skills: ["percepcion", "runas", "dirigidos"],
      boEvil: [16, 4],
      db: [10, 3],
      pp: [8, 2],
      tr: [10, 3],
      extra: function () {
        return [
          "La noche no apaga: la luz del sello ilumina (+BO en tiniebla)",
          "Aura: los de la Oscuridad dudan un asalto al verte",
        ];
      },
    },
    {
      id: "aliento-taniquetil",
      valar: "Manwë Súlimo",
      valarTitle: "Señor de Arda · Rey de los Valar",
      rank: 14,
      rankNote: "el Rey · el aire que no se arrodilla",
      name: "Aliento de Taniquetil",
      epithet: "El aire que no se arrodilla",
      colorId: "blanco-manwe",
      colorName: "Blanco de las Águilas",
      color: "#d7e7ff",
      colorInk: "#eef5ff",
      istariHue: "el del Viento",
      detail:
        "Manwë no baja a pelear. Baja una ráfaga. Te deja el derecho de no inclinarte ante quien se llama rey en el este.",
      lights: true,
      skills: ["liderazgo", "percepcion"],
      boWhen: /sauron|annatar|saruman|teniente-barad|istari-corrupto|numenoreano/,
      boWhenAmt: [18, 4],
      db: [14, 4],
      pp: [8, 2],
      tr: [14, 4],
      extra: function () {
        return ["TR contra dominio y mentira", "Las águilas no vienen: el aire ya está de tu lado"];
      },
    },
  ];

  const BY_ID = {};
  GIFTS.forEach(function (g) {
    BY_ID[g.id] = g;
  });

  function defOf(don) {
    return (don && BY_ID[don.id]) || GIFTS[0];
  }

  function canonAge(epocaId) {
    if (epocaId === "silmarillion") return 1;
    if (epocaId === "anillos") return 2;
    if (epocaId === "paz" || epocaId === "comunidad") return 3;
    if (epocaId === "elessar") return 4;
    return 0;
  }

  function listOf(pj) {
    if (!pj) return [];
    if (!Array.isArray(pj.valarDones) || !pj.valarDones.length) {
      pj.valarDones = pj.valarDon && pj.valarDon.id ? [pj.valarDon] : [];
    }
    pj.valarDon = pj.valarDones[0] || null;
    if (!Array.isArray(pj.valarEdades)) {
      pj.valarEdades = pj.valarDones.map(function (d) {
        return d.edad;
      }).filter(function (n) {
        return n;
      });
    }
    return pj.valarDones;
  }

  function ownedIds(pj) {
    return listOf(pj).map(function (d) {
      return d.id;
    });
  }

  function has(pj) {
    return listOf(pj).length > 0;
  }

  function count(pj) {
    return listOf(pj).length;
  }

  function nv(pj) {
    const list = listOf(pj);
    if (!list.length) return 0;
    return list.reduce(function (m, d) {
      return Math.max(m, Math.max(1, Number(d.nivel) || 1));
    }, 1);
  }

  function masterRoll() {
    if (window.MERP && window.MERP.rollD100) return window.MERP.rollD100().value;
    return 1 + Math.floor(Math.random() * 100);
  }

  function indexForRoll(n) {
    const v = Math.max(1, Math.min(100, Number(n) || 1));
    for (let i = 0; i < DESTINY.length; i++) {
      if (v <= DESTINY[i].max) return i;
    }
    return DESTINY.length - 1;
  }

  function pickByDestiny(pj, roll) {
    const have = ownedIds(pj);
    const idx = indexForRoll(roll);
    let i;
    for (i = idx; i < DESTINY.length; i++) {
      const g = BY_ID[DESTINY[i].id];
      if (g && have.indexOf(g.id) < 0) {
        return { def: g, roll: roll, shifted: i !== idx };
      }
    }
    for (i = idx - 1; i >= 0; i--) {
      const g = BY_ID[DESTINY[i].id];
      if (g && have.indexOf(g.id) < 0) {
        return { def: g, roll: roll, shifted: true };
      }
    }
    return null;
  }

  function shouldGrantForAge(pj, fromId, toId) {
    if (!pj) return false;
    if (listOf(pj).length >= MAX_DONES) return false;
    const fromC = canonAge(fromId);
    const toC = canonAge(toId);
    if (!fromC || toC <= fromC) return false;
    const closed = pj.valarEdades || [];
    if (closed.indexOf(fromC) >= 0) return false;
    return true;
  }

  function stamp(def, meta) {
    return {
      id: def.id,
      valar: def.valar,
      valarTitle: def.valarTitle,
      rank: def.rank,
      rankNote: def.rankNote,
      name: def.name,
      epithet: def.epithet,
      colorId: def.colorId,
      colorName: def.colorName,
      color: def.color,
      colorInk: def.colorInk,
      istariHue: def.istariHue,
      detail: def.detail,
      nivel: 1,
      xp: 0,
      day: (meta && meta.day) || 0,
      edad: meta && meta.edad,
      edadName: meta && meta.edadName,
      destiny: meta && meta.destiny,
    };
  }

  function grantFromDestiny(pj, meta) {
    if (!pj) return null;
    const list = listOf(pj);
    if (list.length >= MAX_DONES) return null;
    const roll = (meta && meta.destiny) || masterRoll();
    const picked = pickByDestiny(pj, roll);
    if (!picked) return null;
    const don = stamp(picked.def, {
      day: meta && meta.day,
      edad: meta && meta.edad,
      edadName: meta && meta.edadName,
      destiny: roll,
    });
    don.shifted = picked.shifted;
    list.push(don);
    pj.valarDones = list;
    pj.valarDon = list[0];
    if (meta && meta.edad) {
      pj.valarEdades = pj.valarEdades || [];
      if (pj.valarEdades.indexOf(meta.edad) < 0) pj.valarEdades.push(meta.edad);
    }
    pj.manifestacion = Math.min(0.92, (Number(pj.manifestacion) || 0.35) + (list.length === 1 ? 0.08 : 0.05));
    return don;
  }

  function tryGrantForAge(pj, fromId, toId, meta) {
    if (!shouldGrantForAge(pj, fromId, toId)) return null;
    const edad = canonAge(fromId);
    return grantFromDestiny(pj, {
      day: meta && meta.day,
      edad: edad,
      edadName: AGE_NAME[edad],
    });
  }

  function grant(pj, meta) {
    if (meta && meta.fromId && meta.toId) {
      return tryGrantForAge(pj, meta.fromId, meta.toId, meta);
    }
    return grantFromDestiny(pj, meta || {});
  }

  function shouldAwaken() {
    return false;
  }

  function sceneHtml(don, pj) {
    if (!don) return "";
    const n = pj ? listOf(pj).length : 1;
    const eraBit = don.edadName
      ? "<p>Cerraste la <strong>" + don.edadName + "</strong>. El Oeste no deja pasar un capítulo así sin mirar.</p>"
      : "";
    const rollBit = don.destiny
      ? "<p class='mech'>Destino · Master <strong>" + don.destiny + "</strong> · no se elige. " +
        (don.shifted ? "Ese Vala ya te había marcado: el sino corrió al siguiente trono." : "El número nombra al Vala, no la calidad del don.") +
        "</p>"
      : "";
    const more = n > 1
      ? "<p>No es el primero. Hay <strong>" + don.valar + "</strong> · " + don.valarTitle + ". Deja el suyo al lado del que ya llevás.</p>"
      : "<p>El viento se detiene. No hay orco. No hay polvo. Hay <strong>" + don.valar + "</strong> · " + don.valarTitle + ".</p>" +
        "<p>No pregunta si querés el don. Los Valar no regatean.</p>";
    return (
      '<aside class="story-notice kind-valar" role="note">' +
      '<p class="story-notice-tag">Un Vala · destino</p>' +
      eraBit +
      more +
      "<p><em>" + (don.rankNote || "") + "</em></p>" +
      "<p><strong>" + don.colorName + "</strong>. " + don.istariHue + ".</p>" +
      "<p>✦ <strong>" + don.name + "</strong> · «" + don.epithet + "»</p>" +
      "<p>" + don.detail + "</p>" +
      rollBit +
      "<p class='mech'>No ocupa hueco. No se vende. No se elige. Un don por Edad cerrada. Todos son inmensos: cambia quién te mira, no si te merecías poco.</p>" +
      "</aside>"
    );
  }

  function pair(arr, n) {
    if (!arr) return 0;
    return arr[0] + n * arr[1];
  }

  function giftLines(don) {
    const def = defOf(don);
    const n = Math.max(1, Number(don && don.nivel) || 1);
    const lines = [];
    if (don.edadName) lines.push("Cierre de la " + don.edadName);
    if (don.destiny) lines.push("Destino Master " + don.destiny + (don.rankNote ? " · " + don.rankNote : ""));
    if (def.boEvil) lines.push("BO vs sombra +" + pair(def.boEvil, n) + " (orco, espectro, troll, balrog, nazgûl)");
    if (def.boWhen && def.boWhenAmt) lines.push("BO contra su caza +" + pair(def.boWhenAmt, n));
    if (def.db) lines.push("DB +" + pair(def.db, n));
    if (def.pp) lines.push("PP máx +" + pair(def.pp, n));
    if (def.tr) lines.push("TR +" + pair(def.tr, n));
    if (def.skills && def.skills.length) {
      const names = {
        percepcion: "Percepción", runas: "runas", dirigidos: "dirigidos", objetos: "objetos",
        rastrear: "Rastrear", acechar: "Acechar", montar: "Montar", nadar: "Nadar",
        liderazgo: "Liderazgo", fisico: "Desarrollo físico", trepar: "Trepar",
      };
      lines.push(def.skills.map(function (id) { return names[id] || id; }).join(" / ") + " +" + (5 + n * 2));
    }
    (def.extra ? def.extra(n) : []).forEach(function (t) { lines.push(t); });
    return lines;
  }

  function oneCard(d) {
    const lines = giftLines(d).map(function (t) { return "<li>" + t + "</li>"; }).join("");
    return (
      "<div class='valar-don-card' style='--valar:" + d.color + ";--valar-ink:" + d.colorInk + "'>" +
      "<p class='herencia-card valar-card'>" +
      "<span class='reliquia-tag valar-tag'>Don de los Valar</span> " +
      "<strong>" + d.name + "</strong> · " + d.colorName +
      " <span class='muted'>«" + d.epithet + "» · nv." + (d.nivel || 1) + " · no ocupa hueco</span></p>" +
      "<p class='valar-don-who'>" + d.valar + " · " + d.valarTitle +
      (d.edadName ? " · " + d.edadName : "") +
      " · tu marca: <em>" + d.istariHue + "</em></p>" +
      "<p class='note'>" + d.detail + "</p>" +
      "<ul class='herencia-slots valar-slots'>" + lines + "</ul>" +
      "</div>"
    );
  }

  function cardHtml(pj) {
    return listOf(pj).map(oneCard).join("");
  }

  function hudChip(pj) {
    return listOf(pj).map(function (d) {
      return "<span class='valar-chip' style='--valar:" + d.color + "'>" + d.colorName + "</span>";
    }).join(" ");
  }

  function summaryLine(pj) {
    const list = listOf(pj);
    if (!list.length) return "";
    return list.map(function (d) {
      return d.name + " nv." + (d.nivel || 1);
    }).join(" · ");
  }

  function hueLine(pj) {
    const list = listOf(pj);
    if (!list.length) return "";
    return list.map(function (d) {
      return d.istariHue + " · " + d.name;
    }).join(" · ");
  }

  function growth(pj, xpGain) {
    const list = listOf(pj);
    if (!list.length) return "";
    const notes = [];
    list.forEach(function (d) {
      d.xp = (d.xp || 0) + (xpGain || 0);
      const need = Math.round(140 * Math.pow(d.nivel || 1, 1.42));
      if (d.xp < need) return;
      d.xp -= need;
      d.nivel = (d.nivel || 1) + 1;
      notes.push(d.name + " nv." + d.nivel + " · " + d.colorName + " más viva");
    });
    if (!notes.length) return "";
    return "<p class='mech valar-grow'>" + notes.join(" · ") + ".</p>";
  }

  function foeBlob(foe) {
    const f = foe || {};
    return (((f._foeId || f.id || "") + " " + (f.name || "")).toLowerCase());
  }

  function evilBlob(blob) {
    return /orco|goblin|uruk|espectro|tumul|troll|balrog|warg|huarg|morgul|sombra|dragon|nazg|annatar|sauron|glaurung/.test(blob);
  }

  function combatMod(pj, foe) {
    const out = { bo: 0, db: 0, dmg: 0, notes: [] };
    const blob = foeBlob(foe);
    listOf(pj).forEach(function (d) {
      const def = defOf(d);
      const n = Math.max(1, Number(d.nivel) || 1);
      if (def.db) out.db += pair(def.db, n);
      if (def.boEvil && evilBlob(blob)) {
        const amt = pair(def.boEvil, n);
        out.bo += amt;
        out.notes.push(d.name.split(" ")[0] + " +" + amt);
      }
      if (def.boWhen && def.boWhenAmt && def.boWhen.test(blob)) {
        const amt = pair(def.boWhenAmt, n);
        out.bo += amt;
        out.notes.push(d.name.split(" ")[0] + " +" + amt);
      }
    });
    return out;
  }

  function skillBonus(pj, skillId) {
    let add = 0;
    listOf(pj).forEach(function (d) {
      const def = defOf(d);
      const n = Math.max(1, Number(d.nivel) || 1);
      if (def.skills && def.skills.indexOf(skillId) >= 0) add += 5 + n * 2;
    });
    return add;
  }

  function sumPair(pj, key) {
    let t = 0;
    listOf(pj).forEach(function (d) {
      const def = defOf(d);
      if (def[key]) t += pair(def[key], Math.max(1, Number(d.nivel) || 1));
    });
    return t;
  }

  function dbBonus(pj) {
    return sumPair(pj, "db");
  }

  function ppBonus(pj) {
    return sumPair(pj, "pp");
  }

  function trBonus(pj) {
    return sumPair(pj, "tr");
  }

  function lightsTheDark(pj) {
    return listOf(pj).some(function (d) {
      return defOf(d).lights;
    });
  }

  function nightLight(pj) {
    const lit = listOf(pj).filter(function (d) {
      return defOf(d).lights;
    });
    if (!lit.length) return { bo: 0, note: "" };
    const n = lit.reduce(function (m, d) {
      return Math.max(m, Math.max(1, Number(d.nivel) || 1));
    }, 1);
    return { bo: 6 + n, note: lit[0].name.split(" ")[0].toLowerCase() };
  }

  return {
    GIFT: GIFTS[GIFTS.length - 2],
    GIFTS: GIFTS,
    DESTINY: DESTINY,
    MAX_DONES: MAX_DONES,
    AGE_NAME: AGE_NAME,
    has: has,
    count: count,
    nv: nv,
    listOf: listOf,
    canonAge: canonAge,
    shouldAwaken: shouldAwaken,
    shouldGrantForAge: shouldGrantForAge,
    tryGrantForAge: tryGrantForAge,
    grant: grant,
    sceneHtml: sceneHtml,
    giftLines: giftLines,
    cardHtml: cardHtml,
    hudChip: hudChip,
    summaryLine: summaryLine,
    hueLine: hueLine,
    growth: growth,
    combatMod: combatMod,
    skillBonus: skillBonus,
    dbBonus: dbBonus,
    ppBonus: ppBonus,
    lightsTheDark: lightsTheDark,
    nightLight: nightLight,
    trBonus: trBonus,
  };
})();
