# Faro en la Tormenta · Bestiario 01

Cuatro modelos de assets/models/v3 con animaciones nuevas sobre las articulaciones originales. El ataque previo del cangrejo, el tiburón y el dragón queda como Attack_Original. Idle se conserva. La medusa solo traía Idle.

| Clip | Duración | Uso |
|---|---|---|
| Swim | 1 s | Bucle. Muestrear 8 poses sin repetir el extremo. |
| Attack | 0.8 s | Preparación hasta 0.45, golpe hasta 0.60, recuperación hasta 0.80. |
| Hit | 0.3 s | Retroceso breve y vuelta. |
| Death | 1 s | Una vez y mantener la última pose. |

## Para Claude Code

1. Probar en una rama derivada de combate-visual. Comparar primero el tiburón con el actual. Las mallas están en los GLB, pero el juego dibuja hojas WebP. Copiar solo los modelos no activa los clips.
2. Revisar tools/sin-navegador/hornear.mjs y seleccionar por nombre exacto. Verificar orientación y encuadre de las 16 direcciones con todas las poses. Usar un único tamaño y pivote por especie. Evitar recortar la cola, el salto del cangrejo o los brazos de la medusa.
3. Muestreo inicial sugerido para Attack en segundos [0, .25, .45, .58, .80], Hit [0, .075, .22, .30], Death [0, .22, .48, .72, 1]. Respetar los tiempos al reproducir. Mantener Idle y la alternativa por código si una hoja no carga. Medir memoria y cargar por especie.
4. Sincronizar el pico de Attack con el ataque existente. Evitar sumar la embestida, el balanceo o el vuelco de anim.ts dos veces. Conservar la superficie del agua, estela, espuma e impacto propios del arma. No modificar velocidad, trayectoria, colisiones, daño ni tiempos de combate.
5. Validar al tamaño real del juego y a calidad baja, especialmente en Infinito con tormenta o lava. El video muestra una iluminación de estudio y ralentiza las acciones para revisarlas. El visor repite incluso la muerte para facilitar la inspección.

## Archivos fuente

Desde la raíz del proyecto, con Python, NumPy y SciPy instalados, crear la carpeta pilot y ejecutar python ruta/a/fuentes/make.py sobre los GLB originales del repositorio. No usar como entrada los archivos ya animados. Las fuentes del visor usan Three.js 0.170.0. Los GLB se pueden importar directamente sin instalar esas dependencias.
