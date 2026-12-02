# Faro en la Tormenta: arte que falta (segunda tanda)

Son **9 imágenes**: las 8 que llegaron como provisionales y el retrato del Capitán. Las demás ya están en el juego.

**Qué tienen que corregir respecto a la entrega anterior:**
- Los íconos tienen que venir **pintados en 3D**, con el mismo acabado que el candado, el regalo o la brújula. No sirven bocetos planos de vector.
- La calavera va **sin espadas** (las espadas ya son otro ícono).
- El plano lleva su **cordón rojo**.
- El Capitán tiene que ser un **retrato pintado**, no el render del modelo.

## Cómo hacerlo

1. Abre un chat nuevo y pega el **prompt maestro**.
2. Para que salgan con el mismo estilo, sube junto con el maestro 2 o 3 de los íconos que ya quedaron bien (`ic-candado`, `ic-regalo`, `ic-brujula`) y escribe: *"Match the style, lighting and finish of these reference icons exactly."*
3. Pega los prompts uno por uno y descarga cada imagen con su **nombre exacto**.
4. Si sale con fondo, pide: *"same image, fully transparent background, PNG"*.

---

# Chat 1: íconos (8)

## Prompt maestro

```
You are creating 3D game icons for a mobile tower-defense game called "Faro en la Tormenta" (a lighthouse keeper defending a stormy night sea against sea monsters and pirates). Some of them will be shown VERY small (20-32 pixels, next to text), others at 48-64 pixels, so every icon must read instantly with one bold, simple silhouette.

Rules for every image:
- ONE single 3D object, centered, filling about 80% of the canvas, with empty margin on every side.
- Square 1024x1024 PNG with a FULLY TRANSPARENT background. No circle, no badge, no frame, no button shape, no ground, no floor shadow, no text, no letters, no numbers.
- Style: stylized, chunky, premium mobile-game 3D (soft clay/toy look with crisp bevels and hand-painted texture detail), slightly exaggerated proportions, same family as high-end casual game loot and menu icons.
- Small icons: few big shapes, thick parts, no thin lines or tiny details that disappear at 24 pixels.
- Lighting: soft key light from the top-left, a cool turquoise rim light (#3fd7c4) around the silhouette, a little warm lamp glow (#ffe9a8) where something is lit. High contrast on a dark navy background.
- Camera: slight 3/4 view from a bit above, object tilted a little toward the viewer.
- Game palette: deep navy night sea, turquoise (#3fd7c4), warm lamp light (#ffe9a8), weathered wood, wet stone, brass-dark metal, rope. Do NOT use shiny gold, except where a prompt asks for gold, silver or bronze.
- Keep all effects tight around the object; nothing touches the image edges.
- All icons in this chat belong to ONE consistent set: same lighting, same material feel, same level of detail.

Reply first with a short checklist of these rules, then wait for each icon description.
```

**1. `ic-calavera.png` — Calavera** (aviso de oleada con jefe)
```
Asset: ic-calavera.png - a chunky cartoon pirate skull ALONE (no swords, no crossbones behind it), bone white with big dark eye sockets glowing faint red, a cracked forehead and a small red bandana tied on top. Painted 3D finish like the reference icons. Menacing but not gory.
```

**2. `ic-corona.png` — Corona** (nivel del jefe en el mapa)
```
Asset: ic-corona.png - a small chunky crown of dark brass-dark metal with three tall rounded points, each tipped with a glossy red gem, a band of tiny rivets and a soft turquoise rim light. Painted 3D finish like the reference icons, bold flat-topped silhouette that reads at 18 pixels. Not a flat vector drawing.
```

**3. `ic-caja.png` — Caja de suministros** (entrega de la Escolta)
```
Asset: ic-caja.png - a sturdy wooden supply crate with iron corner brackets and rope handles, the lid slightly lifted and leaning, a crusty bread loaf, a small burlap sack and a little oil can peeking out. Painted 3D finish like the reference icons, warm wood tones.
```

**4. `ic-rayo.png` — Su poder** (ficha del Bestiario)
```
Asset: ic-rayo.png - a thick, chunky zigzag lightning bolt made of glowing yellow-orange energy (#ffc85a) with a hot white core, a soft orange outer glow and a few small sparks around it. Sculpted, glossy 3D look like the reference icons, not a flat vector shape.
```

**5. `ic-corazon-roto.png` — Su debilidad** (ficha del Bestiario)
```
Asset: ic-corazon-roto.png - a chunky glossy red heart split by a jagged crack down the middle, the two halves pulled slightly apart and tilted, a faint warm glow inside the crack. Sculpted 3D look with soft highlights like the reference icons, not a flat vector shape.
```

**6. `ic-timon.png` — Herramientas** (lo que fabrica el Asedio)
```
Asset: ic-timon.png - a small ship's wheel of dark polished wood with eight round handles and a brass-dark hub, with a wrench and a hammer crossed behind it as one compact object. Painted 3D finish like the reference icons.
```

**7. `ic-provisiones.png` — Provisiones** (lo que fabrica la Escolta)
```
Asset: ic-provisiones.png - a small tied burlap sack leaning against a little wooden barrel with iron hoops, and a crusty loaf of bread in front, grouped tightly as one compact object. Painted 3D finish like the reference icons, not a flat vector drawing.
```

**8. `ic-plano.png` — Planos** (lo que fabrica la Costa)
```
Asset: ic-plano.png - a rolled blueprint scroll, half open, showing a white line drawing of a cannon on deep blue paper, the rolled part tied with a thin red string with a small bow. Painted 3D finish like the reference icons.
```

---

# Chat 2: retrato del Bestiario (1)

Este **sí lleva fondo**. Si puedes, sube como referencia un retrato que ya esté en el juego (por ejemplo `enemigo-pirata`) y pide el mismo estilo.

## Prompt maestro

```
Style guide for a series of creature portraits for a mobile game bestiary: hand-painted stylized 3D look, rich saturated colors, soft rim light, glossy highlights, slightly exaggerated cartoon proportions, expressive eyes with a hint of menace. The creature fills ~80 % of a square canvas, three-quarter view, centered, on a plain deep navy radial background (#16345a center to #07142a edge), no text, no frame, no watermark, no other creatures. Consistent with the previous portraits: seahorse, starfish, lobster, lionfish, narwhal, pirate sloop. 1024x1024.
```

**9. `enemigo-capitan.png` — Galeón del Capitán** (jefe del Asedio pirata)
```
The pirate captain's galleon: a big, intimidating three-masted galleon in three-quarter bow view, very dark hull (#2A1D14) with a carved beak at the bow and a tall raised stern castle, three large dark sails (#1B1B22), the center sail with a big off-white skull emblem, a long red pennant flying from the stern, two warm orange lanterns glowing on the stern, three cannons per side with glowing muzzles, sea spray and foam at the bow. Clearly bigger and more dangerous than a normal pirate sloop. The ship fills the canvas.
```

---

Mándamelos en un zip con los mismos nombres. Entran solos al juego: no hay que tocar código.
