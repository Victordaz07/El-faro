# Bestiario — retratos de las 9 criaturas que faltan

Las 10 criaturas de los mundos ya tienen retrato pintado. Faltan las 7 de la Bahía y los 2 barcos pirata (hoy se ve un cuadro de su sprite).
Cada imagen: **1024 × 1024 PNG**, guardada como `assets/art/originales/catalogo/enemigo-<id>.png`; el juego usa el WebP de 512 px en `assets/art/catalogo/enemigo-<id>.webp`.
Nombres de archivo: `enemigo-cangrejo`, `enemigo-medusa`, `enemigo-sardina`, `enemigo-anguila`, `enemigo-pez-globo`, `enemigo-tortuga`, `enemigo-ermitano`, `enemigo-pirata`, `enemigo-abordador`
(si usas otros nombres, avísame y ajusto `BEST_FILE` en `src/art.ts`).

## Prompt maestro (pégalo primero, una sola vez)
> Style guide for a series of creature portraits for a mobile game bestiary: hand-painted stylized 3D look, rich saturated colors, soft rim light, glossy highlights, slightly exaggerated cartoon proportions, expressive eyes with a hint of menace. The creature fills ~80 % of a square canvas, three-quarter view, centered, on a plain deep navy radial background (#16345a center to #07142a edge), no text, no frame, no watermark, no other creatures. Consistent with the previous portraits: seahorse, starfish, lobster, lionfish, narwhal. 1024x1024.

## Por criatura (cada una se pide después del maestro)
1. **Cangrejo** — coral-orange shore crab, two big uneven claws raised, small stalked eyes, barnacles on the shell.
2. **Medusa** — translucent lilac jellyfish with a domed bell, four long trailing tentacles, a faint inner glow.
3. **Sardina** — sleek silver sardine, blue-green back, round glossy eye, a school-fish look but a determined face.
4. **Anguila** — long green electric eel coiled in an S, spiky dorsal fin, small blue sparks crackling along the body.
5. **Pez globo** — round yellow-cream puffer fish half inflated, short spines, comical angry eyes, ready to burst.
6. **Tortuga** — green sea turtle with a knobbly armored shell, calm heavy-lidded eyes, flippers spread.
7. **Ermitaño** — hermit crab in a cream spiral shell with reddish stripes, heavy armored claw, shell slightly chipped.
8. **Barco pirata** — small dark-wood pirate sloop, torn black sails with a skull flag, cannon ports glowing, sea spray at the bow. Ship fills the canvas, three-quarter bow view.
9. **Abordador** — narrow pirate longboat packed with cutlass-wielding raiders, a grappling hook flying from the bow, red sash flags.

## Al recibirlos
Pásamelos con esos nombres y los recorto, convierto a WebP de 512 px, reviso que el sujeto quede centrado y los conecto al Bestiario.
