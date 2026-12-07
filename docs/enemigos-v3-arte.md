# Faro en la Tormenta: enemigos y jefes nuevos (versión 3)

## Por qué cambiamos de método

Los modelos actuales los hizo ChatGPT **escribiendo código en Python** que junta esferas y cilindros. Por eso se ven simples: ese método no da para más, por mucho que se le pida.

El método nuevo:

1. **ChatGPT pinta cada criatura** con su generador de imágenes, en el mismo estilo de los retratos de jefes, los íconos y el logo (es en lo que es muy bueno). Por cada una pide **3 vistas**: de frente, de espaldas y desde arriba.
2. **Esas imágenes se convierten en un modelo 3D** con una herramienta de imagen → 3D (Tripo o Meshy; las dos tienen créditos gratis y aceptan varias vistas). Salen modelos esculpidos y con textura, mucho más detallados que los de ahora.
3. **Yo los convierto en sprites**: los mismos 16 ángulos y animación que hoy, a mayor resolución. Las piezas que se mueven o se rompen (pinzas, colas, placas, anillos, señuelos) se piden aparte para que sigan funcionando.

**Qué me mandas:** el `.glb` de cada criatura (o las 3 imágenes, si prefieres que intente yo la conversión). Ponles el nombre de archivo que dice cada prompt.

---

## Cómo usar los prompts

1. Abre un chat nuevo en ChatGPT por cada **mundo** (no por criatura: así mantiene el mismo estilo entre las del mundo).
2. Pega primero el **prompt maestro**.
3. Pega el prompt de cada criatura. Te da la vista de frente.
4. Pídele las otras dos vistas con el **prompt de vistas**.
5. Si algo no te gusta, pídele cambios **sin regenerar desde cero** («same creature, but…»), para que no cambie el diseño.

---

## Prompt maestro (pegar una vez al inicio de cada chat)

```
You are the lead creature artist for "Faro en la Tormenta", a premium mobile game: a lighthouse on a tiny island defends itself at night from sea creatures and colossal bosses. I will describe creatures one by one. For each, generate ONE image following ALL of these rules, every time:

PURPOSE: the image will be converted into a 3D model by an image-to-3D tool, so it must be a clean character render, not an illustration of a scene.

STYLE
- Stylized hand-painted 3D, premium mobile game quality: chunky, appealing, readable shapes with RICH surface detail (scales, shell ridges, barnacles, coral growths, scars, wet highlights, painted color variation).
- Saturated colors with clear light/dark contrast. Glowing parts (eyes, lava, bioluminescence) glow clearly.
- Big expressive eyes and a strong, simple silhouette: in the game it is seen small on a phone, from above.
- Original design only: nothing copied from any game, film or brand.

FRAMING (critical for the 3D conversion)
- ONE creature only, the whole body visible and centered, filling about 80% of the frame, nothing cut off.
- Three-quarter view from the front, camera slightly above (about 30 degrees down), creature facing the camera.
- Neutral, symmetric pose; limbs, fins, claws and tentacles clearly separated from the body (not crossing in front of it), mouth closed unless I say otherwise.
- Plain flat light grey background (#D8D8D8). No water, no splashes, no ground, no cast shadow, no props, no text, no frame, no logo.
- Soft even studio lighting from the top-left; no dramatic rim light, no fog, no motion blur, no depth of field.
- Square image.

Reply only "Ready" now; I will send the first creature.
```

## Prompt de vistas (después de cada criatura)

```
Now the SAME creature, identical design, proportions, colors and details, same background and lighting, in two more images:
1) seen from behind, three-quarter back view, camera slightly above;
2) seen straight from above (top-down view), the front pointing to the top of the image.
Do not redesign anything.
```

---

## Bahía Tranquila (mundo 1)

### Cangrejo · `enemigo-cangrejo`
```
Creature: "Crab", the basic melee enemy. A chunky sea crab with a wide rounded shell covered in small barnacles and a little patch of seaweed, two big raised pincers held forward, four legs per side clearly separated, short eye stalks with big glossy black eyes. Colors: coral red shell #E2533A with warm orange highlights #FF9A6B, cream underside #FFE3CC, darker red joints #8E2416.
```

### Medusa · `enemigo-medusa`
```
Creature: "Jellyfish", a slow floating enemy that stings. A round bell-shaped jellyfish with a softly frilled rim, a glowing pink core inside, two cute but eerie eyes on the front of the bell, and 8 thick ribbon tentacles hanging down and spreading outward (not tangled). Colors: bubblegum pink bell #FF8BC2 fading to pale pink #FFD6EA, magenta rim #D4378F, glowing core #FFC1E3. Render it as opaque glossy jelly (not transparent).
```

### Sardina · `enemigo-sardina`
```
Creature: "Sardine", a tiny fast fish that comes in schools. A small sleek fish with a pointed snout, big eye, forked tail and a slightly cheeky expression; scales clearly painted. Colors: silver-blue back #5B8DB8 with a shimmering silver belly #E6F1FA and a thin turquoise stripe #4FD6D0 along the side.
```

### Anguila eléctrica · `enemigo-anguila`
```
Creature: "Electric eel", charges up and zaps the lighthouse from a distance. A long thick eel body in a gentle S curve (the whole body visible, not coiled on itself), a frilled fin running along the back, a wide grumpy face with small teeth, and glowing electric spots along the body. Colors: deep blue-green #1F5E6E with darker back #123A45, yellow-green belly #C9E26B, glowing electric yellow spots and eyes #FFF05A.
```

### Pez globo · `enemigo-pez-globo`
```
Creature: "Pufferfish", shoots spines at the lighthouse. A round, fully inflated pufferfish covered in thick cone-shaped spines (big enough to read), tiny fins, small tail, pouty mouth and big worried eyes. Colors: sandy yellow #F2C14E with brown spots #9A6A2E, pale belly #FFF2C7, spine tips darker brown #6B4420.
```

### Tortuga · `enemigo-tortuga`
```
Creature: "Sea turtle", a slow, very resistant tank. A big sea turtle swimming forward, with a high domed shell made of thick hexagonal plates covered in moss, barnacles and old scratches, four large flippers spread to the sides, a wise but stubborn face. Colors: shell olive green #6E8B3D with darker plate seams #3E5122 and lighter plate centers #A2B865, skin teal-grey #5F8A86 with pale spots.
```

### Ermitaño · `enemigo-ermitano`
```
Creature: "Hermit crab", hides in its shell and resists damage. A hermit crab carrying a large spiral sea shell decorated with small corals and a tiny starfish stuck to it, with its head, two pincers (one bigger) and legs coming out of the shell opening at the front; curious big eyes on stalks. Colors: shell creamy ivory #F3E3C3 with terracotta stripes #C9733E, crab body purple-red #A8435E with orange claws #F08A4B.
```

### Caballito sanador · `enemigo-caballito`
```
Creature: "Healer seahorse", floats behind and heals other creatures. An upright seahorse leaning forward, big rounded head with a long tube snout, a crest of soft frills on top, curved belly, tail curling into a spiral, small fan fin on the back, and a soft healing aura of glowing spots along the back. Colors: mint green #5FD8A5, pale belly #C9FFE6, dark green ridges #1F7A5A, glowing turquoise spots #7EF0C0.
```

### Estrella de mar · `enemigo-estrella`
```
Creature: "Starfish", splits in two when defeated. A thick five-armed starfish lying flat, arm tips slightly curled up, a domed center with two cute eyes, rows of round bumps along every arm. Colors: warm orange #FF9F6B with peach bumps #FFD9B3 and darker burnt-orange edges #C2461F. In this one, show it from above at a steeper angle (about 60 degrees) so the five arms read well.
```

## Arrecife Rojo (mundo 2)

### Langosta acorazada · `enemigo-langosta`
```
Creature: "Armored lobster", a tank whose shell must be cracked. A long lobster with two huge crushing claws held forward, a fanned segmented tail, long antennae curving outward, thin legs, and a THICK riveted armor shell over its head and back with raised edges, clearly heavier and harder than the rest of the body. Colors: crimson #C23A26, armor dark red #6A140B with bright edge highlights #FFC2A8, claw tips pale #FFD2C0.
```

### Pez león · `enemigo-pez-leon`
```
Creature: "Lionfish", poisons the lighthouse with its spines. A compact fish with a dramatic crown of long venomous fin spines fanning out on top and to both sides like feathers (the crown is its silhouette, make it big), fan-shaped side fins, small tail, a proud angry face. Colors: bold stripes of orange-red #E0582C and cream #FFF1E6 across body and spines, spine tips dark red #8A1F10.
```

## Mar Helado (mundo 3)

### Narval · `enemigo-narval`
```
Creature: "Narwhal", aims and charges at the lighthouse. A chunky narwhal with a torpedo body, short flippers, wide tail flukes and a LONG thick spiral tusk pointing forward (its signature), frost on its back. Colors: pale blue-grey back #9FB6C6 fading to a white belly #F2F8FC, darker grey spots #4C6273, ivory tusk #F5ECD6 with a darker spiral groove #96825F.
```

### Foca · `enemigo-foca`
```
Creature: "Seal", dives underwater where the light can't reach it. A plump sleek seal with a round head, huge dark glossy eyes, whiskers, front flippers to the sides, rear flippers like a tail, slightly arched back, a mischievous expression. Colors: silver-grey back #8C9EAC with dark speckles #4A5A66, light belly #D4DDE4, flippers #6D7F8D.
```

## Volcán Submarino (mundo 4)

### Pez ígneo · `enemigo-pez-igneo`
```
Creature: "Firefish", spits fireballs from afar. A round angry fish with a big half-open mouth glowing inside, a spiky dorsal fin shaped like flames, a flame-shaped tail, and a body of dark cooled lava with cracks glowing from inside like hot coals. Colors: charcoal red #8A2A10, glowing cracks orange-yellow #FF8A3D with a bright core #FFE7A3, flame fins #FF6A1A, pale yellow eyes.
```

### Tortuga volcánica · `enemigo-tortuga-volcanica`
```
Creature: "Volcanic turtle", a heavy tank that releases lava crabs when defeated. A big sea turtle whose shell is a small VOLCANO: rough black basalt plates rising to a crater with glowing lava inside and a thin wisp of smoke, two tiny lava crabs peeking out of the cracks; four flippers, head forward with glowing eyes. Colors: basalt #2A2420 and dark brown #4E3C30, lava #FF7A1A, skin dark grey-brown #5C4E44, eyes #FFB35C.
```

## El Abismo (mundo 5)

### Rape abisal · `enemigo-rape`
```
Creature: "Abyssal anglerfish", its lure weakens the lighthouse's light. A heavy round anglerfish with a huge mouth full of needle teeth (mouth slightly open), small fins, short tail, and a long curved stalk from its forehead holding a glowing lure bulb in front of the face. Colors: dark slate #232C3B with lighter bumps #4A5A70, bone-white teeth #E9EDF2, lure glowing cyan #5EE7FF with a white core, small pale cyan eyes.
```

### Medusa fantasma · `enemigo-medusa-fantasma`
```
Creature: "Ghost jelly", sometimes turns intangible. A tall bell-shaped jellyfish with a scalloped rim, long flowing ribbon tentacles spreading outward, a glowing heart-shaped core inside the bell and two hollow glowing eyes on the front. Colors: pale lavender-white #E8E6FF, violet edges #9C8CFF, ribbons #CFC8FF, glowing core and eyes #B9A8FF. Render it as opaque glossy jelly (the game makes it translucent).
```

---

## Jefes

Los jefes llevan piezas que en el juego son objetivos aparte (se rompen una por una). Por eso cada jefe se pide en **dos imágenes separadas: el cuerpo sin esas piezas y la pieza sola**. Yo las coloco en su lugar.

Para los jefes agrega esto al prompt maestro (pégalo justo después de «Ready»):

```
For bosses: they are colossal, ancient and menacing, the most detailed characters in the game. Make the surface extremely rich (scars, barnacles, corals, cracks, ornaments) while keeping the big shapes readable from above. Same framing rules as before.
```

### Kraken (Bahía) · cuerpo `jefe-kraken` + tentáculo `kraken-tentaculo`
```
Boss: "Kraken", colossal ancient sea monster of the Calm Bay. Only its HEAD and the start of its arms rise from the sea: a huge rounded head with a crest of bony brow spikes, two enormous glowing yellow eyes with slit pupils, a beaked mouth slightly open, scars and barnacles on top of the head, and 6 thick arms spreading out flat to the sides and back, each ending in a curl, suckers visible. Show it as if cut at the waterline (flat bottom), WITHOUT any raised attacking tentacle. Colors: deep purple #4B2A6E with violet highlights #8A5CC2, pale lilac suckers #E6CFF5, eyes #FFD84A.
```
```
Now a separate image: ONE single attacking tentacle of the same Kraken, standing straight up, tapering from a thick base to a thinner tip that ends in a spiked bony club, suckers along the inner side, same colors and detail. Straight vertical, no curl, whole tentacle visible.
```

### Rey Cangrejo (Arrecife) · cuerpo `jefe-cangrejo` + pinza `jefe-cangrejo-pinza`
```
Boss: "Crab King", colossal armored crab of the Red Reef. A huge wide domed carapace with a jagged front edge, ridges, red coral growths, barnacles, two old anchors and broken spears stuck in it, and a CROWN of red coral and pearls on top over the eyes; two eyes on thick stalks with glowing yellow pupils; small mandibles; thick armored legs. Draw it WITHOUT its two big claws (the claw stumps visible at the front sides). Colors: deep crimson #A4241A with orange highlights #F0703A, dark seams #4A0E08, coral crown #FF4D5E with pearl white #F4F0E8.
```
```
Now a separate image: ONE single giant claw of the same Crab King (its right claw), seen from the side, open, with jagged teeth on the inner edges, armored plates, barnacles and coral, same colors and detail. Only the claw and its arm joint.
```

### Serpiente de Hielo (Mar Helado) · cabeza `jefe-serpiente` + anillo `jefe-serpiente-anillo`
```
Boss: "Ice Serpent", colossal sea serpent of the Frozen Sea. Its thick neck rises from the water in a gentle S curve ending in a long draconic head (original design) with a frill of ice-blue fins, a crown of jagged ice crystals along the head and neck, big glowing pale-cyan eyes and icicle-like teeth, mouth slightly open with a cold glow inside. Show it cut at the waterline. Colors: deep teal-blue scales #1E4E6E, ice-blue belly #5FA8C8, frost #DDF3FF, ice crystals pale cyan #A8E6FF glowing slightly.
```
```
Now a separate image: ONE arch of the same serpent's body breaking the water surface, a thick half-loop of scaled body coming out and going back into the water, with ice crystal spikes along its top. Cut flat at the waterline on both ends. Same colors and detail.
```

### Titán de Magma (Volcán) · cuerpo `jefe-titan` + placa `jefe-titan-placa`
```
Boss: "Magma Titan", colossal golem of the Undersea Volcano. A massive hunched torso of black volcanic rock rising from the sea up to the waist, a small head sunk between huge shoulders with glowing lava eyes and a rock jaw, smoking volcanic vents on its back, two enormous arms with giant fists resting near the water. Draw it WITHOUT armor: its chest shows a big glowing MAGMA CORE and glowing lava seams everywhere. Cut at the waterline. Colors: basalt black #1E1A18 and dark brown #3B2E26, lava orange #FF6A1A with a yellow-white core #FFE38A.
```
```
Now a separate image: ONE single armor plate of the same Titan, a thick slab of cracked basalt with lava glowing in the cracks, slightly curved like a piece of armor, seen from the front. Same colors and detail.
```

### Leviatán (Abismo) · cabeza `jefe-leviatan` + señuelo `jefe-leviatan-senuelo`
```
Boss: "Leviathan", final boss, ancient abyssal monster (part deep-sea fish, part sea dragon). Its colossal head breaks the surface, half submerged, facing the camera: a huge jaw with rows of needle teeth (slightly open), several pairs of small glowing eyes and two big ones, bony plates and spikes along the skull, long whisker-like barbels, rows of bioluminescent spots along the head. Cut at the waterline. Colors: near-black blue #0E1626 and dark slate #26324A, bone-white teeth #E9EDF2, bioluminescence cyan #5EE7FF and violet #9C7BFF.
```
```
Now a separate image: ONE glowing lure of the same Leviathan floating on the water: a bioluminescent bulb on a short fleshy stalk coming out of the water, with thin glowing filaments hanging around it and a halo of small glowing orbs. Same colors and detail.
```

---

## Qué no va aquí

- **Barcos pirata, capitán y mega barco:** ya tienen modelos propios aparte; si también quieres rehacerlos, te armo sus prompts.
- **Cangrejito de lava y estrella pequeña:** usan el cangrejo y la estrella teñidos y más chicos.
