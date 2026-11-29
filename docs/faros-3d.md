# Faro en la Tormenta: faros únicos de la Colección (3D)

Los **5 faros de las Pruebas** (1-5) ya tienen modelo propio. Faltan los **6 faros que se ganan por nivel de farero** (6-11): hoy son el faro clásico recoloreado. El clásico se queda como está (es el modelo base).

| Archivo | Faro | Idea de forma |
|---|---|---|
| `faro-granito.glb` | Faro de granito | Torre baja y ancha de bloques de granito gris, sin franjas, muy sólida. |
| `faro-mercante.glb` | Faro mercante | Torre de ladrillo claro con una grúa y un farol de puerto, cajas y cuerdas. |
| `faro-arsenal.glb` | Faro arsenal | Torre de hierro oscuro con remaches, un cañoncito en la galería y blindaje. |
| `faro-tormenta.glb` | Faro de la tormenta | Torre azul pizarra con pararrayos y un rayo pintado, olas talladas en la base. |
| `faro-abisal.glb` | Faro abisal | Torre violeta oscura con tentáculos de piedra y coral, linterna que brilla azul. |
| `faro-marino.glb` | Faro marino (nivel 2) | Franjas azul marino y blancas, ancla, salvavidas y barandilla de cuerda. |
| `faro-esmeralda.glb` | Faro esmeralda (nivel 4) | Piedra verde con musgo y enredaderas, cristales color esmeralda. |
| `faro-nocturno.glb` | Faro nocturno (nivel 6) | Pizarra casi negra con luna y estrellas plateadas, ventanitas encendidas. |
| `faro-coral.glb` | Faro coral (nivel 9) | Hecho de coral rosa y conchas, estrellas de mar, techo de caracola. |
| `faro-aurora.glb` | Faro aurora (nivel 12) | Torre de hielo pálido con bandas violeta y turquesa, carámbanos y nieve. |
| `faro-solar.glb` | Faro solar (nivel 16) | Arenisca cálida y terracota con un sol tallado y rayos en el remate. |

## Cómo hacerlo

1. Chat nuevo en ChatGPT **por cada faro**.
2. Pega el **prompt maestro** y espera la lista de reglas.
3. Pega el **prompt del faro**.
4. Revisa la imagen de vista previa y el reporte de verificación.
5. Descarga el `.glb` con el nombre indicado y mándame los que tengas en un zip.

> **Importante:** todos los faros tienen que **medir igual** y tener la **luz a la misma altura**, para reemplazar al actual sin mover nada. Las medidas ya van en el prompt maestro.

---

## Prompt maestro

```
You are a careful 3D technical artist. Over this chat you will build ONE stylized lighthouse for a mobile tower-defense game called "Faro en la Tormenta" (a lighthouse keeper defends a stormy night sea against sea monsters). Build it with Python (trimesh + numpy, and PIL for textures), export it as a single binary .glb file, and let me download it.

FOLLOW EVERY RULE BELOW. Before writing code, reply with a short checklist confirming each rule. After exporting, run the verification step and show me its report.

STYLE
- Stylized, hand-painted, chunky, toy-like, like a premium mobile game. Not realistic.
- The camera sees it from ABOVE at about 32 degrees and it is small on screen (about 80 x 220 pixels). So: strong simple silhouette, big readable shapes, saturated colors, clear light/dark contrast between parts.
- Original design only. Do not copy any existing game, film or brand.
- No gold or shiny yellow metal look. Warm light comes only from the lamp.

GEOMETRY AND SIZE (must match exactly so it can replace the current lighthouse)
- glTF axes: +Y is up. Origin (0,0,0) at the bottom center, centered on X and Z. The lowest point touches y = 0.
- The tower stands on a round island, so it needs no rocks or ground. The base is flat.
- Total height: 6.5 units (top of the roof or finial at y = 6.5).
- Main body footprint: fits inside a circle of radius 0.95 around the center (a gallery or decoration may reach radius 1.2, never more).
- The LAMP ROOM (the glass lantern) is centered at y = 5.45, about 1.1 units tall and 0.9 units wide.
- The lamp must face every direction (it is a round lantern, no front or back). The rest of the tower may have a front toward +Z, but keep it nearly symmetric.
- Triangle budget: 3,000 to 8,000 triangles total. Never more than 10,000.
- Closed meshes, all normals pointing OUTWARD, with a NORMAL attribute on every mesh.

PARTS
- Separate meshes, each its own node with a clear English name. Mandatory nodes: Tower, Gallery, Roof, Lamp_Glass, Lamp_Light, Base_Ring. Add others as the prompt says.
- Lamp_Glass is a separate node from Lamp_Light (the glowing core inside it).

MATERIALS (critical)
- At most 8 materials, each with a descriptive English name.
- EVERY material MUST explicitly set pbrMetallicRoughness.metallicFactor. Use 0.0 for stone, wood, paint and glass. Only real iron or brass may go above 0.0, and never above 0.6.
- EVERY material MUST explicitly set roughnessFactor between 0.45 and 0.9.
- The lamp core (Lamp_Light) uses emissiveFactor with warm white-amber (1.0, 0.85, 0.5) and the same color as baseColor.
- Textures, if any, are embedded in the .glb (no external files), 512x512 or 1024x1024 PNG with soft hand-painted variation. Vertex colors are also fine.
- Opaque materials only (alphaMode OPAQUE), except Lamp_Glass which may be slightly translucent honey-colored glass.

DO NOT INCLUDE
- No lights, cameras, ground plane, water, background, text, logos or animations in the file.

VERIFICATION (run after exporting and show me the output)
1. Reload the .glb with trimesh and print: total triangles, bounding box min/max, list of node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor.
2. Confirm: lowest y is 0.0 (within 0.02), highest y is 6.5 (within 0.1), nothing goes beyond radius 1.2 from the center, Lamp_Glass is centered near y = 5.45 (within 0.15), every metallicFactor is explicitly set, triangles are within budget.
3. Render a preview from above-front at 32 degrees elevation on a dark blue background.
If any check fails, fix it and run the verification again before giving me the file.
```

---

## 1. Faro de granito — `faro-granito.glb`

```
Now build the lighthouse "Granite". File name: faro-granito.glb

DESIGN: a short, heavy, fortress-like lighthouse built from big blocks of grey granite. Strong and ancient, weathered by storms. Slightly tapered round tower (wider at the bottom), NO painted stripes.
- Tower: grey granite blocks in visible rows (chunky bevelled block pattern, painted variation between light grey and blue-grey, a few darker stones). 
- Base_Ring: a thick stone ring at the bottom, a little wider than the tower.
- Gallery: a wide stone balcony under the lamp with a low crenellated wall (4 to 6 blocky teeth).
- Roof: a dark slate-grey cone with a small stone ball on top.
- A heavy dark oak door at the bottom front (+Z) with an iron strap, and two tiny arched windows up the tower.
- A little moss (muted green patches) near the base, subtle.
- Palette: granite greys, slate blue-grey, dark oak brown, a touch of moss green. Calm and sturdy.
Extra nodes: Door, Windows, Teeth (the crenellations).
```

## 2. Faro mercante — `faro-mercante.glb`

```
Now build the lighthouse "Merchant". File name: faro-mercante.glb

DESIGN: a friendly harbour-town lighthouse for sea traders. A round tower of light cream and warm sand brick with two wide muted terracotta bands (not bright red, no gold).
- Tower: brick pattern painted in cream and sand, two terracotta bands.
- Base_Ring: wooden dock planks forming a small ring around the base, with two coiled ropes and one barrel on it.
- Gallery: a wooden balcony with a simple railing, a small hanging harbour lantern on the left side (this lantern is a tiny separate node named Harbor_Lantern, with a small emissive teal light).
- Crane: a small wooden crane arm sticking out from the gallery on the right with a rope and hook (node Crane). Keep it inside radius 1.2.
- Roof: a teal-green copper cone with a small weathervane shaped like a little ship.
- Two small wooden crates stacked near the door at the front (+Z), and a round porthole window.
- Palette: cream, sand, terracotta, oak wood, teal-green copper roof, rope beige.
Extra nodes: Crane, Harbor_Lantern, Crates, Rope.
```

## 3. Faro arsenal — `faro-arsenal.glb`

```
Now build the lighthouse "Arsenal". File name: faro-arsenal.glb

DESIGN: an armored war lighthouse made of dark riveted iron plates. Tough and a bit menacing, but still toy-like. No gold; metal is dull graphite and rust-brown.
- Tower: dark graphite iron plates in horizontal rings with visible rivets (rows of small round bumps), one wide rust-orange stripe in the middle (matte painted, not shiny).
- Base_Ring: thick riveted iron skirt with four small angled buttresses.
- Gallery: a wide iron platform with a short wall and a small cannon pointing outward on the front-left (node Cannon, short barrel, iron wheels), plus two cannonballs stacked.
- Roof: a flat dark iron cone with a small steel spike on top and a tiny flag (matte red, node Flag).
- Lamp_Glass protected by thin iron bars (node Lamp_Bars) so the light still shows between them.
- Palette: graphite, dark iron, rust orange, small matte red flag, warm lamp.
Extra nodes: Cannon, Flag, Lamp_Bars, Rivets.
```

## 4. Faro de la tormenta — `faro-tormenta.glb`

```
Now build the lighthouse "Storm". File name: faro-tormenta.glb

DESIGN: a lighthouse that has learned to live inside the thunderstorm. Slate-blue stone tower with a painted pale-cyan lightning bolt running up its side, and carved waves around the base.
- Tower: slate blue stone, slightly tapered, one big zig-zag lightning bolt in pale cyan painted on the front and wrapping around, plus a few lighter streaks like rain.
- Base_Ring: stone carved into curling wave shapes (a ring of 8 to 10 rounded wave crests), pale blue-white tips.
- Gallery: a round balcony with a thin iron railing.
- Roof: a dark blue cone with a tall thin iron lightning rod (node Rod) on top, with a tiny glowing cyan tip (emissive cyan).
- Four small cyan crystal spikes around the roof edge, softly emissive (node Crystals).
- Palette: slate blue, deep navy, pale cyan, white-blue foam, dark iron rod. Cold and electric, but the main lamp light stays warm amber.
Extra nodes: Rod, Crystals, Waves, Bolt.
```

## 5. Faro abisal — `faro-abisal.glb`

```
Now build the lighthouse "Abyssal". File name: faro-abisal.glb

DESIGN: a lighthouse from the deep sea floor, grown from dark violet stone with coral and tentacles climbing it. Mysterious and beautiful, a little creepy but toy-like.
- Tower: dark violet-black stone, smooth and slightly organic (wavy outline), with soft pale-blue bioluminescent spots (small emissive dots) scattered up the sides.
- Base_Ring: a ring of coral branches and rounded shells in deep purple and magenta.
- Tentacles: three thick stone tentacles spiral up the tower and curl around the gallery (node Tentacles, rounded tips, no suckers needed).
- Gallery: a rough shell-like balcony with a few barnacle bumps.
- Roof: a spiral shell shaped cone (like a nautilus tip) in dark purple with a pale-pink edge.
- Lamp_Light is the ONLY warm part; add a faint cyan emissive ring under the lamp (node Glow_Ring).
- Palette: violet-black, deep purple, magenta coral, pale cyan glow dots, pale pink shell edge.
Extra nodes: Tentacles, Coral, Glow_Ring, Spots.
```


## 6. Faro marino — `faro-marino.glb`

```
Now build the lighthouse "Mariner". File name: faro-marino.glb

DESIGN: a proud navy lighthouse for sailors. Classic round tapered tower with wide alternating stripes of deep navy blue and clean white (4 navy, 4 white).
- Tower: navy and white painted stripes with a little hand-painted wear; a big white anchor emblem painted on one navy stripe at the front (+Z), and two round portholes.
- Base_Ring: a low white stone ring with a thick coiled rope lying around it.
- Gallery: a balcony whose railing is made of rope strung between short white posts; a red-and-white life ring hanging on the front of the railing (separate node Life_Ring).
- Roof: a navy blue cone with a small white star-shaped finial.
- Palette: deep navy (#1f3d78), clean white, rope beige, a touch of soft red only on the life ring.
Extra nodes: Anchor, Life_Ring, Rope.
```

## 7. Faro esmeralda — `faro-esmeralda.glb`

```
Now build the lighthouse "Emerald". File name: faro-esmeralda.glb

DESIGN: an old lighthouse that nature has reclaimed. Round tower of pale sea-green stone, overgrown and friendly.
- Tower: mossy green-grey stone blocks; thick ivy vines climb in two spirals around the tower (separate node Vines, chunky leaves, darker emerald green).
- Base_Ring: a stone ring with small round bushes and a few ferns around it.
- Gallery: stone balcony with moss on top and a few hanging vine strands.
- Lamp_Glass: tinted pale emerald green glass (still warm light inside).
- Roof: a rounded dome of dark green copper with patina, topped with a small leaf-shaped finial.
- Palette: sea-green stone, emerald (#2fae73), moss green, dark green copper. No gold.
Extra nodes: Vines, Bushes.
```

## 8. Faro nocturno — `faro-nocturno.glb`

```
Now build the lighthouse "Nocturne". File name: faro-nocturno.glb

DESIGN: a night-watch lighthouse that blends into the dark sky. Slim round tower of almost-black blue slate, elegant and calm, so the warm lamp stands out strongly.
- Tower: dark blue-black slate (#1c2333) with soft silver-grey painted details: a crescent moon and small stars scattered around the tower. Three tiny square windows with a warm lit glow (small emissive amber, separate node Windows).
- Base_Ring: dark stone ring with a few small silver-blue crystals.
- Gallery: thin dark iron railing (matte, metallic at most 0.5) with little star-shaped ornaments on the posts.
- Roof: a tall pointed dark cone with a crescent-moon weathervane on top (node Moon_Vane).
- Palette: blue-black slate, cool silver-grey, a little pale moon-white; warm light only from the lamp and windows.
Extra nodes: Windows, Moon_Vane, Stars.
```

## 9. Faro coral — `faro-coral.glb`

```
Now build the lighthouse "Coral". File name: faro-coral.glb

DESIGN: a lighthouse grown from a living reef, as if built by the sea itself. Round slightly wavy tower made of soft pink coral rock.
- Tower: pink and peach coral texture (bumpy, porous, soft rounded forms), with two bands of small white and cream seashells pressed into the wall.
- Base_Ring: a ring of branching coral (pink, orange and a little purple) with two orange starfish and a few round pearls.
- Gallery: a balcony made of curved shell shapes, like a fan scallop.
- Roof: a spiral conch shell (cream with pink inside) used as the roof, pointing up.
- Palette: coral pink (#ff7f9e), peach, cream shell, orange starfish, a touch of lilac. No gold.
Extra nodes: Shells, Starfish, Coral_Branches.
```

## 10. Faro aurora — `faro-aurora.glb`

```
Now build the lighthouse "Aurora". File name: faro-aurora.glb

DESIGN: a lighthouse from the frozen north, under the northern lights. Round tower of pale icy white stone with soft painted bands of violet and turquoise, like an aurora wrapping around it.
- Tower: frosty white stone with two flowing wavy bands painted in violet (#8a5cff) fading to turquoise (#3fd7c4).
- Base_Ring: a ring of packed snow and a few chunky ice crystals.
- Gallery: stone balcony with a layer of snow on top and short icicles hanging below (node Icicles).
- Roof: a pointed roof with a cap of snow, and a small six-pointed ice-crystal finial (slightly translucent is fine only on the crystal, otherwise opaque).
- Palette: snow white, pale ice blue, violet, turquoise.
Extra nodes: Icicles, Snow, Crystal.
```

## 11. Faro solar — `faro-solar.glb`

```
Now build the lighthouse "Solar". File name: faro-solar.glb

DESIGN: a warm desert-coast lighthouse dedicated to the sun. Round tower of warm sandstone with terracotta bands.
- Tower: sandstone blocks (warm beige and light ochre) with two terracotta bands; a big round sun disc with carved rays at the front (+Z), painted in warm amber-orange matte paint (NOT shiny gold metal; metallicFactor 0.0).
- Base_Ring: sandstone steps with two small clay pots.
- Gallery: sandstone balcony with a carved zig-zag pattern.
- Roof: a terracotta dome topped with a sunburst finial of short flat rays (matte amber-orange, metallic 0.0).
- Palette: sandstone, ochre, terracotta (#c8643c), amber-orange (#ffb347) paint. No gold or shiny yellow metal.
Extra nodes: Sun_Disc, Sunburst, Pots.
```

---

## Cómo los integro yo

Cuando me mandes los `.glb`: los coloco en `assets/models/`, los convierto en sprites con el mismo tamaño y ancla de luz que el faro actual (`faro-solo.glb`), y cada faro de la Colección usa su sprite propio en vez del recoloreado. El juego toma solo cualquier `faro-<id>.webp` horneado (no hay que tocar código): `python3 tools/glb-sprite/bake-faros.py` con `ONLY=marino,coral` para hornear solo los nuevos.
