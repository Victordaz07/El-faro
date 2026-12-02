# Faro en la Tormenta: todo el arte que falta para la beta

Son **29 imágenes** en dos chats de ChatGPT:

- **Chat 1:** 28 íconos (2 reliquias, 3 clases de criatura de la Costa y 23 íconos de interfaz que hoy son emoji).
- **Chat 2:** 1 retrato del Bestiario (el Capitán pirata).

El mega barco sin armas no hace falta pedirlo: lo saco yo del modelo que ya tenemos.

## Cómo hacerlo

1. Abre un chat nuevo, pega el **prompt maestro** de ese chat y espera su lista de reglas.
2. Pega los prompts uno por uno. Si empieza a perder el estilo, abre otro chat y vuelve a pegar el maestro.
3. Descarga cada imagen con su **nombre exacto** (va al principio de cada prompt).
4. Si sale con fondo en el chat 1, pide: *"same image, fully transparent background, PNG"*.
5. Mándame todo en un zip, aunque sea por tandas. Yo los recorto, los convierto a WebP y los conecto. Lo que no llegue sigue con el emoji.

---

# Chat 1: íconos (28)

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

---

## A. Reliquias legendarias del Arsenal (2)

Se ganan con logros y se ven en el Arsenal a 36-56 px. Pueden tener su propio brillo mágico por dentro.

**1. `gear-linterna.png` — Linterna del guardián** (premio por conseguir los 12 faros)
```
Asset: gear-linterna.png - a legendary keeper's lantern: an old hexagonal storm lantern of dark brass-dark metal with a ring handle on top, thick glass panes, and inside it a tiny glowing lighthouse lens that throws a warm beam (#ffe9a8) out of one side. Small turquoise runes engraved on the metal frame glow faintly. A short worn rope wrapped around the handle. It must feel ancient, precious and powerful, with a strong inner light.
```

**2. `gear-corona.png` — Corona de las mareas** (premio por vencer a los 5 jefes de mundo)
```
Asset: gear-corona.png - a legendary crown of the tides: a crown shaped like frozen breaking waves, made of deep turquoise sea glass and white foam-like crests, set on a band of dark weathered coral and brass-dark metal. Five small gems along the front, each a different tiny element (a red ember, an ice crystal, a pearl, a purple abyss stone, a green spark). A few droplets of water float around it. Majestic and magical, with a soft inner turquoise glow. Not shiny gold.
```

---

## B. Clases de criatura de la Costa (3)

Salen en el aviso «Próxima oleada» de la Costa, de 20 a 28 px, junto al nombre de la clase. Tienen que distinguirse entre sí por forma y color.

**3. `kind-blindados.png` — Blindados** (los vence el cañón)
```
Asset: kind-blindados.png - ARMORED: a thick round shield made of a crab-shell-like armor plate with heavy dark-iron rim and big rivets, a small dent in the middle, cool steel-grey and blue tones (#c9d2e0). Very solid and heavy silhouette.
```

**4. `kind-rapidos.png` — Rápidos** (los vence la ballesta)
```
Asset: kind-rapidos.png - FAST: a sleek light-blue fish fin / arrowhead shape swooshing forward with three bold speed streaks of sea spray behind it, bright cyan tones (#8fe9ff). Dynamic, leaning forward, clearly about speed.
```

**5. `kind-enjambre.png` — Enjambre** (los vencen el mortero y la luz)
```
Asset: kind-enjambre.png - SWARM: a tight cluster of five small round orange fish (#ffb35c) packed together like a ball, each with a big dark eye, plus a few bubbles. Reads as "many small ones together".
```

---

## C. Íconos de interfaz (23)

Hoy son emoji y cambian de dibujo según el teléfono. Van junto a textos, de 20 a 32 px: formas grandes y simples.

**Estado y premios**

**6. `ic-candado.png` — Candado** (niveles, mundos y modos bloqueados)
```
Asset: ic-candado.png - a chunky closed padlock of dark weathered iron with a thick round shackle and a big keyhole, a touch of turquoise rim light. Simple, heavy, very readable at 20 pixels.
```

**7. `ic-regalo.png` — Regalo** (premio diario y cofre del faro)
```
Asset: ic-regalo.png - a small wooden gift chest tied with a thick turquoise ribbon and a big bow on top, the lid slightly open with a warm glow (#ffe9a8) and two pearls peeking out.
```

**8. `ic-trofeo.png` — Trofeo** (logro conseguido)
```
Asset: ic-trofeo.png - a stout trophy cup made of brass-dark metal and turquoise sea glass, two round handles, a small lighthouse emblem on the front, a soft sparkle on the rim.
```

**9. `ic-medalla.png` — Medalla de título** (títulos de los logros)
```
Asset: ic-medalla.png - a round medal hanging from a short turquoise and navy striped ribbon, the medal of brass-dark metal with a small star in the middle.
```

**10. `ic-espadas.png` — Espadas cruzadas** (equipo conseguido y criaturas hundidas)
```
Asset: ic-espadas.png - two crossed pirate cutlasses with dark-iron blades and wrapped wooden grips, a small round guard on each. Bold X silhouette.
```

**11. `ic-mapa.png` — Mapa** (mundo nuevo desbloqueado)
```
Asset: ic-mapa.png - a small rolled-open sea chart of old parchment with a dotted route ending in a red X and a tiny turquoise island. Edges slightly curled.
```

**Partida**

**12. `ic-objetivo.png` — Objetivo** (misiones listas y meta de las Pruebas)
```
Asset: ic-objetivo.png - a round target of three concentric rings (turquoise, white, red center) on a wooden disk, with one harpoon stuck in the bullseye.
```

**13. `ic-calavera.png` — Calavera** (la próxima oleada trae jefe)
```
Asset: ic-calavera.png - a chunky cartoon pirate skull, bone white with big dark eye sockets glowing faint red, a cracked forehead and a small red bandana. Menacing but not gory.
```

**14. `ic-corona.png` — Corona** (nivel del jefe en el mapa)
```
Asset: ic-corona.png - a small simple crown of dark brass-dark metal with three tall points, each tipped with a red gem. Bold, flat-topped silhouette that reads at 18 pixels.
```

**15. `ic-ancla.png` — Ancla** (se acerca el barco de la Escolta)
```
Asset: ic-ancla.png - a chunky ship anchor of dark iron with a ring at the top and a short wet rope looped through it.
```

**16. `ic-caja.png` — Caja de suministros** (entrega de la Escolta)
```
Asset: ic-caja.png - a wooden supply crate with rope handles, the lid slightly lifted, a bread loaf, a little sack and a small oil can peeking out.
```

**17. `ic-dedo.png` — Toque** (premio de cargas de toque)
```
Asset: ic-dedo.png - a cartoon hand with the index finger pointing down and tapping, a small turquoise ripple ring under the fingertip like touching water. Friendly, no realistic skin detail.
```

**Resumen de la pausa**

**18. `ic-ola.png` — Oleada**
```
Asset: ic-ola.png - a single stylized curling sea wave in deep teal and turquoise with a white foam crest, like a small sculpted wave.
```
(Las perlas y el coral ya tienen ícono: `perla.webp` y `coral.webp`. Las hundidas usan `ic-espadas`.)

**Ficha del Bestiario**

**19. `ic-libro.png` — Qué es**
```
Asset: ic-libro.png - an old leather-bound book lying half open, dark blue cover with brass-dark corners and a small fish emblem, pages slightly yellowed.
```

**20. `ic-rayo.png` — Su poder**
```
Asset: ic-rayo.png - a bold zigzag lightning bolt made of glowing yellow-orange energy (#ffc85a) with a hot white core and a few sparks.
```

**21. `ic-corazon-roto.png` — Su debilidad**
```
Asset: ic-corazon-roto.png - a chunky red heart split by a jagged crack down the middle, the two halves slightly apart, a tiny crack glow.
```
(«Qué le afecta» usa `ic-objetivo`.)

**Ranking**

**22. `ic-oro.png` — Primer lugar**
```
Asset: ic-oro.png - a round first-place medal of polished gold with a raised number-free star in the center, hanging from a short red ribbon. Gold is allowed for this one.
```

**23. `ic-plata.png` — Segundo lugar**
```
Asset: ic-plata.png - the same medal as the gold one, but polished silver with a short blue ribbon. Same shape and size.
```

**24. `ic-bronce.png` — Tercer lugar**
```
Asset: ic-bronce.png - the same medal as the gold one, but warm bronze with a short green ribbon. Same shape and size.
```

**Lo que fabrica cada modo (tarjetas de Modos)**

**25. `ic-brujula.png` — Reliquias (Travesía)**
```
Asset: ic-brujula.png - an old brass-dark compass with a turquoise glass face and a red-and-white needle, a short leather strap.
```

**26. `ic-timon.png` — Herramientas (Asedio)**
```
Asset: ic-timon.png - a small ship's wheel of dark wood with eight handles, a wrench and a hammer crossed behind it.
```

**27. `ic-provisiones.png` — Provisiones (Escolta)**
```
Asset: ic-provisiones.png - a small burlap sack tied with rope next to a little barrel and a loaf of bread, grouped tightly as one compact object.
```

**28. `ic-plano.png` — Planos (Costa)**
```
Asset: ic-plano.png - a rolled blueprint scroll, half open, showing a white line drawing of a cannon on blue paper, tied with a red string.
```

---

# Chat 2: retrato del Bestiario (1)

Mismo estilo que los otros 30 retratos del Bestiario. Este **sí lleva fondo**.

## Prompt maestro

```
Style guide for a series of creature portraits for a mobile game bestiary: hand-painted stylized 3D look, rich saturated colors, soft rim light, glossy highlights, slightly exaggerated cartoon proportions, expressive eyes with a hint of menace. The creature fills ~80 % of a square canvas, three-quarter view, centered, on a plain deep navy radial background (#16345a center to #07142a edge), no text, no frame, no watermark, no other creatures. Consistent with the previous portraits: seahorse, starfish, lobster, lionfish, narwhal, pirate sloop. 1024x1024.
```

**29. `enemigo-capitan.png` — Galeón del Capitán** (jefe del Asedio pirata)
```
The pirate captain's galleon: a big, intimidating three-masted galleon in three-quarter bow view, very dark hull (#2A1D14) with a carved beak at the bow and a tall raised stern castle, three large dark sails (#1B1B22), the center sail with a big off-white skull emblem, a long red pennant flying from the stern, two warm orange lanterns glowing on the stern, three cannons per side with glowing muzzles, sea spray and foam at the bow. Clearly bigger and more dangerous than a normal pirate sloop. The ship fills the canvas.
```

---

## Al recibirlos

- Chat 1 → `assets/art/arsenal/gear-*.webp` (128 px), `assets/art/ui/kind-*.webp` e `ic-*.webp` (64 px).
- Chat 2 → `assets/art/catalogo/enemigo-capitan.webp` (512 px).
- Los originales van a `assets/art/originales/`, y luego paso todo también a la app nativa.
