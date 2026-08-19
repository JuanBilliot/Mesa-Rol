# ROL — visión

Juego digital para **revivir la mesa MERP** con amigos: no un AAA gráfico, sino memoria viva — estética de hoja y dados, fiel al flashback.

## Por qué
Noches enteras de rol en Tierra Media. Obligaciones lo fueron corriendo; el amor no. Este proyecto acerca la mesa otra vez.

## Qué es
- Ambientación / espíritu: **Tierra Media** (como en MERP).
- Motor: reglas del **básico MERP** (ed. castellana Joc Internacional).
- Dados: **2d10 percentual** (decena / unidad).
- El juego hace de **Director de Juego** (Master): cuenta, pide tiradas, resuelve tablas.
- Estética: remember / analógico-digital, cuidado, no CGI de película.

## Qué no es
- No un clon pirata para publicar el manual.
- No un MMO ni un action-RPG ultra gráfico.
- Uso pensado: **personal / mesa de amigos**.

## Fuente de reglas
Ver `FUENTE.md`. El PDF vive en Descargas; no se versiona en el repo.

## Camino (orden)
1. Mapa del básico — `FUENTE.md`
2. Canon estético Del Carril — `ESTETICA.md` + `juego/assets/canon-sendero-bosque.png`
3. Prototipo vivo — `juego/index.html` (crear PJ §3 + ficha RS-1 + mesa CYOA + 2d10)
4. Completar tablas del básico en `juego/data/` (MT, AT, CT, ST-9 distancias)
5. Aventura: Bosque de los Trolls / Páramo Largo, leguas fieles al mapa ICE
6. Colección extra de módulos: URL de Juan → `~/Descargas/MERP/` (no git)

## Stack
HTML + CSS + JS en `juego/` (como Clave de Fa). Corre en el NUC sin build. Abrir `juego/index.html` o servir la carpeta.
