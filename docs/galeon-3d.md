# Faro en la Tormenta: GALEÓN PIRATA de la Travesía (modelo nuevo, muy detallado)

El galeón invencible que cruza la pantalla en la **Ruta de entrega**: arriba de izquierda a derecha en la ida y abajo de derecha a izquierda en la vuelta, **de costado**, y dispara andanadas por el costado que mira al barco del jugador. Hoy se usa el barco del capitán (poco detalle y sin portas reales). Este modelo lo reemplaza.

Archivo: `barco-galeon.glb`. Pégalo en un chat nuevo de ChatGPT (este prompt ya trae todas las reglas).

Lo importante para el juego:
- **Portas de verdad en los dos costados** (6 por lado) con su cañón asomando, y un **marcador de boca** por cañón (`Muzzle_P1…P6`, `Muzzle_S1…S6`). Con esos puntos el fogonazo, el humo y la bala salen exactamente de cada cañón, desde la vista que toque.
- Tapas de porta y cañones como piezas aparte para animar: las tapas se abren, los cañones asoman y retroceden al disparar.
- Mucho detalle visible desde arriba (cubierta, velas, jarcias, castillo de popa con ventanales iluminados).

```
You are a meticulous senior 3D technical artist. Build ONE highly detailed stylized game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile game: at night, on a stormy sea, the player sails a small cargo ship from a harbor to a lighthouse and back while a huge pirate galleon crosses the screen and fires broadsides at the player.

This must be the MOST DETAILED and polished asset you can make. Take your time, work part by part, and do NOT simplify shapes into plain boxes or cylinders: bevel edges, add trims, planks, rivets, ropes and carved details. Before coding, reply with a short checklist confirming every rule below. After exporting, run the verification and show the report and the preview images.

ASSET: "Galeón Pirata" (giant pirate galleon, invincible obstacle). File name: barco-galeon.glb

HOW IT IS SEEN IN THE GAME (very important)
- Camera looks DOWN at about 32 degrees from above. The ship is rendered into 16 directions; most of the time it is seen SIDE-ON (broadside), sliding slowly left or right across the screen, about 160-220 px long on a phone.
- It fires from its SIDES (broadsides), sometimes from the side facing the camera and sometimes from the far side. So BOTH sides need clearly visible gun ports with cannon muzzles, and the deck must read well from above.
- The game will put a muzzle flash, smoke and a cannonball exactly at each cannon mouth using marker objects (see MUZZLE MARKERS). Their positions must be precise.

STYLE
- Stylized, hand-painted, chunky, toy-like but rich in detail, menacing, a bit weathered. Original design: nothing copied from any game, film or brand.
- Strong silhouette, saturated colors, clear light/dark contrast. Smallest detail no thinner than 1% of the ship length.
- Think "premium mobile game hero asset": layered trims, visible plank lines, iron bands, carved wood, ropes with thickness, lanterns that glow.

SHAPE AND DETAILS (bow points +Z; three-masted galleon)
- Hull: long, curved, tumblehome sides (narrower at the top rail than at the waterline), clear sheer line rising toward bow and stern. Horizontal plank strakes with visible seams, two contrasting wale bands along each side, gold-brown trim along the rail, iron rivets/bolts along the wales.
- GUN DECK: 6 square gun ports per side in one straight row along the middle of the hull side, evenly spaced, each with a dark recessed opening, a thick frame and a hinged lid (open, lifted up about 70 degrees). From each port a cannon barrel sticks out about 4% of the ship length, angled very slightly up.
- Bow: pointed beakhead with a bowsprit and jib boom pointing forward and up, an original carved figurehead (a snarling sea-serpent with fins, painted dark teal and gold), anchor hanging on each side with chain.
- Stern: tall stern castle at -Z with two decks of stern-gallery windows glowing warm yellow, carved gold ornaments, a big hanging stern lantern, a balcony with railing, rudder visible at the back.
- Main deck (seen from above, give it LOTS of readable detail): plank pattern, hatch gratings, capstan, ship's wheel on the quarterdeck, stairs up to the quarterdeck and forecastle, coils of rope, stacked cannonballs, barrels, crates, a rowboat lashed upside down on the deck, deck cannons (2 per side) on the main deck behind the rail, hanging lanterns, railings with balusters.
- Masts: three masts (fore, main, mizzen) with yards, a crow's nest on the main mast, shrouds/ratlines drawn as thin rope ladders from the rails to the mast tops, stays from bow to masts. Ropes must have real thickness (not lines) but stay thin and elegant.
- Sails: big billowing square sails (curved, not flat planes) in dark charcoal, patched and slightly torn at the edges but solid, with a red band at the bottom; the main sail carries a big original emblem (skull with a crown and two crossed cutlasses) in off-white, readable from above. A triangular lateen sail on the mizzen. Sails need thickness (double-sided, closed meshes).
- Flags: a long black pennant on the main mast top and a black flag with an off-white skull on the stern, rippled.

PARTS (separate nodes, exact English names, pivot at the joint)
Hull, Deck, Stern_Castle, Forecastle, Figurehead, Bowsprit, Rudder, Rigging, Mast_Fore, Mast_Main, Mast_Mizzen, Sail_Fore, Sail_Main, Sail_Mizzen (pivot at the top of each mast), Flag_Main, Flag_Stern, Stern_Windows (glowing), Lantern_Stern (glowing), Lanterns_Deck (glowing), Cargo.
Gun port lids: Lid_P1 ... Lid_P6 and Lid_S1 ... Lid_S6 (pivot on the top hinge line).
Side cannons: Cannon_P1 ... Cannon_P6 and Cannon_S1 ... Cannon_S6 (pivot at the rear of the barrel so a recoil along the barrel works).
Deck cannons: DeckGun_P1, DeckGun_P2, DeckGun_S1, DeckGun_S2.
SIDE NAMING (do not mix them up): with +Y up and the bow toward +Z, PORT (P) is the +X side and STARBOARD (S) is the -X side. Number 1 is the gun nearest the bow, 6 the nearest the stern.

MUZZLE MARKERS
For every side cannon add a tiny sphere (radius 0.006, 8 segments) as its own node named Muzzle_P1 ... Muzzle_P6 and Muzzle_S1 ... Muzzle_S6, centered exactly at the mouth of that cannon barrel, with its own material named "MuzzleMarker" (pure magenta #FF00FF, unlit look: metallic 0, roughness 1). The game hides these spheres and only uses their positions.
Also print and save a JSON file barco-galeon-muzzles.json with the [x, y, z] position of each of the 12 markers (in the same units as the exported model) and give it to me for download together with the .glb.

COLORS
Hull very dark brown #2B1E15 with lighter planks #5B4128 and seams #1A120C; wales and trim gold-brown #B8863A with brighter gold carvings #E0B252; deck #7A5A36 with darker planks #5E4329; gun port frames #3A2A1C, the openings almost black #0B0A0C with a faint orange inner glow #FF7A2E (emissive, low); lids painted dark red #7E1F1A with gold edge; cannon iron #1B1F26 with lighter highlights #3A414C; sails charcoal #26262E with patches #34343E, emblem off-white #E9E4D6, red band #C0392B; ropes #D8C9A0, darker shrouds #8C7A5A; stern windows and lanterns warm yellow #FFE27A (emissive); figurehead dark teal #1F5C5A with gold #E0B252 and glowing amber eyes #FFB347 (emissive); flags black #111111 with off-white skull.

GEOMETRY
- glTF axes: +Y up, front (bow) toward +Z. Origin at bottom center: lowest point at y = 0, centered on X and Z (center of the hull, not counting the bowsprit).
- Model only what is above the waterline: flat bottom at y = 0, no keel below, no water.
- Hull length from stem to stern (without bowsprit) is exactly 1.0 unit; bowsprit may stick out a bit more.
- Triangles: 22,000 to 38,000 total, never more than 45,000. Spend them where they show from above and from the side: hull curvature, sails, rails, cannons, stern castle.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts and sails, flat on planks and boxes).

MATERIALS AND TEXTURES (critical)
- At most 12 materials (plus MuzzleMarker), descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for wood, cloth and rope; metal up to 0.35) and roughnessFactor between 0.45 and 0.9.
- Use embedded hand-painted textures (PNG, 1024 x 1024) with UV mapping: wood grain and plank seams on hull and deck, cloth weave, stains and patches on the sails, subtle rust on iron. Soft painterly look, no photo textures. Vertex colors may add ambient-occlusion darkening in corners.
- Glowing parts use emissiveFactor with their glow color (and the same baseColor).
- Opaque only (alphaMode OPAQUE), no transparency.

DO NOT INCLUDE: lights, cameras, ground plane, water, background, text, animations or people/crew.

VERIFICATION (run after exporting, show the output)
1. Reload the .glb with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor and whether it has a texture.
2. Confirm: lowest y = 0.0 (within 0.01), hull length = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, that all 12 Cannon_*, 12 Lid_*, 4 DeckGun_* and 12 Muzzle_* nodes exist, that every Muzzle_P* has x > 0 and every Muzzle_S* has x < 0, and that each muzzle is within 0.01 of the mouth of its cannon.
3. Render 4 previews on a dark blue background: (a) from above at 32 degrees seeing the PORT side (+X) broadside, (b) the same for the STARBOARD side, (c) from above-front, (d) straight from the top. In (a) and (b) draw a small red dot over each muzzle marker so I can check they sit at the cannon mouths.
If any check fails, fix it and re-run before giving me the files.

Reply now only with the checklist, then build the asset.
```

## Estado (2 dic): integrado
Llegó `Galeon-Pirata-V2` (37.854 triángulos, 12 bocas verificadas). Modelo en `assets/models/barco-galeon.glb`, vistas y reporte en `assets/art/originales/galeon/`. Horneado con `ONLY=barco-galeon python3 tools/glb-sprite/bake-barcos.py` (640 px, 2 direcciones, 4 cuadros; `ANIM['barco-galeon']` oculta los `Muzzle_*` y mece velas y banderas). Las bocas de estribor están copiadas en `GALEON.muzzles` (game.ts).

## Cómo lo usamos en el juego
- Se hornea con `bake-barcos.py` (`ONLY=barco-galeon`) a 384-512 px en 16 direcciones, con capas: casco sin tapas/cañones y la pose de disparo (tapas abiertas, cañones afuera). Las esferas `Muzzle_*` se ocultan y su posición se proyecta a cada vista (como `megaPt` del mega barco).
- `drawGaleon` (render.ts) dibuja esa hoja en vez de `boatSheet('captain')`; el aviso enciende las bocas del costado que mira al jugador y el fogonazo, el humo y la bala salen de cada `Muzzle` real (ya no de 5 puntos fijos).
- Si llega `barco-galeon-muzzles.json`, se usa para comprobar los puntos.
