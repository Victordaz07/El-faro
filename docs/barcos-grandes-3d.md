# Faro en la Tormenta: barcos pirata más grandes (Pirata y Galeón del Capitán)

Hoy el **pirata** y el **capitán** del Asedio (y de la Costa) se ven pequeños y simples al lado del mega barco. Estos dos prompts los rehacen más grandes, con más carácter y con el **mismo tamaño de archivo** (largo = 1.0), así que al llegar solo hay que subir su escala en `art.ts` (`BARCOS.pirate.len`, `BARCOS.captain.len`) y `BASE_R` en render.ts.

Archivos: `barco-pirata.glb` y `barco-capitan.glb` (reemplazan los actuales en `assets/models/`). Pégalos **uno por chat** en ChatGPT (cada prompt ya trae sus reglas). Pídele al terminar solo el .glb; yo hago el resto (`bake-barcos.py`).

Jerarquía visual que buscamos (de menor a mayor): bote de abordaje < **pirata** (carabela) < **capitán** (galeón) < **mega barco** (fortaleza de tres mástiles). Cada uno debe leerse distinto de un vistazo: el pirata es ágil y de dos velas; el capitán es pesado, con castillo de popa alto y cañones a ambos lados.

---

## 1. Pirata grande (carabela de guerra)

```
You are a careful 3D technical artist. Build ONE low-poly game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense (a coastal wall defending against sea creatures and pirates at night, stormy sea).

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Barco Pirata" (medium pirate warship). File name: barco-pirata.glb

ROLE IN THE GAME
It stays at a distance and fires arcing cannonballs. Seen from ABOVE at about 32 degrees, around 110-140 px long on a phone. It must read as a real warship, clearly bigger and more menacing than a rowing boat and clearly smaller than a galleon.

STYLE
Stylized, hand-painted, chunky, toy-like. Original design, nothing copied from any game, film or brand. Strong silhouette, saturated colors, clear light/dark contrast, smallest detail not thinner than 2% of the ship length.

SHAPE (bow points +Z)
- Slim, fast-looking hull with a pointed bow and a small raised stern castle with a lantern.
- Two masts (fore and main) with dark ragged sails, a skull-and-crossed-cutlasses emblem on the main sail readable from above, a small crow's nest, a flag on the main mast.
- 3 cannon ports with visible cannons on each side (6 total), a bow gun, barrels and crates on deck, a captain's wheel at the stern.

PARTS (separate nodes, English names, pivot at the joint)
Hull, Deck, Figurehead, Mast_Fore, Mast_Main, Sail_Fore, Sail_Main (pivot at the top of the mast), Flag, Lantern (glowing), Cannons_L, Cannons_R, Bow_Gun, Cargo.

COLORS
Hull dark brown #3A2A1C with lighter planks #6A4A2A and gold trim #B8863A; deck #8A6A40; sails charcoal #2A2A32 with off-white emblem #E9E4D6; iron #1B1F26; lantern warm yellow #FFE27A (emissive); flag black with off-white skull; crates #C49A5C.

TRIANGLES: 4,500 to 7,000 total, never more than 8,000.

GEOMETRY
- glTF axes: +Y up, front (bow) toward +Z. Origin at bottom center: lowest point at y = 0, centered on X and Z.
- Model only the part above the waterline; flat bottom at y = 0, no keel, no water.
- Longest horizontal dimension (bow to stern) is exactly 1.0 unit.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts, flat on planks and boxes).

MATERIALS (critical)
- At most 8 materials, descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for wood, cloth, rope; metal up to 0.3 max) and roughnessFactor between 0.45 and 0.9.
- Glowing parts use emissiveFactor with their glow color (+ same baseColor). Opaque only (alphaMode OPAQUE). Textures optional, embedded 512 PNG; vertex colors also fine.

DO NOT INCLUDE: lights, cameras, ground plane, water, background, text, animations, or people.

VERIFICATION (run after exporting, show the output)
1. Reload with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor.
2. Confirm: lowest y = 0.0 (within 0.01), longest horizontal size = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, all required nodes exist.
3. Render a preview from above-front at 32 degrees on a dark blue background, and a second one from above-behind.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## 2. Galeón del Capitán (jefe del Asedio)

```
You are a careful 3D technical artist. Build ONE low-poly game asset with Python (trimesh + numpy, PIL for textures), export it as a single binary .glb and let me download it. Game: "Faro en la Tormenta", a mobile tower-defense (a coastal wall defending against sea creatures and pirates at night, stormy sea).

Before coding, reply with a short checklist confirming every rule. After exporting, run the verification and show the report.

ASSET: "Galeon del Capitan" (pirate captain's galleon, boss of the Pirate siege). File name: barco-capitan.glb

ROLE IN THE GAME
It is the boss of the siege: heavy, slow, lots of health, fires heavy arcing cannonballs while an escort attacks. Seen from ABOVE at about 32 degrees, around 160-200 px long on a phone. It must look like the captain's flagship: richer, darker and more imposing than the normal pirate ship, and clearly smaller than the mega ship.

STYLE
Stylized, hand-painted, chunky, toy-like, menacing. Original design, nothing copied from any game, film or brand. Strong silhouette, saturated colors, smallest detail not thinner than 2% of the ship length.

SHAPE (bow points +Z)
- Broad, heavy hull with a rounded armored bow and a big carved horned sea-serpent figurehead, a tall stern castle with a large glowing lantern and gold-trimmed windows.
- Three masts with large dark sails; main sail with a big original skull emblem and a red band; a long red captain's pennant on the main mast.
- 5 cannons on each side (10 total) with glowing orange muzzles, a bow gun, a captain's wheel on the stern castle, stairs, barrels, crates, rope coils, hanging lanterns.

PARTS (separate nodes, English names, pivot at the joint)
Hull, Deck, Figurehead, Mast_Fore, Mast_Main, Mast_Mizzen, Sail_Fore, Sail_Main, Sail_Mizzen (pivot at the top of each mast), Flag, Lantern (glowing), Cannons_L, Cannons_R, Bow_Gun, Cargo.

COLORS
Hull very dark brown #2A1E15 with planks #5B4128 and gold trim #C8963A; deck #7A5A36; sails charcoal #26262E with off-white emblem #E9E4D6 and red band #C0392B; iron #1B1F26 with ember orange accents #FF7A2E (emissive muzzles); lanterns #FFE27A (emissive); pennant red #C0392B; crates #C49A5C.

TRIANGLES: 7,000 to 10,000 total, never more than 12,000.

GEOMETRY
- glTF axes: +Y up, front (bow) toward +Z. Origin at bottom center: lowest point at y = 0, centered on X and Z.
- Model only the part above the waterline; flat bottom at y = 0, no keel, no water.
- Longest horizontal dimension (bow to stern) is exactly 1.0 unit.
- Closed meshes, normals OUTWARD, no inverted or duplicate faces, NORMAL attribute on every mesh (smooth on round parts, flat on planks and boxes).

MATERIALS (critical)
- At most 8 materials, descriptive English names.
- EVERY material explicitly sets pbrMetallicRoughness.metallicFactor (0.0 for wood, cloth, rope; metal up to 0.3 max) and roughnessFactor between 0.45 and 0.9.
- Glowing parts use emissiveFactor with their glow color (+ same baseColor). Opaque only (alphaMode OPAQUE). Textures optional, embedded 512 PNG; vertex colors also fine.

DO NOT INCLUDE: lights, cameras, ground plane, water, background, text, animations, or people.

VERIFICATION (run after exporting, show the output)
1. Reload with trimesh and print: total triangles, bounding box min/max, all node names, and for every material its name, metallicFactor, roughnessFactor, emissiveFactor.
2. Confirm: lowest y = 0.0 (within 0.01), longest horizontal size = 1.0 (within 0.02), every metallicFactor explicitly set, triangles within budget, all required nodes exist.
3. Render a preview from above-front at 32 degrees on a dark blue background, and a second one from above-behind.
If any check fails, fix it and re-run before giving me the file.

Reply now only with the checklist, then build the asset.
```

---

## Al recibirlos
1. Copiar a `assets/models/barco-pirata.glb` y `barco-capitan.glb`.
2. `ONLY=barco-pirata python3 tools/glb-sprite/bake-barcos.py` (y lo mismo con `barco-capitan`).
3. Subir `len`/`BASE_R` para que se vean más grandes y revisar el aviso de la Costa y el Bestiario.
