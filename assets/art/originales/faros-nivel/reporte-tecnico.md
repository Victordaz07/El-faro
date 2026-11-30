# Reporte técnico — Faros por nivel

Verificación de GLB mediante reimportación con trimesh y lectura de la estructura glTF binaria. Las vistas se generaron mediante rasterización de la misma geometría utilizada para exportar, con z-buffer a 32°; no son arte conceptual.

## faro-marino.glb
- Triángulos: 6,776
- Bounding box: [-1.018, 0.0, -1.018] a [1.018, 6.5, 1.018]
- Radio máximo: 1.01800; radio de Tower: 0.86758
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Base_Ring, Gallery, Lamp_Glass, Lamp_Light, Tower, Anchor, Rope, Life_Ring, Roof
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |
| Wood | 0 | 0.8 | [0, 0, 0] | OPAQUE |
| Slate | 0 | 0.8 | [0, 0, 0] | OPAQUE |

## faro-esmeralda.glb
- Triángulos: 7,952
- Bounding box: [-1.022353, 0.0, -0.98] a [1.022353, 6.5, 1.016782]
- Radio máximo: 1.02630; radio de Tower: 0.86094
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Base_Ring, Tower, Gallery, Lamp_Glass, Lamp_Light, Vines, Bushes, Roof
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |
| CopperPatina | 0 | 0.72 | [0, 0, 0] | OPAQUE |

## faro-nocturno.glb
- Triángulos: 6,516
- Bounding box: [-0.9, 0.0, -0.9] a [0.9, 6.500071, 0.9]
- Radio máximo: 0.90000; radio de Tower: 0.61000
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Base_Ring, Gallery, Lamp_Glass, Lamp_Light, Tower, Stars, Windows, Roof, Moon_Vane
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |
| Slate | 0 | 0.8 | [0, 0, 0] | OPAQUE |

## faro-coral.glb
- Triángulos: 7,180
- Bounding box: [-0.983439, 0.0, -0.98] a [0.983439, 6.5, 0.98]
- Radio máximo: 0.98462; radio de Tower: 0.85883
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Tower, Base_Ring, Gallery, Lamp_Glass, Lamp_Light, Shells, Coral_Branches, Starfish, Roof
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |

## faro-aurora.glb
- Triángulos: 6,036
- Bounding box: [-0.97, 0.0, -0.97] a [0.97, 6.5, 0.97]
- Radio máximo: 0.97000; radio de Tower: 0.80799
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Base_Ring, Gallery, Lamp_Glass, Lamp_Light, Tower, Snow, Crystal, Icicles, Roof
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |

## faro-solar.glb
- Triángulos: 5,192
- Bounding box: [-1.0, 0.0, -1.0] a [1.0, 6.5, 1.0]
- Radio máximo: 1.00000; radio de Tower: 0.85987
- Centro de Lamp_Glass: 5.45000; pivote Lamp_Light: [0.0, 5.45, 0.0]
- Nodos: Base_Ring, Tower, Gallery, Lamp_Glass, Lamp_Light, Sun_Disc, Pots, Roof, Sunburst
- Todas las comprobaciones anteriores: PASS. Mallas componentes cerradas y normales exteriores comprobadas antes de exportar.

| Material | Metallic | Roughness | Emissive | Alpha |
|---|---:|---:|---|---|
| Stone | 0 | 0.86 | [0, 0, 0] | OPAQUE |
| Iron | 0.25 | 0.55 | [0, 0, 0] | OPAQUE |
| HoneyGlass | 0 | 0.45 | [0, 0, 0] | BLEND |
| AmberCore | 0 | 0.5 | [1.0, 0.85, 0.5] | OPAQUE |

## Limitaciones
- Estilo procedural con colores por vértices; no texturas pintadas manualmente. Conchas, hojas y remates son geometría estilizada simplificada.
- El vidrio translúcido no se dibuja en las vistas de software para permitir ver el núcleo; en GLB sí está presente.
- El radio de la torre, la altura y el centro de la lámpara cumplen tolerancias. Las decoraciones tienen formas aproximadas.
- No se ha probado el horneado en el motor ni se ha modificado el repositorio.
- Los iconos se separaron de una lámina generada, se ajustaron al lienzo de 1024 px y se exportaron también a WebP opcional.
- cofre-faro: PNG RGBA 1024×1024, WebP 128×128, alfa comprobado.
- menu-coleccion: PNG RGBA 1024×1024, WebP 128×128, alfa comprobado.
