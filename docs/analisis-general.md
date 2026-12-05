# Análisis general del juego (dic 2026) — resumen y verificación

> Victor compartió el informe de otra sesión (5 dic 2026). Documento completo, con la tabla de las 14 fallas (columna Estado), diagramas de prioridad y plan por fases: **https://claude.ai/artifact/3Kr3WqcNqeMYb99ksXwNxg**
> Aquí queda el resumen, lo que **comprobé en el código** y cómo encaja con [`travesia-plan.md`](travesia-plan.md). **Nada de esto está programado todavía.**

## Veredicto del informe
- Por dentro el juego está sano: typecheck sin errores, `npm test` pasa, los bots juegan todos los modos.
- Ya tiene más ganchos diarios que muchos juegos comerciales (misiones, racha de 7 días, cofre, desafío diario, logros, combo).
- Recomendación: **no hacer modos nuevos por ahora**; lo que más rinde es un menú que se abre poco a poco, una primera sesión guiada directo al nivel 1 y reusar los jefes épicos como evento semanal.

## Fallas principales (5 de 14) y verificación (5 dic)
| # | Falla | ¿Confirmada? | Dónde |
|---|---|---|---|
| 1 | **`UNLOCK_ALL = true`** activo: el jugador nuevo ve todo abierto y no siente que avanza | **Sí** | `src/save.ts:161` (lo usan `levelUnlocked`, `endlessUnlocked`, `modeOpen` en main.ts:259); revisar también la nativa |
| 2 | **Build de 19,2 MB**: en 4G simulado el menú tardó 15,9 s (Poki: los jugadores se van pasados 10 s) | **Sí** (`dist/index.html` = 19 214 581 bytes) | arte en base64 dentro del HTML |
| 3 | **Guardado frágil**: si se daña, arranca vacío y se pierde el progreso; Safari borra datos de sitios sin visitar en 7 días; no hay exportar | Probable (no revisé el `catch`) | `src/save.ts:~100-115` (`JSON.parse` del guardado) |
| 4 | **Ranking no escala**: pide filas sin orden (el líder real puede no salir) y se pueden subir puntajes falsos | **Sí** (`limit(500)` en Firebase, `pageSize=300` en Claude DB, sin `orderBy`) | `src/leaderboard.ts:56` y `:121` |
| 5 | **No se mide nada en la web** y **dos códigos del mismo juego** (Kotlin va atrás de la web) | Sí (conocido) | `native/`, `docs/PENDIENTE-NATIVA.md` |
| — | Fechas del día en hora local, no UTC (misiones/desafío/mercado pueden diferir entre jugadores) | **Sí** | `src/save.ts:64` (`getFullYear/getMonth/getDate`) |

## Lo que hacen los juegos del género (según el informe)
- **Primera sesión:** fácil, una sola idea nueva por nivel (Kingdom Rush).
- **Primera semana:** metas diarias y elegir mejoras de entre 3.
- **Largo plazo:** eventos semanales, torneos entre jugadores de nivel parecido, temporadas y jugar con otros — **aquí es donde más le falta a Faro**.

## Plan del informe
- **Fase 0 (~1 semana):** desbloqueo solo para testers, guardado con respaldo, ranking ordenado, fechas en UTC.
- Luego 4 fases más; cada una tiene una «puerta» (meta) antes de seguir, p. ej. **35 % de retención al día 1**.
- Sin verificar (de memoria): datos de Bloons TD 6 y The Tower; requisito de Google Play de **12 testers durante 14 días** — revisar antes de publicar.

## Cómo encaja con el plan de la Travesía
No se contradicen: la Travesía **no es un modo nuevo**, es mejorar uno que ya existe, y su punto central (elegir 1 de 3 mejoras) es lo mismo que el informe marca para la «primera semana». Orden sugerido combinando ambos:
1. **Fase 0 del informe** (base técnica; barata y evita perder jugadores/progreso). `UNLOCK_ALL` → dejarlo solo para testers (p. ej. con `#dev`/`#beta` en la dirección) para que Victor pueda seguir probando todo.
2. **Bajar el peso del build** (cargar arte aparte en vez de base64; la app Android ya usa archivos separados con `build:android`).
3. **Primera sesión guiada + menú que se abre poco a poco** (informe).
4. **Travesía: cartas 1-de-3 + carga en riesgo** (`travesia-plan.md` §4.1-4.2).
5. **Medir** (analítica mínima en la web) para saber si funciona la retención día 1.
6. Eventos semanales con los jefes épicos; después monetización en la app nativa.

**Confirmar este orden con Victor antes de empezar.**

## Fuentes del informe
GameAnalytics (métricas de tower defense, FTUE), benchmarks de retención 2026 (investgame.net), PocketGamer.biz (FTUE), Naavik (Survivor.io/Archero), Deconstructor of Fun (Archero, pases), Game Developer (Kingdom Rush), Wikipedia (Rush Royale), Poki (requisitos, Cannon Clash), CrazyGames (requisitos), WebKit (almacenamiento a 7 días). Enlaces en el documento completo.
