# Canon visual — ROL

Misma familia que las habitaciones de **Sueño Del Carril**: no dibujo plano, no CGI de película, no pixel art.

## Qué es
Render **3D isométrico / dollhouse**: recorte de paredes, luz cálida local (lámparas, sol bajo), materiales táctiles (madera, musgo, cuero, tierra), paleta tierra, sombras suaves, fondo beige/crema.

Referencia de casa: `sueno-del-carril-assets/v2-*-iso.png`, `canon-plano-casa.png`.  
Prueba de paisaje: `juego/assets/canon-sendero-bosque.png`.

## Qué se muestra así
- Mapas de región (isométrico de valle / bosque / camino, no mapa plano de Google)
- Senderos, posadas, ruinas, campamentos
- Interiores (posada, torre) como recorte 3D, no plano 2D de hex salvo **táctico**
- Capa táctica MERP: hex del básico (mesa de combate) encima o al lado, no en vez de

## Tokens UI (Del Carril)
```
--bg: #14110e
--bg2: #1c1814
--card: #241f1a
--ink: #f3ebe0
--muted: #a89888
--line: #3d342c
--amber: #d4a35a
--teal: #5a9e8f
```
Tipografía: **Fraunces** (títulos) + **Outfit** (cuerpo). Como Del Carril / Clave de Fa.

## Personajes
Retratos **Mini Epics** en PNG (`juego/assets/chibi/`). Variantes de pelo en `chibi/variants/`. Ver `VISION_MESA.md` y `MUNECO.md`.

## Mapa y distancias
Recorridos fieles al mapa ICE de Tierra Media noroccidental. Velocidades: tabla **ST-9** del básico. Hex estratégico ≠ hex táctico (1 m en planos de posada/castillo).
