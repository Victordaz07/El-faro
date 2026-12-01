/**
 * Bestiario: ficha de cada criatura (qué es, su poder, qué le afecta y su debilidad).
 * Solo datos y textos [es, en]; la pantalla está en main.ts. Los números de vida, velocidad y daño
 * salen de `P` en game.ts, así que si se cambia el balance la ficha sigue al día.
 * Lo que dice cada ficha sale de las reglas de game.ts (`damage()`, `hidden()`, `phased()`...).
 */
import type { Tx } from './help';
import type { EType, EpicKind } from './game';

export interface BeastInfo {
  /** Tipo de criatura (EType) o, para los jefes épicos y sus piezas, un id propio (`epic-…`, `part-…`). */
  id: EType | string;
  /** Mundo de la campaña donde aparece (0-4), -1 = piratas (Asedio y Costa), -2 = jefes épicos. */
  zone: number;
  /** Jefe épico: retrato pintado del mundo `epicZone`. */
  epic?: EpicKind;
  /** Mundo del jefe (para el retrato y el nombre del lugar). */
  epicZone?: number;
  /** Pieza de un jefe: cuadro de su hoja (`kraken-tent` o una de `jefeSheet`) y fila. */
  part?: { sheet: string; row: string; frame?: number };
  /** Barras de vida/velocidad/daño (0-1) cuando no salen de `P`. */
  bars?: [number, number, number];
  /** Clave de `save.seen` que la descubre (por defecto el id). */
  seenKey?: string;
  name?: Tx;
  what: Tx;
  power: Tx;
  hurts: Tx;
  weak: Tx;
  /** false = siempre visible; true = queda en silueta hasta verla en una partida (`save.seen`). */
  discover: boolean;
}

export const BEASTS: BeastInfo[] = [
  // ---- Bahía Tranquila ----
  { id: 'crab', zone: 0, discover: false, name: ['Cangrejo', 'Crab'],
    what: ['El habitante más común de la bahía. Camina por el fondo hasta el faro.', 'The most common bay dweller. It walks along the seabed to the lighthouse.'],
    power: ['Ninguno: pellizca al faro sin parar. Su fuerza es la multitud.', 'None: it keeps pinching the lighthouse. Its strength is the crowd.'],
    hurts: ['Todo: la luz, las torretas y los toques.', 'Everything: the light, turrets and taps.'],
    weak: ['No tiene. Contra los grupos sirven el Ancla y, en la Costa, el Mortero.', 'None. Against crowds, use the Anchor and, on the Coast, the Mortar.'] },
  { id: 'jelly', zone: 0, discover: false, name: ['Medusa', 'Jellyfish'],
    what: ['Una medusa pequeña que nada rápido hacia la luz.', 'A small jellyfish that swims fast toward the light.'],
    power: ['Velocidad: llega antes que los cangrejos.', 'Speed: it arrives before the crabs.'],
    hurts: ['Todo; tiene muy poca vida.', 'Everything; it has very little health.'],
    weak: ['Es frágil: un par de disparos de luz la hunden.', 'Fragile: a couple of light shots sink it.'] },
  { id: 'sardine', zone: 0, discover: false, name: ['Sardina', 'Sardine'],
    what: ['Pececillos de banco, los más rápidos de la bahía.', 'Schooling fish, the fastest in the bay.'],
    power: ['Velocidad extrema: aparecen en bancos.', 'Extreme speed: they show up in schools.'],
    hurts: ['Todo; casi no tiene vida.', 'Everything; they have almost no health.'],
    weak: ['Un solo golpe las hunde. El Ancla y, en la Costa, la Luz limpian el banco.', 'One hit sinks them. The Anchor and, on the Coast, the Light clear a school.'] },
  { id: 'eel', zone: 0, discover: false, name: ['Anguila', 'Eel'],
    what: ['Anguila eléctrica que no se acerca: dispara desde lejos.', 'An electric eel that keeps its distance and shoots from afar.'],
    power: ['Se carga medio segundo y lanza una descarga que cruza el mar en zigzag.', 'It charges for half a second and fires a bolt that zigzags across the sea.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Poca vida: ponla en PELIGRO y hunde a la anguila antes de que dispare.', 'Low health: set the target to DANGER and sink the eel before it fires.'] },
  { id: 'puffer', zone: 0, discover: false, name: ['Pez globo', 'Pufferfish'],
    what: ['Un pez globo lento que se infla al acercarse.', 'A slow pufferfish that swells as it gets close.'],
    power: ['Estalla contra el faro con un daño enorme para su tamaño.', 'It bursts against the lighthouse, dealing huge damage for its size.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Hay que hundirlo antes de que llegue: la Lanzarredes lo frena.', 'Sink it before it arrives: the Net Launcher slows it down.'] },
  { id: 'turtle', zone: 0, discover: false, name: ['Tortuga', 'Turtle'],
    what: ['Una tortuga marina grande y tranquila, con mucha vida.', 'A big, calm sea turtle with lots of health.'],
    power: ['Aguante: tarda en caer y golpea fuerte.', 'Toughness: it takes a while to fall and hits hard.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Es muy lenta: la Lanzarredes la deja casi quieta y el Arponero la desgasta.', 'It is very slow: the Net Launcher almost pins it and the Harpooner wears it down.'] },
  { id: 'hermit', zone: 0, discover: false, name: ['Ermitaño', 'Hermit crab'],
    what: ['Un cangrejo ermitaño con una concha de hierro viejo.', 'A hermit crab in a shell of old iron.'],
    power: ['Su coraza resta daño a cada golpe de la luz.', 'Its armor reduces the damage of every light shot.'],
    hurts: ['Las torretas y el daño en área ignoran la coraza; la luz casi no le hace nada.', 'Turrets and area damage ignore the armor; the light barely scratches it.'],
    weak: ['Las torretas: el Arponero y el Ancla atraviesan la coraza.', 'Turrets: the Harpooner and the Anchor pierce the armor.'] },
  { id: 'seahorse', zone: 0, discover: true,
    what: ['Un caballito de mar de brillo verde. Nunca pelea de cerca.', 'A green-glowing seahorse. It never fights up close.'],
    power: ['Cura a las criaturas cercanas desde lejos.', 'Heals nearby creatures from a distance.'],
    hurts: ['La luz y las torretas lo hunden rápido; un toque lo alcanza donde esté.', 'The light and turrets sink it fast; a tap reaches it wherever it is.'],
    weak: ['Poca vida y se queda lejos: ponlo en PELIGRO o tócalo antes de que cure al resto.', 'Low health and it stays far away: set DANGER or tap it before it heals the others.'] },
  { id: 'star', zone: 0, discover: true,
    what: ['Una estrella de mar con la piel dura y rugosa.', 'A starfish with tough, bumpy skin.'],
    power: ['Al hundirse se parte en dos estrellitas.', 'When sunk it splits into two little stars.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['El daño en área: el Ancla (y, en la Costa, el Mortero) revienta a las estrellitas juntas.', 'Area damage: the Anchor (and, on the Coast, the Mortar) pops the little stars together.'] },
  // ---- Arrecife Rojo ----
  { id: 'lobster', zone: 1, discover: true,
    what: ['Una langosta de arrecife con armadura de placas.', 'A reef lobster in plated armor.'],
    power: ['Su caparazón aguanta casi toda la luz del faro: el rayo hace solo un cuarto de daño.', 'Its shell soaks up the lighthouse light: the beam does only a quarter of the damage.'],
    hurts: ['Las torretas (daño normal) y los toques (el doble).', 'Turrets (normal damage) and taps (double).'],
    weak: ['Los toques: rompen el caparazón el doble de rápido. Luego la luz sí la hunde.', 'Taps: they break the shell twice as fast. After that the light can sink it.'] },
  { id: 'lionfish', zone: 1, discover: true,
    what: ['Un pez león rayado de rojo y blanco, con aletas como abanicos.', 'A red-and-white striped lionfish with fan-like fins.'],
    power: ['Sus púas envenenan al faro: pierde vida durante unos segundos después de cada picadura.', 'Its spines poison the lighthouse: it loses health for a few seconds after each sting.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Es frágil y veloz: hundirlo antes de que pique evita el veneno. La Lanzarredes lo frena.', 'Fragile and fast: sinking it before it stings avoids the poison. The Net Launcher slows it.'] },
  // ---- Mar Helado ----
  { id: 'narwhal', zone: 2, discover: true,
    what: ['Un narval del Mar Helado: pesado, con un cuerno largo.', 'A narwhal of the Frozen Sea: heavy, with a long tusk.'],
    power: ['Se detiene, apunta durante un segundo y embiste con mucha fuerza.', 'It stops, aims for a second and charges with great force.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Tócalo mientras apunta: se aturde y pierde la embestida.', 'Tap it while it aims: it gets stunned and loses the charge.'] },
  { id: 'seal', zone: 2, discover: true,
    what: ['Una foca moteada que juega entre los témpanos.', 'A spotted seal that plays between the ice floes.'],
    power: ['Se sumerge: bajo el agua la luz no puede apuntarla.', 'It dives: underwater the light cannot target it.'],
    hurts: ['Solo cuando está en la superficie, y los toques.', 'Only while it is on the surface, and taps.'],
    weak: ['Un toque la saca del agua y la deja aturdida un instante.', 'A tap pulls it out of the water and stuns it for a moment.'] },
  // ---- Volcán Submarino ----
  { id: 'firefish', zone: 3, discover: true,
    what: ['Un pez ígneo con la piel de lava endurecida.', 'A firefish with skin of hardened lava.'],
    power: ['Lanza bolas de fuego en arco desde lejos.', 'It lobs fireballs in an arc from far away.'],
    hurts: ['La luz, las torretas y los toques; tiene poca vida.', 'The light, turrets and taps; it has little health.'],
    weak: ['Toca las bolas en el aire para apagarlas. Y hunde al pez: es frágil.', 'Tap the fireballs in the air to put them out. And sink the fish: it is fragile.'] },
  { id: 'volturtle', zone: 3, discover: true,
    what: ['Una tortuga con un volcán por caparazón. La más resistente de todas.', 'A turtle with a volcano for a shell. The toughest of all.'],
    power: ['Al hundirse suelta cuatro cangrejitos de lava.', 'When sunk it releases four little lava crabs.'],
    hurts: ['Aguanta muchísimo daño de cualquier tipo.', 'It soaks up a huge amount of damage of any kind.'],
    weak: ['Es muy lenta: la Lanzarredes la frena y el Ancla barre a los cangrejitos.', 'It is very slow: the Net Launcher slows it and the Anchor sweeps up the little crabs.'] },
  // ---- El Abismo ----
  { id: 'angler', zone: 4, discover: true,
    what: ['Un rape de las profundidades con un farolillo en la frente.', 'A deep-sea anglerfish with a lure on its forehead.'],
    power: ['Su farolillo debilita tu luz: el faro dispara más lento mientras esté cerca. Varios empeoran.', 'Its lure weakens your light: the lighthouse fires slower while it is close. Several make it worse.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Hay que hundirlo antes de que se acerque: ponlo en PELIGRO.', 'Sink it before it gets close: set the target to DANGER.'] },
  { id: 'ghost', zone: 4, discover: true,
    what: ['Una medusa fantasma que brilla en la oscuridad.', 'A ghost jellyfish that glows in the dark.'],
    power: ['A ratos se vuelve intangible: la luz y las torretas la atraviesan.', 'At times it turns intangible: the light and turrets pass right through it.'],
    hurts: ['Solo los toques y el daño en área la alcanzan cuando es intangible.', 'Only taps and area damage reach it while it is intangible.'],
    weak: ['Toques y el Ancla: no la atraviesan. O espera a que se vuelva sólida.', 'Taps and the Anchor do not pass through it. Or wait until it turns solid.'] },
  // ---- Piratas (Asedio y Costa) ----
  { id: 'pirate', zone: -1, discover: true,
    what: ['Un barco pirata. En el Asedio pasa rodeando el faro en forma de L; en la Costa baja de frente hacia la muralla.', 'A pirate ship. In the Siege it sails around the lighthouse in an L; on the Coast it heads straight for the wall.'],
    power: ['Dispara cañonazos en arco mientras pasa cerca. En el Asedio, si sale de la pantalla sin hundirse, vuelve poco después con otro barco, y así se van juntando.', 'It fires arcing cannonballs while it passes close by. In the Siege, if it leaves the screen without sinking, it soon comes back with another ship, and they keep piling up.'],
    hurts: ['La luz, las torretas y los toques. Tiene mucha vida.', 'The light, turrets and taps. It has lots of health.'],
    weak: ['Húndelo antes de que doble la esquina y se vaya. Toca las balas en el aire para desviarlas. En la Costa, el Cañón es lo mejor contra él.', 'Sink it before it turns the corner and leaves. Tap the cannonballs in the air to deflect them. On the Coast, the Cannon is best against it.'] },
  { id: 'raider', zone: -1, discover: true,
    what: ['Un bote de abordaje con remeros, rápido y ligero.', 'A fast, light boarding boat with rowers.'],
    power: ['Rema directo a tu isla para abordarla.', 'It rows straight to your island to board it.'],
    hurts: ['La luz, las torretas y los toques; es muy frágil.', 'The light, turrets and taps; it is very fragile.'],
    weak: ['Un golpe y se hunde; el problema es cuando llegan muchos juntos. En la Costa, la Ballesta.', 'One hit sinks it; the trouble is when many arrive together. On the Coast, the Crossbow.'] },
  { id: 'captain', zone: -1, discover: true, name: ['Capitán pirata', 'Pirate captain'],
    what: ['El galeón del capitán, jefe de la última oleada del Asedio pirata.', 'The captain\'s galleon, boss of the last wave of the Pirate siege.'],
    power: ['Pasa cerca del faro por un lado distinto cada vez (izquierda, arriba, derecha, abajo), disparando con sus 4 cañones del costado y el de proa, y desaparece para volver por el siguiente lado. A veces suelta botes de abordaje.', 'It passes close to the lighthouse on a different side each time (left, top, right, bottom), firing its 4 side cannons and its bow gun, then disappears and comes back on the next side. Sometimes it drops boarding boats.'],
    hurts: ['La luz, las torretas y los toques, solo mientras está a la vista. Sus cañones del costado se pueden destruir uno por uno; el de proa no, sigue disparando hasta el final.', 'The light, turrets and taps, only while it is in sight. Its side cannons can be destroyed one by one; the bow gun cannot, and keeps firing to the end.'],
    weak: ['Rompe primero sus cañones: cada uno que destruyes es una bala menos en cada descarga. Es una pelea larga: aguanta, repara y desvía sus balas tocándolas.', 'Break its cannons first: each one you destroy means one less ball in every volley. It is a long fight: hold on, repair, and deflect its shots by tapping them.'] },
  { id: 'mega', zone: -1, discover: true, name: ['Mega barco pirata', 'Pirate mega ship'],
    what: ['Un enorme navío de guerra, mini jefe de la Costa. Llega de frente, se planta ante la muralla y la bombardea con diez armas.', 'A huge warship, mini boss of the Coast. It sails in head-on, stops before the wall and bombards it with ten weapons.'],
    power: ['Enseña un frente a la vez: proa, babor, estribor y popa. El casco es invulnerable hasta que rompes las armas de ese frente.', 'It shows one front at a time: bow, port, starboard and stern. The hull is invulnerable until you break the weapons of every front.'],
    hurts: ['Solo sus armas activas (marcadas con una mira naranja) y, al final, el casco al descubierto. Cañón y Mortero pegan fuerte.', 'Only its active weapons (marked with an orange reticle) and, at the end, the exposed hull. Cannon and Mortar hit hard.'],
    weak: ['Rompe cada frente rápido para que no pueda disparar más. Con todas las armas rotas huye: si escapa vuelve más duro.', 'Break each front quickly so it stops firing. With all weapons broken it flees: if it escapes it returns tougher.'] },
  // ---- Jefes épicos (nivel 10 de cada mundo, Costa ola 15 e Infinito cada 10 oleadas) ----
  { id: 'epic-kraken', zone: -2, epicZone: 0, epic: 'kraken', discover: true, bars: [1, 0.15, 0.75], name: ['Kraken', 'Kraken'],
    what: ['El señor de la Bahía. Emerge de las profundidades frente a la muralla o al faro, medio cuerpo fuera del agua.', 'Lord of the Bay. It rises from the depths in front of the wall or the lighthouse, half out of the water.'],
    power: ['Ocho tentáculos (hasta cuatro a la vez) salen del mar y golpean. Con todos cortados, su cuerpo queda expuesto y embiste cada tanto; también llama crías.', 'Eight tentacles (up to four at a time) rise from the sea and strike. With all of them cut, its body is exposed and rams now and then; it also calls its young.'],
    hurts: ['Mientras quede un tentáculo su cuerpo no recibe daño. El cuerpo es blindado: en la Costa, el Cañón.', 'While a tentacle remains its body takes no damage. The body is armored: on the Coast, use the Cannon.'],
    weak: ['Corta los tentáculos rápido. Cuando toma impulso para embestir, golpéalo fuerte: si le quitas un poco de vida, se detiene.', 'Cut the tentacles fast. When it winds up to ram, hit it hard: take away a bit of its health and it stops.'] },
  { id: 'part-tentacle', zone: -2, epicZone: 0, discover: true, seenKey: 'epic-kraken', part: { sheet: 'kraken-tent', row: '', frame: 0 }, bars: [0.45, 0, 0.5], name: ['Tentáculo del Kraken', 'Kraken tentacle'],
    what: ['Un brazo del Kraken que sube del agua frente a su objetivo.', 'One of the Kraken\'s arms, rising from the water in front of its target.'],
    power: ['Se alza, se dobla y golpea; tras unos golpes se hunde y sale en otro lugar. Una marca roja avisa dónde va a caer.', 'It rises, bends and slams; after a few hits it dives and comes up somewhere else. A red mark warns where it will land.'],
    hurts: ['Todo, pero solo mientras está fuera del agua (no se le apunta al subir ni al hundirse). En la Costa es enjambre: Mortero y Luz.', 'Everything, but only while it is out of the water (it cannot be targeted while rising or diving). On the Coast it counts as a swarm: Mortar and Light.'],
    weak: ['Concentra el fuego en uno a la vez: cada tentáculo cortado acerca el momento de herir al Kraken.', 'Focus fire on one at a time: every tentacle you cut brings you closer to hurting the Kraken.'] },
  { id: 'epic-cangrejo', zone: -2, epicZone: 1, epic: 'cangrejo', discover: true, bars: [0.85, 0.15, 0.8], name: ['Rey Cangrejo', 'Crab King'],
    what: ['El tirano del Arrecife Rojo: un cangrejo gigante con coraza de coral.', 'Tyrant of the Red Reef: a giant crab with a coral shell.'],
    power: ['Sus dos pinzas atrapan y aprietan sin soltar. Cada 15 segundos se encierra en el caparazón y llama cangrejos. Sin pinzas, embiste.', 'Its two claws grab and squeeze without letting go. Every 15 seconds it hides in its shell and calls crabs. Without claws, it rams.'],
    hurts: ['El cuerpo no recibe daño mientras tenga pinzas. Encerrado, todo le hace un cuarto de daño salvo los toques. El cuerpo es blindado: Cañón.', 'Its body takes no damage while it has claws. Inside its shell everything does a quarter of the damage except taps. The body is armored: Cannon.'],
    weak: ['Rompe las pinzas primero (son rápidas: la Ballesta). Cuando se encierre, tócalo: los toques atraviesan el caparazón.', 'Break the claws first (they are fast: use the Crossbow). When it hides, tap it: taps go through the shell.'] },
  { id: 'part-claw', zone: -2, epicZone: 1, discover: true, seenKey: 'epic-cangrejo', part: { sheet: 'cangrejo', row: 'clawL' }, bars: [0.6, 0, 0.45], name: ['Pinza del Rey', 'King\'s claw'],
    what: ['Una de las dos pinzas del Rey Cangrejo, pegada a su cuerpo.', 'One of the Crab King\'s two claws, attached to its body.'],
    power: ['Se estira, atrapa y aprieta unos segundos: daño continuo mientras no suelte.', 'It reaches out, grabs and squeezes for a few seconds: continuous damage until it lets go.'],
    hurts: ['Todo. En la Costa cuenta como rápida: la Ballesta es lo mejor.', 'Everything. On the Coast it counts as fast: the Crossbow works best.'],
    weak: ['Romper una pinza reduce a la mitad lo que aprieta el Rey.', 'Breaking one claw halves the King\'s squeezing.'] },
  { id: 'epic-serpiente', zone: -2, epicZone: 2, epic: 'serpiente', discover: true, bars: [0.9, 0.2, 0.7], name: ['Serpiente de Hielo', 'Ice Serpent'],
    what: ['La guardiana del Mar Helado: una serpiente marina de escamas de hielo.', 'Guardian of the Frozen Sea: a sea serpent with scales of ice.'],
    power: ['Saca anillos de su cuerpo que dan coletazos y se vuelven a hundir. Su aliento helado congela dos armas de la muralla (o el faro, en la campaña). Sin anillos, muerde.', 'It raises coils of its body that lash out and sink again. Its icy breath freezes two weapons on the wall (or the lighthouse, in the campaign). Without coils, it bites.'],
    hurts: ['El cuerpo no recibe daño mientras queden anillos. La Luz de costa no se congela y el Destello derrite el hielo.', 'Its body takes no damage while coils remain. The Coast Light does not freeze and the Flash melts the ice.'],
    weak: ['Rompe los anillos antes de que se hundan. Pon una Luz cerca de tus mejores armas y guarda el Destello para el aliento.', 'Break the coils before they sink. Put a Light near your best weapons and save the Flash for the breath.'] },
  { id: 'part-coil', zone: -2, epicZone: 2, discover: true, seenKey: 'epic-serpiente', part: { sheet: 'anillo', row: 'body' }, bars: [0.5, 0, 0.4], name: ['Anillo de hielo', 'Ice coil'],
    what: ['Un tramo del cuerpo de la Serpiente que asoma del mar.', 'A stretch of the Serpent\'s body breaking the surface.'],
    power: ['Da coletazos un rato y se hunde; luego sale otro. Hasta tres a la vez.', 'It lashes out for a while and sinks; then another rises. Up to three at once.'],
    hurts: ['Todo mientras está fuera. En la Costa es enjambre: Mortero y Luz.', 'Everything while it is out. On the Coast it counts as a swarm: Mortar and Light.'],
    weak: ['Mientras se hunde no se le puede dañar y sale en otro punto: rómpelo antes de que se vaya.', 'While it sinks it cannot be hurt, and it comes up somewhere else: break it before it leaves.'] },
  { id: 'epic-titan', zone: -2, epicZone: 3, epic: 'titan', discover: true, bars: [1, 0.1, 0.85], name: ['Titán de Magma', 'Magma Titan'],
    what: ['El corazón del Volcán: un gigante de roca con lava por dentro.', 'Heart of the Volcano: a rock giant with lava inside.'],
    power: ['Lanza rocas de lava en arco y golpea el agua dejando charcos de lava. Está cubierto de seis placas.', 'It hurls arcing lava rocks and slams the water, leaving pools of lava. It is covered by six plates.'],
    hurts: ['Solo las placas hasta romperlas todas. Entonces el núcleo queda al descubierto 12 segundos y recibe un 50 % más de daño. Blindado: Cañón.', 'Only the plates, until all are broken. Then the core is exposed for 12 seconds and takes 50% more damage. Armored: Cannon.'],
    weak: ['Toca las rocas en el aire para apagarlas. Junta todo tu daño para la ventana del núcleo: si no lo hundes, le salen tres placas otra vez.', 'Tap the rocks in the air to put them out. Save all your damage for the core window: if you do not sink it, three plates grow back.'] },
  { id: 'part-plate', zone: -2, epicZone: 3, discover: true, seenKey: 'epic-titan', part: { sheet: 'titan', row: 'plates' }, bars: [0.35, 0, 0], name: ['Placa de magma', 'Magma plate'],
    what: ['Una placa de roca endurecida que protege el núcleo del Titán.', 'A plate of hardened rock shielding the Titan\'s core.'],
    power: ['No ataca: solo protege. Mientras quede una, el núcleo no recibe daño.', 'It does not attack: it only protects. While one remains, the core takes no damage.'],
    hurts: ['Todo. Es blindada: el Cañón la rompe antes.', 'Everything. It is armored: the Cannon breaks it faster.'],
    weak: ['Son seis: rómpelas seguidas para abrir el núcleo cuanto antes.', 'There are six: break them in a row to open the core as soon as possible.'] },
  { id: 'epic-leviatan', zone: -2, epicZone: 4, epic: 'leviatan', discover: true, bars: [1, 0.25, 0.95], name: ['Leviatán', 'Leviathan'],
    what: ['Lo que vive en el fondo del Abismo: un monstruo marino enorme que casi no se ve en la oscuridad.', 'What lives at the bottom of the Abyss: a huge sea monster you can barely see in the dark.'],
    power: ['Muerde desde el principio. Cada 13 segundos se hunde en la oscuridad y reaparece en otro lugar. Tres señuelos luminosos se llevan muchos de tus disparos.', 'It bites from the very start. Every 13 seconds it sinks into the dark and reappears elsewhere. Three glowing lures draw many of your shots.'],
    hurts: ['El cuerpo no recibe daño mientras queden señuelos, ni mientras está sumergido. Blindado: Cañón.', 'Its body takes no damage while lures remain, nor while it is submerged. Armored: Cannon.'],
    weak: ['Rompe los señuelos primero: con ellos vivos su mordida no se puede detener. Después, cuando tome impulso, pégale fuerte.', 'Break the lures first: while they live its bite cannot be stopped. After that, hit it hard when it winds up.'] },
  { id: 'part-lure', zone: -2, epicZone: 4, discover: true, seenKey: 'epic-leviatan', part: { sheet: 'senuelo', row: 'body' }, bars: [0.4, 0, 0], name: ['Señuelo del Abismo', 'Abyss lure'],
    what: ['Una luz que flota en el agua, unida al Leviatán.', 'A light floating on the water, tied to the Leviathan.'],
    power: ['Atrae más de la mitad de los disparos del faro y de las armas: los desvía del resto.', 'It attracts more than half the shots from the lighthouse and the weapons, pulling them away from everything else.'],
    hurts: ['Todo. En la Costa es enjambre: Mortero y Luz.', 'Everything. On the Coast it counts as a swarm: Mortar and Light.'],
    weak: ['Es la llave del combate: tócalos y apúntales primero.', 'It is the key to the fight: tap them and aim at them first.'] },
];

export const BEAST_BY_ID: Record<string, BeastInfo> = Object.fromEntries(BEASTS.map(b => [b.id, b]));
