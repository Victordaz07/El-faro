# Propuesta: dos bandos — Mercaderes y Piratas («La Guerra de las Mareas»)

> Documento para pedir opinión a otras IA o personas. Incluye el contexto del juego para que se entienda sin conocerlo. Al final hay preguntas concretas: respóndelas, critica lo que no funcione y propone alternativas.

---

## 1. El juego en pocas palabras

**Faro en la Tormenta** es un juego de defensa por oleadas para celular (web primero; beta de Android con Capacitor). Está en español y en inglés. Lo hace un desarrollador independiente, con arte pintado con IA.

- **Juego base:** eres el farero. Las criaturas marinas atacan tu faro en el centro de la pantalla. El faro dispara solo, y tú compras mejoras durante la partida con **perlas** y tocas el mar para dar golpes extra.
- **Campaña:** 5 mundos (Bahía, Arrecife, Helado, Volcán y Abismo) de 10 niveles cada uno. Cada mundo termina con un **jefe épico** (Kraken, Rey Cangrejo, Serpiente de Hielo, Titán de Magma y Leviatán).
- **Modos de juego** (se abren con la campaña):
  - **Aguante:** resistir oleadas sin tienda.
  - **Escolta:** proteges un barco de suministros que llega al faro.
  - **Travesía:** manejas un barco con joystick, sales del puerto, entregas provisiones a un faro y vuelves. Hay un galeón pirata invencible que dispara, cartas que se eligen durante el viaje y un astillero con mejoras permanentes que se pagan con madera.
  - **Asedio pirata:** barcos piratas rodean el faro, y al final llega un capitán con cañones que se pueden destruir.
  - **Costa:** defiendes una muralla con 7 armas que evolucionan. Hay un mega barco pirata y un jefe final.
  - **Infinito:** oleadas sin fin, con récord y desafío diario.
- **Progresión permanente:**
  - **Coral**, la moneda que se gasta en investigación.
  - **Nivel de farero** (experiencia).
  - **Arsenal:** equipo para la campaña que fabrica cada modo (reliquias, herramientas, provisiones, planos, cartas y fragmentos).
  - **Colección:** 12 faros y bombillas que se fabrican con elementos.
  - **Logros con títulos**, **Mercado del puerto** (ofertas diarias, vender, trueque), **misiones diarias**, **premio diario** y **cofre del faro**.
- **Parte social (ya hecha):**
  - **Perfil:** foto y marco que se ganan jugando, y un nombre.
  - **Ranking** con 4 tablas: semana, récord, estrellas y desafío de hoy.
  - **Gremios** de hasta 20 jugadores:
    - beneficios por nivel del gremio (más coral, experiencia y cofre);
    - cofre semanal en 3 partes que se llena con las oleadas de todos;
    - un regalo de coral al día entre compañeros;
    - chat **solo con frases y stickers** predefinidos (sin texto libre, para no tener que moderar);
    - el líder puede editar el gremio y expulsar.
  - **Códigos:**
    - el «Código del Farero» son las reglas de convivencia, y se juran antes de entrar a un gremio;
    - cada gremio elige además un código con un beneficio pequeño: Código del Farero (regalos +2), **Código Pirata** (+5 % coral), **Carta de Corsario** (+10 % puntos del cofre) o Juramento del Cazador (+5 % experiencia).
- **Tecnología:** TypeScript sin frameworks y canvas 2D, con WebGL para el mar. El servidor es Firebase (Firestore por REST, cuenta anónima). No hay servidor propio, así que todo lo «global» tiene que poder calcularse con documentos de Firestore y contadores que se suman.
- **Economía:** está ajustada a propósito para que sea lenta, porque el desarrollador dijo que «se subía demasiado fácil». Cualquier recompensa nueva tiene que ser pequeña.

---

## 2. La idea

El desarrollador quiere **dos bandos: los Mercaderes y los Piratas**. Todavía no sabe cómo desarrollarlo. Encaja bien porque el juego ya tiene:

- piratas como enemigos (Asedio, Costa, el galeón de la Travesía) y un «Código Pirata» en los gremios;
- comercio y entregas (Escolta, Travesía, Mercado del puerto).

### Propuesta en 3 capas (de menos a más trabajo)

#### Capa 1 — Bando y reputación
- Al llegar a cierto nivel de farero (por ejemplo, 8) eliges bando:
  - **Liga de Mercaderes**: colores ámbar y azul, con el ancla y la balanza como símbolos;
  - **Hermandad Pirata**: colores rojo y negro, con la calavera y los sables.
- Se puede cambiar, pero con un costo: coral, perder el rango y tener que esperar unos días.
- **Reputación y rangos** propios de cada bando:
  - Mercaderes: Aprendiz, Comerciante, Mercader, Armador, Almirante del Comercio.
  - Piratas: Grumete, Bucanero, Corsario, Capitán, Rey Pirata.
  - Cada rango da foto, marco, título y una **bandera** que se ve en el perfil, el ranking y el gremio.
- **Qué suma reputación:** todo lo que juegas suma, pero cada bando suma el doble con «sus» modos:
  - Mercaderes: entregas de Escolta, entregas y llegadas de la Travesía, compras y trueques del Mercado.
  - Piratas: barcos piratas hundidos en el Asedio y la Costa, mega barcos, el capitán.

#### Capa 2 — El mar en disputa (semanal)
- Hay un **mapa de las 5 zonas**. Cada semana (de lunes a lunes, en UTC, igual que el ranking semanal), los puntos de cada bando en cada zona deciden quién la controla.
- **Recompensa por zona controlada:** la semana siguiente, todo el bando ganador recibe un beneficio pequeño en esa zona, por ejemplo +10 % de coral en partidas de ese mundo. Además, al cierre hay un cofre para quien aportó al menos X puntos.
- **Tienda de cada bando:**
  - Mercaderes: descuento en el Mercado del puerto y una oferta extra al día.
  - Piratas: un «Mercado Negro» con ofertas raras pero caras, como perla negra o provisiones dobles, que roten.
- **Gremios y bandos:**
  - *Opción A:* el gremio entero pertenece a un bando. Se decide al fundarlo, o sale del código: el Código Pirata va con los Piratas.
  - *Opción B:* cada jugador elige su bando, y el gremio puede ser mixto.
- **Avisos en el chat del gremio:** «¡La Hermandad tomó el Volcán!».

#### Capa 3 — Modos propios (más adelante)
- **Piratas → «Abordaje»:** es la Travesía al revés. Tu barco pirata caza convoyes mercantes que se defienden; lo que saqueas es tu botín.
- **Mercaderes → «Convoy»:** guías una caravana de 3 o 4 barcos por una ruta, con barcos escolta que se pueden mejorar.
- Requiere arte nuevo (modelos 3D de barcos convertidos a sprites) y bastante código, así que solo vale la pena si los bandos funcionan.

### Recomendación actual
Hacer primero las **capas 1 y 2**, porque se apoyan en sistemas que ya existen: ranking semanal, gremios con contadores en Firestore, mercado, títulos, perfil y códigos. La capa 3 queda para cuando los testers de la beta demuestren que les importan los bandos.

---

## 3. Restricciones que la propuesta debe respetar

1. **Sin servidor propio:** solo Firestore con reglas de seguridad. Los totales globales (puntos por bando y zona) tendrían que ser contadores con incrementos limitados por las reglas, o «cubos» por semana. ¿Cómo se evitan las trampas sin servidor?
2. **Sin texto libre:** nada de chat abierto ni nombres de bando escritos a mano.
3. **Economía lenta:** las recompensas tienen que ser pequeñas, y el bando no puede volverse obligatorio para avanzar en la campaña.
4. **Equilibrio entre bandos:** si el 80 % elige pirata (lo más probable, porque es «más cool»), la competencia muere. Hacen falta mecanismos de compensación.
5. **Pocos jugadores al principio:** en la beta habrá decenas de jugadores, no miles. El sistema tiene que seguir siendo divertido con pocos.
6. **Todo en español e inglés.**
7. **Un solo desarrollador** con ayuda de IA. El arte se pinta con ChatGPT y los modelos 3D se convierten a sprites.

---

## 4. Preguntas para opinar

1. **¿Bando por jugador o por gremio?** ¿Qué genera más vida social y menos conflictos? ¿Debería existir un tercer bando neutral, como la «Orden de los Fareros», para los que no quieren elegir?
2. **¿Orgullo o ventajas?** ¿El bando solo debe dar cosas visuales y de estatus (banderas, títulos, marcos) o también ventajas reales pequeñas? ¿Dónde está el límite para que no se vuelva obligatorio?
3. **Equilibrio:** ¿cómo evitar que un bando arrase? Ideas: bono para el bando con menos jugadores, puntos por persona en vez de totales, límite por jugador, recompensas al perdedor…
4. **Identidad:** ¿qué hace que ser mercader resulte atractivo frente a ser pirata? Los mercaderes suelen sentirse «aburridos». ¿Cómo hacerlos deseables (temática, mecánicas, estética)?
5. **La disputa semanal:** ¿el mapa de 5 zonas es buena idea o algo más simple sirve mejor, como una sola barra «Mercaderes vs. Piratas» por semana?
6. **Trampas sin servidor:** ¿cómo limitar puntos falsos con solo reglas de Firestore (tope de suma por escritura, por día, cubos por jugador)?
7. **Pocos jugadores:** ¿cómo se ve el sistema con 30 jugadores? ¿Conviene que la disputa sea contra un «rival simulado» (puntos de bots) hasta que haya gente?
8. **Capa 3:** ¿vale la pena hacer Abordaje y Convoy, o hay una forma más barata de que cada bando se *juegue* distinto? Por ejemplo, el mismo modo con reglas o recompensas diferentes según el bando.
9. **Ejemplos:** ¿qué juegos de celular hicieron bien (o mal) un sistema de bandos? ¿Qué se puede aprender de ellos?
10. **Nombres:** ¿mejores nombres para los bandos, los rangos y el evento semanal, en español y en inglés?

---

## 5. Qué respuesta sirve más

- Lo que **cambiarías o quitarías** de la propuesta, y por qué.
- Una versión **mínima** que se pueda hacer en 2-3 días y que ya sea divertida.
- Los **riesgos** que ves: aburrimiento, trampas, desequilibrio, toxicidad entre bandos.
- Ideas **concretas** con números (puntos, recompensas, costos de cambiar de bando) cuando se pueda.
