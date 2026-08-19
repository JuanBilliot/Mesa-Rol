/**
 * Delves · exploración por habitaciones.
 * Tier 1 = cueva de camino · 5 = Moria / Erebor (días adentro).
 * No copia mapas al dedillo: da peso, secretos y botín según importancia.
 */
window.DELVES = (function () {
  const TIER = {
    1: { label: "menor", minR: 2, maxR: 3, danger: 0.28, gold: [4, 22], xpRoom: 25, secret: 0.3, richLoot: 0.12 },
    2: { label: "guarida", minR: 3, maxR: 5, danger: 0.38, gold: [12, 45], xpRoom: 45, secret: 0.4, richLoot: 0.22 },
    3: { label: "ruina", minR: 4, maxR: 7, danger: 0.48, gold: [25, 80], xpRoom: 70, secret: 0.5, richLoot: 0.35 },
    4: { label: "fortaleza", minR: 7, maxR: 11, danger: 0.55, gold: [40, 140], xpRoom: 100, secret: 0.55, richLoot: 0.45 },
    5: { label: "leyenda", minR: 11, maxR: 16, danger: 0.62, gold: [60, 220], xpRoom: 140, secret: 0.65, richLoot: 0.55 },
    6: { label: "apocalipsis", minR: 14, maxR: 20, danger: 0.72, gold: [90, 320], xpRoom: 200, secret: 0.72, richLoot: 0.68 },
    7: { label: "mitológico", minR: 18, maxR: 26, danger: 0.78, gold: [150, 520], xpRoom: 320, secret: 0.8, richLoot: 0.85 },
  };

  /** Plantillas fijas: grafo de salas. exit = ids; secret → sala oculta. */
  const SITES = {
    "cueva-camino": {
      tier: 1,
      title: "Cueva del camino",
      image: "cueva-tesoro.png",
      exitHint: "Volver al firme",
      foe: "lobo",
      region: "yermo",
      rooms: [
        { id: "boca", name: "Boca de piedra", prose: "El olor a humedad. El camino queda a un paso — y ya no.", exits: ["camara"] },
        { id: "camara", name: "Cámara baja", prose: "Techo que rozás con la cabeza. Huesos de conejo. Algo brilló al fondo.", exits: ["boca", "grieta"], foeChance: 0.4 },
        { id: "grieta", name: "Grieta estrecha", prose: "Casi no pasa el hombro. Más allá, un hueco que el viento no explica.", exits: ["camara"], secret: "nicho", foeChance: 0.2 },
        { id: "nicho", name: "Nicho olvidado", prose: "Alguien escondió aquí un saquito hace años. El polvo lo delata.", exits: ["grieta"], hidden: true, loot: "chest" },
      ],
    },

    "guarida-ladrones": {
      tier: 2,
      title: "Guarida de ladrones",
      image: "batalla-rufian.png",
      exitHint: "Salir al camino",
      foe: "bandido",
      region: "bree",
      rooms: [
        { id: "umbral", name: "Umbral del cobertizo", prose: "Humo de pipa barata. Dados en el suelo. Voces que se callan cuando entrás… o no hay nadie.", exits: ["sala"] },
        { id: "sala", name: "Sala de dados", prose: "Mesa coja, jarra vacía, un mapa de peajes inventados clavado con un cuchillo.", exits: ["umbral", "despensa", "patio"], foeChance: 0.55 },
        { id: "despensa", name: "Despensa / botín suelto", prose: "Pan duro, odres, un saco que suena a metal. Demasiado para gente honrada.", exits: ["sala"], loot: "gold", foeChance: 0.25 },
        { id: "patio", name: "Patio trasero", prose: "Cuerdas, un caballo nervioso, una puerta baja a un sótano.", exits: ["sala", "sotano"] },
        { id: "sotano", name: "Sótano del peaje", prose: "Candados. El cofre de la banda. Huele a óxido y a prisa.", exits: ["patio"], loot: "chest", foeChance: 0.35 },
        { id: "doble-fondo", name: "Doble fondo", prose: "Detrás de un tablón falso: monedas más limpias y una carta con nombres de Bree.", exits: ["sotano"], hidden: true, loot: "rich", secretOf: "sotano" },
      ],
    },

    "cueva-orcos": {
      tier: 2,
      title: "Cueva de orcos",
      image: "batalla-orco.png",
      exitHint: "Salir a la colina",
      foe: "orco",
      region: "misty",
      rooms: [
        { id: "boca", name: "Boca de la colina", prose: "Cuero quemado y carne dudosa. Marcas de botas anchas.", exits: ["pasillo"] },
        { id: "pasillo", name: "Pasillo grasiento", prose: "Antorchas apagadas. El techo gotea algo que no es agua.", exits: ["boca", "dormitorio", "basurero"], foeChance: 0.5 },
        { id: "dormitorio", name: "Dormitorio de patrulla", prose: "Pieles, armas torcidas, un tambor. Alguien dormía aquí hace poco.", exits: ["pasillo", "altar"], foeChance: 0.6 },
        { id: "basurero", name: "Basurero", prose: "Huesos. Un anillo de cobre. El eco de moscas.", exits: ["pasillo"], loot: "gold" },
        { id: "altar", name: "Rincón del ídolo", prose: "Una figura torpe de piedra negra. Detrás, una grieta tapa con trapos.", exits: ["dormitorio"], secret: "escondite", foeChance: 0.4 },
        { id: "escondite", name: "Escondite de la patrulla", prose: "Cofre clavado a la roca. Oro sucio de peajes y asaltos.", exits: ["altar"], hidden: true, loot: "chest" },
      ],
    },

    "cueva-trolls": {
      tier: 3,
      title: "La hendidura · guarida de trolls",
      image: "cueva-tesoro.png",
      exitHint: "Volver al Último Puente",
      foe: "troll",
      region: "trollshaws",
      rooms: [
        { id: "boca", name: "Boca de la hendidura", prose: "Piedras demasiado altas para ser hitos. Olor a carne vieja. Tres pares de huellas, ida y no tanta vuelta.", exits: ["antesala"] },
        { id: "antesala", name: "Antesala de huesos", prose: "Huesos grandes y chicos. Un zapato de hobbit, vacío. El techo está ahumado.", exits: ["boca", "sala", "despensa"], foeChance: 0.45 },
        { id: "sala", name: "Sala de los tres", prose: "Tres lechos de piedra tosca. El aire pesa. Aquí comían — y discutían el botín.", exits: ["antesala", "tesoro"], foeChance: 0.7 },
        { id: "despensa", name: "Despensa hedionda", prose: "Carne colgada. Un barril. Monedas caídas entre la paja.", exits: ["antesala"], loot: "gold" },
        { id: "tesoro", name: "Montón del botín", prose: "Como en los cuentos: oro ajeno amontonado sin orden. Y filo que no es de orco.", exits: ["sala", "grieta"], loot: "rich", foeChance: 0.3 },
        { id: "grieta", name: "Grieta tras el montón", prose: "El troll no cabe. Vos sí. Huele a metal más limpio.", exits: ["tesoro"], secret: "cripta" },
        { id: "cripta", name: "Cripta del botín fino", prose: "Espadas envueltas en trapos. Un elmo. Esto no lo gastaron en cerveza: lo temían o lo olvidaron.", exits: ["grieta"], hidden: true, loot: "legend" },
      ],
      questGoal: { rooms: ["sala", "tesoro"], minRooms: 4 },
    },

    tumulos: {
      tier: 3,
      title: "Quebradas de los Túmulos",
      image: "tumulos.png",
      exitHint: "Salir a la luz (Bree)",
      foe: "tumulario",
      region: "bree",
      rooms: [
        { id: "losa", name: "Losa entreabierta", prose: "La tierra se hincha como pechos de muertos. El viento no entra igual. Una losa pide que mires.", exits: ["camara1"] },
        { id: "camara1", name: "Cámara del anillo", prose: "Joyas de rey sin nombre. El frío no es del aire. Pasillos a izquierda y derecha — fáciles de confundir.", exits: ["losa", "camara2", "camara3"], foeChance: 0.5 },
        { id: "camara2", name: "Cámara de las lanzas", prose: "Lanzas oxidadas en círculo. El eco repite tu paso con retraso.", exits: ["camara1", "camara4", "callejón"], foeChance: 0.45 },
        { id: "camara3", name: "Cámara del trono", prose: "Un asiento de piedra. Encima, nada. Debajo, una figura que no respira y está de pie.", exits: ["camara1", "camara4"], foeChance: 0.75 },
        { id: "camara4", name: "Cruce de losas", prose: "Cuatro puertas iguales. Los hobbits se perdieron en sitios así — hasta que alguien cantó.", exits: ["camara2", "camara3", "tumba", "callejón"], foeChance: 0.4 },
        { id: "callejón", name: "Callejón sin salida", prose: "La losa se cierra un dedo detrás. El miedo es parte del diseño.", exits: ["camara2", "camara4"], foeChance: 0.55 },
        { id: "tumba", name: "Tumba del rey sin nombre", prose: "Oro antiguo. Un arma que no se forjó en Bree. El frío afloja… o finge.", exits: ["camara4"], loot: "legend", foeChance: 0.35, secret: "nicho-bom" },
        { id: "nicho-bom", name: "Nicho del canto", prose: "Una grieta por donde entra un hilo de aire dulce. Como si alguien hubiera cantado aquí hace mucho.", exits: ["tumba"], hidden: true, loot: "rich" },
      ],
      questGoal: { rooms: ["tumba", "camara4", "camara3"], minRooms: 6 },
    },

    "amon-sul": {
      tier: 4,
      title: "Ruinas de Amon Sûl",
      image: "amon-sul.png",
      exitHint: "Bajar al Gran Camino",
      foe: "bandido",
      region: "yermo",
      rooms: [
        { id: "cima", name: "Cima del peñón", prose: "El yermo se ve entero. Fogatas viejas. El viento suena a pasos que no dejan huella.", exits: ["escalera"] },
        { id: "escalera", name: "Escalera rota", prose: "Peldaños de la Atalaya. Abajo, cámaras que el reino del Norte usó y abandonó.", exits: ["cima", "sala-guardia", "almacén"] },
        { id: "sala-guardia", name: "Sala de la guardia", prose: "Escudos partidos. Un mapa del Norte quemado en un borde. Alguien vigiló el este desde aquí.", exits: ["escalera", "cripta", "mirador"], foeChance: 0.45 },
        { id: "almacén", name: "Almacén derrumbado", prose: "Toneles secos. Un rincón intacto bajo vigas.", exits: ["escalera"], loot: "gold", foeChance: 0.3 },
        { id: "mirador", name: "Mirador este", prose: "Una saetera mira el Camino. Polvo de jinetes — o de algo que quiere parecerlo.", exits: ["sala-guardia"], foeChance: 0.25 },
        { id: "cripta", name: "Cripta de la Atalaya", prose: "Nombres en sindarin muerto. Un sepulcro sellado con runas que aún pican al tacto.", exits: ["sala-guardia", "pozo"], foeChance: 0.5, secret: "camara-palantir" },
        { id: "pozo", name: "Pozo de la cisterna", prose: "Agua negra. El eco baja más de lo que el peñón debería permitir.", exits: ["cripta"], foeChance: 0.55, loot: "chest" },
        { id: "camara-palantir", name: "Cámara sellada", prose: "Vacía… o vaciada. Queda el hueco donde algo redondo y pesado descansó. El aire todavía miente.", exits: ["cripta"], hidden: true, loot: "legend" },
        { id: "sotano-bandido", name: "Sótano de bandidos", prose: "La falda del peñón: gente viva usa ruinas muertas. Dados, armas, un cofre.", exits: ["almacén"], foeChance: 0.6, loot: "chest", secretOf: "almacén", hidden: true },
      ],
    },

    isengard: {
      tier: 4,
      title: "Isengard · anillo y Orthanc",
      image: "isengard.png",
      exitHint: "Salir del anillo",
      foe: "uruk",
      region: "rohan",
      rooms: [
        { id: "puerta", name: "Puerta del anillo", prose: "Piedra negra. El círculo de Isengard no invita: mide.", exits: ["patio"] },
        { id: "patio", name: "Patio interior", prose: "Humo que no es de fragua honesta. Surcos, máquinas, el olor a árbol muerto.", exits: ["puerta", "forjas", "cuarteles", "orthanc-pie"], foeChance: 0.5 },
        { id: "forjas", name: "Forjas del anillo", prose: "Yunques. Hierro torcido. Planos de algo que no debería existir.", exits: ["patio", "almacen-armas"], foeChance: 0.55, loot: "gold" },
        { id: "cuarteles", name: "Cuarteles", prose: "Camas de piedra. Escudos con la mano blanca. Alguien contó cabezas aquí.", exits: ["patio", "pozos"], foeChance: 0.6 },
        { id: "almacen-armas", name: "Almacén de armas", prose: "Picas, arcos negros, cajas selladas.", exits: ["forjas"], loot: "chest", foeChance: 0.4 },
        { id: "pozos", name: "Pozos inferiores", prose: "El anillo tiene raíces. Abajo, agua y secretos de Saruman.", exits: ["cuarteles", "archivo"], foeChance: 0.5, secret: "camara-palantir-i" },
        { id: "orthanc-pie", name: "Pie de Orthanc", prose: "La torre de basalto sube sin permiso del cielo. Una puerta lateral, entreabierta.", exits: ["patio", "escalera-o"], foeChance: 0.35 },
        { id: "escalera-o", name: "Escalera de Orthanc", prose: "Peldaños que no perdonan el vértigo. Arriba, cámaras de estudio.", exits: ["orthanc-pie", "estudio"], foeChance: 0.4 },
        { id: "estudio", name: "Estudio del mago", prose: "Libros, cristales rotos, una mesa con mapas del Gap. El dueño no está — su voluntad, sí.", exits: ["escalera-o"], loot: "rich", foeChance: 0.3, secret: "boveda" },
        { id: "archivo", name: "Archivo húmedo", prose: "Pergaminos que huelen a moho y a poder. Nombres de Rohan subrayados.", exits: ["pozos"], loot: "gold" },
        { id: "camara-palantir-i", name: "Cámara del cristal", prose: "Un pedestal vacío. El aire vibra como si alguien mirara desde lejos.", exits: ["pozos"], hidden: true, loot: "legend" },
        { id: "boveda", name: "Bóveda tras el estudio", prose: "Oro de impuestos y de miedo. Un anillo de llaves que no son de Orthanc.", exits: ["estudio"], hidden: true, loot: "legend" },
      ],
      questGoal: { rooms: ["estudio", "patio", "forjas"], minRooms: 8 },
    },

    erebor: {
      tier: 5,
      title: "Erebor · bajo la Montaña",
      image: "erebor.png",
      exitHint: "Salir a Dale / el Lago",
      foe: "orco",
      region: "rhovanion",
      rooms: [
        { id: "puertas", name: "Puertas de la Montaña", prose: "Talladas en la roca. El eco de martillos viejos todavía discute con el silencio.", exits: ["gran-sala"] },
        { id: "gran-sala", name: "Gran sala del mercado", prose: "Columnas. Puestos vacíos o medio vivos. La Montaña no olvidó el comercio — ni el dragón.", exits: ["puertas", "forja", "viviendas", "rampa"], foeChance: 0.35 },
        { id: "forja", name: "Forjas reales", prose: "Fuego que aún late. Lingotes. Un yunque con runas de Durin.", exits: ["gran-sala", "armeria"], foeChance: 0.4, loot: "gold" },
        { id: "armeria", name: "Armería", prose: "Filos que esperan manos. El polvo no se atreve del todo.", exits: ["forja"], loot: "chest", foeChance: 0.3 },
        { id: "viviendas", name: "Barrio de las familias", prose: "Puertas redondas enanas. Juguetes de piedra. Alguien volvió a habitar — o fingió.", exits: ["gran-sala", "pozo-agua"], foeChance: 0.25 },
        { id: "pozo-agua", name: "Pozo profundo", prose: "Agua fría. Cuerdas. Un canto enano grabado en el brocal.", exits: ["viviendas"], secret: "mina-vieja" },
        { id: "rampa", name: "Rampa hacia el tesoro", prose: "La pendiente que Smaug conoció. Oro en el aire aunque no se vea.", exits: ["gran-sala", "antesala-tesoro", "galeria"], foeChance: 0.45 },
        { id: "galeria", name: "Galería de los reyes", prose: "Estatuas. Nombres. Un hueco donde faltó una joya.", exits: ["rampa", "camara-thror"], foeChance: 0.35 },
        { id: "antesala-tesoro", name: "Antesala del montón", prose: "Monedas hasta el tobillo. El eco es metálico. Más adentro, el peso de verdad.", exits: ["rampa", "sala-tesoro"], foeChance: 0.5 },
        { id: "sala-tesoro", name: "Sala del tesoro", prose: "Aunque el dragón ya no esté, la Montaña guarda capas. Oro, gemas, armas de leyenda entre la basura brillante. Bajo el montón, a veces, un hueco que el ojo no ve al primer paso.", exits: ["antesala-tesoro", "nicho-arda", "camara-dragon"], loot: "legend", foeChance: 0.4, secret: "nicho-arda", map: { x: 72, y: 42 } },
        { id: "camara-thror", name: "Cámara de Thrór", prose: "Un trono. Un secreto bajo el asiento. La línea de Durin no muere fácil.", exits: ["galeria"], loot: "rich", secret: "camara-arca", map: { x: 38, y: 28 } },
        { id: "mina-vieja", name: "Mina abandonada", prose: "Túneles anteriores al dragón. Un filón a medias. Peligro de derrumbe — y de orcos.", exits: ["pozo-agua", "galeria-profunda"], hidden: true, foeChance: 0.55, loot: "chest", map: { x: 22, y: 55 } },
        { id: "galeria-profunda", name: "Galería profunda", prose: "El techo baja. El aire huele a azufre viejo. Smaug no fue el único que durmió aquí.", exits: ["mina-vieja", "antesala-tesoro"], foeChance: 0.5, map: { x: 55, y: 55 } },
        { id: "nicho-arda", name: "Nicho bajo las monedas", prose: "Lo que el dragón no olió: un hueco con piezas élficas y un mapa a otra puerta.", exits: ["sala-tesoro"], hidden: true, loot: "legend", secretOf: "sala-tesoro", map: { x: 85, y: 35 } },
        { id: "camara-arca", name: "Cámara del Arca", prose: "Vacía de Arkenstone — llena de eco. Queda una caja menor con sellos reales.", exits: ["camara-thror"], hidden: true, loot: "legend", map: { x: 28, y: 15 } },
        { id: "camara-dragon", name: "Cámara del dragón", prose: "Escamas en la pared. Calor sin fuego. Algo joven aún cree que la Montaña es suya.", exits: ["sala-tesoro"], hidden: true, boss: "dragon-menor", foeChance: 1, loot: "legend", secretOf: "sala-tesoro", map: { x: 88, y: 12 } },
      ],
      questGoal: { rooms: ["sala-tesoro", "camara-thror"], minRooms: 8 },
    },

    moria: {
      tier: 5,
      title: "Khazad-dûm · Moria",
      image: "puertas-moria.png",
      exitHint: "Salir a las Puertas de Durin",
      exitAlt: { id: "lothlorien", label: "Buscar la salida este (Dimrill / Lórien)" },
      foe: "moria",
      region: "moria",
      rooms: [
        { id: "umbrales", name: "Umbral de Durin", prose: "El aire es más viejo que vos. El eco no es agua: es memoria de martillos. El lago queda atrás.", exits: ["pasillos", "guardia"] },
        { id: "guardia", name: "Puesto de guardia oeste", prose: "Escudos caídos. Un mensaje en khuzdul a medias. La patrulla ya no vuelve.", exits: ["umbrales", "pasillos"], foeChance: 0.4, loot: "gold" },
        { id: "pasillos", name: "Pasillos bajos", prose: "Piedra pulida por siglos de botas. Hollín fresco en una cornisa — alguien pasó hace poco.", exits: ["umbrales", "guardia", "columnas", "redhorn"], foeChance: 0.45 },
        { id: "redhorn", name: "Hacia las Redhorn Lodes", prose: "Ramal hacia las vetas del Cuerno Rojo. El aire se pone metálico.", exits: ["pasillos", "vetas"], foeChance: 0.5 },
        { id: "vetas", name: "Vetas y bóvedas", prose: "Galerías de mineral. Un carro volcado. El eco engaña la distancia.", exits: ["redhorn", "fungal"], foeChance: 0.55, loot: "gold", secret: "nicho-mithril" },
        { id: "fungal", name: "Cuevas fúngicas", prose: "Hongos pálidos. Luz que no es antorcha. El suelo cede si pisás mal.", exits: ["vetas"], foeChance: 0.4 },
        { id: "columnas", name: "Sala de las columnas", prose: "Columnas como árboles de piedra. Un esqueleto de enano abraza un hacha rota.", exits: ["pasillos", "mazarbul", "puente-corto", "forja"], foeChance: 0.4 },
        { id: "mazarbul", name: "Cámara de Mazarbul", prose: "Libros podridos. Diario en khuzdul. La última línea se corta a mitad de palabra. Una losa: Balin.", exits: ["columnas", "cripta-balin"], foeChance: 0.55, loot: "rich" },
        { id: "cripta-balin", name: "Tumba de Balin", prose: "Aquí yace Balin, hijo de Fundin, señor de Moria. El polvo pide silencio — y no lo consigue.", exits: ["mazarbul"], foeChance: 0.35, secret: "archivo-segundo" },
        { id: "forja", name: "Forja fría", prose: "Yunques sin fuego. Un lingote olvidado. El metal todavía canta si lo golpeás suave.", exits: ["columnas", "pozo"], foeChance: 0.35, loot: "chest" },
        { id: "pozo", name: "Pozo sin fondo", prose: "Del fondo sube un calor que no es de fragua. El silencio se pone demasiado atento. Tambores, lejos.", exits: ["forja", "segunda-sala"], foeChance: 0.6 },
        { id: "segunda-sala", name: "Segunda sala profunda", prose: "Runas que brillan un segundo. El camino hacia el este se estrecha sobre el abismo.", exits: ["pozo", "puente", "escalera"], foeChance: 0.5 },
        { id: "puente-corto", name: "Puente menor", prose: "Abismo estrecho. Un solo arco. Abajo, nada que quieras nombrar.", exits: ["columnas", "puente"], foeChance: 0.45 },
        { id: "puente", name: "Puente de Durin", prose: "El puente estrecho. La pelea de las historias. El este ya huele a aire distinto.", exits: ["puente-corto", "segunda-sala", "primera-sala-este"], foeChance: 0.65 },
        { id: "escalera", name: "Peldaños hacia las raíces", prose: "La Escalera sin Fin no se ve entera — solo el comienzo. Abajo, fundamentos de piedra.", exits: ["segunda-sala", "fundamentos"], foeChance: 0.5 },
        { id: "fundamentos", name: "Fundamentos de piedra", prose: "El peso de la montaña. Agua negra. Algo grande se movió tres niveles más abajo.", exits: ["escalera", "camara-balrog"], foeChance: 0.7, loot: "chest", secret: "camara-olvidada", map: { x: 48, y: 18 } },
        { id: "camara-balrog", name: "Cámara del Balrog", prose: "Calor que no viene de antorcha. Cuernos de sombra. Durin despertó algo — o algo despertó a Durin. Esto no es un sirviente: es señor de fuego antiguo.", exits: ["fundamentos"], boss: "balrog-lord", foeChance: 1, loot: "legend", map: { x: 38, y: 8 } },
        { id: "primera-sala-este", name: "Primera sala del este", prose: "Luz lejana. El Dimrill no se ve — se intuye. Khazad-dûm no suelta fácil.", exits: ["puente"], loot: "gold", exitEast: true, map: { x: 92, y: 48 } },
        { id: "nicho-mithril", name: "Nicho de mithril", prose: "Un hilo de metal que no es plata. Los enanos matarían por menos — vos hallaste un resto.", exits: ["vetas"], hidden: true, loot: "legend", map: { x: 18, y: 38 } },
        { id: "archivo-segundo", name: "Archivo tras la losa", prose: "Mapas de salas que ya no existen. Una nota: «Salida sur — Nimrodel».", exits: ["cripta-balin"], hidden: true, loot: "rich", map: { x: 68, y: 42 } },
        { id: "camara-olvidada", name: "Cámara olvidada", prose: "Anterior a Durin. Sellos que no se leen. El oro aquí es secundario: el secreto, no.", exits: ["fundamentos"], hidden: true, loot: "legend", map: { x: 58, y: 10 } },
      ],
      /** Salas clave para cerrar misiones de Moria. */
      questGoal: { rooms: ["mazarbul", "puente", "primera-sala-este"], minRooms: 8 },
    },

    "mordor-interior": {
      tier: 5,
      title: "Mordor · túneles bajo Morgul",
      image: "fornost.png",
      exitHint: "Salir a Ithilien",
      foe: "orco-mordor",
      region: "mordor",
      rooms: [
        { id: "puente-morgul", name: "Puente envenenado", prose: "Agua que no refleja estrellas. El olor a flores podridas. Minas Morgul respira arriba.", exits: ["callejon", "cisterna"], foeChance: 0.5, map: { x: 12, y: 82 } },
        { id: "callejon", name: "Callejón de la Ciudad Muerta", prose: "Ventanas sin luz. Pasos que no son los tuyos — pero tampoco los de un orco común.", exits: ["puente-morgul", "plaza", "torre"], foeChance: 0.55, map: { x: 28, y: 70 } },
        { id: "cisterna", name: "Cisterna negra", prose: "El agua pesa. Algo nadó aquí hace siglos.", exits: ["puente-morgul", "tunel"], foeChance: 0.45, loot: "gold", map: { x: 8, y: 58 } },
        { id: "plaza", name: "Plaza del miedo", prose: "Estatuas sin rostro. El silencio es una sentencia.", exits: ["callejon", "trono-vacio", "armeria-m"], foeChance: 0.6, map: { x: 42, y: 58 } },
        { id: "torre", name: "Torre de vigilancia", prose: "Un ojo pintado en la pared. Todavía mira.", exits: ["callejon"], foeChance: 0.5, map: { x: 38, y: 78 } },
        { id: "armeria-m", name: "Armería de Morgul", prose: "Filos negros. Escudos con la mano pálida.", exits: ["plaza"], loot: "chest", foeChance: 0.4, map: { x: 55, y: 48 } },
        { id: "trono-vacio", name: "Trono del Rey Brujo", prose: "Vacío. Pero el vacío también gobierna.", exits: ["plaza", "tunel"], foeChance: 0.65, loot: "rich", map: { x: 62, y: 38 } },
        { id: "tunel", name: "Túnel hacia Morannon", prose: "El aire se pone seco. Hierro. Marcha.", exits: ["cisterna", "trono-vacio", "antes-morannon", "camara-ojo"], foeChance: 0.55, map: { x: 48, y: 28 } },
        { id: "antes-morannon", name: "Antesala de Morannon", prose: "Runas de advertencia en lenguas muertas. La Puerta Negra queda cerca.", exits: ["tunel"], loot: "gold", exitEast: true, map: { x: 78, y: 22 } },
        { id: "camara-ojo", name: "Cámara del Ojo", prose: "No es Barad-dûr — pero algo aquí mira como si lo fuera.", exits: ["tunel"], hidden: true, boss: "numenoreano-negro", foeChance: 1, loot: "legend", secretOf: "tunel", map: { x: 35, y: 12 } },
      ],
      questGoal: { rooms: ["trono-vacio", "antes-morannon"], minRooms: 6 },
    },

    "barad-dur": {
      tier: 6,
      title: "Barad-dûr · la Torre Oscura",
      image: "fornost.png",
      exitHint: "Salir a la sombra de Mordor",
      foe: "orco-mordor",
      region: "mordor",
      rooms: [
        { id: "puerta-torre", name: "Puerta de hierro de la Torre", prose: "No es Morannon — es peor. Las runas queman la vista. El Ojo no parpadea; parpadeás vos.", exits: ["patio-orcos", "escalera-negra"], foeChance: 0.65, map: { x: 10, y: 82 } },
        { id: "patio-orcos", name: "Patio de los orcos de guardia", prose: "Mil soldados podrían formar acá sin tocarse. Los que hay no te miran: te miden.", exits: ["puerta-torre", "forja-barad", "ascenso-1"], foeChance: 0.7, map: { x: 28, y: 68 } },
        { id: "forja-barad", name: "Forja bajo la Torre", prose: "Hierro negro, runas de mando, espadas que nunca vieron sol. El calor no es de horno común.", exits: ["patio-orcos"], foeChance: 0.55, loot: "chest", map: { x: 18, y: 52 } },
        { id: "ascenso-1", name: "Primer ascenso", prose: "Escalones sin fin. Cada peldaño es una promesa de caída. Arriba, algo respira.", exits: ["patio-orcos", "galeria-ojos", "ascenso-2"], foeChance: 0.6, map: { x: 42, y: 58 } },
        { id: "galeria-ojos", name: "Galería de los ojos", prose: "Paredes con pupilas pintadas. Todas miran al mismo sitio: vos.", exits: ["ascenso-1"], foeChance: 0.5, loot: "gold", map: { x: 55, y: 72 } },
        { id: "ascenso-2", name: "Segundo ascenso · calle de fuego", prose: "El aire sabe a azufre. Las antorchas no iluminan: queman sombra.", exits: ["ascenso-1", "sala-teniente", "ascenso-3"], foeChance: 0.65, map: { x: 48, y: 42 } },
        { id: "sala-teniente", name: "Sala del Teniente", prose: "Armadura negra sin rostro. Una voz que no pregunta permiso. Barad-dûr no deja pasar a cualquiera.", exits: ["ascenso-2"], boss: "teniente-barad", foeChance: 1, loot: "rich", map: { x: 62, y: 38 } },
        { id: "ascenso-3", name: "Tercer ascenso · cerca del trono", prose: "El silencio pesa más que el hierro. Los ecos llegan antes que los pasos.", exits: ["ascenso-2", "atrio-ojo", "trono-sombra"], foeChance: 0.68, map: { x: 38, y: 28 } },
        { id: "atrio-ojo", name: "Atrio del Ojo", prose: "Un círculo de fuego pálido. No es el Anillo — es la costumbre del Anillo.", exits: ["ascenso-3"], foeChance: 0.55, loot: "legend", secret: "camara-anillo", map: { x: 22, y: 18 } },
        { id: "camara-anillo", name: "Cámara del Anillo perdido", prose: "No está el Anillo. Está el hueco que dejó. El metal que queda mira como si recordara.", exits: ["atrio-ojo"], hidden: true, loot: "legend", map: { x: 12, y: 8 } },
        { id: "trono-sombra", name: "Trono de la Sombra", prose: "Sauron no está — pero la Torre sí. Algo se levanta del trono vacío como si el vacío tuviera brazos.", exits: ["ascenso-3"], boss: "sauron-sombra", foeChance: 1, loot: "legend", map: { x: 58, y: 12 } },
      ],
      questGoal: { rooms: ["sala-teniente", "trono-sombra"], minRooms: 8 },
    },

    gondolin: {
      tier: 6,
      title: "Gondolin · Amon Gwareth",
      image: "rivendel.png",
      exitHint: "Volver a la ciudad oculta",
      foe: "espia-gondolin",
      region: "gondolin",
      rooms: [
        { id: "puerta-oculta", name: "Puerta oculta del firme", prose: "Piedra que no parece puerta hasta que la mirás bien. La luz blanca filtra desde adentro — invitación y juicio.", exits: ["rampa-1", "vestibulo"], foeChance: 0.35, map: { x: 12, y: 82 } },
        { id: "vestibulo", name: "Vestíbulo de cristal", prose: "Columnas como hielo vivo. Ecos de pasos que no son los tuyos.", exits: ["puerta-oculta", "plaza-king", "circulo-m"], foeChance: 0.4, map: { x: 22, y: 68 } },
        { id: "rampa-1", name: "Rampa hacia la meseta", prose: "Subís hacia Amon Gwareth. El cielo cerrado de Gondolin no es cielo: es techo de magia.", exits: ["puerta-oculta", "plaza-king", "forja-turgon", "tunel-orco"], foeChance: 0.45, map: { x: 35, y: 72 } },
        { id: "circulo-m", name: "Círculo de los músicos", prose: "Acústica imposible. Las canciones de Gondolin aún vibran en la piedra.", exits: ["vestibulo", "plaza-king"], foeChance: 0.25, loot: "gold", map: { x: 18, y: 58 } },
        { id: "plaza-king", name: "Plaza del Rey", prose: "Fuentes. Estatuas de los Valar. Turgon gobierna acá — la paz es real, pero vigilada.", exits: ["vestibulo", "rampa-1", "torre-iglam", "archivo-g", "gran-puerta"], foeChance: 0.3, secret: "salon-glorfindel", map: { x: 48, y: 55 } },
        { id: "gran-puerta", name: "Gran Puerta del Este", prose: "Runas de protección. Afuera, la guerra — adentro, la promesa de que no entrará.", exits: ["plaza-king", "tunel-orco"], foeChance: 0.5, map: { x: 62, y: 48 } },
        { id: "forja-turgon", name: "Forja real de Gondolin", prose: "Fuego blanco. Acero que no se oxida. Los maestros no hablan mientras forjan.", exits: ["rampa-1", "camara-eagles", "camara-glam"], foeChance: 0.35, loot: "gold", map: { x: 28, y: 48 } },
        { id: "torre-iglam", name: "Torre de Idril", prose: "Ventanas altas. Jardines imposibles en la roca. Alguien vigila el este desde acá.", exits: ["plaza-king", "pasaje-secreto", "cisterna-g"], foeChance: 0.25, secret: "camara-artanis", map: { x: 72, y: 58 } },
        { id: "cisterna-g", name: "Cisterna de Amon Gwareth", prose: "Agua pura. También rutas que no figuran en los mapas públicos.", exits: ["torre-iglam", "pasaje-secreto"], foeChance: 0.3, map: { x: 78, y: 42 } },
        { id: "archivo-g", name: "Archivo de los loremasters", prose: "Mapas de Beleriand antes de la guerra. Un pergamino marca brechas que no deberían existir.", exits: ["plaza-king", "cripta-traitor"], foeChance: 0.3, loot: "rich", secret: "cripta-traitor", map: { x: 55, y: 42 } },
        { id: "camara-eagles", name: "Nido de las Águilas", prose: "Plumas como espadas. Thorondor no está — pero su gente recuerda.", exits: ["forja-turgon"], foeChance: 0.2, loot: "chest", map: { x: 18, y: 32 } },
        { id: "camara-glam", name: "Cámara de las hojas antiguas", prose: "Armas sin dueño que aún recuerdan la Primera Edad. No todas son para vos — pero brillan.", exits: ["forja-turgon"], hidden: true, loot: "legend", secretOf: "forja-turgon", map: { x: 8, y: 22 } },
        { id: "tunel-orco", name: "Túnel bajo la meseta", prose: "Morgoth lleva tiempo cavando hacia la ciudad oculta. El polvo es reciente.", exits: ["rampa-1", "gran-puerta", "pasaje-secreto"], foeChance: 0.65, map: { x: 42, y: 38 } },
        { id: "pasaje-secreto", name: "Pasaje de la traición", prose: "Demasiado limpio. Demasiado reciente. Maeglin no fue el único que conoció salidas.", exits: ["torre-iglam", "cisterna-g", "tunel-orco", "cripta-traitor"], foeChance: 0.55, map: { x: 68, y: 32 } },
        { id: "cripta-traitor", name: "Cripta del espía", prose: "Mapas hacia afuera. Dagas élficas sin dueño. La traición se guarda en frío.", exits: ["archivo-g", "pasaje-secreto"], hidden: true, boss: "espia-gondolin", foeChance: 1, loot: "legend", map: { x: 58, y: 12 } },
        { id: "camara-artanis", name: "Cámara de Artanis", prose: "Plata y oro en el cabello. Aún no es reina — ya ve demasiado. Hoy mide si confía.", exits: ["torre-iglam"], hidden: true, boss: "galadriel-joven", foeChance: 1, loot: "legend", secretOf: "torre-iglam", map: { x: 82, y: 28 } },
        { id: "salon-glorfindel", name: "Salón del Señor dorado", prose: "Capa blanca. Espada sin presumir. Glorfindel ya cayó una vez — no piensa repetirlo.", exits: ["plaza-king"], hidden: true, boss: "glorfindel-valar", foeChance: 1, loot: "legend", secretOf: "plaza-king", map: { x: 72, y: 18 } },
      ],
      questGoal: { rooms: ["plaza-king", "gran-puerta", "cripta-traitor", "salon-glorfindel"], minRooms: 10 },
    },

    menegroth: {
      tier: 5,
      title: "Menegroth · las Mil Cavernas",
      image: "lothlorien.png",
      exitHint: "Volver a Doriath",
      foe: "guardian-doriath",
      region: "doriath",
      rooms: [
        { id: "entrada-m", name: "Entrada bajo el río", prose: "El Sirion entra en la roca. La luz de Melian filtra como miel en el agua.", exits: ["galeria-1", "muelle"], foeChance: 0.3, map: { x: 15, y: 78 } },
        { id: "muelle", name: "Muelle subterráneo", prose: "Barcas élficas atadas. El agua negro-verde no hace ruido.", exits: ["entrada-m", "salon-thingol"], foeChance: 0.25, map: { x: 8, y: 62 } },
        { id: "galeria-1", name: "Galería de los pilares", prose: "Columnas como árboles de piedra. Thingol mandó tallar el bosque adentro.", exits: ["entrada-m", "salon-thingol", "telar-melian"], foeChance: 0.4, map: { x: 32, y: 65 } },
        { id: "telar-melian", name: "Telar de Melian", prose: "Hilos que no se ven bien. La Girdle se teje acá — o se repara.", exits: ["galeria-1", "jardin-sub"], foeChance: 0.35, map: { x: 48, y: 72 } },
        { id: "salon-thingol", name: "Salón de Thingol", prose: "Trono de roble y plata. El rey no está — la autoridad, sí.", exits: ["muelle", "galeria-1", "armeria-d", "grieta-a"], foeChance: 0.45, loot: "gold", map: { x: 42, y: 48 } },
        { id: "armeria-d", name: "Armería de los march-wardens", prose: "Arcos de Doriath. Filos que cantaron antes de la guerra.", exits: ["salon-thingol"], foeChance: 0.4, loot: "chest", map: { x: 58, y: 42 } },
        { id: "jardin-sub", name: "Jardín bajo tierra", prose: "Luz sin sol. Flores que no deberían crecer acá — crecen.", exits: ["telar-melian"], foeChance: 0.2, map: { x: 62, y: 68 } },
        { id: "grieta-a", name: "Grieta de la Telaraña", prose: "La Girdle falló un instante — o algo la mordió. Telas negras.", exits: ["salon-thingol", "nido-ungol"], foeChance: 0.6, secret: "nido-ungol", map: { x: 28, y: 32 } },
        { id: "nido-ungol", name: "Nido de la Madre Telaraña", prose: "Patas como pilares. Hambre heredada de Ungoliant — la hija mayor no distingue elfo de orco.", exits: ["grieta-a"], hidden: true, boss: "arana-madre", foeChance: 1, loot: "legend", secret: "fosa-void", map: { x: 18, y: 18 } },
        { id: "fosa-void", name: "Fosa de la hija del Vacío", prose: "Devora luz. El veneno no es lo peor — lo peor es el hambre que no termina.", exits: ["nido-ungol"], hidden: true, boss: "ungoliant-hija", foeChance: 1, loot: "legend", secretOf: "nido-ungol", map: { x: 8, y: 8 } },
        { id: "camara-caida", name: "Cámara del guardián caído", prose: "Armadura élfica sin luz. Sirvió al rey — ya no.", exits: ["armeria-d"], hidden: true, boss: "guardian-doriath", foeChance: 1, loot: "rich", secretOf: "armeria-d", map: { x: 72, y: 22 } },
      ],
      questGoal: { rooms: ["salon-thingol", "nido-ungol"], minRooms: 7 },
    },

    nargothrond: {
      tier: 5,
      title: "Nargothrond · cavernas del Narog",
      image: "lothlorien.png",
      exitHint: "Volver al Narog",
      foe: "orco-angband",
      region: "nargothrond",
      rooms: [
        { id: "boca-narog", name: "Boca sobre el río", prose: "El Narog ruge abajo. La entrada es bella — Finrod no construyó fealdad.", exits: ["puente-finrod", "galeria-n"], foeChance: 0.35, map: { x: 14, y: 80 } },
        { id: "puente-finrod", name: "Puente de Finrod", prose: "Arco sin soporte visible. Magia y piedra. Al otro lado, la ciudad verdadera.", exits: ["boca-narog", "plaza-n", "brecha-o"], foeChance: 0.4, map: { x: 32, y: 68 } },
        { id: "galeria-n", name: "Galería de los enanos", prose: "Finrod pagó con joyas. Los enanos de Nogrod dejaron marcas — algunas amables.", exits: ["boca-narog", "tesoro-n"], foeChance: 0.35, loot: "gold", map: { x: 22, y: 52 } },
        { id: "plaza-n", name: "Plaza de Orodreth", prose: "Fuentes. Música lejana. La guerra llega por túneles, no por la puerta principal.", exits: ["puente-finrod", "sala-consejo", "brecha-o"], foeChance: 0.45, map: { x: 48, y: 55 } },
        { id: "sala-consejo", name: "Sala del consejo", prose: "Mapas de Angband. Flechas rojas en rutas que ya no son seguras.", exits: ["plaza-n", "armeria-n"], foeChance: 0.3, map: { x: 62, y: 48 } },
        { id: "armeria-n", name: "Armería del Narog", prose: "Espadas élficas en filas. Algunas faltan — ya están en manos de los muertos.", exits: ["sala-consejo"], loot: "chest", foeChance: 0.35, map: { x: 75, y: 38 } },
        { id: "brecha-o", name: "Brecha orca", prose: "Túnel nuevo. Olores de Angband. Glaurung no está lejos — sus sirvientes sí.", exits: ["puente-finrod", "plaza-n", "foso-g"], foeChance: 0.65, map: { x: 38, y: 35 } },
        { id: "foso-g", name: "Foso de guardia", prose: "Orcos de Thangorodrim prueban la paciencia de Nargothrond.", exits: ["brecha-o", "camara-capt", "sala-glaurung"], foeChance: 0.7, secret: "sala-glaurung", map: { x: 52, y: 22 } },
        { id: "camara-capt", name: "Cámara del capitán orco", prose: "Un orco con corona de hierro torcido. Cree que la caverna ya es suya.", exits: ["foso-g"], boss: "orco-angband", foeChance: 1, loot: "rich", map: { x: 68, y: 12 } },
        { id: "sala-glaurung", name: "Sala del Padre de Dragones", prose: "Escamas sin alas. Ojos que mandan antes que el aliento. Glaurung prueba la ciudad — y a vos.", exits: ["foso-g"], hidden: true, boss: "dragon-glaurung", foeChance: 1, loot: "legend", secretOf: "foso-g", map: { x: 78, y: 8 } },
        { id: "tesoro-n", name: "Tesoro de Finrod", prose: "Joyas que no son botín: son memoria. Una gema menor aún brilla.", exits: ["galeria-n"], hidden: true, loot: "legend", secretOf: "galeria-n", map: { x: 12, y: 28 } },
      ],
      questGoal: { rooms: ["plaza-n", "camara-capt", "sala-glaurung"], minRooms: 7 },
    },

    angband: {
      tier: 7,
      title: "Angband · fosos de Thangorodrim",
      image: "fornost.png",
      exitHint: "Salir antes de que te cierre la montaña",
      foe: "orco-angband",
      region: "angband",
      rooms: [
        { id: "porton-h", name: "Portón de hierro negro", prose: "Runas que queman la vista. Morgoth no recibe visitas — pero sus fosos sí tragan curiosos.", exits: ["patio-forja", "escalera-p", "armeria-a"], foeChance: 0.7, map: { x: 10, y: 85 } },
        { id: "escalera-p", name: "Escalera de los esclavos", prose: "Peldaños infinitos hacia abajo. El aire pesa antes que el cuerpo.", exits: ["porton-h", "tunel-esclavos"], foeChance: 0.65, map: { x: 22, y: 78 } },
        { id: "patio-forja", name: "Patio de forjas de guerra", prose: "Martillos sin pausa. Orcos que nunca vieron sol.", exits: ["porton-h", "celdas-e", "rampa-d", "fosa-warg"], foeChance: 0.75, map: { x: 28, y: 72 } },
        { id: "fosa-warg", name: "Fosa de huargos", prose: "Jaulas enormes. Uñas que arañan piedra. El hambre es el oficio acá.", exits: ["patio-forja"], foeChance: 0.6, loot: "chest", map: { x: 38, y: 82 } },
        { id: "celdas-e", name: "Celdas de esclavos", prose: "Cadenas. Nombres rascados. Algunos aún respiran.", exits: ["patio-forja", "tunel-esclavos"], foeChance: 0.55, loot: "gold", map: { x: 18, y: 58 } },
        { id: "tunel-esclavos", name: "Túnel de los prisioneros", prose: "Rutas que solo conocen los que ya no tienen nombre.", exits: ["escalera-p", "celdas-e", "biblioteca-m"], foeChance: 0.58, map: { x: 32, y: 52 } },
        { id: "biblioteca-m", name: "Biblioteca maldita", prose: "Tomos que queman dedos. Conocimiento que Morgoth guarda para torcer.", exits: ["tunel-esclavos"], foeChance: 0.45, loot: "rich", secret: "armeria-a", map: { x: 15, y: 42 } },
        { id: "rampa-d", name: "Rampa hacia los pozos", prose: "El calor sube desde abajo. No es solo forja.", exits: ["patio-forja", "criadero-d", "sala-maiar", "puente-i"], foeChance: 0.68, map: { x: 42, y: 62 } },
        { id: "puente-i", name: "Puente sobre el vacío", prose: "Un arco de hierro sobre foso sin fondo visible. El equilibrio es fe.", exits: ["rampa-d", "trono-m"], foeChance: 0.55, map: { x: 55, y: 55 } },
        { id: "criadero-d", name: "Criadero de dragones", prose: "Huevos como rocas calientes. Un joven aún cree que la montaña es su madre.", exits: ["rampa-d", "foso-lava"], foeChance: 0.6, map: { x: 55, y: 48 } },
        { id: "foso-lava", name: "Foso de lava", prose: "El suelo cede si pisás mal. Aliento caliente sin boca visible.", exits: ["criadero-d", "trono-m", "camara-balrog"], foeChance: 0.72, map: { x: 68, y: 38 } },
        { id: "camara-balrog", name: "Cámara del fuego antiguo", prose: "No es el Balrog de Moria — es Gothmog. Alas de sombra. Látigo de fuego. Thangorodrim no envía sirvientes comunes.", exits: ["foso-lava"], boss: "balrog-lord", foeChance: 1, loot: "legend", map: { x: 48, y: 28 } },
        { id: "sala-maiar", name: "Sala del Maiar caído", prose: "Gracia sin luz. Poder viejo torcido. En la Primera Edad esto no era rareza.", exits: ["rampa-d"], boss: "maiar-corrupto", foeChance: 1, loot: "rich", map: { x: 32, y: 38 } },
        { id: "trono-m", name: "Antesala del trono de Morgoth", prose: "No llegás al trono — nadie llega. Glaurung guarda lo que queda cerca: mentira con escamas.", exits: ["foso-lava", "puente-i"], boss: "dragon-glaurung", foeChance: 1, loot: "legend", map: { x: 78, y: 18 } },
        { id: "armeria-a", name: "Armería de Thangorodrim", prose: "Escudos negros. Filos que nunca se limpian.", exits: ["porton-h"], hidden: true, loot: "legend", secretOf: "biblioteca-m", map: { x: 8, y: 42 } },
      ],
      questGoal: { rooms: ["sala-maiar", "camara-balrog", "trono-m"], minRooms: 9 },
    },

    "hithlum-interior": {
      tier: 4,
      title: "Hithlum · fortalezas del norte",
      image: "paso-alto.png",
      exitHint: "Volver al frío abierto",
      foe: "feanoriano",
      region: "hithlum",
      rooms: [
        { id: "campamento-f", name: "Campamento noldor", prose: "Tiendas gastadas. Fuego bajo. El juramento aún pesa en el silencio.", exits: ["muralla-h", "lago-h"], foeChance: 0.35, map: { x: 20, y: 75 } },
        { id: "lago-h", name: "Orilla del lago helado", prose: "Hielo que cruje. Huellas de lobo van y vienen.", exits: ["campamento-f", "cueva-h"], foeChance: 0.45, map: { x: 12, y: 55 } },
        { id: "muralla-h", name: "Muralla de Hithlum", prose: "Piedra y hielo. Fingolfin defendió acá — las cicatrices quedan.", exits: ["campamento-f", "torre-v", "tunel-r"], foeChance: 0.4, map: { x: 38, y: 62 } },
        { id: "torre-v", name: "Torre de vigía", prose: "Vista al norte: Thangorodrim en la distancia. Siempre demasiado cerca.", exits: ["muralla-h"], foeChance: 0.3, loot: "gold", map: { x: 55, y: 55 } },
        { id: "cueva-h", name: "Cueva del refugio", prose: "Provisiones escondidas. También orcos que las olfatearon.", exits: ["lago-h", "tunel-r"], foeChance: 0.55, map: { x: 22, y: 38 } },
        { id: "tunel-r", name: "Túnel de la incursión", prose: "Angband cava hacia el sur. Este túnel es nuevo — demasiado nuevo.", exits: ["muralla-h", "cueva-h", "camara-capit"], foeChance: 0.65, map: { x: 48, y: 32 } },
        { id: "camara-capit", name: "Cámara del espíritu de Fëanor", prose: "Ojos de fuego. Armadura dorada manchada de juramento. No perdona — ni a vos.", exits: ["tunel-r"], boss: "feanor-rey", foeChance: 1, loot: "legend", map: { x: 68, y: 18 } },
      ],
      questGoal: { rooms: ["muralla-h", "camara-capit"], minRooms: 5 },
    },

    "falas-cavernas": {
      tier: 4,
      title: "Falas · cavernas de Brithombar",
      image: "tharbad.png",
      exitHint: "Volver al puerto",
      foe: "orco-angband",
      region: "falas",
      rooms: [
        { id: "muelle-f", name: "Muelle de Círdan", prose: "Velas y silencio. El mar no apura — los orcos sí.", exits: ["astillero", "farol"], foeChance: 0.3, secret: "salon-heraldo", map: { x: 15, y: 78 } },
        { id: "farol", name: "Farol de la bruma", prose: "Luz que guía barcos. Abajo, escaleras a las cavernas.", exits: ["muelle-f", "bodega-f"], foeChance: 0.25, map: { x: 28, y: 68 } },
        { id: "astillero", name: "Astillero subterráneo", prose: "Cascos en construcción. Círdan prepara lo que aún no tiene nombre.", exits: ["muelle-f", "tunel-c"], foeChance: 0.35, loot: "gold", map: { x: 42, y: 72 } },
        { id: "bodega-f", name: "Bodega de sal y armas", prose: "Provisiones para viajes largos. Alguien robó — no fue humano.", exits: ["farol", "gruta-s"], foeChance: 0.4, map: { x: 35, y: 52 } },
        { id: "tunel-c", name: "Túnel de la costa", prose: "Salitre. Orcos aprendieron botes.", exits: ["astillero", "gruta-s", "camara-o"], foeChance: 0.55, map: { x: 55, y: 48 } },
        { id: "gruta-s", name: "Gruta del contrabando", prose: "Mercadería sin sello. También armas sin dueño amable.", exits: ["bodega-f", "tunel-c"], foeChance: 0.45, loot: "chest", map: { x: 48, y: 32 } },
        { id: "camara-o", name: "Cámara del desembarco orco", prose: "Barcas negras encalladas. No vienen a comerciar.", exits: ["tunel-c"], boss: "orco-angband", foeChance: 1, loot: "legend", map: { x: 72, y: 22 } },
        { id: "salon-heraldo", name: "Salón del heraldo", prose: "Armadura blanca de Valinor. Eönwë no baja a charlar — mide si el este os empujó o si vos lo seguiste.", exits: ["muelle-f"], hidden: true, boss: "eonwe", foeChance: 1, loot: "legend", secretOf: "muelle-f", map: { x: 8, y: 18 } },
      ],
      questGoal: { rooms: ["muelle-f", "camara-o"], minRooms: 5 },
    },

    "tol-sirion": {
      tier: 5,
      title: "Tol Sirion · Minas Tirith de Beleriand",
      image: "fornost.png",
      exitHint: "Volver al Sirion",
      foe: "teniente-sauron",
      region: "sirion",
      rooms: [
        { id: "vado-s", name: "Vado hacia la isla", prose: "Agua fría hasta la cintura. La torre mira desde el centro.", exits: ["muralla-s", "embarcadero"], foeChance: 0.4, map: { x: 18, y: 80 } },
        { id: "embarcadero", name: "Embarcadero de la isla", prose: "Barcas atadas. Alguien las cortó recientemente — o intentó.", exits: ["vado-s"], foeChance: 0.35, loot: "gold", map: { x: 8, y: 62 } },
        { id: "muralla-s", name: "Muralla de la isla", prose: "Piedra gris. Finrod construyó acá antes de Nargothrond.", exits: ["vado-s", "torre-s", "patio-s"], foeChance: 0.45, map: { x: 32, y: 65 } },
        { id: "patio-s", name: "Patio interior", prose: "Hierba entre losas. Sauron estuvo acá — quedó costumbre.", exits: ["muralla-s", "celdas-s", "cripta-s"], foeChance: 0.5, map: { x: 48, y: 52 } },
        { id: "torre-s", name: "Torre de vigilancia", prose: "Vista al Sirion entero. Lobo o espía — siempre algo se mueve.", exits: ["muralla-s", "camara-lobo"], foeChance: 0.4, map: { x: 62, y: 58 } },
        { id: "celdas-s", name: "Celdas del paso", prose: "Prisioneros de la guerra. Algunos ya no tienen nombre.", exits: ["patio-s"], foeChance: 0.45, map: { x: 55, y: 38 } },
        { id: "camara-lobo", name: "Foso de los huargos", prose: "Los lobos cazan donde el río es menos profundo.", exits: ["torre-s"], boss: "lobo-hithlum", foeChance: 1, loot: "chest", map: { x: 72, y: 45 } },
        { id: "cripta-s", name: "Cripta de la sombra temprana", prose: "No es el Señor del Anillo entero — es lo que dejó cuando se fue. Suficiente para matar.", exits: ["patio-s"], boss: "teniente-sauron", foeChance: 1, loot: "legend", map: { x: 38, y: 22 } },
      ],
      questGoal: { rooms: ["torre-s", "cripta-s"], minRooms: 6 },
    },

    eregion: {
      tier: 5,
      title: "Eregion · ruinas de Hollin",
      image: "fornost.png",
      exitHint: "Salir de Hollin",
      foe: "teniente-sauron",
      region: "eregion",
      rooms: [
        { id: "umbral-e", name: "Umbral de las ruinas", prose: "Columnas rotas. Celebrimbor forjó acá — el error también.", exits: ["plaza-e", "forja-e"], foeChance: 0.4, map: { x: 15, y: 78 } },
        { id: "plaza-e", name: "Plaza de los Gwaith", prose: "Estatuas sin rostro. El viento suena a martillo.", exits: ["umbral-e", "archivo-e", "boveda-a"], foeChance: 0.35, map: { x: 35, y: 65 } },
        { id: "forja-e", name: "Forja de Celebrimbor", prose: "Yunques fríos. Un brillo a medias — como anillo sin terminar.", exits: ["umbral-e", "tunel-o"], foeChance: 0.45, loot: "gold", map: { x: 22, y: 48 } },
        { id: "archivo-e", name: "Archivo de los Anillos", prose: "Los Anillos no se hablan en voz alta. Vos ya lo sabés.", exits: ["plaza-e"], foeChance: 0.3, loot: "rich", map: { x: 52, y: 55 } },
        { id: "tunel-o", name: "Túnel orco", prose: "Sauron enseñó a forjar — y a invadir.", exits: ["forja-e", "camara-a"], foeChance: 0.6, map: { x: 38, y: 32 } },
        { id: "boveda-a", name: "Bóveda de Annatar", prose: "Sonrisa perfecta en piedra. La mentira brilla.", exits: ["plaza-e", "camara-a"], foeChance: 0.5, secret: "camara-a", map: { x: 62, y: 42 } },
        { id: "camara-a", name: "Cámara de Annatar", prose: "Belleza perfecta. Sonrisa que enseña a forjar — y a obedecer. No es el Teniente: es el Señor de los Regalos.", exits: ["tunel-o", "boveda-a"], hidden: true, boss: "annatar", foeChance: 1, loot: "legend", map: { x: 55, y: 18 } },
      ],
      questGoal: { rooms: ["forja-e", "camara-a"], minRooms: 5 },
    },

    lindon: {
      tier: 4,
      title: "Lindon · salas bajo los Puertos",
      image: "puertos-grises.png",
      exitHint: "Volver a Lindon",
      foe: "elfo-oscuro",
      region: "lindon",
      rooms: [
        { id: "muelle-l", name: "Muelle de los Puertos", prose: "Gil-galad reina en el oeste. Las velas suben y bajan sin prisa.", exits: ["escalera-l", "bodega-l"], foeChance: 0.25, map: { x: 18, y: 78 } },
        { id: "escalera-l", name: "Escalera a las salas", prose: "Piedra blanca. Luz sin sol. Lindon guarda memoria.", exits: ["muelle-l", "archivo-l", "salon-l"], foeChance: 0.3, map: { x: 35, y: 65 } },
        { id: "bodega-l", name: "Bodega de viaje", prose: "Provisiones para barcos largos. Algo falta — no fue rata.", exits: ["muelle-l"], foeChance: 0.35, loot: "gold", map: { x: 12, y: 55 } },
        { id: "archivo-l", name: "Archivo de Gil-galad", prose: "Mapas del este oscureciéndose. Nombres subrayados.", exits: ["escalera-l", "pasaje-e"], foeChance: 0.3, loot: "rich", map: { x: 52, y: 58 } },
        { id: "salon-l", name: "Salón de los heraldos", prose: "Mensajes sin pergamino. El este tiene larga mano.", exits: ["escalera-l", "pasaje-e"], foeChance: 0.4, map: { x: 48, y: 42 } },
        { id: "pasaje-e", name: "Pasaje del espía", prose: "Demasiado amable para ser viajero. La daga sale al preguntar por los Anillos.", exits: ["archivo-l", "salon-l", "camara-corr"], foeChance: 0.55, map: { x: 62, y: 32 } },
        { id: "camara-corr", name: "Cámara de Artanis", prose: "Plata y oro. Aún no es reina de Lórien — ya ve demasiado. Hoy mide si confiás.", exits: ["pasaje-e"], boss: "galadriel-joven", foeChance: 1, loot: "legend", map: { x: 72, y: 18 } },
      ],
      questGoal: { rooms: ["salon-l", "camara-corr"], minRooms: 5 },
    },

    "himring-interior": {
      tier: 5,
      title: "Himring · fortaleza de Maedhros",
      image: "paso-alto.png",
      exitHint: "Volver al paso del norte",
      foe: "feanoriano",
      region: "himring",
      rooms: [
        { id: "muralla-hr", name: "Muralla del paso", prose: "Piedra y hielo. Maedhros mantuvo acá el frente cuando el este ardía.", exits: ["patio-hr", "torre-hr"], foeChance: 0.4, map: { x: 15, y: 78 } },
        { id: "patio-hr", name: "Patio de armas", prose: "Espadas noldor en filas. Algunas faltan — no volvieron.", exits: ["muralla-hr", "sala-juramento", "forja-hr"], foeChance: 0.45, map: { x: 32, y: 65 } },
        { id: "torre-hr", name: "Torre de vigía", prose: "Thangorodrim se ve claro desde acá. Siempre demasiado cerca.", exits: ["muralla-hr", "almacen-hr"], foeChance: 0.35, loot: "gold", map: { x: 8, y: 55 } },
        { id: "forja-hr", name: "Forja del paso", prose: "Fuego que no calienta el alma — solo el acero.", exits: ["patio-hr", "cripta-hr"], foeChance: 0.4, map: { x: 48, y: 58 } },
        { id: "sala-juramento", name: "Sala del juramento", prose: "Palabras viejas grabadas en piedra. Aún pesan.", exits: ["patio-hr", "tunel-hr"], foeChance: 0.35, loot: "rich", map: { x: 55, y: 42 } },
        { id: "almacen-hr", name: "Almacén de provisiones", prose: "Comida para un asedio largo. Alguien contó días hasta que dejó de contar.", exits: ["torre-hr"], foeChance: 0.3, loot: "chest", map: { x: 18, y: 38 } },
        { id: "tunel-hr", name: "Túnel bajo la fortaleza", prose: "Ruta de escape — o de traición. Depende del mapa que tengas.", exits: ["sala-juramento", "cripta-hr"], foeChance: 0.55, map: { x: 62, y: 28 } },
        { id: "cripta-hr", name: "Cripta del juramento", prose: "Ojos de fuego. Armadura dorada manchada. El espíritu de Fëanor no perdona — ni a vos.", exits: ["forja-hr", "tunel-hr"], boss: "feanor-rey", foeChance: 1, loot: "legend", map: { x: 42, y: 15 } },
      ],
      questGoal: { rooms: ["sala-juramento", "cripta-hr"], minRooms: 6 },
    },

    "dorthonion-camp": {
      tier: 4,
      title: "Dorthonion · campamento de Barahir",
      image: "fornost.png",
      exitHint: "Volver a las llanuras",
      foe: "orco-angband",
      region: "dorthonion",
      rooms: [
        { id: "colina-b", name: "Colina de Tarn Aeluin", prose: "Agua negra. Silencio. Barahir escondió acá a los suyos.", exits: ["campamento-b", "bosque-b"], foeChance: 0.3, map: { x: 20, y: 75 } },
        { id: "campamento-b", name: "Campamento oculto", prose: "Fuego apagado hace tiempo. Cuerdas y anclas de caza.", exits: ["colina-b", "refugio-b", "trampa-b"], foeChance: 0.4, map: { x: 38, y: 62 } },
        { id: "bosque-b", name: "Bosque de ceniza", prose: "Árboles muertos en pie. El olor a quemado no se va.", exits: ["colina-b", "hondonada-b"], foeChance: 0.5, map: { x: 12, y: 48 } },
        { id: "refugio-b", name: "Refugio de los valientes", prose: "Un anillo de cobre entre las piedras — el de Felagund.", exits: ["campamento-b"], loot: "rich", foeChance: 0.25, map: { x: 52, y: 55 } },
        { id: "trampa-b", name: "Trampa de los cazadores", prose: "Cuerdas al tobillo. Alguien enseñó a sobrevivir acá.", exits: ["campamento-b", "hondonada-b"], foeChance: 0.45, map: { x: 48, y: 38 } },
        { id: "hondonada-b", name: "Hondonada de la emboscada", prose: "Orcos de Angband patrullan lo que quedó de Ard-galen.", exits: ["bosque-b", "trampa-b", "camara-o-b"], foeChance: 0.65, map: { x: 28, y: 22 } },
        { id: "camara-o-b", name: "Guarida del troll de montaña", prose: "Piedra viva con hambre. Más rápido que un troll común — más tonto que un balrog.", exits: ["hondonada-b"], boss: "troll-montana", foeChance: 1, loot: "chest", map: { x: 58, y: 12 } },
      ],
      questGoal: { rooms: ["refugio-b", "camara-o-b"], minRooms: 5 },
    },

    "nevrast-coast": {
      tier: 4,
      title: "Nevrast · cuevas de la costa",
      image: "tharbad.png",
      exitHint: "Volver a Nevrast",
      foe: "lobo-hithlum",
      region: "nevrast",
      rooms: [
        { id: "playa-n", name: "Playa de Vinyamar", prose: "Ruinas de la torre de Turgon antes de Gondolin. El mar las lame sin piedad.", exits: ["acantilado-n", "gruta-n"], foeChance: 0.35, map: { x: 18, y: 78 } },
        { id: "acantilado-n", name: "Acantilado del oeste", prose: "Vista al mar infinito. Viento que corta.", exits: ["playa-n", "mirador-n"], foeChance: 0.3, map: { x: 32, y: 68 } },
        { id: "gruta-n", name: "Gruta de marea", prose: "Agua que sube y baja. Tesoros y cadáveres a la vez.", exits: ["playa-n", "tunel-n"], foeChance: 0.4, loot: "gold", map: { x: 12, y: 55 } },
        { id: "mirador-n", name: "Mirador de la torre caída", prose: "Piedras blancas. Runas de Turgon a medias.", exits: ["acantilado-n"], foeChance: 0.25, loot: "rich", map: { x: 48, y: 62 } },
        { id: "tunel-n", name: "Túnel de la marea baja", prose: "Solo pasa en ciertas horas. Vos no elegiste la hora.", exits: ["gruta-n", "camara-n"], foeChance: 0.5, map: { x: 28, y: 38 } },
        { id: "camara-n", name: "Cámara del naufragio", prose: "Restos de barco élfico. Un noldor exiliado guarda lo que el mar no se llevó.", exits: ["tunel-n"], boss: "noldor-exilio", foeChance: 1, loot: "legend", map: { x: 52, y: 18 } },
      ],
      questGoal: { rooms: ["mirador-n", "camara-n"], minRooms: 5 },
    },

    "ossiriand-trail": {
      tier: 3,
      title: "Ossiriand · senda de los Green-elves",
      image: "fangorn.png",
      exitHint: "Volver al borde del bosque",
      foe: "arana-ungol",
      region: "ossiriand",
      rooms: [
        { id: "senda-o", name: "Senda entre lágrimas", prose: "Los Green-elves no invitan — pero el bosque abre un paso.", exits: ["claro-o", "arroyo-o"], foeChance: 0.25, map: { x: 22, y: 72 } },
        { id: "claro-o", name: "Claro de los Laiquendi", prose: "Luz verde. Silencio que escucha.", exits: ["senda-o", "arbol-o"], foeChance: 0.2, loot: "gold", map: { x: 38, y: 58 } },
        { id: "arroyo-o", name: "Arroyo cantor", prose: "Agua que suena a nombre élfico olvidado.", exits: ["senda-o", "telar-o"], foeChance: 0.3, map: { x: 15, y: 48 } },
        { id: "arbol-o", name: "Árbol de las promesas", prose: "Runas suaves en corteza. No son runas de guerra.", exits: ["claro-o", "nido-o"], foeChance: 0.35, map: { x: 52, y: 42 } },
        { id: "telar-o", name: "Telar oculto", prose: "Hilos de luz. Melian no tejió acá — pero algo aprendió.", exits: ["arroyo-o"], loot: "rich", foeChance: 0.3, map: { x: 28, y: 28 } },
        { id: "nido-o", name: "Nido de la Madre Telaraña", prose: "Patas como pilares entre raíces verdes. Ungoliant dejó hijas — esta es la mayor.", exits: ["arbol-o"], boss: "arana-madre", foeChance: 1, loot: "chest", map: { x: 62, y: 15 } },
      ],
      questGoal: { rooms: ["arbol-o", "telar-o"], minRooms: 4 },
    },

    "lorien-borde": {
      tier: 3,
      title: "Borde de Lórien · cavernas del Nimrodel",
      image: "lothlorien.png",
      exitHint: "Volver bajo los mallorn",
      foe: "orco",
      region: "lorien",
      rooms: [
        { id: "sendero", name: "Sendero entre raíces", prose: "El bosque no termina en la hoja: baja. Cavernas húmedas junto al Nimrodel.", exits: ["gruta"] },
        { id: "gruta", name: "Gruta del agua", prose: "El río canta bajo piedra. Marcas élficas en la pared — y otras que no lo son.", exits: ["sendero", "camara", "pozo"], foeChance: 0.35 },
        { id: "camara", name: "Cámara de vigilancia", prose: "Un puesto Galadhrim abandonado o en descanso. Arcos, cuerdas, silencio.", exits: ["gruta", "escondite-e"], foeChance: 0.3, loot: "gold" },
        { id: "pozo", name: "Pozo de raíces", prose: "Raíces como columnas. Abajo, un brillo que no es el río.", exits: ["gruta"], secret: "joya-rio", foeChance: 0.4 },
        { id: "escondite-e", name: "Escondite élfico", prose: "Pan de lembas viejo. Una joya menor. Un mapa del borde.", exits: ["camara"], loot: "rich" },
        { id: "joya-rio", name: "Cámara del brillo", prose: "El Nimrodel filtró algo que no es pez: metal élfico olvidado.", exits: ["pozo"], hidden: true, loot: "legend" },
      ],
    },

    "dol-guldur": {
      tier: 4,
      title: "Dol Guldur · fosos de la Colina",
      image: "fornost.png",
      exitHint: "Salir al Bosque Negro",
      foe: "espectro-morgul",
      region: "dol-guldur",
      rooms: [
        { id: "umbral-n", name: "Umbral de la colina", prose: "El aire sabe a ojo. Las raíces no quieren que bajes — y por eso bajás.", exits: ["fosos"] },
        { id: "fosos", name: "Fosos de prisioneros", prose: "Cadenas. Nombres rascados. Alguien contó los días hasta que dejó de contar.", exits: ["umbral-n", "mazmorras", "telar"], foeChance: 0.5 },
        { id: "telar", name: "Telar de sombra", prose: "Hilos que no son de araña común. El bosque negro se cuela hasta acá. Un bastón torcido espera al fondo.", exits: ["fosos", "sala-istari"], foeChance: 0.45, loot: "gold" },
        { id: "sala-istari", name: "Cámara del mago caído", prose: "Barba gris manchada. Poder sin sabiduría. Dol Guldur enseña malas lecciones.", exits: ["telar"], boss: "istari-corrupto", foeChance: 1, loot: "rich" },
        { id: "mazmorras", name: "Mazmorras del Nigromante", prose: "Celdas que todavía escuchan. Un trono vacío más abajo.", exits: ["fosos", "sala-necro", "cripta-n"], foeChance: 0.55 },
        { id: "cripta-n", name: "Cripta húmeda", prose: "Huesos ordenados. Alguien estudió el miedo como oficio.", exits: ["mazmorras"], loot: "chest", foeChance: 0.4 },
        { id: "sala-necro", name: "Sala del Nigromante", prose: "No está Él. Está un Nazgûl y la costumbre de Él. El frío mira.", exits: ["mazmorras"], boss: "nazgul", foeChance: 1, loot: "legend" },
      ],
      questGoal: { rooms: ["sala-necro"], minRooms: 5 },
    },

    gundabad: {
      tier: 4,
      title: "Gundabad · cuna de orcos",
      image: "paso-alto.png",
      exitHint: "Salir a la nieve",
      foe: "orco-montana",
      region: "misty",
      rooms: [
        { id: "puerta-g", name: "Puerta de hierro", prose: "Humo en la nieve. El grito de un puesto que no duerme.", exits: ["cuarteles-g"] },
        { id: "cuarteles-g", name: "Cuarteles de la cuna", prose: "Camas de piedra. Escudos con marcas de tribu. Huele a grasa y a odio viejo.", exits: ["puerta-g", "forja-g", "fosas-g"], foeChance: 0.55 },
        { id: "forja-g", name: "Forja sucia", prose: "Hierro torcido. No es la forja de Durin: es la que la copia mal y la usa peor.", exits: ["cuarteles-g", "trono-g"], foeChance: 0.5, loot: "gold" },
        { id: "fosas-g", name: "Fosas de wargs", prose: "Jaulas. Uñas en la piedra. Algo grande se mueve al fondo.", exits: ["cuarteles-g"], foeChance: 0.6, loot: "chest" },
        { id: "trono-g", name: "Trono del capitán", prose: "Una silla de hierro. Encima, el dueño de la cuna: corona, hacha, odio viejo.", exits: ["forja-g"], boss: "orco-gundabad-cap", foeChance: 1, loot: "legend" },
      ],
      questGoal: { rooms: ["trono-g"], minRooms: 4 },
    },

    "criadero-trolls": {
      tier: 3,
      title: "Criadero de trolls",
      image: "trollshaws.png",
      exitHint: "Salir al bosque",
      foe: "troll",
      region: "trollshaws",
      rooms: [
        { id: "boca-c", name: "Boca del corral", prose: "Huesos grandes como hitos. El olor avisa antes que el ojo.", exits: ["corral"] },
        { id: "corral", name: "Corral de piedra", prose: "Marcas de garras a la altura de un techo. Aquí se enseña a romper.", exits: ["boca-c", "nido", "despojos"], foeChance: 0.55 },
        { id: "despojos", name: "Montón de despojos", prose: "Lo que no se comió. A veces brilla. Casi nunca es suerte.", exits: ["corral"], loot: "gold", foeChance: 0.35 },
        { id: "nido", name: "Nido de cría", prose: "Lechos de barro. Crías que ya no son crías. La madre no tarda.", exits: ["corral", "madre"], foeChance: 0.6 },
        { id: "madre", name: "Cámara de la madre", prose: "El techo es ella. El suelo también. Esto no es un troll de cuento.", exits: ["nido"], boss: "troll-cueva-grande", foeChance: 1, loot: "legend" },
      ],
      questGoal: { rooms: ["madre"], minRooms: 4 },
    },

    "avanzada-orca": {
      tier: 3,
      title: "Avanzada orca",
      image: "batalla-orco.png",
      exitHint: "Salir al paso",
      foe: "orco-montana",
      region: "misty",
      rooms: [
        { id: "palizada", name: "Palizada", prose: "Estacas, humo, un cuerno que ya te vio. No es una ciudad: es un diente en el camino.", exits: ["barracas"] },
        { id: "barracas", name: "Barracas", prose: "Camas, dados, un mapa de peajes. La patrulla vuelve al anochecer — o no se fue.", exits: ["palizada", "torre-a", "deposito"], foeChance: 0.55 },
        { id: "deposito", name: "Depósito de armas", prose: "Picas, arcos negros, un saco que suena a metal sucio.", exits: ["barracas"], loot: "chest", foeChance: 0.4 },
        { id: "torre-a", name: "Torre de vigilancia", prose: "El paso se ve entero. Alguien contó viajeros. El capitán espera abajo.", exits: ["barracas", "mando"], foeChance: 0.45 },
        { id: "mando", name: "Sala de mando", prose: "Una mesa, un cuchillo clavado en un mapa. El dueño del puesto no comparte.", exits: ["torre-a"], boss: "capitan-avanzada", foeChance: 1, loot: "legend" },
      ],
      questGoal: { rooms: ["mando"], minRooms: 4 },
    },

    "camino-perdido": {
      tier: 4,
      title: "El camino perdido",
      image: "fornost.png",
      exitHint: "Volver al sendero vivo",
      foe: "elfo-oscuro",
      region: "bosque",
      rooms: [
        { id: "sendero-p", name: "Sendero que no está en el mapa", prose: "El bosque se cierra. Las huellas van hacia adentro y no vuelven. Algo te resultó raro — y por eso seguiste.", exits: ["claro-p"] },
        { id: "claro-p", name: "Claro podrido", prose: "Los árboles no tienen hojas: tienen silencio. El mal se espesó aquí y se quedó.", exits: ["sendero-p", "altar-p", "hoyo"], foeChance: 0.5 },
        { id: "hoyo", name: "Hoyo de ofrendas", prose: "Monedas, huesos, un anillo barato. Alguien pagó para que el claro no lo mirara.", exits: ["claro-p"], loot: "gold", foeChance: 0.4 },
        { id: "altar-p", name: "Altar sin nombre", prose: "Piedra negra. Runas que no querés leer en voz alta. El guardián no está lejos.", exits: ["claro-p", "guarda"], foeChance: 0.55, secret: "nicho-p" },
        { id: "nicho-p", name: "Nicho bajo el altar", prose: "Un hueco. Luz que no es del sol. Esto no se dejó olvidado: se escondió.", exits: ["altar-p"], hidden: true, loot: "legend", secretOf: "altar-p" },
        { id: "guarda", name: "Umbral del guardián", prose: "El camino termina en una figura que espera desde antes de tu abuelo.", exits: ["altar-p"], boss: "guardian-sombra", foeChance: 1, loot: "legend" },
      ],
      questGoal: { rooms: ["guarda"], minRooms: 4 },
    },
  };

  function tierOf(site, pj) {
    let n = (site && site.tier) || 2;
    pj = pj || (typeof window !== "undefined" ? window.ROL_PJ : null);
    if (window.EPOCAS && window.EPOCAS.lootProfile && pj) {
      const ep = window.EPOCAS.lootProfile(pj);
      n = Math.min(7, Math.max(1, n + (ep.delveShift || 0)));
    }
    return TIER[n] || TIER[2];
  }

  function tierNum(site, pj) {
    let n = (site && site.tier) || 2;
    pj = pj || (typeof window !== "undefined" ? window.ROL_PJ : null);
    if (window.EPOCAS && window.EPOCAS.lootProfile && pj) {
      const ep = window.EPOCAS.lootProfile(pj);
      n = Math.min(7, Math.max(1, n + (ep.delveShift || 0)));
    }
    return n;
  }

  function roomById(site, id) {
    return (site.rooms || []).find((r) => r.id === id) || null;
  }

  function startRoom(site) {
    const first = (site.rooms || []).find((r) => !r.hidden);
    return first ? first.id : (site.rooms[0] && site.rooms[0].id);
  }

  function visibleExits(site, room, secretsFound) {
    const outs = [];
    (room.exits || []).forEach((id) => {
      const r = roomById(site, id);
      if (!r) return;
      if (r.hidden && !secretsFound[r.id]) return;
      outs.push(r);
    });
    if (room.secret) {
      const hid = roomById(site, room.secret);
      if (hid && secretsFound[hid.id]) outs.push(hid);
    }
    (site.rooms || []).forEach((r) => {
      if (r.secretOf === room.id && secretsFound[r.id]) {
        if (!outs.some((o) => o.id === r.id)) outs.push(r);
      }
    });
    return outs;
  }

  /** Posiciones para mapa grafo: filas por profundidad + separación para que no se monten nombres. */
  function layoutFor(site) {
    const rooms = site.rooms || [];
    const byId = {};
    rooms.forEach((r) => { byId[r.id] = r; });
    const startId = startRoom(site);
    const depth = {};
    const visited = {};
    if (startId) {
      depth[startId] = 0;
      visited[startId] = true;
      const queue = [startId];
      while (queue.length) {
        const id = queue.shift();
        const room = byId[id];
        if (!room) continue;
        const exits = (room.exits || []).slice();
        if (room.secret) exits.push(room.secret);
        exits.forEach((eid) => {
          if (!byId[eid] || visited[eid]) return;
          visited[eid] = true;
          depth[eid] = (depth[id] || 0) + 1;
          queue.push(eid);
        });
      }
    }
    rooms.forEach((r) => {
      if (depth[r.id] == null) depth[r.id] = 99;
    });
    const maxD = Math.max(0, ...rooms.map((r) => depth[r.id]));
    const byDepth = {};
    rooms.forEach((r) => {
      const d = depth[r.id];
      (byDepth[d] = byDepth[d] || []).push(r.id);
    });
    const n = rooms.length;
    const padX = n > 12 ? 16 : 18;
    const padY = n > 12 ? 14 : 16;
    const pos = {};
    for (let d = 0; d <= maxD; d++) {
      const ids = byDepth[d] || [];
      ids.forEach((id, i) => {
        const count = ids.length;
        const x = count === 1
          ? (d % 2 === 0 ? 50 : 46)
          : padX + (i / Math.max(1, count - 1)) * (100 - padX * 2);
        const y = maxD === 0
          ? 50
          : padY + ((maxD - d) / maxD) * (100 - padY * 2);
        pos[id] = { x: x, y: y };
      });
    }
    rooms.forEach((r) => {
      if (!pos[r.id]) pos[r.id] = { x: 50, y: 20 };
      if (r.map) {
        pos[r.id].x = pos[r.id].x * 0.72 + r.map.x * 0.28;
        pos[r.id].y = pos[r.id].y * 0.72 + r.map.y * 0.28;
      }
    });
    const ids = rooms.map((r) => r.id);
    const minDist = n >= 14 ? 18 : n >= 8 ? 22 : 26;
    for (let iter = 0; iter < 80; iter++) {
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const a = pos[ids[i]];
          const b = pos[ids[j]];
          let dx = a.x - b.x;
          let dy = (a.y - b.y) * 1.35;
          let dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 0.2) {
            dx = ((i + 1) % 3) - 1 || 0.6;
            dy = ((j + 2) % 3) - 1 || 0.6;
            dist = Math.sqrt(dx * dx + dy * dy);
          }
          if (dist < minDist) {
            const push = (minDist - dist) * 0.48;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x += nx * push;
            a.y += ny * push;
            b.x -= nx * push;
            b.y -= ny * push;
          }
        }
      }
      ids.forEach((id) => {
        pos[id].x = Math.min(86, Math.max(14, pos[id].x));
        pos[id].y = Math.min(86, Math.max(14, pos[id].y));
      });
    }
    return pos;
  }

  function edgesForMap(site, layout) {
    const pairs = [];
    const seen = {};
    (site.rooms || []).forEach((room) => {
      const a = room.id;
      (room.exits || []).forEach((b) => {
        const key = a < b ? a + "|" + b : b + "|" + a;
        if (seen[key] || !layout[a] || !layout[b]) return;
        seen[key] = true;
        pairs.push({
          a, b,
          x1: layout[a].x, y1: layout[a].y,
          x2: layout[b].x, y2: layout[b].y,
        });
      });
    });
    return pairs;
  }

  function delveProgress(pj, siteId) {
    const hist = (pj && pj.delveHistory && pj.delveHistory[siteId]) || {};
    const cleared = hist.cleared || {};
    return {
      cleared,
      count: Object.keys(cleared).length,
      completed: !!(pj && pj.delveCompleted && pj.delveCompleted[siteId]),
    };
  }

  function isDelveComplete(siteId, pj) {
    if (!pj || !siteId) return false;
    if (pj.delveCompleted && pj.delveCompleted[siteId]) return true;
    const site = SITES[siteId];
    if (!site || !site.questGoal) return false;
    const prog = delveProgress(pj, siteId);
    const goal = site.questGoal;
    if (goal.rooms && goal.rooms.length) {
      const ok = goal.rooms.every((rid) => prog.cleared[rid]);
      if (!ok) return false;
    }
    if (goal.minRooms && prog.count < goal.minRooms) return false;
    return true;
  }

  return {
    TIER,
    SITES,
    tierOf,
    tierNum,
    roomById,
    startRoom,
    visibleExits,
    layoutFor,
    edgesForMap,
    delveProgress,
    isDelveComplete,
    get(id) {
      return SITES[id] || null;
    },
  };
})();
