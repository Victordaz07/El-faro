# Travesía: qué le falta y cómo mejorarla (análisis del 5 dic 2026)

> Pedido de Victor: «Siento que se le puede dar más amor a la travesía… investiga qué engancha a la gente en estos jueguitos, siento que le falta algo pero no sé qué es, así puede enganchar y monetizar».
> **Estado: solo análisis. No se ha programado nada de esto.** Victor pidió documentarlo para que la otra cuenta lo lea, lo analice y lo construya. Antes de empezar, confirmar con Victor el orden (abajo hay una propuesta).

## 1. Cómo es la Travesía hoy (resumen)
- Viaje de ~4-5 min: muelle de la ciudad → sube → rodea el faro y entrega provisiones → vuelve bajando al muelle (`updateVoyage`, `ROUTE`, `MODE_RULES.travesia.total` = 5200).
- Control: joystick flotante (`#joy`). Disparo **automático** del cañón giratorio (`tv.aim`, `boatMuzzle`) + botón **Andanada** (`tvVolley`).
- Peligros: grupitos de criaturas (`ROUTE.pack`), barcos pirata/abordaje, obstáculos (roca, mina, remolino, boya), **galeón invencible** que cruza 2 veces con marcas rojas.
- Objetos: barril (repara 16 %), **restos** (una mejora **al azar** del pool `dmg/spd/cc/rng/hp/arm/bar/chain/cf`, ver `collect()` en game.ts ~línea 2505), cofre (fragmento).
- Recompensas: madera → **Astillero** (`src/shipyard.ts`), reliquias por entregas (`delivPays`), coral.

## 2. Diagnóstico: lo que falta son **decisiones**
El jugador dirige y el cañón dispara solo; la única «mejora» de la partida llega al azar y casi no se nota. No hay **build** (identidad del barco en ese viaje), no hay **riesgo elegido** (siempre es la misma ruta) y perder no deja la sensación de «casi lo logro». Lo que hace adictivos a los juegos parecidos son justamente esas tres cosas.

## 3. Lo que investigamos (qué engancha)
| Juego | Qué hace | Lección para nosotros |
|---|---|---|
| **Vampire Survivors** | Cada arma tiene muchos niveles chicos: una recompensa cada ~23 s en vez de cada 2.5 min. Los cofres tienen animación de apertura llamativa. | Recompensas pequeñas y seguidas, con algún salto grande de vez en cuando. |
| **Survivor.io / Archero** (Habby) | Al subir de nivel eliges 1 de 3 habilidades al azar; un arma **evoluciona** al llegar a nivel 5 si tienes su pasiva. Revivir una vez por nivel viendo un anuncio. Monetización que se abre poco a poco, no toda de golpe. ~$5 M al mes tres años después. | Cartas 1-de-3 + evoluciones = el núcleo. Anuncio opcional para revivir. |
| **Dredge** | De día es tranquilo; **de noche** hay capturas más valiosas pero sube el estrés y aparecen peligros. | Empujar la suerte: más botín a cambio de más riesgo, decidido por el jugador. |
| **Nautical Survival** (survivor-like de barco, Steam) | Empiezas junto a un **faro** que te da visión; fuera de su luz casi no ves lo que viene. Hay que **cuidar la carga**. Puestos en islas para mejorar el barco. | La luz/oscuridad encaja perfecto con nuestro tema. La carga como algo que se puede perder. |
| **FTL** (y Crying Suns, etc.) | Mapa de nodos: eliges la ruta; el riesgo/recompensa está tanto en las compras como en el camino. | Bifurcaciones en la ruta con distinto botín. |
| **Sail Forth** | Flota que reclutas; si te hunden sigues con el siguiente barco. Tablas (planks) como moneda de mejoras y barcos. | Idea a futuro: tripulación/flota. Confirma que la madera como moneda funciona. |
| **Sea of Conquest** (FunPlus) | Personalización del barco y comercio gustan, pero se critica el desbalance y la **monetización agresiva**. | No poner energía ni presión para pagar. |
| Psicología del «una más» | El «casi gano» activa casi lo mismo que ganar; mientras más rápido vuelves a jugar tras perder, más probable es que juegues otra. | Pantalla de «te faltó poco» + reintentar en un toque. |

Otros survivor-likes navales recientes para mirar: Nautical Survival, Sea of Survivors, TideWake, Plunderfall, Phantom Fleet (cartas de mejora + 5 ranuras automáticas + astillero permanente al hundirte — muy parecido a lo que proponemos; **no copiar**, solo confirma que la fórmula funciona).

## 4. Propuesta (por impacto)

### 4.1 Cartas en el viaje (lo más importante)
- Hundir criaturas suelta **experiencia** (perlas de luz / «espuma dorada») que el barco recoge al pasar (ya existe `yb.magnet` del Farol/Imán: reutilizarlo como radio de recogida).
- Al llenar la barra: **pausa suave** y 3 cartas para elegir 1. Rarezas común/rara/épica (colores como `CARD_RARITY`).
- Cartas posibles (propias, no copiadas): cañón doble, arpón que atraviesa, minas de popa, escudo de olas (bloquea 1 golpe cada X s), velas de tormenta (+velocidad), brea en las balas (`burn`), metralla (`splash`), anzuelo imán (recoge de lejos), gaviotas exploradoras (revelan peligros), reparación lenta.
- **Evoluciones**: arma a nivel máximo + su pareja → forma final (p. ej. cañón doble + brea = «Cañón volcánico»). Ya tenemos el patrón en la Costa (`WBRANCHES`, formas `max`).
- Los **restos** dejan de dar una mejora invisible: dan un montón de experiencia (o abren una elección de cartas directamente).
- Dónde tocar: `game.ts` (`collect`, `kill` en modo travesía, nuevo estado `tvXp/tvLv/tvCards`), `main.ts` (pantalla de 3 cartas: reutilizar `#cards`/`showCards` de las Bendiciones), `help.ts`, i18n. Bot `npm run sim:ruta`: que elija cartas con una regla simple y volver a afinar (hoy Bahía taller 0 ≈ 60-70 %).

### 4.2 La carga se puede perder + «¿volver o arriesgar?»
- Las cajas se **ven en la cubierta**; algunos golpes fuertes tiran una caja al agua (se puede recoger si pasas rápido). Menos cajas = menos premio al entregar.
- Tras entregar en el faro: elegir **Volver tranquilo** o **Ruta de tormenta** (más criaturas, mar picado, ×2 madera / mejor reliquia). Es la decisión tipo Dredge / juegos de extracción.

### 4.3 Bifurcaciones de ruta
- 2-3 veces por viaje el mar se divide (flechas en el agua, como `drawCostaArrows`): **corriente tranquila**, **arrecife con tesoro** (rocas + cofres), **fuerte pirata** (más barcos, más madera), **niebla** (no ves, pero hay un pecio). Se elige virando a un lado.

### 4.4 Travesía de noche
- Variante o tramo: solo se ve lo que alumbra el farol del barco (`BOAT.lantern`, ya hay lightmap en render.ts) y el faro a lo lejos. Más botín. Encaja con el tema «Faro en la Tormenta».

### 4.5 «¡Casi lo logras!» y volver rápido
- Al perder: mini-mapa de la ruta con hasta dónde llegaste, tu récord (marca fantasma) y «te faltaron N m». Botón grande **REINTENTAR** (sin pasar por menús).
- Ya existe el empujón «te faltaron N oleadas» en otros modos: mismo estilo.

### 4.6 Otras ideas (después)
- **Jefe de ruta**: una criatura grande a mitad de la vuelta (no solo el galeón invencible).
- **Contratos del día**: «entrega sin perder cajas», «hunde 3 piratas», con premio extra.
- **Tripulación** (estilo Sail Forth, propio): marineros con una habilidad pasiva.
- **Estrellas por viaje** (casco restante + cajas entregadas), como la campaña.

## 5. Monetización (sin arruinar el juego)
- **Anuncios con recompensa, siempre opcionales y nunca en plena acción** (solo al morir, al terminar o en pausas):
  - Revivir 1 vez por viaje («el farero te remolca»).
  - ×2 madera al terminar.
  - Cambiar las 3 cartas (re-roll) una vez.
  - Cofre gratis al día.
- **Pase del Capitán** (temporada mensual, ~US$4.99; los pases de móvil van de 5 a 15): solo **apariencia** — velas, banderas, colores de casco, color de estela, mascarones de proa. Tiene versión gratis. Sirve sobre todo para que la gente vuelva.
- **Paquete de inicio** barato y **quitar anuncios**.
- **Evitar**: energía/vidas, pagar para ganar, presión (lo que critican de Sea of Conquest).
- Técnico: los anuncios solo funcionan en la **app de Android** (AdMob en `native/`), no en la web/artifact. Va al final, cuando la nativa esté al día.

## 6. Orden sugerido
1. **4.1 Cartas** + **4.2 Carga** (mayor gancho, casi todo lógica en game.ts; poco arte: íconos de cartas).
2. **4.5 Casi lo logras** (barato y sube las ganas de reintentar).
3. **4.3 Bifurcaciones** y **4.4 Noche**.
4. Monetización en la app nativa (anuncios con recompensa → pase → paquetes).

Arte que haría falta pedir a ChatGPT (cuando toque): íconos de cartas (128 px, estilo de `docs/bendiciones-arte.md`), cajas en cubierta, cosméticos del barco (velas/banderas) si hay pase. Usar `docs/galeon-3d.md` como plantilla de calidad para cualquier modelo nuevo.

## Fuentes
- Vampire Survivors: https://jboger.substack.com/p/the-secret-sauce-of-vampire-survivors y https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven
- Survivor.io / Archero: https://www.bluestacks.com/blog/game-guides/survivor-io/sio-skills-evolution-guide-en.html · https://www.globalgamesforum.com/news/how-survivor.io-continues-to-pull-in-5-million-a-month-three-years-later · https://www.gamigion.com/?p=6000 · https://www.gamigion.com/?p=29972 · https://naavik.co/deep-dives/survivorio-archeros-footsteps/
- Dredge: https://store.epicgames.com/news/discover-the-true-eldritch-horror-of-fishing-with-dredge
- Nautical Survival: https://www.gamingonlinux.com/2025/06/nautical-survival-is-an-overlooked-naval-based-roguelite-auto-shooter-gem · https://store.steampowered.com/app/2860990
- Phantom Fleet: https://store.steampowered.com/app/5332620/
- FTL: https://medium.com/no-time-to-game/ftl-faster-than-light-7d0d74097ee6
- Sail Forth: https://godisageek.com/reviews/sail-forth-review/ · https://www.thexboxhub.com/sail-forth-review/
- Sea of Conquest: https://www.taptap.io/kr/app/33604543
- «Una más» / casi gano: https://www.feedme.design/why-we-cant-stop-playing-these-roguelites · https://www.thexboxhub.com/the-psychology-of-one-more-run-why-players-cant-quit-extraction-and-survival-games/
- Monetización: https://cas.ai/blog/hybrid-monetization-in-mobile-games-a-practical-guide/ · https://unity.com/blog/iap-to-hybrid-monetization · https://www.deconstructoroffun.com/blog/2022/6/4/battle-passes-analysis · https://www.pocketgamer.biz/data-and-research/72122/gamerefinery-mobile-games-battle-pass-trend/
