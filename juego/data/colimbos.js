/**
 * Los Colimbos de Páramo Largo — aventura inicial del básico.
 * No es “entrar a una cueva”: es la Última Posada, el páramo, y después la hendidura.
 */
window.COLIMBOS = (function () {
  const STAGES = ["inn", "talk", "marsh", "cave", "return", "done"];

  function state(S) {
    S.colimbos = S.colimbos || { stage: "inn", heard: false, tracked: false, cave: false };
    return S.colimbos;
  }

  function started(S) {
    return !!(S && S.colimbos && S.colimbos.stage && S.colimbos.stage !== "inn");
  }

  function done(S) {
    return !!(S && S.colimbos && S.colimbos.stage === "done");
  }

  const rumorBree =
    "En el Último Puente todavía atienden. Los Colimbos: posada de piedra, pastores de Rhudaur, un páramo al norte que no es de hobbits. Dicen que el ganado baja de número y que las huellas no son de lobo.";

  const rumorFrog =
    "Un arriero, voz baja: más allá del puente de piedra, en el Páramo Largo, la Última Posada sigue abierta. Los Colimbos no cierran. El bosque, sí — o algo dentro — se está comiendo el ganado. No son Bounders. No son amigos.";

  return {
    STAGES, state, started, done,
    rumorBree, rumorFrog,
    innCaption: "Última Posada · Páramo Largo. Piedra, barro, el bosque al norte.",
    title: "Los Colimbos · Páramo Largo",
  };
})();
