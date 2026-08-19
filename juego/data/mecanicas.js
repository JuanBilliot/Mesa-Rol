/**
 * 50 agregados mecánicos — tablas y helpers.
 * La mesa (mesa.js) los enciende; acá vive la regla.
 */
window.MECANICAS = (function () {
  const LIST = [
    { n: 1, id: "hambre", name: "Hambre" },
    { n: 2, id: "comer", name: "Comer provisiones" },
    { n: 3, id: "sed_marcha", name: "Sed de marcha (calor)" },
    { n: 4, id: "insomnio", name: "Noches malas apiladas" },
    { n: 5, id: "antorcha", name: "Encender antorcha/aceite" },
    { n: 6, id: "capa_lluvia", name: "Capa contra la lluvia" },
    { n: 7, id: "tienda_bonus", name: "Tienda/manta mejoran descanso" },
    { n: 8, id: "explorar", name: "Explorar adelante" },
    { n: 9, id: "soborno", name: "Sobornar para evitar pelea" },
    { n: 10, id: "vendaje_combate", name: "Vendaje en combate" },
    { n: 11, id: "apuntar", name: "Apuntar (proyectil)" },
    { n: 12, id: "segundo_aliento", name: "Segundo aliento (1/día)" },
    { n: 13, id: "oracion", name: "Oración / meditar (PP)" },
    { n: 14, id: "afilar", name: "Afilar arma en campamento" },
    { n: 15, id: "hierbas", name: "Buscar hierbas" },
    { n: 16, id: "cocinar", name: "Cocinar ración" },
    { n: 17, id: "dados_posada", name: "Jugar dados en posada" },
    { n: 18, id: "comprar_rumor", name: "Comprar un rumor" },
    { n: 19, id: "guia", name: "Contratar guía" },
    { n: 20, id: "stash", name: "Guardar oro en ciudad" },
    { n: 21, id: "desgaste", name: "Desgaste del arma" },
    { n: 22, id: "reparar", name: "Reparar arma en herrero" },
    { n: 23, id: "cicatriz", name: "Cicatriz tras caer" },
    { n: 24, id: "huida_enemigo", name: "El enemigo puede huir" },
    { n: 25, id: "emboscada_pj", name: "Bonus por acechar antes" },
    { n: 26, id: "peaje", name: "Peaje en puentes/caminos" },
    { n: 27, id: "caravana", name: "Caravana mercante" },
    { n: 28, id: "atajo", name: "Hallar atajo" },
    { n: 29, id: "perro", name: "Compañero can" },
    { n: 30, id: "recompensa", name: "Cartel de recompensas" },
    { n: 31, id: "bendicion", name: "Bendición de lugar sagrado" },
    { n: 32, id: "enfermedad", name: "Enfermedad leve" },
    { n: 33, id: "curar_enf", name: "Curar enfermedad en ciudad" },
    { n: 34, id: "descanso_corto", name: "Descanso corto (1 h)" },
    { n: 35, id: "vigilia", name: "Vigilia vs fogata ruidosa" },
    { n: 36, id: "interrogar", name: "Interrogar tras victoria" },
    { n: 37, id: "grito", name: "Grito de guerra" },
    { n: 38, id: "finta", name: "Finta" },
    { n: 39, id: "nadar", name: "Cruzar a nado (atajo)" },
    { n: 40, id: "trepar", name: "Atajo por risco" },
    { n: 41, id: "cofre", name: "Abrir cofre/cerradura" },
    { n: 42, id: "trampero", name: "Desactivar trampa" },
    { n: 43, id: "rastrear_presa", name: "Rastrear presa (XP/oro)" },
    { n: 44, id: "ofrenda", name: "Ofrenda en santuario" },
    { n: 45, id: "prestamo", name: "Pedir fiado (deuda)" },
    { n: 46, id: "pagar_deuda", name: "Pagar deuda" },
    { n: 47, id: "mapa_secreto", name: "Anotar senda en mapa" },
    { n: 48, id: "morale", name: "Moral baja: −ataque enemigo" },
    { n: 49, id: "inspiracion", name: "Canción = inspiración (1 combate)" },
    { n: 50, id: "ultima_reserva", name: "Última reserva (0 energía)" },
    /* ——— 51–100: segunda oleada ——— */
    { n: 51, id: "eco_arma", name: "Eco del arma (apodo en combate)" },
    { n: 52, id: "piedra_afilar", name: "Piedra de afilar portátil" },
    { n: 53, id: "veneno_leve", name: "Veneno leve en daga (1 combate)" },
    { n: 54, id: "antidoto", name: "Antídoto de hierbas" },
    { n: 55, id: "mapa_parcial", name: "Mapa parcial (revela un hito)" },
    { n: 56, id: "señal_humo", name: "Señal de humo (llamar ayuda)" },
    { n: 57, id: "rastreo_doble", name: "Rastreo doble (bonus segunda pista)" },
    { n: 58, id: "refugio_roca", name: "Refugio bajo roca (mejor descanso)" },
    { n: 59, id: "niebla_espesa", name: "Niebla espesa (−percepción, +acechar)" },
    { n: 60, id: "viento_cruzado", name: "Viento cruzado (−proyectiles)" },
    { n: 61, id: "luna_cazador", name: "Luna de cazador (+rastrear de noche)" },
    { n: 62, id: "juramento_viaje", name: "Juramento de viaje (+moral / −si se rompe)" },
    { n: 63, id: "deuda_sangre", name: "Deuda de sangre (rival marca)" },
    { n: 64, id: "favor_posada", name: "Favor de posadero (1 noche gratis)" },
    { n: 65, id: "contrabando", name: "Contrabando menor (oro vs riesgo)" },
    { n: 66, id: "peaje_falso", name: "Detectar peaje falso" },
    { n: 67, id: "caballo_cansado", name: "Montura cansada (si hay)" },
    { n: 68, id: "herrar", name: "Herrar / cuidar montura" },
    { n: 69, id: "flecha_marca", name: "Flecha marcada (+1 disparo)" },
    { n: 70, id: "escudo_roto", name: "Escudo enemigo roto (menos BD)" },
    { n: 71, id: "grito_eco", name: "Grito que hace eco (asustar fauna)" },
    { n: 72, id: "silencio_elfico", name: "Silencio élfico (1 tramo sin encuentro)" },
    { n: 73, id: "palabra_dura", name: "Palabra dura (intimidate +)" },
    { n: 74, id: "trueque_objeto", name: "Trueque de objeto por servicio" },
    { n: 75, id: "carta_sellada", name: "Carta sellada (misión courier)" },
    { n: 76, id: "sello_roto", name: "Sello roto (consecuencia)" },
    { n: 77, id: "agua_bendita", name: "Agua de manantial (+PP leve)" },
    { n: 78, id: "runas_camino", name: "Runas en el camino (pista)" },
    { n: 79, id: "trampa_cazador", name: "Trampa de cazador (daño o aviso)" },
    { n: 80, id: "nido_cuervos", name: "Nido de cuervos (rumor aéreo)" },
    { n: 81, id: "puente_dudoso", name: "Puente dudoso (tirada o rodeo)" },
    { n: 82, id: "vado_hondo", name: "Vado más hondo de lo que parece" },
    { n: 83, id: "niebla_moria", name: "Eco de minas (−moral / +tesoro)" },
    { n: 84, id: "abeja_beorn", name: "Abeja de Beorn (curación menor)" },
    { n: 85, id: "hoja_mallorn", name: "Hoja de mallorn (talismán 1 día)" },
    { n: 86, id: "cuerno_rohan", name: "Eco de cuerno (+grito guerra)" },
    { n: 87, id: "ceniza_orthanc", name: "Ceniza de Orthanc (corrupción leve)" },
    { n: 88, id: "moneda_antigua", name: "Moneda antigua (coleccionable / oro)" },
    { n: 89, id: "dado_trucado", name: "Dado trucado en posada" },
    { n: 90, id: "apuesta_alta", name: "Apuesta alta (oro vs PX)" },
    { n: 91, id: "duelo_palabra", name: "Duelo de palabras (sin sangre)" },
    { n: 92, id: "duelo_acero", name: "Duelo formal (1 vs 1)" },
    { n: 93, id: "retirada_ordenada", name: "Retirada ordenada (−penalidad huida)" },
    { n: 94, id: "botin_compartido", name: "Botín compartido (fama + / oro −)" },
    { n: 95, id: "tumba_anonima", name: "Tumba anónima (respeto u ofrenda)" },
    { n: 96, id: "sueño_profetico", name: "Sueño profético (augurio gratis)" },
    { n: 97, id: "pesadilla", name: "Pesadilla (−energía al despertar)" },
    { n: 98, id: "estrella_guia", name: "Estrella guía (+orientación noche)" },
    { n: 99, id: "tormenta_seca", name: "Tormenta seca (polvo, −vista)" },
    { n: 100, id: "segundo_mapa", name: "Segundo mapa (atajo permanente anotado)" },
  ];

  const BOUNTIES = [
    { id: "b-rufian", foe: "rufian", name: "Rufián del camino", gold: 8, xp: 100, at: ["bree", "tharbad"] },
    { id: "b-lobo", foe: "lobo", name: "Lobo problemático", gold: 6, xp: 80, at: ["bree", "casa-beorn"] },
    { id: "b-orco", foe: "orco", name: "Orco de patrulla", gold: 18, xp: 200, at: ["rivendel", "casa-beorn", "edoras"] },
    { id: "b-troll", foe: "troll", name: "Troll de hendidura", gold: 40, xp: 400, at: ["ultimo-puente"] },
  ];

  const CARAVAN = [
    { name: "Pan de viaje", cost: 3, kind: "provisiones" },
    { name: "Vendas de arriero", cost: 9, kind: "curacion", heal: 8 },
    { name: "Haz corto de flechas", cost: 10, kind: "boost", boost: 2 },
  ];

  function hasKit(pj, kitId) {
    if (!pj || !pj.botin) return false;
    return pj.botin.some((it) => it.kitId === kitId || (it.name && it.name.toLowerCase().indexOf(kitId) >= 0));
  }

  function hasKind(pj, kind) {
    if (!pj || !pj.botin) return false;
    return pj.botin.some((it) => it.kind === kind);
  }

  function takeProvision(pj) {
    if (!pj || !pj.botin) return false;
    const idx = pj.botin.findIndex((it) => it.kind === "provisiones");
    if (idx < 0) return false;
    const it = pj.botin[idx];
    const q = Math.max(1, Number(it.qty) || 1) - 1;
    if (q <= 0) pj.botin.splice(idx, 1);
    else it.qty = q;
    return true;
  }

  function takeHealItem(pj) {
    if (!pj || !pj.botin) return null;
    const idx = pj.botin.findIndex((it) => it.heal && (it.uses == null || it.uses > 0));
    if (idx < 0) return null;
    const it = pj.botin[idx];
    if (window.ROL_FICHA && window.ROL_FICHA.consumeStack) {
      window.ROL_FICHA.consumeStack(pj, it.id);
      return it;
    }
    if (it.uses != null) {
      it.uses -= 1;
      if (it.uses <= 0) {
        const q = Math.max(1, Number(it.qty) || 1) - 1;
        if (q <= 0) pj.botin.splice(idx, 1);
        else {
          it.qty = q;
          it.uses = it.usesPer || 1;
        }
      }
    } else {
      const q = Math.max(1, Number(it.qty) || 1) - 1;
      if (q <= 0) pj.botin.splice(idx, 1);
      else it.qty = q;
    }
    return it;
  }

  function bountiesAt(placeId) {
    return BOUNTIES.filter((b) => b.at.indexOf(placeId) >= 0);
  }

  function weatherEnergyExtra(weatherId, pj) {
    let n = 0;
    if (weatherId === "lluvia" && hasKit(pj, "capa-lluvia")) n -= 3;
    if (weatherId === "helada" && (hasKit(pj, "manta") || hasKit(pj, "capa-lluvia"))) n -= 2;
    if (weatherId === "calor") n += 2;
    return n;
  }

  function campHealBonus(pj, mode) {
    // mode: normal | vigilia | ruidosa
    let mult = 1;
    if (mode === "vigilia") mult = 0.7;
    if (mode === "ruidosa") mult = 1.2;
    let flat = 0;
    if (hasKit(pj, "tienda")) flat += 2;
    if (hasKit(pj, "saco")) flat += 1;
    if (hasKit(pj, "manta")) flat += 1;
    return { mult, flat };
  }

  const TRAVEL_QUIRKS = [
    { id: "niebla_espesa", w: 8, text: "La niebla espesa. Ver cuesta; esconderse, no.", apply: (S) => { S.scoutBonus = (S.scoutBonus || 0) - 5; S.ambushBonus = (S.ambushBonus || 0) + 8; } },
    { id: "viento_cruzado", w: 6, text: "Viento cruzado. Las flechas van a discutir.", apply: (S) => { S.shotBoost = (S.shotBoost || 0) - 8; } },
    { id: "luna_cazador", w: 5, text: "Luna de cazador. El rastro brilla como culpa.", apply: (S) => { S.scoutBonus = (S.scoutBonus || 0) + 10; } },
    { id: "runas_camino", w: 5, text: "Runas viejas al borde del firme. Alguien pasó avisando.", apply: (S) => { S.rumor = true; } },
    { id: "nido_cuervos", w: 6, text: "Cuervos. Demasiados. Uno baja con un hilo de tela en el pico.", apply: (S, award) => { if (award) award(25, "cuervos"); } },
    { id: "moneda_antigua", w: 4, text: "En el barro, una moneda que no es de este siglo.", apply: (S, award, gold) => { if (gold) gold(2 + Math.floor(Math.random() * 6), "Moneda antigua"); } },
    { id: "estrella_guia", w: 5, text: "Una estrella fija. El norte, por una vez, no miente.", apply: (S) => { S.scoutBonus = (S.scoutBonus || 0) + 6; } },
    { id: "pesadilla", w: 4, text: "Al parpadear, una pesadilla corta. El cuerpo lo paga.", apply: (S) => { S.energy = Math.max(0, (S.energy || 0) - 6); } },
    { id: "sueño_profetico", w: 3, text: "Un sueño a medio camino: una puerta, una palabra, un filo.", apply: (S) => { S.omen = S.omen || { id: "sueno", name: "Sueño", hint: "Algo se acerca que ya viste dormido." }; } },
    { id: "tormenta_seca", w: 5, text: "Polvo en los dientes. El cielo amenaza sin lluvia.", apply: (S) => { S.energy = Math.max(0, (S.energy || 0) - 4); } },
    { id: "refugio_roca", w: 4, text: "Una cornisa seca. El cuerpo agradece el milagro mínimo.", apply: (S) => { S.energy = Math.min(100, (S.energy || 0) + 8); } },
    { id: "abeja_beorn", w: 2, text: "Una abeja enorme pasa sin picar. Deja olor a miel.", apply: (S) => { S.hits = Math.min(999, (S.hits || 0) + 3); } },
    { id: "hoja_mallorn", w: 2, text: "Una hoja dorada donde no debería haber mallorn.", apply: (S) => { S.blessing = (S.blessing || 0) + 1; } },
    { id: "ceniza_orthanc", w: 2, text: "Ceniza en el viento. No es de fogata honesta.", apply: (S) => { S.corruption = (S.corruption || 0) + 1; } },
    { id: "trampa_cazador", w: 5, text: "Lazo al tobillo — vacío. Alguien cazó aquí ayer.", apply: () => {} },
    { id: "puente_dudoso", w: 4, text: "Tablones dudosos. El río abajo no perdona.", apply: (S) => { S.energy = Math.max(0, (S.energy || 0) - 3); } },
    { id: "silencio_elfico", w: 2, text: "Un tramo en silencio perfecto. Ni pájaros. Ni pelea.", apply: (S) => { S.skipNextEnc = true; } },
    { id: "segundo_mapa", w: 3, text: "En un hito, un mapa rayado. Anotás el atajo.", apply: (S) => { S.secretPath = true; } },
  ];

  function rollTravelQuirk(rng) {
    const rnd = rng || Math.random;
    const total = TRAVEL_QUIRKS.reduce((n, q) => n + (q.w || 1), 0);
    let r = rnd() * total;
    for (let i = 0; i < TRAVEL_QUIRKS.length; i++) {
      r -= TRAVEL_QUIRKS[i].w || 1;
      if (r <= 0) return TRAVEL_QUIRKS[i];
    }
    return TRAVEL_QUIRKS[0];
  }

  return {
    LIST,
    count: LIST.length,
    BOUNTIES,
    CARAVAN,
    TRAVEL_QUIRKS,
    hasKit,
    hasKind,
    takeProvision,
    takeHealItem,
    bountiesAt,
    weatherEnergyExtra,
    campHealBonus,
    rollTravelQuirk,
  };
})();
