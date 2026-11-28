# Barra de mejoras — íconos pintados (27 piezas)

La barra de abajo ya está rediseñada (tarjetas más grandes, botón de precio claro, pestañas de 42 px). Hoy usa íconos de línea hechos por código; con estos íconos pintados quedará al nivel del resto del juego.
El juego los toma solo: si falta uno, se queda el ícono de línea.

## Dónde se guarda cada archivo
- **Pestañas (4):** `assets/art/mejoras/tab-0.webp` … `tab-3.webp`
- **Mejoras (22):** `assets/art/mejoras/up-<id>.webp`
- **Perla (1):** `assets/art/ui/perla.webp`
Cada uno: **PNG con fondo transparente, 512 × 512** (yo los bajo a 128 px y les quito el halo). Originales en `assets/art/originales/mejoras/`.

## Prompt maestro (pégalo primero, una sola vez)
> Style guide for a set of small game UI icons, mobile tower-defense, hand-painted stylized 3D look (Wind Waker / Sea of Thieves): chunky simple silhouette readable at 32 px, one single object per icon, centered, ~80 % of the canvas, rounded forms, thick dark teal outline (#0a2a36), soft rim light, glossy highlights, a small drop shadow under the object. Limited palette per icon (2-3 colors + outline). No text, no frame, no background, no badge, no extra objects, transparent background, 512x512 PNG. Same style and lighting for all icons.

## Pestañas (un color base por pestaña)
| Archivo | Idea | Color base |
|---|---|---|
| `tab-0` LUZ | lámpara de faro encendida (linterna con rayos) | amarillo cálido `#ffd36b` |
| `tab-1` MURALLA | torre/muralla de piedra con almenas | rosa coral `#ff8fb0` |
| `tab-2` MAREAS | ola enroscada con una perla | turquesa `#5fe3cf` |
| `tab-3` ISLA | isla chica con una palmera | arena `#e7b583` |

## LUZ — color amarillo/dorado cálido (7)
- `up-dmg` Daño — rayo de luz con punta afilada
- `up-spd` Cadencia — cronómetro con una aguja y destello
- `up-cc` Crítico — mira/diana con un destello en el centro
- `up-cf` Mult. crítico — estrella brillante grande con una pequeña "x" de destello
- `up-rng` Alcance — faro con círculos concéntricos de luz que se alejan
- `up-chain` Rebote — tres chispas de luz unidas por un rayo en zigzag
- `up-tap` Toque — dedo índice tocando el agua con una onda

## MURALLA — color rosa coral (6)
- `up-hp` Integridad — torre de piedra con una grieta reparada
- `up-rep` Reparación — llave inglesa y martillo cruzados
- `up-arm` Armadura — escudo de metal con remaches
- `up-bar` Barrera — burbuja/campo de energía translúcido alrededor de una piedra
- `up-thorn` Espinas — roca con púas afiladas alrededor
- `up-vamp` Vida/baja — corazón con una gota de luz cayendo en él

## MAREAS — color turquesa (6)
- `up-pk` Perlas/baja — perla brillante con una pequeña estrella de hundimiento
- `up-pw` Perlas/oleada — ola con una perla encima
- `up-int` Interés — pila de perlas con una flecha hacia arriba
- `up-ck` Coral/baja — rama de coral rojo con una gota
- `up-cw` Coral/oleada — ola con una rama de coral
- `up-fcd` Destello — rayo dentro de una burbuja de luz (recarga)

## ISLA — color arena/ladrillo cálido (3)
- `up-tA` Arponero — arpón grande clavado en un soporte de madera
- `up-tR` Lanzarredes — red de pesca abierta saliendo de un cañón de bambú
- `up-tN` Ancla — ancla con cadenas, golpeando una onda

## Moneda
- `perla` (guárdala en `ui/`) — una sola perla blanca-azulada, muy brillante, con un reflejo. Más simple que los demás: se usa a 16 px junto a los precios.

## Cómo pedirlos
Pega el maestro, y luego pide cada grupo en **una hoja de 3 × 3** (un ícono por celda, con espacio entre ellos), por ejemplo: «Make a 3x3 sheet with the 7 LUZ icons (+2 empty cells) on a transparent background». Pásame las hojas y yo las corto, quito el halo y los conecto. Si prefieres uno por uno, también sirve.
