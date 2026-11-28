# Cintas de los títulos (nueva versión, 6 colores)

Las cintas actuales salen de recolorear una sola cinta, y los bordes y las puntas se ven raros. Estos prompts piden la cinta **pensada para cortarse en 3 piezas** (punta izquierda, centro que se repite, punta derecha) para que el texto siempre quede sobre tela lisa.

## Cómo usarlos
1. Genera primero la **cinta turquesa** con el prompt maestro.
2. Para los otros 5 colores sube esa imagen a ChatGPT y pide: *"Recolor this exact ribbon to <color>. Change ONLY the cloth color. Keep the exact same shape, size, brass trim, shading and transparent background. Same pixel positions."* Así las 6 cintas coinciden al píxel y yo las corto igual.
3. Guarda cada una como `cinta-<color>.png` (teal, red, purple, green, blue, slate). Mándamelas y yo las corto, las paso a WebP y reemplazan a las actuales sin tocar código.

## Prompt maestro (turquesa) — `cinta-teal.png`

```
A wide horizontal RIBBON BANNER for a mobile game's screen titles, seen perfectly straight from the front (no perspective, no tilt, no curve, no wave), 1536x384 PNG, fully transparent background, nothing else in the image.

Shape: a flat band of painted cloth, perfectly horizontal and straight. At each end the ribbon has a small folded tail that goes slightly back and down behind the main band, with a V-shaped swallowtail notch cut into the end. The two tails are mirror images of each other (symmetrical left and right). The tails take up only the outer 20% on each side.

THE MIDDLE 60% IS THE MOST IMPORTANT PART: it must be a long, plain, flat, uniform band of cloth with NO folds, NO wrinkles, NO stitching, NO pattern, NO text, NO symbols, NO ornaments and NO shading changes from left to right. The shading may only change from top to bottom (a soft lighter strip near the top, a slightly darker strip near the bottom), and it must look exactly the same at every horizontal position, so the middle can be cut and repeated without a visible seam.

Colors: cloth in deep teal (#1f6f84 lighter strip #2a8aa0, darker strip #12495a). A thin dark-brass trim line (#7a5a2e with a small lighter highlight #c79a52) runs along the top and bottom edges of the whole band, including over the tails. Back side of the tails slightly darker (#0e3b4a).

Style: stylized painted premium mobile-game UI, clean shapes, soft hand-painted shading, a thin dark outline (#0a1f2a), the same look as chunky game buttons. Not photorealistic, no fabric texture noise, no glow, no shadow on the ground. The band is about 42% of the image height, centered vertically, with margin around it so nothing is cut off.

File name: cinta-teal.png
```

## Recolorear (los otros 5)

Sube `cinta-teal.png` y pide, cambiando solo el color:

| Archivo | Color de la tela | Tono claro / oscuro |
|---|---|---|
| `cinta-red.png` | rojo granate | #b8433f / #7d2523 |
| `cinta-purple.png` | violeta | #7a56b8 / #4a2f80 |
| `cinta-green.png` | verde bosque | #3f9b58 / #24653a |
| `cinta-blue.png` | azul marino | #3a6fc2 / #1f4585 |
| `cinta-slate.png` | gris pizarra | #6b7c8d / #3f4d5b |

```
Recolor this exact ribbon to <color name> (cloth #<claro> with darker strip #<oscuro>). Change ONLY the cloth color. Keep exactly the same shape, size, brass trim, outline, shading, notch and transparent background, at the same pixel positions. Output a 1536x384 PNG with transparent background. File name: <archivo>
```

## Si el estilo pintado sigue sin gustar (plan B, más limpio)

Pide la versión plana, que suele cortarse mejor:

```
Same ribbon banner, but in a flat vector style: solid cloth color with just two tones (lighter top strip, darker bottom strip), a clean thin brass outline, no gradients, no texture, no soft shadows. Keep the straight front view, the V-notched tails mirrored left and right, the long plain middle 60% with no changes from left to right, and the transparent background, 1536x384 PNG.
```

## Lo que hago yo con las imágenes
- Corto 3 piezas: punta izquierda (primeros ~20 %), un tramo del centro que se repite, punta derecha (últimos ~20 %).
- Las guardo como `assets/art/ui/rib-<color>-l/c/r.webp` (ya están conectadas en `decorateUi()`) y los PNG originales en `assets/art/originales/ui/`.
- Reviso el texto de cada pantalla en 412×860 en español e inglés.
