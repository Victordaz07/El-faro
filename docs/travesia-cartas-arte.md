# Faro en la Tormenta: íconos de las cartas de la Travesía (ChatGPT)

17 íconos para la pantalla **¡SUBISTE DE NIVEL!** de la Travesía: 13 cartas + 4 evoluciones. Mismo estilo que las bendiciones (`docs/bendiciones-arte.md`), pero son **piezas y mejoras del barco**, no magia del faro. Mientras no lleguen, el juego muestra el ícono pintado más parecido o el emoji.

## Cómo hacerlo

- Abre un chat nuevo en ChatGPT, pega el **prompt maestro** y después los prompts uno por uno. Si pierde el estilo, abre otro chat y vuelve a pegar el maestro.
- **Si sale con fondo:** pide *"same image, fully transparent background, PNG"*.
- **Nombres:** descarga cada PNG con el nombre exacto que indica cada prompt (por ejemplo `carta-canon.png`).
- **Entrega:** mándame todo en un zip. Yo recorto el halo, los paso a WebP (`assets/art/travesia/carta-<id>.webp`, 128 px) y aparecen solos en las cartas.

El color del aura dice la rareza: **celeste** común, **verde menta** rara, **violeta** épica, **ámbar** evolución.

---

## Prompt maestro

```
You are creating 3D upgrade-card icons for the sailing mode of a mobile game called "Faro en la Tormenta" (a small wooden supply ship sails a stormy night sea past a lighthouse, fighting sea monsters and pirates). During a voyage the player picks 1 of 3 cards, so each icon must be instantly readable and different in shape from the others.

Rules for every image:
- ONE single 3D object (a ship part, weapon or tool), centered, filling about 75% of the canvas, with empty margin on every side.
- Square 1024x1024 PNG with a FULLY TRANSPARENT background. No circle, no badge, no frame, no card, no ground, no floor shadow, no text, no letters, no numbers.
- Style: stylized, chunky, premium mobile-game 3D (soft clay/toy look with crisp bevels and hand-painted texture detail), slightly exaggerated proportions, like high-end casual game loot icons.
- Materials: weathered dark wood, tarred rope, dark iron, brass-dark metal, canvas sails, sea foam. Do NOT use shiny gold.
- A soft rim light and a few small sparks or wisps in the aura color I give you, kept tight around the object (evolutions get a stronger glow).
- Lighting: soft key light from the top-left. High contrast so it reads at 56 pixels wide on a dark purple-navy background.
- Camera: slight 3/4 view from a bit above, object tilted a little toward the viewer.
- Keep all effects tight around the object; nothing touches the image edges.

Reply first with a short checklist of these rules, then wait for each card description.
```

---

## Prompts (uno por mensaje)

**1. `carta-canon.png` — Cañón reforzado** (común, aura celeste #9fd8ff)
```
Card "Reinforced Cannon", aura color light blue #9fd8ff. A short heavy ship cannon on a small wooden carriage, its barrel wrapped with thick iron reinforcement bands, a puff of smoke at the muzzle. File name: carta-canon.png
```

**2. `carta-polvora.png` — Pólvora rápida** (común, aura celeste #9fd8ff)
```
Card "Quick Powder", aura color light blue #9fd8ff. A small wooden powder keg with the lid popped open, black powder spilling out and a lit fuse sparking fast, little motion streaks. File name: carta-polvora.png
```

**3. `carta-roble.png` — Casco de roble** (común, aura celeste #9fd8ff)
```
Card "Oak Hull", aura color light blue #9fd8ff. A curved section of a ship's hull made of thick oak planks held by iron rivets, one fresh pale plank patched in. File name: carta-roble.png
```

**4. `carta-velas.png` — Velas de tormenta** (común, aura celeste #9fd8ff)
```
Card "Storm Sails", aura color light blue #9fd8ff. A small mast with one canvas sail puffed full by a strong gust, wind swirls and a few raindrops around it. File name: carta-velas.png
```

**5. `carta-anzuelo.png` — Anzuelo imán** (común, aura celeste #9fd8ff)
```
Card "Magnet Hook", aura color light blue #9fd8ff. A big iron fishing hook on a short rope, its tip glowing like a magnet and pulling three small golden foam bubbles toward it. File name: carta-anzuelo.png
```

**6. `carta-metralla.png` — Metralla** (rara, aura menta #7ff0c0)
```
Card "Grapeshot", aura color mint green #7ff0c0. A canvas grapeshot bag tied with rope, bursting open and spraying small iron balls outward in a fan. File name: carta-metralla.png
```

**7. `carta-brea.png` — Balas de brea** (rara, aura menta #7ff0c0)
```
Card "Tar Shots", aura color mint green #7ff0c0. A dark iron cannonball dripping thick black tar, with small orange flames licking along the tar. File name: carta-brea.png
```

**8. `carta-rebote.png` — Rebote** (rara, aura menta #7ff0c0)
```
Card "Ricochet", aura color mint green #7ff0c0. A cannonball bouncing off a small round iron ship shield, a curved spark trail showing it ricochets to the side. File name: carta-rebote.png
```

**9. `carta-escudo.png` — Escudo de olas** (rara, aura menta #7ff0c0)
```
Card "Wave Shield", aura color mint green #7ff0c0. A round wooden ship buckler with a carved wave emblem, a curling wave of sea water wrapping around it like a protective barrier. File name: carta-escudo.png
```

**10. `carta-carpintero.png` — Carpintero a bordo** (rara, aura menta #7ff0c0)
```
Card "Carpenter Aboard", aura color mint green #7ff0c0. A ship carpenter's mallet crossed with a wooden plank and a few iron nails, small wood shavings flying. File name: carta-carpintero.png
```

**11. `carta-artilleros.png` — Artilleros** (rara, aura menta #7ff0c0)
```
Card "Gunners", aura color mint green #7ff0c0. A neat stacked pyramid of cannonballs next to a ramrod and a lit linstock (slow match on a stick). File name: carta-artilleros.png
```

**12. `carta-doble.png` — Cañón doble** (épica, aura violeta #c99bff)
```
Card "Twin Cannon", aura color violet #c99bff. Two ship cannons side by side on one wooden carriage, both barrels firing at once with twin smoke puffs. File name: carta-doble.png
```

**13. `carta-minas.png` — Minas de popa** (épica, aura violeta #c99bff)
```
Card "Stern Mines", aura color violet #c99bff. A round spiked naval sea mine bobbing on a little splash of water, a blinking light on top, a short chain hanging below. File name: carta-minas.png
```

### Evoluciones (aura ámbar #ffcf5a, brillo más fuerte)

**14. `carta-volcan.png` — Cañón volcánico** (Cañón doble + Balas de brea)
```
Card "Volcanic Cannon", EVOLUTION, aura color amber #ffcf5a with a stronger glow. A heavy triple-barrel cannon made of dark volcanic rock and iron, glowing lava cracks along the barrels, molten cannonballs. File name: carta-volcan.png
```

**15. `carta-tempestad.png` — Tempestad de metralla** (Metralla + Rebote)
```
Card "Grapeshot Tempest", EVOLUTION, aura color amber #ffcf5a with a stronger glow. A spinning whirlwind of small iron balls and sparks around a burst grapeshot bag, like a tiny storm of shrapnel. File name: carta-tempestad.png
```

**16. `carta-mareas.png` — Casco de las mareas** (Escudo de olas + Casco de roble)
```
Card "Tidal Hull", EVOLUTION, aura color amber #ffcf5a with a stronger glow. An oak ship hull section covered by a living shell of sea water and seashells, a big conch shell set in the middle. File name: carta-mareas.png
```

**17. `carta-estela.png` — Estela de fuego** (Minas de popa + Velas de tormenta)
```
Card "Fire Wake", EVOLUTION, aura color amber #ffcf5a with a stronger glow. A burning sea mine leaving a short trail of floating flames on the water behind it, like a comet. File name: carta-estela.png
```
