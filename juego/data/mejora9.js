/**
 * MEJORA9 — empujar la demo MERP en browser hacia nota 9+.
 * Referencias: Ironsworn (tracks/waypoints), Forbidden Lands (travel/push),
 * Solasta (desglose de tirada), MERP clásico (Master oculto + mesa viva).
 *
 * 100 mecánicas + 50 verbales (+ extras de refuerzo).
 * Lo “wired” corre en runtime; el catálogo documenta la intención.
 */
window.MEJORA9 = (function () {
  const MECHS = [];
  function m(n, id, name, tag) {
    MECHS.push({ n: n, id: id, name: name, tag: tag || "qol" });
  }

  /* ——— 001–025 Claridad / feedback (Solasta / UI de mesa) ——— */
  m(1, "desglose_tirada", "Desglose visible d100 + mods", "clarity");
  m(2, "bo_desglose", "Desglose de BO en combate", "clarity");
  m(3, "casi_exito", "Feedback de casi éxito / casi fallo", "clarity");
  m(4, "pifia_clara", "Anuncio claro de pifia con coste", "clarity");
  m(5, "crit_claro", "Anuncio claro de crítico", "clarity");
  m(6, "tip_contextual", "Tip de mesa según fase", "clarity");
  m(7, "hud_momentum", "Barra de ímpetu (momentum)", "clarity");
  m(8, "hud_amenaza", "Lectura de amenaza del adversario", "clarity");
  m(9, "hud_clima_hint", "Pista de clima en HUD", "clarity");
  m(10, "xp_barra", "Barra visual hacia el próximo nivel", "clarity");
  m(11, "save_flash", "Confirmación sutil de guardado", "clarity");
  m(12, "fase_label", "Etiqueta de fase (viaje/combate/hub)", "clarity");
  m(13, "mod_cansancio_visible", "Mostrar penalty de cansancio", "clarity");
  m(14, "mod_noche_visible", "Mostrar penalty/bonus de noche", "clarity");
  m(15, "arma_estado", "Estado del arma (desgaste) en HUD", "clarity");
  m(16, "foe_queue_ui", "Contador de enemigos restantes", "clarity");
  m(17, "loot_calidad", "Etiqueta de calidad de botín", "clarity");
  m(18, "tn_estimada", "Estimación blanda de dificultad", "clarity");
  m(19, "ultimo_log", "Última acción mecánica en log", "clarity");
  m(20, "ayuda_primera", "Ayuda la primera vez por sistema", "clarity");
  m(21, "resumen_asalto", "Resumen corto fin de asalto", "clarity");
  m(22, "comparar_bo_bd", "Comparar tu BO vs BD enemiga", "clarity");
  m(23, "energy_warn", "Aviso al cruzar umbral de energía", "clarity");
  m(24, "pv_warn", "Aviso PV bajos con tip", "clarity");
  m(25, "dice_history", "Historial corto de tiradas", "clarity");

  /* ——— 026–050 Viaje / Ironsworn waypoints ——— */
  m(26, "waypoint", "Waypoints narrativos en el tramo", "travel");
  m(27, "progreso_tramo", "Track de progreso del tramo", "travel");
  m(28, "atajo_marcado", "Atajo permanente si secretPath", "travel");
  m(29, "ritmo_consejo", "Consejo de ritmo según peligro", "travel");
  m(30, "descanso_calidad", "Calidad de descanso (mala/media/buena)", "travel");
  m(31, "vigilia_bonus", "Bonus explícito por vigilia", "travel");
  m(32, "marcha_forzada_coste", "Coste claro marcha forzada", "travel");
  m(33, "encuentro_evitado_sabor", "Sabor al evitar encuentro", "travel");
  m(34, "region_mod", "Mod de región a actividad", "travel");
  m(35, "densidad_hint", "Hint de densidad del tramo", "travel");
  m(36, "km_restantes_preciso", "Km restantes más legibles", "travel");
  m(37, "llegada_ritual", "Ritual corto al llegar a hub", "travel");
  m(38, "desvio_rico", "Desvíos marcan botín potencial", "travel");
  m(39, "clima_cambio", "Cambio de clima anunciado", "travel");
  m(40, "luna_efecto", "Efecto de fase lunar visible", "travel");
  m(41, "hambre_umbral", "Umbrales de hambre con tip", "travel");
  m(42, "sed_calor", "Sed extra en calor", "travel");
  m(43, "abrigo_helada", "Abrigo reduce helada", "travel");
  m(44, "pista_rumor_camino", "Rumor que aparece en marcha", "travel");
  m(45, "huella_interesante", "Huella = micro-encuentro", "travel");
  m(46, "cruce_rio_opcion", "Opción de vado más clara", "travel");
  m(47, "camp_site_bonus", "Bonus de buen sitio de campamento", "travel");
  m(48, "alba_bendicion", "Pequeña bendición al alba limpia", "travel");
  m(49, "noche_mala_stack", "Stack de noches malas con aviso", "travel");
  m(50, "mapa_revela", "Revelar hito al visitar", "travel");

  /* ——— 051–075 Combate (Forbidden Lands push / MERP) ——— */
  m(51, "stance_hint", "Hint de postura (agresiva/cauta)", "combat");
  m(52, "aim_neto", "Mostrar +10 neto de apuntar", "combat");
  m(53, "parry_coste", "Coste de parada en BO visible", "combat");
  m(54, "initiative_feel", "Sensación de quién lleva el asalto", "combat");
  m(55, "foe_morale", "Moral enemiga (puede romper)", "combat");
  m(56, "push_attack", "Empujar el ataque (−energía, +BO)", "combat");
  m(57, "guard_up", "Cubrir un asalto (+BD temp)", "combat");
  m(58, "disengage", "Desengancharse a distancia", "combat");
  m(59, "called_shot_hint", "Hint de zona (crítico)", "combat");
  m(60, "bleed_tick_clear", "Sangrado anunciado cada tick", "combat");
  m(61, "stun_clear", "Aturdimiento con contador", "combat");
  m(62, "weapon_swap_free", "Cambio de arma sin perder asalto (ya)", "combat");
  m(63, "missile_melee_warn", "Aviso arco en melée −20", "combat");
  m(64, "pack_focus", "En packs, foco en el activo", "combat");
  m(65, "victory_loot_bump", "Victoria: bump de botín por nivel foe", "combat");
  m(66, "flee_honour", "Huida con honor (menos culpa)", "combat");
  m(67, "last_stand", "Última resistencia a PV críticos", "combat");
  m(68, "inspire_ally", "Inspiración si hay aliado temporal", "combat");
  m(69, "taunt", "Provocar (−act enemigo)", "combat");
  m(70, "feint_clear", "Finta con feedback claro", "combat");
  m(71, "crit_chain", "Crítico da momentum", "combat");
  m(72, "miss_momentum_loss", "Fallo fuerte resta momentum", "combat");
  m(73, "armor_vs_hint", "Hint arma vs armadura", "combat");
  m(74, "end_fight_xp_scale", "PX escala con nivel foe", "combat");
  m(75, "post_fight_breath", "Aliento post-combate (+energía leve)", "combat");

  /* ——— 076–100 Economía / hub / progreso ——— */
  m(76, "precio_justo", "Precio según fama del lugar", "eco");
  m(77, "regateo_claro", "Regateo con % visible", "eco");
  m(78, "temple_odds", "Odds blandas de temple", "eco");
  m(79, "repair_preview", "Preview coste reparación", "eco");
  m(80, "quest_track", "Track de misión activa", "eco");
  m(81, "mentor_memory", "Mentor recuerda visitas", "eco");
  m(82, "inn_quality", "Calidad de posada", "eco");
  m(83, "market_stock", "Stock del mercado rotativo", "eco");
  m(84, "bounty_board", "Cartelera más clara", "eco");
  m(85, "train_cap_hint", "Tope de entrenamiento visible", "eco");
  m(86, "levelup_ready", "Banner listo para subir nivel", "eco");
  m(87, "spell_pp_warn", "Aviso PP bajos", "eco");
  m(88, "stash_interest", "Stash con nota de seguridad", "eco");
  m(89, "debt_timer", "Deuda con recordatorio", "eco");
  m(90, "fame_tiers", "Tramos de fama con beneficio", "eco");
  m(91, "journal_auto", "Diario automático de hitos", "eco");
  m(92, "achievement_ping", "Ping de logro", "eco");
  m(93, "reliquia_slot_hint", "Hint slots reliquia", "eco");
  m(94, "herencia_en_ficha", "Herencia destacada en combate", "eco");
  m(95, "compare_armas", "Comparar primaria/secundaria", "eco");
  m(96, "sell_all_soft", "Vender lote con confirmación", "eco");
  m(97, "buy_kit_bundle", "Kits de viaje en paquete", "eco");
  m(98, "rest_full_clear", "Descanso completo anuncia PV/PP", "eco");
  m(99, "session_recap", "Recap de sesión al guardar", "eco");
  m(100, "master_whisper", "Susurro del Master (regla)", "eco");

  /* ——— EXTRAS 101–120 (refuerzo nota 9+) ——— */
  m(101, "oracle_viaje", "Oráculo corto de viaje", "extra");
  m(102, "oracle_social", "Oráculo social", "extra");
  m(103, "soft_cap_inventory", "Aviso zurrón lleno", "extra");
  m(104, "combat_tutorial", "Tutorial 1er combate", "extra");
  m(105, "chest_tutorial", "Tutorial 1er cofre", "extra");
  m(106, "momentum_spend", "Gastar ímpetu (+15 una tirada)", "extra");
  m(107, "momentum_reset", "Ímpetu se gasta y baja", "extra");
  m(108, "foe_name_variety", "Epítetos de foe", "extra");
  m(109, "place_blurb_rotate", "Blurb de lugar rotativo", "extra");
  m(110, "danger_dial_feedback", "Feedback del dial de peligro", "extra");
  m(111, "open_ended_hint", "Hint tirada abierta 96+", "extra");
  m(112, "mt2_band_label", "Etiqueta banda MT-2", "extra");
  m(113, "loot_pity", "Pity: tras 3 vacíos, mejor hallazgo", "extra");
  m(114, "scar_story", "Cicatriz con línea narrativa", "extra");
  m(115, "apodo_uso", "Apodo aparece en prosa", "extra");
  m(116, "arma_epithet_uso", "Epíteto de arma en prosa", "extra");
  m(117, "weather_combat_mod", "Clima afecta combate", "extra");
  m(118, "hub_welcome_back", "Bienvenida al volver a hub", "extra");
  m(119, "death_door", "Puerta de la muerte (1 PV drama)", "extra");
  m(120, "session_seed", "Semilla de sesión (rumor del día)", "extra");

  const VERBALES = [
    /* 50 mejoras verbales — prosa de mesa más afilada */
    { n: 1, bucket: "camino", t: "El firme no pregunta adónde vas. Solo cuenta cuánto pesás." },
    { n: 2, bucket: "camino", t: "Una curva. Después otra. El este se gana a plazos." },
    { n: 3, bucket: "camino", t: "El polvo escribe tu nombre un segundo y lo borra el viento." },
    { n: 4, bucket: "encuentro", t: "No es hostilidad todavía: es aritmética de distancias." },
    { n: 5, bucket: "encuentro", t: "Alguien calcula si valés más vivo, muerto, o asustado." },
    { n: 6, bucket: "combate", t: "El primer intercambio no es odio: es información a sangre." },
    { n: 7, bucket: "combate", t: "El acero habla en monosílabos. Vos contestás igual." },
    { n: 8, bucket: "victoria", t: "Ganar no limpia el polvo. Solo cambia quién lo respira." },
    { n: 9, bucket: "victoria", t: "El silencio después del golpe es más largo que el golpe." },
    { n: 10, bucket: "hub", t: "La ciudad no te abraza: te mide el bolsillo y la cicatriz." },
    { n: 11, bucket: "hub", t: "Acá el pan tiene dueño. El miedo, también." },
    { n: 12, bucket: "camp", t: "El fuego es un pacto chico con la noche: luz a cambio de humo." },
    { n: 13, bucket: "camp", t: "Dormís a medias. La otra mitad vigila sin permiso." },
    { n: 14, bucket: "noche", t: "La oscuridad no es ausencia: es otra densididad de mundo." },
    { n: 15, bucket: "alba", t: "El alba no perdona. Solo ilumina lo que ayer dejaste a medias." },
    { n: 16, bucket: "llegada", t: "Llegar es un verbo caro. Hoy lo conjugaste." },
    { n: 17, bucket: "posada", t: "La cerveza sabe a techo y a no dormir a la intemperie." },
    { n: 18, bucket: "cofre", t: "El candado sonríe como quien sabe un secreto barato." },
    { n: 19, bucket: "trampa", t: "El mecanismo no odia: solo espera el error correcto." },
    { n: 20, bucket: "herrero", t: "El martillo no discute. El metal, a veces sí." },
    { n: 21, bucket: "mentor", t: "La enseñanza llega disfrazada de frase que duele justo." },
    { n: 22, bucket: "moria", t: "La piedra recuerda nombres que el aire ya olvidó." },
    { n: 23, bucket: "orco", t: "El chillido no es idioma: es anuncio de trabajo." },
    { n: 24, bucket: "troll", t: "Lo grande no necesita prisa. La tierra ya le hizo espacio." },
    { n: 25, bucket: "reliquia", t: "El objeto pesa más que su metal. Eso siempre es mala señal… o buena." },
    { n: 26, bucket: "herencia", t: "Lo que trajiste de casa no pide permiso para salvarte." },
    { n: 27, bucket: "cansancio", t: "El cuerpo lleva cuentas que la voluntad no firma." },
    { n: 28, bucket: "hambre", t: "El estómago habla cuando la boca ya no tiene argumentos." },
    { n: 29, bucket: "fama", t: "Tu nombre llegó antes. A veces ayuda. A veces cobra peaje." },
    { n: 30, bucket: "huida", t: "Correr no es cobardía si el mañana todavía sirve." },
    { n: 31, bucket: "critico", t: "Ahí. Justo ahí. El mundo hace un clic feo y verdadero." },
    { n: 32, bucket: "pifia", t: "Las manos traicionan. El suelo no perdona el teatro." },
    { n: 33, bucket: "apuntar", t: "La respiración se achica al tamaño de la flecha." },
    { n: 34, bucket: "parry", t: "Ceder un palmo de golpe para no ceder el cuello." },
    { n: 35, bucket: "clima", t: "El cielo pone reglas sin pedir voto." },
    { n: 36, bucket: "niebla", t: "La niebla no esconde: selecciona qué merecés ver." },
    { n: 37, bucket: "lluvia", t: "La lluvia lava el polvo y deja la duda más limpia." },
    { n: 38, bucket: "rivendel", t: "El valle no te invita: te tolera si sabés callar a tiempo." },
    { n: 39, bucket: "bree", t: "Bree es umbral. Dentro hay lámpara; fuera, el yermo practica." },
    { n: 40, bucket: "lorien", t: "El tiempo camina distinto bajo el mallorn. Vos, no del todo." },
    { n: 41, bucket: "tumulo", t: "Los muertos no duermen: esperan con joyas y paciencia." },
    { n: 42, bucket: "ladron", t: "El peaje inventado siempre tiene caja registradora." },
    { n: 43, bucket: "nivel", t: "Subir de nivel no es magia: es memoria en el músculo." },
    { n: 44, bucket: "px", t: "La experiencia no brilla. Se nota cuando el miedo llega tarde." },
    { n: 45, bucket: "master", t: "El Master ya tiró. Vos solo ves la consecuencia." },
    { n: 46, bucket: "dados", t: "Dos dados. Una verdad. Ninguna apelación." },
    { n: 47, bucket: "quieto", t: "El silencio del camino también es un encuentro: el de vos con vos." },
    { n: 48, bucket: "rival", t: "La sonrisa del rival mide el ancho del firme." },
    { n: 49, bucket: "sueño", t: "El sueño ensaya finales que el día todavía no firma." },
    { n: 50, bucket: "cierre", t: "Guardá el filo. El este no se acaba: solo cambia de página." },
  ];

  const TIPS = {
    travel: "Tip: el ritmo cambia cuánto te ven. Sigiloso = menos pelea, más tiempo.",
    combat: "Tip: apuntar da +10 neto; el cansancio se cobra después del tiro.",
    hub: "Tip: consolidá PX en ciudad. El mentor sube nivel cuando alcanzan.",
    chest: "Tip: cofre — cerradura, trampa, y solo al final destrozar (puede merma).",
    camp: "Tip: vigilia cansa menos el alma; fogata ruidosa cura más y llama más.",
    smith: "Tip: temple es intento. Fallar cuesta oro; el arma no se rompe.",
  };

  const WAYPOINTS = [
    "Un hito caído. Alguien lo enderezó mal.",
    "Cruce de sendas: una más pisada, otra más prudente.",
    "Restos de fogata fría. Carbón de ayer.",
    "Un árbol partido por rayo. El camino lo rodea hace años.",
    "Puente de un solo arco. El agua abajo lleva prisa.",
    "Peña con runas gastadas. Tres letras todavía se leen.",
    "Campo abierto de golpe. Te sentís demasiado visible.",
    "Bosquecillo que aprieta. El eco vuelve corto.",
  ];

  const ORACLE_TRAVEL = [
    "Una pista falsa. Quien la dejó quería despistar… o atraer.",
    "Ayuda mínima: agua limpia, sombra, un rato sin viento.",
    "Presagio malo: cuervos en línea hacia el este.",
    "Hallazgo chico: monedas, vendas, o una frase útil.",
    "Retraso: el firme se pudre; el cuerpo paga.",
    "Silencio raro. Demasiado perfecto para ser inocente.",
  ];

  const DICE_HIST = [];
  const SEEN_HELP = {};

  function pushHist(label, value) {
    DICE_HIST.unshift({ label: label, value: value, t: Date.now() });
    if (DICE_HIST.length > 8) DICE_HIST.pop();
  }

  function fmtMods(parts) {
    return (parts || []).filter(Boolean).join(" · ");
  }

  function rollCard(opts) {
    opts = opts || {};
    const raw = opts.raw != null ? opts.raw : opts.value;
    const total = opts.total != null ? opts.total : raw;
    const mods = fmtMods(opts.mods);
    pushHist(opts.label || "Tirada", total);
    let near = "";
    if (opts.tn != null && total != null) {
      const d = total - opts.tn;
      if (d >= 0 && d <= 5) near = "Casi justo: pasaste por un pelo.";
      else if (d < 0 && d >= -5) near = "Casi: te faltó un soplo.";
      else if (d > 20) near = "Holgado. El Master asiente sin sonreír.";
      else if (d < -20) near = "Lejos. El mundo no negoció.";
    }
    return (
      '<div class="roll-card">' +
      "<strong>" + (opts.label || "Tirada") + "</strong> · d100 " + raw +
      (mods ? " · " + mods : "") +
      (opts.total != null && opts.total !== raw ? " → <em>" + opts.total + "</em>" : "") +
      (opts.tn != null ? " vs ~" + opts.tn : "") +
      (near ? "<br/><span class='muted'>" + near + "</span>" : "") +
      "</div>"
    );
  }

  function tip(phase) {
    return TIPS[phase] || TIPS.travel;
  }

  function helpOnce(key, html) {
    if (SEEN_HELP[key]) return "";
    SEEN_HELP[key] = true;
    try {
      const raw = localStorage.getItem("rol_help9");
      const map = raw ? JSON.parse(raw) : {};
      if (map[key]) return "";
      map[key] = 1;
      localStorage.setItem("rol_help9", JSON.stringify(map));
    } catch (e) { /* ignore */ }
    return "<p class='tip9'>" + html + "</p>";
  }

  function loadHelp() {
    try {
      const raw = localStorage.getItem("rol_help9");
      const map = raw ? JSON.parse(raw) : {};
      Object.keys(map).forEach((k) => { SEEN_HELP[k] = true; });
    } catch (e) { /* ignore */ }
  }
  loadHelp();

  function verbal(bucket, chance) {
    if (chance != null && Math.random() > chance) return "";
    const pool = VERBALES.filter((v) => v.bucket === bucket);
    const arr = pool.length ? pool : VERBALES;
    const hit = arr[Math.floor(Math.random() * arr.length)];
    return hit ? "<p class='brush verb9'>" + hit.t + "</p>" : "";
  }

  function waypointLine() {
    return WAYPOINTS[Math.floor(Math.random() * WAYPOINTS.length)];
  }

  function oracleTravel() {
    return ORACLE_TRAVEL[Math.floor(Math.random() * ORACLE_TRAVEL.length)];
  }

  function threatLabel(foe) {
    if (!foe) return "";
    const n = foe.nivel || 1;
    if (n >= 5) return "Amenaza: letal";
    if (n >= 4) return "Amenaza: alta";
    if (n >= 3) return "Amenaza: seria";
    if (n >= 2) return "Amenaza: moderada";
    return "Amenaza: baja";
  }

  function lootQuality(gold, hasRel, hasW) {
    const score = (gold || 0) + (hasRel ? 40 : 0) + (hasW ? 25 : 0);
    if (score >= 80) return "Botín: excepcional";
    if (score >= 45) return "Botín: bueno";
    if (score >= 20) return "Botín: digno";
    return "Botín: escaso";
  }

  function xpBar(pj, M) {
    if (!pj || !M || !M.xpThreshold) return "";
    const n = Math.max(1, Number(pj.nivel) || 1);
    if (n >= 50) return "Referencia Gandalf Blanco superada";
    if (n >= 35) return "Espíritu en ascenso";
    const prev = M.xpThreshold(n);
    const next = M.xpThreshold(n + 1);
    const px = Number(pj.px) || 0;
    const span = Math.max(1, next - prev);
    const pct = Math.max(0, Math.min(100, Math.round(((px - prev) / span) * 100)));
    return "PX " + pct + "% → nv." + (n + 1);
  }

  function ensureMomentum(S) {
    if (S.momentum == null) S.momentum = 2;
    S.momentum = Math.max(0, Math.min(10, Number(S.momentum) || 0));
    return S.momentum;
  }

  function addMomentum(S, n, why) {
    ensureMomentum(S);
    S.momentum = Math.max(0, Math.min(10, S.momentum + (n || 0)));
    return S.momentum;
  }

  function spendMomentum(S) {
    ensureMomentum(S);
    if (S.momentum < 3) return { ok: false, bonus: 0 };
    S.momentum -= 3;
    return { ok: true, bonus: 15 };
  }

  function scaleVictoryXp(base, foe) {
    const niv = (foe && foe.nivel) || 1;
    return Math.round(base * (0.85 + niv * 0.12));
  }

  function postFightBreath(S) {
    S.energy = Math.min(100, (S.energy || 0) + 6);
  }

  function emptyStreak(S, found) {
    if (found) {
      S.emptyLoot = 0;
      return false;
    }
    S.emptyLoot = (S.emptyLoot || 0) + 1;
    return S.emptyLoot >= 3;
  }

  function weatherCombatMod(S) {
    const id = S.weather && S.weather.id;
    if (id === "niebla") return -5;
    if (id === "lluvia") return -3;
    if (id === "viento") return -4;
    if (id === "helada") return -2;
    return 0;
  }

  function sessionSeed() {
    const seeds = [
      "Rumor del día: en el este cobran peaje con sonrisa nueva.",
      "Rumor del día: alguien vio humo donde no debería haber fogata.",
      "Rumor del día: un montaraz pidió noticias de Amon Sûl.",
      "Rumor del día: en Bree hablan de un arco que no falla… mucho.",
      "Rumor del día: las puertas de Durin volvieron a soñar en voz alta.",
    ];
    return seeds[Math.floor(Math.random() * seeds.length)];
  }

  return {
    MECHS,
    VERBALES,
    mechCount: MECHS.length,
    verbCount: VERBALES.length,
    tip,
    helpOnce,
    rollCard,
    verbal,
    waypointLine,
    oracleTravel,
    threatLabel,
    lootQuality,
    xpBar,
    ensureMomentum,
    addMomentum,
    spendMomentum,
    scaleVictoryXp,
    postFightBreath,
    emptyStreak,
    weatherCombatMod,
    sessionSeed,
    diceHist: DICE_HIST,
    TIPS,
  };
})();
