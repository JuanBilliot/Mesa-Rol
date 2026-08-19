/**
 * Obra · las 100 ideas — banco vivo.
 * Cada entrada puede dispararse en mesa/creación; no es lista muerta.
 */
window.OBRA = (function () {
  const IDEAS = [
    { n: 1, id: "estaciones", cat: "mundo", name: "Estaciones del año" },
    { n: 2, id: "guerra", cat: "mundo", name: "Guerras lejanas" },
    { n: 3, id: "pueblos", cat: "mundo", name: "Pueblos que cambian" },
    { n: 4, id: "crecida", cat: "mundo", name: "Río en crecida" },
    { n: 5, id: "eclipse", cat: "mundo", name: "Eclipse / día oscuro" },
    { n: 6, id: "peste", cat: "mundo", name: "Peste local" },
    { n: 7, id: "feria", cat: "mundo", name: "Ferias anuales" },
    { n: 8, id: "rito", cat: "mundo", name: "Bodas / funerales" },
    { n: 9, id: "incendio", cat: "mundo", name: "Incendio en ciudad" },
    { n: 10, id: "ruina_noche", cat: "mundo", name: "Ruina que despierta de noche" },
    { n: 11, id: "mapa_vivo", cat: "mundo", name: "Mapa que se actualiza" },
    { n: 12, id: "clima_region", cat: "mundo", name: "Clima por región" },
    { n: 13, id: "migracion", cat: "mundo", name: "Animales migrando" },
    { n: 14, id: "barcos", cat: "mundo", name: "Barcos / lago" },
    { n: 15, id: "aduana", cat: "mundo", name: "Fronteras y aduanas" },
    { n: 16, id: "personalidad", cat: "pj", name: "Personalidad jugable" },
    { n: 17, id: "miedo", cat: "pj", name: "Miedos concretos" },
    { n: 18, id: "ambicion", cat: "pj", name: "Ambición secreta" },
    { n: 19, id: "juramento", cat: "pj", name: "Juramentos" },
    { n: 20, id: "honor", cat: "pj", name: "Honor / culpa" },
    { n: 21, id: "suenos", cat: "pj", name: "Sueños con pistas" },
    { n: 22, id: "cartas", cat: "pj", name: "Cartas de casa" },
    { n: 23, id: "edad", cat: "pj", name: "Envejecimiento leve" },
    { n: 24, id: "mentor", cat: "pj", name: "Mentores que cambian" },
    { n: 25, id: "vinculo", cat: "pj", name: "Vínculo afectivo" },
    { n: 26, id: "diario", cat: "pj", name: "Diario del PJ" },
    { n: 27, id: "cicatriz_look", cat: "pj", name: "Cicatrices en el relato" },
    { n: 28, id: "apodo", cat: "pj", name: "Apodos" },
    { n: 29, id: "estilo", cat: "pj", name: "Estilo de pelea" },
    { n: 30, id: "secreto", cat: "pj", name: "Secreto de creación" },
    { n: 31, id: "terreno", cat: "combate", name: "Terreno interactivo" },
    { n: 32, id: "desarme", cat: "combate", name: "Desarmar" },
    { n: 33, id: "caballo", cat: "combate", name: "Combate a caballo" },
    { n: 34, id: "duelo", cat: "combate", name: "Duelos formales" },
    { n: 35, id: "grupo", cat: "combate", name: "Enemigos en pareja" },
    { n: 36, id: "moral_banda", cat: "combate", name: "Moral de banda" },
    { n: 37, id: "captura", cat: "combate", name: "Rendición / captura" },
    { n: 38, id: "oscuridad", cat: "combate", name: "Combate en oscuridad" },
    { n: 39, id: "legendaria", cat: "combate", name: "Armas legendarias" },
    { n: 40, id: "crit_unico", cat: "combate", name: "Críticos narrativos" },
    { n: 41, id: "herida", cat: "combate", name: "Heridas persistentes" },
    { n: 42, id: "parada_heroica", cat: "combate", name: "Parada espectacular" },
    { n: 43, id: "aliado", cat: "combate", name: "Aliado temporal" },
    { n: 44, id: "boss", cat: "combate", name: "Jefes con fases" },
    { n: 45, id: "huida_tactica", cat: "combate", name: "Huida táctica" },
    { n: 46, id: "listas", cat: "magia", name: "Listas de sortilegios" },
    { n: 47, id: "objeto_vivo", cat: "magia", name: "Objetos con voluntad" },
    { n: 48, id: "runas_gasto", cat: "magia", name: "Runas que se gastan" },
    { n: 49, id: "espejo", cat: "magia", name: "Visiones (Espejo)" },
    { n: 50, id: "palabra", cat: "magia", name: "Palabra de poder" },
    { n: 51, id: "corrupcion", cat: "magia", name: "Corrupción sutil" },
    { n: 52, id: "bendicion_plazo", cat: "magia", name: "Bendiciones con plazo" },
    { n: 53, id: "cancion_magia", cat: "magia", name: "Magia de canción" },
    { n: 54, id: "santuario", cat: "magia", name: "Santuarios distintos" },
    { n: 55, id: "demasiado", cat: "magia", name: "Demasiado poder" },
    { n: 56, id: "oficio", cat: "economia", name: "Oficios" },
    { n: 57, id: "escolta", cat: "economia", name: "Contratos de escolta" },
    { n: 58, id: "negro", cat: "economia", name: "Mercado negro" },
    { n: 59, id: "inflacion", cat: "economia", name: "Inflación por guerra" },
    { n: 60, id: "falsa", cat: "economia", name: "Moneda falsa" },
    { n: 61, id: "subasta", cat: "economia", name: "Subastas" },
    { n: 62, id: "cadena", cat: "economia", name: "Recompensas en cadena" },
    { n: 63, id: "refugio", cat: "economia", name: "Refugio propio" },
    { n: 64, id: "posada_mia", cat: "economia", name: "Posada adoptada" },
    { n: 65, id: "ruta", cat: "economia", name: "Rutas comerciales" },
    { n: 66, id: "impuesto", cat: "economia", name: "Impuestos" },
    { n: 67, id: "herencia_oro", cat: "economia", name: "Herencia / regalo" },
    { n: 68, id: "peso", cat: "economia", name: "Peso del inventario" },
    { n: 69, id: "arco3", cat: "narrativa", name: "Arcos de 3 actos" },
    { n: 70, id: "memoria_pnj", cat: "narrativa", name: "PNJs que recuerdan" },
    { n: 71, id: "carta_tardia", cat: "narrativa", name: "Cartas tardías" },
    { n: 72, id: "prosa_unica", cat: "narrativa", name: "Prosa única por tramo" },
    { n: 73, id: "eco", cat: "narrativa", name: "Ecos de la Tierra Media" },
    { n: 74, id: "humor", cat: "narrativa", name: "Humor vs solemnidad" },
    { n: 75, id: "margen", cat: "narrativa", name: "Notas al margen" },
    { n: 76, id: "leyenda", cat: "narrativa", name: "Leyenda mal contada" },
    { n: 77, id: "canciones", cat: "narrativa", name: "Canciones desbloqueables" },
    { n: 78, id: "capitulo", cat: "narrativa", name: "Títulos de capítulo" },
    { n: 79, id: "flashback", cat: "narrativa", name: "Flashbacks" },
    { n: 80, id: "epilogo", cat: "narrativa", name: "Epílogo" },
    { n: 81, id: "minimal", cat: "ui", name: "Modo prosa mínima" },
    { n: 82, id: "bitacora", cat: "ui", name: "Bitácora visual" },
    { n: 83, id: "niebla", cat: "ui", name: "Niebla de guerra" },
    { n: 84, id: "transicion", cat: "ui", name: "Transiciones" },
    { n: 85, id: "audio", cat: "ui", name: "Ambiente (flag)" },
    { n: 86, id: "fullscreen", cat: "ui", name: "Pantalla mesa" },
    { n: 87, id: "foes_var", cat: "ui", name: "Más variedad foe" },
    { n: 88, id: "peana_fama", cat: "ui", name: "Peana por fama" },
    { n: 89, id: "share", cat: "ui", name: "Compartir estado" },
    { n: 90, id: "dos", cat: "ui", name: "Modo dos jugadores (flag)" },
    { n: 91, id: "ngplus", cat: "meta", name: "Nueva partida +" },
    { n: 92, id: "logros", cat: "meta", name: "Logros ocultos" },
    { n: 93, id: "checklist", cat: "meta", name: "Regiones visitadas" },
    { n: 94, id: "editor", cat: "meta", name: "Notas de encuentro" },
    { n: 95, id: "maestro", cat: "meta", name: "Modo Maestro (flag)" },
    { n: 96, id: "pdf", cat: "meta", name: "Exportar crónica" },
    { n: 97, id: "calendario", cat: "meta", name: "Calendario TE" },
    { n: 98, id: "basico", cat: "meta", name: "Citas del Básico" },
    { n: 99, id: "mar", cat: "meta", name: "Final del Mar" },
    { n: 100, id: "callar", cat: "meta", name: "Saber callar" },
  ];

  const PERSONALIDADES = [
    { id: "temerario", name: "Temerario", combat: 5, avoid: -8, line: "Primero el golpe, después la duda." },
    { id: "cauto", name: "Cauto", combat: -3, avoid: 12, line: "El este espera a los apurados." },
    { id: "curioso", name: "Curioso", percep: 8, combat: 0, line: "Abrís puertas que otros dejan." },
    { id: "leal", name: "Leal", honor: 1, line: "Tu palabra pesa más que el oro." },
    { id: "sombrío", name: "Sombrío", acechar: 5, line: "Preferís la sombra a la mesa." },
  ];

  const MIEDOS = [
    { id: "tumulos", name: "Túmulos / muertos", place: "tumulos", pen: -15 },
    { id: "agua", name: "Agua profunda", skill: "nadar", pen: -12 },
    { id: "orcos", name: "Orcos", foe: "orco", pen: -10 },
    { id: "altura", name: "Alturas", skill: "trepar", pen: -12 },
    { id: "oscuridad", name: "Oscuridad total", night: true, pen: -10 },
  ];

  const AMBICIONES = [
    { id: "rivendel", name: "Llegar a Rivendel", place: "rivendel", xp: 400 },
    { id: "oro", name: "Juntar 100 oro", gold: 100, xp: 300 },
    { id: "nivel3", name: "Alcanzar nivel 3", nivel: 3, xp: 350 },
    { id: "fama", name: "Ser conocido en Bree", place: "bree", fame: 3, xp: 250 },
    { id: "sortilegio", name: "Aprender un sortilegio", spell: true, xp: 300 },
  ];

  const ESTILOS = [
    { id: "agresivo", name: "Agresivo", bo: 8, db: -5, line: "Todo al ataque." },
    { id: "defensivo", name: "Defensivo", bo: -5, db: 10, line: "Primero vivir." },
    { id: "astuto", name: "Astuto", bo: 3, finta: 10, line: "El hueco importa más que la fuerza." },
  ];

  const SECRETOS = [
    { id: "sangre", name: "Sangre que no contás", line: "Hay un nombre que no decís en voz alta." },
    { id: "deuda", name: "Deuda de sangre", line: "Alguien espera cobrarte lejos de acá." },
    { id: "robo", name: "Algo que no era tuyo", line: "Un objeto en tu pasado no tiene dueño limpio." },
    { id: "promesa", name: "Promesa rota", line: "Una palabra tuya quedó sin cumplir." },
    { id: "ninguno", name: "Sin secreto", line: "Dormís relativamente en paz." },
  ];

  const ESTACIONES = [
    { id: "primavera", name: "Primavera", energy: -1, heal: 1, line: "El mundo vuelve a creer en sí mismo." },
    { id: "verano", name: "Verano", energy: 2, heal: 0, line: "El sol cobra peaje en sudor." },
    { id: "otono", name: "Otoño", energy: 0, avoid: 3, line: "Las hojas mienten caminos." },
    { id: "invierno", name: "Invierno", energy: 3, heal: -2, line: "El frío afila todo, incluso el miedo." },
  ];

  const EVENTOS = [
    { id: "guerra", name: "Rumores de guerra en el sur", act: 10, price: 1.15, line: "Los precios suben. El este se pone nervioso." },
    { id: "peste", name: "Peste en las aldeas", disease: true, avoid: -5, line: "Cierran puertas. No estreches manos." },
    { id: "feria", name: "Feria en el camino", shop: true, xp: 40, line: "Puestos, ruido, oportunidades." },
    { id: "eclipse", name: "Día oscuro", nightAct: 20, line: "El sol se tapa. Las bestias salen temprano." },
    { id: "crecida", name: "Crecida", blockSwim: true, line: "El río come el vado." },
    { id: "migracion", name: "Migración de animales", track: true, line: "Huellas por todas partes. Carne, si sabés." },
    { id: "paz", name: "Tregua rara", act: -15, line: "Hasta el este parece distraído." },
  ];

  const SUEÑOS = [
    "Soñás un puente sin barandas. Al otro lado, alguien con tu cara.",
    "Una voz en sindarin que no entendés del todo… pero el pecho sí.",
    "Oro que se vuelve arena en la mano. Te despertás con sed.",
    "Un perro ladra tres veces. En el sueño, era un aviso.",
    "Rivendel, pero las cascadas caen hacia arriba. Te despertás sonriendo raro.",
    "Alguien dice tu nombre verdadero. No era el que usás en el camino.",
  ];

  const CAPITULOS = {
    hobbiton: "Capítulo · Humo de chimenea",
    "puertos-grises": "Capítulo · El mar a la espalda",
    "michel-delving": "Capítulo · Mathom y cuentas",
    bree: "Capítulo · El seto y el mundo",
    "posada-abandonada": "Capítulo · La casa que pide",
    "amon-sul": "Capítulo · El peñón que mira",
    fornost: "Capítulo · Piedra del Norte",
    rivendel: "Capítulo · El valle que escucha",
    "puertas-moria": "Capítulo · Khazad-dûm",
    "casa-beorn": "Capítulo · Casa larga",
    "bosque-verde": "Capítulo · Hojas y sombra",
    lothlorien: "Capítulo · Bajo mallorn",
    edoras: "Capítulo · La colina de Meduseld",
    "minas-tirith": "Capítulo · Piedra blanca",
    erebor: "Capítulo · Bajo la Montaña",
  };

  const CRIT_LINEAS = [
    "El golpe encuentra el hueco que el otro no sabía que tenía.",
    "Por un segundo el mundo es solo el filo y el grito.",
    "No es suerte: es el cuerpo recordando mejor que la cabeza.",
    "El adversario mira la herida como quien lee una sentencia.",
  ];

  const CALLAR = [
    "…",
    "El viento alcanza.",
    "No hace falta más prosa.",
    "El camino sigue sin comentario.",
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function seasonOf(day) {
    const d = ((Number(day) || 1) - 1) % 360;
    if (d < 90) return ESTACIONES[0];
    if (d < 180) return ESTACIONES[1];
    if (d < 270) return ESTACIONES[2];
    return ESTACIONES[3];
  }

  function teYearLabel(day) {
    const y = 1700 + Math.floor(((Number(day) || 1) - 1) / 360);
    const season = seasonOf(day);
    return "T.E. " + y + " · " + season.name;
  }

  function chapterFor(placeId) {
    return CAPITULOS[placeId] || null;
  }

  function rollWorldEvent(day) {
    if (Math.random() > 0.22) return null;
    const ev = pick(EVENTOS);
    return Object.assign({ day: day }, ev);
  }

  function dreamLine() {
    return pick(SUEÑOS);
  }

  function critLine() {
    return pick(CRIT_LINEAS);
  }

  function silenceLine() {
    return pick(CALLAR);
  }

  function nicknameFor(pj, placeName) {
    const base = (pj && pj.nombre) || "Viajero";
    const bits = ["el del Este", "Caminante", "Sin Posada", "de " + (placeName || "ningún lado"), "Cicatrices"];
    return base + " «" + pick(bits) + "»";
  }

  function personalBonus(pj, kind) {
    const p = PERSONALIDADES.find((x) => x.id === (pj && pj.personalidad));
    if (!p) return 0;
    if (kind === "combat") return p.combat || 0;
    if (kind === "avoid") return p.avoid || 0;
    if (kind === "percep") return p.percep || 0;
    if (kind === "acechar") return p.acechar || 0;
    return 0;
  }

  function estiloOf(pj) {
    return ESTILOS.find((x) => x.id === (pj && pj.estiloPelea)) || ESTILOS[0];
  }

  function miedoPen(pj, ctx) {
    const m = MIEDOS.find((x) => x.id === (pj && pj.miedo));
    if (!m) return 0;
    if (m.skill && ctx.skill === m.skill) return m.pen;
    if (m.foe && ctx.foe === m.foe) return m.pen;
    if (m.night && ctx.night) return m.pen;
    if (m.place && ctx.place === m.place) return m.pen;
    return 0;
  }

  function appendJournal(S, line) {
    S.journal = S.journal || [];
    S.journal.push({ day: S.day, hour: S.hour, line: line, ts: Date.now() });
    if (S.journal.length > 80) S.journal = S.journal.slice(-80);
  }

  function unlockSong(S, id) {
    S.songs = S.songs || [];
    if (S.songs.indexOf(id) < 0) S.songs.push(id);
  }

  function markAchievement(S, id) {
    S.achievements = S.achievements || [];
    if (S.achievements.indexOf(id) < 0) {
      S.achievements.push(id);
      return true;
    }
    return false;
  }

  function exportChronicle(pj, S) {
    const lines = [];
    lines.push("CRÓNICA · " + ((pj && pj.nombre) || "Viajero"));
    lines.push(teYearLabel(S.day));
    lines.push("Nivel " + (pj.nivel || 1) + " · " + (pj.px || 0) + " PX · oro " + (pj.oro || 0));
    if (pj.apodo) lines.push("Apodo: " + pj.apodo);
    if (pj.personalidad) lines.push("Personalidad: " + pj.personalidad);
    if (pj.ambicion) lines.push("Ambición: " + pj.ambicion);
    if (pj.juramento) lines.push("Juramento: " + pj.juramento);
    if (pj.secreto) lines.push("Secreto: " + pj.secreto);
    lines.push("");
    lines.push("— Diario —");
    (S.journal || []).forEach((j) => {
      lines.push("Día " + j.day + " · " + j.line);
    });
    lines.push("");
    lines.push("Visitado: " + ((S.visited || []).join(", ") || "—"));
    lines.push("Logros: " + ((S.achievements || []).join(", ") || "—"));
    return lines.join("\n");
  }

  return {
    IDEAS,
    count: IDEAS.length,
    PERSONALIDADES,
    MIEDOS,
    AMBICIONES,
    ESTILOS,
    SECRETOS,
    ESTACIONES,
    EVENTOS,
    seasonOf,
    teYearLabel,
    chapterFor,
    rollWorldEvent,
    dreamLine,
    critLine,
    silenceLine,
    nicknameFor,
    personalBonus,
    estiloOf,
    miedoPen,
    appendJournal,
    unlockSong,
    markAchievement,
    exportChronicle,
    pick,
  };
})();
