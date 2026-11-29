# Pendiente de portar a la app nativa (`native/`)

La web (`src/`, `index.html`) y la app nativa (Kotlin + libGDX) son dos código distintos. La web va primero; la nativa
se pone al día **en tandas**, leyendo este archivo. Así no se pierde ningún cambio.

## Punto de partida (la nativa está al día hasta aquí)
- **Commit base de la web que la nativa ya tiene: `ed0c924`** (28 nov 2026, «Nativo: menú, niveles, misiones, ajustes y mercado con la distribución de la web»).
- Todo lo que se haga en la web **después** de ese commit se anota abajo, en «Cambios pendientes».
- La otra sesión dejó **sin subir** (solo en su sandbox, parada por límite de uso hasta el 1 dic 4:00 a.m.): Investigación como árbol, Arsenal y Colección (3 columnas) de la nativa. Antes de rehacerlas, revisar si ya llegaron al repo (`git log origin/main -- native/`).

## Cómo usar este archivo
1. **Al cambiar algo en la web, añadir una línea abajo** (en la misma tanda, junto con el commit): qué cambió, en qué archivos y qué parte de la nativa lo toca.
2. Marcar el tipo: **[lógica]** (game.ts/data.ts/gear.ts/market.ts… → hay que repetirlo en `Game.kt`/`Data.kt`/…, y comparar con `./gradlew :core:sim`), **[datos/texto]** (se arrastra solo: volver a correr `native/tools/export_data.ts`), **[arte]** (correr `native/tools/prepare_assets.py`), **[pantalla]** (rehacer en `Hud.kt`/`Screens.kt` con la distribución de la web) o **[solo web]** (no aplica a la app).
3. Cuando la nativa se ponga al día: pasar las líneas a «Ya portado», anotar el commit web nuevo como punto de partida y vaciar «Cambios pendientes».
4. Si cambia el balance, repetirlo en `Game.kt` y comprobar con los bots (`npm run sim` vs `:core:sim`).

## Cambios pendientes (web después de `ed0c924`)
_(vacío por ahora — añadir aquí, lo más nuevo abajo)_

## Ya portado
- Hasta `ed0c924`: ver `native/HANDOFF.md`.
