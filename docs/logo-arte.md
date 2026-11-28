# Logo del menú principal — prompt para ChatGPT

Hoy el título es texto con relieve hecho por código (funciona y se ve bien). Si pintas el logo, basta guardar el archivo como
`assets/art/ui/logo.webp` (original PNG en `assets/art/originales/ui/logo.png`): el juego lo usa solo, en lugar del texto.

## Especificación
- PNG con **fondo transparente**, 1536 × 768 px (2:1), el logo centrado con 6 % de margen.
- Se muestra a ~380 px de ancho sobre una tormenta oscura: letras gruesas, borde oscuro marcado, buena lectura en celular.
- Texto exacto: **FARO EN LA** (pequeño, arriba) y **TORMENTA** (grande, abajo). Sin otras palabras ni firma.
- Paleta: turquesa y blanco marino para las letras, borde azul petróleo casi negro, un solo acento rojo (rayas del faro). Sin dorado.

## Prompt
> Game logo for a mobile tower-defense game, hand-painted stylized 3D look (Wind Waker / Sea of Thieves cartoon), transparent background. Two lines of chunky rounded display lettering: small "FARO EN LA" on top and huge "TORMENTA" below, thick dark teal outline, beveled letters with a glossy turquoise-to-white gradient, subtle wet-stone and sea-foam texture on the letter edges. A small red-and-white striped lighthouse rises from the letter "O" of TORMENTA, its lamp glowing warm yellow and sending a soft beam to both sides. A single lightning bolt and a tentacle curling around the lower right corner of the letters. Clean silhouette, readable at small size, no background, no extra text, no watermark. 1536x768, PNG with alpha.

## Variantes que conviene pedir
1. Con el faro en la **O**, como arriba.
2. Solo texto, sin faro (más limpio).
3. Versión **horizontal en una línea** (para la pantalla de carga): "FARO EN LA TORMENTA".

## Al recibirlo
Recortar el halo de alfa bajo (< 48), exportar WebP de ~1200 px de ancho y copiarlo a `assets/art/ui/logo.webp`.
