/**
 * Cien pinceladas — detalles que colorean la mesa.
 * No son “features” ruidosas: son mimos. El camino las encuentra solo.
 */
window.PINCELADAS = (function () {
  /** Exactamente 100. Cada una puede aparecer según bucket. */
  const ALL = [
    /* 001–020 camino */
    { id: 1, bucket: "camino", t: "Una hoja seca cruza el firme como si tuviera prisa." },
    { id: 2, bucket: "camino", t: "El viento trae olor a leña de alguien que no ves." },
    { id: 3, bucket: "camino", t: "Hay una huella de carreta. La otra rueda iba más liviana." },
    { id: 4, bucket: "camino", t: "Un cuervo te mira demasiado rato y se va sin explicación." },
    { id: 5, bucket: "camino", t: "El polvo guarda la forma de una bota más grande que la tuya." },
    { id: 6, bucket: "camino", t: "Alguien clavó un jalón torcido. Señala… o miente." },
    { id: 7, bucket: "camino", t: "El sol se apoya en tu hombro izquierdo. El derecho sigue frío." },
    { id: 8, bucket: "camino", t: "Un hilo de humo lejos. Demasiado fino para ser fogata de guerra." },
    { id: 9, bucket: "camino", t: "Las piedras del borde están gastadas por manos, no solo por ruedas." },
    { id: 10, bucket: "camino", t: "Escuchás agua. No hay río a la vista. El oído insiste." },
    { id: 11, bucket: "camino", t: "Una pluma gris en el barro. No es de gallina de patio." },
    { id: 12, bucket: "camino", t: "El camino se estrecha un tramo como si el mundo dudara." },
    { id: 13, bucket: "camino", t: "Marcas de pezuña frescas. El animal no iba solo." },
    { id: 14, bucket: "camino", t: "Un cartel caído: quedan tres letras y mucha lluvia." },
    { id: 15, bucket: "camino", t: "El eco de tu paso vuelve medio segundo tarde." },
    { id: 16, bucket: "camino", t: "Una mariposa se posa en la empuñadura y se va. Sin mensaje." },
    { id: 17, bucket: "camino", t: "El este se ve más largo cuando no mirás el mapa." },
    { id: 18, bucket: "camino", t: "Hay musgo en el lado norte de las piedras. El norte no miente." },
    { id: 19, bucket: "camino", t: "Un silbido lejano. Podría ser viento. Podría no." },
    { id: 20, bucket: "camino", t: "La mochila cruje con un ritmo que ya es casi compañía." },

    /* 021–035 noche / alba */
    { id: 21, bucket: "noche", t: "Las estrellas parecen más bajas cuando el cuerpo está cansado." },
    { id: 22, bucket: "noche", t: "Un búho pregunta algo. Nadie responde en oestron." },
    { id: 23, bucket: "noche", t: "La luna pinta el filo del arma un segundo plateado." },
    { id: 24, bucket: "noche", t: "El frío entra por el cuello de la capa como un dedo curioso." },
    { id: 25, bucket: "noche", t: "Lejos, un perro ladra una sola vez. Después, el silencio se vuelve denso." },
    { id: 26, bucket: "alba", t: "El alba no llega: se filtra. Primero el gris, después el permiso." },
    { id: 27, bucket: "alba", t: "El rocío deja cuentas de vidrio en la hierba. Nadie las cobra." },
    { id: 28, bucket: "alba", t: "El primer pájaro suena como quien abre una ventana." },
    { id: 29, bucket: "alba", t: "Tu aliento se ve. El del camino, no. Todavía." },
    { id: 30, bucket: "alba", t: "El este se enciende antes que el resto del mapa." },
    { id: 31, bucket: "noche", t: "Una estrella fugaz. Pedís sin decir. El cielo no firma recibo." },
    { id: 32, bucket: "noche", t: "Las ramas se rozan. Suena a gente que camina despacio." },
    { id: 33, bucket: "alba", t: "El fuego de anoche es un círculo negro. Todavía huele a decisión." },
    { id: 34, bucket: "noche", t: "Contás tus propios pasos para no contar otras cosas." },
    { id: 35, bucket: "alba", t: "Hay un color que solo existe entre noche y día. Hoy lo mirás." },

    /* 036–050 campamento */
    { id: 36, bucket: "camp", t: "La chispa tarda. Cuando prende, el mundo se achica al círculo de luz." },
    { id: 37, bucket: "camp", t: "El humo sube derecho. Buena señal… o viento educado." },
    { id: 38, bucket: "camp", t: "Una rama crepita con una sílaba que parece nombre." },
    { id: 39, bucket: "camp", t: "Te sentás y el cuerpo descubre cuánto pesaba estar de pie." },
    { id: 40, bucket: "camp", t: "La cantimplora suena a poco. El sed tiene memoria." },
    { id: 41, bucket: "camp", t: "El suelo elige dónde te duele mañana. Hoy negociás." },
    { id: 42, bucket: "camp", t: "Una chispa salta hacia tu bota. La apagás con el pulgar, como siempre." },
    { id: 43, bucket: "camp", t: "Oís el bosque acomodarse. No es paz: es turno de otra gente." },
    { id: 44, bucket: "camp", t: "El olor a pan imaginario es casi cruel." },
    { id: 45, bucket: "camp", t: "Repasás el filo sin mirar. Las manos ya saben el camino." },
    { id: 46, bucket: "camp", t: "Una hormiga cruza tu mapa mental y se lleva una migaja de atención." },
    { id: 47, bucket: "camp", t: "El saco huele a lluvia vieja y a decisiones correctas." },
    { id: 48, bucket: "camp", t: "Si cerrás los ojos, el fuego dibuja Rivendel. Si los abrís, no." },
    { id: 49, bucket: "camp", t: "Guardás una brasa bajo la ceniza. Por si la noche pide más." },
    { id: 50, bucket: "camp", t: "Antes de dormir, mirás una vez el este. Costumbre de vivo." },

    /* 051–065 ciudad / hub */
    { id: 51, bucket: "hub", t: "El adoquín suena distinto al firme. El cuerpo lo celebra en silencio." },
    { id: 52, bucket: "hub", t: "Alguien ríe detrás de una puerta. La risa no es para vos. Igual calienta." },
    { id: 53, bucket: "hub", t: "Huele a cebolla frita y a hierro mojado. Ciudad de verdad." },
    { id: 54, bucket: "hub", t: "Un niño te mira el arma y después el pan. Prioridades claras." },
    { id: 55, bucket: "hub", t: "El cartel de la posada balancea con un chirrido que ya es parte del lugar." },
    { id: 56, bucket: "hub", t: "Hay barro de tres caminos distintos en el umbral." },
    { id: 57, bucket: "hub", t: "Un gato cruza como si cobrara peaje emocional." },
    { id: 58, bucket: "hub", t: "Escuchás tres idiomas en diez pasos. El cuarto lo inventás." },
    { id: 59, bucket: "hub", t: "La campana del mercado no marca hora: marca prisa." },
    { id: 60, bucket: "hub", t: "Alguien barre hacia adentro. Nadie barre el este." },
    { id: 61, bucket: "hub", t: "Una ventana se cierra cuando pasás. Casualidad educada." },
    { id: 62, bucket: "hub", t: "El pozo del patio tiene un cubo nuevo y una soga vieja." },
    { id: 63, bucket: "hub", t: "Hay música lejos. No es buena. Es humana. Alcanza." },
    { id: 64, bucket: "hub", t: "Un herrero golpea tres veces. El eco entra en tu pecho." },
    { id: 65, bucket: "hub", t: "Te ofrecen mirarte al espejo del mercado. Preferís no." },

    /* 066–078 combate */
    { id: 66, bucket: "combate", t: "El polvo levanta un velo corto entre vos y lo que viene." },
    { id: 67, bucket: "combate", t: "Tu pulso se oye en la oreja. El del otro, en sus botas." },
    { id: 68, bucket: "combate", t: "El arma pesa distinto cuando ya no es teoría." },
    { id: 69, bucket: "combate", t: "Hay un segundo en el que el mundo cabe en un paso." },
    { id: 70, bucket: "combate", t: "El adversario parpadea. Eso también es información." },
    { id: 71, bucket: "combate", t: "El suelo elige bandos: piedra suelta, hierba traidora, barro leal." },
    { id: 72, bucket: "combate", t: "Un cuervo se posa a esperar. No elige color de capa." },
    { id: 73, bucket: "combate", t: "El aire sabe a metal antes del golpe." },
    { id: 74, bucket: "victoria", t: "El silencio después no es victoria: es el mundo recalculando." },
    { id: 75, bucket: "victoria", t: "Te tiembla una mano. La otra guarda el filo sin permiso." },
    { id: 76, bucket: "victoria", t: "Contás tu respiración. Llegás a cuatro. Alcanza." },
    { id: 77, bucket: "combate", t: "La sombra del otro se mueve medio segundo antes que él." },
    { id: 78, bucket: "victoria", t: "No hay aplauso. Hay viento. El viento alcanza." },

    /* 079–088 clima / sentidos */
    { id: 79, bucket: "lluvia", t: "La lluvia escribe en tu capa un mapa que se borra al instante." },
    { id: 80, bucket: "lluvia", t: "Cada gota en el yelmo (o en el pelo) marca un segundo distinto." },
    { id: 81, bucket: "niebla", t: "La niebla acerca los sonidos y aleja las certezas." },
    { id: 82, bucket: "niebla", t: "Caminás dentro de una nube que olvidó el cielo." },
    { id: 83, bucket: "viento", t: "El viento del este trae polvo y noticias sin firmar." },
    { id: 84, bucket: "calor", t: "El calor hace que el cinturón pese más que el acero." },
    { id: 85, bucket: "helada", t: "El aliento se queda un instante delante de la boca, como dudando." },
    { id: 86, bucket: "claro", t: "Con cielo claro, el camino parece más corto. Mentira útil." },
    { id: 87, bucket: "sentido", t: "Olés hierba cortada. No hay siega a la vista." },
    { id: 88, bucket: "sentido", t: "El gusto a polvo en la lengua es el peaje más barato del este." },

    /* 089–100 mimos / microgestos / lugares */
    { id: 89, bucket: "gesto", t: "Ajustás la correa. No hacía falta. El gesto sí." },
    { id: 90, bucket: "gesto", t: "Tocás el borde del mapa sin abrirlo. Ya sabés dónde estás… más o menos." },
    { id: 91, bucket: "gesto", t: "Sonreís sin testigos. El camino no lo cuenta." },
    { id: 92, bucket: "llegada", t: "El umbral siempre pide un segundo más de lo que el reloj da." },
    { id: 93, bucket: "llegada", t: "Entrás y el cuerpo baja un tono. Todavía no del todo." },
    { id: 94, bucket: "posada", t: "La cerveza sabe a conversación aplazada." },
    { id: 95, bucket: "posada", t: "La cama cruje un sí cansado. Lo aceptás." },
    { id: 96, bucket: "rival", t: "Reconocés esa sonrisa de peaje. El mundo es más chico de lo que parece." },
    { id: 97, bucket: "quieto", t: "Cuatro horas sin encuentro. El silencio también camina." },
    { id: 98, bucket: "quieto", t: "Nada pasó. Eso también es una historia, si sabés leerla." },
    { id: 99, bucket: "mirada", t: "Mirás atrás un segundo. El tramo ya no es el mismo que dejaste." },
    { id: 100, bucket: "cierre", t: "Por un instante todo encaja: botas, viento, mapa, vos. Después sigue." },
  ];

  const byBucket = {};
  ALL.forEach((x) => {
    if (!byBucket[x.bucket]) byBucket[x.bucket] = [];
    byBucket[x.bucket].push(x);
  });

  function pick(arr) {
    if (!arr || !arr.length) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function fromBuckets(names) {
    const pool = [];
    (names || []).forEach((b) => {
      (byBucket[b] || []).forEach((x) => pool.push(x));
    });
    return pick(pool);
  }

  /** Una línea según contexto de mesa. */
  function line(ctx) {
    ctx = ctx || {};
    const night = !!ctx.night;
    const weatherId = ctx.weatherId || (ctx.weather && ctx.weather.id) || "";
    let buckets = ["camino", "gesto", "sentido"];

    if (ctx.mode === "camp") buckets = ["camp", "gesto", "sentido"];
    else if (ctx.mode === "hub") buckets = ["hub", "gesto"];
    else if (ctx.mode === "combate") buckets = ["combate"];
    else if (ctx.mode === "victoria") buckets = ["victoria", "gesto"];
    else if (ctx.mode === "llegada") buckets = ["llegada", "gesto", "camino"];
    else if (ctx.mode === "posada") buckets = ["posada", "hub"];
    else if (ctx.mode === "quieto") buckets = ["quieto", "camino"];
    else if (ctx.mode === "encuentro") buckets = ["camino", "sentido", "gesto"];
    else if (ctx.mode === "alba") buckets = ["alba", "gesto"];
    else if (ctx.mode === "rival") buckets = ["rival", "camino"];

    if (night && ctx.mode !== "hub" && ctx.mode !== "posada") {
      buckets = buckets.concat(["noche"]);
    }
    if (!night && (ctx.mode === "camino" || ctx.mode === "alba")) {
      buckets = buckets.concat(["alba"]);
    }

    const weatherBucket = {
      lluvia: "lluvia",
      niebla: "niebla",
      viento: "viento",
      calor: "calor",
      helada: "helada",
      claro: "claro",
    }[weatherId];
    if (weatherBucket) buckets.push(weatherBucket);

    const hit = fromBuckets(buckets) || pick(ALL);
    return hit ? hit.t : "";
  }

  function html(ctx, chance) {
    if (chance != null && Math.random() > chance) return "";
    const t = line(ctx);
    if (!t) return "";
    return "<p class='brush'>" + t + "</p>";
  }

  /** Micro-acción opcional (solo sabor o premio mínimo). */
  const GESTOS = [
    { id: "cielo", label: "Mirar el cielo un momento", bucket: "gesto", xp: 8 },
    { id: "piedra", label: "Recoger una piedra lisa", bucket: "camino", xp: 5, item: true },
    { id: "oir", label: "Cerrar los ojos y oír", bucket: "sentido", xp: 10 },
    { id: "huella", label: "Agacharte a una huella", bucket: "camino", xp: 12 },
    { id: "capa", label: "Sacudir el polvo de la capa", bucket: "gesto", xp: 5 },
    { id: "mapa", label: "Repasar el mapa con el dedo", bucket: "gesto", xp: 8 },
    { id: "beber", label: "Un trago corto de la cantimplora", bucket: "gesto", energy: 4 },
    { id: "silbar", label: "Silbar bajito (una sola nota)", bucket: "gesto", xp: 6 },
  ];

  function gesto() {
    return pick(GESTOS);
  }

  return {
    ALL,
    count: ALL.length,
    line,
    html,
    gesto,
    pick,
    byBucket,
  };
})();
