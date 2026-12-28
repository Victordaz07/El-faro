# Faro en la Tormenta · Bahía y Arrecife

Versiones de referencia aprobadas por Victor para la nueva batalla de cierre de cada mar. Comprobar primero en el código el índice del nivel de jefe. El 20 de la lógica de oleadas no debe usarse para cambiar la estructura de campaña.

## Encargo para Claude Code
Crear una rama de integración desde main. Abrir los dos HTML sin conexión para comparar tiempos, orden y animaciones. Trasladar los estados al motor actual de campaña. Usar los disparos automáticos, toques, colisiones, estadísticas, cartas, mejoras y botín de la partida real. Los valores fijos y el botón para saltar de fase son exclusivos de la prueba. No sustituir la aplicación por el HTML. Mantener los otros modos, las partidas guardadas y los cobros intactos. Devolver una vista previa antes de fusionar.

## Bahía Tranquila · Kraken V5
1. Tres tentáculos salen sucesivamente cerca del faro. El círculo dorado marca el momento para tocar. Tras romperlos la cabeza recibe daño completo.
2. Al 50 % el Kraken se sumerge y llama una sola vez a Garabato. Dos círculos alternos, 1,55 s por círculo. Romper ambos duplica el daño al calamar durante 2,75 s.
3. Vuelve el Kraken. Dos toques en 3,2 s frenan la embestida. Al retroceder emergen tres criaturas delante de él. La mitad posterior del aro se dibuja antes del jefe. La muerte usa su llamado.
Garabato usa celdas de 224 px, 12 columnas y 4 filas de nado, ataque, golpe y muerte.

## Arrecife Rojo · Rey Cangrejo V7
1. Ambas tenazas unidas al cuerpo hasta el 75 % de vida. Golpes alternos sobre la torre.
2. Sumergirse y atacar junto al faro con una sola tenaza a la vez, conservando su vida al cambiar de posición. Solo oleadas de cangrejos. Al 10 % de ambas, regresar a la superficie con el cuerpo al 50 %.
3. Temblor, llamado, inmersión y Obsidiana. Frenar su carga con dos toques. Solo sus tenazas se curan durante el duelo, a 1,5 puntos porcentuales por segundo hasta el 50 %.
4. Reanudar únicamente el ataque de las tenazas hasta destruir ambas.
5. Embestidas del cuerpo, cangrejos y guardia dorado. Repetir el llamado al morir el Rey.
El archivo de Obsidiana conserva el identificador técnico rompeolas. Celdas de 192 px, ocho direcciones y 28 columnas. Nado 0–7, ataque 8–15, golpe 16–19 y muerte 20–27.

## Pruebas
Validar una única recompensa de jefe, invocación única, reinicios, pausa, controles táctiles, equipo básico y avanzado. Revisar que ningún enemigo aparezca atravesando al jefe. Apuntar a 2–4 minutos con equipamiento medio. Medir memoria y fluidez en Android, cargar los atlas por encuentro y liberarlos al terminar.
