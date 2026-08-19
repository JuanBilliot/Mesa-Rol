/**
 * Crecimiento por épocas: ciudades, cuevas, encuentros de canon, botín acorde.
 * Se fusiona al boot. No pisa el Gran Camino: lo ensancha.
 */
window.EDAD = (function () {
  function R(id, name, prose, exits, extra) {
    return Object.assign({ id: id, name: name, prose: prose, exits: exits.split(" ") }, extra || {});
  }

  /** Bandas de botín por peso del adversario. Un ladrón de Bree no suelta un látigo de Angband. */
  const BANDS = {
    1: { gold: [1, 9], relic: 0, weapon: 0, junk: true, flavor: "Monedas sucias, un pañuelo, nada que merezca un canto." },
    2: { gold: [6, 22], relic: 0.04, weapon: 0.08, junk: true, flavor: "Botín de camino. Sirve. No ilumina." },
    3: { gold: [14, 40], relic: 0.1, weapon: 0.16, junk: false, flavor: "Alguien había robado con método." },
    4: { gold: [28, 75], relic: 0.22, weapon: 0.28, junk: false, flavor: "Acero de verdad. El zurrón pesa distinto." },
    5: { gold: [50, 130], relic: 0.4, weapon: 0.42, junk: false, flavor: "Esto no se halló en una posada." },
    6: { gold: [90, 240], relic: 0.72, weapon: 0.55, junk: false, flavor: "El cuerpo suelta lo que el miedo guardaba." },
    7: { gold: [140, 420], relic: 0.9, weapon: 0.7, junk: false, flavor: "Leyenda. El suelo todavía tiembla." },
  };

  const UNIQUES = {
    rufian: { name: "Bolsa de peaje inventado", detail: "Cobre, un dado marcado, una lista de nombres de Bree.", junk: true },
    "ladron-posada": { name: "Ganzúa torcida", detail: "Sirvió. Ya no. Un par de monedas en el mango.", junk: true },
    "ladron-caravana": { name: "Mapa de atajos cobrados", detail: "Rutas que no figuran en el Camino. Tinta barata.", junk: true },
    gothmog: {
      name: "Látigo de fuego de Angband",
      detail: "No es el de Gothmog entero — un tramo. El cuero aún huele a Thangorodrim.",
      armaId: "hacha", bonus: 22, epithet: "Señor de Balrogs", legendary: true,
    },
    carcharoth: {
      name: "Colmillo de Carcharoth",
      detail: "El que peleó con Huan. El veneno de Morgoth todavía pica el metal si lo montás en empuñadura.",
      armaId: "daga", bonus: 18, epithet: "Fauces de Angband", legendary: true,
    },
    "rey-brujo": {
      name: "Astilla de hoja de Morgul",
      detail: "No es la que hirió al Portador. Es hermana. No se vende. No se olvida.",
      armaId: "daga", bonus: 20, epithet: "Rey de Angmar", legendary: true,
    },
    saruman: {
      name: "Llave de la Mano Blanca",
      detail: "Orthanc no entrega el palantir. Entrega la llave de quien creyó mandar el cristal.",
      legendary: true, relicOnly: true,
    },
    "sauron-sombra": {
      name: "Eco del Anillo",
      detail: "No es el Anillo. Es el hueco. Quema la palma si lo apretás demasiado.",
      legendary: true, relicOnly: true,
    },
    "balrog-lord": {
      name: "Cuerno de sombra de Khazad-dûm",
      detail: "Durin lo oyó. Vos lo sostuviste. El fuego antiguo deja rastros.",
      armaId: "hacha", bonus: 19, epithet: "Despertado", legendary: true,
    },
    narlach: {
      name: "Circlet del Trono Vacío",
      detail: "Narlach lo forjó para sentarse donde Sauron ya no está. La Cuarta Edad no pidió heredero.",
      armaId: "espada-ancha", bonus: 21, epithet: "Heredero de la Sombra", legendary: true,
    },
    "dragon-glaurung": {
      name: "Escama del Padre de Dragones",
      detail: "Glaurung no se despoja fácil. Esta cayó. El oro de Nargothrond reconoce el olor.",
      legendary: true, relicOnly: true,
    },
  };

  const JUNK = [
    { name: "Pañuelo sucio", detail: "Huele a cerveza de Bree." },
    { name: "Daga oxidada", detail: "No corta. Estorba." },
    { name: "Dados marcados", detail: "La suerte ya estaba escrita." },
    { name: "Lista de deudas", detail: "Nombres. Cantidades. Miedo." },
    { name: "Botella vacía", detail: "El último trago se lo llevó otro." },
  ];

  function bandOf(kill) {
    const n = Number(kill && kill.nivel) || 1;
    const t = Number(kill && kill.tier) || (n <= 2 ? 1 : n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 6 : 7);
    const bump = (kill && kill.boss) ? 1 : 0;
    return Math.min(7, Math.max(1, t + bump));
  }

  function dropFor(kill) {
    if (!kill) return null;
    const id = kill.id || kill._foeId;
    const b = BANDS[bandOf(kill)] || BANDS[1];
    return {
      band: bandOf(kill),
      gold: b.gold,
      relic: b.relic,
      weapon: b.weapon,
      junk: b.junk,
      flavor: b.flavor,
      unique: UNIQUES[id] || null,
      name: kill.name || "el otro",
    };
  }

  const FOES = {
    gothmog: {
      id: "gothmog", name: "Gothmog · Señor de Balrogs", nivel: 13,
      look: "Fuego con corona. Látigo. Alas de sombra. No es un balrog: es el que los manda. Morgoth no baja; él sí.",
      bo: 102, bd: 32, armor: "none", hits: 96, weapon: "espadon", shield: false,
      image: "puertas-moria.png", portrait: "foes/maiar-corrupto.png", tier: 7, boss: true,
    },
    carcharoth: {
      id: "carcharoth", name: "Carcharoth · Fauces de Angband", nivel: 12,
      look: "El lobo que peleó con Huan. Veneno de Morgoth en el colmillo. El bosque se calla cuando respira.",
      bo: 94, bd: 28, armor: "none", hits: 88, weapon: "daga", shield: false,
      image: "batalla-lobo.png", portrait: "foes/warg-alfa.png", tier: 7, boss: true,
    },
    draugluin: {
      id: "draugluin", name: "Draugluin · padre de licántropos", nivel: 10,
      look: "Anterior a Carcharoth. Sauron lo crió en Tol-in-Gaurhoth. No es un warg: es el molde.",
      bo: 82, bd: 24, armor: "none", hits: 70, weapon: "daga", shield: false,
      image: "batalla-lobo.png", portrait: "foes/warg.png", tier: 6, boss: true,
    },
    "rey-brujo": {
      id: "rey-brujo", name: "el Rey Brujo de Angmar", nivel: 12,
      look: "Corona. Nada de cara. La voz parte el aire. En 1700 T.E. Angmar vive — y él manda Carn Dûm.",
      bo: 98, bd: 30, armor: "coraza", hits: 90, weapon: "espadon", shield: true,
      image: "fornost.png", portrait: "foes/nazgul.png", tier: 7, boss: true,
    },
    "rey-brujo-nueve": {
      id: "rey-brujo-nueve", name: "el Primero de los Nueve", nivel: 11,
      look: "Aún no es señor de Angmar. Ya no es hombre. El Anillo le acaba de quitar el nombre.",
      bo: 90, bd: 26, armor: "coraza", hits: 78, weapon: "espada ancha", shield: true,
      image: "fornost.png", portrait: "foes/nazgul.png", tier: 6, boss: true,
    },
    saruman: {
      id: "saruman", name: "Saruman de la Mano Blanca", nivel: 12,
      look: "La voz. El blanco que ya no es blanco. Orthanc a la espalda. No pide parlamento: lo impone.",
      bo: 96, bd: 28, armor: "none", hits: 82, weapon: "espadon", shield: false,
      image: "isengard.png", portrait: "foes/istari-corrupto.png", tier: 7, boss: true,
    },
    narlach: {
      id: "narlach", name: "Narlach · el Heredero de la Sombra", nivel: 13,
      look: "Maia menor que sirvió en las forjas de Sauron. El trono está vacío. Él cree que le toca. La Cuarta Edad no lo pidió.",
      bo: 100, bd: 30, armor: "coraza", hits: 92, weapon: "espadon", shield: false,
      image: "fornost.png", portrait: "foes/maiar-corrupto.png", tier: 7, boss: true,
    },
    "orco-angmar": {
      id: "orco-angmar", name: "Orco de Angmar", nivel: 5,
      look: "Frío del norte. Escudo negro. No patrulla el Camino: patrulla el reino del Brujo.",
      bo: 56, bd: 14, armor: "malla", hits: 30, weapon: "hacha", shield: true,
      image: "batalla-orco.png", portrait: "foes/orco-montana.png", tier: 3,
    },
    "jinete-angmar": {
      id: "jinete-angmar", name: "Jinete de Carn Dûm", nivel: 6,
      look: "Capa negra, caballo enfermizo. El norte de Eriador aprendió a no mirarlos de frente.",
      bo: 64, bd: 16, armor: "malla", hits: 34, weapon: "espada ancha", shield: true,
      image: "batalla-rufian.png", portrait: "foes/numenoreano-negro.png", tier: 4,
    },
    "corsario-elessar": {
      id: "corsario-elessar", name: "Corsario del sur rebelde", nivel: 4,
      look: "Umbar no se rindió del todo. Velas que no reconocen al rey Elessar.",
      bo: 50, bd: 12, armor: "cuero", hits: 26, weapon: "espada corta", shield: false,
      image: "batalla-rufian.png", portrait: "foes/ladron-caravana.png", tier: 3,
    },
    "cultista-narlach": {
      id: "cultista-narlach", name: "Cultista del Trono Vacío", nivel: 6,
      look: "Túnica de ceniza. Dice que Sauron no murió: cambió de sirviente. Narlach le cree.",
      bo: 60, bd: 14, armor: "cuero", hits: 32, weapon: "daga", shield: false,
      image: "fornost.png", portrait: "foes/istari-corrupto.png", tier: 4,
    },
    "enano-belegost": {
      id: "enano-belegost", name: "Guardián de Belegost", nivel: 5,
      look: "Mithril temprano. No es enemigo fácil: es prueba de las Ered Luin.",
      bo: 58, bd: 18, armor: "malla", hits: 34, weapon: "hacha", shield: true,
      image: "erebor.png", portrait: "foes/enano-mesquin.png", tier: 3,
    },
  };

  const PLACES = [
    /* ——— Primera Edad ——— */
    {
      id: "belegost", name: "Belegost", km: 230, x: 48, y: 36,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "ered-luin",
      kind: "town", hub: true, shopTier: 4, image: "erebor.png",
      caption: "Gabilgathol. Los Enanos del Anillo Azul forjan para Fingolfin — y para sí.",
      mentor: { title: "un señor de Belegost", voice: "enano", line: "El mithril todavía se porta con respeto. El este, no." },
      sides: [{ id: "belegost-minas", name: "Minas y cámaras de Gabilgathol" }],
    },
    {
      id: "nogrod", name: "Nogrod", km: 235, x: 54, y: 40,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "ered-luin",
      kind: "town", hub: true, shopTier: 4, image: "erebor.png",
      caption: "Tumunzahar. Los Nogrod pagan con joyas y con orgullo. Finrod lo sabe.",
      mentor: { title: "un maestro de Nogrod", voice: "enano", line: "El Narog nos debe gemas. Vos, todavía no." },
      sides: [{ id: "nogrod-minas", name: "Talleres y bóvedas de Nogrod" }],
    },
    {
      id: "barad-eithel", name: "Barad Eithel", km: 70, x: 16, y: 14,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "hithlum",
      kind: "town", hub: true, shopTier: 3, image: "paso-alto.png",
      caption: "Fortaleza de Fingolfin en Eithel Sirion. El Rey Supremo mira a Angband de frente.",
      mentor: { title: "un capitán de Fingolfin", voice: "elfo", line: "El Rey no huye. Vos tampoco, si vas a entrar." },
      sides: [{ id: "barad-eithel-crypt", name: "Criptas y pozos de Eithel Sirion" }],
    },
    {
      id: "vinyamar", name: "Vinyamar", km: 125, x: 8, y: 28,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "camino", density: "escaso", region: "nevrast",
      kind: "town", hub: true, shopTier: 3, image: "tharbad.png",
      caption: "Salas de Turgon antes de Gondolin. El mar enseña a esconderse.",
      mentor: { title: "un senescal de Nevrast", voice: "elfo", line: "Cuando Turgon se fue, dejó puertas. Algunas todavía abren." },
      sides: [{ id: "vinyamar-halls", name: "Salas abandonadas de Vinyamar" }],
    },
    {
      id: "eglarest", name: "Eglarest", km: 185, x: 6, y: 70,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "camino", density: "moderado", region: "falas",
      kind: "town", hub: true, shopTier: 3, image: "tharbad.png",
      caption: "El otro puerto de Círdan. Brithombar mira al norte; Eglarest, al sur y al miedo.",
      mentor: { title: "un carpintero de Eglarest", voice: "elfo", line: "Dos puertos, una misma espera. El mar no elige." },
      sides: [{ id: "eglarest-caves", name: "Grutas bajo el faro" }],
    },
    {
      id: "tol-gaurhoth", name: "Tol-in-Gaurhoth", km: 205, x: 34, y: 38,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "despejado", density: "deshabitado", region: "sirion",
      kind: "ruin", shopTier: 0, image: "fornost.png",
      caption: "La Isla de los Licántropos. Sauron mandó acá. Huan y Carcharoth escribieron sangre en estas piedras.",
      sides: [{ id: "tol-gaurhoth", name: "Minas Tirith de Beleriand · fosos de licántropos" }],
    },
    {
      id: "nan-elmoth", name: "Nan Elmoth", km: 155, x: 46, y: 44,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "bosque", density: "deshabitado", region: "doriath",
      kind: "landmark", shopTier: 0, image: "lothlorien.png",
      caption: "El bosque de Eöl. La luz entra tarde. Aredhel se perdió acá — o la encontraron demasiado.",
      sides: [{ id: "nan-elmoth", name: "Senda oscura de Nan Elmoth" }],
    },
    {
      id: "taur-nu-fuin", name: "Taur-nu-Fuin", km: 108, x: 30, y: 20,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "bosque", density: "deshabitado", region: "dorthonion",
      kind: "landmark", shopTier: 0, image: "trollshaws.png",
      caption: "Dorthonion después del fuego. El bosque ya no perdona el nombre antiguo.",
      sides: [{ id: "taur-nu-fuin", name: "Sombra bajo los pinos muertos" }],
    },
    {
      id: "anfauglith", name: "Anfauglith", km: 90, x: 30, y: 16,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "despejado", density: "deshabitado", region: "angband",
      kind: "landmark", shopTier: 0, image: "fornost.png",
      caption: "El Polvo Jadeante. Ard-galen quemada. Fingolfin cruzó esto hacia el duelo que no se gana.",
      sides: [{ id: "anfauglith-pits", name: "Grietas hacia Thangorodrim" }],
    },

    /* ——— Segunda Edad · Forja ——— */
    {
      id: "ost-in-edhil", name: "Ost-in-Edhil", km: 290, x: 47, y: 41,
      map: "third-age", eras: ["anillos"],
      terrain: "montanoso", density: "denso", region: "eregion",
      kind: "town", hub: true, shopTier: 4, image: "rivendel.png",
      caption: "Ciudad de Celebrimbor. Las forjas de los Gwaith-i-Mírdain todavía cantan. Annatar ya sonríe.",
      mentor: { title: "un Gwaith-i-Mírdain", voice: "elfo", line: "Los Anillos se hablan en voz baja. El huésped de rubio, más baja aún." },
      sides: [{ id: "ost-edhil-forjas", name: "Forjas y bóvedas de Ost-in-Edhil" }],
    },
    {
      id: "annuminas", name: "Annúminas", km: 180, x: 26, y: 22,
      map: "third-age", eras: ["anillos", "paz", "elessar"],
      terrain: "camino", density: "moderado", region: "yermo",
      kind: "town", hub: true, shopTier: 4, image: "fornost.png",
      caption: "Capital de Arnor junto al Nenuial. En la Forja nace; bajo Elessar, vuelve a encenderse.",
      mentor: { title: "un senescal de Annúminas", voice: "dunedain", line: "El lago guarda reyes. Vos, de momento, guardá el recado." },
      sides: [{ id: "annuminas-halls", name: "Salas reales junto al Nenuial" }],
    },
    {
      id: "lond-daer", name: "Lond Daer", km: 400, x: 30, y: 56,
      map: "third-age", eras: ["anillos"],
      terrain: "camino", density: "moderado", region: "yermo",
      kind: "town", hub: true, shopTier: 3, image: "tharbad.png",
      caption: "Gran puerto númenóreano en la desembocadura del Gwathló. Madera, velas, imperio.",
      mentor: { title: "un capitán de Rómenna", voice: "dunedain", line: "Númenor llega hasta acá. El bosque, no siempre sobrevive." },
      sides: [{ id: "lond-daer-muelles", name: "Bodegas y muelles de Lond Daer" }],
    },
    {
      id: "khazad-vivo", name: "Khazad-dûm · habitada", km: 870, x: 49, y: 42,
      map: "third-age", eras: ["anillos"],
      terrain: "montanoso", density: "denso", region: "moria",
      kind: "town", hub: true, shopTier: 4, image: "puertas-moria.png",
      caption: "Durin todavía reina. Las lámparas arden. El Balrog duerme — o finge.",
      mentor: { title: "un señor de Khazad-dûm", voice: "enano", line: "El mithril se cuenta. El silencio de abajo, también." },
      sides: [{ id: "khazad-vivo", name: "Cámaras vivas de Durin" }],
    },
    {
      id: "pelargir-sa", name: "Pelargir · fundación", km: 1480, x: 54, y: 76,
      map: "third-age", eras: ["anillos"],
      terrain: "camino", density: "denso", region: "gondor",
      kind: "town", hub: true, shopTier: 3, image: "minas-tirith.png",
      caption: "Los Fieles de Númenor plantan un puerto en el Anduin. Gondor aún no tiene ese nombre.",
      mentor: { title: "un Fiel de Pelargir", voice: "dunedain", line: "El sur se puebla. El oeste se oscurece. Elegí lado." },
      sides: [{ id: "pelargir-sa-muelle", name: "Astilleros de los Fieles" }],
    },

    /* ——— 1700 T.E. · Comunidad / Angmar vivo ——— */
    {
      id: "carn-dum", name: "Carn Dûm", km: 260, x: 28, y: 12,
      map: "third-age", eras: ["comunidad"],
      terrain: "montanoso", density: "escaso", region: "angmar",
      kind: "ruin", hub: true, shopTier: 1, image: "fornost.png",
      caption: "Capital de Angmar. El Rey Brujo está. 1700 T.E.: el Norte sangra y Fornost aún resiste.",
      mentor: { title: "un dúnadan infiltrado", voice: "dunedain", line: "No viniste a turistear. Si ves la corona, no mires la cara: no hay." },
      sides: [{ id: "carn-dum", name: "Ciudadela de Carn Dûm" }],
    },
    {
      id: "archet", name: "Archet", km: 200, x: 33, y: 28,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "bosque", density: "escaso", region: "bree",
      kind: "town", hub: true, shopTier: 1, image: "bree-seto.png",
      caption: "Aldea del Bosque de Chet. Cazadores, leña, rumores que Bree no quiere oír.",
      mentor: { title: "un cazador de Archet", voice: "humano", line: "El bosque da carne. A veces da otra cosa." },
      sides: [{ id: "archet-cuevas", name: "Cuevas de cazadores y contrabando" }],
    },
    {
      id: "combe", name: "Combe", km: 198, x: 31, y: 29,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "moderado", region: "bree",
      kind: "town", hub: true, shopTier: 1, image: "bree-seto.png",
      caption: "Valle entre colinas. Herreros de pueblo. El Camino pasa de largo y ellos lo agradecen.",
      mentor: { title: "una herrera de Combe", voice: "humano", line: "Bree cobra peaje. Acá cobramos clavos." },
    },
    {
      id: "staddle", name: "Staddle", km: 196, x: 33, y: 31,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "denso", region: "bree",
      kind: "town", hub: true, shopTier: 1, image: "hobbiton.png",
      caption: "Hobbits al este del seto. Papas, tabaco, y una desconfianza educada.",
      mentor: { title: "un granjero de Staddle", voice: "hobbit", line: "Bree es ruidosa. El este, peor. Quedate a merendar." },
    },
    {
      id: "sarn-ford", name: "Vado Sarn", km: 80, x: 28, y: 38,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "escaso", region: "comarca",
      kind: "landmark", shopTier: 0, image: "brandivino.png",
      caption: "El Baranduin al sur de la Comarca. Los Montaraces a veces están. A veces, no.",
      sides: [{ id: "sarn-ford-watch", name: "Puesto de los Montaraces" }],
    },
    {
      id: "pelargir", name: "Pelargir", km: 1520, x: 55, y: 78,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "denso", region: "gondor",
      kind: "town", hub: true, shopTier: 4, image: "minas-tirith.png",
      caption: "Gran puerto de Gondor. El Anduin se ensancha. Las velas de Umbar se ven cuando el viento miente.",
      mentor: { title: "un almirante de Pelargir", voice: "dunedain", line: "La Ciudadela manda. El río cobra." },
      sides: [{ id: "pelargir-astilleros", name: "Astilleros y bodegas reales" }],
    },
    {
      id: "dol-amroth", name: "Dol Amroth", km: 1540, x: 48, y: 80,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "moderado", region: "gondor",
      kind: "town", hub: true, shopTier: 4, image: "lothlorien.png",
      caption: "Cisne en el estandarte. Príncipe. Mar. Sangre élfica que no se gasta en hablar.",
      mentor: { title: "un caballero del Cisne", voice: "dunedain", line: "Imrahil no está siempre. El honor, sí." },
      sides: [{ id: "dol-amroth-crypt", name: "Criptas del Príncipe y cuevas de la costa" }],
    },
    {
      id: "cair-andros", name: "Cair Andros", km: 1460, x: 58, y: 64,
      map: "third-age", eras: ["comunidad"],
      terrain: "camino", density: "escaso", region: "gondor",
      kind: "landmark", hub: true, shopTier: 2, image: "minas-tirith.png",
      caption: "Isla-fortaleza en el Anduin. Gondor se juega el norte de Ithilien acá.",
      mentor: { title: "un capitán de Cair Andros", voice: "dunedain", line: "El río es muro. Hasta que deja de serlo." },
      sides: [{ id: "cair-andros", name: "Casamatas de la isla" }],
    },
    {
      id: "henneth-annun", name: "Henneth Annûn", km: 1470, x: 60, y: 66,
      map: "third-age", eras: ["comunidad"],
      terrain: "bosque", density: "deshabitado", region: "gondor",
      kind: "landmark", shopTier: 0, image: "lothlorien.png",
      caption: "Ventana del Oeste. La cascada esconde a Faramir — o a quien lo reemplace en 1700.",
      sides: [{ id: "henneth-annun", name: "Cueva oculta detrás de la caída" }],
    },
    {
      id: "bosque-thranduil", name: "Salas de Thranduil", km: 1180, x: 62, y: 30,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "bosque", density: "escaso", region: "bosque",
      kind: "town", hub: true, shopTier: 3, image: "lothlorien.png",
      caption: "El Rey del Bosque no invita. Recibe. Las arañas quedan al sur.",
      mentor: { title: "un capitán silvano", voice: "silvano", line: "Thranduil oye. No siempre contesta." },
      sides: [{ id: "thranduil-halls", name: "Cavernas del rey silvano" }],
    },
    {
      id: "rhosgobel", name: "Rhosgobel", km: 980, x: 57, y: 36,
      map: "third-age", eras: ["paz", "comunidad"],
      terrain: "bosque", density: "escaso", region: "anduin",
      kind: "landmark", hub: true, shopTier: 2, image: "casa-beorn.png",
      caption: "Casa de Radagast. Pájaros, musgo, un Istari que prefiere el bosque al consejo.",
      mentor: { title: "Radagast el Pardo", voice: "humano", line: "Los pájaros llegan antes que las cartas. Escuchalos." },
    },
    {
      id: "bywater", name: "Bywater", km: 8, x: 25, y: 33,
      map: "third-age", eras: ["paz", "comunidad", "elessar"],
      terrain: "camino", density: "denso", region: "comarca",
      kind: "town", hub: true, shopTier: 1, image: "hobbiton.png",
      caption: "La posada del Dragón Verde. Noticias de la Comarca que no caben en Hobbiton.",
      mentor: { title: "el tabernero del Dragón Verde", voice: "hobbit", line: "Otra ronda. El este se discute mejor con espuma." },
    },

    /* ——— Cuarta Edad · Elessar ——— */
    {
      id: "emyn-arnen", name: "Emyn Arnen", km: 1510, x: 60, y: 70,
      map: "third-age", eras: ["elessar"],
      terrain: "bosque", density: "moderado", region: "gondor",
      kind: "town", hub: true, shopTier: 3, image: "minas-tirith.png",
      caption: "Ithilien vuelve a ser jardín. Faramir —o su casa— gobierna colinas que ya no huelen a Morgul.",
      mentor: { title: "un príncipe de Ithilien", voice: "dunedain", line: "La paz se riega. El este seco todavía tira." },
      sides: [{ id: "emyn-arnen", name: "Jardines y refugios de Ithilien" }],
    },
    {
      id: "nurn", name: "Nurn · campos del mar interior", km: 1680, x: 70, y: 74,
      map: "third-age", eras: ["elessar"],
      terrain: "despejado", density: "moderado", region: "mordor",
      kind: "town", hub: true, shopTier: 2, image: "tharbad.png",
      caption: "Esclavos liberados. Tierra que aún sabe a látigo. Narlach predica entre los surcos.",
      mentor: { title: "un capataz libre de Nurn", voice: "humano", line: "Nos dieron la tierra. Alguien quiere devolver el yugo." },
      sides: [{ id: "nurn-silos", name: "Silos y túneles de riego" }],
    },
    {
      id: "barad-narlach", name: "Barad-dûr · el trono reclamado", km: 1660, x: 72, y: 71,
      map: "third-age", eras: ["elessar"],
      terrain: "montanoso", density: "deshabitado", region: "mordor",
      kind: "ruin", shopTier: 0, image: "fornost.png",
      caption: "La Torre cayó. El asiento no. Narlach enciende forjas donde Sauron ya no está.",
      sides: [{ id: "barad-narlach", name: "Ruinas de la Torre · trono de Narlach" }],
    },
  ];

  const EDGES = [
    ["hithlum", "barad-eithel", 22, "norte · Eithel Sirion"],
    ["barad-eithel", "anfauglith", 28, "este · polvo"],
    ["anfauglith", "angband", 25, "Thangorodrim"],
    ["dorthonion", "taur-nu-fuin", 12, "el bosque que fue"],
    ["taur-nu-fuin", "anfauglith", 20, "norte quemado"],
    ["nevrast", "vinyamar", 18, "salas de Turgon"],
    ["vinyamar", "falas", 40, "costa sur"],
    ["falas", "eglarest", 22, "puerto gemelo"],
    ["tol-sirion", "tol-gaurhoth", 8, "la isla oscura"],
    ["menegroth", "nan-elmoth", 18, "este · Eöl"],
    ["ered-luin-puerta", "belegost", 20, "Belegost"],
    ["belegost", "nogrod", 16, "Nogrod"],
    ["nogrod", "ossiriand-borde", 28, "hacia Ossiriand"],
    ["eregion", "ost-in-edhil", 8, "la ciudad de la forja"],
    ["ered-luin-puerta", "annuminas", 70, "Nenuial"],
    ["annuminas", "fornost", 55, "este · capital posterior"],
    ["tharbad", "lond-daer", 80, "Gwathló · mar"],
    ["puertas-moria", "khazad-vivo", 6, "las lámparas aún arden"],
    ["minas-tirith", "pelargir-sa", 90, "Anduin · fundación"],
    ["bree", "archet", 12, "Bosque de Chet"],
    ["bree", "combe", 8, "valle"],
    ["bree", "staddle", 6, "este del seto"],
    ["hobbiton", "bywater", 6, "el Dragón Verde"],
    ["brandivino", "sarn-ford", 40, "sur · Baranduin"],
    ["fornost", "carn-dum", 85, "norte · Angmar"],
    ["minas-tirith", "pelargir", 55, "Anduin · puerto"],
    ["pelargir", "dol-amroth", 70, "Belfalas"],
    ["minas-tirith", "cair-andros", 40, "Anduin norte"],
    ["cair-andros", "henneth-annun", 18, "Ithilien"],
    ["casa-beorn", "rhosgobel", 45, "hacia el Bosque"],
    ["bosque-verde", "bosque-thranduil", 35, "salas del rey"],
    ["erebor", "bosque-thranduil", 90, "sendero del bosque"],
    ["osgiliath", "emyn-arnen", 22, "Ithilien restaurado"],
    ["minas-tirith", "emyn-arnen", 28, "colinas de Faramir"],
    ["morannon", "nurn", 70, "hacia el mar interior"],
    ["nurn", "barad-narlach", 35, "el asiento reclamado"],
    ["barad-dur-vista", "barad-narlach", 20, "la Torre ya no está vacía"],
    ["annuminas", "hobbiton", 90, "sur · Comarca"],
  ];

  const SITES = {
    "belegost-minas": {
      tier: 4, title: "Belegost · Gabilgathol", image: "erebor.png",
      exitHint: "Salir a Belegost", foe: "enano-belegost", region: "ered-luin",
      rooms: [
        R("puerta-b", "Puerta de Belegost", "Runas más antiguas que Nogrod. El mithril de acá todavía se porta con ceremonia.", "gran-b armeria-b"),
        R("gran-b", "Gran sala del yunque", "Golpes que marcan el siglo. Los huéspedes elfos pagan con gemas.", "puerta-b forja-b pozo-b", { foeChance: 0.3 }),
        R("armeria-b", "Armería de los Broadbeams", "Escudos anchos. Hachas para dragones que aún no tienen nombre de Smaug.", "puerta-b", { loot: "chest", foeChance: 0.25 }),
        R("forja-b", "Forja del anillo azul", "Fuego constante. Un lingote que no es plata.", "gran-b camara-mithril", { loot: "gold", foeChance: 0.35 }),
        R("pozo-b", "Pozo de las vetas", "El eco baja más que el mapa.", "gran-b grieta-b", { foeChance: 0.45 }),
        R("grieta-b", "Grieta hacia Nogrod", "Un túnel de cortesía entre casas. A veces, de disputa.", "pozo-b", { foeChance: 0.4 }),
        R("camara-mithril", "Cámara del mithril temprano", "Antes de Khazad-dûm esto ya brillaba.", "forja-b", { hidden: true, loot: "legend", secretOf: "forja-b" }),
      ],
      questGoal: { rooms: ["forja-b", "camara-mithril"], minRooms: 5 },
    },
    "nogrod-minas": {
      tier: 4, title: "Nogrod · Tumunzahar", image: "erebor.png",
      exitHint: "Salir a Nogrod", foe: "enano-belegost", region: "ered-luin",
      rooms: [
        R("umbral-n", "Umbral de Nogrod", "El orgullo se siente en la piedra. Finrod dejó deudas acá.", "taller tesoro-n"),
        R("taller", "Taller de gemas", "El Nauglamír aún no existe — el hambre, sí.", "umbral-n galeria-n", { foeChance: 0.35, loot: "gold" }),
        R("galeria-n", "Galería de los contratos", "Pactos con Nargothrond grabados. Algunos ya se rompieron.", "taller pozo-n", { foeChance: 0.4 }),
        R("pozo-n", "Pozo de corte", "El mineral canta. El eco discute.", "galeria-n", { foeChance: 0.45, secret: "camara-juramento" }),
        R("tesoro-n", "Bóveda de Nogrod", "Joyas que no se muestran a elfos sin precio.", "umbral-n", { loot: "rich", foeChance: 0.3 }),
        R("camara-juramento", "Cámara del precio", "Lo que Thingol pagará un día empieza como una idea acá.", "pozo-n", { hidden: true, loot: "legend" }),
      ],
    },
    "barad-eithel-crypt": {
      tier: 4, title: "Barad Eithel · pozos del Rey", image: "paso-alto.png",
      exitHint: "Volver a la fortaleza", foe: "orco-angband", region: "hithlum",
      rooms: [
        R("patio-e", "Patio de Eithel Sirion", "El manantial. Fingolfin bebió acá antes de cabalgar a Angband.", "escalera-e muro-e"),
        R("muro-e", "Muro que mira Anfauglith", "El polvo jadeante se ve entero. Nadie lo cruza de paseo.", "patio-e", { foeChance: 0.3 }),
        R("escalera-e", "Escalera a las criptas", "Nombres de la Casa de Fingolfin.", "patio-e cripta-e archivo-e", { foeChance: 0.4 }),
        R("cripta-e", "Cripta de los caídos del Dagor", "Escudos. Silencio. Un hueco que espera al Rey.", "escalera-e", { loot: "rich", foeChance: 0.35 }),
        R("archivo-e", "Archivo de Hithlum", "Mapas de Angband. Flechas que ya no sirven.", "escalera-e pozo-e", { loot: "gold" }),
        R("pozo-e", "Pozo del manantial", "El Sirion nace cerca. El enemigo cava más cerca.", "archivo-e", { foeChance: 0.55, secret: "tunel-ang" }),
        R("tunel-ang", "Túnel de prueba orca", "Angband prueba la paciencia de Barad Eithel.", "pozo-e", { hidden: true, foeChance: 0.7, loot: "chest" }),
      ],
    },
    "vinyamar-halls": {
      tier: 3, title: "Vinyamar · salas de Turgon", image: "tharbad.png",
      exitHint: "Salir a Nevrast", foe: "noldor-exilio", region: "nevrast",
      rooms: [
        R("lonja", "Lonja frente al mar", "Turgon se fue. El viento no.", "trono-v cripta-v"),
        R("trono-v", "Trono vacío de Nevrast", "La armadura de Turgon esperó a Tuor acá. Quizá todavía espera a alguien.", "lonja torre-v", { foeChance: 0.25, loot: "gold" }),
        R("torre-v", "Torre de la gaviota", "Ulmo habla en las olas. No todos oyen.", "trono-v", { foeChance: 0.2, secret: "camara-ulmo" }),
        R("cripta-v", "Criptas de Vinyamar", "Nombres que Gondolin se llevó.", "lonja", { loot: "chest", foeChance: 0.3 }),
        R("camara-ulmo", "Cámara de la concha", "Una armadura. Un recado del mar.", "torre-v", { hidden: true, loot: "legend" }),
      ],
    },
    "eglarest-caves": {
      tier: 3, title: "Eglarest · grutas del faro", image: "tharbad.png",
      exitHint: "Volver al puerto", foe: "orco-angband", region: "falas",
      rooms: [
        R("faro", "Faro de Eglarest", "Círdan enciende dos puertos. Este mira al sur.", "gruta muelle-e"),
        R("muelle-e", "Muelle cubierto", "Velas plegadas. El olor a brea.", "faro", { loot: "gold" }),
        R("gruta", "Gruta de las redes", "El mar entra. A veces entra otra cosa.", "faro soto-e", { foeChance: 0.45 }),
        R("soto-e", "Sótano del faro", "Aceite, mechas, un mapa de costas que ya no existen.", "gruta", { loot: "chest", foeChance: 0.35, secret: "cueva-ulmo" }),
        R("cueva-ulmo", "Cueva que oye al mar", "Ulmo no se muestra. Deja humedad y un consejo.", "soto-e", { hidden: true, loot: "rich" }),
      ],
    },
    "tol-gaurhoth": {
      tier: 6, title: "Tol-in-Gaurhoth · isla de licántropos", image: "fornost.png",
      exitHint: "Volver al Sirion", foe: "draugluin", region: "sirion",
      rooms: [
        R("puente-isla", "Puente a la isla", "Minas Tirith de Beleriand ya no es de Finrod. Sauron la torció.", "patio-l mazmorra"),
        R("patio-l", "Patio de los aullidos", "No hay perros. Hay otra cosa.", "puente-isla torre-sauron fosos", { foeChance: 0.55 }),
        R("mazmorra", "Mazmorras de Finrod", "Acá cantó Finrod contra Sauron. Las paredes aún recuerdan el duelo.", "puente-isla", { loot: "rich", foeChance: 0.4 }),
        R("torre-sauron", "Torre de Sauron en la isla", "El ojo todavía no es el de Barad-dûr. Ya miente igual.", "patio-l", { foeChance: 0.5, loot: "gold" }),
        R("fosos", "Fosos de Draugluin", "El padre de los licántropos. El molde de Carcharoth.", "patio-l camara-draug", { foeChance: 0.7 }),
        R("camara-draug", "Cámara de Draugluin", "Sauron lo crió. Huan lo matará — no hoy, si hoy estás vos.", "fosos", { boss: "draugluin", foeChance: 1, loot: "legend", secret: "foso-carch" }),
        R("foso-carch", "Foso de Carcharoth", "Las Fauces de Angband. El que peleó con Huan. El veneno de Morgoth gotea del colmillo.", "camara-draug", { hidden: true, boss: "carcharoth", foeChance: 1, loot: "legend" }),
      ],
      questGoal: { rooms: ["mazmorra", "foso-carch"], minRooms: 6 },
    },
    "nan-elmoth": {
      tier: 3, title: "Nan Elmoth · senda de Eöl", image: "lothlorien.png",
      exitHint: "Salir al bosque de Region", foe: "elfo-oscuro", region: "doriath",
      rooms: [
        R("linde", "Linde de Nan Elmoth", "La luz se retrasa. Eöl forjó acá más que hierro.", "senda-e fragua-e"),
        R("senda-e", "Senda que no vuelve", "Aredhel se perdió. El bosque ayuda.", "linde casa-eol", { foeChance: 0.4 }),
        R("fragua-e", "Fragua de Galvorn", "Metal negro. Espadas que no brillan a propósito.", "linde", { loot: "chest", foeChance: 0.35 }),
        R("casa-eol", "Casa de Eöl", "Oscuridad elegida. Un yunque. Un silencio de marido y de cárcel.", "senda-e", { foeChance: 0.5, loot: "rich", secret: "pozo-galvorn" }),
        R("pozo-galvorn", "Pozo del metal negro", "Anguirel y Anglachel nacieron de ideas como esta.", "casa-eol", { hidden: true, loot: "legend" }),
      ],
    },
    "taur-nu-fuin": {
      tier: 4, title: "Taur-nu-Fuin · pinos muertos", image: "trollshaws.png",
      exitHint: "Salir a Dorthonion", foe: "orco-angband", region: "dorthonion",
      rooms: [
        R("pino", "Pinos que ya no respiran", "Barahir caminó el nombre viejo. Vos caminás el nuevo.", "claro-t turbera"),
        R("claro-t", "Claro de la patrulla", "Orcos de Angband usan el bosque como techo.", "pino nido-t", { foeChance: 0.6 }),
        R("turbera", "Turbera negra", "El fuego de Ard-galen dejó esto. El pie se hunde.", "pino", { foeChance: 0.45, loot: "gold" }),
        R("nido-t", "Nido de wargs", "Hithlum queda lejos. El aullido, no.", "claro-t", { foeChance: 0.65, secret: "altar-morgoth" }),
        R("altar-morgoth", "Altar de ceniza", "Nadie reza. Alguien deja huesos.", "nido-t", { hidden: true, loot: "rich", foeChance: 0.5 }),
      ],
    },
    "anfauglith-pits": {
      tier: 5, title: "Anfauglith · grietas de Thangorodrim", image: "fornost.png",
      exitHint: "Volver al polvo", foe: "orco-angband", region: "angband",
      rooms: [
        R("polvo", "El Polvo Jadeante", "Fingolfin cruzó esto solo. El caballo blanco aún se nombra.", "grieta-a cráter"),
        R("cráter", "Cráter de la llama de Glaurung", "El Padre de Dragones ensayó acá.", "polvo", { foeChance: 0.5, loot: "gold" }),
        R("grieta-a", "Grieta hacia Angband", "El suelo no es suelo: es techo de fosos.", "polvo rampa-g", { foeChance: 0.65 }),
        R("rampa-g", "Rampa de los Balrogs", "Gothmog baja por acá cuando el asedio lo pide.", "grieta-a sala-goth", { foeChance: 0.7 }),
        R("sala-goth", "Antesala de Gothmog", "El Señor de Balrogs no necesita trono. El fuego alcanza.", "rampa-g", { boss: "gothmog", foeChance: 1, loot: "legend" }),
      ],
      questGoal: { rooms: ["sala-goth"], minRooms: 4 },
    },
    "ost-edhil-forjas": {
      tier: 5, title: "Ost-in-Edhil · forjas de Celebrimbor", image: "rivendel.png",
      exitHint: "Salir a Hollin", foe: "teniente-sauron", region: "eregion",
      rooms: [
        R("plaza-ost", "Plaza de Ost-in-Edhil", "Celebrimbor aún cree en el huésped. El huésped ya no.", "forja-anillos archivo-ost"),
        R("forja-anillos", "Forja de los Gwaith", "Tres, Siete, Nueve. El aire sabe a decisión.", "plaza-ost boveda-ost", { foeChance: 0.4, loot: "gold" }),
        R("archivo-ost", "Archivo de Celebrimbor", "Planos. Un nombre tachado: Annatar.", "plaza-ost", { loot: "rich", foeChance: 0.35 }),
        R("boveda-ost", "Bóveda de los Anillos menores", "No están los Tres. Están los errores.", "forja-anillos", { foeChance: 0.5, secret: "camara-annatar" }),
        R("camara-annatar", "Cámara del huésped", "Annatar sonrió acá. El Primero de los Nueve a veces vuelve a buscar el eco.", "boveda-ost", { hidden: true, boss: "rey-brujo-nueve", foeChance: 1, loot: "legend" }),
      ],
      questGoal: { rooms: ["forja-anillos", "camara-annatar"], minRooms: 4 },
    },
    "annuminas-halls": {
      tier: 4, title: "Annúminas · salas del Nenuial", image: "fornost.png",
      exitHint: "Salir al lago", foe: "bandido", region: "yermo",
      rooms: [
        R("muelle-a", "Muelle del Nenuial", "El lago de Evendim. Reyes se miraron acá.", "sala-rey criptas-a"),
        R("sala-rey", "Sala de Elendil", "En la Forja se alza. Bajo Elessar, se repara. En el medio, el viento.", "muelle-a archivo-a", { foeChance: 0.3, loot: "gold" }),
        R("archivo-a", "Archivo de Arnor", "Leyes. Mapas del Norte. Un sello que Fornost copiará.", "sala-rey", { loot: "chest" }),
        R("criptas-a", "Criptas junto al agua", "El lago guarda más que peces.", "muelle-a", { foeChance: 0.4, secret: "camara-palantir-a" }),
        R("camara-palantir-a", "Hueco del palantir de Annúminas", "Vacío. El cristal viajó. El hueco enseña.", "criptas-a", { hidden: true, loot: "legend" }),
      ],
    },
    "lond-daer-muelles": {
      tier: 3, title: "Lond Daer · bodegas del Gwathló", image: "tharbad.png",
      exitHint: "Volver al puerto", foe: "numenoreano-negro", region: "yermo",
      rooms: [
        R("darsena", "Dársena de Lond Daer", "Númenor corta bosques. El puerto crece. El interior se queja.", "bodega astillero"),
        R("bodega", "Bodega de maderas", "Robles de Eriador en tablones. Un hacha élfica olvidada entre ellos.", "darsena", { loot: "gold", foeChance: 0.35 }),
        R("astillero", "Astillero imperial", "Quillas. Nombres de Rómenna.", "darsena sotano-l", { foeChance: 0.4 }),
        R("sotano-l", "Sótano de tributos", "Lo que el bosque pagó.", "astillero", { loot: "chest", foeChance: 0.4, secret: "caja-fieles" }),
        R("caja-fieles", "Caja de los Fieles", "No todo Númenor es el Rey. Hay cartas que no debían estar acá.", "sotano-l", { hidden: true, loot: "rich" }),
      ],
    },
    "khazad-vivo": {
      tier: 5, title: "Khazad-dûm habitada · lámparas de Durin", image: "puertas-moria.png",
      exitHint: "Salir a las Puertas", foe: "goblin-profundo", region: "moria",
      rooms: [
        R("lamparas", "Sala de las lámparas", "Durin reina. El mithril se extrae. Abajo, alguien finge dormir.", "mercado-k forja-k"),
        R("mercado-k", "Mercado bajo la montaña", "Eregion compra. Celebrimbor debe estar cerca.", "lamparas", { loot: "gold", foeChance: 0.2 }),
        R("forja-k", "Forja de mithril viva", "No es la forja fría de la Tercera Edad. Canta.", "lamparas pozo-k", { loot: "chest", foeChance: 0.3 }),
        R("pozo-k", "Pozo que no se nombra", "Los enanos no bajan de noche. El calor no es de fragua.", "forja-k umbral-sombra", { foeChance: 0.55 }),
        R("umbral-sombra", "Umbral del sueño del Balrog", "Todavía duerme. El pie en falso es una teología.", "pozo-k", { foeChance: 0.4, loot: "rich", secret: "nicho-durin" }),
        R("nicho-durin", "Nicho de Durin III", "Un anillo de poder aún no es leyenda triste.", "umbral-sombra", { hidden: true, loot: "legend" }),
      ],
    },
    "pelargir-sa-muelle": {
      tier: 3, title: "Pelargir · astilleros de los Fieles", image: "minas-tirith.png",
      exitHint: "Volver al Anduin", foe: "numenoreano-negro", region: "gondor",
      rooms: [
        R("ribera", "Ribera de Pelargir", "Los Fieles clavan un puerto. El Rey de Númenor aún no los persigue del todo.", "varadero"),
        R("varadero", "Varadero", "Quillas nuevas. Nombres antiguos.", "ribera almacen-p", { foeChance: 0.3, loot: "gold" }),
        R("almacen-p", "Almacén de los Fieles", "Semillas, leyes, un estandarte que será Gondor.", "varadero", { loot: "chest", secret: "carta-elendil" }),
        R("carta-elendil", "Carta de Elendil", "Aún no hay Reino en el exilio. Hay un hombre que lo intuye.", "almacen-p", { hidden: true, loot: "legend" }),
      ],
    },
  };

  SITES["carn-dum"] = {
    tier: 6, title: "Carn Dûm · ciudadela de Angmar", image: "fornost.png",
    exitHint: "Huir al sur, hacia Fornost", foe: "orco-angmar", region: "angmar",
    rooms: [
      R("puerta-cd", "Puerta de Carn Dûm", "El Norte negro. 1700 T.E.: el Brujo está en casa.", "patio-cd muralla-cd"),
      R("muralla-cd", "Muralla que mira Fornost", "Arnor se ve lejos y herido.", "puerta-cd", { foeChance: 0.45 }),
      R("patio-cd", "Patio de los jinetes", "Caballos enfermizos. Capas. Nadie ríe.", "puerta-cd cuartel-cd templo-cd", { foeChance: 0.6 }),
      R("cuartel-cd", "Cuartel de Angmar", "Orcos del norte. Hombres que ya no tienen otro señor.", "patio-cd", { foeChance: 0.55, loot: "gold" }),
      R("templo-cd", "Templo sin dios", "El culto es el miedo. El altar está frío a propósito.", "patio-cd trono-cd", { foeChance: 0.5, loot: "chest" }),
      R("trono-cd", "Trono del Rey Brujo", "Corona. Nada de cara. La voz parte el aire.", "templo-cd", { boss: "rey-brujo", foeChance: 1, loot: "legend" }),
    ],
    questGoal: { rooms: ["trono-cd"], minRooms: 5 },
  };
  SITES["archet-cuevas"] = {
    tier: 2, title: "Archet · cuevas del Chet", image: "trollshaws.png",
    exitHint: "Volver a Archet", foe: "ladron-posada", region: "bree",
    rooms: [
      R("boca-a", "Boca de cazadores", "Olor a cuero y a conejo. A veces a gente que no caza.", "sala-a"),
      R("sala-a", "Sala de las redes", "Trampa para jabalíes. Trampa para bolsillos.", "boca-a despensa-a", { foeChance: 0.5 }),
      R("despensa-a", "Despensa del contrabando", "Tabaco de Staddle. Cerveza de Bree. Un saco que no es de caza.", "sala-a", { loot: "chest", foeChance: 0.35, secret: "doble-a" }),
      R("doble-a", "Doble fondo", "Cartas a un nombre de los túmulos.", "despensa-a", { hidden: true, loot: "rich" }),
    ],
  };
  SITES["sarn-ford-watch"] = {
    tier: 2, title: "Vado Sarn · puesto de Montaraces", image: "brandivino.png",
    exitHint: "Volver al vado", foe: "bandido", region: "comarca",
    rooms: [
      R("vado", "El vado", "Piedras. El Baranduin. Una capa gris a veces.", "cabaña"),
      R("cabaña", "Cabaña de vigilancia", "Mapas de la Comarca. Marcas de jinetes negros que aún no llegan — o sí.", "vado sotano-s", { foeChance: 0.3, loot: "gold" }),
      R("sotano-s", "Sótano de recados", "Mensajes para Rivendel. Uno sin abrir.", "cabaña", { loot: "chest", secret: "nicho-dunedain" }),
      R("nicho-dunedain", "Nicho de la estrella", "Un broche. No se vende.", "sotano-s", { hidden: true, loot: "legend" }),
    ],
  };
  SITES["pelargir-astilleros"] = {
    tier: 4, title: "Pelargir · astilleros reales", image: "minas-tirith.png",
    exitHint: "Volver al puerto", foe: "bandido", region: "gondor",
    rooms: [
      R("muelle-p", "Muelle real", "El Anduin se ensancha. Umbar se discute en voz baja.", "dique arsenal"),
      R("dique", "Dique seco", "Un casco de corsario capturado.", "muelle-p", { foeChance: 0.35, loot: "gold" }),
      R("arsenal", "Arsenal del puerto", "Arcos, picas, aceite.", "muelle-p cripta-p", { foeChance: 0.4, loot: "chest" }),
      R("cripta-p", "Cripta de capitanes", "Nombres de flotas. Uno raspado.", "arsenal", { loot: "rich", secret: "mapa-umbar" }),
      R("mapa-umbar", "Mapa de velas negras", "Rutas que la Ciudadela no cuelga en la pared.", "cripta-p", { hidden: true, loot: "legend" }),
    ],
  };
  SITES["dol-amroth-crypt"] = {
    tier: 4, title: "Dol Amroth · criptas del Cisne", image: "lothlorien.png",
    exitHint: "Volver a la costa", foe: "espectro-morgul", region: "gondor",
    rooms: [
      R("faro-d", "Faro de Dol Amroth", "El cisne contra el mar. Belfalas respira.", "cripta-d cueva-mar"),
      R("cripta-d", "Cripta de los príncipes", "Sangre élfica en lápidas humanas.", "faro-d", { loot: "rich", foeChance: 0.3 }),
      R("cueva-mar", "Cuevas de la marea", "El mar entra y sale. A veces deja acero.", "faro-d sala-ola", { foeChance: 0.45 }),
      R("sala-ola", "Sala de la ola", "Un pasaje a un muelle que no figura.", "cueva-mar", { loot: "chest", secret: "camara-nimroth" }),
      R("camara-nimroth", "Cámara de Nimrodel en el sur", "Una historia de elfo y agua. Un broche.", "sala-ola", { hidden: true, loot: "legend" }),
    ],
  };
  SITES["cair-andros"] = {
    tier: 3, title: "Cair Andros · casamatas", image: "minas-tirith.png",
    exitHint: "Volver a la isla", foe: "orco-mordor", region: "gondor",
    rooms: [
      R("puente-c", "Puente de la isla", "El Anduin parte Ithilien. Gondor se juega el norte acá.", "casamata norte-c"),
      R("casamata", "Casamata oeste", "Flechas. Aceite. Un recado para Minas Tirith.", "puente-c", { loot: "gold", foeChance: 0.4 }),
      R("norte-c", "Puesto norte", "Humo de Mordor cuando el viento gira.", "puente-c sotano-c", { foeChance: 0.55 }),
      R("sotano-c", "Sótano de la isla", "El río filtra. Los orcos también.", "norte-c", { loot: "chest", foeChance: 0.5 }),
    ],
  };
  SITES["henneth-annun"] = {
    tier: 3, title: "Henneth Annûn · la Ventana del Oeste", image: "lothlorien.png",
    exitHint: "Salir tras la cascada", foe: "orco-mordor", region: "gondor",
    rooms: [
      R("caida", "Detrás de la caída", "El agua es muro. Ithilien se esconde acá.", "sala-h mirador-h"),
      R("sala-h", "Sala de los montaraces", "Faramir aún no nació — o sí, según la época. El oficio es el mismo.", "caida", { loot: "gold", foeChance: 0.25 }),
      R("mirador-h", "Ventana del Oeste", "El sol pone el agua a fuego. El este se ve demasiado bien.", "caida despensa-h", { foeChance: 0.2 }),
      R("despensa-h", "Despensa oculta", "Pan de Gondor. Un mapa de Morgul.", "mirador-h", { loot: "chest", secret: "nicho-ithilien" }),
      R("nicho-ithilien", "Nicho de la estatua", "Una dama en la piedra. Flores todavía.", "despensa-h", { hidden: true, loot: "rich" }),
    ],
  };
  SITES["thranduil-halls"] = {
    tier: 4, title: "Salas de Thranduil", image: "lothlorien.png",
    exitHint: "Salir al Bosque", foe: "arana-ungol", region: "bosque",
    rooms: [
      R("puente-t", "Puente sobre el río del bosque", "El rey no invita. Recibe.", "salon-t calabozo-t"),
      R("salon-t", "Salón de Thranduil", "Trono de ramaje. Fiesta o juicio. A veces las dos.", "puente-t bodega-t", { foeChance: 0.2, loot: "gold" }),
      R("calabozo-t", "Calabozos élficos", "Thorin estuvo acá. El eco de enano todavía discute.", "puente-t", { foeChance: 0.3 }),
      R("bodega-t", "Bodega de los toneles", "La fuga de Bilbo empezó como una idea de este olor.", "salon-t", { loot: "chest", secret: "rio-tonel" }),
      R("rio-tonel", "Río de los toneles", "Salida de sirvientes. Y de presos listos.", "bodega-t", { hidden: true, loot: "rich" }),
    ],
  };
  SITES["emyn-arnen"] = {
    tier: 3, title: "Emyn Arnen · Ithilien restaurado", image: "minas-tirith.png",
    exitHint: "Volver a las colinas", foe: "cultista-narlach", region: "gondor",
    rooms: [
      R("jardin", "Jardín de Emyn Arnen", "La paz se riega. El este seco tira de la manguera.", "casa-f cueva-i"),
      R("casa-f", "Casa del príncipe", "Mapas de un Mordor que ya no debería mandar.", "jardin", { loot: "gold", foeChance: 0.25 }),
      R("cueva-i", "Cueva de vigilantes", "Narlach envía voces. Ithilien las oye primero.", "jardin pozo-i", { foeChance: 0.5 }),
      R("pozo-i", "Pozo de la colina", "Un ídolo nuevo. Ceniza. El trono vacío tiene misioneros.", "cueva-i", { loot: "chest", foeChance: 0.45, secret: "altar-narlach" }),
      R("altar-narlach", "Altar del Heredero", "No es Sauron. Quiere el asiento igual.", "pozo-i", { hidden: true, loot: "rich", foeChance: 0.6 }),
    ],
  };
  SITES["nurn-silos"] = {
    tier: 4, title: "Nurn · silos y túneles", image: "tharbad.png",
    exitHint: "Volver a los campos", foe: "cultista-narlach", region: "mordor",
    rooms: [
      R("campo", "Campos del mar interior", "Esclavos liberados. Surcos que aún saben a látigo.", "silo tunel-n"),
      R("silo", "Silo de grano libre", "Comida sin capataz. Un lujo en Mordor.", "campo", { loot: "gold", foeChance: 0.3 }),
      R("tunel-n", "Túnel de riego", "Sauron lo hizo para el hambre. Ahora lo usan los cultistas.", "campo capilla-n", { foeChance: 0.55 }),
      R("capilla-n", "Capilla de ceniza", "Narlach predica: el Ojo no murió, cambió de sirviente.", "tunel-n", { boss: "cultista-narlach", foeChance: 0.8, loot: "rich", secret: "mapa-torre" }),
      R("mapa-torre", "Mapa al trono reclamado", "Barad-dûr ya no está. El camino al asiento, sí.", "capilla-n", { hidden: true, loot: "legend" }),
    ],
  };
  SITES["barad-narlach"] = {
    tier: 7, title: "El trono reclamado · Narlach", image: "fornost.png",
    exitHint: "Huir de las ruinas", foe: "cultista-narlach", region: "mordor",
    rooms: [
      R("escombro", "Escombros de Barad-dûr", "La Torre cayó. El asiento no. Forjas nuevas humean donde no deberían.", "forja-n rampa-n"),
      R("forja-n", "Forja de Narlach", "Un Maia menor que sirvió a Sauron. Ahora forja corona.", "escombro", { foeChance: 0.6, loot: "chest" }),
      R("rampa-n", "Rampa al hueco del Ojo", "No hay Ojo. Hay costumbre de Ojo.", "escombro atrio-n", { foeChance: 0.65 }),
      R("atrio-n", "Atrio del asiento", "Cultistas. Ceniza. La Cuarta Edad no pidió heredero.", "rampa-n trono-n", { foeChance: 0.7, loot: "rich" }),
      R("trono-n", "Trono de Narlach", "El Heredero de la Sombra. El vacío le queda grande. Igual se sienta.", "atrio-n", { boss: "narlach", foeChance: 1, loot: "legend" }),
    ],
    questGoal: { rooms: ["trono-n"], minRooms: 4 },
  };
  SITES["isengard-saruman"] = {
    tier: 6, title: "Orthanc · Saruman", image: "isengard.png",
    exitHint: "Salir del anillo", foe: "uruk", region: "rohan",
    rooms: [
      R("anillo-s", "Anillo de Isengard en guerra", "La Mano Blanca ya no es blanca.", "orthanc-s pozos-s"),
      R("pozos-s", "Pozos de muchos", "Uruks. Árboles muertos. El Gap lo huele.", "anillo-s", { foeChance: 0.65, loot: "gold" }),
      R("orthanc-s", "Puerta de Orthanc", "Basalto. La voz espera arriba.", "anillo-s estudio-s", { foeChance: 0.5 }),
      R("estudio-s", "Estudio de Saruman", "Palantir. Mapas de Rohan. La voz.", "orthanc-s", { boss: "saruman", foeChance: 1, loot: "legend" }),
    ],
    questGoal: { rooms: ["estudio-s"], minRooms: 3 },
  };

  const MORE_ROOMS = {
    moria: [
      R("vigesima", "Vigésima sala", "Columnas que ya no se cuentan. El eco tarda un segundo de más.", "columnas archivo-profundo", { foeChance: 0.5, loot: "gold" }),
      R("archivo-profundo", "Archivo de los Durin", "Reyes en piedra. Un hueco donde faltó un anillo.", "vigesima", { loot: "rich", secret: "veta-viva" }),
      R("veta-viva", "Veta de mithril aún tibia", "Los picos se detuvieron acá por una razón que no es el mineral.", "archivo-profundo", { hidden: true, loot: "legend" }),
      R("dimrill", "Cuenca del Dimrill", "Luz de verdad. El lago de Kheled-zâram más allá.", "primera-sala-este", { loot: "gold", exitEast: true }),
    ],
    gondolin: [
      R("fuente-rey", "Fuente del Rey", "Agua que no se ensucia. Turgon la mira cuando duda.", "plaza-king", { loot: "gold" }),
      R("casa-topo", "Casa del Topo", "Maeglin trabaja la piedra. Demasiado bien. Demasiado abajo.", "tunel-orco", { foeChance: 0.5, loot: "chest" }),
      R("torre-turgon", "Torre de Turgon", "El cielo cerrado se ve entero. La guerra, también.", "plaza-king", { foeChance: 0.25, secret: "camara-tuor" }),
      R("camara-tuor", "Cámara de la armadura de Nevrast", "Espera a quien Ulmo envíe.", "torre-turgon", { hidden: true, loot: "legend" }),
    ],
    isengard: [
      R("foso-muchos", "Foso de muchos", "Nacieron uruks acá. El barro todavía está caliente.", "pozos", { foeChance: 0.7, loot: "gold" }),
      R("muro-anillo", "Muro interior del anillo", "La Mano Blanca pintada y ya no creída.", "patio", { foeChance: 0.45 }),
    ],
    erebor: [
      R("cuervo", "Túnel a la Colina del Cuervo", "Roäc ya no está. El pasaje, sí.", "puertas", { foeChance: 0.3, loot: "gold" }),
      R("salas-bajas", "Salas bajas de Durin", "Anteriores al dragón. El aire es más honesto.", "mina-vieja", { foeChance: 0.5, loot: "chest" }),
    ],
    angband: [
      R("pasillo-gothmog", "Pasillo de Gothmog", "El Señor de Balrogs no espera en el trono de Morgoth: espera en el suyo.", "foso-lava camara-balrog", { foeChance: 0.75 }),
    ],
    menegroth: [
      R("mil-cavernas", "Las mil que no se recorren", "Thingol no las camina todas. Vos tampoco. Elegí mal y la Girdle no ayuda.", "galeria-1", { foeChance: 0.4, loot: "gold" }),
      R("camara-luthien", "Cámara de Lúthien", "El baile ya fue. Queda un hilo de pelo y un silencio que no es vacío.", "jardin-sub", { loot: "legend", hidden: true, secretOf: "jardin-sub" }),
    ],
  };

  const ENCOUNTERS = {
    angmar: {
      s: { title: "Humo de Carn Dûm", image: "fornost.png", foe: null, social: true, setup: "El norte echa humo. Fornost está lejos. Angmar, no. Un dúnadan os hace seña: «No sigan de noche.»" },
      e: { title: "Jinete sin cara", image: "fornost.png", foe: null, social: true, setup: "Un caballo enfermizo cruza el firme. El jinete no muestra piel. El aire se pone de Angmar." },
      h: { title: "Patrulla de Angmar", image: "batalla-orco.png", foe: "orco-angmar", social: false, setup: "El Rey Brujo manda el norte. Estos no cobran peaje: cobran silencio." },
      a: { title: "el Rey Brujo", image: "fornost.png", foe: "rey-brujo", social: false, setup: "Corona. Nada de cara. 1700 T.E.: Angmar vive. Él no pregunta nombres." },
      t: { title: "Emboscada de Carn Dûm", image: "batalla-orco.png", foe: "jinete-angmar", social: false, ambush: true, setup: "Los jinetes salen del páramo como si el páramo los hubiera parido." },
    },
    sirion: {
      s: { title: "Aullido en la isla", image: "fornost.png", foe: null, social: true, setup: "Tol-in-Gaurhoth no duerme. El aullido no es de lobo de bosque: es de algo criado." },
      e: { title: "Prisionero del canto", image: "rivendel.png", foe: null, social: true, setup: "Alguien tararea detrás de un muro. Finrod cantó acá. El eco pide compañía." },
      h: { title: "Draugluin", image: "batalla-lobo.png", foe: "draugluin", social: false, setup: "El padre de los licántropos. Sauron lo crió. Huan aún no llegó." },
      a: { title: "Carcharoth", image: "batalla-lobo.png", foe: "carcharoth", social: false, setup: "Las Fauces de Angband. El que peleó con Huan. El veneno de Morgoth gotea del colmillo." },
      t: { title: "Jauría de la isla", image: "batalla-lobo.png", foe: "draugluin", social: false, ambush: true, setup: "No es una emboscada de orcos. Es una de dientes." },
    },
    angband: {
      a: { title: "Gothmog", image: "puertas-moria.png", foe: "gothmog", social: false, setup: "El Señor de Balrogs. Morgoth no baja. Él sí. El látigo de fuego no es metáfora." },
    },
    eregion: {
      a: { title: "el Primero de los Nueve", image: "fornost.png", foe: "rey-brujo-nueve", social: false, setup: "Aún no es Angmar. Ya no es hombre. El Anillo le acaba de quitar el nombre. Ost-in-Edhil tiembla." },
    },
    rohan: {
      a: { title: "Saruman", image: "isengard.png", foe: "saruman", social: false, setup: "La voz. Orthanc. La Mano Blanca que ya no es blanca. El Gap lo huele." },
    },
    moria: {
      a: { title: "Durin despertó algo", image: "puertas-moria.png", foe: "balrog-lord", social: false, setup: "Tambores. Fuego antiguo. No es un sirviente: es señor de Khazad-dûm por debajo de Durin." },
    },
    mordor: {
      a: { title: "Narlach", image: "fornost.png", foe: "narlach", social: false, setup: "El trono está vacío. Un Maia menor se sienta. La Cuarta Edad no lo pidió — él tampoco pidió permiso." },
      h: { title: "Culto del asiento", image: "fornost.png", foe: "cultista-narlach", social: false, setup: "Dicen que Sauron no murió: cambió de sirviente. Traen ceniza y una corona nueva." },
    },
  };

  const POOLS = {
    angmar: ["orco-angmar", "jinete-angmar", "espectro-morgul"],
    "ered-luin": ["enano-belegost", "orco-angband", "troll-montana"],
    nevrast: ["noldor-exilio", "lobo-hithlum", "orco-angband"],
    sirion: ["draugluin", "orco-angband", "teniente-sauron", "lobo-hithlum"],
    gondor: ["orco-mordor", "espectro-morgul", "numenoreano-negro", "bandido", "corsario-elessar"],
    bosque: ["arana-ungol", "orco-arquero", "elfo-oscuro", "lobo-niebla"],
    mordor: ["orco-mordor", "uruk-elite", "cultista-narlach", "nazgul"],
    rohan: ["dunlendino", "bandido", "warg", "huarg-hay"],
    eregion: ["teniente-sauron", "annatar", "elfo-oscuro", "istari-corrupto"],
    angband: ["orco-angband", "balrog-lord", "dragon-glaurung", "maiar-corrupto"],
  };

  const ARCS = {
    "carn-dum": {
      title: "El norte de Angmar",
      quests: [
        { id: "arc-angmar-1", name: "Humo hacia Fornost", detail: "Llevá aviso a Fornost: Carn Dûm no duerme en 1700.", xp: 2200, gold: 30 },
        { id: "arc-angmar-2", name: "Jinetes del páramo", detail: "Una patrulla de Angmar cierra el norte. Rompéla o rodeala.", xp: 2800, gold: 40 },
        { id: "arc-angmar-3", name: "La corona sin cara", detail: "Carn Dûm. El Rey Brujo está. Entrá lo justo y salí con prueba.", xp: 5000, gold: 80, requiresDelve: "carn-dum" },
      ],
    },
    "ost-in-edhil": {
      title: "La forja y el huésped",
      quests: [
        { id: "arc-ost-1", name: "El nombre Annatar", detail: "Celebrimbor pide que oigas rumores del huésped de rubio.", xp: 2000, gold: 25 },
        { id: "arc-ost-2", name: "Forjas que cantan demasiado", detail: "Bajá a las forjas. Algo se está haciendo que no debería nombrarse alto.", xp: 3200, gold: 45, requiresDelve: "ost-edhil-forjas" },
        { id: "arc-ost-3", name: "el Primero de los Nueve", detail: "Uno de los hombres del Anillo vuelve a Ost-in-Edhil. No es Angmar todavía. Ya no es hombre.", xp: 4500, gold: 70, requiresDelve: "ost-edhil-forjas" },
      ],
    },
    "barad-narlach": {
      title: "El asiento que no se ofreció",
      quests: [
        { id: "arc-narlach-1", name: "Predicadores en Nurn", detail: "Los campos libres oyen un culto nuevo. Averiguá de quién.", xp: 2400, gold: 35 },
        { id: "arc-narlach-2", name: "Ceniza en Emyn Arnen", detail: "Ithilien encuentra altares. Narlach ya misiona.", xp: 3000, gold: 45, requiresDelve: "emyn-arnen" },
        { id: "arc-narlach-3", name: "El Heredero", detail: "Barad-dûr cayó. El trono no. Entrá y mirá quién se sienta.", xp: 7000, gold: 110, requiresDelve: "barad-narlach" },
      ],
    },
    belegost: {
      title: "El anillo azul",
      quests: [
        { id: "arc-bel-1", name: "Contrato de Fingolfin", detail: "Belegost forja para el Rey Supremo. Llevá el recado sin perder el lingote.", xp: 1800, gold: 40 },
        { id: "arc-bel-2", name: "Veta temprana", detail: "Bajá a las minas. El mithril de las Ered Luin no es el de Durin — todavía brilla.", xp: 2600, gold: 55, requiresDelve: "belegost-minas" },
      ],
    },
    "dol-amroth": {
      title: "El cisne y el sur",
      quests: [
        { id: "arc-cisne-1", name: "Velas en Belfalas", detail: "Umbar se ve cuando el viento miente. Informá al Cisne.", xp: 2200, gold: 40 },
        { id: "arc-cisne-2", name: "Criptas del Príncipe", detail: "Algo se mueve bajo Dol Amroth que no es marea.", xp: 2800, gold: 50, requiresDelve: "dol-amroth-crypt" },
      ],
    },
  };

  const ANCHORS = {
    "ost-in-edhil": [46, 40],
    annuminas: [26, 22],
    "lond-daer": [30, 56],
    "khazad-vivo": [49, 42],
    "pelargir-sa": [54, 76],
    "carn-dum": [28, 12],
    archet: [33, 28],
    combe: [31, 29],
    staddle: [33, 31],
    "sarn-ford": [28, 38],
    pelargir: [55, 78],
    "dol-amroth": [48, 80],
    "cair-andros": [58, 64],
    "henneth-annun": [60, 66],
    "bosque-thranduil": [62, 30],
    rhosgobel: [57, 36],
    bywater: [25, 33],
    "emyn-arnen": [60, 70],
    nurn: [70, 74],
    "barad-narlach": [72, 71],
  };

  const EXTRA_SIDES = {
    isengard: [{ id: "isengard-saruman", name: "Orthanc · Saruman (si la época lo permite)" }, { id: "isengard", name: "Anillo y pozos" }],
    "puertas-moria": [{ id: "moria", name: "Khazad-dûm · profundidades" }],
    erebor: [{ id: "erebor", name: "Cámaras bajo la Montaña" }],
    fangorn: [{ id: "camino-perdido", name: "Un sendero que no está en el mapa" }],
  };

  function patchExits(site, fromId, toId) {
    const room = site.rooms.find((r) => r.id === fromId);
    if (!room) return;
    if (room.exits.indexOf(toId) < 0) room.exits.push(toId);
  }

  function merge() {
    const C = window.CAMINO;
    const K = window.COMBATE;
    const DV = window.DELVES;
    const XP = window.EXPANSION;
    const EP = window.EPOCAS;

    if (C) {
      PLACES.forEach((p) => {
        const ex = C.placeById(p.id);
        if (ex) Object.assign(ex, p);
        else {
          p.links = p.links || [];
          C.PLACES.push(p);
        }
      });
      EDGES.forEach((e) => {
        if (C._linkEdge) C._linkEdge(e[0], e[1], e[2], e[3]);
      });
      Object.keys(EXTRA_SIDES).forEach((id) => {
        const p = C.placeById(id);
        if (!p) return;
        p.sides = (p.sides || []).slice();
        EXTRA_SIDES[id].forEach((s) => {
          if (!p.sides.some((x) => x.id === s.id)) p.sides.push(s);
        });
      });
    }

    if (DV && DV.SITES) {
      Object.keys(SITES).forEach((id) => {
        if (SITES[id] && !DV.SITES[id]) DV.SITES[id] = SITES[id];
      });
      Object.keys(MORE_ROOMS).forEach((id) => {
        const site = DV.SITES[id];
        if (!site) return;
        MORE_ROOMS[id].forEach((r) => {
          if (!site.rooms.some((x) => x.id === r.id)) site.rooms.push(r);
        });
      });
      if (DV.SITES.moria) {
        patchExits(DV.SITES.moria, "columnas", "vigesima");
        patchExits(DV.SITES.moria, "primera-sala-este", "dimrill");
      }
      if (DV.SITES.gondolin) {
        patchExits(DV.SITES.gondolin, "plaza-king", "fuente-rey");
        patchExits(DV.SITES.gondolin, "plaza-king", "torre-turgon");
        patchExits(DV.SITES.gondolin, "tunel-orco", "casa-topo");
      }
      if (DV.SITES.isengard) {
        patchExits(DV.SITES.isengard, "pozos", "foso-muchos");
        patchExits(DV.SITES.isengard, "patio", "muro-anillo");
      }
      if (DV.SITES.erebor) {
        patchExits(DV.SITES.erebor, "puertas", "cuervo");
        patchExits(DV.SITES.erebor, "mina-vieja", "salas-bajas");
      }
      if (DV.SITES.menegroth) {
        patchExits(DV.SITES.menegroth, "galeria-1", "mil-cavernas");
        patchExits(DV.SITES.menegroth, "jardin-sub", "camara-luthien");
      }
    }

    if (K && K.FOES) {
      Object.keys(FOES).forEach((id) => {
        if (!K.FOES[id]) K.FOES[id] = FOES[id];
      });
    }

    if (XP && XP.FOE_POOLS) {
      Object.keys(POOLS).forEach((reg) => {
        const cur = XP.FOE_POOLS[reg] || [];
        POOLS[reg].forEach((id) => {
          if (cur.indexOf(id) < 0) cur.push(id);
        });
        XP.FOE_POOLS[reg] = cur;
        if (K && K.FOE_VARIANTS) K.FOE_VARIANTS[reg] = cur;
      });
    }

    if (XP && XP.MAIN_ARCS) {
      Object.keys(ARCS).forEach((id) => {
        if (!XP.MAIN_ARCS[id]) XP.MAIN_ARCS[id] = ARCS[id];
      });
    }

    if (window.ERA_ENCOUNTERS) {
      Object.keys(ENCOUNTERS).forEach((reg) => {
        window.ERA_ENCOUNTERS[reg] = Object.assign({}, window.ERA_ENCOUNTERS[reg] || {}, ENCOUNTERS[reg]);
      });
    }

    if (DV && DV.SITES && DV.SITES.angband) {
      patchExits(DV.SITES.angband, "foso-lava", "pasillo-gothmog");
      const goth = DV.SITES.angband.rooms.find((r) => r.id === "camara-balrog");
      if (goth) goth.boss = "gothmog";
    }

    if (EP && EP.ANCHOR_TA) {
      Object.keys(ANCHORS).forEach((id) => { EP.ANCHOR_TA[id] = ANCHORS[id]; });
    }
    if (EP && EP.LIST) {
      const ele = EP.LIST.find((e) => e.id === "elessar");
      if (ele) {
        ele.danger = 1.12;
        ele.desc = "Paz frágil. Elessar reina. Un Maia menor, Narlach, reclama el trono vacío de Sauron.";
        ele.foes = ["cultista-narlach", "corsario-elessar", "orco-montana", "bandido"];
      }
    }
    if (EP && EP.LOOT && EP.LOOT.elessar) {
      EP.LOOT.elessar.gold = 0.95;
      EP.LOOT.elessar.legendaryMult = 1.15;
      EP.LOOT.elessar.relicChance = 0.34;
      EP.LOOT.elessar.lootLine = "La paz tiene dientes: Narlach forja en el hueco de Sauron.";
      EP.LOOT.elessar.names = [
        "Circlet menor de Nurn", "Broche de Emyn Arnen", "Sello de Elessar (falso)",
        "Ceniza de Barad-dûr", "Medalla de Ithilien", "Sortija del trono vacío",
      ];
    }
  }

  return {
    BANDS, UNIQUES, JUNK, FOES, PLACES, EDGES, SITES, ENCOUNTERS, POOLS, ARCS,
    dropFor, bandOf, merge,
  };
})();
