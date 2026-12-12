# Faro en la Tormenta — Música 8 bits por estilo (prompts para Grok)

La idea: los cuatro estilos de música de Ajustes (**CALMA, PUERTO, TORMENTA y CLÁSICA**) pasan a ser todos 8 bits. Ya no habrá un botón «8 BITS» aparte.

**Cómo usarlo**
1. Pega en Grok el **prompt base** (sección 1).
2. Justo después, pega **un solo estilo** (sección 2).
3. Termina con la **lista de pistas** (sección 3).
4. Repite con el siguiente estilo.

Guarda cada estilo en su propia carpeta o zip (`calma/`, `puerto/`, `tormenta/`, `clasica/`) y me los pasas.

---

## 1. Prompt base (va siempre primero)

```
Eres compositor de bandas sonoras chiptune para un juego móvil de defensa por oleadas llamado "Faro en la Tormenta": un farero defiende su isla de noche contra criaturas marinas y jefes gigantes, en siete mares distintos.

Reglas para TODAS las pistas:
- Instrumental, sin voces ni letra.
- Sonido 8 bits auténtico estilo consola clásica: 2 canales de onda cuadrada (melodía y armonía), 1 triangular (bajo) y 1 de ruido (percusión). Se permite un poco de eco y reverb suave.
- Melodías 100 % originales: no imites ni cites canciones de otros juegos o películas.
- Los bucles empiezan con música desde el primer segundo, sin intro silenciosa, y terminan sin fade out, listos para repetirse sin corte. Duración entre 2 y 3 minutos.
- Los jingles (victoria y derrota) duran entre 15 y 20 segundos y sí tienen un final claro.
- Todas las pistas del mismo estilo comparten la misma paleta de sonidos, para que suenen a un solo álbum.
- Entrega cada pista como MP3 con el nombre exacto que te indico.
```

---

## 2. Los cuatro estilos (pega uno a la vez)

### CALMA

```
Estilo CALMA: chiptune lo-fi relajado, cálido y nostálgico, para jugar muchas horas sin cansarse. Tempo entre 70 y 90 BPM. Ondas cuadradas suaves con poco brillo, bajo triangular redondo, percusión de ruido muy ligera, como lluvia tenue. Acordes de séptima, ambiente de noche tranquila junto al mar. Incluso los jefes suenan tensos pero contenidos, nunca agresivos.
Usa el prefijo calma- en cada archivo.
```

### PUERTO

```
Estilo PUERTO: chiptune alegre de puerto y taberna marinera, con aire de saloma de marineros. Tempo entre 95 y 120 BPM. Bajo saltarín, arpegios rápidos que imitan acordeón y mandolina, percusión de ruido con ritmo de palmas y pasos sobre el muelle. Es aventura con humor y movimiento. Los jefes suenan como una pelea de piratas: rápida y pícara.
Usa el prefijo puerto- en cada archivo.
```

### TORMENTA

```
Estilo TORMENTA: chiptune épico e intenso, como rock y metal tocado en una consola de 8 bits. Tempo entre 130 y 165 BPM. Bajo triangular galopante, arpegios veloces, melodías en cuadrada con vibrato y percusión de ruido potente, como truenos y oleaje. Urgencia y adrenalina. Los jefes son el clímax del álbum: los más rápidos y dramáticos.
Usa el prefijo tormenta- en cada archivo.
```

### CLÁSICA

```
Estilo CLÁSICA: chiptune de aventura clásica, heroico y melancólico, como la banda sonora orquestal de un juego de rol antiguo convertida a 8 bits. Tempo entre 90 y 125 BPM. Melodía principal memorable y cantable, contramelodía en la segunda cuadrada, bajo con forma de marcha. Debe tener un tema central del faro que reaparezca variado en el menú, en la victoria y en el jefe final.
Usa el prefijo clasica- en cada archivo.
```

---

## 3. Lista de pistas (pégala después del estilo)

```
Genera estas pistas, cada una con su sensación y siempre dentro del estilo elegido:

PANTALLAS
- menu: el faro encendido en la noche. Es el tema principal del álbum.
- pausa: versión mínima y quieta del tema del menú.
- taller: mapa, inventario e investigación. Pensativo y de planificación.
- victoria (jingle de 15 a 20 s): triunfo al ganar un nivel.
- derrota (jingle de 15 a 20 s): el faro se apaga. Triste, pero invita a reintentar.

MUNDOS
- bahia: Bahía Tranquila, el primer mar. Amable y luminoso.
- arrecife: Arrecife Rojo. Coral, color y algo de peligro.
- helado: Mar Helado. Frío, cristalino, campanas de hielo.
- volcan: Volcán Submarino. Calor, escala frigia, sensación de amenaza.
- abismo: El Abismo. Oscuro, profundo, con mucho espacio entre notas.
- naufragios: Bosque de los Naufragios. Barcos hundidos y kelp. Misterioso y fantasmal.
- oceano-tormenta: Ojo de la Tormenta, el último mar. Viento, rayos y tensión constante.

MODOS
- costa: defender una muralla de piedra con cañones. Marcial.
- asedio: barcos piratas rodean el faro. Piratas al ataque.
- travesia: navegar un barco entre peligros. Viaje y avance.
- escolta: proteger barcos de suministros. Protectora y con esperanza.

JEFES (más intensos que los mundos)
- kraken: pulpo gigante, el primer jefe.
- cangrejo: Rey Cangrejo con pinzas. Metálico y percusivo.
- serpiente: Serpiente de Hielo.
- titan: Titán de Magma. Pesado y lento.
- leviatan: Leviatán del abismo. Grave y ominoso.
- hidra: Hidra del Kelp, de tres cabezas.
- senor: Señor de la Tormenta, el jefe final. El clímax del álbum.
- capitan: capitán pirata.
- megabarco: mega barco pirata. Mini jefe con cañones.
```

---

## 4. Tabla de referencia

| Archivo | Dónde suena | Tipo |
|---|---|---|
| `menu` | Menú principal | bucle |
| `pausa` | Juego en pausa | bucle |
| `taller` | Mapa, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario | bucle |
| `victoria` | Al ganar | jingle 15-20 s |
| `derrota` | Al perder | jingle 15-20 s |
| `bahia` | Mundo 1 | bucle |
| `arrecife` | Mundo 2 | bucle |
| `helado` | Mundo 3 | bucle |
| `volcan` | Mundo 4 | bucle |
| `abismo` | Mundo 5 | bucle |
| `naufragios` | Mundo 6 | bucle |
| `oceano-tormenta` | Mundo 7 | bucle |
| `costa` | Modo Costa | bucle |
| `asedio` | Asedio pirata | bucle |
| `travesia` | Travesía | bucle |
| `escolta` | Escolta | bucle |
| `kraken` | Jefe del mundo 1 | bucle de jefe |
| `cangrejo` | Jefe del mundo 2 | bucle de jefe |
| `serpiente` | Jefe del mundo 3 | bucle de jefe |
| `titan` | Jefe del mundo 4 | bucle de jefe |
| `leviatan` | Jefe del mundo 5 | bucle de jefe |
| `hidra` | Jefe del mundo 6 | bucle de jefe |
| `senor` | Jefe final, mundo 7 | bucle de jefe |
| `capitan` | Jefe del Asedio | bucle de jefe |
| `megabarco` | Mini jefe de la Costa | bucle de jefe |

**Nombres finales de los archivos:** `<estilo>-<pista>.mp3`, por ejemplo `calma-menu.mp3`, `puerto-kraken.mp3`, `tormenta-oceano-tormenta.mp3` o `clasica-senor.mp3`.

**Dos nombres cambian respecto a la banda 8 bits actual:**
- El mundo final se llama `oceano-tormenta`, para no chocar con el prefijo `tormenta-`.
- El jefe final se llama `senor`.

---

## 5. Notas

- **Son 25 pistas por estilo, 100 en total.** Si quieres empezar por lo esencial: `menu`, `pausa`, `taller`, `victoria`, `derrota` y `bahia`. Lo que falte en un estilo se cubre con pistas parecidas mientras tanto.
- **Ahorro posible:** las 19 pistas 8 bits que ya están en el juego pueden quedarse como uno de los cuatro estilos, probablemente CLÁSICA o CALMA. Así solo hay que generar tres estilos nuevos.
- **Cuando lleguen:** se quita el botón «8 BITS» y cada estilo usa su versión 8 bits. CLÁSICA deja de ser la música generada por código. Las pistas se procesan con `tools/musica/procesar.py`, que recorta silencios, iguala el volumen y comprime.
