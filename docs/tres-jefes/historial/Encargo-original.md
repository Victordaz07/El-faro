# Faro en la Tormenta · Tres jefes de campaña

Claude Code, integra y prueba estos encuentros en el repositorio Victordaz07/El-faro. El objetivo es entregar a Victor un APK de depuración instalado y probado si hay un dispositivo de pruebas disponible y autorizado. Entrega el APK aunque no haya dispositivo. Trabaja en una rama aislada. Este encargo termina antes de fusionar, publicar, firmar para producción o tocar servicios remotos.

## 1. Conserva el trabajo en curso

Lee CLAUDE.md y docs/ESTADO.md de la copia actual. Inspecciona git status, la rama y el historial reciente. Si hay cambios locales de Victor, conserva esos archivos y usa un worktree nuevo. Revisa posibles implementaciones nuevas antes de aplicar el parche. No uses reset --hard ni limpies archivos ajenos. Mantén este paquete fuera de public, assets y dist-android. Solo se deben empaquetar los recursos necesarios.

La base de la prueba local fue ee30ebf10cbd48aa32280f82a79fa17597d00850. Al revisar GitHub, main estaba en fa14ee4b40b4af57177af13cb480a376b3c1f018. El blob de src/game.ts coincidía. src/main.ts, render.ts y vite.config.ts habían cambiado. Revisa el HEAD actual, que puede haber avanzado otra vez. Ejemplo en PowerShell desde el clon de trabajo, con la carpeta extraída junto al clon.

```powershell
$kit = (Resolve-Path ..\Faro-Tres-Jefes).Path
git status --short --branch
git fetch origin main
git worktree add -b qa/tres-jefes ..\Faro-QA origin/main
Set-Location ..\Faro-QA
git apply --stat "$kit\tres-jefes.patch"
git apply --check "$kit\tres-jefes.patch"
```

Si el chequeo pasa, ejecuta `git apply "$kit\tres-jefes.patch"`. Si cambió el contexto, aplica solo los archivos nuevos que no existan y adapta manualmente los dos puntos de conexión en game.ts y main.ts. Evita duplicar el bucle. Si el parche ya está aplicado, no lo reapliques. Revisa cambios y archivos nuevos antes del commit.

## 2. Qué está implementado

El parche añade src/jefesQA, tests/jefesQA.cjs y cambios acotados en src/game.ts y src/main.ts. Está desactivado por defecto. VITE_JEFES_QA=1 habilita tres módulos de carga diferida que dibujan sobre un lienzo de combate. Usan el reloj del juego y la pausa. La vida del faro llega de Game. El daño normalizado pasa por hurt con armadura, escudo y reanimación. La victoria llama una vez a kill del jefe original. Los encuentros sustituyen el combate activo durante la prueba y la simulación anterior se suspende. Los HTML de referencias son comparadores independientes. No se instalan como páginas ni se usan iframes.

| Campaña | Referencia visual | Qué tiene que ocurrir |
|---|---|---|
| Arrecife Rojo, zi 1 | Rey Cangrejo V7 | Tenazas hasta 75 %, una a la vez bajo el agua, Obsidiana una vez, curación exclusiva de tenazas hasta 50 %, cargas y guardia dorado. Los cangrejos emergen delante del jefe. |
| Mar Helado, zi 2 | Serpiente V4 | Anillos por parejas, cola bloqueable, congelación y deshielo táctil, témpano agrietado, Aguja Polar al 50 % y furia final. |
| Volcán, zi 3 | Titán V8 | Seis placas, tres clones al 50 %, gólem turquesa al 25 %, salto del gólem al 10 % propio con 10 proyectiles. El Titán se sacude al 10 % propio y suelta 16 bolas en dos tandas. Después queda vulnerable sin volver a atacar. |

Conserva el Kraken y el resto de los mares. Kraken V5 se adjunta solo para comparar la Bahía. Usa level.boss y el tipo de jefe, sin alterar la longitud de campaña. Excluye Cacería, Costa, Infinito, Pruebas, Travesía y demás modos. No cambies economía, compras, identidad, datos de cuenta, guardado, permisos ni reglas de Firebase.

En Volcán, las siete etapas usan 80, 95, 110, 125, 140, 155 y 170 sobre una referencia de 1100. El faro real conserva su porcentaje de vida. Interceptar lava o apagar géiseres no gasta cargas. Cada impacto aplica daño una vez. Comprueba que la roca gire y se fracture en 12 piezas. El archivo GLB incluye Giro e Impacto. El gólem azul usa la geometría visual del Titán con una paleta distinta. Los GLB son recursos fuente opcionales. El parche ya trae los atlas WebP y la geometría de la bola.

## 3. Termina la adaptación antes de proponer la fusión

- El adaptador de prueba normaliza daño y usa una aproximación del DPS a partir de daño y velocidad del faro. Los disparos, recargas, objetivos y efectos secundarios siguen siendo propios de los encuentros. Integra las estadísticas de disparo y las cinco cargas reales, las torretas, el destello, los efectos de cartas, equipo, espinas y herramientas sin aplicar daño dos veces. Respeta el estado previo del jugador. Evita que una reanimación o un crítico se salte una fase.
- Comprueba el comienzo con velocidades 1× y acelerada. El resto de enemigos y proyectiles queda en pausa durante la prueba. Resuelve su transición al combate y vuelta a campaña sin golpes almacenados, bloqueos ni recompensas duplicadas. Verifica que la vida presentada use la escala real o porcentajes. El módulo de prueba utiliza unidades normalizadas.
- Pasa los rótulos españoles a src/i18n.ts en ES y EN. Integra el HUD, la accesibilidad y el audio con el juego. Respeta silencio, pausa, botón Atrás, segundo plano y movimiento reducido. Alinea los toques con el dibujo y la sacudida. Prueba pantalla estrecha, tablet y plegable. Libera las texturas al cambiar de mar. Prueba un fallo de carga y verifica que recupere el jefe anterior.
- Conserva el interruptor de prueba mientras se valida. No actives desbloqueos globales, no concedas compras y no publiques la variante de prueba. Actualiza docs/ESTADO.md con el alcance y las pruebas reales.

## 4. Construye y verifica

En el worktree nuevo usa Node compatible con package.json y el lockfile, npm ci, JDK 21 y Android SDK con la plataforma indicada por android/variables.gradle (36 en la revisión comprobada). Usa el wrapper del repositorio completo. Conserva la configuración Android del equipo sin compartir secretos. En Windows, desde la raíz del worktree, ejecuta `& "$kit\Compilar-Prueba.ps1"`. El script comprueba cada salida, sincroniza Capacitor y construye solo debug. Si usas macOS o Linux, ejecuta los equivalentes.

```bash
npm ci
npm test
node tests/jefesQA.cjs
VITE_JEFES_QA=0 npm run build
VITE_JEFES_QA=1 npm run android:sync
(cd android && ./gradlew :app:assembleDebug --stacktrace)
```

Busca android/app/build/outputs/apk/debug/app-debug.apk. Verifica con apksigner verify, inspecciona que el paquete contenga los tres módulos y calcula SHA-256. El paquete actual es com.victordiaz.farotormenta. Usa emulador limpio o equipo de prueba autorizado. Si Android rechaza la firma, conserva la app y sus datos. No desinstales la copia de Victor.

Comprueba cada jefe con equipo básico, medio y avanzado. Mide duración y golpes recibidos. Usa 2–4 minutos como meta con equipo medio. Comprueba derrota, reintento, victoria, volver al mapa, estrellas, desbloqueo y una única recompensa. Verifica el Kraken y un nivel normal, más Costa y Cacería. Repite con la opción apagada. Las pruebas de Node usan un lienzo simulado y no verifican rendimiento, imagen o controles físicos.

Entrega a Victor en español el APK de prueba, hash, rama, commit, pruebas realizadas y fallos pendientes. Si una compilación falla, incluye el primer error útil y el paso exacto. Sincronizar Capacitor por sí solo no genera un APK. Para volver al comportamiento anterior recompila y sincroniza con VITE_JEFES_QA=0. Conserva la rama de pruebas separada de main.
