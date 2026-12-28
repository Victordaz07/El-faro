# El Faro · Continuar los tres jefes

Estado al 27 de diciembre de 2026. La rama `qa/tres-jefes` ya contiene el trabajo integrado en el commit `0c41223`. El parche que está en historial corresponde al prototipo anterior. **No lo apliques otra vez.** La rama conserva también el resto del juego. La opción de prueba está desactivada por defecto.

## Abrir desde otra cuenta

Para continuar en una copia propia, haz un fork en GitHub incluyendo todas las ramas o clona directamente esta rama y configura como destino un repositorio donde tengas permiso de escritura. No hacen falta claves de la cuenta anterior para leer el proyecto público.

```sh
git clone --branch qa/tres-jefes https://github.com/Victordaz07/El-faro.git El-faro-jefes
cd El-faro-jefes
git switch -c trabajo/continuar-jefes
npm ci
npm test
node tests/jefesQA.cjs
```

Lee `CLAUDE.md`, `docs/ESTADO.md` y `docs/PENDIENTE-NATIVA.md`. Para iniciar la prueba web en PowerShell usa lo siguiente desde la raíz.

```powershell
$env:VITE_JEFES_QA = '1'
npm run dev
```

En macOS o Linux usa `VITE_JEFES_QA=1 npm run dev`. Para jugar sin avanzar por la campaña, los HTML de [referencias](referencias/) se abren localmente con el navegador y tienen controles de prueba. En la aplicación, la opción activa solo los niveles de jefe de los mares 2, 3 y 4. El Kraken es una referencia independiente.

## Qué conservar

| Mar | Referencia | Código |
| --- | --- | --- |
| Arrecife Rojo | Rey Cangrejo V7 y Obsidiana | [cangrejo.js](../../src/jefesQA/cangrejo.js) |
| Mar Helado | Serpiente V4, cola y Aguja Polar | [serpiente.js](../../src/jefesQA/serpiente.js) |
| Volcán Submarino | Titán V8, clones y gólem turquesa | [titan.js](../../src/jefesQA/titan.js) |

El [adaptador de campaña](../../src/jefesQA/index.ts) coordina la carga y pausa. El juego contiene los atlas WebP. Los GLB están en [modelos](modelos/). La bola de lava tiene clips Giro e Impacto y 12 piezas. El Titán se sacude al 10 % y lanza 16 bolas. El salto del gólem lanza 10. El balance original del Volcán usa 1100 unidades y siete daños de 80 a 170. Para repetir las simulaciones del HTML desde esta carpeta ejecuta `node balance.cjs referencias/Faro-Volcan-v8.html 60`. Son ensayos sintéticos, independientes de las estadísticas de campaña. Usa solo las referencias de confianza porque el simulador ejecuta su JavaScript.

## Siguiente tarea para Claude Code o Codex

Continúa sobre esta rama y revisa los cambios posteriores en main. Conserva las traducciones ES/EN, el porcentaje de vida y la pausa. Completa las cargas y estadísticas reales del faro, torretas, Destello, cartas, equipo, herramientas y velocidad ×2. Evita el doble daño y el doble premio. Verifica derrota, reintento, reanimación, cambio de mapa, pausa y retorno de Android. Conserva guardados, economía, compras, otros mares y modos. Prueba con la opción encendida y apagada. No publiques la prueba ni la fusiones sin aprobación de Victor.

Para generar el APK de depuración desde la raíz, usa JDK 21 y el SDK configurado en Android. En Windows, tras npm ci, ejecuta `./docs/tres-jefes/Compilar-Prueba.ps1`. Alternativa en macOS o Linux:

```sh
VITE_JEFES_QA=1 npm run android:sync
(cd android && ./gradlew :app:assembleDebug)
```

El resultado esperado es `android/app/build/outputs/apk/debug/app-debug.apk`. Queda pendiente comprobar el APK en dispositivo, medir rendimiento, memoria, toques y duración de la batalla. El APK y las credenciales de firma no forman parte de este respaldo.

Los archivos de [historial](historial/) documentan el punto de partida local. Los resultados de las pruebas posteriores están en docs/ESTADO.md. SHA256SUMS.txt cubre los materiales adjuntos, excepto este README y el propio manifiesto.
