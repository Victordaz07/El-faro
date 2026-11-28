/**
 * Bestiario: ficha de cada criatura (qué es, su poder, qué le afecta y su debilidad).
 * Solo datos y textos [es, en]; la pantalla está en main.ts. Los números de vida, velocidad y daño
 * salen de `P` en game.ts, así que si se cambia el balance la ficha sigue al día.
 * Lo que dice cada ficha sale de las reglas de game.ts (`damage()`, `hidden()`, `phased()`...).
 */
import type { Tx } from './help';
import type { EType } from './game';

export interface BeastInfo {
  id: EType;
  /** Mundo de la campaña donde aparece (0-4), o -1 = piratas (Asedio y Costa). */
  zone: number;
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
    what: ['Un barco pirata que se queda lejos del faro.', 'A pirate ship that stays far from the lighthouse.'],
    power: ['Dispara cañonazos en arco.', 'It fires cannonballs in an arc.'],
    hurts: ['La luz, las torretas y los toques; tiene bastante vida.', 'The light, turrets and taps; it has plenty of health.'],
    weak: ['Toca las balas en el aire para desviarlas. En la Costa, el Cañón es lo mejor contra él.', 'Tap the cannonballs in the air to deflect them. On the Coast, the Cannon is best against it.'] },
  { id: 'raider', zone: -1, discover: true,
    what: ['Un bote de abordaje con remeros, rápido y ligero.', 'A fast, light boarding boat with rowers.'],
    power: ['Rema directo a tu isla para abordarla.', 'It rows straight to your island to board it.'],
    hurts: ['La luz, las torretas y los toques; es muy frágil.', 'The light, turrets and taps; it is very fragile.'],
    weak: ['Un golpe y se hunde; el problema es cuando llegan muchos juntos. En la Costa, la Ballesta.', 'One hit sinks it; the trouble is when many arrive together. On the Coast, the Crossbow.'] },
  { id: 'captain', zone: -1, discover: true, name: ['Capitán pirata', 'Pirate captain'],
    what: ['El galeón del capitán, jefe del Asedio pirata.', 'The captain\'s galleon, boss of the Pirate siege.'],
    power: ['Mucha vida y cañonazos pesados en arco, con una escolta de piratas y monstruos.', 'Lots of health and heavy arcing cannonballs, escorted by pirates and monsters.'],
    hurts: ['La luz, las torretas y los toques.', 'The light, turrets and taps.'],
    weak: ['Desvía sus balas tocándolas y concentra las torretas en él mientras la escolta se agota.', 'Deflect its shots by tapping them and focus your turrets on it while the escort runs thin.'] },
  { id: 'mega', zone: -1, discover: true, name: ['Mega barco pirata', 'Pirate mega ship'],
    what: ['Un enorme navío de guerra, mini jefe de la Costa. Llega de frente, se planta ante la muralla y la bombardea con diez armas.', 'A huge warship, mini boss of the Coast. It sails in head-on, stops before the wall and bombards it with ten weapons.'],
    power: ['Enseña un frente a la vez: proa, babor, estribor y popa. El casco es invulnerable hasta que rompes las armas de ese frente.', 'It shows one front at a time: bow, port, starboard and stern. The hull is invulnerable until you break the weapons of every front.'],
    hurts: ['Solo sus armas activas (marcadas con una mira naranja) y, al final, el casco al descubierto. Cañón y Mortero pegan fuerte.', 'Only its active weapons (marked with an orange reticle) and, at the end, the exposed hull. Cannon and Mortar hit hard.'],
    weak: ['Rompe cada frente rápido para que no pueda disparar más. Con todas las armas rotas huye: si escapa vuelve más duro.', 'Break each front quickly so it stops firing. With all weapons broken it flees: if it escapes it returns tougher.'] },
];

export const BEAST_BY_ID: Record<string, BeastInfo> = Object.fromEntries(BEASTS.map(b => [b.id, b]));
