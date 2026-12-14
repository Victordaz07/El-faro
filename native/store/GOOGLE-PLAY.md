# Faro en la Tormenta — ficha para Google Play (versión Capacitor, 13 dic 2026)

> La app que se publica es la de **Capacitor** (la carpeta `android/` de la raíz). La app Kotlin de `native/` quedó atrasada y no se publica.
> Guía paso a paso: [`docs/beta-lista.md`](../../docs/beta-lista.md). Este archivo solo trae los textos de la ficha.

## Archivos (en `assets/play/`)
- `icono-512.png` — ícono de la tienda (512×512).
- `grafico-1024x500.png` — gráfico de funciones (1024×500).
- `captura-1-menu.png` … `captura-5-costa.png` — capturas de teléfono (1080×2160).
- Paquete: Android Studio → *Build → Generate Signed App Bundle* sobre `android/` (`npm run android:sync` antes). Versión actual en `android/app/build.gradle` (0.16-beta, code 4); sube `versionCode` en cada subida.
- Id de la app: `com.victordiaz.farotormenta` (no se puede cambiar después de publicar).
- Firma: el `.jks` y sus contraseñas **no van a git**; guárdalos en dos sitios seguros. En Play Console activa *Firma de apps de Google Play*.
- **Las capturas son anteriores al tutorial, a la historia por sellos y a los mares 6 y 7**: conviene rehacerlas antes de producción.

## Ficha en español
**Nombre (30):** Faro en la Tormenta

**Descripción breve (80):** Defiende el último faro contra criaturas, piratas y jefes colosales.

**Descripción completa:**
Una tormenta eterna cubre el mar y tu faro es la última luz. Las criaturas del fondo suben oleada tras oleada: anguilas, langostas acorazadas, narvales que embisten, peces de fuego y medusas fantasma. Mejora tu luz, levanta torretas y toca el mar para golpear tú también.

• Campaña de 7 mares y 70 niveles, con una historia que te guía de un modo a otro. Cada mar termina con un jefe colosal de piezas que se rompen: el Kraken, el Rey Cangrejo, la Serpiente de Hielo, el Titán de Magma, el Leviatán, la Hidra del Kelp y el Señor de la Tormenta.
• Modos para todos los gustos: Costa (defiende la muralla con cañones, ballestas, morteros y luces que evolucionan), Asedio pirata, Escolta, Travesía (lleva provisiones de puerto en puerto, con cartas y bifurcaciones), Aguante, Infinito, desafío diario y Pruebas del faro.
• Cacería semanal: un jefe épico distinto cada semana, con el mismo equipo para todos.
• Gremios con chat de frases y stickers, cofre semanal y regalos; dos bandos que se disputan el mar cada semana.
• Investigación permanente, Arsenal con reliquias, herramientas, provisiones, planos y cartas.
• Colecciona faros y bombillas, cada una con su ventaja y su desventaja.
• Bestiario, logros con títulos, misiones diarias, mercado del puerto y perfil con fotos y marcos.
• Banda sonora de 8 bits y sonidos propios. Sin anuncios ni compras.
• En español e inglés.

## Store listing (English)
**Name:** Lighthouse in the Storm

**Short description (80):** Defend the last lighthouse against creatures, pirates and colossal bosses.

**Full description:**
An endless storm covers the sea and your lighthouse is the last light. Creatures rise from the deep wave after wave: eels, armored lobsters, charging narwhals, fire fish and ghost jellyfish. Upgrade your light, build turrets and tap the sea to strike back.

• A campaign of 7 seas and 70 levels, with a story that guides you from one mode to the next. Every sea ends with a colossal boss whose parts you must break: the Kraken, the Crab King, the Ice Serpent, the Magma Titan, the Leviathan, the Kelp Hydra and the Storm Lord.
• Modes for every taste: Coast (defend the wall with evolving cannons, crossbows, mortars and lights), Pirate Siege, Escort, Voyage (deliver supplies from port to port, with cards and forks in the route), Endurance, Endless, a daily challenge and Lighthouse Trials.
• Weekly Hunt: a different epic boss every week, with the same gear for everyone.
• Guilds with a phrases-and-stickers chat, a weekly chest and gifts; two sides fight over the sea every week.
• Permanent research and an Arsenal of relics, tools, supplies, blueprints and cards.
• Collect lighthouses and bulbs, each with an upside and a downside.
• Bestiary, achievements with titles, daily missions, a harbor market and a profile with portraits and frames.
• An 8-bit soundtrack and original sound effects. No ads, no purchases.
• Spanish and English.

## Datos para el formulario de Play Console
- **Categoría:** Juegos › Estrategia (defensa). **Etiquetas:** Tower defense, Casual.
- **Anuncios:** No. **Compras dentro de la app:** No (por ahora; si llega la monetización, cambiar esto y la clasificación).
- **Público objetivo:** 13 años o más (no marcar «niños»).
- **Clasificación de contenido (IARC):** violencia de fantasía leve (criaturas marinas y barcos que se hunden; sin sangre). Los usuarios **pueden interactuar** en los gremios, pero solo con frases y stickers fijos (sin texto libre, sin imágenes, sin ubicación) y hay botón de **reportar**. Reglas de convivencia en el Código del Farero dentro del juego.
- **Acceso a la app:** todo se puede usar sin iniciar sesión (cuenta anónima automática).
- **Seguridad de los datos:** el formulario completo, con las respuestas sugeridas, está en [`docs/beta-lista.md`](../../docs/beta-lista.md) (paso 4). Resumen: se recopilan nombre de usuario (apodo), actividad en la app (eventos y puntajes), registros de fallos, ID de usuario anónimo, comentarios y reportes opcionales; no se comparte con terceros; cifrado en tránsito; se puede borrar desde Ajustes → Privacidad → Borrar mis datos y por correo.
- **Política de privacidad:** la del juego es `public/privacidad.html` (español e inglés). Publícala en una dirección pública (propuesta: `https://portarts.dev/faro/privacidad`) y pega esa URL.
- **Contacto de la ficha y de la política:** `seekergospel@gmail.com` (el de la cuenta de Firebase); cámbialo en el HTML de privacidad y aquí si prefieres otro.
- **Prueba cerrada:** Google exige un mínimo de testers durante 14 días antes de producción para cuentas personales nuevas (hoy 12; confírmalo en tu consola).
