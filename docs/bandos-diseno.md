# Bandos: Mercaderes y Piratas — diseño final (versión 1)

> Síntesis de 4 opiniones independientes sobre `docs/bandos-propuesta.md` (5 dic 2026). Aquí está lo que se decidió y la versión mínima que se va a programar. Lo que no entra en esta versión está al final.

## En qué coincidieron las 4 opiniones

| Tema | Acuerdo | Votos |
|---|---|---|
| Bando por jugador o por gremio | **Por jugador.** Los gremios pueden ser mixtos y los amigos siguen juntos. El Código Pirata del gremio **no** decide el bando. | 4 de 4 |
| Mapa de 5 zonas | **Quitarlo por ahora.** Con 30 jugadores serían 5 competencias vacías. Se usa **una sola barra semanal**. | 4 de 4 |
| Ventajas | **Casi todo orgullo:** bandera, títulos y rangos. Se quitan el descuento del Mercado, el Mercado Negro y el +10 % por zona, porque harían obligatorio el bando más popular. | 4 de 4 |
| Equilibrio | Lo esencial: **ganar no puede depender de cuántos jugadores tiene cada bando**. Se combinan tope diario, bono al bando chico y premio de consolación al perdedor. | 4 de 4 |
| Trampas | Un **documento por jugador por semana**. Los totales se calculan leyendo esos documentos; **no hay contador global**. Las reglas limitan cuánto se suma por escritura y por semana. | 4 de 4 |
| Capa 3 (Abordaje y Convoy) | **Congelada.** Cada bando se juega distinto mediante **contratos** dentro de los modos que ya existen. | 4 de 4 |
| Tercer bando neutral | **No crearlo.** Quien no elige sigue jugando normal, solo que no suma para la guerra («Elegir más adelante»). | 3 de 4 |
| Bots o rival falso | **Nunca bots disfrazados de jugadores.** Hace falta algo que mantenga viva la semana aunque haya poca gente. | 4 de 4 (con soluciones distintas) |

## Las decisiones

### 1. Elegir bando
- Se ofrece al llegar a **farero nivel 8**, cuando el jugador ya conoce Escolta, Travesía y Asedio. Hay una tarjeta para elegir:
  - **⚓ Liga de Mercaderes**, en azul marino y oro;
  - **☠️ Hermandad Pirata**, en rojo y negro;
  - «Elegir más adelante».
- **Fantasía de cada bando** (cómo se presenta al jugador):
  - Mercader: «Donde otros dan la vuelta, tú llevas la carga. Llegas con todo intacto».
  - Pirata: «Nadie cruza estas aguas sin que tú te enteres. Te llevas todo».
- **Cambiar de bando** cuesta 200 de coral. El cambio vale **desde la semana siguiente**, para que nadie se pase al ganador el domingo. **El rango se congela, no se pierde**: si el jugador vuelve, lo recupera. Los cosméticos ganados se conservan.

### 2. Rangos (orgullo)
- Hay 5 rangos por bando. Cada uno da su **título** y una **bandera** con su color, que se ve en el perfil, el ranking y la lista del gremio.

| Rango | Reputación necesaria | Mercaderes | Piratas |
|---|---|---|---|
| 1 | 0 | Aprendiz | Grumete |
| 2 | 150 | Comerciante | Bucanero |
| 3 | 500 | Armador | Corsario |
| 4 | 1200 | Maestre de Rutas | Capitán |
| 5 | 2500 | Almirante Dorado | Azote de los Mares |

- **Reputación:** son los mismos puntos de guerra que el jugador aporta, pero no se reinician cada semana.

### 3. Puntos de guerra
- **Cuánto vale cada partida:**
  - Una partida terminada vale las oleadas aguantadas, más 5 si ganas (igual que los puntos del gremio).
  - **Se duplican en los modos del bando:**
    - Mercaderes: Escolta y Travesía.
    - Piratas: Asedio y Costa.
  - La campaña y el Infinito suman normal.
- **Topes:** máximo **30 por partida**, **150 por día** y **1000 por semana**.
- **Contrato semanal:** cada bando tiene uno, con dificultad parecida. Cumplirlo da **+50 puntos** una vez por semana.
  - Mercader: ganar una Travesía o una Escolta llegando con el casco o el barco **al 75 % o más**.
  - Pirata: hundir **8 barcos pirata** en el Asedio o la Costa, contando como barcos rivales.

### 4. La Guerra de las Mareas (cada semana, de lunes a lunes en UTC)
- Una **barra Mercaderes vs. Piratas**. Arranca cada lunes en 50 / 50.
- **Cómo se calcula para que el tamaño del bando no decida:**
  - Cada bando suma solo a sus **N mejores aportes**, donde N es la cantidad de jugadores activos del bando más chico (como mínimo 3). Ejemplo: con 24 piratas y 6 mercaderes, cuentan los 6 mejores piratas contra los 6 mercaderes.
  - El bando con menos jugadores esa semana recibe además **+20 %** en su total.
- **Meta común «La Marea»:** si entre los dos bandos juntan **800 puntos** en la semana, **todos los que aportaron** reciben un recuerdo, aunque pierdan la guerra. Con pocos jugadores siempre hay algo por qué jugar, sin bots.
- **Si algún bando tiene menos de 3 participantes,** la semana es solo cooperativa: cuenta la meta común y no se declara ganador.
- **Lugar de cada semana:** la guerra ocurre en un mundo que rota cada semana («Esta semana la tormenta azota el Arrecife»). Es solo ambientación, pero se ve en la barra.
- **Premios al cerrar la semana** (para quien aportó al menos 60 puntos):
  - Bando ganador: **40 de coral + 2 fragmentos** y el título temporal **«Vencedor de la Marea»** durante 7 días.
  - Bando perdedor: **20 de coral + 1 fragmento**.
  - Si se llegó a la meta común: **+10 de coral** para todos los que aportaron.
- **Lo que se ve:** «Tu aporte de hoy y de la semana», el rango y cuánto falta para el siguiente, y un resumen el lunes («La Liga ganó por 12 %; tú aportaste 340»).
- **Avisos automáticos en el chat del gremio,** con frases fijas y sin burlas:
  - «¡La Liga ganó la Guerra de las Mareas!»
  - «Paola ascendió a Corsario».

### 5. Firestore (reglas)
- **Documentos:** `war/{semana}/players/{uid}` con `{ side, pts, day, dayPts, last, rep, name, av, fr }`.
- **Reglas:**
  - Solo escribe el dueño.
  - `side` no cambia dentro de la semana.
  - Cada escritura suma como máximo +30 en `pts`, y debe haber al menos 60 s desde `last`.
  - `dayPts` llega como máximo a 150 por día y `pts` a 1000 por semana.
  - Los puntos solo bajan si cambia el día, y en ese caso `dayPts` vuelve a empezar.
- **Totales:** el juego lee los documentos de la semana (hasta 300), calcula la barra y la guarda en caché unos 10 minutos.
- **Límite conocido:** alguien puede crear varias cuentas anónimas. Los premios son chicos a propósito, y más adelante se puede agregar App Check.

### 6. Analítica (para decidir si vale la pena seguir)
- **Eventos a registrar:** `faction_pick`, `faction_change`, `war_points`, `war_week_end` y `rank_up`.
- **Meta para invertir en más** (mapa de zonas, tiendas o Abordaje/Convoy): medir 4 semanas. Si al menos el **40 %** de los que eligieron bando sigue aportando en la semana 3, se sigue invirtiendo.

## Nombres (pendiente: elige Victor)
| | Opción A | Opción B | Opción C |
|---|---|---|---|
| Mercaderes | Liga de Mercaderes / Merchant League | Liga del Ancla Dorada / Golden Anchor League | Consorcio del Ancla / Anchor Consortium |
| Piratas | Hermandad Pirata / Pirate Brotherhood | Hermandad de la Marea Roja / Red Tide Brotherhood | Flota Carmesí / Crimson Fleet |
| Evento | La Guerra de las Mareas / War of the Tides | | |

## Arte que hará falta (prompts después)
- Dos banderas o emblemas de bando (como los emblemas de gremio, 160 px).
- 10 insignias de rango (5 por bando).
- Opcional: dos marcos de perfil, uno por bando.
- **Mientras llega el arte:** se usan colores, emojis y el aro de color.

## Fuera de esta versión
- El mapa de 5 zonas con control territorial.
- Las tiendas de bando (descuentos y Mercado Negro).
- Los modos Abordaje y Convoy.
- Los encargos extra del mercader y el alijo pirata dentro de la Travesía. Es lo siguiente si los bandos funcionan.
