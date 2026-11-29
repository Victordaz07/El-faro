# Mega Kraken — reporte técnico

Verificación de ambos GLB después de exportarlos y reimportarlos con trimesh.

## kraken-mega

- Triángulos: 17624
- Bounding box: `[[-0.5000000043574127, -7.92111335706753e-27, -0.30660322255569816], [0.5000000043574127, 0.362265020608902, 0.30660321731217843]]`
- Nodos de piezas: 17
- Materiales: 5

- nodes: PASS
- budget: PASS
- y=0: PASS
- size: PASS
- materials: PASS
- normals: PASS
- closed: PASS
- outward: PASS
- hierarchy: PASS

### Nodos y transformaciones locales
- `Mantle` — padre `world`; traslación `[0.0, 3.3494623282301528e-18, 0.04400985855706671]`
- `Spikes` — padre `world`; traslación `[0.0, 3.3494623282301528e-18, 0.04400985855706671]`
- `Eye_L` — padre `world`; traslación `[-0.09171459474331768, 0.1988758580749836, 0.22261196410984324]`
- `Eye_Glow_L` — padre `world`; traslación `[-0.09171459474331768, 0.1988758580749836, 0.1965457108670056]`
- `Eye_R` — padre `world`; traslación `[0.09171459474331768, 0.1988758580749836, 0.22261196410984324]`
- `Eye_Glow_R` — padre `world`; traslación `[0.09171459474331768, 0.1988758580749836, 0.1965457108670056]`
- `Jaw` — padre `world`; traslación `[0.0, 0.09171459474331768, 0.21102696266858206]`
- `Teeth` — padre `Jaw`; traslación `[0.0, 0.0, 0.0]`
- `Arm_L1` — padre `world`; traslación `[-0.17377502161891772, 0.057925007206305903, 0.11641611756494909]`
- `Arm_L2` — padre `world`; traslación `[-0.17377502161891772, 0.057925007206305903, 0.005393187086196103]`
- `Arm_L3` — padre `world`; traslación `[-0.17377502161891772, 0.057925007206305903, -0.10080265945869805]`
- `Arm_R1` — padre `world`; traslación `[0.17377502161891772, 0.057925007206305903, 0.11641611756494909]`
- `Arm_R2` — padre `world`; traslación `[0.17377502161891772, 0.057925007206305903, 0.005393187086196103]`
- `Arm_R3` — padre `world`; traslación `[0.17377502161891772, 0.057925007206305903, -0.10080265945869805]`
- `Barnacles` — padre `world`; traslación `[0.0, 3.3494623282301528e-18, 0.04400985855706671]`
- `Harpoons` — padre `world`; traslación `[0.0, 3.3494623282301528e-18, 0.04400985855706671]`
- `Foam_Ring` — padre `world`; traslación `[0.0, 3.3494623282301528e-18, 0.04400985855706671]`

### Materiales
- `Skin`: metallicFactor=0, roughnessFactor=0.45, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- `Bone`: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- `Eyes`: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0.78, 0.43, 0.1], alphaMode=OPAQUE
- `Iron`: metallicFactor=0.2, roughnessFactor=0.64, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- `Foam`: metallicFactor=0, roughnessFactor=0.7, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

## kraken-tentaculo

- Triángulos: 5840
- Bounding box: `[[-0.11434511095285416, 0.0, -0.10963903367519379], [0.11434511095285416, 0.9999999969640047, 0.10963903367519379]]`
- Nodos de piezas: 12
- Materiales: 2

- nodes: PASS
- budget: PASS
- y=0: PASS
- size: PASS
- materials: PASS
- normals: PASS
- closed: PASS
- outward: PASS
- hierarchy: PASS

### Nodos y transformaciones locales
- `Splash` — padre `world`; traslación `[0.0, 0.0, 0.0]`
- `Seg_01` — padre `world`; traslación `[0.0, 0.0, 0.0]`
- `Seg_02` — padre `Seg_01`; traslación `[0.0, 0.08679833679833679, 0.0]`
- `Seg_03` — padre `Seg_02`; traslación `[0.0, 0.08679833679833679, 0.0]`
- `Seg_04` — padre `Seg_03`; traslación `[0.0, 0.08679833679833678, 0.0]`
- `Seg_05` — padre `Seg_04`; traslación `[0.0, 0.0867983367983368, 0.0]`
- `Seg_06` — padre `Seg_05`; traslación `[0.0, 0.0867983367983368, 0.0]`
- `Seg_07` — padre `Seg_06`; traslación `[0.0, 0.08679833679833675, 0.0]`
- `Seg_08` — padre `Seg_07`; traslación `[0.0, 0.0867983367983368, 0.0]`
- `Seg_09` — padre `Seg_08`; traslación `[0.0, 0.0867983367983368, 0.0]`
- `Seg_10` — padre `Seg_09`; traslación `[0.0, 0.0867983367983368, 0.0]`
- `Club` — padre `Seg_10`; traslación `[0.0, 0.0867983367983368, 0.0]`

### Materiales
- `Foam`: metallicFactor=0, roughnessFactor=0.7, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- `Skin`: metallicFactor=0, roughnessFactor=0.45, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

## Limitaciones

- Acabado low-poly procedural con colores por vértice y máscara de emisión de ojos embebida; no textura de piel pintada a mano. Los previews usan sombreado de software y no reproducen exactamente PBR del motor.
- Dentadura superior integrada en Mantle; Teeth contiene la dentadura inferior y es hija de Jaw, para que se mueva con ella.
- Las vistas de curva (+12°) y golpe (+16°) se calculan a partir de las transformaciones reimportadas, sin animaciones embebidas. No se ha comprobado el límite de 40° ni la integración en el motor.
- Ventosas, espinas y accesorios son componentes cerrados superpuestos, no un único volumen fusionado. Algunos elementos finos son menores del 2% de la anchura.
- La espuma es geometría decorativa, no un plano de agua.
