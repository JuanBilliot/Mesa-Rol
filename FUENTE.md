# Fuente — MERP básico (castellano)

## Archivo
- Ruta: `/home/juanbilliot/Descargas/MERP - El señor de los anillos (basico).pdf`
- Tipo: PDF escaneado (imagen), ~52 MB, **221 páginas**, Acrobat Image Conversion (2003)
- **No versionar** el PDF ni dumps completos del texto en git (ver `.gitignore`)

## Edición
- Título: *El Señor de los Anillos — El juego de rol de la Tierra Media*
- Original: *Middle-earth Role Playing (MERP)* — ICE / S. Coleman Charlton
- Editorial ES: **Joc Internacional** (trad. José López Jara)
- 1ª ed. castellana: sep. 1989 · reimpresiones hasta **feb. 1996**
- ISBN: `84-7831-008-9`
- Arte tapa: Angus McBride (Compañía + Orodruin)

## Mapa del índice → módulos del juego

| Parte | Contenido | Págs. (aprox.) | Módulo software |
|-------|-----------|----------------|-----------------|
| I | Intro + aventura muestra | 7–9 | onboarding |
| II.1 | Cómo usar el sistema, términos | 11+ | glosario / help |
| II.2 | Factores del PJ (stats, raza, habilidades, profesión, XP) | 14+ | `character` |
| II.3 | Crear y moldear personaje | 28+ | `chargen` |
| II.4 | Labor del DJ, escenario, magia, vida/muerte | 39+ | `master`, `magic`, `injury` |
| II.5 | Medio estratégico (ciudad, viaje, campamento) | 52+ | `travel` |
| II.6 | Medio táctico (asalto, maniobras, ataques) | 56+ | `combat` |
| II.7 | Listas de sortilegios | 66+ | `spells` |
| Ap. I | Razas | 86+ | `races` |
| Ap. II | Criaturas | 106+ | `bestiary` |
| III | Ejemplo de juego | 112+ | tutorial narrativo |
| IV | Intro al rol + Questgame | 126+ | opcional |
| M | Aventura inicial *Los Colimbos de Páramo Largo* | 137+ | campaña campaña |
| 10 | **Tablas** AT (ataque) + CT (críticos) + hojas | 163+ | `tables` (datos) |

## Uso en el proyecto
1. Juan tiene su copia local (esta).
2. Silex usa el PDF como **referencia** para implementar el motor (estructura, flujos, tablas como datos del juego).
3. No redistribuimos el PDF ni pegamos capítulos enteros en el repo público.

## Scans locales de trabajo
Carpetas `ROL/.ref/` (portada / índice) — solo ayuda visual, gitignored.

## Colección (blog)
Fuente: https://librosderol.blogspot.com/p/el-senor-de-los-anillos-merp.html  
Carpeta: `~/Descargas/MERP/` (no git).

### Ya tenés
- MERP Básico (Joc) — `~/Descargas/MERP - El señor de los anillos (basico).pdf` (221 pág.)

### Oleada 1 — en disco (2026-08-10)
| Archivo | Págs. | Rol en el juego |
|---------|-------|-----------------|
| `JOC 312 - SDLA - Bree y las quebradas de los túmulos.pdf` | 48 | Nodo Comarca–Bree–Túmulos. Mapas Entibo / Combe / Archet (escala ft→m) |
| `JOC 314 - SDLA - Rivendel la Casa de Elrond.pdf` | 46 | Ancla este del Gran Camino |
| `JOC 311 - SDLA - Los Ladrones de Tharbad.pdf` | 40 | Sur: Gwathló / Cardolan |
| `suplemento de reglas.pdf` | 104 | Cierra agujeros del básico (no aventura) |

### Qué bajar, en orden (para *esta* mesa)

**Oleada 1 — Eriador, donde arranca el básico (Trollshaws / Colimbos)**  
1. **Bree y los túmulos de las Quebradas** — mapa + posada + distancias a la Comarca  
2. **Rivendel, la casa de Elrond** — ancla este del Gran Camino  
3. **Los ladrones de Tharbad** — Cardolan, viajes por el Gwathló  
4. **Suplemento de reglas** — amplia el básico (no aventura, pero cierra agujeros del motor)

**Oleada 2 — vecinos naturales (cuando el PJ camine más lejos)**  
5. **Los Woses** — Drúedain / Anórien, encaja con raza del básico  
6. **Las ruinas malditas de los Dunlendinos** — oeste de Rohan / Enedwaith  
7. **Los Jinetes de Rohan**  
8. **Las Bocas del Entaguas** — delta, Gondor  
9. **Erech y los Senderos de los Muertos**

**Oleada 3 — este / sur (otra campaña)**  
10. El Bosque Negro / Rhovanion  
11. Forajidos del Bosque Negro  
12. Las puertas de Mordor  
13. Los Piratas · Los Asesinos · Personajes (PNJ)

**Dejar para después / ojo**  
- **ESDLA 2ª edición** — un comentario del blog dijo que a veces colgaron el sistema *CODA* (Decipher), no MERP. Verificar tapa antes de usarlo como reglas.  
- Faltan en esa página cosas que el básico cita: Lórien, Moria, Arnor gazetteer, mapa mural ICE. Si aparecen, avisar.

Uso: referencia de mapas, leguas, posadas y tramas para el DJ-software. No se versionan PDFs en el repo.
