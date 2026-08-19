/**
 * Beleriand · Primera Edad. Mapa izquierdo del combined map.
 * Ciudades desaparecen al avanzar la época (Guerra de la Cólera, etc.).
 */
window.BELERIAND = (function () {
  const PLACES = [
    {
      id: "angband", name: "Angband", km: 100, x: 28, y: 12,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "deshabitado", region: "angband",
      kind: "landmark", shopTier: 0, image: "fornost.png",
      caption: "Thangorodrim. Morgoth no recibe visitas — pero sus sirvientes sí salen.",
      sides: [{ id: "angband", name: "Fosos de Thangorodrim (exploración épica)" }],
    },
    {
      id: "hithlum", name: "Hithlum", km: 80, x: 12, y: 18,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "hithlum",
      kind: "landmark", hub: true, shopTier: 2, image: "paso-alto.png",
      caption: "Tierras de Fëanor y Fingolfin. Frío, orgullo, y el Mar de Helcar a la espalda.",
      mentor: { title: "un capitán noldor", voice: "elfo", line: "El este arde. El oeste recuerda." },
      sides: [{ id: "hithlum-interior", name: "Fortalezas y túneles del norte" }],
    },
    {
      id: "himring", name: "Himring · Maedhros", km: 95, x: 20, y: 10,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "himring",
      kind: "landmark", hub: true, shopTier: 3, image: "paso-alto.png",
      caption: "La fortaleza de Maedhros en el paso del norte. El juramento aún calienta las murallas.",
      mentor: { title: "un feanoriano del paso", voice: "elfo", line: "El este arde. Acá se aguanta — o se muere intentándolo." },
      sides: [{ id: "himring-interior", name: "Fortaleza del paso (exploración larga)" }],
    },
    {
      id: "dorthonion", name: "Dorthonion", km: 110, x: 32, y: 22,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "despejado", density: "escaso", region: "dorthonion",
      kind: "landmark", shopTier: 1, image: "fornost.png",
      caption: "Las Llanuras de Ard-galen antes del fuego. Barahir caminó acá. Ahora hay ceniza y recuerdo.",
      sides: [{ id: "dorthonion-camp", name: "Campamento de los valientes (ruinas)" }],
    },
    {
      id: "nevrast", name: "Nevrast", km: 130, x: 10, y: 32,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "camino", density: "escaso", region: "nevrast",
      kind: "landmark", hub: true, shopTier: 2, image: "tharbad.png",
      caption: "Tierras de Turgon antes de Gondolin. Vistas al mar que ya no perdona.",
      mentor: { title: "un navegante noldor", voice: "elfo", line: "El mar enseñó a Turgon a esconderse. Vos aprendé a no confiar en la costa." },
      sides: [{ id: "nevrast-coast", name: "Cuevas de la costa de Nevrast" }],
    },
    {
      id: "gondolin", name: "Gondolin", km: 120, x: 38, y: 28,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "montanoso", density: "moderado", region: "gondolin",
      kind: "town", hub: true, shopTier: 4, image: "rivendel.png",
      caption: "Ciudad oculta de Turgon. Amon Gwareth bajo el cielo cerrado. No se encuentra por accidente.",
      mentor: { title: "un loremaster de Gondolin", voice: "elfo", line: "La puerta se abre a quien trae verdad — o necesidad." },
      sides: [{ id: "gondolin", name: "Amon Gwareth · salas bajo la meseta" }],
    },
    {
      id: "nargothrond", name: "Nargothrond", km: 140, x: 22, y: 52,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "bosque", density: "moderado", region: "nargothrond",
      kind: "town", hub: true, shopTier: 4, image: "lothlorien.png",
      caption: "Ciudad-caverna del Narog. Finrod construyó paz — la guerra la prueba.",
      mentor: { title: "un guardián del Narog", voice: "elfo", line: "Acá se habla bajo. Arriba, los orcos escuchan." },
      sides: [{ id: "nargothrond", name: "Cavernas del Narog (exploración larga)" }],
    },
    {
      id: "menegroth", name: "Menegroth · Doriath", km: 160, x: 42, y: 48,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "bosque", density: "denso", region: "doriath",
      kind: "town", hub: true, shopTier: 4, image: "rivendel.png",
      caption: "Las Cavernas del rey Thingol. Melian teje la Girdle. Entrar es un permiso.",
      mentor: { title: "un march-warden de Doriath", voice: "elfo", line: "El rey escucha. La reina ya sabe por qué venís." },
      sides: [{ id: "menegroth", name: "Las Mil Cavernas (exploración larga)" }],
    },
    {
      id: "falas", name: "Falas · Brithombar", km: 180, x: 8, y: 62,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "camino", density: "moderado", region: "falas",
      kind: "town", hub: true, shopTier: 3, image: "tharbad.png",
      caption: "Círdan guarda los puertos del oeste antes de los Puertos Grises. Velas y silencio.",
      mentor: { title: "Círdan el Carpintero", voice: "elfo", line: "El mar no apura. Yo tampoco — pero el este, sí." },
      sides: [{ id: "falas-cavernas", name: "Cavernas de Brithombar" }],
    },
    {
      id: "ossiriand-borde", name: "Borde de Ossiriand", km: 190, x: 52, y: 68,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "bosque", density: "denso", region: "ossiriand",
      kind: "landmark", shopTier: 1, image: "fangorn.png",
      caption: "El Bosque de las Lágrimas. Los Green-elves no olvidan — pero tampoco invitan.",
      sides: [{ id: "ossiriand-trail", name: "Senda de los Green-elves" }],
    },
    {
      id: "brethil", name: "Brethil", km: 200, x: 48, y: 58,
      map: "beleriand", eras: ["silmarillion", "anillos"],
      terrain: "bosque", density: "escaso", region: "brethil",
      kind: "landmark", shopTier: 1, image: "fangorn.png",
      caption: "Bosque de los Haladin. Turin caminó acá. El dolor también.",
    },
    {
      id: "tol-sirion", name: "Tol Sirion", km: 210, x: 35, y: 42,
      map: "beleriand", eras: ["silmarillion"],
      terrain: "despejado", density: "deshabitado", region: "sirion",
      kind: "landmark", shopTier: 0, image: "fornost.png",
      caption: "Isla en el Sirion. Minas Tirith de Beleriand — no confundir con Gondor.",
      sides: [{ id: "tol-sirion", name: "Minas Tirith de la isla (exploración)" }],
    },
    {
      id: "ered-luin-puerta", name: "Puerta de las Ered Luin", km: 240, x: 46, y: 38,
      map: "beleriand", eras: ["silmarillion", "anillos", "paz"],
      terrain: "montanoso", density: "escaso", region: "ered-luin",
      kind: "pass", hub: true, shopTier: 1, image: "paso-alto.png",
      caption: "Las Montañas Azules unen dos tiempos. Al este, Eriador aún no tiene nombre.",
      mentor: { title: "un guardia enano de Belegost", voice: "enano", line: "Del otro lado el mundo es más joven — o más viejo. Depende de cómo mirés." },
    },
  ];

  const EDGES = [
    ["hithlum", "himring", 35, "norte · paso"],
    ["himring", "angband", 40, "este · Thangorodrim"],
    ["himring", "dorthonion", 30, "sur"],
    ["dorthonion", "angband", 35, "este"],
    ["dorthonion", "gondolin", 40, "sur · oculto"],
    ["hithlum", "nevrast", 45, "oeste · mar"],
    ["nevrast", "gondolin", 50, "sur · ruta secreta"],
    ["hithlum", "gondolin", 45, "sur · oculto"],
    ["hithlum", "angband", 60, "este · Thangorodrim"],
    ["gondolin", "tol-sirion", 35, "Sirion"],
    ["gondolin", "menegroth", 40, "bosque de Region"],
    ["nargothrond", "menegroth", 30, "Narog · Sirion"],
    ["nargothrond", "falas", 50, "oeste · mar"],
    ["menegroth", "brethil", 25, "bosque"],
    ["menegroth", "tol-sirion", 20, "Sirion"],
    ["falas", "nargothrond", 45, "costa"],
    ["nargothrond", "ossiriand-borde", 35, "este · bosque"],
    ["menegroth", "ossiriand-borde", 30, "sur · Ossiriand"],
    ["brethil", "ered-luin-puerta", 35, "este · montañas"],
    ["tol-sirion", "ered-luin-puerta", 30, "paso sur"],
    ["gondolin", "ered-luin-puerta", 50, "ruta secreta · difícil"],
  ];

  /** Segunda Edad — ciudades que aún existen parcialmente. */
  const SECOND_AGE = [
    {
      id: "eregion", name: "Eregion · Hollin", km: 300, x: 58, y: 42,
      map: "third-age", eras: ["anillos"],
      terrain: "montanoso", density: "moderado", region: "eregion",
      kind: "ruin", hub: true, shopTier: 3, image: "fornost.png",
      caption: "Celebrimbor forjó acá. Las ruinas aún recuerdan el error y la luz.",
      mentor: { title: "un sabio de los Gwaith-i-Mírdain", voice: "elfo", line: "Los Anillos no se hablan en voz alta. Vos ya lo sabés." },
      sides: [{ id: "eregion", name: "Ruinas de Hollin · forjas y bóvedas" }],
    },
    {
      id: "lindon", name: "Lindon", km: 320, x: 54, y: 28,
      map: "third-age", eras: ["anillos", "paz"],
      terrain: "camino", density: "moderado", region: "lindon",
      kind: "town", hub: true, shopTier: 4, image: "puertos-grises.png",
      caption: "Gil-galad reina en el oeste. Los Puertos Grises aún no son lo que serán.",
      mentor: { title: "Gil-galad", voice: "elfo", line: "El este se oscurece. El oeste aguanta — por ahora." },
      sides: [{ id: "lindon", name: "Salas bajo los Puertos Grises" }],
    },
  ];

  function mergeWorld() {
    const C = window.CAMINO;
    if (!C) return;
    PLACES.concat(SECOND_AGE).forEach((p) => {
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
    if (C._linkEdge) {
      C._linkEdge("ered-luin-puerta", "rivendel", 80, "este · Eriador");
      C._linkEdge("ered-luin-puerta", "fornost", 120, "norte · Arnor");
      C._linkEdge("ered-luin-puerta", "lindon", 45, "oeste · Lindon");
      C._linkEdge("ered-luin-puerta", "eregion", 55, "este · Hollin");
    }
  }

  function mapX(p) {
    if (!p) return 50;
    if (p.map === "beleriand") return Number(p.x) || 25;
    return 52 + (Number(p.x) || 50) * 0.46;
  }

  return { PLACES, SECOND_AGE, EDGES, mergeWorld, mapX };
})();
