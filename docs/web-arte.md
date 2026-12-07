# Arte para la página web (dic 2026)

La página `web/` ya usa el juego de verdad (la portada es el motor del juego jugando solo, el menú del
juego corre en vivo y los videos son partidas grabadas). Lo único que el juego no tiene es una
**pintura ancha**: todo nuestro arte pintado es vertical (para celular), y en una pantalla de PC la
portada necesita una escena horizontal.

Pásale a ChatGPT la pintura del menú (`assets/art/originales/menu-fondo.png`) como referencia de
estilo en cada pedido. Entrega los PNG en `assets/art/originales/web/`.

## 1. Panorámica del mar (la más importante) — `web-mar-ancho.png`, 3440×1440

> Using the attached painting as the exact style reference (same stylized painterly look, same palette,
> same brush texture, same lighting), paint a WIDE 21:9 panoramic scene of a stormy night sea, 3440×1440.
> Dark teal and deep navy storm clouds filling the upper 45%, a few glowing gaps in the clouds. The horizon
> line at 40% of the height. Big rolling waves with turquoise crests and soft white foam across the whole
> width, calmer and darker toward the bottom edge so text can sit there. Far on the right third, two huge
> purple kraken tentacles rising out of the water in silhouette against the clouds. A distant thin
> lightning bolt on the right. Rain streaks very subtle.
> IMPORTANT: NO lighthouse, NO island, NO house, NO boats, NO text, NO logo, NO people. The left third must
> be open sea (a lighthouse will be placed there later). Keep the bottom 25% calm and dark.

## 2. Panorámica completa (por si la 1 no queda bien) — `web-portada-ancha.png`, 3440×1440

> Same style as the attached painting. A WIDE 21:9 panorama, 3440×1440: the SAME red-and-white striped
> lighthouse with the red-roofed stone keeper's house on its rocky green islet (copy them exactly from the
> reference), placed at 30% from the left, its lantern glowing warm yellow. Stormy night sea and clouds
> across the whole width, turquoise wave crests, kraken tentacles rising far on the right. Calm, dark sea
> in the bottom 25%. NO text, NO logo, NO boats, NO people.

## 3. Fondo del fondo del mar (opcional) — `web-abismo.png`, 2560×1600

> Same painterly style as the attached painting. The deep ocean seen from inside the water: very dark navy
> to black gradient, faint god-rays from the top, a few small bioluminescent jellyfish and glowing particles
> scattered sparsely, soft coral silhouettes at the bottom edge. Very low detail and low contrast in the
> center so white text is easy to read over it. NO creatures in the center, NO text.

Cuando lleguen: `python3 tools/web/arte.py` (lo hace Claude: recorta, comprime a WebP y los conecta en
`web/main.ts`; la 1 se anima igual que el menú —mar en franjas, espuma, relámpagos— con el faro recortado
`menu-faro.webp` encima y su haz de dos lentes).
