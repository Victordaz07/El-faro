# Faro en la Tormenta: BARCO DEL JUGADOR en 3D (versión detallada)

El barquito de la Travesía. Hoy es un modelo sencillo de ~4.500 triángulos, y sus balas salen de un punto inventado en el centro. Este modelo lo reemplaza con la calidad del galeón y del faro, sin perder su identidad: un barco de carga pequeño, simpático y valiente, con vela crema y franja turquesa.

Archivo: `barco-jugador.glb` (reemplaza al actual). Pégalo en un chat nuevo de ChatGPT, igual que los anteriores.

Lo importante para el juego:
- **Cañón giratorio en la cubierta** (`Swivel_Gun`), como pieza aparte que gira sobre su base. El juego lo dibuja en otra capa y lo apunta a la criatura a la que dispara: el cañón gira de verdad y la bala sale de su boca (`Swivel_Muzzle`).
- **Cañones de costado para la Andanada** (3 por lado), con marcadores en la boca (`Muzzle_P1…P3`, `Muzzle_S1…S3`).
- Marcadores para el resto: la proa que toca el muelle (`Bow`), el farol (`Lantern`), de dónde salen las cajas al descargar (`Cargo_Point`) y la popa, de donde sale la estela (`Stern`).
- Se ve en 16 direcciones, sobre todo desde atrás (subiendo) y desde adelante (bajando).

```
You are a meticulous senior 3D technical artist. Build ONE highly detailed stylized game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile game: at night, on a stormy sea, the player steers this small brave cargo ship from a harbor to a lonely lighthouse, delivers supplies at its pier and sails back, fighting sea monsters and pirates with its cannons on the way.

This must be the MOST DETAILED and polished asset you can make. Take your time, work part by part, and do NOT simplify shapes into plain boxes or cylinders: bevel edges, add planks, trims, rivets, ropes, lashings and small props. Before coding, reply with a short checklist confirming every rule below. After exporting, run the verification and show the report and the preview images.

ASSET: "Barco del jugador" (the player's hero ship). File name: barco-jugador.glb

HOW IT IS SEEN IN THE GAME (very important)
- Camera looks DOWN at about 32 degrees from above. The ship is rendered into 16 directions and turns freely with a joystick; most of the time it is seen from BEHIND (sailing up the screen) or from the FRONT (sailing down), about 60-70 px long on a phone. So the deck, the sail, the stern and the bow must read clearly from above, front and back; the silhouette must stay readable when small.
- It is the HERO: friendly, sturdy and brave, never menacing. It must look clearly different from the dark pirate ships (warm wood, cream sail, turquoise accents, warm lights).
- Its weapon is ONE swivel cannon on the deck that the game rotates by itself toward each target, plus small side cannons for a broadside (the "Andanada"). The game puts muzzle flashes and cannonballs exactly at marker objects (see MARKERS), so their positions must be precise.

STYLE
- Stylized, hand-painted, chunky, toy-like but rich in detail, slightly weathered. Original design: nothing copied from any game, film or brand.
- Strong silhouette, saturated colors, clear light/dark contrast. Smallest detail no thinner than 1.5% of the ship length (it is shown small).
- Think "premium mobile game hero asset": layered trims, visible plank lines, iron fittings, rope lashings, warm glowing lantern.

SHAPE AND DETAILS (bow points +Z; a small single-masted cargo ship, a bit wide and round, cute proportions)
- Hull: rounded, sturdy, slightly wide (beam about 38% of the length), clear sheer line rising at bow and stern. Plank strakes with seams, a thick cream-painted rail stripe, a turquoise waterline band, iron rivets on the bow, a small round porthole on each side near the stern glowing warm yellow, rope fenders hanging on both sides, an anchor on the bow with chain.
- Bow: a short bowsprit with a small jib sail (cream) and an original figurehead: a small carved lighthouse keeper's lantern on a bracket, glowing.
- Deck: plank pattern, a cargo hatch in the middle with a grating, the CARGO stacked around the mast (several wooden crates with rope nets, two barrels, a few sacks, one crate with a turquoise lighthouse symbol painted on top), coiled ropes, a bucket, a small capstan.
- Swivel cannon: on a round raised platform on the FOREDECK (front third of the deck), a chunky bronze-and-iron cannon on a rotating pivot mount with a small curved shield plate, readable from above. It is a separate node that rotates around the vertical axis (see PARTS). In the rest pose it points straight forward (+Z).
- Side cannons: 3 small cannons per side poking out of small gun ports along the hull (low profile, they must not change the friendly silhouette).
- Mast: one tall mast in the middle with a crow's nest, one big square sail (curved, billowing, double-sided, closed mesh) in cream with ONE wide turquoise band across the middle and an original emblem of a small lighthouse with rays, readable from above and from behind; a small turquoise pennant at the top; shrouds as thin rope ladders from the rails to the mast.
- Stern: a small raised stern cabin with a door and two little windows glowing warm yellow, a ship's wheel in front of it, a tall lantern post at the very back with a big warm glowing lantern (the ship's main light), a rudder visible at the back, a small rowboat hanging on the stern davits.

PARTS (separate nodes, exact English names, pivot at the joint)
Hull, Deck, Bowsprit, Figurehead, Anchor, Mast, Sail (pivot at the top of the mast), Jib (pivot at its top), Pennant (pivot at the mast top), Rigging, Cargo, Stern_Cabin, Cabin_Windows (glowing), Portholes (glowing), Wheel, Lantern (glowing), Rudder, Rowboat, Side_Guns (the 6 side cannons together), Swivel_Base (the fixed round platform), Swivel_Gun (the cannon, shield and mount that rotate; its pivot/origin must be exactly on the vertical rotation axis at the top of Swivel_Base so rotating it around Y spins the cannon in place).

MARKERS (positions only; the game hides them)
Tiny spheres (radius 0.006, 8 segments) as their own nodes inside a parent node named "Markers", with their own material named "Marker" (pure magenta #FF00FF, metallic 0, roughness 1):
- Swivel_Pivot: on the vertical rotation axis of Swivel_Gun, at the height of the barrel.
- Swivel_Muzzle: at the mouth of the swivel cannon in its rest pose (pointing +Z). It must NOT be a child of Swivel_Gun's rotation (put it under Markers like the others).
- Muzzle_P1, Muzzle_P2, Muzzle_P3 (PORT side = +X) and Muzzle_S1, Muzzle_S2, Muzzle_S3 (STARBOARD side = -X): at the mouth of each side cannon, number 1 nearest the bow.
- Bow: the very tip of the bow at the waterline (y = 0.02), not counting the bowsprit. This is the point that touches the pier.
- Stern: the back of the hull at the waterline (y = 0.02), where the wake starts.
- Lantern: the center of the stern lantern's glow.
- Cargo_Point: on top of the cargo pile, where the delivered crates are lifted from.
Also print and save a JSON file barco-jugador-markers.json with the [x, y, z] position of every marker (in the same units as the exported model) and give it to me for download together with the .glb.

COLORS
Hull warm brown #8A5A34 with darker planks #5A3A22 and seams #3B2616; rail stripe cream #E9DCC0; waterline band turquoise #2FB8A6; deck lighter wood #B08A52 with darker plank lines #8C6A3C; iron #2A2F38; bronze cannon #B07A3C with dark iron bands #22262E; sail cream #EFE6D2 with turquoise band #3CD6C0 and emblem off-white #FFF8E8 outlined in turquoise #1F9C8C; pennant turquoise #3CD6C0; crates #C49A5C with rope nets #D8C9A0; barrels #7A5230 with dark bands #3B2A1C; sacks #E9DCC0; lantern, portholes and windows warm yellow #FFE27A (emissive); figurehead lantern #FFE27A glow in a bronze bracket #B07A3C; rowboat #9A6A3C.

GEOMETRY
- glTF axes: +Y up, front (bow) toward +Z. Origin at bottom center: lowest point at y = 0, centered on X and Z (center of the hull, not counting the bowsprit).
- Model only what is above the waterline: flat bottom at y = 0, no keel below, no water.
- Hull length from stem to stern (without bowsprit) is exactly 1.0 unit; beam about 0.38; mast top about 1.05 above the waterline.
- Keep it the same size and proportions as a small cargo ship: the game draws it 60-70 px long, and it docks at a pier 0.56 units wide.
- Triangles: 14,000 to 24,000 total, never more than 28,000 (it is shown small, so spend them on silhouette, sail curvature, cannon, cargo and the stern).
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts and sails, flat on planks and boxes).

MATERIALS AND TEXTURES (critical)
- At most 12 materials (plus Marker), descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for wood, cloth and rope; metal up to 0.35) and roughnessFactor between 0.45 and 0.9.
- Use embedded hand-painted textures (PNG, 1024 x 1024) with UV mapping: wood grain and plank seams on hull and deck, cloth weave and patches on the sail, subtle rust on iron. Soft painterly look, no photo textures. Vertex colors may add ambient-occlusion darkening in corners.
- Glowing parts use emissiveFactor with their glow color (and the same baseColor).
- Opaque only (alphaMode OPAQUE), no transparency.

DO NOT INCLUDE: lights, cameras, ground plane, water, background, text, animations or people/crew.

VERIFICATION (run after exporting, show the output)
1. Reload the .glb with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor and whether it has a texture.
2. Confirm: lowest y = 0.0 (within 0.01), hull length = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, all part nodes and all 13 markers exist, every Muzzle_P* has x > 0 and every Muzzle_S* has x < 0, Swivel_Pivot lies on Swivel_Gun's rotation axis (rotating Swivel_Gun 90 degrees around Y about its origin keeps it attached to Swivel_Base), and Swivel_Muzzle is within 0.01 of the swivel cannon's mouth.
3. Render 5 previews on a dark blue background: (a) from behind and above at 32 degrees (sailing away from the camera), (b) from the front and above at 32 degrees, (c) from the side (port, +X) at 32 degrees with a small red dot over every marker, (d) straight from the top, (e) the same as (a) with Swivel_Gun rotated 90 degrees to the right, to show the cannon turning on its mount.
If any check fails, fix it and re-run before giving me the files.

Reply now only with the checklist, then build the asset.
```

## Cómo lo usaremos en el juego (cuando llegue el .glb)
- Se hornea con `bake-barcos.py` en 16 direcciones y 4 cuadros (vela, banderín, farol), en dos capas: el barco **sin** el cañón giratorio y el **cañón solo** (16 direcciones, horneado con el resto del barco tapando solo en profundidad, como las armas del mega barco). Los marcadores se ocultan.
- `drawPlayerShip` dibuja el barco según su rumbo y encima el cañón según **hacia dónde apunta** (el ángulo a la criatura), no según el rumbo del barco. El fogonazo y la bala salen de `Swivel_Muzzle` girado con el cañón.
- La Andanada dispara por las bocas reales de los costados, y la proa atraca exactamente en el `Berth` del faro (marcador `Bow`).
- La estela sale de `Stern` y la luz del barco, de `Lantern`.
