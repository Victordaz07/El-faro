# Escenas de jefes (entrada / desesperación / derrota) — prompts de arte

Idea (1 dic): cada jefe tiene 3 ilustraciones que salen en la partida. **Estado: solo prompts, nada integrado.**
Orden sugerido: primero las 6 de **entrada** (fase 1), luego desesperación y derrota (fase 2).

| Momento | Cuándo sale | Cómo sale (por código) |
|---|---|---|
| Entrada | al aparecer el jefe (`epicUpdate` emerge, `caphorn`) | tarjeta lateral 1.5-2 s, sin pausar ni cubrir el centro |
| Desesperación | vida del jefe ≤ 25 % (`bossFrac`) | destello corto con la frase |
| Derrota | al morir (durante `krdie` / `wreck`) | la más grande, la partida ya está ganada |

## Idiomas
- **Las imágenes no llevan texto** (se piden sin letras), así que sirven igual en español e inglés.
- Solo las **frases** van en los dos idiomas: se escriben en español en el código con `L(es, en)` y llevan su traducción en `EN` (si no, `npm test` falla). Las frases están al final de este archivo.
- Tamaño: pedir 1024×1536, guardar en WebP de ~512×768 (`assets/art/jefes-escenas/<jefe>-<entrada|apuro|derrota>.webp`, originales en `assets/art/originales/jefes-escenas/`). Cargarlas solo al llegar a ese jefe (todo `assets/art` se incrusta en el HTML único: 18 imágenes grandes lo hincharían).
- Nativa: anotar en `PENDIENTE-NATIVA.md` al integrarlas (arte + pantalla).

## Enfoque por capas (decidido 1 dic, estilo del menú)
Como el menú (`menufx.ts`): imágenes quietas por capas y **el movimiento lo pone el código** (sin video). Reparto:

| Capa | Quién | Cuántas |
|---|---|---|
| Escenario de cada mundo (cielo, mar, fondo) | GPT | 7: Bahía, Arrecife, Helado, Volcán, Abismo, Costa, Asedio (se reusan en todos sus jefes) |
| Personaje recortado (entrada, apuro, derrota) | GPT, sobre fondo liso | 3 por jefe = 18 |
| Espuma, humo, chispas, lluvia, destellos | código | 0 |
| Respiración, balanceo, entrada deslizando, parallax | código | 0 |

Archivos (el juego los toma solos si existen; si no, usa el retrato pintado del jefe como respaldo):
```
assets/art/jefes-escenas/<jefe>-<entrada|apuro|derrota>.webp   (personaje, ~512x768, fondo transparente)
assets/art/jefes-escenas/fondo-<mundo>.webp                    (escenario, ~512x768, sin personaje)
```
Jefes: `kraken`, `cangrejo`, `serpiente`, `titan`, `leviatan`, `capitan`. Mundos: `bahia`, `arrecife`, `helado`, `volcan`, `abismo`, `costa`, `asedio`.

### Prompt de personaje sobre fondo liso (después del prompt maestro)
Añadir al final de cada prompt de la sección 2: `Isolated on a flat solid pure green (#00FF00) background, no ground, no shadow on the background, full character visible with a little margin, nothing cropped.` Luego se recorta el verde (o se pide «transparent background» si GPT lo entrega).

### Prompts de escenarios (sin personajes, tamaño vertical)
Mismo estilo del prompt maestro, y añadir `No characters, no creatures, no text. Empty scene with a calm center area where a big character will be placed. Top 15% free.`
- **fondo-bahia:** `Colorful stormy bay at dusk, small lighthouse island far away, teal sea, purple-pink sky with soft rounded clouds, golden rim light.`
- **fondo-arrecife:** `Bright coral reef shallows seen from the surface, turquoise water, big coral formations and glowing sea plants, warm sun rays, floating bubbles.`
- **fondo-helado:** `Frozen sea with floating ice floes and tall ice crystals, pale blue and lilac sky, aurora glow, soft falling snow.`
- **fondo-volcan:** `Volcanic coast with dark basalt rocks and lava rivers glowing into a steaming sea, orange-red sky with ember sparks, smoke shaped as soft clouds.`
- **fondo-abismo:** `Deep ocean twilight with dark blue water, glowing jellyfish and floating lanterns, light rays from far above, mysterious but friendly.`
- **fondo-costa:** `Stone sea wall and beach at sunset seen from the sea side, pirate-ship silhouettes far away, warm orange sky, foamy waves.`
- **fondo-asedio:** `Open sea at night with a storm brewing, many small pirate-ship lanterns on the horizon, dark teal water, golden moonlight.`

### Cómo se anima (en código)
`src/bosscard.ts`: tarjeta que entra deslizando, fondo con parallax lento, personaje que respira y se balancea (en «derrota», se hunde o se apaga), partículas del color del mundo, frase en los dos idiomas. Respeta *reducir movimiento* (queda quieta). Primero se probó con el Kraken y los retratos pintados.

## Estilo (aprobado el 1 dic con el Capitán Pirata)
Pintura de juego con proporciones de dibujo 3D y texturas pintadas con detalle (como `capitan-entrada.webp`). Los demás jefes deben seguir este mismo nivel de detalle. **Integrado:** Capitán (entrada) + `fondo-asedio` en el Asedio; **Kraken** (entrada, apuro, derrota) + `fondo-bahia`; **Rey Cangrejo** (las 3 poses) + `fondo-arrecife` (en la derrota conserva la corona puesta); **Serpiente de Hielo** (las 3 poses) + `fondo-helado` (la derrota sale dormida/vencida, no deshecha en cristales); **Titán de Magma** (las 3 poses) + `fondo-volcan` (arena volcánica en tierra); **Leviatán** (las 3 poses) + `fondo-abismo` (entrada y apuro más agresivos que el estilo amable; la derrota se parece poco a las otras poses). Apuro sale al quedar ≤25 % de la barra del jefe (tarjeta chica a la derecha, 2 s) y derrota con «¡JEFE DERROTADO!» (2.8 s). **Capitán: entrada y derrota** (sentado en el barril con la bandera blanca). **Todo el set está completo (1 dic noche):** Capitán (entrada, apuro, derrota), los 5 jefes (3 poses cada uno), fondos de los 5 mundos y de Asedio y Costa (`fondo-costa` se usa con los jefes épicos de la Costa), y retrato del galeón `catalogo/enemigo-capitan` para el Bestiario. Retoques finales: derrotas de Cangrejo (corona caída), Serpiente (deshecha en cristales) y Leviatán (serpiente dormida). Nota: la derrota del Cangrejo salió más chica y más naranja que el original. Nota: las poses apuro/derrota del Kraken traen un brillo rosado en el borde (se ve poco sobre el fondo).

Estilo anterior (solo referencia, descartado):
Cartoon 3D de juego móvil: formas redondeadas y gruesas, proporciones exageradas, colores dulces saturados, acabado brillante tipo plástico pintado, luz cálida con borde dorado, personajes simpáticos y con carisma, **nada agresivo, sin sangre, sin realismo**. Descrito con palabras propias: no se nombra ningún otro juego ni se copian sus personajes.

## 1. Cómo trabajar con GPT (importante)
1. **Un chat por jefe.** Adjunta el retrato pintado del jefe (`assets/art/jefe-<jefe>.webp`) como referencia de diseño.
2. Pega el **PROMPT DE PERSONAJE** (sección 2) con el bloque del jefe y el momento «entrada».
3. Para **apuro** y **derrota**, adjunta la imagen de «entrada» que te gustó y pega la **PLANTILLA DE CAMBIO** (sección 3): así conserva el mismo diseño y solo cambia pose y expresión.
4. Los **escenarios** (sección 4) van en un chat aparte, sin personajes.
5. Pide siempre **PNG con fondo transparente**; si no puede, el verde plano de los prompts se recorta fácil. Los personajes no deben llevar verde.

## 2. PROMPT DE PERSONAJE (completo, se pega tal cual)
Reemplaza `[CHARACTER]` y `[POSE]` con el bloque del jefe (sección 2.1).
```
Create ONE vertical character illustration, 1024x1536 pixels, in a polished
stylized cartoon 3D mobile-game key-art style, like a premium strategy-game
promo character.

STYLE (approved with the Pirate Captain): polished painted game-art look,
semi-stylized 3D-cartoon proportions (big head, big hands, sturdy short body),
rich hand-painted textures with soft worn details, saturated colors, warm
golden rim light and a cool fill light, clean readable silhouette. Big
expressive face and strong attitude: charismatic, a bit cocky or grumpy,
imposing but NOT horrifying, NOT gory, NO blood, NO photorealism.

CHARACTER: [CHARACTER]
POSE AND EXPRESSION: [POSE]

COMPOSITION: full character visible, centered, filling about 80% of the image
height, slight low camera angle, a small margin on every side, nothing cropped.
Only a little splash/water/smoke touching the character, no scenery.

BACKGROUND: transparent. If transparency is not possible, a flat solid pure
green (#00FF00) with no gradient, no ground, no cast shadow, no vignette.

NO text, NO letters, NO logos, NO watermark, NO frame.
Use the attached image only as the design reference for this character; redraw
it in the cartoon style described above.
```

### 2.1 Bloques por jefe
**Capitán pirata** (sin retrato: diseño nuevo)
- `[CHARACTER]`: `A cocky pirate captain, round chubby body, huge tricorn hat with a long red feather, thick black beard braided with small beads, golden teeth, red long coat with gold buttons, big boots, a toy-like cutlass, a tiny parrot on his shoulder. Palette: deep red, navy, gold.`
- entrada: `Standing proud and arrogant, chest out, one fist on his hip, the other arm pointing the cutlass forward, big cocky grin, coat and feather flying in the wind.`
- apuro: `Furious and desperate: hat tilted, coat torn and smoking, beard messy, one eye twitching, mouth wide open shouting, shaking his fist.`
- derrota: `Sitting dizzy and defeated on a small wooden barrel, stars spinning around his head, hat in his hands, tongue out, white flag stick in his boot.`

**Kraken**
- `[CHARACTER]`: `A giant friendly-grumpy kraken: round purple-violet head with big glowing amber eyes and thick eyebrows, eight curled thick tentacles with round pink suction cups, glossy skin, small barnacles. Palette: violet, magenta, amber.`
- entrada: `Rising up with arms spread wide, tentacles curling high, confident smirk, eyes glowing amber.`
- apuro: `Two tentacles tied in knots and bandaged, eyes glowing bright orange and crossed, puffed cheeks, steam coming out, furious but funny.`
- derrota: `Eyes closed with a tired smile, half sunk with tentacles limp and waving goodbye, bubbles and little stars rising.`

**Rey Cangrejo**
- `[CHARACTER]`: `A huge crab king: round glossy red shell like polished candy, a coral-and-pearl crown, two giant claws, short stalk eyes with big shiny pupils, curly antennae like a mustache, small pearls on the shell. Palette: red, coral, pearl white, gold.`
- entrada: `Both claws raised high in a victorious pose, chest out, proud grin.`
- apuro: `One claw cracked and bandaged, shell with cartoon cracks, crown tilted, sweating, angry eyebrows.`
- derrota: `Lying on his back with legs up, crown fallen beside him, stars around his head, dizzy face.`

**Serpiente de Hielo**
- `[CHARACTER]`: `A majestic cute-grumpy ice serpent: long glossy icy-blue body in big coils, pale lilac belly, a crest of ice crystals on its back, small frosty horns, large sparkling eyes. Palette: ice blue, lilac, white.`
- entrada: `Rising from coils with a proud arched neck, calm confident smile, cold breath of glittering mist.`
- apuro: `Crystals chipped and scales cracked, mouth open angrily, bright cyan glow in the eyes, flinching.`
- derrota: `Bursting into big friendly ice crystals and snowflakes, smiling peacefully as it dissolves into sparkles.`

**Titán de Magma**
- `[CHARACTER]`: `A giant lava titan built from chunky dark basalt blocks with glowing orange cracks, huge square fists, small glowing eyes, short horns of rock, a grumpy-proud face. Palette: charcoal, orange, ember yellow.`
- entrada: `Arms spread wide beating his chest, roaring proudly, steam and ember sparks around.`
- apuro: `Armor plates broken off, a bright glowing lava core exposed on the chest, steam puffs, angry shocked face.`
- derrota: `Turned into cold grey rock, sitting like a statue with a peaceful face, tiny cracks of faint light, small birds on his head.`

**Leviatán**
- `[CHARACTER]`: `A huge mysterious deep-sea leviathan: dark navy body with glowing cyan dots and fins, big round luminous eyes, wide grin with cute rounded teeth, a lantern-like glowing lure on its head. Palette: navy, cyan, soft white glow.`
- entrada: `Emerging with fins spread and a wide mysterious grin, glow pulsing softly.`
- apuro: `Mouth wide open, intense bright glow, fins flared, angry funny expression, bubbles all around.`
- derrota: `Eyes closed, glow fading softly, drifting downward with tiny glowing jellyfish following it.`

## 3. PLANTILLA DE CAMBIO (para apuro y derrota)
Adjunta la imagen de «entrada» y pega:
```
Use the attached image as the EXACT character: same design, proportions,
colors, materials, art style, lighting and camera. Redraw it in a new pose
and expression only: [POSE del momento]. Keep the same 1024x1536 vertical
composition, character centered at about 80% of the height, transparent
background (or flat pure green #00FF00 with no shadow), no text, no logos.
```

## 4. Escenarios (un chat aparte, sin personajes)
```
Create a vertical background illustration, 1024x1536, in a polished stylized
cartoon 3D mobile-game style: chunky rounded shapes, smooth glossy
painted-clay look, saturated candy colors, warm golden rim light, soft rounded
clouds and foam, gentle depth with 3 layers (far sky, middle sea, near water).
Friendly and charming, not dark or realistic. NO characters, NO creatures,
NO text, NO logos. The center of the image is calm and empty, because a big
character will be placed there. Keep the top 15% simple.

SCENE: [SCENE]
```
- **bahia:** `Stormy bay at dusk, tiny lighthouse island far away, teal sea, purple-pink sky, golden light.`
- **arrecife:** `Bright coral reef shallows, turquoise water, big coral formations and glowing sea plants, warm sun rays, floating bubbles.`
- **helado:** `Frozen sea with floating ice floes and tall ice crystals, pale blue and lilac sky, aurora glow, soft snowfall.`
- **volcan:** `Volcanic coast with dark basalt rocks and lava rivers glowing into a steaming sea, orange-red sky with ember sparks, smoke as soft clouds.`
- **abismo:** `Deep ocean twilight, dark blue water, glowing jellyfish and floating lanterns, light rays from far above, mysterious but friendly.`
- **costa:** `Stone sea wall and beach at sunset seen from the sea side, pirate-ship silhouettes far away, warm orange sky, foamy waves.`
- **asedio:** `Open sea at night with a storm brewing, many tiny pirate-ship lanterns on the horizon, dark teal water, golden moonlight.`

## 5. Si GPT se desvía
- Agresivo → `make it cuter, rounder, friendlier, like a toy figure`.
- Realista → `less detail, simpler shapes, thick soft outlines, flat painted colors`.
- Cambia el diseño → adjunta de nuevo la imagen de «entrada» y usa la plantilla de cambio.
- Se corta el personaje → `show the full character with a margin, zoom out 15%`.
- Se ve borroso al recortar → pedir `sharp clean edges, no fuzzy halo`.

## 6. Frases de la tarjeta (español / English) — las pone el código, no la imagen
| Jefe | Entrada | Desesperación | Derrota |
|---|---|---|---|
| Capitán | «¡Ese faro será mío antes de que termine la noche!» / "That lighthouse will be mine before the night is over!" | «¡No permitiré que un simple farero me derrote!» / "I won't be beaten by a mere lighthouse keeper!" | «¡Maldición! ¡Retirada!» / "Curses! Retreat!" |
| Kraken | «Algo enorme despierta…» / "Something huge awakens…" | «¡Mis tentáculos!» / "My tentacles!" | «Hasta la vista, farero…» / "See you, keeper…" |
| Rey Cangrejo | «¡Inclínense ante el rey!» / "Bow before the king!" | «¡Mi caparazón!» / "My shell!" | «¡Mi corona…!» / "My crown…!" |
| Serpiente de Hielo | «El invierno llegó al faro.» / "Winter has reached the lighthouse." | «¡Se rompen mis cristales!» / "My crystals are breaking!" | «Me deshago como la nieve…» / "I melt away like snow…" |
| Titán de Magma | «¡La montaña despierta!» / "The mountain awakens!" | «¡Mi núcleo arde!» / "My core is burning!" | «Qué frío…» / "So cold…" |
| Leviatán | «Algo te observa desde la oscuridad.» / "Something watches you from the dark." | «¡Mi luz se agota!» / "My light is fading!" | «La luz se apaga…» / "The light goes out…" |

Cada frase nueva lleva su entrada en `EN` (`src/i18n.ts`) o se escribe con `L(es, en)`.
