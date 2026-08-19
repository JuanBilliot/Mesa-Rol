/**
 * Tierra Media jugable: grafo de lugares, hubs, mentores, misiones.
 * Extiende CAMINO (Gran Camino) con ramas y destinos más allá de Rivendel.
 * Año de mesa: 1700 T.E. (algunos hitos posteriores se ofrecen como destinos de campaña).
 */
window.MUNDO = (function () {
  const EXTRA = [
    {
      id: "michel-delving",
      name: "Michel Delving",
      km: -40,
      x: 6, y: 48,
      terrain: "camino",
      density: "denso",
      region: "comarca",
      kind: "town",
      hub: true,
      shopTier: 1,
      image: "hobbiton.png",
      caption: "Mathom-house, colinas redondas, el Alcalde en su sitio.",
      mentor: { title: "el Alcalde", voice: "hobbit", line: "Un hobbit que ha visto el este merece otra taza — y un consejo que no cabe en un libro de cuentas." },
    },
    {
      id: "fornost",
      name: "Fornost Erain",
      km: 220,
      x: 38, y: 18,
      terrain: "despejado",
      density: "escaso",
      region: "yermo",
      kind: "ruin",
      shopTier: 0,
      image: "fornost.png",
      caption: "Antigua capital del Norte. Murallas rotas, viento en sindarin muerto.",
      sides: [{ id: "tumulos", name: "Colinas de los Túmulos (norte)" }],
    },
    {
      id: "tharbad",
      name: "Tharbad",
      km: 340,
      x: 36, y: 78,
      terrain: "camino",
      density: "moderado",
      region: "yermo",
      kind: "town",
      hub: true,
      shopTier: 2,
      image: "tharbad.png",
      caption: "Puente del Gwathló medio hundido. Almacenes, barro, mercaderes con prisa.",
      mentor: { title: "una mercader de Gondor", voice: "humano", line: "El sur paga bien a quien llega vivo. El norte solo paga historias." },
      sides: [{ id: "guarida-ladrones", name: "Almacén de contrabando" }],
    },
    {
      id: "paso-alto",
      name: "Paso Alto",
      km: 820,
      x: 72, y: 32,
      terrain: "montanoso",
      density: "deshabitado",
      region: "misty",
      kind: "pass",
      shopTier: 0,
      image: "paso-alto.png",
      caption: "Nieve, piedra, ecos que no son del viento. El paso no perdona.",
      sides: [{ id: "avanzada-orca", name: "Avanzada orca (cresta)" }],
    },
    {
      id: "casa-beorn",
      name: "Casa de Beorn",
      km: 900,
      x: 78, y: 22,
      terrain: "bosque",
      density: "escaso",
      region: "anduin",
      kind: "landmark",
      hub: true,
      shopTier: 2,
      image: "casa-beorn.png",
      caption: "Casa larga de madera, abejas, un dueño que no cabe en una silla.",
      mentor: { title: "Beorn", voice: "beornida", line: "Los orcos no merecen cama. Vos, si no mentís, sí." },
      sides: [{ id: "cueva-orcos", name: "Cueva de orcos en la colina" }],
    },
    {
      id: "puertas-moria",
      name: "Puertas de Moria",
      km: 880,
      x: 74, y: 52,
      terrain: "montanoso",
      density: "deshabitado",
      region: "misty",
      kind: "ruin",
      shopTier: 0,
      image: "puertas-moria.png",
      caption: "Lago negro. Las Puertas de Durin esperan la palabra correcta.",
    },
    {
      id: "lothlorien",
      name: "Lothlórien",
      km: 950,
      x: 80, y: 62,
      terrain: "bosque",
      density: "escaso",
      region: "lorien",
      kind: "town",
      hub: true,
      shopTier: 3,
      image: "lothlorien.png",
      caption: "Mallorn dorados. Plataformas entre las hojas. El tiempo camina distinto.",
      mentor: { title: "un señor de los Galadhrim", voice: "noldor", line: "Pocos cruzan el Nimrodel dos veces siendo los mismos." },
    },
    {
      id: "edoras",
      name: "Edoras",
      km: 1200,
      x: 58, y: 88,
      terrain: "despejado",
      density: "moderado",
      region: "rohan",
      kind: "town",
      hub: true,
      shopTier: 3,
      image: "edoras.png",
      caption: "Meduseld en la colina. Palizadas, caballos, orgullo de la Marca.",
      mentor: { title: "un mariscal de la marca", voice: "rohir", line: "La lanza no pregunta la raza. Pregunta si aguantás el galope." },
    },
    {
      id: "isengard",
      name: "Isengard",
      km: 1100,
      x: 48, y: 84,
      terrain: "montanoso",
      density: "escaso",
      region: "rohan",
      kind: "landmark",
      shopTier: 0,
      image: "isengard.png",
      caption: "Orthanc: torre negra de basalto en el anillo de Isengard. Humo que no es de fragua honesta.",
    },
    {
      id: "minas-tirith",
      name: "Minas Tirith",
      km: 1500,
      x: 70, y: 92,
      terrain: "montanoso",
      density: "denso",
      region: "gondor",
      kind: "town",
      hub: true,
      shopTier: 4,
      image: "minas-tirith.png",
      caption: "Siete círculos blancos contra Mindolluin. La Ciudadela mira al este.",
      mentor: { title: "un capitán de la Ciudadela", voice: "dunedain", line: "Gondor no olvida a quien llega con cicatrices útiles." },
    },
    {
      id: "erebor",
      name: "Erebor",
      km: 1300,
      x: 92, y: 28,
      terrain: "montanoso",
      density: "moderado",
      region: "rhovanion",
      kind: "town",
      hub: true,
      shopTier: 3,
      image: "erebor.png",
      caption: "La Montaña Solitaria. Puertas enanas talladas en la roca.",
      mentor: { title: "un señor de la Montaña", voice: "enano", line: "El oro se cuenta. El valor, también. Empecemos por lo segundo." },
    },
    {
      id: "ciudad-lago",
      name: "Ciudad del Lago",
      km: 1280,
      x: 88, y: 34,
      terrain: "camino",
      density: "denso",
      region: "rhovanion",
      kind: "town",
      hub: true,
      shopTier: 2,
      image: "ciudad-lago.png",
      caption: "Esgaroth: pilotes sobre el agua fría. Comercio y miedo viejo.",
      mentor: { title: "el Maestro del Lago", voice: "humano", line: "Aquí se sobrevive negociando. Pelear es el último contrato." },
    },
    {
      id: "fangorn",
      name: "Fangorn",
      km: 1050,
      x: 52, y: 72,
      terrain: "bosque",
      density: "deshabitado",
      region: "rohan",
      kind: "landmark",
      shopTier: 0,
      image: "lothlorien.png",
      caption: "Árboles que escuchan. El bosque no es atajo: es juicio.",
      sides: [{ id: "camino-perdido", name: "Un sendero que no está en el mapa" }],
    },
    {
      id: "abismo-helm",
      name: "Abismo de Helm",
      km: 1150,
      x: 54, y: 86,
      terrain: "montanoso",
      density: "escaso",
      region: "rohan",
      kind: "landmark",
      hub: true,
      shopTier: 2,
      image: "edoras.png",
      caption: "Cuerno profundo. Murallas contra la roca. Aqui se aguanta.",
      mentor: { title: "un guardia del Abismo", voice: "rohir", line: "El cuerno no pregunta tu raza. Pregunta si vas a aguantar hasta el alba." },
    },
    {
      id: "osgiliath",
      name: "Osgiliath",
      km: 1450,
      x: 68, y: 90,
      terrain: "camino",
      density: "escaso",
      region: "gondor",
      kind: "ruin",
      shopTier: 1,
      image: "minas-tirith.png",
      caption: "Puente roto sobre el Anduin. La ciudad partida todavía discute con la guerra.",
    },
    {
      id: "dale",
      name: "Dale",
      km: 1310,
      x: 90, y: 30,
      terrain: "camino",
      density: "moderado",
      region: "rhovanion",
      kind: "town",
      hub: true,
      shopTier: 2,
      image: "ciudad-lago.png",
      caption: "Bajo la sombra de Erebor. Mercados, arcos, memoria de dragón.",
      mentor: { title: "un mercader de Dale", voice: "humano", line: "El oro de la Montaña corre. El valor, también — si sabés pedirlo." },
    },
    {
      id: "puertos-grises",
      name: "Puertos Grises",
      km: -80,
      x: 2, y: 42,
      terrain: "camino",
      density: "moderado",
      region: "comarca",
      kind: "town",
      hub: true,
      shopTier: 2,
      image: "brandivino.png",
      caption: "El mar al oeste. Barcos élficos. Adiós que no es del todo adiós.",
      mentor: { title: "un marinero gris", voice: "noldor", line: "El oeste llama. El este enseña. Elegí qué oído usar hoy." },
    },
    {
      id: "caradhras",
      name: "Caradhras",
      km: 860,
      x: 70, y: 40,
      terrain: "montanoso",
      density: "deshabitado",
      region: "misty",
      kind: "pass",
      shopTier: 0,
      image: "paso-alto.png",
      caption: "El Cuerno Rojo. Nieve con voluntad. Peor que el Paso Alto cuando se enfada.",
    },
    {
      id: "bosque-verde",
      name: "Bosque Verde (borde)",
      km: 960,
      x: 84, y: 40,
      terrain: "bosque",
      density: "escaso",
      region: "anduin",
      kind: "town",
      hub: true,
      shopTier: 2,
      image: "lothlorien.png",
      caption: "Borde silvano del Bosque Negro. Arcos, hojas densas, una sombra al sur que no se nombra.",
      mentor: { title: "un capitán de la guardia silvana", voice: "silvano", line: "El bosque enseña a quien no grita. El sur castiga a quien ignora." },
      sides: [
        { id: "cueva-orcos", name: "Sendero hacia telarañas" },
        { id: "camino-perdido", name: "Camino que el bosque esconde" },
      ],
    },
    {
      id: "dol-guldur",
      name: "Dol Guldur (acercamiento)",
      km: 980,
      x: 82, y: 48,
      terrain: "bosque",
      density: "deshabitado",
      region: "anduin",
      kind: "ruin",
      shopTier: 0,
      image: "fornost.png",
      caption: "Colina negra al sur del Bosque Negro. El aire sabe a ojo abierto.",
    },
    {
      id: "gundabad",
      name: "Monte Gundabad",
      km: 920,
      x: 76, y: 12,
      terrain: "montanoso",
      density: "deshabitado",
      region: "misty",
      kind: "ruin",
      shopTier: 0,
      image: "paso-alto.png",
      caption: "Cuna de orcos. Humo en la nieve. Quien se acerca, ya eligió pelea.",
    },
  ];

  /** Aristas del grafo (bidireccionales al instalar). */
  const EDGES = [
    ["michel-delving", "hobbiton", 40, "Camino del Frente"],
    ["puertos-grises", "michel-delving", 45, "oeste · mar"],
    ["hobbiton", "frogmorton", 24, "este"],
    ["frogmorton", "brandivino", 40, "hacia el río"],
    ["brandivino", "bree", 129, "Gran Camino"],
    ["bree", "fornost", 90, "norte · ruinas"],
    ["bree", "tharbad", 160, "Camino Verde · sur"],
    ["bree", "posada-abandonada", 87, "este · yermo"],
    ["posada-abandonada", "amon-sul", 90, "hacia Amon Sûl"],
    ["amon-sul", "ultimo-puente", 193, "Gran Camino"],
    ["ultimo-puente", "vado-bruinen", 161, "Trollshaws"],
    ["vado-bruinen", "rivendel", 32, "valle"],
    ["rivendel", "paso-alto", 70, "Montañas Nubladas"],
    ["rivendel", "caradhras", 55, "Cuerno Rojo"],
    ["caradhras", "puertas-moria", 40, "bajada a Durin"],
    ["rivendel", "puertas-moria", 110, "hacia Khazad-dûm"],
    ["paso-alto", "casa-beorn", 85, "bajada al Anduin"],
    ["casa-beorn", "bosque-verde", 55, "este · borde silvano"],
    ["bosque-verde", "dol-guldur", 40, "sur · sombra"],
    ["bosque-verde", "ciudad-lago", 220, "noreste · largo"],
    ["casa-beorn", "dol-guldur", 90, "sur · Bosque Negro"],
    ["casa-beorn", "gundabad", 120, "norte · orcos"],
    ["casa-beorn", "ciudad-lago", 280, "noreste · largo"],
    ["ciudad-lago", "dale", 25, "hacia Dale"],
    ["dale", "erebor", 20, "Montaña Solitaria"],
    ["ciudad-lago", "erebor", 40, "hacia la Montaña"],
    ["puertas-moria", "lothlorien", 95, "sur · Nimrodel"],
    ["lothlorien", "fangorn", 140, "oeste · Entagua"],
    ["fangorn", "isengard", 70, "sur"],
    ["fangorn", "edoras", 100, "sureste"],
    ["lothlorien", "edoras", 220, "hacia la Marca"],
    ["tharbad", "isengard", 280, "sur · Gap de Rohan"],
    ["isengard", "edoras", 110, "este · llanuras"],
    ["edoras", "abismo-helm", 55, "oeste · Cuerno"],
    ["edoras", "minas-tirith", 320, "Sendero de Gondor"],
    ["minas-tirith", "osgiliath", 40, "este · Anduin"],
    ["tharbad", "minas-tirith", 400, "sur antiguo · peligroso"],
  ];

    const QUESTS = [
    { id: "q-bree-peaje", at: "bree", name: "El peaje fantasma", detail: "Averiguá quién cobra peaje falso entre Brandivino y Bree.", xp: 800, gold: 12 },
    { id: "q-bree-arco", at: "bree", name: "Postes del establo", detail: "El arquero del Póney quiere ver si sabés tensar de verdad. Tres blancos. Una lección.", xp: 600, gold: 5, skill: "bo_proyectil", skillRanks: 1 },
    { id: "q-bree-sombra", at: "bree", name: "Sin que ladre el perro", detail: "Cruzá el patio del Póney de noche sin despertar al mastín. El montaraz toma nota.", xp: 700, gold: 6, skill: "acechar", skillRanks: 1 },
    { id: "q-bree-ferny", at: "bree", name: "La sonrisa de Ferny", detail: "Bill Ferny (o su oficio) vende rutas al Yermo. Seguí el rastro sin que te vea la cara.", xp: 900, gold: 15, skill: "acechar", skillRanks: 1 },
    { id: "q-bree-carta", at: "bree", name: "Carta bajo la jarra", detail: "Butterbur tiene una carta que no sabe a quién entregar. El nombre se parece al tuyo.", xp: 1000, gold: 10 },
    { id: "q-tumulo", at: "bree", name: "Lo que guarda el túmulo", detail: "Volvé de las Quebradas con algo que no sea solo miedo.", xp: 1200, gold: 20 },
    { id: "q-moria-balin", at: "puertas-moria", name: "La losa raspada", detail: "Encontrá en Khazad-dûm una losa con nombre enano y volvé con una copia de las runas.", xp: 2200, gold: 40 },
    { id: "q-moria-salida", at: "puertas-moria", name: "Aire del Nimrodel", detail: "Cruzá Moria hasta sentir el aire de Lórien — y volvé a contarlo, o seguí.", xp: 2800, gold: 50 },
    { id: "q-yermo-posada", at: "bree", name: "La cuenta sin pagar", detail: "Investigá la posada abandonada al este. Traé una prueba de quién la usó.", xp: 1100, gold: 18 },
    { id: "q-silvano-telas", at: "bosque-verde", name: "Telas que no son de araña común", detail: "Al sur hay hilos. Cortá uno y traé muestra al capitán — vivo.", xp: 1600, gold: 22 },
    { id: "q-troll", at: "ultimo-puente", name: "La hendidura", detail: "Explorá la cueva de los trolls y volvé entero.", xp: 1500, gold: 25 },
    { id: "q-criadero", at: "ultimo-puente", name: "Más que tres", detail: "La hendidura no es el único nido. Hay un criadero adentro del bosque. Entrá y volvé con prueba.", xp: 1900, gold: 30, requiresDelve: "criadero-trolls" },
    { id: "q-guldur", at: "bosque-verde", name: "La colina que mira", detail: "Bajá a los fosos de Dol Guldur y volvé con prueba de que el trono sigue vacío — o no.", xp: 2400, gold: 40, requiresDelve: "dol-guldur" },
    { id: "q-gundabad", at: "casa-beorn", name: "Humo en la nieve", detail: "Gundabad huele a forja sucia. Beorn quiere que el capitán deje de contar cabezas.", xp: 2200, gold: 32, requiresDelve: "gundabad" },
    { id: "q-avanzada", at: "rivendel", name: "Estacas en el paso", detail: "Hay una avanzada orca en la cresta del Paso Alto. No es Moria: es un diente en el camino. Sacalo.", xp: 1800, gold: 25, requiresDelve: "avanzada-orca" },
    { id: "q-camino-p", at: "lothlorien", name: "El sendero que no está", detail: "Algo en Fangorn (o en el Bosque Negro) no figura en ningún mapa. Seguí lo raro y volvé.", xp: 2100, gold: 28, requiresDelve: "camino-perdido" },
    { id: "q-rivendel-carta", at: "rivendel", name: "Palabra para el Sur", detail: "Llevá un recado élfico hasta Lothlórien o Edoras.", xp: 2500, gold: 40 },
    { id: "q-rivendel-oido", at: "rivendel", name: "Tres capas del Bruinen", detail: "Un elfo pide que digas qué dice el río bajo la cascada, bajo la charla, bajo el viento.", xp: 900, gold: 10, skill: "percepcion", skillRanks: 1 },
    { id: "q-beorn-orcos", at: "casa-beorn", name: "Huellas de orco", detail: "Limpiá el bosque cercano de una patrulla.", xp: 2000, gold: 15 },
    { id: "q-beorn-pista", at: "casa-beorn", name: "El jabalí del arroyo", detail: "Seguí una pista hasta el agua. Beorn juzga el barro en tus botas.", xp: 800, gold: 4, skill: "rastrear", skillRanks: 1 },
    { id: "q-lorien-paso", at: "lothlorien", name: "El paso cerrado", detail: "Informá sobre el Paso Alto o las Puertas de Moria.", xp: 1800, gold: 30 },
    { id: "q-edoras-jinetes", at: "edoras", name: "Jinetes perdidos", detail: "Rastreá una patrulla que no volvió del Gap.", xp: 2200, gold: 35 },
    { id: "q-edoras-silla", at: "edoras", name: "Vuelta a la colina", detail: "Un jinete de éored presta un caballo. No te caigas. Eso es todo.", xp: 1000, gold: 8, skill: "montar", skillRanks: 1 },
    { id: "q-tirith", at: "minas-tirith", name: "Sombras en Osgiliath", detail: "La Ciudadela pide ojos al este del Anduin.", xp: 3000, gold: 50 },
    { id: "q-erebor", at: "erebor", name: "Contrato de la Montaña", detail: "Un enano paga por escolta hasta el Lago.", xp: 2000, gold: 45 },
    { id: "q-erebor-filo", at: "erebor", name: "Tres golpes al tronco", detail: "El maestro de armas marca un tronco. Filo limpio, muñeca firme.", xp: 1100, gold: 12, skill: "bo_filo", skillRanks: 1 },
  ];

  /**
   * Mercado por importancia (ST §5.11: el DJ decide qué hay).
   * Tier 1 pueblo · 2 encrucijada · 3 gran ciudad / reino · 4 capital (Minas Tirith).
   */
  const SHOP_CATALOG = [
    { id: "pan", name: "Provisiones (3 días)", cost: 4, kind: "provisiones", minTier: 1, detail: "Pan, queso, odre. +25 energía al usar en campamento." },
    { id: "pocion", name: "Bálsamo de heridas", cost: 15, kind: "curacion", heal: 15, minTier: 1, detail: "Restaura 15 PV al instante." },
    { id: "mapa", name: "Mapa de mercader", cost: 8, kind: "info", minTier: 1, detail: "Revela un rumor de ruta (XP +200)." },
    { id: "arma0", name: "Arma corriente", cost: 22, kind: "arma", bonus: 0, minTier: 1, detail: "Herrero de pueblo: acero útil, sin calidad especial." },
    { id: "flechas", name: "Haz de flechas", cost: 12, kind: "boost", boost: 3, minTier: 2, detail: "Próximo combate con proyectil: +3 temporal." },
    { id: "arma5", name: "Arma de calidad (+5)", cost: 60, kind: "arma", bonus: 5, minTier: 2, detail: "Buena forja de encrucijada: +5 al arma que elijas." },
    { id: "pocion-buena", name: "Ungüento de campaña", cost: 35, kind: "curacion", heal: 28, minTier: 3, detail: "Restaura 28 PV. Casa de curanderos o elfos." },
    { id: "flechas-elf", name: "Haz de flechas élficas", cost: 28, kind: "boost", boost: 5, minTier: 3, detail: "Próximo combate con proyectil: +5 temporal." },
    { id: "arma10", name: "Arma magistral (+10)", cost: 140, kind: "arma", bonus: 10, minTier: 3, detail: "Forja de reino (Rivendel, Lórien, Edoras, Erebor)." },
    { id: "arma15", name: "Arma de la Ciudadela (+15)", cost: 280, kind: "arma", bonus: 15, minTier: 4, detail: "Acero de Minas Tirith. Lo mejor que vende un mercado abierto." },
    { id: "cota", name: "Cota reforzada (DB +5)", cost: 90, kind: "db", db: 5, minTier: 4, detail: "Una sesión: +5 DB en el próximo combate." },
  ];

  /** Compat: lista plana (tier máximo) para código viejo. */
  const SHOP = SHOP_CATALOG.filter((g) => g.minTier <= 2);

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function install() {
    const C = window.CAMINO;
    if (!C) return;
    const already = !!C._mundo;

    const coords = {
      hobbiton: [12, 46],
      frogmorton: [18, 44],
      brandivino: [24, 42],
      bree: [34, 40],
      "posada-abandonada": [44, 38],
      "amon-sul": [52, 36],
      "ultimo-puente": [60, 34],
      "vado-bruinen": [66, 36],
      rivendel: [68, 40],
    };

    const baseTier = {
      hobbiton: 1,
      frogmorton: 1,
      brandivino: 0,
      bree: 2,
      "posada-abandonada": 0,
      "amon-sul": 0,
      "ultimo-puente": 0,
      "vado-bruinen": 0,
      rivendel: 3,
    };

    C.PLACES.forEach((p) => {
      if (coords[p.id]) {
        p.x = coords[p.id][0];
        p.y = coords[p.id][1];
      }
      if (baseTier[p.id] != null) p.shopTier = baseTier[p.id];
      if (p.id === "bree" || p.id === "hobbiton" || p.id === "rivendel" || p.id === "frogmorton") {
        p.hub = true;
      }
      if (!already) {
        if (p.id === "hobbiton") {
          p.mentor = { title: "el Thain (o su escriba)", voice: "hobbit", line: "Volvé con las botas enteras. Eso ya es victoria." };
        }
        if (p.id === "bree") {
          p.mentor = { title: "un montaraz en el Póney", voice: "dunedain", line: "El norte recuerda. El este no perdona. Elegí qué aprender hoy." };
        }
        if (p.id === "rivendel") {
          p.mentor = { title: "un señor de la Casa", voice: "noldor", line: "El valle enseña a quien escucha. El camino enseña a quien vuelve." };
        }
        if (p.id === "frogmorton") {
          p.mentor = { title: "la tabernera", voice: "hobbit", line: "La cerveza no sube de nivel. Las historias, a veces sí." };
        }
      }
      if (p.id === "rivendel") {
        p.caption = "Valle oculto del Bruinen. Cascadas, canto, techos élficos — no es una ciudad de piedra.";
      }
      p.links = p.links || [];
    });

    EXTRA.forEach((p) => {
      const existing = C.placeById(p.id);
      if (existing) {
        Object.keys(p).forEach((k) => {
          if (k !== "links") existing[k] = p[k];
        });
        existing.links = existing.links || [];
      } else {
        p.links = [];
        C.PLACES.push(p);
      }
    });

    function link(a, b, km, label) {
      const pa = C.placeById(a);
      const pb = C.placeById(b);
      if (!pa || !pb) return;
      if (!pa.links.some((l) => l.id === b)) pa.links.push({ id: b, km: km, label: label || pb.name });
      if (!pb.links.some((l) => l.id === a)) pb.links.push({ id: a, km: km, label: label || pa.name });
    }

    /* Siempre re-aplicar aristas (link es idempotente): permite expandir el mapa en updates. */
    EDGES.forEach((e) => link(e[0], e[1], e[2], e[3]));

    if (!already) {
      const ordered = C.PLACES.slice().sort((a, b) => a.km - b.km);
      for (let i = 0; i < ordered.length - 1; i++) {
        const a = ordered[i];
        const b = ordered[i + 1];
        if ((!a.links || !a.links.length) && Math.abs(b.km - a.km) < 200) {
          link(a.id, b.id, Math.abs(b.km - a.km), "camino");
        }
      }
    }

    C.bearing = function (from, to) {
      if (!from || !to) return { dir: "hacia", arrow: "→" };
      const dx = (to.x != null ? to.x : 50) - (from.x != null ? from.x : 50);
      const dy = (to.y != null ? to.y : 50) - (from.y != null ? from.y : 50);
      if (Math.abs(dx) < 1.5 && Math.abs(dy) < 1.5) return { dir: "hacia", arrow: "·" };
      let deg = Math.atan2(dy, dx) * 180 / Math.PI;
      if (deg < 0) deg += 360;
      const table = [
        { max: 22.5, dir: "este", arrow: "→" },
        { max: 67.5, dir: "sureste", arrow: "↘" },
        { max: 112.5, dir: "sur", arrow: "↓" },
        { max: 157.5, dir: "suroeste", arrow: "↙" },
        { max: 202.5, dir: "oeste", arrow: "←" },
        { max: 247.5, dir: "noroeste", arrow: "↖" },
        { max: 292.5, dir: "norte", arrow: "↑" },
        { max: 337.5, dir: "noreste", arrow: "↗" },
        { max: 360.1, dir: "este", arrow: "→" },
      ];
      for (let i = 0; i < table.length; i++) {
        if (deg <= table[i].max) return { dir: table[i].dir, arrow: table[i].arrow };
      }
      return { dir: "este", arrow: "→" };
    };

    C.routeLabel = function (from, to) {
      const b = C.bearing(from, to);
      const name = to.name || "el camino";
      if (b.dir === "hacia") return "Hacia " + name;
      return "Al " + b.dir + ", hacia " + name;
    };

    C.neighbors = function (placeId) {
      const p = C.placeById(placeId) || C.lastPlace(0);
      return (p.links || []).map((l) => {
        const dest = C.placeById(l.id);
        if (!dest) return null;
        const b = C.bearing(p, dest);
        return {
          place: dest,
          km: l.km,
          label: C.routeLabel(p, dest),
          dir: b.dir,
          arrow: b.arrow,
        };
      }).filter(Boolean);
    };

    C.currentPlace = function (state) {
      if (state && state.placeId) {
        const p = C.placeById(state.placeId);
        if (p) return p;
      }
      return C.atPlace(state && state.km != null ? state.km : 0) || C.PLACES[0];
    };

    C.QUESTS = QUESTS;
    C.SHOP = SHOP;
    C.SHOP_CATALOG = SHOP_CATALOG;
    C.shopTier = function (place) {
      if (!place) return 1;
      if (place.shopTier != null) return place.shopTier;
      if (place.hub) return 2;
      return 0;
    };
    C.shopFor = function (place) {
      const tier = C.shopTier(place);
      return SHOP_CATALOG.filter((g) => g.minTier <= tier);
    };
    C.questsAt = function (placeId) {
      return QUESTS.filter((q) => q.at === placeId);
    };
    C.mentorFor = function (place, raza) {
      if (!place || !place.mentor) return null;
      const m = Object.assign({}, place.mentor);
      if (raza === "noldor" || raza === "sindar" || raza === "silvano" || raza === "medio-elfo") {
        if (place.id === "rivendel" || place.id === "lothlorien") m.title = "un pariente de la Casa";
      }
      if (raza === "enano" && place.id === "erebor") m.title = "un primo bajo la Montaña";
      if ((raza === "hobbit") && (place.id === "hobbiton" || place.id === "michel-delving")) {
        m.title = "un tío con demasiado sentido común";
      }
      if (raza === "dunedain" && place.id === "minas-tirith") m.title = "un Capitán que conoce tu sangre";
      return m;
    };
    C.pick = pick;
    C._mundo = true;
    C._linkEdge = link;
  }

  return { install, EXTRA, EDGES, QUESTS, SHOP, SHOP_CATALOG, _linkEdge: null };
})();

if (window.CAMINO) window.MUNDO.install();
