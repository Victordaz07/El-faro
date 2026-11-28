# Faro en la Tormenta: formas evolucionadas de las armas (Costa, nivel 4+)

Hoy, al llegar al nivel 4, cada arma elige una de dos ramas pero **se ve igual** (con un aura y un emblema provisionales). Con estos 8 modelos 3D cada rama se transforma de verdad: otra silueta, otros materiales, más grande.

## Cómo hacerlo
1. Chat nuevo en ChatGPT **por modelo**. Pega el **prompt maestro de `docs/costa-3d.md`** y espera el checklist.
2. Pega el prompt de abajo. Revisa la vista previa y el reporte.
3. Descarga el `.glb` con **el nombre exacto** y mándalos en un zip.

## Reglas comunes (ya van incluidas en cada prompt)
- Mismo tamaño y origen que la forma base (dimensión mayor 1.0, origen abajo al centro, FRENTE = +Z).
- **Mismos nombres de nodos que la base** (`Base`, `Head`, `Barrel`/`Bow`/`Bolt`/`Tube`/`Lamp`/`Roof`) para que el retroceso y el giro funcionen.
- Debe verse **claramente distinta y más imponente** que la base (se usa en niveles 4-6), pero reconocible como la misma arma.
- Presupuesto: 3,000 a 6,000 triángulos. Máximo 6 materiales.

| Archivo | Rama | Qué cambia |
|---|---|---|
| `arma-canon-1.glb` | 💥 Bombarda | Bala enorme y lenta con área |
| `arma-canon-2.glb` | 🎯 Metralla | Tres bocas, dispara a objetivos distintos |
| `arma-ballesta-1.glb` | 🦂 Escorpión | Virote pesado que atraviesa corazas |
| `arma-ballesta-2.glb` | ⚡ Repetidora | Cargador y dos virotes, muy rápida |
| `arma-mortero-1.glb` | 🔥 Incendiario | Quema: brasas y llamas |
| `arma-mortero-2.glb` | 🎆 Racimo | Bomba que se parte en cuatro |
| `arma-luz-1.glb` | ✨ Cegadora | Lámpara gigante con lentes de destello |
| `arma-luz-2.glb` | ☀️ Lupa ardiente | Haz estrecho con lente de cristal |

---

### 1. Bombarda (`arma-canon-1.glb`)
```
Asset: arma-canon-1.glb - a huge short-barreled bombard (siege mortar-cannon), the evolved form of the base cannon (arma-canon.glb).
Size: longest dimension 1.0 unit. Origin at bottom center of the carriage. FRONT (+Z) is the muzzle direction.
Parts (separate nodes, same names as the base): "Base" (heavy reinforced wooden carriage with thick iron-banded wheels, fixed), "Head" (swivel, rotates around Y), "Barrel" (child of Head; a very wide, short, flared-mouth barrel, much fatter than the base cannon, pivot at the trunnions, recoils along -Z).
Design: obviously bigger and heavier than the base cannon, a huge bell-shaped muzzle with a thick bronze ring and a glowing orange core visible inside, riveted iron plates, a small stack of oversized round shells beside the carriage. Dark iron with bronze and warm wood.
Materials (max 6): dark iron, bronze, wood, dark wood, orange emissive core, light iron.
Triangle budget: 3,000 to 5,500.
```

### 2. Metralla (`arma-canon-2.glb`)
```
Asset: arma-canon-2.glb - a triple-barrel rotating cannon battery, the evolved form of the base cannon.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction.
Parts (same names as the base): "Base" (wooden carriage with iron frame, fixed), "Head" (rotates around Y), "Barrel" (child of Head; a bundle of three slim iron barrels fanned slightly apart, held by two thick iron rings, pivot at the trunnions, recoils along -Z).
Design: three clearly separate barrels (each at least 5% of the size thick) so the silhouette reads as a trio, light steel with blue-gray tint and brass rings, a small ammunition drum on the side.
Materials (max 6): steel, light steel, brass, wood, dark wood, dark interior.
Triangle budget: 3,000 to 5,500.
```

### 3. Escorpión (`arma-ballesta-1.glb`)
```
Asset: arma-ballesta-1.glb - a heavy scorpio (giant armor-piercing bolt thrower), the evolved form of the base ballista.
Size: longest dimension 1.0 unit. Origin at bottom center of the post. FRONT (+Z) is the firing direction.
Parts (same names as the base): "Base" (thick wooden post and iron-braced tripod, fixed), "Head" (rotates around Y, holds a long reinforced stock), "Bow" (child of Head; short, very thick composite limbs with iron reinforcement and a double cord, pivot at the center), "Bolt" (child of Head; one huge spear-like bolt with a big dark-steel head, lying in the groove).
Design: heavier and darker than the base ballista, a long stock, a huge bolt with a wide diamond-shaped steel tip, a spring coil drawn as a simple thick spiral. Limbs at least 5% of the size thick.
Materials (max 6): dark wood, wood, dark steel, bright steel tip, cord, brass.
Triangle budget: 3,000 to 5,500.
```

### 4. Repetidora (`arma-ballesta-2.glb`)
```
Asset: arma-ballesta-2.glb - a repeating crossbow with a magazine, the evolved form of the base ballista.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction.
Parts (same names as the base): "Base" (lighter wooden tripod, fixed), "Head" (rotates around Y), "Bow" (child of Head; two slim curved limbs, light and springy, with a pale cord, pivot at the center), "Bolt" (child of Head; two bolts side by side in the groove).
Design: a tall box magazine on top of the stock full of visible bolts, a small crank on the side, light bright wood with brass fittings, looks fast and nimble.
Materials (max 6): light wood, wood, brass, iron, cord, bolt metal.
Triangle budget: 3,000 to 5,500.
```

### 5. Incendiario (`arma-mortero-1.glb`)
```
Asset: arma-mortero-1.glb - a fire mortar that throws burning pitch, the evolved form of the base mortar.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction.
Parts (same names as the base): "Base" (iron-bound plate with two small pitch barrels attached, fixed), "Head" (rotates around Y), "Tube" (child of Head; fat tube tilted about 55 degrees up, blackened, with glowing orange cracks and a bigger flared mouth full of embers; pivot at the bottom, recoils downward).
Design: charred dark metal, red-orange emissive cracks along the tube, a visible flame lick at the mouth (solid stylized flame shape, no particles), a tank of pitch on one side.
Materials (max 6): charred iron, dark bronze, wood, red-orange emissive, yellow emissive flame, dark interior.
Triangle budget: 3,000 to 5,000.
```

### 6. Racimo (`arma-mortero-2.glb`)
```
Asset: arma-mortero-2.glb - a cluster mortar with several tubes, the evolved form of the base mortar.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction.
Parts (same names as the base): "Base" (wide square plate, fixed), "Head" (rotates around Y), "Tube" (child of Head; a tight cluster of four short fat tubes tilted 55 degrees up, joined by two iron rings, each with a small yellow-gold glowing rim; pivot at the bottom, recoils downward).
Design: four clearly distinct tube mouths visible from above, bronze-gold and iron, a pile of small round bombs beside it, cheerful and chunky.
Materials (max 6): bronze, gold, iron, wood, yellow emissive rims, dark interior.
Triangle budget: 3,000 to 5,000.
```

### 7. Cegadora (`arma-luz-1.glb`)
```
Asset: arma-luz-1.glb - a coastal light tower with a huge flashing lantern, the evolved form of the base light.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the direction the lamp faces.
Parts (same names as the base): "Base" (taller stone tower, fixed), "Lamp" (rotates around Y; an oversized lantern with a big Fresnel-style stacked lens and two small side reflectors, pale glowing yellow-white), "Roof" (child of Lamp; a small conical cap with a spike).
Design: bigger and brighter than the base light, the lens clearly layered in rings, a gold ring around the lantern, pale stone tower with a dark band, strong yellow-white emissive.
Materials (max 6): stone, dark stone, gold, glass (emissive pale yellow), iron, roof copper.
Triangle budget: 3,000 to 5,000.
```

### 8. Lupa ardiente (`arma-luz-2.glb`)
```
Asset: arma-luz-2.glb - a coastal light that focuses a narrow burning beam through a big glass lens, the evolved form of the base light.
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the direction the lens faces.
Parts (same names as the base): "Base" (squat stone tower with a bronze frame, fixed), "Lamp" (rotates around Y; a large round magnifying lens in a thick bronze ring on a short arm, glowing orange at its center), "Roof" (child of Lamp; a small bronze hood above the lens).
Design: a single big round lens clearly visible from behind and above, warm orange-gold glow at its center (emissive), bronze ring with small gear teeth, looks hot and focused rather than bright and wide.
Materials (max 6): stone, dark stone, bronze, glass (emissive orange), iron, gold.
Triangle budget: 3,000 to 5,000.
```

---

## Qué hace Claude cuando llegan
1. Copiar los 8 `.glb` a `assets/models/` y correr `npx esbuild tools/glb-sprite/fase2.js --bundle --format=iife --outfile=tools/glb-sprite/fase2.bundle.js` y `python3 tools/glb-sprite/bake-costa.py`. El horneado detecta solo los `arma-<arma>-<1|2>.glb` que existan y escribe `assets/art/costa/arma-<arma>-<rama>.webp` + `-base.webp` + `meta.json`.
2. El juego los usa solo (`weaponArt(id, br)` en art.ts): desaparecen el emblema y el tamaño extra provisionales y el árbol de ramas muestra el modelo propio.
