# Motor — Básico MERP (Joc)

El PDF es la autoridad. Acá: modelo de software + flujo. Datos jugables en `juego/data/`.

## Dados
**2d10 percentual.** Un dado = decenas, el otro = unidades. 00 = 100 (salvo tablas que digan 01–00). El jugador elige cuál es cuál **antes** de tirar, o se fija en UI (D / U).

## Hoja RS-1 (campos)
Identidad: nombre, raza, estatura, peso, pelo, ojos, actitud, especial, profesión, nivel.  
Idiomas (grado 1–5). Listas de sortilegios + % de aprendizaje.  
Características: FUE AGI CON INT I PRE APA → Valor / Normal / Raza / Total.  
Dominio (Esencia / Canalización), PP, PX, penalización por carga.  
Habilidades: grados (casillas 5% luego 2%) + bonus Grado + Carac + Profesión + Objeto + Especial = Total.  
MM por tipo de armadura · BO por categoría de arma · generales · subterfugio · mágicas · percepción · desarrollo físico · DB · TR (Esencia, Canalización, Veneno, Enfermedad).

## Crear personaje (básico §3)
1. Idea del PJ  
2. Seis tiradas 1–100; **<20 se tira de nuevo**  
3. Asignar a FUE AGI CON INT I PRE  
4. Elegir raza/cultura (CGT-3 / BT-3)  
5. Habilidades de adolescencia (CGT-5)  
6. Elegir profesión (BT-6) — si el stat primario < 90, **pasa a 90**  
7. Opciones de historial (CGT-2)  
8. Aprendizaje: puntos CGT-4 (1 pt = 1 grado; 3 pts = 2 grados, máx +2/nivel salvo MM)  
9. Equipo  
10. Sumar bonus · identidad (APA = 1–100 + bonus PRE, tope 100)

## Profesiones (BT-6)
| Profesión | Primaria | Dominio |
|-----------|----------|---------|
| Guerrero | FUE | — |
| Explorador | AGI | — |
| Mago | INT | Esencia |
| Animista | I | Canalización |
| Montaraz | CON | Canalización |
| Bardo | PRE | Esencia |

## Grados → bonus (BT-4 / §2.31)
0: −25 · 1: +5 · 2–10: +5/grado · 11–20: +2 · >20: +1

## Acción en mesa (elige tu camino + MERP)
El juego es el DJ: narra escena → opciones libres (no un único riel) → si hay riesgo, pide **maniobra** (MT-1/MT-2) o **ataque** (AT + CT) o **TR**. Si la tirada no da, el camino se cierra o cambia — no “game over” barato.

## Viaje estratégico (ST-9 / ST-10)
Básico §5.2 / 5.24: en marcha, tirada de encuentro **cada 4 h** (unidad ST-9); acampados, **una vez por noche**. Un destino lejano son muchos periodos, no una sola tirada.

En software: el jugador elige rumbo (tramo del grafo) y pulsa **Día de marcha**. Por jornada hay hasta **4 periodos de 4 h**; en cada uno el Master tira **evitación + actividad a escondidas** (el jugador no ve esos dados). Diferencia → ST-10. Si hay encuentro, se narra y se resuelve a la vista; si no, solo avanza el muñeco en el mapa (zoom cercano). Acampados: una tirada nocturna también Master-oculta.

Combate: asalto 10 s. Jugador tira BO − BD → AT compacta (PV + letra) → crítico CT. Pifia CST-1. El PNJ tira a la vista, no en silencio.

Maniobras estáticas: bandas MT-2 (fallo / parcial / éxito / absoluto). Sin tirada, la acción de riesgo no avanza.

**Gran Camino** (km desde Hobbiton, mapa ICE): Hobbiton 0 · Frogmorton 24 · Brandivino 64 · Bree 193 · Amon Sûl 370 · Último Puente 563 · Vado Bruinen 724 · Rivendel 756. Año de mesa: **1700 T.E.** (módulo Bree).

Aventura inicial del básico: *Los Colimbos de Páramo Largo* / Bosque de los Trolls — cuando el camino ya llegue al bosque.

## Colección extra
Juan pasa URL de la colección de libros ICE. No bajar dumps al repo; anotar títulos útiles en `FUENTE.md` y bajar a `~/Descargas/MERP/` si hace falta.
