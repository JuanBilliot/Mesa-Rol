/**
 * Parrillas AT / CT del básico MERP (libro negro), compactas.
 * Cinco armaduras del juego = las cinco columnas del libro.
 * No es la fórmula única de 5 umbrales: cada arma tiene su tabla.
 * Transcripción de trabajo para el motor (no es el PDF).
 */
window.TABLAS_AT = (function () {
  const ARMORS = ["none", "cuero", "endurecido", "malla", "coraza"];

  function row(s) {
    const t = s.trim().split(/\s+/);
    while (t.length < 31) t.push(t[t.length - 1] || "m");
    return t.slice(0, 31);
  }

  function parseTok(tok) {
    if (!tok || tok === "m" || tok === "0") return { miss: true, hits: 0, crit: null };
    const m = String(tok).match(/^(\d+)([A-E])?$/);
    if (!m) return { miss: true, hits: 0, crit: null };
    return { miss: false, hits: Number(m[1]), crit: m[2] || null };
  }

  /**
   * 31 celdas: total 0–4, 5–9, …, 150+.
   * Letras = crítico A–E del tipo del arma.
   */
  const AT = {
    /* AT-1 filo · espada ancha (columna de referencia del libro). */
    "espada-ancha": {
      none:       row("m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      cuero:      row("m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E"),
      endurecido: row("m m m m 1 2 3 4 5 6 7 8 9 10 11 12A 13A 14B 15B 16C 17C 18D 19D 20E 21E 22E 23E 24E 25E 26E 28E"),
      malla:      row("m m m m m 1 2 3 4 5 6 7 8 9 10 11 12A 13A 14B 15B 16C 17C 18D 19D 20E 21E 22E 23E 24E 25E 27E"),
      coraza:     row("m m m m m m 1 1 2 3 4 5 6 7 8 9 10 11 12A 13A 14B 15B 16C 17C 18D 19D 20E 21E 22E 23E 25E"),
    },
    /* Espada corta: más filo a carne, menos a hierro. */
    "espada-corta": {
      none:       row("m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E 31E"),
      cuero:      row("m m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      endurecido: row("m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      malla:      row("m m m m m 1 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 26E"),
      coraza:     row("m m m m m m m 1 1 2 3 4 5 6 7 8 9 10 11 12A 13A 14B 15B 16C 17C 18D 19D 20E 21E 22E 24E"),
    },
    /* Daga: casi no pifia (CST aparte). Contra coraza, el libro es cruel. */
    daga: {
      none:       row("m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E 30E"),
      cuero:      row("m m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E"),
      endurecido: row("m m m 1 1 2 3 4 5 6 7 8 9A 10A 11B 12B 13C 14C 15D 16D 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E"),
      malla:      row("m m m m m m 1 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E"),
      coraza:     row("m m m m m m m m 1 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E"),
    },
    /* Hacha: come malla. Carne un poco peor que la ancha. */
    hacha: {
      none:       row("m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      cuero:      row("m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      endurecido: row("m m m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      malla:      row("m m m m 1 2 3 4 5 6 7 8 9A 10A 11B 12B 13C 14C 15D 16D 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 28E"),
      coraza:     row("m m m m m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 27E"),
    },
    /* Lanza: perforación. Alcance: entra antes contra carne. */
    lanza: {
      none:       row("m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E 31E"),
      cuero:      row("m m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      endurecido: row("m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      malla:      row("m m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 28E"),
      coraza:     row("m m m m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 26E"),
    },
    /* Maza: aplastamiento. La malla no la ríe tanto. */
    maza: {
      none:       row("m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      cuero:      row("m m m 1 2 3 4 5 6 7 8 9 10 11A 12A 13B 14B 15C 16C 17D 18D 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      endurecido: row("m m m 1 2 3 4 5 6 7 8 9 10A 11A 12B 13B 14C 15C 16D 17D 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      malla:      row("m m m m 1 2 3 4 5 6 7 8 9A 10A 11B 12B 13C 14C 15D 16D 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 28E"),
      coraza:     row("m m m m m 1 1 2 3 4 5 6 7 8 9A 10A 11B 12B 13C 14C 15D 16D 17E 18E 19E 20E 21E 22E 23E 24E 26E"),
    },
    /* Arco corto: proyectil. Contra coraza, más miss. */
    "arco-corto": {
      none:       row("m m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E"),
      cuero:      row("m m m 1 2 3 4 5 6 7A 8A 9B 10B 11C 12C 13D 14D 15E 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E"),
      endurecido: row("m m m m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E"),
      malla:      row("m m m m m 1 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E"),
      coraza:     row("m m m m m m m 1 1 2 3 4 5 6 7 8 9A 10A 11B 12B 13C 14C 15D 16D 17E 18E 19E 20E 21E 22E 23E"),
    },
    /* Arco largo: la columna de montaraz. Mismos críticos de perforación, más hits. */
    "arco-largo": {
      none:       row("m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 29E 31E"),
      cuero:      row("m m 1 2 3 4 5 6 7A 8A 9B 10B 11C 12C 13D 14D 15E 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 28E 30E"),
      endurecido: row("m m m 1 2 3 4 5 6 7A 8A 9B 10B 11C 12C 13D 14D 15E 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E 29E"),
      malla:      row("m m m m 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 25E 26E 27E"),
      coraza:     row("m m m m m 1 1 2 3 4 5 6 7 8A 9A 10B 11B 12C 13C 14D 15D 16E 17E 18E 19E 20E 21E 22E 23E 24E 26E"),
    },
  };

  AT.garrote = AT.maza;
  AT.espadon = AT.hacha;

  const ALIAS = {
    "espada corta": "espada-corta",
    "espada ancha": "espada-ancha",
    "arco corto": "arco-corto",
    "arco largo": "arco-largo",
    "espada-corta": "espada-corta",
    "espada-ancha": "espada-ancha",
    "arco-corto": "arco-corto",
    "arco-largo": "arco-largo",
    daga: "daga",
    lanza: "lanza",
    hacha: "hacha",
    maza: "maza",
    garrote: "maza",
    espadon: "hacha",
  };

  function tableId(weapon) {
    if (!weapon) return "espada-ancha";
    if (typeof weapon === "string") return ALIAS[weapon] || ALIAS[weapon.toLowerCase()] || "espada-ancha";
    const id = weapon.id || weapon.name || "";
    return ALIAS[id] || ALIAS[String(id).toLowerCase()] || "espada-ancha";
  }

  function lookupAT(total, armor, weapon) {
    const n = Number(total);
    if (!isFinite(n)) return { miss: true, hits: 0, crit: null, table: "espada-ancha" };
    const tid = tableId(weapon);
    const grid = AT[tid] || AT["espada-ancha"];
    const col = ARMORS.indexOf(armor) >= 0 ? armor : "cuero";
    const line = grid[col] || grid.cuero;
    const idx = Math.max(0, Math.min(line.length - 1, Math.floor(n / 5)));
    const out = parseTok(line[idx]);
    out.table = tid;
    out.total = n;
    return out;
  }

  /**
   * CT del libro: tajo / perforación / aplastamiento.
   * Tirada 01–100 + columna A–E (el bump de letra ya viene sumado en `raw` si se desea;
   * acá la letra elige columna y el d100 la fila).
   */
  const CT = {
    tajo: {
      A: [
        { max: 10, extra: 0, stun: 0, bleed: 0, act: 0, ko: false, loc: "costado", text: "Rozón. El filo apenas firma." },
        { max: 25, extra: 1, stun: 0, bleed: 0, act: 0, ko: false, loc: "hombro", text: "Corte superficial. Arde y ya." },
        { max: 40, extra: 3, stun: 0, bleed: 1, act: 0, ko: false, loc: "brazo", text: "Abre el brazo. La sangre no espera." },
        { max: 55, extra: 5, stun: 1, bleed: 1, act: -5, ko: false, loc: "muslo", text: "Tajo al muslo. Un paso más corto." },
        { max: 70, extra: 8, stun: 1, bleed: 2, act: -10, ko: false, loc: "costillas", text: "Las costillas protestan. El filo encontró carne." },
        { max: 85, extra: 10, stun: 2, bleed: 2, act: -15, ko: false, loc: "vientre", text: "Abre el vientre. Hay que taparse o caer." },
        { max: 95, extra: 14, stun: 3, bleed: 3, act: -20, ko: false, loc: "cuello", text: "Cerca del cuello. El combate se pone serio." },
        { max: 150, extra: 20, stun: 4, bleed: 4, act: -30, ko: true, loc: "garganta", text: "El tajo de los que cierran un capítulo." },
      ],
      B: [
        { max: 8, extra: 1, stun: 0, bleed: 0, act: 0, ko: false, loc: "antebrazo", text: "Corte limpio al antebrazo." },
        { max: 20, extra: 3, stun: 0, bleed: 1, act: 0, ko: false, loc: "hombro", text: "El hombro se abre. El arma sigue en la mano… por ahora." },
        { max: 35, extra: 6, stun: 1, bleed: 1, act: -10, ko: false, loc: "brazo", text: "El brazo pierde oficio. Parada forzada." },
        { max: 50, extra: 8, stun: 2, bleed: 2, act: -10, ko: false, loc: "muslo", text: "Muslo abierto. La pierna ya no miente." },
        { max: 65, extra: 12, stun: 2, bleed: 3, act: -15, ko: false, loc: "costado", text: "Costado. La sangre corre con ganas." },
        { max: 80, extra: 15, stun: 3, bleed: 3, act: -25, ko: false, loc: "vientre", text: "Vientre. Hay que terminar esto pronto." },
        { max: 92, extra: 18, stun: 4, bleed: 4, act: -30, ko: true, loc: "pecho", text: "Pecho. Cae de rodillas." },
        { max: 150, extra: 25, stun: 6, bleed: 5, act: 0, ko: true, loc: "cuello", text: "El cuello no perdona." },
      ],
      C: [
        { max: 6, extra: 3, stun: 1, bleed: 1, act: 0, ko: false, loc: "mano", text: "Mano cortada. El arma titubea." },
        { max: 18, extra: 6, stun: 1, bleed: 2, act: -10, ko: false, loc: "brazo", text: "Brazo inútil un rato. El filo hizo su trabajo." },
        { max: 32, extra: 9, stun: 2, bleed: 2, act: -15, ko: false, loc: "rodilla", text: "Rodilla. El paso se vuelve súplica." },
        { max: 48, extra: 12, stun: 3, bleed: 3, act: -20, ko: false, loc: "cadera", text: "Cadera abierta. Ya no hay huida limpia." },
        { max: 64, extra: 16, stun: 3, bleed: 4, act: -25, ko: false, loc: "pecho", text: "Pecho. El aire entra por donde no debe." },
        { max: 80, extra: 20, stun: 4, bleed: 4, act: -35, ko: true, loc: "vientre", text: "Cae. El tajo C no pide permiso." },
        { max: 92, extra: 24, stun: 5, bleed: 5, act: 0, ko: true, loc: "cuello", text: "Cuello. Se acabó el discurso." },
        { max: 150, extra: 30, stun: 6, bleed: 6, act: 0, ko: true, loc: "garganta", text: "Muerte por tajo. El libro no se andaba con rodeos." },
      ],
      D: [
        { max: 5, extra: 6, stun: 2, bleed: 2, act: -10, ko: false, loc: "brazo", text: "Brazo destrozado. El arma cae o casi." },
        { max: 16, extra: 10, stun: 3, bleed: 3, act: -20, ko: false, loc: "pierna", text: "Pierna. Un miembro menos para la pelea." },
        { max: 30, extra: 14, stun: 3, bleed: 4, act: -25, ko: false, loc: "costillas", text: "Costillas. El pecho ya no es un techo." },
        { max: 45, extra: 18, stun: 4, bleed: 4, act: -30, ko: true, loc: "vientre", text: "Vientre. Al suelo." },
        { max: 60, extra: 22, stun: 5, bleed: 5, act: 0, ko: true, loc: "pecho", text: "Pecho abierto. No se levanta." },
        { max: 78, extra: 26, stun: 6, bleed: 5, act: 0, ko: true, loc: "cuello", text: "Cuello. Crítico D." },
        { max: 90, extra: 30, stun: 6, bleed: 6, act: 0, ko: true, loc: "garganta", text: "Garganta. El asalto termina acá." },
        { max: 150, extra: 35, stun: 8, bleed: 6, act: 0, ko: true, loc: "cabeza", text: "Cabeza. El libro marca muerte." },
      ],
      E: [
        { max: 4, extra: 10, stun: 3, bleed: 3, act: -20, ko: false, loc: "hombro", text: "Hombro destrozado. Sigue en pie de milagro." },
        { max: 12, extra: 15, stun: 4, bleed: 4, act: -30, ko: true, loc: "brazo", text: "Brazo perdido para el combate." },
        { max: 25, extra: 20, stun: 5, bleed: 5, act: 0, ko: true, loc: "pecho", text: "Pecho. Cae y no discute." },
        { max: 40, extra: 25, stun: 6, bleed: 5, act: 0, ko: true, loc: "vientre", text: "Vientre. Crítico E." },
        { max: 55, extra: 30, stun: 6, bleed: 6, act: 0, ko: true, loc: "cuello", text: "Cuello. Instantáneo." },
        { max: 70, extra: 35, stun: 8, bleed: 6, act: 0, ko: true, loc: "garganta", text: "Garganta. Silencio." },
        { max: 85, extra: 40, stun: 8, bleed: 0, act: 0, ko: true, loc: "cabeza", text: "Cabeza. El cuerpo ya no manda." },
        { max: 150, extra: 50, stun: 10, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Muerte. Columna E del tajo." },
      ],
    },
    perforación: {
      A: [
        { max: 10, extra: 0, stun: 0, bleed: 0, act: 0, ko: false, loc: "costado", text: "La punta roza. Casi nada." },
        { max: 25, extra: 1, stun: 0, bleed: 0, act: 0, ko: false, loc: "hombro", text: "Pinchazo. El cuero lo confiesa." },
        { max: 40, extra: 2, stun: 1, bleed: 0, act: 0, ko: false, loc: "muslo", text: "La punta entra un dedo. Duele más de lo que sangra." },
        { max: 55, extra: 4, stun: 1, bleed: 1, act: -5, ko: false, loc: "vientre", text: "Perforación baja. El aire se corta." },
        { max: 70, extra: 6, stun: 2, bleed: 1, act: -10, ko: false, loc: "pecho", text: "El pecho recibe la punta. Un asalto perdido." },
        { max: 85, extra: 9, stun: 2, bleed: 2, act: -15, ko: false, loc: "garganta", text: "Cerca de la garganta. La próxima no perdona." },
        { max: 95, extra: 12, stun: 3, bleed: 2, act: -20, ko: false, loc: "ojo", text: "Cerca del ojo. El mundo se estrecha." },
        { max: 150, extra: 18, stun: 4, bleed: 3, act: -30, ko: true, loc: "garganta", text: "La punta encuentra el hueco. Cae." },
      ],
      B: [
        { max: 8, extra: 1, stun: 0, bleed: 0, act: 0, ko: false, loc: "brazo", text: "Pincha el brazo. Poco teatro, bastante oficio." },
        { max: 20, extra: 3, stun: 1, bleed: 0, act: -5, ko: false, loc: "hombro", text: "Hombro. El arma del otro pesa de golpe." },
        { max: 35, extra: 5, stun: 2, bleed: 1, act: -10, ko: false, loc: "pecho", text: "Pecho. Un silbido feo al respirar." },
        { max: 50, extra: 8, stun: 2, bleed: 1, act: -15, ko: false, loc: "vientre", text: "Vientre perforado. Hay que acabar esto." },
        { max: 65, extra: 11, stun: 3, bleed: 2, act: -20, ko: false, loc: "pulmón", text: "Pulmón. Cada aliento cuesta." },
        { max: 80, extra: 14, stun: 4, bleed: 2, act: -25, ko: true, loc: "pecho", text: "Pecho hondo. De rodillas." },
        { max: 92, extra: 18, stun: 5, bleed: 3, act: 0, ko: true, loc: "garganta", text: "Garganta. Se acaba el habla." },
        { max: 150, extra: 24, stun: 6, bleed: 3, act: 0, ko: true, loc: "ojo", text: "Ojo / sien. Muerte rápida." },
      ],
      C: [
        { max: 6, extra: 3, stun: 1, bleed: 1, act: -10, ko: false, loc: "mano", text: "La mano. El arma se vuelve torpe." },
        { max: 18, extra: 6, stun: 2, bleed: 1, act: -15, ko: false, loc: "brazo", text: "Brazo atravesado. Parada forzada." },
        { max: 32, extra: 9, stun: 3, bleed: 2, act: -20, ko: false, loc: "pecho", text: "Entre costillas. El cuerpo lo sabe." },
        { max: 48, extra: 13, stun: 3, bleed: 2, act: -25, ko: true, loc: "pulmón", text: "Pulmón. Cae." },
        { max: 64, extra: 16, stun: 4, bleed: 3, act: 0, ko: true, loc: "vientre", text: "Vientre hondo. No se levanta." },
        { max: 80, extra: 20, stun: 5, bleed: 3, act: 0, ko: true, loc: "garganta", text: "Garganta. Crítico C de punta." },
        { max: 92, extra: 24, stun: 6, bleed: 4, act: 0, ko: true, loc: "ojo", text: "Ojo. Oscuridad." },
        { max: 150, extra: 30, stun: 8, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. Muerte." },
      ],
      D: [
        { max: 5, extra: 6, stun: 2, bleed: 1, act: -15, ko: false, loc: "hombro", text: "Hombro atravesado. El brazo ya no obedece del todo." },
        { max: 16, extra: 10, stun: 3, bleed: 2, act: -25, ko: true, loc: "pecho", text: "Pecho. Al suelo." },
        { max: 30, extra: 14, stun: 4, bleed: 2, act: 0, ko: true, loc: "pulmón", text: "Pulmón. Se acaba." },
        { max: 45, extra: 18, stun: 5, bleed: 3, act: 0, ko: true, loc: "garganta", text: "Garganta. Silencio." },
        { max: 60, extra: 22, stun: 6, bleed: 3, act: 0, ko: true, loc: "ojo", text: "Ojo. El libro marca caída." },
        { max: 78, extra: 26, stun: 6, bleed: 4, act: 0, ko: true, loc: "cráneo", text: "Sien. Muerte." },
        { max: 90, extra: 30, stun: 8, bleed: 0, act: 0, ko: true, loc: "cuello", text: "Cuello. Instantáneo." },
        { max: 150, extra: 35, stun: 8, bleed: 0, act: 0, ko: true, loc: "corazón", text: "Corazón. Columna D." },
      ],
      E: [
        { max: 4, extra: 12, stun: 3, bleed: 2, act: -20, ko: true, loc: "pecho", text: "Pecho. E de perforación: ya está." },
        { max: 12, extra: 16, stun: 4, bleed: 2, act: 0, ko: true, loc: "pulmón", text: "Pulmón. No hay segundo asalto." },
        { max: 25, extra: 20, stun: 5, bleed: 3, act: 0, ko: true, loc: "garganta", text: "Garganta. Muerte." },
        { max: 40, extra: 25, stun: 6, bleed: 3, act: 0, ko: true, loc: "ojo", text: "Ojo / cerebro. Se acabó." },
        { max: 55, extra: 30, stun: 6, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. Instantáneo." },
        { max: 70, extra: 35, stun: 8, bleed: 0, act: 0, ko: true, loc: "cuello", text: "Cuello. El libro cierra." },
        { max: 85, extra: 40, stun: 8, bleed: 0, act: 0, ko: true, loc: "corazón", text: "Corazón. E." },
        { max: 150, extra: 50, stun: 10, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Muerte. Columna E de punta." },
      ],
    },
    aplastamiento: {
      A: [
        { max: 10, extra: 0, stun: 0, bleed: 0, act: 0, ko: false, loc: "hombro", text: "Golpe sordo. El hueso se queja." },
        { max: 25, extra: 2, stun: 1, bleed: 0, act: 0, ko: false, loc: "brazo", text: "El brazo hormiguea. Un asalto de menos." },
        { max: 40, extra: 4, stun: 1, bleed: 0, act: -5, ko: false, loc: "costillas", text: "Costillas. El aire sale de golpe." },
        { max: 55, extra: 6, stun: 2, bleed: 0, act: -10, ko: false, loc: "cadera", text: "Cadera. El paso se vuelve ancho y feo." },
        { max: 70, extra: 9, stun: 2, bleed: 0, act: -15, ko: false, loc: "rodilla", text: "Rodilla. Casi cae." },
        { max: 85, extra: 12, stun: 3, bleed: 0, act: -20, ko: false, loc: "sien", text: "Sien. Las luces bailan." },
        { max: 95, extra: 15, stun: 4, bleed: 0, act: -25, ko: true, loc: "nuca", text: "Nuca. Al suelo." },
        { max: 150, extra: 20, stun: 5, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. El aplastamiento A se pone serio." },
      ],
      B: [
        { max: 8, extra: 2, stun: 1, bleed: 0, act: 0, ko: false, loc: "mano", text: "Mano entumecida. El arma pesa de más." },
        { max: 20, extra: 4, stun: 2, bleed: 0, act: -10, ko: false, loc: "brazo", text: "Brazo. Hueso avisado." },
        { max: 35, extra: 7, stun: 2, bleed: 0, act: -15, ko: false, loc: "costillas", text: "Costillas cascadas. Cada respiración cuenta." },
        { max: 50, extra: 10, stun: 3, bleed: 0, act: -20, ko: false, loc: "rodilla", text: "Rodilla. Ya no hay carrera." },
        { max: 65, extra: 14, stun: 4, bleed: 0, act: -25, ko: true, loc: "cadera", text: "Cadera. Cae." },
        { max: 80, extra: 17, stun: 5, bleed: 0, act: 0, ko: true, loc: "sien", text: "Sien. Luces apagadas." },
        { max: 92, extra: 20, stun: 6, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. No se levanta." },
        { max: 150, extra: 26, stun: 8, bleed: 0, act: 0, ko: true, loc: "nuca", text: "Nuca. Muerte por golpe." },
      ],
      C: [
        { max: 6, extra: 4, stun: 2, bleed: 0, act: -10, ko: false, loc: "muñeca", text: "Muñeca. El arma casi se va." },
        { max: 18, extra: 8, stun: 3, bleed: 0, act: -20, ko: false, loc: "brazo", text: "Brazo roto para el oficio." },
        { max: 32, extra: 12, stun: 4, bleed: 0, act: -25, ko: true, loc: "rodilla", text: "Rodilla. Al suelo." },
        { max: 48, extra: 16, stun: 5, bleed: 0, act: 0, ko: true, loc: "costillas", text: "Pecho hundido. Se acabó." },
        { max: 64, extra: 20, stun: 6, bleed: 0, act: 0, ko: true, loc: "cadera", text: "Cadera. No camina más." },
        { max: 80, extra: 24, stun: 6, bleed: 0, act: 0, ko: true, loc: "sien", text: "Sien. Crítico C de maza." },
        { max: 92, extra: 28, stun: 8, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. Muerte." },
        { max: 150, extra: 32, stun: 8, bleed: 0, act: 0, ko: true, loc: "nuca", text: "Nuca. El libro cierra." },
      ],
      D: [
        { max: 5, extra: 8, stun: 3, bleed: 0, act: -20, ko: true, loc: "brazo", text: "Brazo destrozado. Cae el arma y el dueño." },
        { max: 16, extra: 12, stun: 4, bleed: 0, act: 0, ko: true, loc: "rodilla", text: "Pierna. No hay segundo paso." },
        { max: 30, extra: 16, stun: 5, bleed: 0, act: 0, ko: true, loc: "pecho", text: "Pecho. El aire no vuelve." },
        { max: 45, extra: 20, stun: 6, bleed: 0, act: 0, ko: true, loc: "sien", text: "Sien. Oscuridad." },
        { max: 60, extra: 24, stun: 6, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. D." },
        { max: 78, extra: 28, stun: 8, bleed: 0, act: 0, ko: true, loc: "nuca", text: "Nuca. Muerte." },
        { max: 90, extra: 32, stun: 8, bleed: 0, act: 0, ko: true, loc: "cabeza", text: "Cabeza. Instantáneo." },
        { max: 150, extra: 38, stun: 10, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Muerte. Columna D de aplastamiento." },
      ],
      E: [
        { max: 4, extra: 12, stun: 4, bleed: 0, act: 0, ko: true, loc: "pecho", text: "Pecho. E: el cuerpo cede." },
        { max: 12, extra: 18, stun: 5, bleed: 0, act: 0, ko: true, loc: "cadera", text: "Cadera. No se levanta." },
        { max: 25, extra: 22, stun: 6, bleed: 0, act: 0, ko: true, loc: "sien", text: "Sien. Luces out." },
        { max: 40, extra: 26, stun: 8, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. Muerte." },
        { max: 55, extra: 30, stun: 8, bleed: 0, act: 0, ko: true, loc: "nuca", text: "Nuca. Instantáneo." },
        { max: 70, extra: 35, stun: 8, bleed: 0, act: 0, ko: true, loc: "cabeza", text: "Cabeza. E." },
        { max: 85, extra: 40, stun: 10, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Cráneo. El libro no pide más tirada." },
        { max: 150, extra: 50, stun: 10, bleed: 0, act: 0, ko: true, loc: "cráneo", text: "Muerte. Columna E de maza." },
      ],
    },
  };

  function pickBand(list, n) {
    for (let i = 0; i < list.length; i++) {
      if (n <= list[i].max) return list[i];
    }
    return list[list.length - 1];
  }

  function resolveCrit(raw, letter, type) {
    const kind = CT[type] ? type : "tajo";
    const col = (CT[kind] && CT[kind][letter]) ? letter : "A";
    const n = Number(raw) || 1;
    const row = pickBand(CT[kind][col], n);
    const useless = (row.loc === "brazo" || row.loc === "pierna" || row.loc === "rodilla" || row.loc === "mano" || row.loc === "muñeca");
    return {
      extra: row.extra,
      stun: row.stun,
      bleed: row.bleed,
      act: row.act,
      ko: !!row.ko,
      loc: row.loc,
      text: row.text,
      band: row.ko ? "kill" : (row.stun >= 4 ? "drop" : (row.bleed >= 2 ? "bleed" : (row.stun ? "stun" : "clean"))),
      useless: !!useless,
      letter: letter || "",
      type: kind,
    };
  }

  return {
    ARMORS, AT, CT, ALIAS,
    tableId, lookupAT, resolveCrit,
  };
})();
