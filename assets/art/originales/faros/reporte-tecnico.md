# Faro en la Tormenta — verificación de los cinco faros

Pruebas efectuadas sobre los GLB exportados y reimportados con trimesh.

## faro-granito.glb
- Triángulos: 7904
- Bounding box: [[-1.0199999809265137, 0.0, -1.0399999618530273], [1.0199999809265137, 6.5, 1.0399999618530273]]
- Radio máximo: 1.0400; radio Tower: 0.8900
- Centro Y de Lamp_Glass: 5.4500
- Nodos: Base_Ring, Tower, Gallery, Teeth, Lamp_Glass, Lamp_Light, Roof, Door, Windows
- Materiales (6):
  - Stone: metallicFactor=0; roughnessFactor=0.86; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Iron: metallicFactor=0.25; roughnessFactor=0.55; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - HoneyGlass: metallicFactor=0; roughnessFactor=0.45; emissiveFactor=[0, 0, 0]; alphaMode=BLEND
  - AmberCore: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[1.0, 0.85, 0.5]; alphaMode=OPAQUE
  - Slate: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Wood: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
- Comprobaciones: named_nodes=PASS, material_pbr=PASS, amber_core_exact=PASS, normals=PASS, no_scene_extras=PASS, height_radius_lamp=PASS, triangle_budget=PASS, material_limit=PASS, closed_components_source=PASS

## faro-mercante.glb
- Triángulos: 7800
- Bounding box: [[-1.0800000429153442, 0.0, -1.0800000429153442], [1.1165157556533813, 6.5, 1.0800000429153442]]
- Radio máximo: 1.1165; radio Tower: 0.6970
- Centro Y de Lamp_Glass: 5.4500
- Nodos: Base_Ring, Tower, Gallery, Lamp_Glass, Lamp_Light, Roof, Door, Crates, Rope, Crane, Harbor_Lantern
- Materiales (7):
  - Wood: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Iron: metallicFactor=0.25; roughnessFactor=0.55; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Stone: metallicFactor=0; roughnessFactor=0.86; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - HoneyGlass: metallicFactor=0; roughnessFactor=0.45; emissiveFactor=[0, 0, 0]; alphaMode=BLEND
  - AmberCore: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[1.0, 0.85, 0.5]; alphaMode=OPAQUE
  - Slate: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - CyanGlow: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[0.16, 0.85, 1.0]; alphaMode=OPAQUE
- Comprobaciones: named_nodes=PASS, material_pbr=PASS, amber_core_exact=PASS, normals=PASS, no_scene_extras=PASS, height_radius_lamp=PASS, triangle_budget=PASS, material_limit=PASS, closed_components_source=PASS

## faro-arsenal.glb
- Triángulos: 7040
- Bounding box: [[-1.0299999713897705, 0.0, -1.0299999713897705], [1.0299999713897705, 6.5, 1.0299999713897705]]
- Radio máximo: 1.0430; radio Tower: 0.8223
- Centro Y de Lamp_Glass: 5.4500
- Nodos: Base_Ring, Tower, Gallery, Rivets, Cannon, Lamp_Glass, Lamp_Light, Lamp_Bars, Roof, Flag, Door
- Materiales (4):
  - Iron: metallicFactor=0.25; roughnessFactor=0.55; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - HoneyGlass: metallicFactor=0; roughnessFactor=0.45; emissiveFactor=[0, 0, 0]; alphaMode=BLEND
  - AmberCore: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[1.0, 0.85, 0.5]; alphaMode=OPAQUE
  - Stone: metallicFactor=0; roughnessFactor=0.86; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
- Comprobaciones: named_nodes=PASS, material_pbr=PASS, amber_core_exact=PASS, normals=PASS, no_scene_extras=PASS, height_radius_lamp=PASS, triangle_budget=PASS, material_limit=PASS, closed_components_source=PASS

## faro-tormenta.glb
- Triángulos: 7984
- Bounding box: [[-1.1245638132095337, 0.0, -1.080824613571167], [1.1092432737350464, 6.5, 1.1341335773468018]]
- Radio máximo: 1.1350; radio Tower: 0.7200
- Centro Y de Lamp_Glass: 5.4500
- Nodos: Base_Ring, Tower, Gallery, Lamp_Glass, Lamp_Light, Roof, Rod, Crystals, Waves, Bolt, Door
- Materiales (6):
  - Stone: metallicFactor=0; roughnessFactor=0.86; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Iron: metallicFactor=0.25; roughnessFactor=0.55; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - HoneyGlass: metallicFactor=0; roughnessFactor=0.45; emissiveFactor=[0, 0, 0]; alphaMode=BLEND
  - AmberCore: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[1.0, 0.85, 0.5]; alphaMode=OPAQUE
  - Slate: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - CyanGlow: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[0.16, 0.85, 1.0]; alphaMode=OPAQUE
- Comprobaciones: named_nodes=PASS, material_pbr=PASS, amber_core_exact=PASS, normals=PASS, no_scene_extras=PASS, height_radius_lamp=PASS, triangle_budget=PASS, material_limit=PASS, closed_components_source=PASS

## faro-abisal.glb
- Triángulos: 7864
- Bounding box: [[-1.0352463722229004, 0.0, -1.0512871742248535], [1.037070870399475, 6.5, 1.0352463722229004]]
- Radio máximo: 1.0600; radio Tower: 0.8250
- Centro Y de Lamp_Glass: 5.4500
- Nodos: Tower, Base_Ring, Gallery, Tentacles, Coral, Spots, Lamp_Glass, Lamp_Light, Glow_Ring, Roof
- Materiales (6):
  - Stone: metallicFactor=0; roughnessFactor=0.86; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - Iron: metallicFactor=0.25; roughnessFactor=0.55; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
  - CyanGlow: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[0.16, 0.85, 1.0]; alphaMode=OPAQUE
  - HoneyGlass: metallicFactor=0; roughnessFactor=0.45; emissiveFactor=[0, 0, 0]; alphaMode=BLEND
  - AmberCore: metallicFactor=0; roughnessFactor=0.5; emissiveFactor=[1.0, 0.85, 0.5]; alphaMode=OPAQUE
  - Slate: metallicFactor=0; roughnessFactor=0.8; emissiveFactor=[0, 0, 0]; alphaMode=OPAQUE
- Comprobaciones: named_nodes=PASS, material_pbr=PASS, amber_core_exact=PASS, normals=PASS, no_scene_extras=PASS, height_radius_lamp=PASS, triangle_budget=PASS, material_limit=PASS, closed_components_source=PASS

## Limitaciones
- Modelado procedural, colores por vértices, no texturas pintadas a mano. Los renders se obtienen de las mismas mallas y transformaciones exportadas, usando un rasterizador de software; omiten la superficie translúcida del vidrio para mostrar el núcleo.
- Los detalles ornamentales se simplifican para mantener el presupuesto. No se ha probado el horneado ni el ancla de luz dentro del juego.
- Se siguió el prompt específico del abisal: núcleo ámbar común, con anillo y puntos cian.