# Faro en la Tormenta: MEGA BARCO pirata (mini jefe)

Un barco enorme que se planta frente a la muralla, al centro de la pantalla y a buena distancia. Primero se destruyen sus **armas** (cada una es una pieza aparte con su propia vida) y luego el casco. Se verá grande (~200-260 px), así que admite más detalle que los barcos normales.

Archivo: `barco-mega.glb`. Pégalo en un chat nuevo de ChatGPT (este prompt ya trae las reglas; no necesita el prompt maestro).

```
You are a careful 3D technical artist. Build ONE low-poly game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense (a coastal wall defending against sea creatures and pirates at night, stormy sea).

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Mega Barco Pirata" (giant pirate warship, mini-boss). File name: barco-mega.glb

ROLE IN THE GAME
It parks in the middle of the sea facing the player's wall and bombards it. The player must destroy its WEAPONS one by one (each weapon is a separate target), and only then the hull. So every weapon must be a clearly visible, separate, tappable-looking object on the deck or hull, spread out so the player can aim at each one.

STYLE
- Stylized, hand-painted, chunky, toy-like, menacing but not realistic. Original design, nothing copied from any game, film or brand.
- Seen from ABOVE at about 32 degrees, around 200-260 px tall on a phone. Strong silhouette, big readable shapes, saturated colors, clear light/dark contrast. Smallest detail not thinner than 2% of the ship length.
- The deck and sails matter most (seen from above). Give the deck lots of readable detail.

SHAPE (bow points +Z; the ship is wide and tall, a three-masted galleon-fortress)
- Huge hull, bow rounded and armored with a carved dark ram-head (original design, a horned sea-serpent figurehead), high stern castle at -Z with a big glowing lantern.
- Three masts (fore, main, mizzen) with large dark sails, main sail carries a big original skull-and-crossed-cutlasses emblem readable from above. Tattered edges are fine but keep sails solid and thick.
- WEAPONS (each a separate node, spread around the ship):
  * Cannon_L1, Cannon_L2, Cannon_L3 on the left side and Cannon_R1, Cannon_R2, Cannon_R3 on the right side, barrels sticking out over the rail.
  * Bow_Cannon: one big heavy cannon at the front.
  * Ballista_L and Ballista_R: two big ballistas on the raised stern castle.
  * Mortar_Center: one fat mortar in the middle of the main deck.
  Make every weapon bright and distinct from the hull (glowing orange muzzle/ember accents, lighter iron) so they read as targets.
- Details on deck: crates, barrels, ropes coils, stairs to the stern castle, a captain's wheel, hanging lanterns. Skull-and-bones flag on the mainmast.

PARTS (separate nodes, English names, pivot at the joint)
Hull, Deck, Figurehead, Mast_Fore, Mast_Main, Mast_Mizzen, Sail_Fore, Sail_Main, Sail_Mizzen (pivot at the top of each mast), Flag, Lantern (glowing), Cargo, plus the 10 weapon nodes named above. Cannon and Bow_Cannon pivot at their rear so a recoil along the barrel works; Ballista pivots at its base; Mortar pivots at its base.

COLORS
Hull very dark brown #2F2218 with lighter planks #5B4128 and gold-brown trim #B8863A; deck #7A5A36; sails charcoal #26262E with off-white emblem #E9E4D6 and a red band #C0392B; weapon iron #1B1F26 with ember orange accents #FF7A2E (emissive on the muzzles); lanterns warm yellow #FFE27A (emissive); flag black with off-white skull; crates #C49A5C; ropes #D8C9A0.

GEOMETRY
- glTF axes: +Y up, front (bow) toward +Z. Origin at bottom center: lowest point at y = 0, centered on X and Z.
- Model only the part above the waterline; flat bottom at y = 0, no keel, no water.
- Longest horizontal dimension (bow to stern) is exactly 1.0 unit.
- Triangles: 9,000 to 14,000 total, never more than 16,000.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts, flat on planks and boxes).

MATERIALS (critical)
- At most 8 materials, descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for wood, cloth, rope; metal up to 0.3 max) and roughnessFactor between 0.45 and 0.9.
- Glowing parts use emissiveFactor with their glow color (+ same baseColor).
- Textures, if used, embedded in the .glb (512 or 1024 PNG, soft hand-painted wood grain and cloth variation). Vertex colors are also fine. Opaque only (alphaMode OPAQUE).

DO NOT INCLUDE: lights, cameras, ground plane, water, background, text, animations, or people.

VERIFICATION (run after exporting, show the output)
1. Reload with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor.
2. Confirm: lowest y = 0.0 (within 0.01), longest horizontal size = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, and that ALL 10 weapon nodes exist.
3. Render a preview from above-front at 32 degrees on a dark blue background, and a second one from above-behind.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

## Cómo lo usaremos en el juego (cuando llegue el .glb)
- Se hornea con `bake-barcos.py` (16 direcciones) y se dibuja a ~220 px, quieto frente a la muralla, con balanceo suave.
- 10 armas = 10 objetivos con vida propia y barra pequeña; el casco es invulnerable hasta que caen todas (o la mayoría) y entonces se abre su barra.
- Cada arma viva dispara a la muralla (cañonazos en arco, ballestas, mortero con área); al destruirla suelta humo y fuego y deja de disparar.
- Nombres de nodos fijos para animar retroceso y giro: `Cannon_*`, `Bow_Cannon`, `Ballista_*`, `Mortar_Center`.
