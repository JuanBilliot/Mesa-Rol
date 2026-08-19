/**
 * Patronos Valar/Maiar/Noldor · diálogo, no combate directo.
 * Mandan tenientes acordes al nivel del PJ.
 */
window.PATRONS = (function () {
  const LIST = [
    {
      id: "orome", name: "Oromë", title: "Vala · Señor de la Caza",
      portrait: "patrons/orome.png", kind: "valar", fight: false,
      eras: ["silmarillion"], places: ["brethil", "gondolin", "hithlum", "dorthonion"],
      lines: [
        "La caza no es crueldad cuando protege lo vivo. Vos camináis con prisa — ¿hacia qué?",
        "Morgoth no caza solo. Si oís huellas triples, no son mías.",
      ],
      lieutenantPool: ["warg-alfa", "lobo-hithlum", "orco-angband", "troll-montana"],
    },
    {
      id: "varda", name: "Varda Elentári", title: "Vala · Reina de las Estrellas",
      portrait: "patrons/varda.png", kind: "valar", fight: false,
      eras: ["silmarillion"], places: ["gondolin", "falas", "lindon"],
      lines: [
        "Las estrellas ven sin juzgar. Yo sí juzgo — pero no hoy.",
        "Llevá luz adentro. El este la necesita más que el cielo.",
      ],
      lieutenantPool: ["elfo-oscuro", "maiar-corrupto", "ungoliant-hija"],
    },
    {
      id: "melian", name: "Melian", title: "Maia · Reina de Doriath",
      portrait: "patrons/melian.png", kind: "maiar", fight: false,
      eras: ["silmarillion"], places: ["menegroth", "doriath", "ossiriand"],
      lines: [
        "La Girdle no deja pasar a quien trae traición. Vos no la traéis — todavía.",
        "Thingol escucha poco. Yo escucho más. Decí lo que necesitáis.",
      ],
      lieutenantPool: ["arana-madre", "guardian-doriath", "ungoliant-hija"],
    },
    {
      id: "gandalf-patron", name: "Gandalf el Gris", title: "Istari · Maia",
      portrait: "chibi/chibi-istari.png", kind: "istari", fight: false,
      eras: ["comunidad", "paz", "anillos"], places: ["rivendel", "hobbiton", "bree", "lothlorien"],
      lines: [
        "La sabiduría no es saberlo todo. Es saber cuándo ir.",
        "Hay sombra al este. Vos ya la olfateaste — no hace falta que yo os lo diga.",
      ],
      lieutenantPool: ["orco-mordor", "espectro-morgul", "bandido", "nazgul"],
    },
    {
      id: "radagast", name: "Radagast el Pardo", title: "Istari · Animista",
      portrait: "patrons/radagast.png", kind: "istari", fight: false,
      eras: ["comunidad", "paz"], places: ["rivendel", "fangorn", "casa-beorn"],
      lines: [
        "Los pájaros hablaron de vos. No dijeron si venís limpio — dijeron que venís.",
        "La tierra está enferma al sur. Las raíces lo saben antes que los reyes.",
      ],
      lieutenantPool: ["lobo-niebla", "arana-madre", "warg-alfa", "orco-arquero"],
    },
    {
      id: "cirdan", name: "Círdan el Carpintero", title: "Elfo · Puertos del Oeste",
      portrait: "patrons/cirdan.png", kind: "eldar", fight: false,
      eras: ["silmarillion", "anillos", "comunidad", "paz"], places: ["falas", "puertos-grises", "lindon"],
      lines: [
        "El mar espera. Los barcos también. Vos todavía no — pero el este os empuja.",
        "Hay anillos que no se forjan en Eregion. Hay tareas que no se piden en voz alta.",
      ],
      lieutenantPool: ["orco-angband", "noldor-exilio", "uruk-elite"],
    },
    {
      id: "galadriel-patron", name: "Galadriel", title: "Noldo · Artanis",
      portrait: "patrons/galadriel.png", kind: "noldor", fight: false,
      eras: ["silmarillion", "anillos", "comunidad", "paz"], places: ["gondolin", "lindon", "lothlorien", "lorien"],
      lines: [
        "Veo más de lo que preguntás. Eso no es amenaza: es aviso.",
        "El espejo no miente. Vos sí podéis — no lo hagáis acá.",
      ],
      lieutenantPool: ["elfo-oscuro", "noldor-exilio", "orco-arquero"],
    },
    {
      id: "glorfindel-patron", name: "Glorfindel", title: "Noldo · Señor dorado",
      portrait: "patrons/glorfindel.png", kind: "noldor", fight: false,
      eras: ["silmarillion", "comunidad", "paz"], places: ["gondolin", "rivendel"],
      lines: [
        "Caí una vez. El Balrog también. El segundo round no se improvisa.",
        "La ciudad oculta no pide héroes: pide silencio y filo. Traed ambos.",
      ],
      lieutenantPool: ["orco-angband", "balrog-menor", "espia-gondolin"],
    },
    {
      id: "eonwe-patron", name: "Eönwë", title: "Maia · heraldo de Manwë",
      portrait: "patrons/eonwe.png", kind: "maiar", fight: false,
      eras: ["silmarillion", "anillos"], places: ["falas", "lindon", "hithlum"],
      lines: [
        "No vengo a charlar. Vengo a medir. El este os empujó — o vos lo seguiste.",
        "La Guerra de la Ira no pide voluntarios. Pide quienes ya están listos.",
      ],
      lieutenantPool: ["orco-angband", "maiar-corrupto", "dragon-glaurung"],
    },
    {
      id: "feanor-patron", name: "Eco de Fëanor", title: "Noldo · el juramento",
      portrait: "patrons/feanor.png", kind: "noldor", fight: false,
      eras: ["silmarillion"], places: ["hithlum", "himring", "angband"],
      lines: [
        "El juramento no se lava. Vos no lo juraste — igual os alcanza el humo.",
        "Mis hijos aún pelean. Si os cruzáis, no esperéis piedad de fuego.",
      ],
      sendsLieutenant: true,
      lieutenantPool: ["feanoriano", "feanor-rey", "noldor-exilio"],
    },
    {
      id: "sauron-voice", name: "Una voz desde lejos", title: "Sauron · no se muestra",
      portrait: "foes/annatar.png", kind: "maiar-dark", fight: false,
      eras: ["anillos", "comunidad"], places: ["dol-guldur", "angband", "eregion"],
      lines: [
        "No estoy acá. Estoy en lo que querés. Eso basta.",
        "Enviaré a quien pueda medirte. No merecés mi mano todavía.",
      ],
      sendsLieutenant: true,
      lieutenantPool: ["annatar", "nazgul", "teniente-barad", "istari-corrupto"],
    },
    {
      id: "morgoth-echo", name: "Eco de Angband", title: "Morgoth · no combate",
      portrait: "foes/balrog-lord.png", kind: "valar-dark", fight: false,
      eras: ["silmarillion"], places: ["angband", "hithlum"],
      lines: [
        "No subís. No bajás. Solo escucháis — y eso ya es demasiado.",
        "Mis capitanes tienen hambre. Vos tenéis un número. Coinciden pronto.",
      ],
      sendsLieutenant: true,
      lieutenantPool: ["balrog-lord", "maiar-corrupto", "dragon-glaurung", "ungoliant-hija"],
    },
  ];

  /** Tenientes genéricos por rango de nivel del PJ. */
  const LIEUTENANT_TIERS = [
    { maxLv: 5, foes: ["goblin", "orco", "bandido", "lobo", "goblin-profundo"] },
    { maxLv: 10, foes: ["orco-montana", "uruk-elite", "elfo-oscuro", "troll-montana", "warg-alfa", "noldor-exilio"] },
    { maxLv: 15, foes: ["orco-mordor", "espectro-morgul", "huarg-hay", "arana-madre", "orco-gundabad-cap", "troll-cueva-grande"] },
    { maxLv: 25, foes: ["numenoreano-negro", "teniente-barad", "nazgul", "istari-corrupto", "maiar-corrupto", "galadriel-joven"] },
    { maxLv: 999, foes: ["balrog-lord", "dragon-glaurung", "ungoliant-hija", "annatar", "eonwe", "feanor-rey", "glorfindel-valar"] },
  ];

  function forPlace(placeId, epocaId) {
    return LIST.filter((p) => {
      if (p.places.indexOf(placeId) < 0) return false;
      if (p.eras && p.eras.indexOf(epocaId) < 0) return false;
      return true;
    });
  }

  function pickLieutenant(patron, pjLevel, poolOverride) {
    const lv = Math.max(1, Number(pjLevel) || 1);
    let pool = poolOverride || (patron && patron.lieutenantPool) || [];
    const tier = LIEUTENANT_TIERS.find((t) => lv <= t.maxLv) || LIEUTENANT_TIERS[0];
    const merged = pool.filter((id) => tier.foes.indexOf(id) >= 0);
    const use = merged.length ? merged : tier.foes;
    return use[Math.floor(Math.random() * use.length)];
  }

  function canFight(patron) {
    return !!(patron && patron.fight);
  }

  function talkLine(patron) {
    const lines = (patron && patron.lines) || ["El silencio pesa."];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  return { LIST, LIEUTENANT_TIERS, forPlace, pickLieutenant, canFight, talkLine };
})();
