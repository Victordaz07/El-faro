# Faro en la Tormenta: FARO DE LA TRAVESÍA en 3D (islote + muelle de provisiones)

Hoy, a mitad de la Ruta de entrega, aparece un dibujo plano y pequeño del faro (`faro-vuelta`), sin muelle: el barco se para en el agua frente a la escalera. Este modelo lo reemplaza con la calidad del galeón: un islote con su faro y un **muelle de provisiones** que baja hacia la cámara, donde el barco atraca, descarga y da media vuelta.

Archivo: `faro-travesia.glb`. Pégalo en un chat nuevo de ChatGPT, igual que el del galeón.

Lo importante para el juego:
- **Marcadores** (esferas magenta que el juego oculta y solo usa por su posición): dónde se detiene la proa del barco (`Berth`), dónde se apilan las cajas que descarga (`Supply_Drop`), el centro de la linterna (`Lamp`) y el borde del islote para los choques (`Shore_*`).
- **El muelle va hacia +Z** (hacia la cámara): el barco llega desde abajo de la pantalla, subiendo.
- Piezas aparte para animar: la lente que gira, la bandera, el farol del muelle y las olas que rompen en las rocas.

```
You are a meticulous senior 3D technical artist. Build ONE highly detailed stylized game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile game: at night, on a stormy sea, the player sails a small cargo ship from a harbor to a lonely lighthouse, docks at its pier to deliver supplies, turns around and sails back.

This must be the MOST DETAILED and polished asset you can make. Take your time, work part by part, and do NOT simplify shapes into plain boxes or cylinders: bevel edges, add stone blocks, mortar lines, planks, rivets, ropes, moss and carved details. Before coding, reply with a short checklist confirming every rule below. After exporting, run the verification and show the report and the preview images.

ASSET: "Faro de la Travesía" (lighthouse islet with a supply pier, static landmark). File name: faro-travesia.glb

HOW IT IS SEEN IN THE GAME (very important)
- Camera looks DOWN at about 32 degrees from above, always from the FRONT (+Z side). The asset never rotates in the game; it is drawn about 260-320 px wide on a phone, so the front half matters most.
- The player's ship comes from the bottom of the screen (from +Z, sailing toward -Z), stops with its bow at the end of the pier, unloads crates onto the pier, turns around in place and leaves back toward +Z.
- The player's ship is about 0.24 long and 0.09 wide in this model's units: the pier and the open water around its end must fit that boat comfortably.

STYLE
- Stylized, hand-painted, chunky, toy-like but rich in detail, a bit weathered and stormy. Original design: nothing copied from any game, film or brand.
- Strong silhouette, saturated colors, clear light/dark contrast. Smallest detail no thinner than 1% of the islet width.
- Think "premium mobile game hero asset": layered rocks, visible stone courses, iron bands, wet highlights, warm glowing windows and lanterns against the dark blue night.

SHAPE AND DETAILS
- Islet: a rough, irregular rocky island about 1.0 wide (X) and 0.8 deep (Z), centered at the origin, built from big chunky faceted boulders (dark wet slate with lighter tops), patches of green moss and grass on top, seaweed and barnacles at the waterline, a few tide pools, two small seagull nests. The shoreline must be clearly readable from above.
- Lighthouse tower: on the back half of the islet (around z = -0.12), a tall tapered round stone tower, total height (from y = 0 to the top of the roof) about 1.15. White plaster with three thick red bands, visible stone courses and mortar lines, a stone base ring with a heavy wooden door facing +Z, small arched windows glowing warm yellow spiralling up, an iron gallery balcony with railings near the top, a glass lantern room with a big glowing lens inside, a red domed copper roof with a weather vane and a ball finial.
- Keeper's cottage: a small stone cottage with a slate roof and chimney attached at one side of the tower base (toward -X), one glowing window, a water barrel and a woodpile.
- Stairs and path: carved stone steps going from the door of the tower down the front of the islet to the start of the pier, with a rope handrail on posts and two small lantern posts.
- SUPPLY PIER: a sturdy wooden pier starting at the front edge of the islet and going straight toward +Z, about 0.14 wide and 0.42 long, raised about 0.05 above the water on thick round pilings with iron bands. Plank pattern with gaps and nails, side rails along the first half, two big mooring bollards with rope at the end, a crane (small wooden cargo boom with a pulley and hanging hook and rope) near the end on the -X side, a lantern on a tall pole at the end on the +X side, a hand cart, a few crates, barrels and sacks near the islet end (keep the END of the pier free: that is where the delivered crates will appear), a tire/rope fender hanging on each pile at the end.
- Berth: the water in front of the pier end (toward +Z) is the berth. Keep it EMPTY: no rocks, no posts, no boats within 0.2 of the pier end.
- Breaking waves: a separate node of white foam rings hugging the rocks at the waterline (thin flat shapes slightly above y = 0) so the game can animate them.

PARTS (separate nodes, exact English names, pivot at the joint)
Islet, Rocks_Front, Moss, Tower, Tower_Windows (glowing), Gallery, Lantern_Room, Lens (glowing, pivot at the center of the lens so it can spin around Y), Roof, Weather_Vane, Door, Cottage, Cottage_Window (glowing), Stairs, Path_Lanterns (glowing), Pier, Pier_Pilings, Bollards, Crane, Crane_Hook (pivot at the top of the rope), Pier_Lantern (glowing), Cargo, Flag (a small pennant on the gallery, pivot at the pole), Foam, Seabirds (two small seagulls standing on the rocks).

MARKERS (positions only; the game hides them)
Tiny spheres (radius 0.006, 8 segments) as their own nodes, with their own material named "Marker" (pure magenta #FF00FF, metallic 0, roughness 1):
- Berth: at water level (y = 0.02), on the pier's center line, exactly 0.02 in front (+Z) of the pier end. The ship's bow stops here.
- Supply_Drop: on top of the pier planks, centered, 0.06 from the pier end. The delivered crates appear here.
- Lamp: the center of the glowing lens.
- Door: on the ground in front of the tower door.
- Shore_N, Shore_S, Shore_E, Shore_W, Shore_NE, Shore_NW, Shore_SE, Shore_SW: eight points at water level (y = 0.02) on the islet's shoreline in those directions (S = +Z front, N = -Z back, E = +X, W = -X). The game uses them as the solid outline the ship cannot cross.
Also print and save a JSON file faro-travesia-markers.json with the [x, y, z] position of every marker, and give it to me for download together with the .glb.

COLORS
Rocks dark slate #3A4250 with lighter tops #6B7585 and wet dark edges #262B34; moss #4F7A3A and grass #6E9A45; seaweed #2F5A3E; barnacles #C9C2B0; tower plaster #EFE6D2 with red bands #C0392B and stone courses #CFC4AE; mortar #9C927F; door and wood #6B4A2C; iron #22262E; glass #9FD8E8 (slightly emissive); lens and windows warm yellow #FFE27A (emissive); roof copper red #9E2F25 with gold finial #E0B252; cottage stone #8C8577 with slate roof #3D4552; pier planks #8A6A44 with darker gaps #4A3826, pilings #5B4128 with iron bands #22262E; ropes #D8C9A0; crates #C49A5C; barrels #7A5230; foam #F2F8FF; seagulls white #F4F4F0 with grey wings #9AA3AE.

GEOMETRY
- glTF axes: +Y up, front toward +Z (the pier points to +Z). Origin at the center of the islet at water level: the waterline is y = 0, nothing below y = -0.02 (model only what is above the water), centered on X; the islet's center at z = 0.
- Islet about 1.0 wide; the whole asset (islet + pier) about 1.0 by 1.25 from above; tower top about y = 1.15.
- Triangles: 25,000 to 40,000 total, never more than 45,000. Spend them where they show from the front and from above: rocks, tower, lantern room, stairs and pier.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts, flat on stones, planks and boxes).

MATERIALS AND TEXTURES (critical)
- At most 12 materials (plus Marker), descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for stone, wood, cloth and rope; metal up to 0.35) and roughnessFactor between 0.45 and 0.9.
- Use embedded hand-painted textures (PNG, 1024 x 1024) with UV mapping: stone blocks and cracks on rocks and tower, plaster with subtle stains, wood grain and plank seams on the pier, rust on iron. Soft painterly look, no photo textures. Vertex colors may add ambient-occlusion darkening in crevices.
- Glowing parts use emissiveFactor with their glow color (and the same baseColor).
- Opaque only (alphaMode OPAQUE), no transparency (the lantern glass is opaque light glass).

DO NOT INCLUDE: lights, cameras, water plane, background, text, animations, boats or people.

VERIFICATION (run after exporting, show the output)
1. Reload the .glb with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor and whether it has a texture.
2. Confirm: nothing below y = -0.02, islet width about 1.0, tower top about 1.15, every metallicFactor explicitly set, triangles within budget, all part nodes and all 13 markers exist, Berth is in front (+Z) of the pier end and at least 0.2 away from any rock, and the 8 Shore markers lie on the shoreline.
3. Render 4 previews on a dark blue background: (a) from the front, above at 32 degrees (the game view), (b) the same view with a small red dot over every marker and a simple grey boat shape 0.24 x 0.09 placed with its bow on Berth pointing to -Z, (c) from the right side, (d) straight from the top.
If any check fails, fix it and re-run before giving me the files.

Reply now only with the checklist, then build the asset.
```

## Estado (3 dic): integrado
Llegó `Faro-de-la-Travesia` (39.492 triángulos, 13 marcadores + `Pier_End`, todas las pruebas en PASS). Modelo en `assets/models/faro-travesia.glb`, vistas y reporte en `assets/art/originales/faro-travesia/`. Horneado con `ONLY=faro-travesia python3 tools/glb-sprite/bake-barcos.py` (1024 px, 1 vista, 4 cuadros; `ANIM['faro-travesia']` gira el modelo de frente, oculta `Markers` y anima lente, bandera, gancho y espuma). Marcadores copiados en `TVF` (game.ts), escala 250 px por unidad.

## Cómo lo usamos en el juego
- Se hornea una sola vista de frente, a 768-1024 px, con unos cuadros para la lente que gira, la bandera, el farol del muelle y la espuma (los marcadores se ocultan).
- `drawTvFaro` (render.ts) dibuja esa hoja en lugar de `faro-vuelta`, más grande que hoy.
- El barco atraca con la proa en `Berth`, las cajas aparecen en `Supply_Drop` y la luz del farol sale de `Lamp`. Los puntos `Shore_*` forman el contorno sólido, en lugar del círculo de `ROUTE.lhR`. Esto reemplaza `ROUTE.lhDock`.
