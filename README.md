# Faro en la Tormenta

Juego de defensa por oleadas para celular. Eres el farero: el faro dispara solo y tú decides qué mejorar, cuándo usar el Destello y a qué criatura tocar. Cinco mundos marinos, jefes, modos de juego, colección y un mercado en el puerto.

**Estado:** se juega en la web (artifact de Claude) mientras se prepara la versión Android con Capacitor.
**Jugar ahora:** https://claude.ai/artifact/QfPSLGwrCg9fgj24d4Vwwk
**Dónde quedamos y qué sigue:** [`docs/ESTADO.md`](docs/ESTADO.md)

<p>
<img src="docs/capturas/menu.webp" width="190" alt="Menú principal">
<img src="docs/capturas/partida.webp" width="190" alt="Partida">
<img src="docs/capturas/mapa.webp" width="190" alt="Mapa de niveles">
<img src="docs/capturas/investigacion.webp" width="190" alt="Investigación">
</p>
<p>
<img src="docs/capturas/coleccion.webp" width="190" alt="Colección">
<img src="docs/capturas/arsenal.webp" width="190" alt="Arsenal">
<img src="docs/capturas/logros.webp" width="190" alt="Logros">
<img src="docs/capturas/estrellas.webp" width="190" alt="Estrellas">
</p>
<p>
<img src="docs/capturas/mercado.webp" width="190" alt="Mercado del puerto">
<img src="docs/capturas/ayuda.webp" width="190" alt="Ayuda en pergamino">
</p>

## Qué tiene
- **Campaña:** 5 mundos × 10 niveles (Bahía Tranquila, Arrecife Rojo, Mar Helado, Volcán Submarino, El Abismo), cada uno con 2 criaturas propias y un jefe en el nivel 10. Hasta 3 estrellas por nivel según la vida del faro.
- **En la partida:** mejoras con perlas (barra inferior), torretas en la isla, Destello, toques sobre las criaturas, bendiciones cada 5 oleadas y combos.
- **Modos de juego:** Aguante, Escolta, Travesía, Modo Costa, Asedio pirata e Infinito (con desafío diario y ranking). Cada modo fabrica equipo para el **Arsenal**: reliquias, herramientas, provisiones y planos.
- **Progreso permanente:** Investigación con coral (árbol por ramas), nivel de farero, logros con premios para jugar y títulos.
- **Colección:** faros (se ganan en las Pruebas del faro) y bombillas (se fabrican con elementos que sueltan las criaturas), cada uno con ventaja y desventaja.
- **Economía:** perlas (por partida), coral (permanente), estrellas, elementos y **Mercado del puerto** (ofertas del día, vender, trueque).
- **Enganche:** misiones diarias con cofre, premio diario de 7 días, cofre del faro que se llena sin jugar.
- **Ayuda:** botón «?» en cada pantalla con un pergamino que explica qué es cada cosa, para qué sirve y cómo se consigue.
- **Presentación:** menú con fondo pintado animado (mar, haz del faro, tentáculos, lluvia, relámpagos), arte pintado para íconos, medallas, retratos de jefes y botones; criaturas, barcos y escenario desde modelos 3D convertidos en sprites; música y sonidos generados (sin archivos con derechos). Español e inglés.

## Correr en la compu
```bash
npm install
npm run dev        # abre la URL que sale (con --host también desde el celular en tu Wi-Fi)
npm test           # perlas que cuadran, traducciones completas y todos los modos sin errores
npm run build      # genera dist/index.html (un solo archivo con todo el arte incrustado)
```
Bots de balance: `npm run sim`, `sim:camp`, `sim:zonas`, `sim:modes`, `sim:costa`, `sim:trials`, `sim:tune` (detalles en `CLAUDE.md`).

## Android (siguiente fase)
Requisitos: Android Studio (trae el SDK y Java).
```bash
npm run android:sync   # compila y copia el juego a android/
npm run android:open   # abre Android Studio → ▶ Run, o Build > Build APK
```
- ID de la app: `com.victordiaz.farotormenta` (en `capacitor.config.ts`). Vertical, con permiso de vibración.
- Para Play Store: Build > Generate Signed Bundle (AAB).

## Stack y estructura
Vite + TypeScript + Canvas 2D y WebGL (agua), sin motor de juego. La lógica (`src/game.ts`) no toca el DOM, así los bots la simulan en Node.

| Carpeta / archivo | Qué hay |
|---|---|
| `src/data.ts` | Números de diseño y balance |
| `src/game.ts` | Lógica pura de la partida |
| `src/render.ts`, `src/water.ts`, `src/menufx.ts` | Dibujo de la partida, el mar y el menú animado |
| `src/main.ts`, `index.html` | Interfaz, pantallas y estilos |
| `src/collection.ts`, `src/gear.ts`, `src/market.ts`, `src/help.ts` | Colección, Arsenal, Mercado y textos de ayuda |
| `src/save.ts`, `src/i18n.ts` | Guardado local y español/inglés |
| `assets/art/` | Arte en WebP que entra al build (originales en `assets/art/originales/`) |
| `assets/models/`, `tools/glb-sprite/` | Modelos 3D y el conversor a hojas de sprites |
| `docs/` | Prompts de arte para ChatGPT, capturas y `ESTADO.md` |
| `tests/` | Pruebas y bots de balance |

**Para quien trabaje en el código (persona o Claude):** las reglas y el mapa detallado están en [`CLAUDE.md`](CLAUDE.md); el historial y lo pendiente, en [`docs/ESTADO.md`](docs/ESTADO.md).
