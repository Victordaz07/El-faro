# Faro en la Tormenta · Mar Helado V4
Abrir el HTML sin conexión. Tocar el botón inferior para comenzar directamente al 50 % con Aguja Polar. Cinco cargas con recarga automática. Dificultad experimental con estadísticas fijas.

- Anillos. Dos parejas se mueven alrededor del faro. La cola emerge del anillo activo. Un toque en la cola durante el aviso dorado detiene el golpe. Si llega a la linterna hace 117 de daño. Un fallo congela el faro 4,5 segundos. La recarga de disparos queda al 45 %. Un toque en la torre rompe el hielo.
- Aliento. Seguir la línea blanca y romper el témpano con la grieta antes de que se complete el ataque. La Serpiente queda vulnerable durante 2,25 segundos.
- Aguja Polar. Aparece al 50 %. La grieta desvía al pez espada y aumenta el daño que recibe durante 2,5 segundos. Si se agotan las cargas el faro sigue disparando. El enemigo vuelve al agua cuando cae.
- Furia glacial. Alternar entre romper el témpano y reservar dos toques para la cola. El coletazo causa 252 de daño. El aviso dura 2,05 segundos.

El GLB de Aguja Polar incorpora colores de vértice, cuatro huesos y clips Idle, Swim, Attack, Hit y Death. Blender 4.3.2 confirmó 3 620 triángulos. El atlas frontal oblicuo tiene cuatro filas de 12 imágenes de 224 px, correspondientes a nado, ataque, golpe y muerte. El atlas espejo invierte el orden de columnas. Los dos efectos WAV son la fractura de hielo y el agua. En el HTML están incrustados.
La demo ilustra una propuesta de campaña. No incluye equipamiento personalizado, guardados, recompensas o reglas de Costa. Medir rendimiento y balance en móviles antes de integrar. El script de simulación funciona con Node y no necesita dependencias.

## Cola Glaciar
Cola-Glaciar.glb contiene la cadena de 12 huesos con TailSlam y Recoil. El HTML utiliza los atlas ya renderizados. En cola.webp hay 7 columnas por 6 filas de 288 px. En cola-d.webp se invierten las columnas de cada fila. Usar índices desde cero. Preparación 0–29, contacto 30, retirada hasta 40. Al bloquear, retroceder desde el cuadro actual en 0,45 s sin aplicar daño.
En pantalla de 450 × 800, la cola emerge en (101,4 / 451) o (348,6 / 451). La punta aterriza en (225 / 550). Dibujar espuma detrás y delante de la base y colocar la punta por delante de la linterna al golpear. Aplicar daño una sola vez al entrar al cuadro 30. Mantener la cabeza al fondo.
Ejecutar node simular.cjs y node pruebas.cjs para comprobar tiempos y bloqueos. El video muestra tres momentos de la batalla.

## Serpiente Glaciar
El combate utiliza un atlas de 7 columnas × 4 filas de 320 px para la cabeza y el cuello. Los índices empiezan en cero y avanzan de izquierda a derecha. Idle 0–11, Frost 12–17, Guard 18–22 y Defeat 23–27. En la entrada se anima Idle. La derrota termina en un retrato. El cuello, la cabeza y la mandíbula comparten un esqueleto de 17 huesos. El lomo que asoma del agua es un módulo aparte de 15 huesos con Roll, 8 celdas de 192 px en horizontal. Conservar el recorte a nivel del agua y dibujar la espuma delantera después del modelo. No cargar GLB y atlas simultáneamente en móviles.
La cola y las reglas de V2 se conservan. Los tres modelos se pueden importar por separado. El HTML incluye todas las imágenes y efectos que necesita. La prueba abreviada comienza en Aguja Polar. Para ver los arcos elegir el combate completo.
V4 actualiza la cabeza, los colmillos y la apertura de la mandíbula. Se mantienen los índices de animación, las reglas y las ventanas de bloqueo de la V3.
