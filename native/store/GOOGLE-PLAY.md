# Faro en la Tormenta — ficha para Google Play

Todo lo de esta carpeta sirve para crear la ficha en Play Console.

## Archivos
- `icono-512.png` — ícono de la tienda (512×512).
- `feature-es.png` / `feature-en.png` — gráfico destacado (1024×500).
- `*.jpg` — capturas de teléfono (1080×1920, 9:16). Están en inglés; sirven para las dos fichas.
- El paquete para subir: `cd native && ./gradlew :android:bundleRelease` → `android/build/outputs/bundle/release/android-release.aab`.
- Firma: `native/keystore.properties` + `native/release/faro-upload.jks` (**no van a git**; guarda una copia segura, sin ella no puedes subir actualizaciones). En Play Console activa *Firma de apps de Google Play* y sube el .aab firmado con esta clave de subida.
- Id de la app: `com.victordiaz.farotormenta.nativo` (no se puede cambiar después de publicar).

## Ficha en español
**Nombre:** Faro en la Tormenta

**Descripción breve (80):** Defiende el último faro del mar contra criaturas, piratas y jefes colosales.

**Descripción completa:**
Una tormenta eterna cubre el mar y tu faro es la última luz. Las criaturas del fondo suben oleada tras oleada: anguilas, langostas acorazadas, narvales que embisten, peces de fuego y medusas fantasma. Mejora tu luz, levanta torretas y toca el mar para golpear tú también.

• Campaña de 5 mundos y 50 niveles, cada uno con su jefe: el Kraken, el Rey Cangrejo, la Serpiente de Hielo, el Titán de Magma y el Leviatán.
• 7 modos: Costa (defiende la muralla con cañones, ballestas, morteros y luces que evolucionan), Asedio pirata con mega barco, Escolta, Travesía, Aguante, Infinito y desafío diario.
• Investigación permanente, Arsenal con reliquias, herramientas, provisiones, planos y cartas.
• Colecciona faros y bombillas, cada una con su ventaja y su desventaja.
• Bestiario con 19 criaturas, logros con títulos, misiones diarias y mercado del puerto.
• Música y sonidos propios. Sin anuncios.
• En español e inglés.

## Store listing (English)
**Name:** Lighthouse in the Storm

**Short description:** Defend the last lighthouse at sea against creatures, pirates and colossal bosses.

**Full description:**
An endless storm covers the sea and your lighthouse is the last light. Creatures rise from the deep wave after wave: eels, armored lobsters, charging narwhals, fire fish and ghost jellyfish. Upgrade your light, build turrets and tap the sea to strike back.

• Campaign with 5 worlds and 50 levels, each with its boss: the Kraken, the Crab King, the Ice Serpent, the Magma Titan and the Leviathan.
• 7 modes: Coast (defend the wall with evolving cannons, crossbows, mortars and lights), Pirate siege with a mega ship, Escort, Voyage, Endurance, Endless and a daily challenge.
• Permanent research and an Arsenal of relics, tools, supplies, blueprints and cards.
• Collect lighthouses and bulbs, each with an upside and a downside.
• Bestiary with 19 creatures, achievements with titles, daily missions and a harbor market.
• Original music and sound. No ads.
• Spanish and English.

## Datos para el formulario de Play Console
- **Categoría:** Juegos › Estrategia (defensa). **Etiquetas:** Tower defense, Casual.
- **Clasificación de contenido (IARC):** violencia de fantasía leve (criaturas marinas que se hunden; sin sangre). Sin compras, sin chat, sin ubicación.
- **Anuncios:** No. **Compras dentro de la app:** No.
- **Público objetivo:** 13 años o más (evita las reglas de apps para niños).
- **Seguridad de los datos:** sin ranking en línea, la app no recoge ni comparte datos (todo se guarda en el teléfono). Si se activan las claves de Firebase en `Rank.kt`, se envían el nombre que escribe el jugador y sus puntuaciones a Firestore con una cuenta anónima: declararlo como «Otros contenidos generados por el usuario / ID de usuario», no compartido, cifrado en tránsito, se puede borrar a pedido.
- **Política de privacidad:** Play la pide. Texto listo abajo; publícalo en una página (por ejemplo, en tu dominio) y pega la URL.

## Política de privacidad (texto)
Faro en la Tormenta guarda tu progreso solo en tu teléfono. No usa anuncios, no pide ubicación, contactos ni fotos y no vende datos. Si usas el ranking en línea, se guardan en Google Firebase el nombre que eliges y tus puntuaciones, asociados a una cuenta anónima, solo para mostrar la tabla de posiciones. Para borrarlos, escribe a daz.graphic1306@gmail.com.
