/**
 * Expansión: arcos principales, enemigos extra, armas legendarias, armaduras, mascotas, este.
 */
window.EXPANSION = (function () {
  /** Arcos principales por hub — al completar una, se ofrece la siguiente. */
  const MAIN_ARCS = {
    bree: {
      title: "El este empieza en Bree",
      quests: [
        { id: "arc-bree-1", name: "La puerta del Póney", detail: "Alguien vigila la posada. Averiguá quién cobra miedo a los viajeros.", xp: 1200, gold: 12, skill: "sigilo", skillRanks: 1 },
        { id: "arc-bree-2", name: "Colinas que no duermen", detail: "Los túmulos al norte tienen luz donde no hay luna. Entrá y volvé con una prueba.", xp: 1800, gold: 20, requiresDelve: "tumulos" },
        { id: "arc-bree-3", name: "Carta sin remitente", detail: "Un sobre sin sello apunta al Yermo. Seguí la pista hasta la posada abandonada.", xp: 2200, gold: 25 },
        { id: "arc-bree-4", name: "La llamada del camino", detail: "Ya no alcanza con sobrevivir Bree. El mapa pide Rivendel — o más lejos.", xp: 2500, gold: 30 },
      ],
    },
    rivendel: {
      title: "El valle abre puertas",
      quests: [
        { id: "arc-riv-1", name: "Tres capas del Bruinen", detail: "Un elfo pide que escuches el río bajo la cascada, bajo la charla, bajo el viento.", xp: 1400, gold: 15, skill: "percepcion", skillRanks: 1 },
        { id: "arc-riv-2", name: "Sombra en el Paso Alto", detail: "Patrullas orcas en la nieve. Limpiá el tramo antes de que otros caigan.", xp: 2000, gold: 22 },
        { id: "arc-riv-3", name: "Palabra para el Sur", detail: "Llevá un recado élfico hasta Lórien o Edoras — vivo.", xp: 2800, gold: 35 },
        { id: "arc-riv-4", name: "Las puertas de Durin", detail: "Moria espera. Cruzá y contá qué queda de la memoria enana.", xp: 3200, gold: 40, requiresDelve: "moria" },
      ],
    },
    edoras: {
      title: "La Marca en guerra",
      quests: [
        { id: "arc-rohan-1", name: "Jinetes perdidos", detail: "Rastreá una patrulla que no volvió del Gap.", xp: 2200, gold: 35 },
        { id: "arc-rohan-2", name: "Humo de Isengard", detail: "Desde Orthanc llega ceniza. Informá qué se forja en el anillo.", xp: 2600, gold: 28, requiresDelve: "isengard" },
        { id: "arc-rohan-3", name: "El cuerno del Abismo", detail: "Aguantá una noche en el Abismo de Helm sin perder el puesto.", xp: 3000, gold: 40 },
        { id: "arc-rohan-4", name: "Sendero a Gondor", detail: "La Ciudadela pide ojos al este del Anduin.", xp: 3500, gold: 45 },
      ],
    },
    erebor: {
      title: "Bajo la Montaña",
      quests: [
        { id: "arc-erebor-1", name: "Contrato de la Montaña", detail: "Escolta hasta el Lago sin perder la carga.", xp: 2000, gold: 45 },
        { id: "arc-erebor-2", name: "Tres golpes al tronco", detail: "El maestro de armas marca un tronco. Filo limpio, muñeca firme.", xp: 1100, gold: 12, skill: "bo_filo", skillRanks: 1 },
        { id: "arc-erebor-3", name: "Cámaras olvidadas", detail: "Bajá a las profundidades y traé un sello de Durin.", xp: 2800, gold: 50, requiresDelve: "erebor" },
        { id: "arc-erebor-4", name: "Hacia el este lejano", detail: "Mercaderes hablan de Rhûn. La Montaña te paga por ir y volver con noticias.", xp: 3200, gold: 55 },
      ],
    },
    "minas-tirith": {
      title: "Gondor mira al este",
      quests: [
        { id: "arc-gondor-1", name: "Sombras en Osgiliath", detail: "La Ciudadela pide ojos al este del Anduin.", xp: 3000, gold: 50 },
        { id: "arc-gondor-2", name: "Puente roto", detail: "Cruzá Osgiliath de noche y volvé con un informe.", xp: 3400, gold: 45 },
        { id: "arc-gondor-3", name: "La sombra de Morgul", detail: "Minas Morgul no perdona. Entrá lo justo y salí entero.", xp: 4000, gold: 60, requiresDelve: "mordor-interior" },
        { id: "arc-gondor-4", name: "Ante la Puerta Negra", detail: "Morannon. Nadie espera que entres. Que salgas, sí.", xp: 5000, gold: 80, requiresDelve: "mordor-interior" },
        { id: "arc-gondor-5", name: "Barad-dûr · la Torre", detail: "No alcanza con verla desde lejos. Entrá, subí, y volvé con la prueba de que el Ojo no es invencible.", xp: 8000, gold: 120, requiresDelve: "barad-dur" },
      ],
    },
    "minas-morgul": {
      title: "Ithilien bajo la luna enferma",
      quests: [
        { id: "arc-morgul-1", name: "Ojos en el puente", detail: "Un centinela gondoriano desapareció cerca del Morgul. Buscá señales sin cruzar la ciudad.", xp: 2800, gold: 40 },
        { id: "arc-morgul-2", name: "Agua envenenada", detail: "Los túneles bajo Morgul filtran veneno al Anduin. Entrá y mapeá lo que podás.", xp: 3600, gold: 55, requiresDelve: "mordor-interior" },
        { id: "arc-morgul-3", name: "Trono vacío", detail: "El Rey Brujo no está — pero su sombra sí. Llegá al trono y volvé.", xp: 4200, gold: 65, requiresDelve: "mordor-interior" },
        { id: "arc-morgul-4", name: "Antesala de Morannon", detail: "La Puerta Negra espera al otro lado. Salí por el túnel este con prueba en mano.", xp: 4800, gold: 75, requiresDelve: "mordor-interior" },
      ],
    },
    "rhun-camp": {
      title: "Caravanas del este lejano",
      quests: [
        { id: "arc-rhun-1", name: "Sello de la caravana", detail: "Un mercader perdió su sello en el camino desde Dale. Recuperalo antes del amanecer.", xp: 2400, gold: 50 },
        { id: "arc-rhun-2", name: "Espías de Mordor", detail: "Dicen que hay ojos negros entre las tiendas. Rastreá sin provocar al campamento.", xp: 3000, gold: 55, skill: "rastrear", skillRanks: 1 },
        { id: "arc-rhun-3", name: "Acero lacado", detail: "Un lote de armas desapareció. Seguí la pista hasta el almacén o hasta quien las compró.", xp: 3400, gold: 60 },
        { id: "arc-rhun-4", name: "Palabra para Gondor", detail: "El embajador pide un informe honesto del este. Volvé a Minas Tirith con noticias — vivas.", xp: 4000, gold: 70 },
      ],
    },
    "umbar-muelles": {
      title: "Velas negras del sur",
      quests: [
        { id: "arc-umbar-1", name: "Contrato de muelle", detail: "Un cargamento llegó sin capitán. Averiguá quién lo esperaba en el muelle 7.", xp: 2600, gold: 55 },
        { id: "arc-umbar-2", name: "Mapa de corsarios", detail: "Un contramaestre vende un mapa — o una trampa. Comprá la verdad con oro o con filo.", xp: 3200, gold: 45 },
        { id: "arc-umbar-3", name: "La carga de Gondor", detail: "Algo robado a la Ciudadela apareció en Umbar. Recuperá lo que podás sin hundir el barco.", xp: 3800, gold: 65 },
        { id: "arc-umbar-4", name: "Puerto cerrado", detail: "El consejo de corsarios te marca. Salí del puerto con reputación — o con una cicatriz nueva.", xp: 4500, gold: 80, skill: "sigilo", skillRanks: 1 },
      ],
    },
  };

  /** Enemigos adicionales — se fusionan en COMBATE.FOES al cargar. */
  const EXTRA_FOES = {
    "ladron-posada": {
      id: "ladron-posada", name: "Ladrón de posada", nivel: 2,
      look: "Capucha, manos rápidas, ojos que miden bolsillos antes que espadas.",
      bo: 40, bd: 8, armor: "cuero", hits: 18, weapon: "daga", shield: false,
      image: "batalla-rufian.png", portrait: "foes/ladron-posada.png", tier: 1,
    },
    "ladron-caravana": {
      id: "ladron-caravana", name: "Salteador de caravana", nivel: 3,
      look: "Arco corto, dos compañeros escondidos. No pelea solo si puede evitarlo.",
      bo: 46, bd: 10, armor: "endurecido", hits: 22, weapon: "espada corta", shield: false,
      image: "batalla-rufian.png", portrait: "foes/ladron-caravana.png", tier: 2,
    },
    "orco-montana": {
      id: "orco-montana", name: "Orco de montaña", nivel: 4,
      look: "Piel grisácea, hacha corta. Huele a nieve y a hoguera.",
      bo: 52, bd: 12, armor: "endurecido", hits: 26, weapon: "hacha", shield: true,
      image: "batalla-orco.png", portrait: "foes/orco-montana.png", tier: 3,
    },
    dunlendino: {
      id: "dunlendino", name: "Dunlendino", nivel: 3,
      look: "Cabello oscuro, odio viejo contra Rohan. Lanza y escudo de madera reforzada.",
      bo: 48, bd: 14, armor: "endurecido", hits: 24, weapon: "espada corta", shield: true,
      image: "batalla-rufian.png", portrait: "foes/dunlendino.png", tier: 2,
    },
    "elfo-oscuro": {
      id: "elfo-oscuro", name: "Elfo corrompido", nivel: 5,
      look: "Gracia sin luz. Filo que no brilla. El silencio es su escudo.",
      bo: 62, bd: 18, armor: "malla", hits: 28, weapon: "espada ancha", shield: false,
      image: "batalla-orco.png", portrait: "foes/elfo-oscuro.png", tier: 4,
    },
    "numenoreano-negro": {
      id: "numenoreano-negro", name: "Hombre del Rey Negro", nivel: 6,
      look: "Armadura negra sin blasón. Voz de mando que no pregunta.",
      bo: 68, bd: 20, armor: "coraza", hits: 32, weapon: "espadon", shield: true,
      image: "batalla-orco.png", portrait: "foes/numenoreano-negro.png", tier: 5, boss: true,
    },
    "huarg-hay": {
      id: "huarg-hay", name: "Huarg-hai", nivel: 5,
      look: "Warg enorme, jinete orco pegado a la silla. Un solo monstruo con dos bocas.",
      bo: 58, bd: 16, armor: "endurecido", hits: 36, weapon: "hacha", shield: false,
      image: "batalla-lobo.png", portrait: "foes/huarg-hay.png", tier: 4,
    },
    "tumulario-rey": {
      id: "tumulario-rey", name: "Rey de los Túmulos", nivel: 6,
      look: "Corona torcida, espada que nunca envejeció. El frío no es de la noche.",
      bo: 65, bd: 22, armor: "malla", hits: 34, weapon: "espada ancha", shield: false,
      image: "tumulos.png", portrait: "foes/tumulario-rey.png", tier: 4, boss: true,
    },
    "lobo-niebla": {
      id: "lobo-niebla", name: "Lobo de niebla", nivel: 3,
      look: "Aparece donde el aliento hace nube. La manada está cerca — siempre.",
      bo: 44, bd: 18, armor: "none", hits: 26, weapon: "daga", shield: false,
      image: "batalla-lobo.png", portrait: "foes/lobo-niebla.png", tier: 2,
    },
    "enano-mesquin": {
      id: "enano-mesquin", name: "Enano renegado", nivel: 4,
      look: "Barba rapada, runas borradas. Vende pasajes y traiciona por oro.",
      bo: 54, bd: 14, armor: "malla", hits: 26, weapon: "hacha", shield: true,
      image: "batalla-orco.png", portrait: "foes/enano-mesquin.png", tier: 3,
    },
    "troll-colosal": {
      id: "troll-colosal", name: "Troll colosal", nivel: 7,
      look: "Sombra que tapa el cielo. Piedra con hambre.",
      bo: 72, bd: 8, armor: "coraza", hits: 55, weapon: "garrote", shield: false,
      image: "trollshaws.png", portrait: "foes/troll-colosal.png", tier: 5,
    },
    "balrog-menor": {
      id: "balrog-menor", name: "Balrog menor", nivel: 9,
      look: "Fuego que camina. Cuernos de sombra. Moria guarda esto para los valientes — o los tontos.",
      bo: 85, bd: 25, armor: "coraza", hits: 70, weapon: "espadon", shield: false,
      image: "puertas-moria.png", portrait: "foes/balrog-menor.png", tier: 6, boss: true,
    },
    "dragon-menor": {
      id: "dragon-menor", name: "Dragón joven", nivel: 10,
      look: "Escamas como monedas calientes. No es Smaug — pero no hace falta serlo para matarte.",
      bo: 90, bd: 30, armor: "coraza", hits: 80, weapon: "espadon", shield: false,
      image: "erebor.png", portrait: "foes/dragon-menor.png", tier: 6, boss: true,
    },
    "espectro-morgul": {
      id: "espectro-morgul", name: "Espectro de Morgul", nivel: 7,
      look: "No tiene rostro. Tiene hambre. El aire pesa como plomo.",
      bo: 70, bd: 28, armor: "none", hits: 38, weapon: "espada ancha", shield: false,
      image: "tumulos.png", portrait: "foes/espectro-morgul.png", tier: 5,
    },
    "orco-mordor": {
      id: "orco-mordor", name: "Orco de Mordor", nivel: 5,
      look: "Marca en el escudo. No huye. No pide cuartel.",
      bo: 58, bd: 16, armor: "malla", hits: 28, weapon: "espada ancha", shield: true,
      image: "batalla-orco.png", portrait: "foes/orco-mordor.png", tier: 4,
    },
    "jinete-oriental": {
      id: "jinete-oriental", name: "Jinete de Rhûn", nivel: 5,
      look: "Armadura lacada, lanza curva. El este tiene prisa.",
      bo: 56, bd: 14, armor: "malla", hits: 26, weapon: "espada corta", shield: false,
      image: "batalla-rufian.png", portrait: "foes/jinete-oriental.png", tier: 4,
    },
    "sombra-necromante": {
      id: "sombra-necromante", name: "Sombra de Dol Guldur", nivel: 9,
      look: "No es Sauron. Es lo que queda cuando un ojo se posa en una colina y no se va.",
      bo: 82, bd: 26, armor: "none", hits: 64, weapon: "espada ancha", shield: false,
      image: "fornost.png", portrait: "foes/nazgul.png", tier: 6, boss: true,
    },
    "capitan-gundabad": {
      id: "capitan-gundabad", name: "Capitán de Gundabad", nivel: 8,
      look: "Corona de hierro torcido. La cuna de los orcos tiene un dueño, aunque no lo merezca.",
      bo: 76, bd: 18, armor: "coraza", hits: 52, weapon: "hacha", shield: true,
      image: "paso-alto.png", portrait: "foes/orco-gundabad-cap.png", tier: 5, boss: true,
    },
    "madre-troll": {
      id: "madre-troll", name: "Madre del criadero", nivel: 8,
      look: "Más piedra que carne. Los pequeños aprenden a romper huesos mirándola.",
      bo: 78, bd: 10, armor: "coraza", hits: 68, weapon: "garrote", shield: false,
      image: "trollshaws.png", portrait: "foes/troll-cueva-grande.png", tier: 5, boss: true,
    },
    "teniente-barad": {
      id: "teniente-barad", name: "Teniente de Barad-dûr", nivel: 10,
      look: "Armadura negra sin blasón. La voz manda antes que la espada. No es un orco: es el miedo hecho oficial.",
      bo: 88, bd: 24, armor: "coraza", hits: 58, weapon: "espadon", shield: true,
      image: "fornost.png", portrait: "foes/numenoreano-negro.png", tier: 6, boss: true,
    },
    "sauron-sombra": {
      id: "sauron-sombra", name: "Sombra del Señor Oscuro", nivel: 12,
      look: "No es Él entero — sería imposible. Es lo que queda cuando la Torre respira: fuego pálido, voluntad sin cuerpo, el Ojo sin pestañas.",
      bo: 96, bd: 30, armor: "coraza", hits: 85, weapon: "espada ancha", shield: false,
      image: "fornost.png", portrait: "foes/espectro-morgul.png", tier: 6, boss: true,
    },
    "maiar-corrupto": {
      id: "maiar-corrupto", name: "Maiar caído", nivel: 11,
      look: "Gracia sin luz. Poder viejo torcido hacia la oscuridad. En la Primera Edad esto no era rareza.",
      bo: 90, bd: 26, armor: "none", hits: 72, weapon: "espadon", shield: false,
      image: "fornost.png", portrait: "foes/maiar-corrupto.png", tier: 6, boss: true,
    },
    "capitan-avanzada": {
      id: "capitan-avanzada", name: "Capitán de la avanzada", nivel: 7,
      look: "Orco de puesto, no de cuento. Cuenta cabezas y no perdona el recuento.",
      bo: 70, bd: 16, armor: "malla", hits: 44, weapon: "espada ancha", shield: true,
      image: "batalla-orco.png", portrait: "foes/orco-mordor.png", tier: 5, boss: true,
    },
    "guardian-sombra": {
      id: "guardian-sombra", name: "Guardián del camino perdido", nivel: 8,
      look: "Algo se quedó donde el mal se espesó. No patrulla: espera.",
      bo: 74, bd: 22, armor: "malla", hits: 50, weapon: "espadon", shield: false,
      image: "fornost.png", portrait: "foes/elfo-oscuro.png", tier: 5, boss: true,
    },
    feanoriano: {
      id: "feanoriano", name: "Capitán feanoriano", nivel: 6,
      look: "Armadura dorada manchada. Ojos que no piden permiso. El juramento aún pesa en el acero.",
      bo: 66, bd: 20, armor: "malla", hits: 32, weapon: "espada ancha", shield: true,
      image: "rivendel.png", portrait: "foes/feanoriano.png", tier: 4,
    },
    "arana-ungol": {
      id: "arana-ungol", name: "Araña de la Telaraña", nivel: 5,
      look: "Patas negras como tinta. Ojos demasiados. El veneno no es lo peor.",
      bo: 54, bd: 22, armor: "none", hits: 30, weapon: "daga", shield: false,
      image: "fangorn.png", portrait: "foes/arana-ungol.png", tier: 4,
    },
    "dragon-primera-edad": {
      id: "dragon-primera-edad", name: "Dragón de Angband", nivel: 11,
      look: "Escamas como escudos de guerra. Aliento que derrite el coraje antes que el acero.",
      bo: 92, bd: 28, armor: "coraza", hits: 85, weapon: "espadon", shield: false,
      image: "erebor.png", portrait: "foes/dragon-primera-edad.png", tier: 6, boss: true,
    },
    "orco-angband": {
      id: "orco-angband", name: "Orco de Angband", nivel: 5,
      look: "Forjado en Thangorodrim. No conoce la palabra retirada.",
      bo: 60, bd: 14, armor: "endurecido", hits: 30, weapon: "hacha", shield: true,
      image: "batalla-orco.png", portrait: "foes/orco-angband.png", tier: 4,
    },
    "teniente-sauron": {
      id: "teniente-sauron", name: "Teniente de Annatar", nivel: 7,
      look: "Sonrisa perfecta. Anillo en el bolsillo — no en el dedo. La mentira brilla.",
      bo: 72, bd: 22, armor: "malla", hits: 40, weapon: "espada ancha", shield: false,
      image: "fornost.png", portrait: "foes/teniente-sauron.png", tier: 5, boss: true,
    },
    "lobo-hithlum": {
      id: "lobo-hithlum", name: "Lobo del Helcaraxë", nivel: 4,
      look: "Pelaje blanco manchado de hielo y sangre. La manada no está lejos.",
      bo: 50, bd: 16, armor: "none", hits: 28, weapon: "daga", shield: false,
      image: "batalla-lobo.png", portrait: "foes/lobo-hithlum.png", tier: 3,
    },
    "espia-gondolin": {
      id: "espia-gondolin", name: "Espía de la traición", nivel: 6,
      look: "Rostro amigo. Daga en la manga. Maeglin no fue el único.",
      bo: 64, bd: 18, armor: "endurecido", hits: 28, weapon: "daga", shield: false,
      image: "rivendel.png", portrait: "foes/espia-gondolin.png", tier: 4,
    },
    "guardian-doriath": {
      id: "guardian-doriath", name: "Guardián caído de Doriath", nivel: 7,
      look: "Armadura élfica sin luz. Sirvió a Thingol — ahora sirve al olvido.",
      bo: 68, bd: 20, armor: "malla", hits: 34, weapon: "espada ancha", shield: true,
      image: "lothlorien.png", portrait: "foes/guardian-doriath.png", tier: 5,
    },
    "glorfindel-valar": {
      id: "glorfindel-valar", name: "Glorfindel · Señor dorado", nivel: 11,
      look: "Cabello de oro, capa blanca, espada que brilla sin presumir. No es Third Age — es el héroe que ya cayó una vez.",
      bo: 88, bd: 24, armor: "malla", hits: 55, weapon: "espada ancha", shield: false,
      image: "rivendel.png", portrait: "foes/glorfindel.png", tier: 7, boss: true,
    },
    "galadriel-joven": {
      id: "galadriel-joven", name: "Artanis · Galadriel joven", nivel: 10,
      look: "Plata y oro en el cabello. Ojos que ven demasiado. En Gondolin aún no es reina — ya es promesa.",
      bo: 82, bd: 22, armor: "malla", hits: 48, weapon: "espada ancha", shield: false,
      image: "lothlorien.png", portrait: "foes/galadriel-joven.png", tier: 6, boss: true,
    },
    "feanor-rey": {
      id: "feanor-rey", name: "Espíritu de Fëanor", nivel: 12,
      look: "Ojos de fuego. Armadura dorada manchada de juramento. No perdona — ni a vos.",
      bo: 94, bd: 26, armor: "coraza", hits: 60, weapon: "espadon", shield: false,
      image: "rivendel.png", portrait: "foes/feanor-rey.png", tier: 7, boss: true,
    },
    "arana-madre": {
      id: "arana-madre", name: "Madre de las Telarañas", nivel: 9,
      look: "Patas como pilares negros. Ojos como lunas envenenadas. Ungoliant dejó hijas — esta es la mayor.",
      bo: 72, bd: 20, armor: "none", hits: 65, weapon: "daga", shield: false,
      image: "fangorn.png", portrait: "foes/arana-madre.png", tier: 6, boss: true,
    },
    "ungoliant-hija": {
      id: "ungoliant-hija", name: "Hija de Ungoliant", nivel: 10,
      look: "Vacío con patas. Devora luz. El veneno no es lo peor — lo peor es el hambre.",
      bo: 78, bd: 24, armor: "none", hits: 70, weapon: "daga", shield: false,
      image: "fangorn.png", portrait: "foes/ungoliant-hija.png", tier: 7, boss: true,
    },
    "balrog-lord": {
      id: "balrog-lord", name: "Balrog de Gothmog", nivel: 13,
      look: "Alas de sombra. Látigo de fuego. No es menor — es señor de Thangorodrim.",
      bo: 98, bd: 28, armor: "coraza", hits: 90, weapon: "espadon", shield: false,
      image: "puertas-moria.png", portrait: "foes/balrog-lord.png", tier: 7, boss: true,
    },
    "dragon-glaurung": {
      id: "dragon-glaurung", name: "Dragón sin alas · Glaurung", nivel: 14,
      look: "Serpiente de escamas y mentira. Ojos que mandan antes que el aliento. Primera Edad en carne.",
      bo: 100, bd: 30, armor: "coraza", hits: 95, weapon: "espadon", shield: false,
      image: "erebor.png", portrait: "foes/dragon-glaurung.png", tier: 7, boss: true,
    },
    "troll-montana": {
      id: "troll-montana", name: "Troll de las Montañas", nivel: 6,
      look: "Piedra viva con hambre. Más rápido que un troll común — más tonto que un balrog.",
      bo: 64, bd: 10, armor: "endurecido", hits: 48, weapon: "garrote", shield: false,
      image: "trollshaws.png", portrait: "foes/troll-montana.png", tier: 4,
    },
    "troll-cueva-grande": {
      id: "troll-cueva-grande", name: "Troll de las cavernas", nivel: 7,
      look: "Demasiado grande para el techo. La cueva gime cuando se mueve.",
      bo: 70, bd: 8, armor: "coraza", hits: 58, weapon: "garrote", shield: false,
      image: "trollshaws.png", portrait: "foes/troll-cueva-grande.png", tier: 5, boss: true,
    },
    "uruk-elite": {
      id: "uruk-elite", name: "Uruk élite de Mordor", nivel: 6,
      look: "Negro, alto, sin piedad. La marca de la Mano Blanca — o peor.",
      bo: 62, bd: 16, armor: "malla", hits: 36, weapon: "espada ancha", shield: true,
      image: "batalla-orco.png", portrait: "foes/uruk-elite.png", tier: 4,
    },
    annatar: {
      id: "annatar", name: "Annatar · Señor de los Regalos", nivel: 11,
      look: "Belleza perfecta. Sonrisa que enseña a forjar — y a obedecer.",
      bo: 86, bd: 24, armor: "malla", hits: 52, weapon: "espada ancha", shield: false,
      image: "fornost.png", portrait: "foes/annatar.png", tier: 7, boss: true,
    },
    eonwe: {
      id: "eonwe", name: "Eönwë · heraldo de Manwë", nivel: 12,
      look: "Armadura blanca de Valinor. Espada que no duda. Maiar en plenitud de guerra.",
      bo: 92, bd: 26, armor: "coraza", hits: 58, weapon: "espadon", shield: true,
      image: "rivendel.png", portrait: "foes/eonwe.png", tier: 7, boss: true,
    },
    "noldor-exilio": {
      id: "noldor-exilio", name: "Noldor exiliado", nivel: 5,
      look: "Orgullo gastado. Filo aún fino. El juramento no se lava.",
      bo: 58, bd: 18, armor: "malla", hits: 30, weapon: "espada ancha", shield: true,
      image: "rivendel.png", portrait: "foes/noldor-exilio.png", tier: 4,
    },
    "orco-gundabad-cap": {
      id: "orco-gundabad-cap", name: "Capitán de Gundabad", nivel: 8,
      look: "Corona de hierro. La cuna de los orcos tiene dueño.",
      bo: 76, bd: 18, armor: "coraza", hits: 52, weapon: "hacha", shield: true,
      image: "paso-alto.png", portrait: "foes/orco-gundabad-cap.png", tier: 5, boss: true,
    },
    "warg-alfa": {
      id: "warg-alfa", name: "Warg alfa", nivel: 5,
      look: "El más grande de la manada. La silla no es opción — es conquista.",
      bo: 52, bd: 14, armor: "none", hits: 40, weapon: "daga", shield: false,
      image: "batalla-lobo.png", portrait: "foes/warg-alfa.png", tier: 4,
    },
    nazgul: {
      id: "nazgul", name: "Nazgûl · Espectro del Anillo", nivel: 9,
      look: "No hay rostro. Hay anillo. El miedo llega antes que la espada.",
      bo: 80, bd: 28, armor: "none", hits: 45, weapon: "espada ancha", shield: false,
      image: "tumulos.png", portrait: "foes/nazgul.png", tier: 6, boss: true,
    },
    "istari-corrupto": {
      id: "istari-corrupto", name: "Istari corrompido", nivel: 10,
      look: "Barba gris manchada. Bastón torcido. Poder sin sabiduría — la peor mezcla.",
      bo: 84, bd: 22, armor: "malla", hits: 50, weapon: "espadon", shield: false,
      image: "fornost.png", portrait: "foes/istari-corrupto.png", tier: 6, boss: true,
    },
    "goblin-profundo": {
      id: "goblin-profundo", name: "Goblin de las profundidades", nivel: 3,
      look: "Piel pálida. Ojos grandes. Nació donde no hay sol.",
      bo: 42, bd: 10, armor: "cuero", hits: 22, weapon: "daga", shield: false,
      image: "batalla-orco.png", portrait: "foes/goblin-profundo.png", tier: 2,
    },
    "maiar-luz": {
      id: "maiar-luz", name: "Maiar de la luz", nivel: 10,
      look: "Gracia sin sombra. Poder que no pide permiso — pero hoy mide.",
      bo: 86, bd: 24, armor: "none", hits: 55, weapon: "espadon", shield: false,
      image: "rivendel.png", portrait: "foes/maiar-luz.png", tier: 6, boss: true,
    },
  };

  const FOE_POOLS = {
    comarca: ["rufian", "borracho", "ladron-posada", "lobo"],
    yermo: ["rufian", "bandido", "ladron-caravana", "lobo", "lobo-alfa", "lobo-niebla", "warg"],
    bree: ["rufian", "bandido", "ladron-posada", "borracho"],
    trollshaws: ["troll", "troll-colosal", "troll-cueva-grande", "troll-montana"],
    misty: ["orco-montana", "troll-montana", "warg-alfa", "goblin-profundo"],
    moria: ["goblin-profundo", "orco", "troll-cueva-grande", "balrog-lord", "balrog-menor"],
    bosque: ["lobo-niebla", "araña", "orco-arquero", "elfo-oscuro"],
    rohan: ["dunlendino", "bandido", "warg", "huarg-hay", "orco-montana"],
    gondor: ["orco-mordor", "espectro-morgul", "numenoreano-negro", "bandido"],
    mordor: ["orco-mordor", "uruk-elite", "nazgul", "espectro-morgul", "teniente-barad"],
    rhun: ["jinete-oriental", "ladron-caravana", "orco-mordor", "warg"],
    rhovanion: ["orco-montana", "enano-mesquin", "warg", "dragon-menor"],
    tumulos: ["tumulario", "tumulario-rey", "espectros"],
    "dol-guldur": ["nazgul", "istari-corrupto", "espectro-morgul", "annatar"],
    anduin: ["orco", "warg", "bandido", "lobo-alfa"],
    lorien: ["orco-arquero", "goblin", "elfo-oscuro"],
    angband: ["orco-angband", "maiar-corrupto", "dragon-glaurung", "balrog-lord", "ungoliant-hija", "feanor-rey"],
    gondolin: ["espia-gondolin", "orco-angband", "glorfindel-valar", "galadriel-joven", "maiar-corrupto"],
    doriath: ["guardian-doriath", "arana-madre", "ungoliant-hija", "elfo-oscuro"],
    nargothrond: ["orco-angband", "feanoriano", "noldor-exilio", "dragon-glaurung"],
    hithlum: ["feanoriano", "orco-angband", "feanor-rey", "warg-alfa"],
    falas: ["orco-angband", "eonwe", "noldor-exilio", "maiar-luz"],
    sirion: ["lobo-hithlum", "teniente-sauron", "annatar", "nazgul"],
    eregion: ["teniente-sauron", "annatar", "elfo-oscuro", "istari-corrupto"],
    lindon: ["galadriel-joven", "noldor-exilio", "eonwe", "uruk-elite"],
    himring: ["feanoriano", "feanor-rey", "orco-angband", "maiar-corrupto"],
    dorthonion: ["orco-angband", "troll-montana", "warg-alfa", "noldor-exilio"],
    nevrast: ["lobo-hithlum", "noldor-exilio", "goblin-profundo"],
    ossiriand: ["arana-madre", "ungoliant-hija", "arana-ungol", "guardian-doriath"],
  };

  /** Armaduras equipables. */
  const ARMORS = [
    { id: "sin", name: "Sin armadura", armor: "none", db: 0, detail: "Ropa de viaje." },
    { id: "cuero", name: "Armadura de cuero", armor: "cuero", db: 5, detail: "Ligera. +5 DB · AT cuero." },
    { id: "endurecido", name: "Cuero endurecido", armor: "endurecido", db: 8, detail: "+8 DB · AT endurecido." },
    { id: "malla", name: "Cota de malla", armor: "malla", db: 12, detail: "+12 DB · AT malla." },
    { id: "coraza", name: "Coraza", armor: "coraza", db: 18, detail: "+18 DB · AT coraza." },
  ];

  /** Armas legendarias — drops raros o jefes. */
  const LEGENDARY_WEAPONS = [
    { id: "narsil-rota", name: "Fragmento de Narsil", armaId: "espada-ancha", bonus: 18,
      epithet: "La hoja que cortó el Anillo",
      detail: "No es la espada entera — pero el acero recuerda a Sauron.",
      minLevel: 8, weight: 2 },
    { id: "hoja-valar", name: "Hoja de los Valar", armaId: "espada-ancha", bonus: 20,
      epithet: "Luz en el filo",
      detail: "Forjada antes del sol. Brilla cuando el mal está cerca.",
      minLevel: 10, weight: 1 },
    { id: "hacha-durin", name: "Hacha de Durin", armaId: "hacha", bonus: 16,
      epithet: "Runas bajo el filo",
      detail: "Moria la olvidó. Vos no.",
      minLevel: 6, weight: 3 },
    { id: "arcorivendel", name: "Arco de Rivendel", armaId: "arco-largo", bonus: 15,
      epithet: "Canto de la cuerda",
      detail: "Élfico. La flecha llega donde la ira no alcanza.",
      minLevel: 5, weight: 3 },
    { id: "daga-numenor", name: "Daga númenóreana", armaId: "daga", bonus: 14,
      epithet: "Plata de Westernesse",
      detail: "Pequeña. Exacta. Como el reino que la forjó.",
      minLevel: 4, weight: 4 },
    { id: "maza-beorn", name: "Maza de Beorn", armaId: "maza", bonus: 17,
      epithet: "Peso de oso",
      detail: "Un solo golpe puede cambiar la conversación.",
      minLevel: 7, weight: 2 },
    { id: "espada-rohir", name: "Herugrim menor", armaId: "espada-ancha", bonus: 16,
      epithet: "Acero de la Marca",
      detail: "No es la espada del rey — pero el cuerno la reconoce.",
      minLevel: 6, weight: 3 },
    { id: "garrote-troll", name: "Garrote de troll", armaId: "maza", bonus: 12,
      epithet: "Piedra y odio",
      detail: "Demasiado pesado para un hombre común. Vos no sos común.",
      minLevel: 3, weight: 5 },
  ];

  /** Plantillas de mascota — encuentro aleatorio en viaje. */
  const PETS = [
    { id: "lobo-fiel", name: "Lobo herido", species: "lobo", help: "attack",
      look: "Un lobo yermo, pata rota. Si lo curás, no se va.",
      bo: 18, bd: 8, hits: 22, growth: 1.15 },
    { id: "cuervo-vigia", name: "Cuervo mensajero", species: "ave", help: "scout",
      look: "Posado en tu hombro. No habla — avisa.",
      bo: 8, bd: 12, hits: 12, growth: 1.1 },
    { id: "perro-posada", name: "Sabueso de posada", species: "perro", help: "defense",
      look: "Te siguió desde Bree. Huele mejor que vos.",
      bo: 12, bd: 16, hits: 18, growth: 1.12 },
    { id: "aguila-viento", name: "Águila de las cumbres", species: "ave", help: "attack",
      look: "Sombra sobre el paso. Garras, no silla. El viento la conoce.",
      bo: 22, bd: 12, hits: 18, growth: 1.14 },
  ];

  /** Lugares del este — merge en MUNDO. */
  const EAST_PLACES = [
    {
      id: "minas-morgul", name: "Minas Morgul", km: 1550, x: 74, y: 94,
      terrain: "montanoso", density: "deshabitado", region: "mordor",
      kind: "ruin", shopTier: 1, hub: true,
      unveil: "mordor",
      image: "fornost.png",
      caption: "Ciudad del Rey Brujo. Luz enferma. El aire sabe a traición.",
      mentor: { title: "un explorador de Ithilien", voice: "humano", line: "No mires arriba demasiado. La luna de acá no es la misma." },
    },
    {
      id: "morannon", name: "Puerta Negra de Mordor", km: 1600, x: 78, y: 96,
      terrain: "despejado", density: "deshabitado", region: "mordor",
      kind: "landmark", shopTier: 0,
      unveil: "mordor",
      image: "fornost.png",
      caption: "Morannon. Hierro y ojo. El este termina acá — o empieza.",
    },
    {
      id: "barad-dur-vista", name: "Vista a Barad-dûr", km: 1650, x: 82, y: 98,
      terrain: "montanoso", density: "deshabitado", region: "mordor",
      kind: "landmark", shopTier: 0,
      unveil: "mordor",
      image: "fornost.png",
      caption: "No es la torre — es verla. Eso basta para que el corazón mienta.",
    },
    {
      id: "rhun-camp", name: "Campamento de Rhûn", km: 1700, x: 88, y: 88,
      terrain: "despejado", density: "moderado", region: "rhun",
      kind: "town", hub: true, shopTier: 3,
      image: "tharbad.png",
      caption: "Tiendas rojas, carros, acero lacado. El este comercia en voz baja.",
      mentor: { title: "un embajador de caravana", voice: "humano", line: "Rhûn no es Mordor — pero tampoco es Bree. Negociá con los ojos abiertos." },
    },
    {
      id: "umbar-muelles", name: "Muelles del Sur", km: 1580, x: 62, y: 98,
      terrain: "camino", density: "moderado", region: "harad",
      kind: "town", hub: true, shopTier: 3,
      image: "tharbad.png",
      caption: "Velas negras. Corsarios. Oro que huele a sal y a sangre.",
      mentor: { title: "un contramaestre gris", voice: "humano", line: "El mar no perdona. Tampoco cobra barato." },
    },
  ];

  const EAST_EDGES = [
    ["osgiliath", "minas-morgul", 35, "Ithilien · sombra"],
    ["minas-morgul", "morannon", 30, "hacia Morannon"],
    ["morannon", "barad-dur-vista", 40, "vista al ojo"],
    ["minas-tirith", "umbar-muelles", 200, "sur · costa"],
    ["erebor", "rhun-camp", 350, "este · largo"],
    ["dale", "rhun-camp", 320, "caravana oriental"],
    ["morannon", "rhun-camp", 280, "circunvalación norte"],
  ];

  function mergeFoes() {
    const K = window.COMBATE;
    if (!K || !K.FOES) return;
    Object.keys(EXTRA_FOES).forEach((id) => {
      if (!K.FOES[id]) K.FOES[id] = EXTRA_FOES[id];
    });
    Object.keys(FOE_POOLS).forEach((reg) => {
      K.FOE_VARIANTS[reg] = FOE_POOLS[reg];
    });
  }

  function inferFoeIntent(foe, pl, intent) {
    if (intent) return intent;
    if (foe && foe._intent) return foe._intent;
    const base = Number(foe && foe.nivel) || 1;
    if (base <= pl - 3) return "prey";
    if (base >= pl + 4) return "limit";
    return "peer";
  }

  function scaleFoeByLevel(foe, pjLevel, regionTier, eraMult, intent) {
    const out = Object.assign({}, foe);
    const pj = window.ROL_PJ;
    const pl = (window.ISTARI && window.ISTARI.combatLevel)
      ? window.ISTARI.combatLevel(pj || { nivel: pjLevel })
      : Math.max(1, Number(pjLevel) || 1);
    const base = Number(out.nivel) || 1;
    const tier = Number(regionTier) || 1;
    const em = Number(eraMult) || 1;
    intent = inferFoeIntent(out, pl, intent);
    out._intent = intent;
    out.nivelBase = base;

    let target = base;
    if (intent === "prey") {
      target = base + (em > 1.25 ? 1 : 0);
    } else if (intent === "peer") {
      target = Math.round(pl * 0.92 + Math.max(0, tier - 2) * 0.35);
      target = Math.max(base, Math.min(pl + 1, target));
    } else if (intent === "hunter") {
      target = Math.max(base, Math.round(pl + 2 + Math.min(2, (em - 1) * 2)));
    } else if (intent === "limit") {
      target = Math.max(base, Math.round(pl + 4 + Math.min(3, (em - 1) * 2)));
      out.overmatch = true;
    }

    const diff = target - base;
    if (diff > 0) {
      out.bo = (out.bo || 40) + diff * 4;
      out.hits = (out.hits || 20) + diff * 5;
      out.bd = (out.bd || 10) + Math.floor(diff * 0.8);
      out.nivel = target;
      if (intent === "hunter" && !/enviado|caza/i.test(out.name)) {
        out.name = out.name + " · enviado";
      } else if (intent === "limit" && !/sin medida/i.test(out.name)) {
        out.name = out.name + " · sin medida";
      } else if (intent === "peer" && diff >= 2) {
        out.name = out.name + " (veterano)";
      }
    } else if (intent === "prey" && pl >= base + 3 && !/\(menor\)/i.test(out.name)) {
      out.name = out.name + " (menor)";
    }
    out.hitsNow = out.hits;
    return out;
  }

  function regionTier(region) {
    const t = {
      comarca: 1, yermo: 1, bree: 2, trollshaws: 2, misty: 3, moria: 4,
      bosque: 3, rohan: 3, gondor: 4, mordor: 5, rhun: 4, rhovanion: 3,
      lorien: 3, anduin: 2, "dol-guldur": 4, tumulos: 3, gundabad: 4,
      angband: 7, gondolin: 6, doriath: 6, nargothrond: 5, hithlum: 5,
      falas: 4, sirion: 5, eregion: 5, lindon: 4, himring: 5, dorthonion: 4,
      nevrast: 4, brethil: 3, "ered-luin": 3,
    };
    return t[region] || 2;
  }

  function pickLegendary(pj, rich, rng, eraMult) {
    const rnd = rng || Math.random;
    const em = Math.max(0.3, Number(eraMult) || 1);
    const lv = (pj && pj.nivel) || 1;
    const pool = LEGENDARY_WEAPONS.filter((w) => lv >= (w.minLevel || 1));
    if (!pool.length) return null;
    const roll = rnd();
    const richCap = Math.min(0.88, 0.28 * em);
    const poorCap = Math.min(0.45, 0.08 * em);
    if (!rich && roll > poorCap) return null;
    if (rich && roll > richCap) return null;
    const total = pool.reduce((n, w) => n + (w.weight || 1), 0);
    let r = rnd() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight || 1;
      if (r <= 0) {
        const w = pool[i];
        const eraBonus = Math.round((em - 1) * 6);
        const bonus = w.bonus + eraBonus;
        return {
          kind: "arma",
          unique: true,
          unsellable: false,
          legendary: true,
          armaId: w.armaId,
          bonus: bonus,
          name: w.name + " +" + bonus,
          epithet: w.epithet,
          detail: w.detail + " · legendario · +" + bonus + (eraBonus ? " · poder de época" : ""),
        };
      }
    }
    return null;
  }

  function rollArmorFind(rich, rng) {
    const rnd = rng || Math.random;
    if (rnd() > (rich ? 0.35 : 0.12)) return null;
    const opts = ARMORS.filter((a) => a.id !== "sin");
    const pick = opts[Math.floor(rnd() * opts.length)];
    return {
      kind: "armadura",
      armorId: pick.id,
      name: pick.name,
      detail: pick.detail,
      db: pick.db,
      armor: pick.armor,
    };
  }

  function armorById(id) {
    return ARMORS.find((a) => a.id === id) || ARMORS[0];
  }

  function playerArmorTier(pj) {
    if (pj && pj.armorId) {
      const a = armorById(pj.armorId);
      return a.armor || "none";
    }
    if (!pj || !pj.ranks) return "none";
    const r = pj.ranks;
    if ((r.mm_coraza || 0) >= 3) return "coraza";
    if ((r.mm_malla || 0) >= 3) return "malla";
    if ((r.mm_cuero_end || 0) >= 3) return "endurecido";
    if ((r.mm_cuero || 0) >= 3) return "cuero";
    return "none";
  }

  function playerArmorDb(pj) {
    let n = 0;
    if (pj && pj.armorId) {
      const a = armorById(pj.armorId);
      n += a.db || 0;
    }
    return n;
  }

  function arcFor(placeId) {
    return MAIN_ARCS[placeId] || null;
  }

  function nextMainQuest(placeId, questsDone) {
    const arc = arcFor(placeId);
    if (!arc) return null;
    const done = questsDone || [];
    for (let i = 0; i < arc.quests.length; i++) {
      const q = arc.quests[i];
      if (done.indexOf(q.id) < 0) {
        if (i === 0 || done.indexOf(arc.quests[i - 1].id) >= 0) {
          return Object.assign({ at: placeId, main: true, arcTitle: arc.title }, q);
        }
        return null;
      }
    }
    return null;
  }

  const ARC_ORDER = ["bree", "rivendel", "edoras", "erebor", "minas-tirith", "minas-morgul", "rhun-camp", "umbar-muelles"];

  function placeLabel(id) {
    const C = window.CAMINO;
    const p = C && C.placeById ? C.placeById(id) : null;
    return (p && p.name) || id;
  }

  function mentorLabel(id) {
    const C = window.CAMINO;
    const p = C && C.placeById ? C.placeById(id) : null;
    return (p && p.mentor && p.mentor.title) || "el tablero de misiones";
  }

  function delveLabel(id) {
    const D = window.DELVES;
    const s = D && D.get ? D.get(id) : null;
    return (s && s.title) || id;
  }

  function findQuestMeta(qid) {
    if (!qid) return null;
    const ids = Object.keys(MAIN_ARCS);
    for (let i = 0; i < ids.length; i++) {
      const hid = ids[i];
      const arc = MAIN_ARCS[hid];
      const qi = arc.quests.findIndex((q) => q.id === qid);
      if (qi >= 0) {
        return { hubId: hid, arc: arc, quest: arc.quests[qi], index: qi, total: arc.quests.length };
      }
    }
    return null;
  }

  function arcClosed(hubId, done) {
    const arc = MAIN_ARCS[hubId];
    if (!arc) return false;
    return arc.quests.every((q) => done.indexOf(q.id) >= 0);
  }

  /**
   * Estado de la misión principal: vigente / para explorar / para entregar / cerrada.
   * Es el hilo de la historia del PJ — no un cartel de recompensas.
   */
  function storyStatus(S) {
    S = S || {};
    const done = S.questsDone || [];
    const visited = S.visited || [];

    if (!S.callDone) {
      if (S.callMission) {
        const c = S.callMission;
        const where = placeLabel(c.placeId);
        return {
          kind: "call",
          state: "vigente",
          title: "La llamada",
          name: c.name,
          hud: "★ La llamada · vigente · " + c.name,
          line: "Tu primera misión real — el empujón que cierra el hogar.",
          next: "Para terminar: escuchá a " + (c.caller || "quien te busca") + " en " + where + ".",
          detail: c.detail || "",
          placeId: c.placeId,
          who: c.caller,
          closed: false,
          step: 1,
          total: 1,
        };
      }
      return {
        kind: "call",
        state: "dormida",
        title: "La llamada",
        name: "Todavía no despertó",
        hud: "★ Historia · la llamada aún no despertó",
        line: "La misión principal todavía no arrancó. Es tu primera arma en la historia: no un filo, un empujón.",
        next: "Llegá a una ciudad que no sea tu hogar. Ahí alguien te va a buscar.",
        detail: "",
        closed: false,
        step: 0,
        total: 1,
      };
    }

    let meta = findQuestMeta(S.questActive);
    if (!meta && S.storyHub && !arcClosed(S.storyHub, done)) {
      const n = nextMainQuest(S.storyHub, done);
      if (n) meta = findQuestMeta(n.id);
    }
    if (!meta) {
      for (let i = 0; i < ARC_ORDER.length; i++) {
        const hid = ARC_ORDER[i];
        if (visited.indexOf(hid) < 0) continue;
        const n = nextMainQuest(hid, done);
        if (n) {
          meta = findQuestMeta(n.id);
          break;
        }
      }
    }
    if (!meta) {
      for (let i = 0; i < ARC_ORDER.length; i++) {
        const n = nextMainQuest(ARC_ORDER[i], done);
        if (n) {
          meta = findQuestMeta(n.id);
          break;
        }
      }
    }

    if (meta) {
      const q = meta.quest;
      const nDone = meta.arc.quests.filter((x) => done.indexOf(x.id) >= 0).length;
      const isActive = S.questActive === q.id;
      const where = placeLabel(meta.hubId);
      const who = mentorLabel(meta.hubId);
      let state = isActive ? "vigente" : "disponible";
      let next = "Para " + (isActive ? "cerrar" : "tomar") + ": Misiones del lugar en " + where + " · hablá con " + who + ".";
      const DV = window.DELVES;
      const pj = window.ROL_PJ;
      if (q.requiresDelve) {
        const ok = DV && DV.isDelveComplete ? DV.isDelveComplete(q.requiresDelve, pj) : false;
        if (!ok) {
          state = isActive ? "explorar" : "disponible";
          next = "Para terminar: explorá " + delveLabel(q.requiresDelve) + " y volvé a " + where + " a hablar con " + who + ".";
        } else {
          state = "entregar";
          next = "Exploración hecha. Para cerrar: hablá con " + who + " en " + where + " (Misiones del lugar).";
        }
      }
      const tag = {
        vigente: "vigente",
        disponible: "disponible",
        explorar: "falta explorar",
        entregar: "para entregar",
      }[state];
      return {
        kind: "arc",
        state: state,
        title: meta.arc.title,
        name: q.name,
        hubId: meta.hubId,
        step: Math.min(meta.total, nDone + 1),
        total: meta.total,
        hud: "★ " + q.name + " · " + tag + " · " + nDone + "/" + meta.total,
        line: "Arco principal · " + meta.arc.title + " · paso " + (nDone + 1) + " de " + meta.total,
        next: next,
        detail: q.detail || "",
        placeId: meta.hubId,
        who: who,
        closed: false,
      };
    }

    const closedTitles = [];
    ARC_ORDER.forEach((hid) => {
      if (arcClosed(hid, done)) closedTitles.push(MAIN_ARCS[hid].title);
    });
    const nextHub = ARC_ORDER.find((hid) => !arcClosed(hid, done));
    if (nextHub) {
      return {
        kind: "next-hub",
        state: "viajar",
        title: MAIN_ARCS[nextHub].title,
        name: "El mapa pide " + placeLabel(nextHub),
        hud: "★ Viajá a " + placeLabel(nextHub) + " · ahí sigue el arco",
        line: closedTitles.length
          ? "Cerraste: " + closedTitles.join(" · ") + "."
          : "La llamada está cumplida. El este todavía no habló.",
        next: "Para seguir la historia principal: andá a " + placeLabel(nextHub) + " y hablá con " + mentorLabel(nextHub) + ".",
        placeId: nextHub,
        who: mentorLabel(nextHub),
        closed: false,
        step: closedTitles.length,
        total: ARC_ORDER.length,
      };
    }

    return {
      kind: "done",
      state: "cerrada",
      title: "La Tierra Media",
      name: "Los arcos que tomaste están escritos",
      hud: "★ Historia principal · arcos cerrados",
      line: "Misión principal: cumplida en los lugares que pisaste.",
      next: "El mapa sigue. Las misiones de cartel no son el arco.",
      detail: closedTitles.join(" · "),
      closed: true,
      step: ARC_ORDER.length,
      total: ARC_ORDER.length,
    };
  }

  function petTemplate(id) {
    return PETS.find((p) => p.id === id) || null;
  }

  function petStatsAtLevel(tpl, nivel) {
    const n = Math.max(1, Number(nivel) || 1);
    const g = (tpl && tpl.growth) || 1.12;
    let bo = tpl.bo || 10;
    let bd = tpl.bd || 8;
    let hits = tpl.hits || 15;
    for (let i = 1; i < n; i++) {
      bo = Math.round(bo * g);
      bd = Math.round(bd * g);
      hits = Math.round(hits * g);
    }
    return { bo, bd, hits };
  }

  function petXpNeed(pet) {
    return Math.round(80 * Math.pow((pet && pet.nivel) || 1, 1.4));
  }

  function normalizePet(pet) {
    if (!pet) return pet;
    if (pet.id === "pony-fiel" || pet.species === "pony") {
      const tpl = petTemplate("aguila-viento");
      if (!tpl) return pet;
      const nivel = pet.nivel || 1;
      const st = petStatsAtLevel(tpl, nivel);
      return Object.assign({}, tpl, {
        nivel: nivel,
        xp: pet.xp || 0,
        bo: st.bo,
        bd: st.bd,
        hits: st.hits,
        hitsNow: st.hits,
      });
    }
    return pet;
  }

  function petGrowth(pet, xpGain) {
    if (!pet) return pet;
    pet.xp = (pet.xp || 0) + (xpGain || 0);
    const need = petXpNeed(pet);
    if (pet.xp >= need) {
      pet.xp -= need;
      pet.nivel = (pet.nivel || 1) + 1;
      const g = pet.growth || 1.12;
      pet.bo = Math.round((pet.bo || 10) * g);
      pet.bd = Math.round((pet.bd || 8) * g);
      pet.hits = Math.round((pet.hits || 15) * g);
      pet.hitsNow = pet.hits;
    }
    return pet;
  }

  function rollPetEncounter(rng) {
    const rnd = rng || Math.random;
    if (rnd() > 0.04) return null;
    const p = PETS[Math.floor(rnd() * PETS.length)];
    return Object.assign({}, p, {
      nivel: 1,
      xp: 0,
      hitsNow: p.hits,
    });
  }

  function mergeWorld() {
    const M = window.MUNDO;
    const C = window.CAMINO;
    if (!C || !M) return;
    EAST_PLACES.forEach((p) => {
      const ex = C.placeById(p.id);
      if (ex) Object.assign(ex, p);
      else { p.links = []; C.PLACES.push(p); }
    });
    EAST_EDGES.forEach((e) => {
      if (C._linkEdge) C._linkEdge(e[0], e[1], e[2], e[3]);
    });
  }

  return {
    MAIN_ARCS,
    EXTRA_FOES,
    FOE_POOLS,
    ARMORS,
    LEGENDARY_WEAPONS,
    PETS,
    EAST_PLACES,
    mergeFoes,
    mergeWorld,
    scaleFoeByLevel,
    regionTier,
    pickLegendary,
    rollArmorFind,
    armorById,
    playerArmorTier,
    playerArmorDb,
    arcFor,
    nextMainQuest,
    storyStatus,
    petGrowth,
    petXpNeed,
    normalizePet,
    rollPetEncounter,
  };
})();
