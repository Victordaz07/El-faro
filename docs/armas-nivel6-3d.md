# Faro en la Tormenta: forma final de las armas de la Costa (nivel 6)

Hoy las armas llegan al **nivel 4** y eligen una rama (8 formas, ya integradas). Del 4 al 6 solo suben números. Estas 8 **formas finales** se activan al llegar al **nivel 6 (máximo)**: la silueta crece otra vez y el arma gana un efecto extra. Así el nivel 6 se siente como una meta.

## Cómo hacerlo
1. Chat nuevo en ChatGPT **por modelo**. Pega el **prompt maestro de `docs/costa-3d.md`** y espera el checklist.
2. **Adjunta la imagen de la forma actual** (la vista previa de `arma-<arma>-<rama>.glb`, o el ícono `wi-<arma>-<rama>.webp`) y pega el prompt de abajo, para que la forma final sea claramente su hermana mayor.
3. Descarga el `.glb` con **el nombre exacto** y mándalos en un zip (además de los íconos pintados, ver más abajo).

## Reglas comunes (van incluidas en cada prompt)
- Mismo tamaño y origen que la forma de nivel 4: dimensión mayor 1.0, origen abajo al centro, FRENTE = +Z.
- **Mismos nombres de nodos que la rama** para que retroceso y giro funcionen.
- Más grande, más rica y más imponente que la forma de nivel 4, pero reconociblemente la misma arma y con **el mismo color de rama**.
- 4,000 a 7,000 triángulos, máximo 6 materiales; `metallicFactor` explícito en todos y `roughnessFactor` 0.45-0.9; partes brillantes con `emissiveFactor`.

| Archivo | Viene de | Forma final | Efecto extra que le daré al nivel 6 |
|---|---|---|---|
| `arma-canon-1-max.glb` | canon-1 | **Gran Bombarda** | Even more damage, and the shell leaves a short-lived burning crater. |
| `arma-canon-2-max.glb` | canon-2 | **Tormenta de plomo** | Five shots at once. |
| `arma-ballesta-1-max.glb` | ballesta-1 | **Gran Escorpión** | The bolt pierces through and hits a second creature behind. |
| `arma-ballesta-2-max.glb` | ballesta-2 | **Ráfaga** | Even faster, firing two bolts each time. |
| `arma-mortero-1-max.glb` | mortero-1 | **Volcán** | The hit area keeps burning on the water for a few seconds. |
| `arma-mortero-2-max.glb` | mortero-2 | **Colmena** | The bomb splits into six blasts. |
| `arma-luz-1-max.glb` | luz-1 | **Faro solar** | Flashes come more often and blind creatures for longer. |
| `arma-luz-2-max.glb` | luz-2 | **Rayo del sol** | The beam burns even more and chains to a nearby creature. |

---

### 1. Gran Bombarda (`arma-canon-1-max.glb`)
```
Asset: arma-canon-1-max.glb - a colossal siege bombard, the final form of the Bombarda (arma-canon-1).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-canon-1.glb.
Parts (separate nodes, same names as arma-canon-1.glb): Base, Head, Barrel (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: Even bigger and heavier than the Bombarda: a gigantic flared bell muzzle with two thick bronze rings and a blazing orange-white core, a double-width reinforced carriage on four iron-banded wheels, chains, a small crane arm with an oversized shell hanging beside it, golden laurel-like trim on the carriage, a tiny crown-shaped crest on the breech. Dark iron, bronze and gold, warm wood. Must clearly read as the bigger, richer, more majestic sibling of arma-canon-1, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 2. Tormenta de plomo (`arma-canon-2-max.glb`)
```
Asset: arma-canon-2-max.glb - a five-barrel rotary battery cannon, the final form of the Metralla (arma-canon-2).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-canon-2.glb.
Parts (separate nodes, same names as arma-canon-2.glb): Base, Head, Barrel (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A fan of FIVE short barrels in a rotating cluster held by thick iron rings, a big brass ammo drum on top full of visible balls, ammo belts, a taller reinforced carriage, glowing blue-white muzzle rims. Steel blue iron, brass, dark wood. Must clearly read as the bigger, richer, more majestic sibling of arma-canon-2, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 3. Gran Escorpión (`arma-ballesta-1-max.glb`)
```
Asset: arma-ballesta-1-max.glb - a giant siege scorpion, the final form of the Escorpión (arma-ballesta-1).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-ballesta-1.glb.
Parts (separate nodes, same names as arma-ballesta-1.glb): Base, Head, Bow, Bolt (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A massive twin-arm siege crossbow with thick laminated limbs wrapped in iron bands, a huge armor-piercing bolt as long as the weapon with a broad steel head and a glowing amber tip, a heavy winch drum with a crank, a wide sturdy timber frame with iron corner plates, a gold-trimmed crest. Warm wood, dark iron, gold, amber emissive. Must clearly read as the bigger, richer, more majestic sibling of arma-ballesta-1, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 4. Ráfaga (`arma-ballesta-2-max.glb`)
```
Asset: arma-ballesta-2-max.glb - a twin repeating crossbow with two magazines, the final form of the Repetidora (arma-ballesta-2).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-ballesta-2.glb.
Parts (separate nodes, same names as arma-ballesta-2.glb): Base, Head, Bow, Bolt (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: TWO tall box magazines side by side on the stock, packed with visible bolts, two slim springy bows stacked, a bigger brass crank and a spinning-gear mechanism, bright wood with polished brass and green-mint emissive accents on the cords and gears. Must clearly read as the bigger, richer, more majestic sibling of arma-ballesta-2, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 5. Volcán (`arma-mortero-1-max.glb`)
```
Asset: arma-mortero-1-max.glb - a volcanic fire mortar, the final form of the Incendiario (arma-mortero-1).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-mortero-1.glb.
Parts (separate nodes, same names as arma-mortero-1.glb): Base, Head, Tube (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A huge tube shaped like a small volcano cone: blackened rock-like iron with glowing red-orange lava cracks running down, a molten rim at the mouth with a solid stylized flame crown (no particles), two pitch tanks with valves, a heavy charred plate base with spikes. Charred iron, lava emissive, yellow flame, dark bronze. Must clearly read as the bigger, richer, more majestic sibling of arma-mortero-1, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 6. Colmena (`arma-mortero-2-max.glb`)
```
Asset: arma-mortero-2-max.glb - a cluster-bomb hive mortar, the final form of the Racimo (arma-mortero-2).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-mortero-2.glb.
Parts (separate nodes, same names as arma-mortero-2.glb): Base, Head, Tube (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A wide fat tube with a ring of six smaller tubes around its mouth like a honeycomb, golden-yellow glowing rims, a rack of round cluster bombs on the base, brass bands and fuses, a bigger stepped plate. Brass, dark iron, golden-yellow emissive. Must clearly read as the bigger, richer, more majestic sibling of arma-mortero-2, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 7. Faro solar (`arma-luz-1-max.glb`)
```
Asset: arma-luz-1-max.glb - a giant solar lighthouse lamp, the final form of the Cegadora (arma-luz-1).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-luz-1.glb.
Parts (separate nodes, same names as arma-luz-1.glb): Base, Head, Lamp, Roof (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A tall brass lantern tower with a big Fresnel-style glass lens ringed by four small rotating lenses, a golden sun-ray crest on the roof, white-gold emissive lens core, an ornate stone-and-brass base with small steps. White-gold, brass, pale stone. Must clearly read as the bigger, richer, more majestic sibling of arma-luz-1, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

### 8. Rayo del sol (`arma-luz-2-max.glb`)
```
Asset: arma-luz-2-max.glb - a solar burning-glass lamp, the final form of the Lupa ardiente (arma-luz-2).
Size: longest dimension 1.0 unit. Origin at bottom center. FRONT (+Z) is the firing direction. Same scale and footprint as arma-luz-2.glb.
Parts (separate nodes, same names as arma-luz-2.glb): Base, Head, Lamp, Roof (keep the same pivots and the same hierarchy so recoil and rotation keep working).
Design: A large crystal lens in a gold ring held by a swivel yoke, a second smaller focusing lens in front, long copper reflector petals around it like a sun, a copper pipe frame, orange-white emissive focus point. Copper, gold, clear crystal blue-white, orange emissive. Must clearly read as the bigger, richer, more majestic sibling of arma-luz-2, same color identity, original design, nothing copied from any game or brand. Stylized, hand-painted, chunky, toy-like, seen from above at about 32 degrees.
Materials (max 6) with explicit metallicFactor and roughnessFactor; glowing parts with emissiveFactor.
Triangle budget: 4,000 to 7,000.
```

---

## Íconos pintados de las formas finales (8 piezas)

Mismo estilo y mismo prompt maestro de `docs/armas-iconos-arte.md` (PNG transparente 512 × 512, vista 3/4 desde arriba, objeto único centrado, contorno turquesa oscuro #0a2a36). Más imponentes que el ícono de nivel 4, conservando el color de su rama, con **un pequeño destello dorado** en una esquina para que se note que es la forma final.

| Archivo | Qué dibujar |
|---|---|
| `wi-canon-1-max` | Gran Bombarda: a colossal siege bombard. Misma idea del modelo 3D: Even bigger and heavier than the Bombarda: a gigantic flared bell muzzle with two thick bronze rings and a blazing orange-white core, a double-width reinforced carriage on four iron-banded wheels, chains, a small crane arm with an oversized shell hanging beside it, golden laurel-like trim on the carriage, a tiny crown-shaped crest on the breech. |
| `wi-canon-2-max` | Tormenta de plomo: a five-barrel rotary battery cannon. Misma idea del modelo 3D: A fan of FIVE short barrels in a rotating cluster held by thick iron rings, a big brass ammo drum on top full of visible balls, ammo belts, a taller reinforced carriage, glowing blue-white muzzle rims. |
| `wi-ballesta-1-max` | Gran Escorpión: a giant siege scorpion. Misma idea del modelo 3D: A massive twin-arm siege crossbow with thick laminated limbs wrapped in iron bands, a huge armor-piercing bolt as long as the weapon with a broad steel head and a glowing amber tip, a heavy winch drum with a crank, a wide sturdy timber frame with iron corner plates, a gold-trimmed crest. |
| `wi-ballesta-2-max` | Ráfaga: a twin repeating crossbow with two magazines. Misma idea del modelo 3D: TWO tall box magazines side by side on the stock, packed with visible bolts, two slim springy bows stacked, a bigger brass crank and a spinning-gear mechanism, bright wood with polished brass and green-mint emissive accents on the cords and gears. |
| `wi-mortero-1-max` | Volcán: a volcanic fire mortar. Misma idea del modelo 3D: A huge tube shaped like a small volcano cone: blackened rock-like iron with glowing red-orange lava cracks running down, a molten rim at the mouth with a solid stylized flame crown (no particles), two pitch tanks with valves, a heavy charred plate base with spikes. |
| `wi-mortero-2-max` | Colmena: a cluster-bomb hive mortar. Misma idea del modelo 3D: A wide fat tube with a ring of six smaller tubes around its mouth like a honeycomb, golden-yellow glowing rims, a rack of round cluster bombs on the base, brass bands and fuses, a bigger stepped plate. |
| `wi-luz-1-max` | Faro solar: a giant solar lighthouse lamp. Misma idea del modelo 3D: A tall brass lantern tower with a big Fresnel-style glass lens ringed by four small rotating lenses, a golden sun-ray crest on the roof, white-gold emissive lens core, an ornate stone-and-brass base with small steps. |
| `wi-luz-2-max` | Rayo del sol: a solar burning-glass lamp. Misma idea del modelo 3D: A large crystal lens in a gold ring held by a swivel yoke, a second smaller focusing lens in front, long copper reflector petals around it like a sun, a copper pipe frame, orange-white emissive focus point. |

## Al recibirlos
1. `.glb` → `assets/models/` y hornear con `bake-costa.py` a `assets/art/costa/arma-<arma>-<rama>-max.webp`.
2. Íconos → `assets/art/armas/wi-<arma>-<rama>-max.webp` (originales en `originales/armas/`).
3. Código: `weaponArt(id, br, lv)` usa la forma `-max` solo en nivel 6; `weaponIcon` igual; los efectos extra se programan en `game.ts` (`costaBolt`, `mortero`, `luz`) y se equilibran con `npm run sim:costa`. Mientras no lleguen los modelos, el nivel 6 se ve como hoy.
