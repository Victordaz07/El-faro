# Jefes épicos — reporte de reimportación

Los seis archivos se reimportaron con trimesh; se comprobó la geometría y la jerarquía en el JSON glTF. Los renders son proyecciones ortográficas de las mallas exportadas, con z-buffer y luz de prueba.

## jefe-cangrejo-mega
- Triángulos: 15,844
- Bounding box: `[[-0.4999999977121361, 0.0, -0.3775642178202815], [0.4999999977121361, 0.409069687128067, 0.37756421504240906]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Skin: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Bone: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Iron: metallicFactor=0.22, roughnessFactor=0.65, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Amber: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[1, 0.55, 0.08], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Shell` — padre `world`, traslación `[0.0, 0.0, -0.06345115472947052]`
- `Crown` — padre `world`, traslación `[0.0, 0.0, -0.06345115472947052]`
- `Barnacles` — padre `world`, traslación `[0.0, 0.0, -0.06345115472947052]`
- `Spears` — padre `world`, traslación `[0.0, 0.0, -0.06345115472947052]`
- `Eye_L` — padre `world`, traslación `[-0.09068046955690968, 0.17229289215812843, 0.06753174574162127]`
- `Eye_R` — padre `world`, traslación `[0.09068046955690968, 0.17229289215812843, 0.06753174574162127]`
- `Mandibles` — padre `world`, traslación `[0.0, 0.10075607728545521, 0.0876829611987123]`
- `Claw_L` — padre `world`, traslación `[-0.19647435070663768, 0.09571827342118246, -0.03826213540810671]`
- `Pincer_L` — padre `Claw_L`, traslación `[-0.11284680655970983, 0.032241944731345666, 0.2549128755322017]`
- `Leg_L1` — padre `world`, traslación `[-0.20957264075374685, 0.09370315187547335, -0.008035312222470148]`
- `Leg_L2` — padre `world`, traslación `[-0.20957264075374685, 0.09370315187547335, -0.11886699723647087]`
- `Leg_L3` — padre `world`, traslación `[-0.20957264075374685, 0.09370315187547335, -0.21458527065765334]`
- `Claw_R` — padre `world`, traslación `[0.19647435070663768, 0.09571827342118246, -0.03826213540810671]`
- `Pincer_R` — padre `Claw_R`, traslación `[0.11284680655970983, 0.032241944731345666, 0.2549128755322017]`
- `Leg_R1` — padre `world`, traslación `[0.20957264075374685, 0.09370315187547335, -0.008035312222470148]`
- `Leg_R2` — padre `world`, traslación `[0.20957264075374685, 0.09370315187547335, -0.11886699723647087]`
- `Leg_R3` — padre `world`, traslación `[0.20957264075374685, 0.09370315187547335, -0.21458527065765334]`
- `Foam_Ring` — padre `world`, traslación `[0.0, 0.0, -0.06345115472947052]`

## jefe-serpiente-cabeza
- Triángulos: 15,984
- Bounding box: `[[-0.21992760557581753, 0.0, -0.31643355419746555], [0.21992761235783725, 0.9999999999472384, 0.31643353675533686]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Skin: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Bone: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Cyan: metallicFactor=0, roughnessFactor=0.43, emissiveFactor=[0.35, 0.9, 1], alphaMode=OPAQUE
- Ice: metallicFactor=0, roughnessFactor=0.35, emissiveFactor=[0.18, 0.37, 0.48], alphaMode=OPAQUE
- Iron: metallicFactor=0.22, roughnessFactor=0.65, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Neck_1` — padre `world`, traslación `[-0.0060277696316418106, 0.0, -0.12647611429802097]`
- `Neck_2` — padre `Neck_1`, traslación `[0.0, 0.20038836311137495, -0.03082897894021154]`
- `Neck_3` — padre `Neck_2`, traslación `[0.0, 0.1901120367979711, 0.015414489470105779]`
- `Neck_4` — padre `Neck_3`, traslación `[0.0, 0.18497387364126922, 0.05651979472372113]`
- `Head` — padre `Neck_4`, traslación `[0.0, 0.17983571048456717, 0.08426587576991151]`
- `Jaw` — padre `Head`, traslación `[0.0, -0.028773713677530784, 0.07501718208784806]`
- `Teeth` — padre `Jaw`, traslación `[0.0, 0.0, 0.0]`
- `Eye_L` — padre `Head`, traslación `[-0.09248693682063458, 0.06371322314310389, 0.12126065049816535]`
- `Eye_R` — padre `Head`, traslación `[0.09248693682063458, 0.06371322314310389, 0.12126065049816535]`
- `Breath_Glow` — padre `Head`, traslación `[0.0, -0.028773713677530784, 0.07501718208784806]`
- `Ice_Crown` — padre `Head`, traslación `[0.0, 0.0, 0.0]`
- `Fins` — padre `Head`, traslación `[0.0, 0.0, 0.0]`
- `Chains` — padre `Neck_3`, traslación `[0.0, 0.0, 0.0]`
- `Foam_Ring` — padre `world`, traslación `[-0.0060277696316418106, 0.0, -0.013436524850578698]`

## jefe-serpiente-anillo
- Triángulos: 4,000
- Bounding box: `[[-0.4999999906795821, 0.0, -0.10274773091077805], [0.5000000093204179, 0.4885783791542053, 0.10274773091077805]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Skin: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Ice: metallicFactor=0, roughnessFactor=0.35, emissiveFactor=[0.18, 0.37, 0.48], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Arch` — padre `world`, traslación `[-0.00019275210078572487, 0.0, -6.845728675208523e-18]`
- `Spikes` — padre `world`, traslación `[-0.00019275210078572487, 0.0, -6.845728675208523e-18]`
- `Splash` — padre `world`, traslación `[-0.00019275210078572487, 0.0, -6.845728675208523e-18]`

## jefe-titan-mega
- Triángulos: 17,768
- Bounding box: `[[-0.49999999844423326, 0.0, -0.31822486294832025], [0.4999999984011965, 0.5134069462881623, 0.3182248654030163]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Rock: metallicFactor=0, roughnessFactor=0.76, emissiveFactor=[1, 0.24, 0.045], alphaMode=OPAQUE
- Hot: metallicFactor=0, roughnessFactor=0.5, emissiveFactor=[1, 0.72, 0.13], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Torso` — padre `world`, traslación `[0.0018449052953113366, 0.0, -0.03641943706598079]`
- `Head` — padre `world`, traslación `[0.0018449052953113366, 0.3718066652880249, -0.012585676470594574]`
- `Jaw` — padre `Head`, traslación `[0.0, 0.0, 0.05243427330984967]`
- `Eye_L` — padre `Head`, traslación `[0.0, 0.0, 0.0]`
- `Eye_R` — padre `Head`, traslación `[0.0, 0.0, 0.0]`
- `Vents` — padre `world`, traslación `[0.0018449052953113366, 0.0, -0.03641943706598079]`
- `Core` — padre `world`, traslación `[0.0018449052953113366, 0.2335708538347849, 0.1256501349826455]`
- `Plate_1` — padre `world`, traslación `[-0.0677496756432164, 0.28600512714463455, 0.1876179125306496]`
- `Plate_2` — padre `world`, traslación `[0.07143948623383907, 0.28600512714463455, 0.1876179125306496]`
- `Plate_3` — padre `world`, traslación `[-0.06488962437177007, 0.15253606781047177, 0.1876179125306496]`
- `Plate_4` — padre `world`, traslación `[0.06857943496239274, 0.15253606781047177, 0.1876179125306496]`
- `Plate_5` — padre `world`, traslación `[-0.23363264938710446, 0.3126989390114671, 0.05891560531556407]`
- `Plate_6` — padre `world`, traslación `[0.23732245997772713, 0.3126989390114671, 0.05891560531556407]`
- `Arm_L` — padre `world`, traslación `[-0.2555597091348598, 0.30507213562094354, -0.0030521722324400864]`
- `Forearm_L` — padre `Arm_L`, traslación `[-0.12393555509600832, -0.09533504238154486, 0.06196777754800416]`
- `Fist_L` — padre `Forearm_L`, traslación `[-0.004766752119077247, -0.11916880297693107, 0.16206957204862626]`
- `Arm_R` — padre `world`, traslación `[0.25924951972548244, 0.30507213562094354, -0.0030521722324400864]`
- `Forearm_R` — padre `Arm_R`, traslación `[0.12393555509600832, -0.09533504238154486, 0.06196777754800416]`
- `Fist_R` — padre `Forearm_R`, traslación `[0.004766752119077247, -0.11916880297693107, 0.16206957204862626]`
- `Steam_Ring` — padre `world`, traslación `[0.0018449052953113366, 0.0, -0.03641943706598079]`

## jefe-leviatan-mega
- Triángulos: 15,776
- Bounding box: `[[-0.4999999878357868, 0.0, -0.3511832149543636], [0.4999999878357868, 0.4612176314908631, 0.3511832265339024]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Skin: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Acid: metallicFactor=0, roughnessFactor=0.45, emissiveFactor=[0.67, 1, 0.14], alphaMode=OPAQUE
- Bone: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Cyan: metallicFactor=0, roughnessFactor=0.43, emissiveFactor=[0.35, 0.9, 1], alphaMode=OPAQUE
- Violet: metallicFactor=0, roughnessFactor=0.46, emissiveFactor=[0.55, 0.22, 1], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Head` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Brow` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Jaw` — padre `world`, traslación `[0.0, 0.10714285714285714, 0.09038964085393339]`
- `Eye_L` — padre `world`, traslación `[-0.12448979591836734, 0.21326530612244898, 0.18936923269066808]`
- `Eye_R` — padre `world`, traslación `[0.12448979591836734, 0.21326530612244898, 0.18936923269066808]`
- `Teeth` — padre `Jaw`, traslación `[0.0, 0.0, 0.0]`
- `Small_Eyes` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Bio_Spots` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Lure_Stalk` — padre `world`, traslación `[0.0, 0.29081632653061223, 0.016920253098831346]`
- `Lure_Bulb` — padre `Lure_Stalk`, traslación `[0.0, 0.07142857142857144, 0.22244897959183674]`
- `Dorsal_Fin` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Fin_L` — padre `world`, traslación `[-0.22448979591836735, 0.08673469387755103, -0.06063076730933192]`
- `Fin_R` — padre `world`, traslación `[0.22448979591836735, 0.08673469387755103, -0.06063076730933192]`
- `Barbels` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`
- `Foam_Ring` — padre `world`, traslación `[0.0, 0.0, -0.019814440778719675]`

## jefe-leviatan-senuelo
- Triángulos: 3,344
- Bounding box: `[[-0.32091835749392605, 0.0, -0.29105156660079956], [0.32091835749392605, 0.999999997263052, 0.29105156660079956]]`
- Comprobaciones: nodes PASS, hierarchy PASS, triangle_budget PASS, waterline PASS, size PASS, materials PASS, normals PASS, closed PASS, outward PASS

### Materiales
- Skin: metallicFactor=0, roughnessFactor=0.48, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE
- Cyan: metallicFactor=0, roughnessFactor=0.43, emissiveFactor=[0.35, 0.9, 1], alphaMode=OPAQUE
- Violet: metallicFactor=0, roughnessFactor=0.46, emissiveFactor=[0.55, 0.22, 1], alphaMode=OPAQUE
- Foam: metallicFactor=0, roughnessFactor=0.72, emissiveFactor=[0, 0, 0], alphaMode=OPAQUE

### Nodos y pivotes (traslaciones locales)
- `Stalk` — padre `world`, traslación `[-0.012755102040816339, 0.0, -0.020408163265306114]`
- `Bulb` — padre `Stalk`, traslación `[0.025510204081632654, 0.7755102040816326, 0.020408163265306124]`
- `Filaments` — padre `Bulb`, traslación `[0.0, 0.0, 0.0]`
- `Ripple` — padre `world`, traslación `[-0.012755102040816339, 0.0, -0.020408163265306114]`

## Limitaciones
- Acabado procedural con colores por vértices y máscaras emisivas; no texturas pintadas a mano. Los detalles, escamas, coronas, aletas y la espuma están estilizados y simplificados. Algunas piezas menores son inferiores al tamaño ideal del 2 %.
- El halo del señuelo se representa mediante filamentos con orbes; no es un efecto de posprocesado. Las pruebas de oscuridad son simulaciones de iluminación débil, no una prueba del motor PBR final. El anillo de serpiente tiene altura total de 0.489 (incluye espinas); los cuerpos están normalizados a la dimensión principal indicada.
- Los ojos y la mandíbula tienen piezas separadas; los dientes superiores quedan fijos en la cabeza y los inferiores siguen la mandíbula. Las poses se renderizan con las transformaciones solicitadas, no contienen animaciones en el GLB.
- La revisión del horno de sprites, 24 direcciones, hitboxes, rendimiento, solapamientos extremos y jugabilidad queda pendiente en el motor.