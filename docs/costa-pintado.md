# Modo Costa — arte pintado (reemplaza la muralla y el pueblo hechos por código)

Problemas del Costa actual: la muralla es una tira delgada abajo, los 7 huecos son diminutos con un banderín cada uno, el pueblo queda tapado por los botones y casi todo el mar está vacío. Se rehace con **3 piezas pintadas** (mismo estilo del fondo del menú: pintura estilizada, bordes limpios, poca textura). Yo pongo encima por código lo que cambia (armas, candados, «Ola N», daño de la muralla, luces), así que **no pintes** texto, números, armas ni criaturas.

Todas con fondo transparente salvo la 2. Pídelas en este orden y mándalas como PNG.

## Estilo común (pégalo al principio de cada prompt)

```
Stylized hand-painted mobile-game environment art, same look as a premium tower-defense game: clean shapes, soft painterly shading, thin dark-navy outlines, limited palette, no photorealism, no film grain, no text, no letters, no numbers, no UI, no characters, no creatures, no weapons. Stormy night mood: cool blue-grey stones with warm orange torchlight accents. Seen from a high 3/4 front view (like looking down at a fortress from the sea side).
```

## 1. `costa-muralla.png` — la muralla (2160×720, fondo transparente)

```
[Estilo común]

A long, THICK stone fortress wall that spans the entire width of the image edge to edge, seen from the sea side in a high 3/4 front view. 2160x720 PNG, fully transparent background outside the wall.

Layout: the wall fills the image horizontally. The top of the wall is a wide flat stone walkway with 7 EMPTY round stone gun emplacements (circular raised stone platforms with a low rim, about 150 px wide) evenly spaced along it, all identical, exactly 7, centered vertically on the walkway, with equal gaps between them. Between each emplacement a short crenellated parapet (merlons). Both ends of the wall finish in a round corner tower with a dark teal conical roof. Below the walkway the wall face is a tall stone brick surface (about 40% of the image height) with a lighter stone base, a few buttresses and two small drainage arches. Two or three iron torch brackets with a small burning torch on the parapet, warm orange glow.

The emplacements must be EMPTY and flat on top (nothing inside), because the game puts cannons on them. No banners on the emplacements. Leave the left and right 60 px of the walkway clear. Nothing in front of the wall, no water, no ground, no shadow outside the wall.

File name: costa-muralla.png
```

## 2. `costa-suelo.png` — el pueblo detrás de la muralla (1080×1280, opaco)

```
[Estilo común]

The inside of the fortress: a small coastal village courtyard seen from a high 3/4 front view, to be placed directly behind (below) the wall. 1080x1280 PNG, opaque, no transparency.

Layout: the very top 90 px of the image is a plain continuous strip of grey cobblestone road running edge to edge (this joins the wall base). Below it a village street scene: a cobbled main street across the middle, 6 to 8 small cozy houses with warm lit windows (orange and cream plaster walls, terracotta or dark-blue slate roofs), a few round trees, wooden barrels and crates, two street lanterns glowing orange, a small well. Keep the houses small, low and spread out at the left and right, and keep the center third fairly open and calm (cobbles and grass), because buttons are drawn over it. The bottom 25% of the image fades smoothly to very dark blue-black (almost solid #0a1522) with only faint shapes, because the game's shop bar covers it. Rainy night: damp stones, soft lamp-light puddles. No walls or towers in this image.

File name: costa-suelo.png
```

## 3. `costa-rompeolas.png` — rocas frente a la muralla (2160×320, fondo transparente)

```
[Estilo común]

A long strip of dark wet breakwater rocks and a few mossy boulders with small white foam splashes between them, running the full width, seen from the same high 3/4 front view. 2160x320 PNG, fully transparent background. The rocks are low and sparse (they sit in the shallow water in front of a fortress wall), mostly grey-blue with dark navy shadows, a few reddish-brown ones. The upper edge is irregular, the lower edge fades softly to transparent. No walls, no ground, no ships, no creatures, no text.

File name: costa-rompeolas.png
```

## Qué hago yo cuando lleguen
- Medir dónde quedan los 7 huecos de `costa-muralla.png` (por imagen, para no depender de nada pintado) y alinear `COSTA.slotX` y las armas con ellos.
- Colocar la muralla a lo ancho de la pantalla (escala por ancho), el suelo debajo extendido hasta el borde, el rompeolas delante y el mar detrás; reubicar el pueblo para que los botones no lo tapen.
- Dibujar por código encima: arma de cada hueco, candado y «Ola N» solo en los huecos cerrados (sin banderín repetido), daño de la muralla (grietas y fuego), antorchas parpadeando y la luz.
- Si faltan los PNG, se queda el dibujo por código actual como respaldo.
- Guardar originales en `assets/art/originales/costa/` y WebP en `assets/art/costa/` (cuidado: todo lo de `assets/art/` se incrusta en el build, ~8.8 MB hoy; la muralla irá a 1080 px de ancho).
