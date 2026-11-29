# Faro en la Tormenta: MEGA KRAKEN (jefe final del Modo Costa)

El jefe de la oleada 15 de la Costa. **Emerge de las profundidades justo frente a la muralla**, se queda medio hundido y desde ahí ataca:
- **Tentáculos** que salen del agua pegados a la muralla, se alzan, la golpean y vuelven a hundirse (cada uno es un objetivo con su propia vida; cortarlo también lastima al Kraken).
- **Embestida**: avisa, se echa atrás tomando impulso y se lanza contra la muralla. Si le haces suficiente daño mientras se prepara, la detienes.
- Cuerpo **blindado** (lo rompe el cañón), tentáculos de **enjambre** (mortero y luz), crías **rápidas** (ballesta).

Son **dos archivos**: el cuerpo (`kraken-mega.glb`) y un tentáculo articulado (`kraken-tentaculo.glb`) que el juego repite en cada punto de la muralla. Pega cada bloque en un chat nuevo de ChatGPT (ya traen todas las reglas).

---

## 1. Cuerpo: `kraken-mega.glb`

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on a stormy sea: the player defends a coastal stone wall against sea monsters and pirates.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Mega Kraken" (final boss). File name: kraken-mega.glb

ROLE IN THE GAME
It rises from the deep right in front of the player's wall and stays there HALF SUBMERGED: only the top of the head, the eyes, the brow spikes, the jaw and the start of the arms are above the water. From there it attacks the wall with separate tentacles (another file) and by ramming. It must look colossal, ancient and terrifying, and read clearly from above.

STYLE
- Stylized, hand-painted, chunky, toy-like but menacing. Original design: nothing copied from any game, film, brand or mythology artwork.
- Seen from ABOVE at about 32 degrees, drawn about 260-300 px wide on a phone, the same visual quality and detail level as a big pirate galleon boss. Strong silhouette, big readable shapes, saturated colors, clear light/dark contrast. Smallest detail not thinner than 2% of the width.
- Top of the head matters most (it is what the player sees): give it lots of readable detail.

SHAPE (front of the creature, its face, points +Z, toward the wall)
- A huge bulbous mantle/head, slightly flattened, leaning forward, with ridges and a crown of 6-9 big curved bony spikes along the top and back (darker tips).
- Two big glowing eyes on the front with heavy brows, slit pupils, and a faint glow halo ring around each (separate nodes).
- A wide jaw / beak area under the eyes with jagged teeth, slightly open (separate node so it can open more).
- Barnacles, scars, a few old harpoons and broken chains stuck in the head (story details, readable from above).
- Around the base, 6 thick arms that come out of the head and lie on the water surface curling outward (left, right and back), each ending in a curl; suckers visible on the inner side. They are part of the body, NOT the attacking tentacles.
- WATERLINE: the model is cut flat at y = 0 (the waterline). Everything is above y = 0; nothing below. Around the base add a slightly raised ring of churned foam/water bulge (white-blue, separate node "Foam_Ring") so it looks like it is breaking the surface.

PARTS (separate nodes, English names, pivot at the joint)
Mantle (head), Spikes, Eye_L, Eye_R (glowing), Eye_Glow_L, Eye_Glow_R, Jaw (pivot at the hinge), Teeth, Arm_L1, Arm_L2, Arm_L3, Arm_R1, Arm_R2, Arm_R3 (each pivot where it leaves the head, so they can sway), Barnacles, Harpoons, Foam_Ring.

COLORS
Skin deep purple #4B2A6B with lighter violet #7B4FA0 on the ridges and plum #2A1638 in the creases; underside of arms and suckers pink #E8A3C4; spikes bone #D9C9A8 with dark tips #3A2A2A; eyes yellow-orange #FFC23D emissive with a hotter center #FFF1B8; teeth off-white #EDE6D6; barnacles #B8B2A4; harpoons dark iron #2B2F36 with rope #C8B68A; foam ring #E8F6FF.

GEOMETRY
- glTF axes: +Y up, face toward +Z. Origin at bottom center: lowest point at y = 0 (the waterline), centered on X and Z.
- Widest horizontal dimension (arm tip to arm tip) is exactly 1.0 unit. Head height about 0.32-0.38 units above the water.
- Triangles: 12,000 to 18,000 total, never more than 20,000.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on the skin, flat on spikes and teeth).

MATERIALS (critical)
- At most 8 materials, descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for skin, bone, foam; iron up to 0.3 max) and roughnessFactor between 0.4 and 0.9 (skin a bit glossy, about 0.45, to look wet).
- Glowing parts (eyes, eye glow) use emissiveFactor with their glow color (+ same baseColor).
- Textures, if used, embedded in the .glb (1024 PNG, hand-painted skin with spots, veins and wet highlights). Vertex colors are also fine. Opaque only (alphaMode OPAQUE).

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations, or people.

VERIFICATION (run after exporting, show the output)
1. Reload with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor.
2. Confirm: lowest y = 0.0 (within 0.01), widest horizontal size = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, and that all nodes listed in PARTS exist.
3. Render a preview from above-front at 32 degrees on a dark blue background, and a second one straight from the front.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## 2. Tentáculo: `kraken-tentaculo.glb`

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on a stormy sea.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Kraken Tentacle" (attacking tentacle of the final boss). File name: kraken-tentaculo.glb

ROLE IN THE GAME
The game places this tentacle in front of a stone wall. It rises out of the water, curls up, SLAMS down onto the wall, lifts again and sinks back into the water. The animation is done in the game by rotating the segments, so the model must be a clean CHAIN OF SEGMENTS, each one a child of the previous, each pivoting at its base joint.

STYLE
- Stylized, hand-painted, chunky and menacing, same style as a giant purple kraken boss. Original design.
- Seen from above at about 32 degrees, drawn about 90-120 px tall on a phone. Thick, readable, strong silhouette.

SHAPE (modeled standing straight up, rest pose)
- One thick tentacle, straight up along +Y, tapering from a fat base to a thinner tip that ends in a spiked club (3-5 bony hooks).
- Front side (+Z, the side that hits the wall) shows two rows of big pink suckers from base to tip; the back side (-Z) is darker with ridges and a few barnacles and scars.
- At the base, a ring of white-blue foam/water splash (separate node "Splash") sitting at y = 0.

PARTS (hierarchy is critical)
Splash (at the base, not a parent of the segments)
Seg_01 (base, child of root) -> Seg_02 (child of Seg_01) -> Seg_03 -> Seg_04 -> Seg_05 -> Seg_06 -> Seg_07 -> Seg_08 -> Seg_09 -> Seg_10 -> Club (the spiked tip, child of Seg_10).
- Each Seg_NN node's origin/pivot is at the CENTER OF ITS BOTTOM JOINT, so rotating Seg_04 bends everything above it.
- Segments overlap slightly at the joints (small spheres or collars) so no gaps appear when they bend up to 40 degrees.
- Each segment is a separate closed mesh with its own suckers.

COLORS
Skin deep purple #4B2A6B, ridges #7B4FA0, creases #2A1638; suckers #E8A3C4 with darker rims #A05A80; club hooks bone #D9C9A8 with dark tips #3A2A2A; barnacles #B8B2A4; splash #E8F6FF.

GEOMETRY
- glTF axes: +Y up, suckers facing +Z. Origin at bottom center of the base: lowest point at y = 0, centered on X and Z.
- Total height exactly 1.0 unit; base width about 0.18 units, tip about 0.05 units (club about 0.09).
- Triangles: 4,000 to 7,000 total, never more than 8,000.
- Closed meshes, normals OUTWARD, NORMAL attribute on every mesh (smooth).

MATERIALS (critical)
- At most 5 materials, descriptive English names.
- EVERY material explicitly sets metallicFactor 0.0 and roughnessFactor between 0.4 and 0.8 (skin about 0.45, looks wet).
- Textures, if used, embedded (512 PNG). Vertex colors also fine. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION (run after exporting, show the output)
1. Reload and print: total triangles, bounding box, the full node hierarchy (parent -> child) with each node's translation, and every material.
2. Confirm: lowest y = 0.0, height = 1.0 (within 0.02), the chain Seg_01..Seg_10 -> Club is nested correctly, each segment's pivot is at its bottom joint, triangles within budget.
3. Render three previews from above-front at 32 degrees on a dark blue background: rest pose (straight), curled pose (each segment rotated +12 degrees around X) and slam pose (each segment rotated +16 degrees toward +Z), to prove the hierarchy bends correctly.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## Cómo lo usaremos en el juego (cuando lleguen los .glb)
- **Cuerpo:** se hornea como el mega barco (`bake-barcos.py`, mirando siempre hacia la muralla), ~280 px de ancho, cortado en la línea del agua. Animación por piezas: brazos que se mecen (`Arm_*`), mandíbula que se abre al embestir (`Jaw`), ojos que laten. Al aparecer sube desde el fondo con un remolino; al embestir se echa atrás y se lanza.
- **Tentáculo:** se hornea en varias poses (sale del agua, se alza, se curva, golpea, vuelve) rotando la cadena `Seg_01…Seg_10`. Cada tentáculo vivo es un objetivo con su barra de vida; al cortarlo se hunde y el Kraken pierde vida.
- Mientras no lleguen, el juego usa el modelo del Kraken actual agrandado y tentáculos dibujados por código.
