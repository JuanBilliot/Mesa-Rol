/**
 * Origen del PJ + Llamada (primera misión real).
 * No todos nacen en Hobbiton: la juventud empieza donde creció la raza/cultura.
 * La primera ciudad visitada (hub ≠ hogar) despierta la misión que dispara el camino.
 */
window.ORIGEN = (function () {
  /** Lugar natal por raza (MERP / 1700 T.E.). */
  const BY_RACE = {
    hobbit: {
      placeId: "hobbiton",
      homeName: "Hobbiton",
      youth: "Una puerta redonda, el olor a pan, y un este que solo existía en cuentos de tíos borrachos.",
    },
    umli: {
      placeId: "hobbiton",
      homeName: "la Comarca",
      youth: "No sos del todo hobbit ni del todo otra cosa. La Comarca te crió con una ceja alzada.",
    },
    enano: {
      placeId: "erebor",
      homeName: "Erebor",
      youth: "Piedra bajo los pies. El eco de martillos. El oro se cuenta; el honor, también.",
    },
    wose: {
      placeId: "fangorn",
      homeName: "el borde de Fangorn",
      youth: "Árboles que escuchan. Vos aprendiste a no hablar de más.",
    },
    humano: {
      placeId: "bree",
      homeName: "Bree",
      youth: "El seto fue tu horizonte. Forasteros pasaban; vos todavía no.",
    },
    dunedain: {
      placeId: "fornost",
      homeName: "las ruinas de Fornost",
      youth: "Murallas rotas, viento en sindarin muerto. Te criaron mirando lo que fue el Norte.",
    },
    rohir: {
      placeId: "edoras",
      homeName: "Edoras",
      youth: "Caballos, orgullo, Meduseld en la colina. El Gap siempre pide jinetes.",
    },
    beornida: {
      placeId: "casa-beorn",
      homeName: "la Casa de Beorn",
      youth: "Abejas, madera larga, un dueño que no cabe en una silla. Los orcos no merecen cama.",
    },
    "medio-elfo": {
      placeId: "rivendel",
      homeName: "Rivendel",
      youth: "Cascadas y dos sangres. El valle te enseñó a escuchar antes de elegir.",
    },
    silvano: {
      placeId: "bosque-verde",
      homeName: "el Bosque Verde",
      youth: "Hojas densas, arcos tensos, una sombra al sur que nadie nombra en voz alta.",
    },
    sindar: {
      placeId: "rivendel",
      homeName: "Rivendel",
      youth: "Gris y plata. El valle es refugio; el mar, memoria; el este, tarea.",
    },
    noldor: {
      placeId: "puertos-grises",
      homeName: "los Puertos Grises",
      youth: "El mar al oeste. Barcos que saben de adioses. El este todavía pide una mirada.",
    },
    istari: {
      placeId: "rivendel",
      homeName: "Rivendel",
      youth: "No naciste: llegaste. Cuerpo mortal, memoria antigua. El valle te enseñó paciencia antes que poder.",
    },
  };

  /** Figuras que despiertan la voluntad (tono Gandalf→Bilbo). */
  const CALLERS = {
    hobbit: [
      { name: "Gandalf el Gris", voice: "Una figura gruesa de sombrero, ojos que ya te midieron antes de hablar." },
      { name: "un Bounder viejo", voice: "Alguien que vigiló el seto toda la vida y ahora pide lo que él ya no puede." },
    ],
    umli: [
      { name: "Gandalf el Gris", voice: "Te mira como quien lee un libro a medias." },
    ],
    enano: [
      { name: "un señor de la Montaña", voice: "Barba trenzada, contrato en la manga, orgullo en la voz." },
      { name: "un mercader del Lago", voice: "Habla de oro y de algo que el oro no compra." },
    ],
    wose: [
      { name: "un pastor de árboles", voice: "Pocas palabras. Cada una pesa." },
    ],
    humano: [
      { name: "un montaraz del Norte", voice: "Capa remendada, ojos de quien ha contado tumbas." },
      { name: "Barliman Butterbur", voice: "El posadero habla de más — y esta vez acierta." },
    ],
    dunedain: [
      { name: "un Capitán de los Montaraces", voice: "Te llama por el nombre que usás en el camino… y por el otro." },
      { name: "Gandalf el Gris", voice: "El Norte recuerda. Él también." },
    ],
    rohir: [
      { name: "un mariscal de la Marca", voice: "La lanza no pregunta la raza. Pregunta si aguantás el galope." },
    ],
    beornida: [
      { name: "Beorn", voice: "No sonríe. Eso ya es casi confianza." },
    ],
    "medio-elfo": [
      { name: "Elrond", voice: "La Casa escucha. Él, más." },
      { name: "Gandalf el Gris", voice: "Dos sangres, una tarea." },
    ],
    silvano: [
      { name: "un mensajero de Thranduil", voice: "Hoja en la capa, prisa en la voz, miedo bien escondido." },
      { name: "Radagast el Pardo", voice: "Huele a nido. Habla de telarañas que no son de araña común." },
    ],
    sindar: [
      { name: "Círdan el Carpintero de Barcos", voice: "El mar espera. Él, no." },
      { name: "Elrond", voice: "Gris y plata: te pide el este." },
    ],
    noldor: [
      { name: "Círdan el Carpintero de Barcos", voice: "El oeste llama. Él te empuja al este con una mano suave." },
      { name: "un señor de los Galadhrim", voice: "Mallorn en la memoria. Encargo en la voz." },
    ],
    istari: [
      { name: "Gandalf el Gris", voice: "Te mira como quien reconoce un par en el camino — aunque vos todavía no lo sepas." },
      { name: "Elrond", voice: "La Casa escucha. A un Maiar en cuerpo mortal, más aún." },
    ],
  };

  const FEAR_HOOK = {
    tumulos: "Hay un túmulo que no debería abrirse — y alguien dice tu nombre junto a esa puerta.",
    orcos: "Las huellas de orco llegaron más cerca de casa de lo que admite la gente.",
    oscuridad: "Una luz se apagó donde no debía. Te piden ojos que no tiemblen.",
    altura: "Un paso en la montaña. Un mensajero que no volvió.",
    agua: "El río trajo algo que no es madera. Quieren que mires.",
    fuego: "Humo donde no hay pueblo. El pedido huele a urgencia.",
    soledad: "Te eligen justamente porque sabés caminar solo.",
    traicion: "Alguien mintió en esta sala. El pedido es limpiar esa mentira.",
  };

  const AMB_HOOK = {
    rivendel: "El valle del Bruinen aparece en el encargo como destino, no como sueño.",
    oro: "Hay recompensa — pero el que habla mide más tu voluntad que tu bolsa.",
    nivel3: "«Volvé más capaz de lo que salís», dice. No es metáfora.",
    fama: "Quiere que tu nombre llegue a Bree… o que Bree llegue a vos.",
    sortilegio: "Habla de una palabra, una lista, un maestro que solo enseña a quien ya caminó.",
  };

  function forRace(raza) {
    return BY_RACE[raza] || BY_RACE.humano;
  }

  function forPj(pj) {
    const base = forRace(pj && pj.raza);
    return Object.assign({}, base, {
      raza: (pj && pj.raza) || "humano",
      nombre: (pj && pj.nombre) || "Viajero",
    });
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Primera misión real: no es un encargo de cartel.
   * Es el empujón que saca al PJ del nido (Gandalf → Bilbo).
   */
  function buildCall(pj, place) {
    const raza = (pj && pj.raza) || "humano";
    const callers = CALLERS[raza] || CALLERS.humano;
    const caller = pick(callers);
    const fear = (pj && pj.miedo) || "";
    const amb = (pj && pj.ambicion) || "";
    const fearLine = FEAR_HOOK[fear] || "El pedido toca algo que preferías no nombrar.";
    const ambLine = AMB_HOOK[amb] || "Habla de un camino largo — y de por qué te eligió a vos.";
    const home = forRace(raza);

    const titles = {
      hobbit: "Una visita inesperada",
      umli: "Entre dos umbrales",
      enano: "El contrato que no es solo oro",
      wose: "La hoja que pide pies",
      humano: "El seto ya no alcanza",
      dunedain: "El Norte no se guarda solo",
      rohir: "La lanza que te busca",
      beornida: "Huellas en la miel",
      "medio-elfo": "Dos sangres, un encargo",
      silvano: "Telaraña al sur",
      sindar: "Gris camino al este",
      noldor: "El este todavía pide",
      istari: "La tarea de los Istari",
    };

    const detail =
      caller.voice + " " +
      "En " + (place && place.name ? place.name : "esta ciudad") +
      " te encuentra quien no debería saber tu nombre de juventud." +
      " «" + (pj && pj.nombre ? pj.nombre : "Vos") +
      ",» dice, y el mundo se estrecha. " +
      fearLine + " " + ambLine +
      " No es un favor de posada: es la puerta que cierra el hogar a tu espalda." +
      " Saliste de " + home.homeName + "; esto es lo que te empuja a no volver igual.";

    return {
      id: "call-" + raza + "-" + ((place && place.id) || "ciudad"),
      name: titles[raza] || "La llamada",
      caller: caller.name,
      detail: detail,
      xp: 1500,
      gold: 20,
      placeId: place && place.id,
      homeId: home.placeId,
      stages: [
        {
          id: "listen",
          label: "Escuchar de verdad",
          prose: "El ruido de la ciudad baja un tono. Queda la voz y lo que pide de vos.",
        },
        {
          id: "fiber",
          label: "La fibra que toca",
          prose: fearLine,
        },
        {
          id: "accept",
          label: "Aceptar el camino",
          prose: "No firmás con sangre. Firmás con los pies. Mañana el mapa es otra cosa.",
        },
      ],
    };
  }

  function prologueHtml(pj) {
    const o = forPj(pj);
    return (
      "<p class='loot-card'>Origen · " + o.homeName + "</p>" +
      "<p>" + o.youth + "</p>" +
      "<p><strong>" + o.nombre + "</strong> abre los ojos donde creció. " +
      "La aventura no empieza en un mapa ajeno: empieza en la juventud — y en el día en que el umbral se queda chico.</p>" +
      "<p class='mech'>Cuando llegues a la primera ciudad que no sea tu hogar, alguien te buscará. " +
      "Esa será tu <em>misión real</em>: la que dispara el afuera.</p>"
    );
  }

  return {
    BY_RACE,
    forRace,
    forPj,
    buildCall,
    prologueHtml,
  };
})();
