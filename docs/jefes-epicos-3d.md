# Faro en la Tormenta: JEFES ÉPICOS (Rey Cangrejo, Serpiente de Hielo, Titán de Magma, Leviatán)

Los cuatro jefes que faltan, al mismo nivel que el Mega Kraken: enormes, con piezas que se rompen por separado y una mecánica propia. Pelean en **dos lugares**:
- **Campaña, nivel 10** de su mundo: alrededor del faro, rodeando la isla (se hornean en 24 direcciones).
- **Costa**: un mundo de la Costa por jefe; emerge frente a la muralla y ataca desde ahí (se usa la dirección que mira a la muralla).

Todos siguen la misma regla de pelea que el Kraken: **primero se rompen sus piezas** (cada una es un objetivo con vida) y **después queda expuesto el cuerpo**. Cada pieza pide un arma distinta, así la estrategia importa.

Son **6 archivos**. Pega cada bloque en un chat nuevo de ChatGPT (cada uno trae todas las reglas). Cuando los tengas, pásamelos en un zip como el del Kraken (con las vistas y el reporte).

| Jefe | Archivos | Piezas que se rompen | Arma ideal |
|---|---|---|---|
| Rey Cangrejo (Arrecife) | `jefe-cangrejo-mega.glb` | 2 pinzas → caparazón | Ballesta a las pinzas, cañón al caparazón |
| Serpiente de Hielo (Helado) | `jefe-serpiente-cabeza.glb` + `jefe-serpiente-anillo.glb` | 4 anillos del cuerpo → cabeza | Mortero a los anillos, luz derrite su hielo |
| Titán de Magma (Volcán) | `jefe-titan-mega.glb` | 6 placas de roca → núcleo | Cañón a las placas, cualquiera al núcleo |
| Leviatán (Abismo) | `jefe-leviatan-mega.glb` + `jefe-leviatan-senuelo.glb` | 3 señuelos de luz → cabeza | Luz lo revela, cañón lo hiere |

---

## 1. Rey Cangrejo: `jefe-cangrejo-mega.glb`

**Mecánica:** sale del agua y se planta. Sus **dos pinzas gigantes** son objetivos aparte: atrapan un tramo de la muralla (o el faro) y lo aprietan, haciendo daño continuo hasta que las rompes. Cada tanto **se encierra en su caparazón**: la luz casi no le hace nada y llama a cangrejos pequeños. Rotas las dos pinzas, el caparazón queda expuesto (blindado: cañón).

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on a stormy sea (the player defends a lighthouse island and, in another mode, a coastal stone wall).

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Crab King" (world boss of the Red Reef). File name: jefe-cangrejo-mega.glb

ROLE IN THE GAME
A colossal armored crab king that rises from the sea and plants itself in front of the player. Its TWO GIANT CLAWS are separate targets that grab and crush the wall; the player breaks the claws first, then the shell. It also closes up inside its shell (the game animates that by lowering the body and raising the shell rim). It must look regal, ancient and menacing, readable from above.

STYLE
- Stylized, hand-painted, chunky, toy-like but menacing. Original design: nothing copied from any game, film or brand.
- Seen from ABOVE at about 32 degrees, drawn about 260-300 px wide on a phone, same quality as a big pirate galleon boss. Strong silhouette, big readable shapes, saturated colors. Smallest detail not thinner than 2% of the width.
- The top of the shell matters most: give it lots of readable detail.

SHAPE (front, the face, points +Z)
- A huge wide shell (carapace), slightly domed, with a jagged front edge, ridges, coral growths, barnacles, two old anchors and broken spears stuck in it.
- A CROWN of red coral and pearls on top of the shell, over the eyes (separate node).
- Two eyes on thick stalks with yellow glowing pupils, separate nodes so they can turn.
- Mouth parts under the eyes (small mandibles, separate node).
- TWO GIANT CLAWS reaching forward toward +Z, each bigger than a quarter of the body, with serrated inner edges and a movable pincer (dactyl) as a separate child node so it can open and close.
- Three walking legs per side, thick and spiky.
- WATERLINE: the model is cut flat at y = 0. The lower body and legs end at the water; nothing below y = 0. Around the base, a slightly raised ring of churned white-blue foam (separate node "Foam_Ring").

PARTS (separate nodes, English names, pivot at the joint)
Shell, Crown, Barnacles, Spears, Eye_L, Eye_R (pivot at the base of the stalk), Mandibles, Claw_L, Claw_R (pivot at the shoulder), Pincer_L (child of Claw_L), Pincer_R (child of Claw_R) (pivot at the hinge), Leg_L1, Leg_L2, Leg_L3, Leg_R1, Leg_R2, Leg_R3 (pivot at the body), Foam_Ring.

COLORS
Shell deep crimson #8E1F22 with orange-red ridges #D2482E and dark creases #3E0E12; underside and joints cream-orange #F0B07A; claw tips black #1E1418 with serrated teeth bone #E6D7B8; coral crown bright coral #FF6B5B with pearls #F4EFE6; barnacles #B8B2A4; eyes yellow #FFC23D emissive; spears dark iron #2B2F36; foam #E8F6FF.

GEOMETRY
- glTF axes: +Y up, face toward +Z. Origin at bottom center: lowest point at y = 0 (the waterline), centered on X and Z.
- Widest horizontal dimension (claw tip to leg tip) is exactly 1.0 unit. Shell top about 0.28-0.34 above the water.
- Triangles: 12,000 to 18,000, never more than 20,000.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh.

MATERIALS (critical)
- At most 8 materials, descriptive English names. EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for shell, coral, foam; iron up to 0.3) and roughnessFactor between 0.4 and 0.9 (shell about 0.5, wet look).
- Glowing parts (eyes) use emissiveFactor with their glow color. Textures embedded (1024 PNG, hand-painted) or vertex colors. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION (run after exporting, show the output)
1. Reload with trimesh and print: total triangles, bounding box, all node names with parent, every material (name, metallic, roughness, emissive).
2. Confirm lowest y = 0.0, widest size = 1.0, triangles within budget, all PARTS exist, Pincer_L/R are children of Claw_L/R.
3. Render previews on a dark blue background: from above-front at 32 degrees, from straight front, and one with both claws rotated 25 degrees inward and pincers opened 30 degrees (to prove the pivots).
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## 2. Serpiente de Hielo: cabeza `jefe-serpiente-cabeza.glb` y anillo `jefe-serpiente-anillo.glb`

**Mecánica:** la cabeza asoma del agua y su cuerpo aparece en **4 arcos (anillos)** que salen y se hunden por el mar, como una serpiente marina. Cada anillo es un objetivo. La cabeza lanza un **aliento helado** que congela un tramo de la muralla (las armas de ese hueco dejan de disparar unos segundos) o, en la campaña, el faro; la **luz derrite el hielo**. Rotos los 4 anillos, la cabeza queda expuesta.

### 2a. Cabeza

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on a stormy, icy sea.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Ice Serpent - Head" (world boss of the Frozen Sea). File name: jefe-serpiente-cabeza.glb

ROLE IN THE GAME
The head and neck of a colossal sea serpent rising out of the water, looking at the player. Its long body appears elsewhere as separate arches (another file). It breathes freezing frost. Must look majestic, cold and dangerous.

STYLE
- Stylized, hand-painted, chunky, menacing. Original design.
- Seen from ABOVE at about 32 degrees, drawn about 200-240 px tall on a phone, same quality as a big pirate galleon boss. Big readable shapes. Smallest detail not thinner than 2% of the height.

SHAPE (face toward +Z)
- A thick neck rising from the water in a gentle S curve, leaning forward, ending in a long draconic head (original design) with a frill of ice-blue fins and a crown of jagged ice crystals along the head and back of the neck.
- Big glowing pale-cyan eyes, separate nodes.
- Long jaw with icicle-like teeth, separate node so it can open wide (breath attack). Frost mist glowing inside the mouth (separate node "Breath_Glow", emissive cyan).
- Scales with frost patches, a few frozen chains and harpoons stuck in the neck.
- The neck is made of 4 segments (Neck_1 at the water, child chain Neck_1 -> Neck_2 -> Neck_3 -> Neck_4 -> Head) so the game can sway and rear it.
- WATERLINE: cut flat at y = 0, nothing below. Foam ring around the base (separate node "Foam_Ring").

PARTS (separate nodes, English names, pivot at the joint)
Neck_1 (root, pivot at the water), Neck_2, Neck_3, Neck_4 (each child of the previous, pivot at its bottom joint), Head (child of Neck_4), Jaw (child of Head, pivot at the hinge), Teeth (child of Jaw), Eye_L, Eye_R (children of Head), Breath_Glow (child of Head), Ice_Crown (child of Head), Fins (child of Head), Chains, Foam_Ring.

COLORS
Scales deep teal-blue #1E4E6E with lighter ice blue #5FA8C8 on the belly and ridges #2E6F8F; frost patches #DDF3FF; ice crystals translucent-looking pale cyan #A8E6FF (opaque, slightly emissive); eyes pale cyan #9FF4FF emissive; teeth #EAF6FF; breath glow #7FE8FF emissive; chains dark iron #2B2F36; foam #E8F6FF.

GEOMETRY
- glTF axes: +Y up, face toward +Z. Origin at bottom center: lowest point y = 0 (waterline), centered on X and Z.
- Total height exactly 1.0 unit (head top); the head reaches forward about 0.35 units in +Z.
- Triangles: 10,000 to 16,000, never more than 18,000. Closed meshes, normals outward, NORMAL on every mesh.

MATERIALS (critical)
- At most 8 materials. EVERY material explicitly sets metallicFactor (0.0, iron up to 0.3) and roughnessFactor 0.35-0.9 (ice about 0.35). Glowing parts use emissiveFactor. Textures embedded (1024 PNG) or vertex colors. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION (run after exporting, show the output)
1. Reload and print: triangles, bounding box, full node hierarchy (parent -> child) with translations, every material.
2. Confirm lowest y = 0.0, height = 1.0, neck chain Neck_1 -> Neck_4 -> Head -> Jaw is correct, triangles within budget.
3. Render previews on a dark blue background: above-front at 32 degrees, straight front, and a "breath" pose (each neck segment rotated -8 degrees around X, Jaw opened 35 degrees).
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

### 2b. Anillo del cuerpo

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on an icy sea.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Ice Serpent - Body Arch" (one coil of the serpent's body breaking the surface). File name: jefe-serpiente-anillo.glb

ROLE IN THE GAME
The game places 4 copies of this arch across the sea; each is a separate target. It rises out of the water, sways, and sinks. The game animates rising and sinking by moving it vertically and clipping it at the waterline.

STYLE: same as a stylized hand-painted ice sea serpent (deep teal-blue scales #1E4E6E, ice-blue belly #5FA8C8, frost #DDF3FF, ice crystal spikes pale cyan #A8E6FF slightly emissive). Seen from above at 32 degrees, about 120 px wide on a phone. Original design.

SHAPE
- A thick half-loop of serpent body arching out of the water along the X axis (enters the water at x = -0.5, rises to about 0.38 high, goes back into the water at x = +0.5), like a sea serpent's coil.
- A row of jagged ice-crystal spikes along the top of the arch (separate node "Spikes"), frost patches on the scales, belly scales on the underside.
- Two small foam splash rings where the arch meets the water (separate node "Splash").
- Cut flat at y = 0, nothing below.

PARTS: Arch (the body), Spikes, Splash. Pivot of Arch at the center bottom.

GEOMETRY
- glTF axes: +Y up. Origin at bottom center: lowest point y = 0, centered on X and Z. Length along X exactly 1.0 unit.
- Triangles: 2,500 to 5,000. Closed meshes, normals outward, NORMAL on every mesh.

MATERIALS: at most 4, each explicitly sets metallicFactor 0.0 and roughnessFactor 0.35-0.8; spikes slightly emissive. Textures embedded or vertex colors. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION: reload and print triangles, bounding box, nodes, materials; confirm lowest y = 0.0 and length 1.0; render previews from above-front at 32 degrees and from the side. Fix and re-run if any check fails.

Reply now only with the checklist, then build the asset.
```

---

## 3. Titán de Magma: `jefe-titan-mega.glb`

**Mecánica:** un gigante de roca y lava que sale del mar hasta la cintura. Su cuerpo está cubierto por **6 placas de roca** que son objetivos (blindadas: cañón). **Lanza rocas de lava en arco** (se pueden desviar tocándolas) y **golpea el agua con el puño**, dejando charcos de lava que queman. Rotas las placas, queda expuesto su **núcleo de magma**: recibe mucho daño, pero si tardas se vuelve a cubrir.

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night on a sea full of volcanic vents.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Magma Titan" (world boss of the Undersea Volcano). File name: jefe-titan-mega.glb

ROLE IN THE GAME
A colossal golem of black volcanic rock and molten lava, rising out of the sea up to its waist, facing the player. Its body is covered by 6 ARMOR PLATES that the player breaks one by one (each plate is a separate node); then its glowing MAGMA CORE in the chest is exposed. It throws lava boulders and slams its fists into the water.

STYLE
- Stylized, hand-painted, chunky, heroic and menacing. Original design.
- Seen from ABOVE at about 32 degrees, drawn about 260-300 px wide on a phone, same quality as a big pirate galleon boss. Big readable shapes, strong glow contrast (dark rock, bright lava cracks). Smallest detail not thinner than 2% of the width.

SHAPE (face toward +Z)
- Massive hunched torso and shoulders rising from the water (cut at the waist), a small head sunk between the shoulders with a jaw of rock and glowing lava eyes, a crown of smoking volcanic vents on the back.
- Two enormous arms (shoulder, forearm, huge fist), the fists resting near the water in front.
- MAGMA CORE: a big glowing orb in the center of the chest (separate node "Core", strong emissive orange-yellow), visible only when the plates are gone.
- 6 ARMOR PLATES (separate nodes Plate_1 ... Plate_6) of thick cracked basalt covering the chest, belly and shoulders, with lava glowing in the cracks between them. Each plate is clearly separate and big enough to be a target.
- Lava drips and glowing seams across the rock; small smoking rocks around.
- WATERLINE: cut flat at y = 0, nothing below. Ring of steam and boiling foam around the waist (separate node "Steam_Ring", pale grey-white).

PARTS (separate nodes, English names, pivot at the joint)
Torso, Head, Jaw (child of Head, pivot at the hinge), Eye_L, Eye_R (emissive), Vents (on the back), Core (emissive), Plate_1, Plate_2, Plate_3, Plate_4, Plate_5, Plate_6, Arm_L, Arm_R (pivot at the shoulder), Forearm_L (child of Arm_L), Forearm_R (child of Arm_R) (pivot at the elbow), Fist_L (child of Forearm_L), Fist_R (child of Forearm_R), Steam_Ring.

COLORS
Rock black-brown #2A1E1A with lighter basalt #4A3A32 on edges; lava cracks and seams orange #FF6A1E emissive with hot yellow centers #FFD44A emissive; core #FFB02E emissive with white-yellow center #FFF1B8; eyes #FFD44A emissive; steam #DCDCDC.

GEOMETRY
- glTF axes: +Y up, face toward +Z. Origin at bottom center: lowest point y = 0 (waterline), centered on X and Z.
- Widest horizontal dimension (fist to fist / shoulder to shoulder) exactly 1.0 unit. Head top about 0.5 units above the water.
- Triangles: 12,000 to 18,000, never more than 20,000. Closed meshes, normals outward, NORMAL on every mesh.

MATERIALS (critical)
- At most 8 materials. EVERY material explicitly sets metallicFactor (0.0) and roughnessFactor 0.5-0.95. Lava, core and eyes use emissiveFactor. Textures embedded (1024 PNG, hand-painted cracked rock) or vertex colors. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION (run after exporting, show the output)
1. Reload and print: triangles, bounding box, all nodes with parent, every material.
2. Confirm lowest y = 0.0, widest size = 1.0, all 6 Plate nodes and Core exist, arm chains are correct, triangles within budget.
3. Render previews on a dark blue background: above-front at 32 degrees, straight front, one with the 6 plates hidden (core exposed), and one "throw" pose (Arm_R rotated -70 degrees around X, Forearm_R -40).
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## 4. Leviatán: `jefe-leviatan-mega.glb` y señuelo `jefe-leviatan-senuelo.glb`

**Mecánica:** vive en la oscuridad del Abismo. Asoma su cabeza enorme y **solo se le puede apuntar mientras lo alumbra la luz** (el haz del faro o la Luz de costa); a oscuras se hunde y reaparece en otro lugar. Pone **3 señuelos de luz** flotando en el mar que **atraen tus disparos** (tus armas les apuntan) y hay que romperlos para que deje de engañarte. Antes de atacar **abre las fauces** (aviso) y lanza una mordida o una embestida. Rotos los señuelos, queda expuesto del todo.

### 4a. Cuerpo

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night in a pitch-dark abyssal sea.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Leviathan" (final world boss of the Abyss). File name: jefe-leviatan-mega.glb

ROLE IN THE GAME
The head of an ancient abyssal leviathan breaking the surface, half submerged, facing the player. It hides in darkness and is only visible where light falls on it, so it needs strong glowing details (bioluminescent spots, lure, eyes) that read in the dark. It opens its colossal jaws before attacking.

STYLE
- Stylized, hand-painted, chunky, eerie and colossal. Original design (part deep-sea fish, part sea dragon), nothing copied.
- Seen from ABOVE at about 32 degrees, drawn about 280-320 px wide on a phone, same quality as a big pirate galleon boss. Big readable shapes. Smallest detail not thinner than 2% of the width.

SHAPE (face toward +Z)
- A massive armored head and the start of the back breaking the surface: heavy brow plates, many small glowing eyes in rows plus two big main eyes, a gigantic lower jaw full of needle teeth (separate node, opens wide), barbels hanging from the chin.
- A long glowing LURE on a stalk arching from the forehead over the mouth (stalk node with the glowing bulb as a child node).
- Rows of bioluminescent spots along the head and back, glowing violet and cyan.
- A tall dorsal fin with torn membranes behind the head; two side fins resting on the water.
- WATERLINE: cut flat at y = 0, nothing below. Dark churned foam ring around the base (separate node "Foam_Ring", pale violet-white).

PARTS (separate nodes, English names, pivot at the joint)
Head, Brow, Jaw (pivot at the hinge), Teeth (child of Jaw), Eye_L, Eye_R (main eyes, emissive), Small_Eyes (emissive), Lure_Stalk (pivot at the forehead), Lure_Bulb (child of Lure_Stalk, emissive), Bio_Spots (emissive), Dorsal_Fin, Fin_L, Fin_R (pivot at the body), Barbels, Foam_Ring.

COLORS
Skin very dark blue-violet #14122A with lighter plates #2C2650 and dark crevices #08070F; bioluminescent spots violet #B57BFF and cyan #5FF2FF emissive; main eyes acid green-yellow #D8FF5A emissive with black slit; lure bulb bright cyan-white #BFFBFF emissive; teeth pale #E6E2F0; fins membrane deep purple #3A2466; foam #CFC8F0.

GEOMETRY
- glTF axes: +Y up, face toward +Z. Origin at bottom center: lowest point y = 0 (waterline), centered on X and Z.
- Widest horizontal dimension (fin tip to fin tip) exactly 1.0 unit. Head top about 0.3-0.36 above the water.
- Triangles: 12,000 to 18,000, never more than 20,000. Closed meshes, normals outward, NORMAL on every mesh.

MATERIALS (critical)
- At most 8 materials. EVERY material explicitly sets metallicFactor (0.0) and roughnessFactor 0.4-0.9 (skin about 0.45, wet). Glowing parts use emissiveFactor. Textures embedded (1024 PNG) or vertex colors. Opaque only.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION (run after exporting, show the output)
1. Reload and print: triangles, bounding box, all nodes with parent, every material.
2. Confirm lowest y = 0.0, widest size = 1.0, all PARTS exist, Lure_Bulb is a child of Lure_Stalk, Teeth child of Jaw, triangles within budget.
3. Render previews on a dark blue background: above-front at 32 degrees, straight front, and an "attack" pose (Jaw opened 40 degrees, Lure_Stalk rotated -20 degrees). Also one render on a pure black background with only a weak ambient light, to show the glow reads in the dark.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

### 4b. Señuelo

```
You are a careful 3D technical artist. Build ONE game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense at night in a pitch-dark abyssal sea.

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Leviathan Lure" (a glowing decoy floating on the water). File name: jefe-leviatan-senuelo.glb

ROLE IN THE GAME
The Leviathan places 3 of these on the sea. They glow and attract the player's shots; the player must break them. About 70 px wide on a phone, seen from above at 32 degrees.

SHAPE
- A floating bioluminescent bulb (like a giant anglerfish lure) on a short fleshy stalk that comes out of the water, with thin glowing filaments hanging around it and a halo ring of small glowing orbs.
- Separate nodes: Stalk (pivot at the water), Bulb (child of Stalk, strong emissive cyan-white #BFFBFF with violet #B57BFF veins), Filaments (emissive violet), Ripple (a flat pale ring on the water, #CFC8F0).
- Cut flat at y = 0, nothing below.

GEOMETRY
- glTF axes: +Y up. Origin at bottom center: lowest point y = 0, centered on X and Z. Total height exactly 1.0 unit.
- Triangles: 1,500 to 3,500. Closed meshes, normals outward, NORMAL on every mesh.

MATERIALS: at most 4, each explicitly sets metallicFactor 0.0 and roughnessFactor 0.4-0.8; glowing parts use emissiveFactor. Opaque only. Stalk dark violet #2C2650.

DO NOT INCLUDE: lights, cameras, ground, water plane, background, text, animations.

VERIFICATION: reload and print triangles, bounding box, nodes, materials; confirm lowest y = 0.0 and height 1.0; render previews from above-front at 32 degrees on dark blue and on pure black. Fix and re-run if any check fails.

Reply now only with the checklist, then build the asset.
```

---

## Cómo los usaremos (cuando lleguen los .glb)
- Se hornean como el Kraken (`tools/glb-sprite/bake-kraken.py`, cada cuadro una pose): reposo, ataque, piezas rotas y muerte. Para la campaña, además, en 24 direcciones (rodean la isla).
- Las piezas que se rompen (pinzas, anillos, placas, señuelos) son objetivos con su vida; al romperse se apagan o se tapan en el dibujo.
- Mientras no lleguen, cada jefe usa su modelo actual agrandado y lo nuevo (anillos, señuelos, placas) dibujado por código.
