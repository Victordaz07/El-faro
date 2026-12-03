# Travesía nueva («Ruta de entrega») — arte pintado

La Travesía se rehace: el barco sale de un **muelle**, cruza el mar, **rodea el faro** y vuelve al muelle (o llega al muelle de otra ciudad). Cada mundo es una ciudad con su puerto. A media ruta cruza un **galeón pirata** invencible que dispara andanadas.

El juego se ve desde arriba en 3/4 (cámara alta, como el resto). El mar sigue siendo el agua del juego (no se pinta): solo se pintan **muelles, piezas sueltas, barcos y botones**. Todo con **fondo transparente**, PNG.

Pídelas en este orden. Las 1-3 son las importantes; con ellas ya se puede probar la ruta completa.

## Estilo común (pégalo al principio de cada prompt)

```
Stylized hand-painted mobile-game art, same look as a premium tower-defense game: clean readable shapes, soft painterly shading, thin dark-navy outlines, limited palette, detailed but not cluttered, no photorealism, no film grain, no text, no letters, no numbers, no UI, no watermark. Seen from a high 3/4 top-down camera (about 60 degrees from the horizon), lit from the top-left, fully transparent background outside the object, no cast shadow on the background.
```

## 1. `muelle-bahia.png` — puerto de salida de la Bahía (1080×720)

```
[Estilo común]

A cozy fishing harbor seen from above, designed to sit at the BOTTOM edge of a vertical phone screen. 1080x720 PNG, transparent everywhere there is open water.

Layout: the bottom 260 px is the shore: cobbled quay, 4 small stone-and-wood houses with warm lit windows and red-brown roofs, stacked barrels, crates, fishing nets, a crane, two lanterns on poles. From the quay, ONE long wooden pier sticks straight UP into the water at the exact horizontal center, about 140 px wide and reaching up to y = 120. The pier end is an EMPTY berth (a clear rectangle of water between two mooring posts, 120x200 px) where the player's ship will be placed by the game: keep it empty. Two small moored rowboats on the left side of the pier, a buoy with a small light on the right. Everything above and around the pier is transparent (the game draws the sea).

Palette: weathered wood, warm grey stone, teal and cream accents, warm lantern light.

File name: muelle-bahia.png
```

## 2. `galeon-cruce.png` — el galeón pirata que cruza la ruta (hoja de 3 poses, 1536×512)

```
[Estilo común]

A huge menacing three-masted pirate galleon seen from above in high 3/4 view, sailing to the RIGHT (bow pointing right), broadside facing the camera, on a fully transparent background. The hull is dark wood with crimson and gold trim, tattered black sails with a white skull emblem, 6 cannon ports along the visible side.

Draw it THREE times side by side in one 1536x512 PNG, each in its own 512x512 cell, same size, same position, same angle:
1. sailing calmly, cannon ports closed;
2. cannon ports open, small orange glow inside each port (about to fire);
3. firing: bright muzzle flashes and puffs of grey smoke coming out of all 6 ports toward the camera side.

No water, no wake, no splash (the game adds them). Only the ship.

File name: galeon-cruce.png
```

## 3. `faro-vuelta.png` — el faro visto de cerca al rodearlo (768×1024)

```
[Estilo común]

A tall stone lighthouse standing on a small rocky islet, seen from above in a strong 3/4 view so the tower clearly leans toward the camera (we sail very close around it). White tower with red stripes, a glowing lantern room with a warm yellow light, a small iron balcony, a tiny keeper's door, wet dark rocks with a few seagulls and a little seaweed at the base. 768x1024 PNG, transparent background, no water (the game draws the sea and the foam around the rocks).

File name: faro-vuelta.png
```

## 4. Muelles de las otras ciudades (igual que el 1, 1080×720)

Usa el prompt del muelle 1 cambiando solo el párrafo de «Palette» y los detalles de la orilla:

- `muelle-arrecife.png` — pueblo tropical: casas de madera clara sobre pilotes, techos de palma, corales rosados y conchas en la orilla, faroles de papel. Paleta: arena, turquesa, coral rosado.
- `muelle-helado.png` — puerto nevado: casas de piedra con nieve en los techos, carámbanos, trineos, barriles congelados, el muelle con hielo en las orillas. Paleta: blancos azulados, madera oscura, luz cálida en las ventanas.
- `muelle-volcan.png` — puerto de roca negra: casas de basalto, grietas con brillo de lava lejos del muelle, humo suave, braseros. Paleta: negro, rojo naranja, gris ceniza.
- `muelle-abismo.png` — puerto fantasmal de noche: casas inclinadas con faroles azules, algas brillantes, niebla baja, muelle de madera vieja. Paleta: azul profundo, violeta, cian brillante.

## 5. Obstáculos de la ruta (512×512 cada uno, transparentes)

```
[Estilo común]

[OBJETO], seen from above in high 3/4 view, centered, filling about 80% of a 512x512 PNG, transparent background, no water.
```

Pide uno por uno cambiando [OBJETO]:
- `ruta-roca.png` — a cluster of 3 jagged sea rocks with barnacles and a little seaweed.
- `ruta-mina.png` — an old rusty naval sea mine with spikes and a small blinking red light, half chain hanging down.
- `ruta-remolino.png` — a flat swirling whirlpool shape in dark teal and white foam, seen straight from above (this one is a flat decal, no 3/4).
- `ruta-boya.png` — a red-and-white channel buoy with a small bell on top.

## 6. Botones (256×256, transparentes, mismo estilo que los botones del Destello)

```
[Estilo común]

A single chunky 3D game icon, centered, filling 85% of a 256x256 PNG, transparent background, soft rim light, no circle or frame behind it.
```

Cambia el sujeto:
- `boton-joystick.png` — a round brass ship's helm (steering wheel) seen from the front, polished wood spokes. (Es la base del joystick: el centro lo dibuja el juego.)
- `boton-andanada-barco.png` — three small black cannons side by side firing to the right with orange flashes.

## Estado (2 dic)
**Llegó el set completo** (13 piezas) y está en `assets/art/travesia/*.webp` (originales en `assets/art/originales/travesia/`). Muelles 1080×720 (eje X=540, borde inferior Y=720; los de Arrecife/Helado/Volcán/Abismo son más chicos que el de Bahía: medir el atracadero al integrarlos), galeón 1536×512 (3 poses: navegar, aviso, disparo; proa a la derecha, vista más de lado que 3/4), faro 512×683, obstáculos 256, botones 160. Al remolino y a la boya se les quitó un pedazo del vecino que traían del recorte. **Ya conectados** (2 dic, `tvArt` en art.ts). La vuelta baja por la pantalla, así que el muelle de llegada es el mismo dibujo derecho, apareciendo por abajo.

## Dónde van

Mándalos como PNG. Yo los recorto, los paso a WebP y los pongo en `assets/art/travesia/` (originales en `assets/art/originales/travesia/`). Mientras no existan, todo se dibuja por código, así que la jugabilidad se puede probar antes.

## 7. `faro-muelle.png` — el faro con su muelle de provisiones (opcional, 768×1024)

El barco ahora se detiene frente al faro a dejar provisiones. Con este dibujo la parada se vería natural (hoy atraca frente a la escalera de `faro-vuelta`).

```
[Estilo común]

The same tall stone lighthouse on its small rocky islet (white tower with red stripes, glowing lantern room, iron balcony, wet dark rocks, a few seagulls and seaweed), seen from a high 3/4 top-down view. At the FRONT of the islet (bottom of the image, facing the camera) there is a short wooden supply pier going straight DOWN toward the camera, about 160 px wide and 220 px long, with two mooring posts, a lantern on a pole, a few crates and barrels and a rope coil. The end of the pier is an EMPTY berth (clear water between the last two posts) where the player's ship will stop: keep it empty. 768x1024 PNG, transparent background, no water around (the game draws the sea).

File name: faro-muelle.png
```
