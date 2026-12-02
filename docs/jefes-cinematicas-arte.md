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

## Estilo
Cartoon 3D de juego móvil: formas redondeadas y gruesas, proporciones exageradas, colores dulces saturados, acabado brillante tipo plástico pintado, luz cálida con borde dorado, personajes simpáticos y con carisma, **nada agresivo, sin sangre, sin realismo**. Descrito con palabras propias: no se nombra ningún otro juego ni se copian sus personajes.

## 1. Prompt maestro (pegar una vez por chat, con el retrato del jefe adjunto)
```
Create a vertical illustration, 1024x1536, in a stylized cartoon 3D mobile-game
key art style: chunky rounded shapes, exaggerated proportions (big head, big
hands, small body), thick soft edges, glossy painted-plastic look, saturated
candy colors, warm golden rim light with a soft glow, subtle sparkles and
confetti-like particles, dramatic but cheerful lighting, clouds and sea spray
as soft rounded shapes. Characters have big expressive faces, big eyes with
shiny highlights, funny and charming attitudes: they look mischievous,
cocky or grumpy, never scary, never gory, no blood, no realistic textures,
no dark horror mood. Rich background with depth: lighthouse island, stormy
but colorful sea, purple-teal sky. Cinematic low-angle composition with the
character centered and large, leaving the top 15% free for a title banner.
No text, no logos, no watermark. Keep the SAME character design in every
image I ask for in this chat.
```
Con el retrato pintado del jefe (`assets/art/originales/`) adjunto: «Same character as the attached image, redesigned in this style».

## 2. Un bloque por jefe

### Capitán pirata
- **Entrada:** `The pirate captain standing proudly on the bow of his big galleon, chest out, one hand on his hip, the other pointing a cutlass at a tiny lighthouse in the distance, cocky grin, huge feathered hat, shiny golden teeth, cannons behind him. Confident and arrogant.`
- **Desesperación:** `Same captain, hat knocked sideways, coat torn and smoking, hair messy, one eye twitching, shouting with an angry funny face, shaking his fist, ship with some broken planks and patched sails.`
- **Derrota:** `Same captain sitting dizzy on a floating barrel with stars spinning around his head, hat in his hands, his galleon sinking behind him with a cartoon splash, a white flag on a stick, comic defeated expression.`

### Kraken
- **Entrada:** `A giant friendly-grumpy kraken emerging from a glowing teal sea, huge round head with big shiny eyes and thick eyebrows, curled tentacles with round suction cups, water splashing like soft shapes, a tiny lighthouse beam crossing its face.`
- **Desesperación:** `Same kraken, two tentacles bandaged and tangled in knots, eyes glowing bright orange and cross, puffed cheeks, furious steam coming out, but still funny.`
- **Derrota:** `Same kraken with eyes closed and a tired smile, slowly sinking under the waves, bubbles and stars rising, tentacles waving goodbye.`

### Rey Cangrejo
- **Entrada:** `A huge crab king with a shiny coral crown, round red shell polished like candy, two giant claws raised high with a victorious pose, tiny pearls decorating the shell, proud mustache-like antennae.`
- **Desesperación:** `Same crab king, one claw cracked and bandaged, shell with cartoon cracks, crown tilted, sweating, angry eyebrows.`
- **Derrota:** `Same crab king lying on his back with legs up, crown rolling on the sand, stars around his head, tiny crabs fanning him.`

### Serpiente de Hielo
- **Entrada:** `A majestic cute-grumpy ice serpent coiling around ice crystals, glossy blue scales, big sparkling eyes, small frosty horns, a cold breath of glitter, snowflakes around.`
- **Desesperación:** `Same serpent, crystals chipped and scales cracked with cartoon sparkles, mouth open angrily, bright cyan glow in the eyes.`
- **Derrota:** `Same serpent bursting into big friendly ice crystals and snowflakes, smiling as it dissolves into sparkles.`

### Titán de Magma
- **Entrada:** `A giant lava titan made of chunky dark basalt blocks with glowing orange cracks, big square fists, small glowing eyes, a grumpy-proud expression, ember sparks like confetti, volcano behind.`
- **Desesperación:** `Same titan with armor plates broken off, a bright glowing lava core exposed on the chest, steam puffs, angry face, bigger sparks.`
- **Derrota:** `Same titan turning into cold grey rock, sitting like a statue with a peaceful face, small cracks of soft light fading, little birds landing on his head.`

### Leviatán
- **Entrada:** `A huge mysterious deep-sea leviathan emerging from dark teal water, glowing blue dots and fins, big round eyes, wide toothy grin (cute teeth, not scary), floating lantern lights around it.`
- **Desesperación:** `Same leviathan with mouth wide open, intense bright glow, fins spread, angry funny expression, bubbles everywhere.`
- **Derrota:** `Same leviathan with glow fading softly, eyes closed, sinking into dark blue water, tiny glowing jellyfish following it down.`

## 3. Si GPT se desvía
- Cambia de diseño entre imágenes → generar las 3 de un jefe **en el mismo chat** y decir «same character as before».
- Sale agresivo → `make it cuter, rounder, friendlier, like a toy figure`.
- Sale realista → `less detail, simpler shapes, flat-ish painted colors, thick outlines in a darker tone of each color`.
- El fondo compite → `simple soft background, strong focus on the character`.

## 4. Frases de la tarjeta (español / English) — las pone el código, no la imagen
| Jefe | Entrada | Desesperación | Derrota |
|---|---|---|---|
| Capitán | «¡Ese faro será mío antes de que termine la noche!» / "That lighthouse will be mine before the night is over!" | «¡No permitiré que un simple farero me derrote!» / "I won't be beaten by a mere lighthouse keeper!" | «¡Maldición! ¡Retirada!» / "Curses! Retreat!" |
| Kraken | «Algo enorme despierta…» / "Something huge awakens…" | «¡Mis tentáculos!» / "My tentacles!" | «Hasta la vista, farero…» / "See you, keeper…" |
| Rey Cangrejo | «¡Inclínense ante el rey!» / "Bow before the king!" | «¡Mi caparazón!» / "My shell!" | «¡Mi corona…!» / "My crown…!" |
| Serpiente de Hielo | «El invierno llegó al faro.» / "Winter has reached the lighthouse." | «¡Se rompen mis cristales!» / "My crystals are breaking!" | «Me deshago como la nieve…» / "I melt away like snow…" |
| Titán de Magma | «¡La montaña despierta!» / "The mountain awakens!" | «¡Mi núcleo arde!» / "My core is burning!" | «Qué frío…» / "So cold…" |
| Leviatán | «Algo te observa desde la oscuridad.» / "Something watches you from the dark." | «¡Mi luz se agota!» / "My light is fading!" | «La luz se apaga…» / "The light goes out…" |

Cada frase nueva lleva su entrada en `EN` (`src/i18n.ts`) o se escribe con `L(es, en)`.
