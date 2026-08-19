/**
 * Gran Camino del Este — Comarca → Bree → Rivendel.
 * Km según mapa ICE / Fonstad. Velocidad: ST-9.
 */
window.CAMINO = (function () {
  const PLACES = [
    {
      id: "hobbiton",
      name: "Hobbiton",
      km: 0,
      terrain: "camino",
      density: "denso",
      region: "comarca",
      kind: "town",
      image: "hobbiton.png",
      caption: "Chimeneas, setos, el Camino del Frente.",
    },
    {
      id: "frogmorton",
      name: "Frogmorton",
      km: 24,
      terrain: "camino",
      density: "denso",
      region: "comarca",
      kind: "town",
      image: "hobbiton.png",
      caption: "Posada de paso. Lodo y cerveza.",
    },
    {
      id: "brandivino",
      name: "Puente del Brandivino",
      km: 64,
      terrain: "camino",
      density: "moderado",
      region: "comarca",
      kind: "landmark",
      image: "brandivino.png",
      caption: "El río. Al este, la Comarca se acaba.",
    },
    {
      id: "bree",
      name: "Bree",
      km: 193,
      terrain: "camino",
      density: "denso",
      region: "bree",
      kind: "town",
      image: "bree-seto.png",
      caption: "El seto. El Póney enciende lámparas.",
      sides: [
        { id: "tumulos", name: "Quebradas de los Túmulos" },
        { id: "chet", name: "Bosque de Chet" },
        { id: "guarida-ladrones", name: "Guarida de ladrones (sur)" },
      ],
    },
    {
      id: "posada-abandonada",
      name: "La Posada Abandonada",
      km: 280,
      terrain: "despejado",
      density: "escaso",
      region: "yermo",
      kind: "landmark",
      image: "posada-vacia.png",
      caption: "El letrero cuelga de un clavo. Nadie atiende.",
      sides: [{ id: "guarida-ladrones", name: "Cobertizo de ladrones" }],
    },
    {
      id: "amon-sul",
      name: "Amon Sûl",
      km: 370,
      terrain: "despejado",
      density: "escaso",
      region: "yermo",
      kind: "landmark",
      image: "amon-sul.png",
      caption: "La torre cayó. El viento no.",
      sides: [{ id: "guarida-ladrones", name: "Campamento de bandidos (falda)" }],
    },
    {
      id: "ultimo-puente",
      name: "Último Puente",
      km: 563,
      terrain: "camino",
      density: "deshabitado",
      region: "trollshaws",
      kind: "landmark",
      image: "trollshaws.png",
      caption: "El Mitheithel. Después, bosque de trolls.",
      sides: [
        { id: "cueva-trolls", name: "La hendidura de las piedras" },
        { id: "cueva-orcos", name: "Cueva de orcos (bosque)" },
        { id: "criadero-trolls", name: "Criadero de trolls (bosque adentro)" },
      ],
    },
    {
      id: "vado-bruinen",
      name: "Vado del Bruinen",
      km: 724,
      terrain: "bosque",
      density: "escaso",
      region: "holin",
      kind: "landmark",
      image: "brandivino.png",
      caption: "El agua decide quién pasa.",
    },
    {
      id: "rivendel",
      name: "Rivendel",
      km: 756,
      terrain: "montanoso",
      density: "escaso",
      region: "holin",
      kind: "town",
      image: "rivendel.png",
      caption: "El valle que no se busca: se encuentra.",
    },
  ];

  const ENCOUNTER_LABEL = {
    s: "Observación",
    e: "Encuentro",
    c: "Contacto",
    h: "Hostil",
    a: "Ataque",
    t: "Emboscada",
  };

  const ENCOUNTERS = {
    comarca: {
      s: {
        title: "Alguien en el seto",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "El seto se mueve sin viento. Un Bounder —chaqueta verde, vara, esa cara de quien ha visto demasiadas mentiras al este— os mide desde el zarzal y no se acerca." +
          "</p><p>En la Comarca, irse hacia Bree todavía es noticia. Quiere ver si dobláis el camino o si volvéis como gente cuerda. No hay pelea en su postura: hay oficio, y un poco de lástima.",
      },
      e: {
        title: "Sidra y preguntas",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "Una carreta frena. El granjero ofrece sidra agria en un jarro que huele a manzana y a bodega. Dos preguntas de más: de dónde venís, hacia dónde." +
          "</p><p>El puente, dice, está bien. Bree, ya no tanto: hombres que no son de la Comarca cobrando peaje de un rey que no existe. Se ríe sin ganas. «Si tenéis oro, escondedlo. Si tenéis sentido, no digáis cuánto.»",
      },
      c: {
        title: "Los Bounders",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "Os paran con educación. Nombre y destino. No es hostilidad: es el borde de su mundo. El más viejo anota en un papel que ya casi no tiene blanco." +
          "</p><p>Si mentís, lo van a oler —los hobbits huelen mentiras como huelen el pan quemado. Si decís Bree, se encogerán de hombros y os desearán suerte sin sonreír.",
      },
      h: {
        title: "El peaje inventado",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        setup:
          "Dos hombres —no hobbits— cierran el paso junto a un hito. El de la porra sonríe como quien inventó un peaje. «Del Camino», dice. No hay peaje. Quieren la bolsa y que no gritéis." +
          "</p><p>El del cuchillo no habla: mira vuestras manos. El aire huele a sudor y a cerveza barata. Detrás, el seto de la Comarca parece más lejos de lo que debería.",
      },
      a: {
        title: "Desde el zarzal",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        setup:
          "No hay parlamento. El zarzal escupe dos sombras que ya venían esperando. Quieren derribaros antes de que saquéis nada: un golpe al pecho, otro a las piernas, el zurrón después." +
          "</p><p>El camino, un segundo antes, era solo barro y pájaros. Ahora es distancia corta y decisión.",
      },
      t: {
        title: "Cuerda al tobillo",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        ambush: true,
        setup:
          "Entre dos robles, a la altura del tobillo, una cuerda que no debería estar. Si fallás percibir, el cuerpo va al barro y ellos tienen el primer asalto —sorpresa, como en los ejemplos del básico." +
          "</p><p>Alguien esperó. Alguien sabe que por este firme pasan los que llevan algo que vale la pena.",
      },
    },
    yermo: {
      s: {
        title: "Humo que no es pastor",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "Una columna fina, demasiado quieta para fogata de pastor a mediodía. No se mueve con el viento: se sostiene, como si alguien cuidara que no se vea de lejos… o como si quisiera verse justo lo suficiente." +
          "</p><p>Podés desviar, acechar, o fingir que el yermo está vacío. El yermo casi nunca lo está.",
      },
      e: {
        title: "El que no quiere compañía",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "Un hombre de las Quebradas os saluda de lejos —la mano apenas se alza— y sigue. La capa está remendada; el paso, de quien conoce cada piedra." +
          "</p><p>Si lo forzás, se cierra. Si lo dejás, a lo mejor tira una frase al aire: no dormir en Amon Sûl. Después, el yermo se lo traga otra vez.",
      },
      c: {
        title: "Montaraz",
        image: "camino-dia.png",
        foe: null,
        social: true,
        setup:
          "Un dúnadan os mide en silencio. El yermo es su casa; vosotros, huéspedes que todavía no saben si merecen agua." +
          "</p><p>Si os portáis, comparte un trago y un dato. Si alardeás de Rivendel o de oro, desaparece —y el dato se va con él. Los montaraces no cobran peaje: cobran respeto.",
      },
      h: {
        title: "Lobos al norte",
        image: "batalla-lobo.png",
        foe: "lobo",
        social: false,
        setup:
          "Paralelos al camino, al norte, formas grises entre el brezo. No cruzan todavía. Calculan: presa o trabajo de más." +
          "</p><p>Un lobo no parlamenta. O lo asustás, o corre, o salta. El viento trae un olor a carne vieja y a miedo que no es del todo vuestro.",
      },
      a: {
        title: "Peaje del Rey",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        setup:
          "Salen del brezal. Acento del sur, armas cortas, la misma canción que en la Comarca: el «peaje del Rey». Acá no hay Bounders. Acá el yermo mira y no ayuda." +
          "</p><p>Uno sonríe demasiado. Otro ya mide la distancia a vuestra garganta.",
      },
      t: {
        title: "Entre dos lomas",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        ambush: true,
        setup:
          "El camino se estrecha entre dos lomas. Silbido. Una flecha en el barro, un palmo a la izquierda: aviso… o mala puntería." +
          "</p><p>El siguiente no va a ser aviso. Quien tensó el arco ya sabe que pasáis.",
      },
    },
    bree: {
      s: {
        title: "La guardia os pesa",
        image: "bree-seto.png",
        foe: null,
        social: true,
        setup:
          "Desde el seto, un guardia os sigue con la vista hasta que dobláis hacia la plaza. En Bree el forastero es oficio antiguo: no os echan, tampoco os creen." +
          "</p><p>El seto es más serio que cualquier muro de la Comarca. Ahí empieza otra clase de cuidado.",
      },
      e: {
        title: "Hojaclara",
        image: "bree-seto.png",
        foe: null,
        social: true,
        setup:
          "Una mujer del clan Hojaclara pregunta si venís de la Comarca. Tiene primo en Entibo; el cotilleo acá es mapa: Archet, Chet, el Camino Verde, quién cobró peaje la semana pasada." +
          "</p><p>Si escuchás, aprendés. Si cortás en seco, ella lo notará —y el pueblo también.",
      },
      c: {
        title: "Armas a la vista",
        image: "bree-seto.png",
        foe: null,
        social: true,
        setup:
          "La guardia pide que las armas largas queden a la vista. Costumbre, no insulto. Discutir es buscarse un problema que el Póney no va a tapar." +
          "</p><p>Bree sobrevive porque sabe quién entra armado y quién finge que no.",
      },
      h: {
        title: "Callejón del Póney",
        image: "batalla-callejon.png",
        foe: "borracho",
        social: false,
        setup:
          "Detrás de la posada, aliento a cerveza y acento del río. Sureños que buscan pelea barata: no oro, orgullo." +
          "</p><p>Si les das el gusto, el pueblo no va a llorar a nadie —tampoco a vos si quedás en el barro. El callejón es estrecho: el táctico del básico, hex de un metro.",
      },
      a: {
        title: "Contra el seto",
        image: "batalla-rufian.png",
        foe: "rufian",
        social: false,
        setup:
          "Dos te empujan al seto interior. Manos a la bolsa. En Bree esto pasa: el seto para orcos, no para ladrones de patio." +
          "</p><p>Una mujer grita lejos. Nadie corre todavía. Tenés segundos.",
      },
      t: {
        title: "La cisterna",
        image: "bree-seto.png",
        foe: "rufian",
        social: false,
        ambush: true,
        setup:
          "Callejón junto a la cisterna. Alguien cerró el paso detrás: un carro, una puerta, un cuerpo. Poco espacio. Poco tiempo." +
          "</p><p>El agua de la cisterna tiembla. No es el viento.",
      },
    },
    trollshaws: {
      s: {
        title: "El bosque no canta",
        image: "trollshaws.png",
        foe: null,
        social: true,
        setup:
          "Olor a piedra húmeda y carne vieja. Nada a la vista. Las piedras al borde del camino no son hitos: son demasiado altas, demasiado quietas." +
          "</p><p>El bosque no canta. En Tierra Media, cuando el bosque calla, alguien —o algo— está escuchando.",
      },
      e: {
        title: "El elfo de paso",
        image: "trollshaws.png",
        foe: null,
        social: true,
        setup:
          "Un silvano os corta el paso con cortesía de filo. Una sola cosa: no os apartéis del camino después del crepúsculo. No se queda a explicar." +
          "</p><p>Sus ojos ya miran más allá, hacia las Nubladas. Si preguntás de más, solo dirá: «Hay peores cosas que orcos, y peores horas que esta.»",
      },
      c: {
        title: "Tres pares de huellas",
        image: "trollshaws.png",
        foe: null,
        social: true,
        setup:
          "Barro blando. Zancada de hombre… o peor. Tres pares. Van al arroyo. El agua las borra a medias; el resto todavía habla." +
          "</p><p>Rastrear acá no es hobby: es saber si te están esperando del otro lado del recodo.",
      },
      h: {
        title: "Metal contra metal",
        image: "trollshaws.png",
        foe: "orco",
        social: false,
        setup:
          "Lejos aún: una risa fea, hierro contra hierro. Orcos al anochecer. El básico les da ventaja de noche porque el bosque es suyo a esa hora." +
          "</p><p>De día, se esconden. De noche, cazan. El eco se acerca.",
      },
      a: {
        title: "El orco del recodo",
        image: "batalla-orco.png",
        foe: "orco",
        social: false,
        setup:
          "Uno. Cuero endurecido, espada corta, escudo redondo —los números del ejemplo de Naug, hechos carne. No huye. Tampoco habla." +
          "</p><p>El recodo huele a aceite rancio y a odio viejo. Detrás de él, el camino sigue. Delante, no.",
      },
      t: {
        title: "El tronco que no estaba",
        image: "trollshaws.png",
        foe: "orco",
        social: false,
        ambush: true,
        setup:
          "Tronco caído que a mediodía no estaba. Detrás, respiración. Emboscada: ellos tiran primero si fallás percibir." +
          "</p><p>El bosque aprendió a mentir con madera.",
      },
    },
    holin: {
      s: {
        title: "Canto que no es el viento",
        image: "rivendel.png",
        foe: null,
        social: true,
        setup:
          "Luz entre hayas que no es el sol. Alguien canta, muy lejos, en sindarin. El valle ya te está mirando." +
          "</p><p>No es una posada lo que se acerca: es un umbral. Los que llegan sin permiso suelen enterarse tarde.",
      },
      e: {
        title: "La piedra menos traidora",
        image: "brandivino.png",
        foe: null,
        social: true,
        setup:
          "Un elfo a caballo indica el vado. No es guía: es cortesía de umbral. Si cruzás mal, el Bruinen no discute." +
          "</p><p>«La piedra menos traidora», dice, y señala. Después, desaparece entre los árboles como si el agua lo hubiera llamado.",
      },
      c: {
        title: "Nombre, linaje, propósito",
        image: "rivendel.png",
        foe: null,
        social: true,
        setup:
          "Guardias de la Casa. Cortesía de filo. Quieren saber quién sos antes de dejarte ver el techo. Mentir acá es de necios: oyen más de lo que preguntan." +
          "</p><p>Nombre. Linaje. Propósito. Tres palabras. El resto del viaje se mide en ellas.",
      },
      h: {
        title: "El agua contra corriente",
        image: "brandivino.png",
        foe: "orco",
        social: false,
        setup:
          "El Bruinen se agita. No hay jinetes negros —aún— pero hay orcos descolgados del paso, huyendo de algo peor. Os atropellan porque existís." +
          "</p><p>El agua va contra corriente un instante. Eso nunca es buena señal.",
      },
      a: {
        title: "Descolgados del paso",
        image: "batalla-orco.png",
        foe: "orco",
        social: false,
        setup:
          "Orcos de las Nubladas. Huyen, y eso los vuelve peores: no quieren botín, quieren que no quede testigo." +
          "</p><p>Uno tropieza, se levanta, y entonces os ve. La pelea que no buscabais ya está encima.",
      },
      t: {
        title: "El sendero falso",
        image: "trollshaws.png",
        foe: "orco",
        social: false,
        ambush: true,
        setup:
          "Marcas que tiran hacia un barranco. Quien las dejó no quería huéspedes en la Casa. Percibir, o el piso se acaba." +
          "</p><p>El valle protege a los suyos. A los demás, a veces, los prueba.",
      },
    },
  };

  function placeById(id) {
    return PLACES.find((p) => p.id === id);
  }

  function lastPlace(km) {
    let found = null;
    for (let i = 0; i < PLACES.length; i++) {
      const p = PLACES[i];
      if (p.km <= km + 0.05 && (!found || p.km >= found.km)) found = p;
    }
    return found || PLACES[0];
  }

  function nextPlace(km, heading) {
    let best = null;
    if (heading >= 0) {
      for (let i = 0; i < PLACES.length; i++) {
        const p = PLACES[i];
        if (p.km > km + 0.05 && (!best || p.km < best.km)) best = p;
      }
      return best;
    }
    for (let i = 0; i < PLACES.length; i++) {
      const p = PLACES[i];
      if (p.km < km - 0.05 && (!best || p.km > best.km)) best = p;
    }
    return best;
  }

  function atPlace(km) {
    return PLACES.find((p) => Math.abs(p.km - km) < 0.6) || null;
  }

  function regionOf(km) {
    return lastPlace(km).region;
  }

  function densityOf(km) {
    return lastPlace(km).density;
  }

  function terrainOf(km) {
    const at = atPlace(km);
    if (at) return at.terrain;
    if (km >= 563) return "bosque";
    if (km >= 370) return "despejado";
    return "camino";
  }

  function nocturnal(km) {
    return km >= 370;
  }

  function pickEncounter(region, code) {
    const era = window.ERA_ENCOUNTERS && window.ERA_ENCOUNTERS[region];
    const pack = era || ENCOUNTERS[region] || ENCOUNTERS.yermo;
    return pack[code] || pack.e || pack.s;
  }

  return {
    PLACES,
    ENCOUNTER_LABEL,
    ENCOUNTERS,
    placeById,
    lastPlace,
    nextPlace,
    atPlace,
    regionOf,
    densityOf,
    terrainOf,
    nocturnal,
    pickEncounter,
  };
})();
