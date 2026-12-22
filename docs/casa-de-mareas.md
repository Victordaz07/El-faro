# Casa de Mareas (prueba, 22 dic 2026)

Propuesta de Victor (paquete `Faro-Casa-de-Mareas.zip`): una colección de **aspectos por mar** para el faro y el barco,
con un cofre como envoltorio. Esta rama la integra **solo como prueba**: oculta tras una bandera, empezando por la
Bahía y **sin ningún cobro**. Rama `casa-de-mareas` (sale de `main`); no se integra en `main` hasta que Victor la revise.

## Qué trae cada mar
Cuatro piezas con su propio identificador `<pieza>-<mar>` (`casa.ts`, `pieceId`):

| Pieza | Id (Bahía) | Dónde se ve |
|---|---|---|
| Aspecto del faro | `faro-bahia` | La torre en la isla (`drawTower` en render.ts) en todos los modos con isla |
| Tinte del casco | `casco-bahia` | Barco del jugador: Travesía y Astillero (`drawPlayerShipSprite`) |
| Tinte de las velas | `velas-bahia` | Igual que el casco |
| Celebración de victoria | `fiesta-bahia` | Pantalla final al ganar, nunca en plena partida (`celebrate` en casaui.ts) |

Catálogo completo de los 7 mares en `MAREAS` (nombres, colores, historia y efecto en español e inglés). Abiertos: solo
`ABIERTOS = ['bahia']`. El faro y el cofre **Almirante** quedan fuera del catálogo (propuesta de premio gratuito por
completar los siete mares; no hay ningún desbloqueo programado).

## Reglas que se cumplen
- **Solo perfil visual:** todo se guarda en `save.prof.look` (`LookSave`). Nunca toca `save.skin`, `save.coll`,
  `collBonus`, el Arsenal, el botín ni los desbloqueos. Los faros de la colección (con ventajas y desventajas) y las
  recompensas gratuitas del perfil (fotos, marcos, Siete mares) siguen igual.
- **Sin cobros:** no hay botón de compra. El precio US$2.99 por colección es solo una hipótesis que se muestra como
  «precio por decidir». Para mirarlo en partida, la prueba tiene **DESBLOQUEAR PARA PROBAR** (da las 4 piezas de la
  Bahía sin cobrar y marca `look.test`) y **Quitar piezas de prueba** (las borra todas).
- **Bandera de prueba:** `casaOn()` = build de vista previa (`VITE_CASA=1 npm run build`) o `#casa` en la dirección.
  Sin bandera no se ve la pestaña y el juego se dibuja como siempre aunque el guardado tenga piezas (`worn()` devuelve
  vacío). El build normal (`npm run build`) la deja apagada.
- **El probador no equipa:** lo que pruebas vive solo en la pantalla (`Fitting`). Al salir de la pestaña o del perfil
  se olvida (`leaveCasa`). EQUIPAR solo pone piezas tuyas (`equipFitting` rechaza las ajenas).
- **Faro:** la lámpara queda en `LAMP_Y` (de donde salen los disparos y el resplandor) y el pie donde pisa el faro de
  siempre. Escala por la distancia lámpara-pie medida en la imagen (`CASA_FARO` en art.ts: `cx` centro del pie, `lamp`,
  `foot`). El haz no se toca. No tapa las torretas (el faro mide ~27 px de juego de ancho; las torretas están en ±24).
  Medidas de Naufragios y los demás: se calculan con el mismo método cuando se abran (el centro se toma del pie, no de
  la lámpara, porque Naufragios tiene restos a un lado).
- **Barco:** se conservan los giros del cañón y la estela; solo se tiñen casco y velas (`source-atop`, 40 % y 55 %,
  como el probador del paquete). Las celdas teñidas se cachean por capa, vista, cuadro y color, con límite de 24
  (`TINT_MAX`, ~19 MB en el peor caso); no se copia la hoja entera por color.
- **Celebración:** burbujas dibujadas con círculos (no usa símbolos de la fuente del teléfono). Con animación reducida
  se ve un cuadro quieto.
- **Archivos:** el arte de la Bahía va dentro del JS (`?inline`), así que el build sigue con 510 archivos (el artifact
  admite 512). Originales de los 7 mares + Almirante en `assets/art/originales/tienda/`.

## Vista previa
Artifact aparte, build con `VITE_CASA=1`: https://claude.ai/artifact/1NKBLimojDptbC1ga8zN3a (slug `02f9d26a-0ad4-47f9-80c7-ab7901a9e341`). Para republicarlo: `VITE_CASA=1 npm run build`, copiar `dist/` a la carpeta de trabajo y subir en modo patch (no usar `tools/publicar/publicado.json`, que es del juego estable).

## Pruebas
`tests/casa.ts` (en `npm test`): catálogo (28 piezas, sin Almirante, solo la Bahía), bandera, perfiles anteriores o
dañados (`cleanLook` nunca falla ni inventa piezas), probar un color ajeno nunca lo equipa, y **la misma semilla con y
sin aspectos da partidas idénticas** (Infinito, Travesía y campaña 1-3, 3 semillas cada una: tiempos, daño, perlas,
coral, bajas y resultado), además de que game.ts, collection.ts, gear.ts, data.ts, save.ts, market.ts y oil.ts no
importan casa.ts.

## Pendiente de decisión (Victor)
- Precio y si se vende por colección o por pieza.
- Nombres finales (Casa de Mareas, «Brisa de jade», etc.) y el nombre de la pestaña (hoy MAREAS).
- Almirante: premio gratuito por los siete mares o no.
- Cuándo abrir los otros seis mares.

## No comprobado
- No se miró en un teléfono real: en esta sesión no hay navegador para capturas. Conviene revisar en la vista previa
  la pestaña MAREAS del Perfil, una partida en la Bahía (que el faro nuevo no tape torretas y la luz salga de la
  lámpara), la Travesía con el barco teñido, el Astillero, la celebración al ganar, animación reducida y el Fold.
