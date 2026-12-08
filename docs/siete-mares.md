# Los siete mares (mares 6 y 7) — diseño acordado el 7 dic 2026

Documento completo con mecánicas, prompts y arte pendiente: https://claude.ai/artifact/1y5jgGezZoF5XDqpwoYBNJ

- **Mar 6, Bosque de los Naufragios** (kelp + pecios): bancos de kelp que esconden y frenan (toques y Destello los queman).
  Criaturas: Dragón de algas (camuflaje hasta acercarse), Marinero ahogado (vuelve una vez salvo toque/área).
  Jefe: **Hidra del Kelp** (`jefe-hidra` + `jefe-hidra-cabeza`): 3 cabezas que vuelven a crecer en 10 s si no se cortan juntas; esporas que tapan el haz.
- **Mar 7, Ojo de la Tormenta** (rayos + remolino, final): rayos marcados que dañan y **cargan** a las criaturas (más rápidas y fuertes, más perlas).
  Criaturas: Raya relámpago (embiste cargada; las redes la frenan), Tiburón de tormenta (no se frena, furia bajo 50 %, arpón ×).
  Jefe final: **El Señor de la Tormenta** (`jefe-tormenta` + `jefe-tormenta-orbe`): 4 orbes; con orbes vivos, andanada de rayos cada 15 s; calma del ojo (5 s, daño ×2).
- Modelos esperados en `assets/models/v3/`: `enemigo-dragon-algas`, `enemigo-marinero`, `enemigo-raya`, `enemigo-tiburon`, y los de los jefes.

## Hecho (7 dic, tarde)
- Modelos en `assets/models/v3/` y originales en `assets/art/originales/mares67/`; hojas con `bake-v3.py` (`dragon-algas`, `marinero`, `raya`, `tiburon`) y `bake-jefes-v3.py` (`hidra` con filas `hL/hC/hR`, `tormenta`, `orbe`). Retratos `jefe-hidra-kelp.webp`, `jefe-senor-tormenta.webp` y `catalogo/enemigo-*`.
- Lógica en game.ts: `growKelp`/`burnKelp`/`inKelp` (KELP), `stormMarks`/`marksUpdate` (STORM; tocar un círculo lo desvía), `reveal` (camuflaje), marinero que vuelve (`kill`, `e.src`), raya con embestida (como el narval; la red la enreda), tiburón sin freno y con frenesí (arpón ×1.8), `hydraRegrow` (cada corte reinicia los 12 s de las demás; vuelven al 50 %), `stormLord` (andanada, rayo suelto, calma ×2), `HYDRA_HEADS`, `EPX.hydra/storm/orb`.
- Balance (bot, `npm run sim:camp`): Naufragios con investigación 12 → 1-8 siempre, 9 ≈ 50 %, 10 ≈ 0; con 14 → 9 ≈ 90 %, 10 ≈ 75 %. Ojo de la Tormenta con 13 → 9 ≈ 0; con 15 → 9 ≈ 75 %, 10 ≈ 25 %. Costa: con investigación 8 Naufragios ≈ 75 % y Tormenta ≈ 40 % (Abismo ≈ 40 %).
- Pendiente: música propia (`naufragios`, `tormenta`, `hidra`), puertos de la Travesía para estos mares, Cacería semanal (sigue con 5 jefes), fotos de perfil de los jefes nuevos.
