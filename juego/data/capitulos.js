/**
 * Capítulos profundos: Bree, tramo del Yermo, Moria.
 * No son listas de botones vacíos — beats narrativos + estados de mesa.
 */
window.CAPITULOS_PROF = (function () {
  const BREE = {
    title: "Capítulo · Bree, el seto y el mundo",
    gate: [
      "El seto no es muro: es juicio. Quien entra deja de ser solo «del camino».",
      "Un guardia mira el calzado. Otro, la cara. El tercero, si mentís con la boca quieta.",
      "Desde aquí el mundo se abre de verdad: este, norte, sur — y los nombres que se dicen en voz baja.",
    ],
    pony: {
      barliman:
        "El posadero limpia una jarra que ya está limpia. «Si buscás cama, hay. Si buscás silencio, mentís: acá se oye todo… y se olvida poco.»",
      ferny:
        "En el rincón, un hombre de sonrisa barata mide tu bolsa con los ojos. Bill Ferny —o alguien que le robó el oficio— escupe cerca de tu bota.",
      stranger:
        "Una capa gris en la sombra. No pide cerveza. Pide, sin decirlo, que mires hacia el este.",
      song:
        "Alguien canta una canción de la Comarca mal pronunciada. La sala ríe; a vos se te aprieta algo bajo el esternón.",
    },
    beats: [
      { id: "gate", name: "El seto", xp: 80 },
      { id: "pony", name: "El Póney", xp: 100 },
      { id: "market", name: "La plaza", xp: 60 },
      { id: "hill", name: "La colina", xp: 90 },
      { id: "chet", name: "Chet", xp: 150 },
      { id: "tumulos", name: "Túmulos", xp: 200 },
    ],
    rumorsDeep: [
      "Entre Brandivino y Bree cobran peaje hombres que no son Bounders. El oro bajo el pan salva más que el acero.",
      "Las Quebradas no se nombran de noche. Quien vuelve, vuelve distinto — o no vuelve.",
      "Amon Sûl es buen mirador y mal catre. La noche ahí arriba tiene oídos.",
      "Fornost al norte: piedra rota y orgullo muerto. Los montaraces pasan; no se quedan.",
      "En Chet cazan jabalí. También cazan rumores de luces que no son linterna.",
    ],
  };

  const YERMO = {
    title: "Capítulo · El Yermo entre Bree y el puente",
    posada: [
      "El letrero cuelga de un solo clavo. El patio no se barre desde una guerra que nadie acá recuerda bien.",
      "Adentro: mesas volcadas, un hogar frío, olor a animal que no es caballo. Alguien durmió aquí — y no pagó la cuenta.",
      "En el sótano hay marcas de uñas en la madera. No de jabalí.",
    ],
    roadLines: [
      "El Gran Camino se adelgaza. El seto de Bree es memoria; adelante, solo el polvo y el cálculo.",
      "Un hito caído. Iniciales que ya no son de nadie vivo.",
      "Cuervos en un árbol seco. Cuentan uno de más.",
      "El viento trae olor a lluvia y a hierro viejo.",
    ],
    amonSul: [
      "Amon Sûl: el peñón mira más lejos de lo que el corazón aguanta.",
      "En la cima hay restos de fogata. No de anoche — de alguien que sabía que lo vigilarían.",
      "Al oeste, Bree es un humo. Al este, el camino se traga el color.",
      "De noche, el viento en la piedra suena a pasos que no dejan huella.",
    ],
    stages: [
      { id: "leave-bree", name: "Dejar el seto", prose: "Bree a la espalda. El Yermo no saluda." },
      { id: "posada", name: "La posada que ya no es", prose: "Una casa pide que mires. Las casas así siempre piden." },
      { id: "firme", name: "Firme vacío", prose: "Kilómetros que no perdonan la prisa." },
      { id: "amon", name: "Amon Sûl", prose: "Subir es ver. Ver es no poder fingir que el este es cuento." },
      { id: "beyond", name: "Más allá del peñón", prose: "Hacia el Último Puente el aire cambia. El bosque al norte tiene dientes." },
    ],
  };

  const MORIA = {
    title: "Capítulo · Khazad-dûm",
    doors: [
      "El lago no refleja: absorbe. Las puertas de Durin esperan una palabra — o un error.",
      "Las runas brillan un segundo cuando el sol las toca. Después, solo piedra.",
      "«Habla, amigo, y entra.» El proverbio es trampa y llave a la vez.",
    ],
    rooms: [
      {
        id: "umbrales",
        name: "Umbral de Durin",
        prose: "El aire de dentro es más viejo que vos. El eco no es agua: es memoria de martillos.",
        tone: "entry",
      },
      {
        id: "pasillos",
        name: "Pasillos bajos",
        prose: "Piedra pulida por siglos de botas. Algo pasó aquí hace poco: hollín fresco en una cornisa.",
        tone: "hunt",
      },
      {
        id: "sala-columnas",
        name: "Sala de las columnas",
        prose: "Columnas como árboles de piedra. El techo se pierde. Un esqueleto de enano abraza un hacha rota.",
        tone: "awe",
      },
      {
        id: "tumba",
        name: "Cripta olvidada",
        prose: "Una losa con runas. El nombre está medio raspado. Alguien quiso borrar una gloria — o una vergüenza.",
        tone: "lore",
      },
      {
        id: "puente",
        name: "Puente estrecho",
        prose: "Abajo, nada que quieras nombrar. El puente aguanta. Tu estómago, menos.",
        tone: "danger",
      },
      {
        id: "forja",
        name: "Forja fría",
        prose: "Yunques sin fuego. Un lingote olvidado. El metal todavía canta si lo golpeás suave.",
        tone: "loot",
      },
      {
        id: "pozo",
        name: "Pozo sin fondo",
        prose: "Un pozo. Del fondo sube un calor que no es de fragua. El silencio se pone demasiado atento.",
        tone: "dread",
      },
      {
        id: "segunda-sala",
        name: "Segunda sala de Mazarbul",
        prose: "Libros podridos. Un diario en khuzdul. La última línea se corta a mitad de palabra.",
        tone: "lore",
      },
      {
        id: "salida-sur",
        name: "Hacia la luz del Nimrodel",
        prose: "Una corriente de aire fresco. Lórien no se ve — se intuye. Khazad-dûm no suelta fácil.",
        tone: "exit",
      },
    ],
    whispers: [
      "Master (oculto): algo grande se movió tres niveles más abajo.",
      "Un tambor lejano. Uno. Después, respuesta.",
      "El polvo cae hacia arriba un segundo. Luego finge que no.",
      "Olor a azufre. No de antorcha.",
    ],
  };

  function breeBeatDone(S, id) {
    S.breeBeats = S.breeBeats || {};
    return !!S.breeBeats[id];
  }

  function markBreeBeat(S, id) {
    S.breeBeats = S.breeBeats || {};
    if (S.breeBeats[id]) return false;
    S.breeBeats[id] = true;
    const b = BREE.beats.find((x) => x.id === id);
    return b || { id: id, xp: 40 };
  }

  function yermoProgress(S) {
    S.yermo = S.yermo || { stage: 0, posadaDone: false, amonDone: false };
    return S.yermo;
  }

  function moriaRoom(depth) {
    const rooms = MORIA.rooms;
    return rooms[Math.min(depth, rooms.length - 1)];
  }

  return {
    BREE,
    YERMO,
    MORIA,
    breeBeatDone,
    markBreeBeat,
    yermoProgress,
    moriaRoom,
  };
})();
