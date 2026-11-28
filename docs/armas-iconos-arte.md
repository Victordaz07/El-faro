# Armas de la Costa — íconos pintados (14 piezas)

Las tarjetas de los huecos (pestaña ARMAS) y el árbol de ramas hoy muestran el modelo 3D horneado, que se ve apagado. Con estos íconos pintados quedan igual que los de la barra de mejoras (`up-*.webp`).
El juego los toma solo: si falta uno, se queda el modelo 3D.

## Dónde se guarda cada archivo
`assets/art/armas/wi-<id>.webp` — **PNG con fondo transparente, 512 × 512** (yo los bajo a 128 px y les quito el halo). Originales en `assets/art/originales/armas/`.

| Archivo | Qué es |
|---|---|
| `wi-canon` | Cañón (forma base) |
| `wi-ballesta` | Ballesta (base) |
| `wi-mortero` | Mortero (base) |
| `wi-luz` | Luz de costa (base) |
| `wi-canon-1` / `wi-canon-2` | Bombarda / Metralla |
| `wi-ballesta-1` / `wi-ballesta-2` | Escorpión / Repetidora |
| `wi-mortero-1` / `wi-mortero-2` | Incendiario / Racimo |
| `wi-luz-1` / `wi-luz-2` | Cegadora / Lupa ardiente |
| `wi-libre` | Hueco por abrir |
| `wi-bloq` | Hueco bloqueado |

## Prompt maestro (pégalo primero, una sola vez; es el MISMO de `iconos-mejoras-arte.md`)
> Style guide for a set of small game UI icons, mobile tower-defense, hand-painted stylized 3D look (Wind Waker / Sea of Thieves): chunky simple silhouette readable at 32 px, one single object per icon, centered, ~80 % of the canvas, rounded forms, thick dark teal outline (#0a2a36), soft rim light, glossy highlights, a small drop shadow under the object. Limited palette per icon (2-3 colors + outline). No text, no frame, no background, no badge, no extra objects, transparent background, 512x512 PNG. Same style and lighting for all icons.

Vista: **3/4 desde arriba y un poco de frente**, el arma apuntando hacia arriba-derecha (como un ícono de objeto, no el sprite del juego). Las formas evolucionadas deben verse **claramente más imponentes** que su base y conservar su color de rama.

## Formas base (4) — color por arma
- `wi-canon` — cañón de hierro oscuro sobre carreta de madera, boca con aro de bronce. Acento gris acero `#c9d2e0`.
- `wi-ballesta` — ballesta grande sobre trípode de madera con un virote cargado de punta plateada. Acento madera `#d9b37a`.
- `wi-mortero` — mortero corto y panzón, aro naranja brillante en la boca, sobre placa de madera con herrajes. Acento naranja `#ff9a52`.
- `wi-luz` — torre baja de piedra con una linterna encendida amarilla y techo verde azulado. Acento `#ffe9a8`.

## Formas evolucionadas (8)
- `wi-canon-1` Bombarda — cañón enorme de boca muy ancha con aro de bronce con remaches y brasa naranja dentro. Acento `#ff8a3d`.
- `wi-canon-2` Metralla — batería de tres tubos de acero azulado unidos por anillos de latón. Acento `#9fc4ff`.
- `wi-ballesta-1` Escorpión — ballesta pesada y oscura con un virote enorme de punta en rombo y un resorte en espiral. Acento `#d9b37a`.
- `wi-ballesta-2` Repetidora — ballesta ligera con un cargador de madera lleno de virotes y dos virotes listos. Acento verde menta `#7dffb0`.
- `wi-mortero-1` Incendiario — mortero ennegrecido con grietas rojas brillantes, llama sólida en la boca y barril de brea. Acento `#ff5a2a`.
- `wi-mortero-2` Racimo — cuatro tubos cortos dorados juntos, anillos amarillos brillantes y bombas redondas al lado. Acento `#ffd45a`.
- `wi-luz-1` Cegadora — torre de piedra con una linterna gigante de lente escalonada, muy brillante, anillo dorado. Acento `#fff3b0`.
- `wi-luz-2` Lupa ardiente — torre de piedra bajita con una lupa redonda de bronce y centro naranja ardiente. Acento `#ffb347`.

## Estados del hueco (2)
- `wi-libre` — plataforma redonda de piedra vacía con un gran signo «+» turquesa brillante flotando encima. Acento turquesa `#7af3e1`.
- `wi-bloq` — plataforma redonda de piedra con un candado de hierro cerrado encima, tono apagado gris azulado. Acento `#8497b0`.
