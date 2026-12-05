# Faro en la Tormenta: arte del perfil y de la comunidad (ChatGPT)

> **Entregado el 5 dic (las 48):** originales PNG de 256 px en `assets/art/originales/perfil/` (fotos y marcos) y `assets/art/originales/comunidad/` (emblemas y stickers). WebP en `assets/art/perfil/` (192 px, ya en el juego) y `assets/art/comunidad/` (160 px, listos para los gremios y el chat; todavía no se cargan).

Cuatro tandas. Las dos primeras **ya tienen su lugar en el juego** (la pantalla de Perfil, el menú y el ranking); mientras no lleguen se ve un círculo de color con un emoji y un aro de color. Las otras dos son para lo que viene (gremios y chat con frases y stickers): conviene generarlas de una vez para que todo tenga el mismo estilo.

| Tanda | Qué | Cuántas | Archivo | Tamaño final |
|---|---|---|---|---|
| A | Fotos de perfil | 16 | `av-<id>.png` | 256 px (círculo) |
| B | Marcos | 10 | `fr-<id>.png` | 256 px (aro con el centro vacío) |
| C | Emblemas de gremio | 10 | `gremio-<id>.png` | 256 px |
| D | Stickers del chat | 12 | `sticker-<id>.png` | 256 px |

## Cómo hacerlo
- Un chat nuevo de ChatGPT **por tanda**: pega el prompt maestro de esa tanda y después los prompts uno por uno. Si pierde el estilo, abre otro chat y vuelve a pegar el maestro.
- **Si sale con fondo:** pide *"same image, fully transparent background, PNG"*.
- Descarga cada PNG con el nombre exacto que dice su prompt y mándame cada tanda en un zip. Yo recorto, paso a WebP y los conecto (`assets/art/perfil/`).

---

## Tanda A — Fotos de perfil (16)

### Prompt maestro A
```
You are painting round profile pictures (avatars) for a mobile game called "Faro en la Tormenta": a lighthouse keeper defends a stormy night sea against sea monsters and pirates. Players pick one as their profile picture, so each one must read clearly at 40 pixels wide.

Rules for every image:
- A CIRCULAR portrait: the subject's head and shoulders (or the creature's face) fill a circle that touches the edges of the square canvas. Outside the circle the background is FULLY TRANSPARENT.
- Inside the circle: a simple painted background (stormy navy sky, soft sea or a soft colored glow) that matches the color I give you. No frame, no border, no ring, no text, no letters.
- Style: painted, stylized, warm and friendly like a premium mobile game (the same look as a hand-painted fantasy card game), big readable shapes, soft rim light, expressive faces. Monsters are cute-scary, never gory.
- Square 1024x1024 PNG.

Reply with a short checklist of these rules, then wait for each avatar.
```

### Prompts A (uno por mensaje)
1. `av-farero.png` — `Avatar "The keeper": a bearded lighthouse keeper in a yellow raincoat and wool cap, kind determined face, lantern glow on his face. Background: stormy navy blue. File: av-farero.png`
2. `av-farera.png` — `Avatar "The keeper (she)": a young woman lighthouse keeper in a yellow raincoat, braided hair, confident smile, lantern glow on her face. Background: stormy navy blue. File: av-farera.png`
3. `av-gaviota.png` — `Avatar "Seagull": a cheeky seagull face close-up with a tiny sailor scarf. Background: light stormy blue. File: av-gaviota.png`
4. `av-caballito.png` — `Avatar "Seahorse": a cute teal seahorse face with big eyes, little bubbles. Background: soft turquoise water. File: av-caballito.png`
5. `av-medusa.png` — `Avatar "Jellyfish": a glowing purple jellyfish with a friendly face, tentacles curling at the bottom. Background: deep violet water. File: av-medusa.png`
6. `av-marinero.png` — `Avatar "Sailor": a young sailor with a striped shirt and a navy cap, a coil of rope on the shoulder, ship sails behind. Background: navy sea. File: av-marinero.png`
7. `av-vigia.png` — `Avatar "Wall lookout": a coastal guard in a dented helmet holding a spyglass, stone wall and torch light behind. Background: slate gray. File: av-vigia.png`
8. `av-pirata.png` — `Avatar "Pirate captain": a pirate captain with a big hat, eye patch and a confident grin (original design, not any famous character). Background: dark red. File: av-pirata.png`
9. `av-narval.png` — `Avatar "Narwhal": a narwhal face with a long spiral tusk pointing up, icy sparkles. Background: icy blue. File: av-narval.png`
10. `av-perla.png` — `Avatar "Black pearl": a glossy black pearl resting in an open seashell, a soft purple shine. Background: dark navy. File: av-perla.png`
11. `av-anguila.png` — `Avatar "Electric eel": an electric eel face crackling with small turquoise lightning. Background: dark teal. File: av-anguila.png`
12. `av-kraken.png` — `Avatar "Kraken": a big pink-red kraken head with huge eyes and curling tentacles at the bottom, cute-scary. Background: deep wine red. File: av-kraken.png`
13. `av-cangrejo.png` — `Avatar "Crab King": a giant red crab king with a small crown and raised claws, grumpy face. Background: warm coral red. File: av-cangrejo.png`
14. `av-serpiente.png` — `Avatar "Ice Serpent": an ice sea serpent head with frosty horns and glowing pale-blue eyes. Background: icy blue. File: av-serpiente.png`
15. `av-titan.png` — `Avatar "Magma Titan": a magma titan face made of dark rock with glowing lava cracks and ember eyes. Background: burnt orange. File: av-titan.png`
16. `av-leviatan.png` — `Avatar "Leviathan": an abyssal sea dragon head with bioluminescent spots and long whiskers. Background: deep midnight blue. File: av-leviatan.png`

---

## Tanda B — Marcos (10)

### Prompt maestro B
```
You are painting decorative circular FRAMES for profile pictures in a mobile game called "Faro en la Tormenta" (stormy night sea, lighthouse, sea monsters, pirates). The profile picture goes in the middle, so the frame is a RING.

Rules for every image:
- A circular ring that touches the edges of a square 1024x1024 PNG. The ring is about 11% of the width thick (it may have a few small ornaments sticking out a little, inside the canvas).
- The CENTER of the ring is FULLY TRANSPARENT (empty circle), and the area outside the ring is FULLY TRANSPARENT too.
- Style: painted, stylized premium mobile-game look, chunky readable shapes, soft highlights, readable at 40 pixels wide. No text, no letters. Do NOT use shiny gold (use brass-dark, bronze, wood, stone, ice, coral and turquoise instead).

Reply with a short checklist of these rules, then wait for each frame.
```

### Prompts B
1. `fr-madera.png` — `Frame "Pier wood": a ring of weathered wooden planks with iron nails. File: fr-madera.png`
2. `fr-cuerda.png` — `Frame "Ship rope": a ring of thick braided ship rope with a sailor knot at the bottom. File: fr-cuerda.png`
3. `fr-coral.png` — `Frame "Coral": a ring of pink and orange coral branches with tiny shells. File: fr-coral.png`
4. `fr-faro.png` — `Frame "Lighthouse light": a ring of brass-dark metal with a small lighthouse lantern at the top casting warm light rays along the ring. File: fr-faro.png`
5. `fr-hielo.png` — `Frame "Ice": a ring of frosty blue ice crystals and icicles. File: fr-hielo.png`
6. `fr-lava.png` — `Frame "Lava": a ring of dark volcanic rock with glowing orange lava cracks and embers. File: fr-lava.png`
7. `fr-abismo.png` — `Frame "Abyss": a ring of dark deep-sea stone with glowing violet bioluminescent spots and tiny tentacles. File: fr-abismo.png`
8. `fr-pirata.png` — `Frame "Pirate flag": a ring of dark tattered pirate cloth with a small original skull emblem at the top and crossed cutlasses at the bottom. File: fr-pirata.png`
9. `fr-medallas.png` — `Frame "Medals": a turquoise metal ring studded with small bronze and silver medals. File: fr-medallas.png`
10. `fr-tormenta.png` — `Frame "Eye of the storm": a swirling ring of turquoise storm clouds with small lightning bolts, the most epic frame. File: fr-tormenta.png`

---

## Tanda C — Emblemas de gremio (10, para lo que viene)

### Prompt maestro C
```
You are painting GUILD EMBLEMS (shields/banners) for a mobile game called "Faro en la Tormenta" (stormy night sea, lighthouse keepers, sea monsters, pirates). Players pick one emblem for their guild.

Rules for every image:
- ONE emblem: a heraldic shield or crest shape with one clear symbol in the middle, centered, filling about 85% of a square 1024x1024 PNG.
- FULLY TRANSPARENT background. No text, no letters, no numbers.
- Style: painted, stylized premium mobile-game look, chunky readable shapes, readable at 48 pixels wide. Do NOT use shiny gold.

Reply with a short checklist of these rules, then wait for each emblem.
```

### Prompts C
1. `gremio-faro.png` — `Emblem: a navy shield with a white-and-red lighthouse casting light. File: gremio-faro.png`
2. `gremio-ancla.png` — `Emblem: a teal shield with a crossed anchor and rope. File: gremio-ancla.png`
3. `gremio-kraken.png` — `Emblem: a wine-red shield with a kraken tentacle wrapped around it. File: gremio-kraken.png`
4. `gremio-tridente.png` — `Emblem: a deep blue shield with a trident and waves. File: gremio-tridente.png`
5. `gremio-timon.png` — `Emblem: a wooden shield with a ship's wheel. File: gremio-timon.png`
6. `gremio-gaviota.png` — `Emblem: a light blue shield with a flying seagull. File: gremio-gaviota.png`
7. `gremio-calavera.png` — `Emblem: a black shield with an original pirate skull and crossbones (not any famous logo). File: gremio-calavera.png`
8. `gremio-perla.png` — `Emblem: a violet shield with an open shell holding a pearl. File: gremio-perla.png`
9. `gremio-rayo.png` — `Emblem: a slate shield with a turquoise lightning bolt over storm clouds. File: gremio-rayo.png`
10. `gremio-volcan.png` — `Emblem: a dark rock shield with a small erupting volcano island. File: gremio-volcan.png`

---

## Tanda D — Stickers del chat (12, para lo que viene)

El chat será de **frases y stickers** (sin texto libre). Los stickers son caritas y gestos del farero y de las criaturas.

### Prompt maestro D
```
You are painting STICKERS for the guild chat of a mobile game called "Faro en la Tormenta" (stormy night sea, a lighthouse keeper, cute-scary sea creatures). Each sticker is a small expressive character moment, like messaging-app stickers.

Rules for every image:
- ONE character doing ONE clear expression or gesture, centered, filling about 85% of a square 1024x1024 PNG, with a thick soft white outline around the whole sticker (die-cut sticker look).
- FULLY TRANSPARENT background outside the white outline. No text, no letters, no speech bubbles with words.
- Style: painted, stylized, cute and expressive, readable at 64 pixels wide.

Reply with a short checklist of these rules, then wait for each sticker.
```

### Prompts D
1. `sticker-hola.png` — `The bearded lighthouse keeper in a yellow raincoat waving hello with a big smile. File: sticker-hola.png`
2. `sticker-gracias.png` — `The keeper bowing slightly with a hand on his heart, grateful. File: sticker-gracias.png`
3. `sticker-bien.png` — `The keeper giving a big thumbs up, winking. File: sticker-bien.png`
4. `sticker-ayuda.png` — `The keeper holding a lantern and shouting for help, worried face, small storm cloud above. File: sticker-ayuda.png`
5. `sticker-jaja.png` — `A seagull laughing so hard it falls on its back. File: sticker-jaja.png`
6. `sticker-wow.png` — `A seahorse with huge amazed eyes and open mouth, sparkles. File: sticker-wow.png`
7. `sticker-triste.png` — `A little crab crying a small fountain of tears. File: sticker-triste.png`
8. `sticker-enojo.png` — `A pufferfish puffed up and red with anger. File: sticker-enojo.png`
9. `sticker-fiesta.png` — `A happy jellyfish throwing confetti with its tentacles. File: sticker-fiesta.png`
10. `sticker-jefe.png` — `A tiny cute kraken flexing its tentacles like muscles, proud. File: sticker-jefe.png`
11. `sticker-dormir.png` — `A narwhal sleeping on a small cloud with "Zzz" drawn as bubbles (no letters). File: sticker-dormir.png`
12. `sticker-gg.png` — `The keeper and a small kraken shaking hand and tentacle, good game. File: sticker-gg.png`
