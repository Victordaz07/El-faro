# Logo del menú principal (solo letras) — prompt para ChatGPT

El menú ya tiene el faro pintado, así que el logo es **solo texto**, sin faro, sin ola y sin tentáculo.
Hoy lo dibuja el código; si pintas uno, guárdalo como `assets/art/ui/logo.webp` (original PNG en `assets/art/originales/ui/logo.png`) y el juego lo usa solo.

## Especificación
- PNG con **fondo transparente**, 1536 × 768 px (2:1), logo centrado con 8 % de margen por lado.
- Se muestra a ~330 px de ancho sobre una tormenta oscura: letras gruesas, borde oscuro marcado, lectura clara en celular.
- Texto exacto: **FARO EN LA** (pequeño, arriba) y **TORMENTA** (grande, abajo). Nada más.
- Paleta: «FARO EN LA» crema; «TORMENTA» turquesa y blanco marino; borde azul petróleo casi negro. Sin dorado.

## Prompt
> Game title logo, lettering only, transparent background. Two lines of chunky rounded display letters in a hand-painted stylized 3D cartoon style (Wind Waker / Sea of Thieves look). Top line, small: "FARO EN LA" in warm cream letters. Bottom line, huge: "TORMENTA" in glossy turquoise letters with a white-to-aqua gradient, sea-foam highlights on the top edges and subtle wet-stone texture. Thick dark teal outline around every letter, a lighter teal inner rim, beveled edges and a solid drop-shadow lip underneath. Tight, even letter spacing, perfectly readable at small size. Nothing else: no lighthouse, no waves, no tentacles, no lightning, no clouds, no ornaments, no underline, no background, no watermark. Exactly the two lines of text, correct Spanish spelling. 1536x768, PNG with alpha.

## Si sale con adornos
Repite añadiendo: «Remove every ornament; keep only the two lines of letters.» Si las letras salen mal escritas, pide «Fix spelling: FARO EN LA / TORMENTA».

## Al recibirlo
Recortar el halo de alfa bajo (< 48), exportar WebP de ~1200 px de ancho y copiarlo a `assets/art/ui/logo.webp`. Dime y lo ajusto de tamaño en el menú.
