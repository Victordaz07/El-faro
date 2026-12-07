// Página web de Faro en la Tormenta. La portada es el motor del juego de verdad jugando solo
// (game.ts + render.ts), y el teléfono de la beta muestra el menú del juego en vivo (menufx.ts).
import { Game } from '../src/game';
import { ZONES } from '../src/data';
import { draw, camFocus, view } from '../src/render';
import { startArtLoading, menuArt, menuFaroArt } from '../src/art';
import { startMenuFx } from '../src/menufx';
import { fresh } from '../src/save';
import { freshGear } from '../src/gear';
import { setLang } from '../src/i18n';
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';

type Tx = { es: string; en: string };
const T = (es: string, en: string): Tx => ({ es, en });
const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let L: 'es' | 'en' = 'es';
try { const s = localStorage.getItem('faro_web_lang'); L = s === 'en' || s === 'es' ? s : (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; } catch { /* sin almacenamiento */ }
if (location.hash === '#en') L = 'en';
const tx = (o: Tx) => o[L];

/* ---------- Datos ---------- */
const WORLDS = [
  { id: 'bahia', c: '#4fd6c4', boss: 'kraken', name: T('Bahía Tranquila', 'Calm Bay'), d: T('Donde empieza todo: cangrejos, medusas y anguilas bajo la tormenta.', 'Where it all begins: crabs, jellyfish and eels under the storm.'), b: T('Jefe: el Kraken', 'Boss: the Kraken') },
  { id: 'arrecife', c: '#ff7a5c', boss: 'cangrejo', name: T('Arrecife Rojo', 'Red Reef'), d: T('Langostas acorazadas y peces león venenosos entre el coral.', 'Armoured lobsters and venomous lionfish among the coral.'), b: T('Jefe: el Rey Cangrejo', 'Boss: the Crab King') },
  { id: 'helado', c: '#8fd8ff', boss: 'serpiente', name: T('Mar Helado', 'Frozen Sea'), d: T('La escarcha congela tu faro. Narvales que embisten y focas que bucean.', 'Frost freezes your lighthouse. Charging narwhals and diving seals.'), b: T('Jefe: la Serpiente de Hielo', 'Boss: the Ice Serpent') },
  { id: 'volcan', c: '#ffab3d', boss: 'titan', name: T('Volcán Submarino', 'Undersea Volcano'), d: T('Erupciones que dañan a todos, peces ígneos y tortugas de lava.', 'Eruptions that hurt everyone, firefish and lava turtles.'), b: T('Jefe: el Titán de Magma', 'Boss: the Magma Titan') },
  { id: 'abismo', c: '#b69bff', boss: 'leviatan', name: T('El Abismo', 'The Abyss'), d: T('Solo ves lo que alumbra tu faro. Rapes y medusas fantasma.', 'You only see what your light reveals. Anglerfish and ghost jellies.'), b: T('Jefe: el Leviatán', 'Boss: the Leviathan') },
];
const BOSSES = [
  { id: 'kraken', name: T('Kraken', 'Kraken'), m: [T('Ocho tentáculos golpean tu defensa: el cuerpo es invulnerable hasta cortarlos todos.', 'Eight tentacles batter your defence: the body is invulnerable until you cut them all.'), T('Expuesto, toma impulso y embiste. Hazle daño a tiempo y se detiene.', 'Exposed, it winds up and rams. Hurt it in time and it stops.'), T('Al morir cierra los ojos y se hunde despacio.', 'When it dies it closes its eyes and slowly sinks.')] },
  { id: 'cangrejo', name: T('Rey Cangrejo', 'Crab King'), m: [T('Dos pinzas que atrapan y aprietan sin soltar.', 'Two claws that grab and squeeze without letting go.'), T('Cada 15 segundos se encierra en su coraza: solo los toques lo dañan de verdad.', 'Every 15 seconds it hides in its shell: only taps truly hurt it.'), T('Llama a sus cangrejos para que lo defiendan.', 'It calls its crabs to defend it.')] },
  { id: 'serpiente', name: T('Serpiente de Hielo', 'Ice Serpent'), m: [T('Sus anillos salen del mar, dan coletazos y se vuelven a hundir.', 'Its coils rise from the sea, lash out and sink again.'), T('Su aliento helado congela tus armas; el Destello las derrite.', 'Its icy breath freezes your weapons; the Flash thaws them.')] },
  { id: 'titan', name: T('Titán de Magma', 'Magma Titan'), m: [T('Seis placas de roca protegen su núcleo ardiente.', 'Six rock plates shield its burning core.'), T('Lanza rocas de lava y deja charcos que queman.', 'It hurls lava rocks and leaves burning pools.'), T('Con las placas rotas, el núcleo queda al descubierto unos segundos… y le vuelven a salir.', 'With the plates broken its core is exposed for a few seconds… then they grow back.')] },
  { id: 'leviatan', name: T('Leviatán', 'Leviathan'), m: [T('Tres señuelos de luz atraen la mayoría de tus disparos.', 'Three glowing lures draw most of your shots.'), T('Se sumerge cada pocos segundos y muerde desde el principio.', 'It dives every few seconds and bites from the start.')] },
  { id: 'capitan', name: T('Capitán pirata', 'Pirate captain'), m: [T('El jefe del Asedio: pasa por un lado distinto en cada vuelta.', 'Boss of the Siege: he sails past from a different side each lap.'), T('Rompe sus cuatro cañones de costado; el de proa nunca se calla.', 'Break his four broadside cannons; the bow gun never goes quiet.')] },
];
const PHASES: [string, Tx][] = [['entrada', T('Llega', 'Arrives')], ['apuro', T('En apuros', 'In trouble')], ['derrota', T('Vencido', 'Defeated')]];
const MODES = [
  { img: 'ic-mapa', name: T('Campaña', 'Campaign'), d: T('50 niveles con estrellas en 5 mundos, y un jefe al final de cada uno.', '50 starred levels across 5 worlds, with a boss at the end of each.'), f: T('El corazón del juego', 'The heart of the game'), u: T('Desde el inicio', 'From the start') },
  { img: 'modo-endless', name: T('Infinito', 'Endless'), d: T('El mar sin fin: récord por mundo, desafío diario y ranking semanal.', 'The endless sea: records per world, daily challenge and weekly ranking.'), f: T('Forja fragmentos', 'Forges fragments'), u: T('Nivel 1-10', 'Level 1-10') },
  { img: 'modo-aguante', name: T('Aguante', 'Endurance'), d: T('Sin tienda y con pausas cortas: ¿cuántas oleadas resistes?', 'No shop and short breaks: how many waves can you last?'), f: T('Forja cartas', 'Forges cards'), u: T('Nivel 1-2', 'Level 1-2') },
  { img: 'modo-escolta', name: T('Escolta', 'Escort'), d: T('Protege al barco de suministros mientras descarga perlas y vida.', 'Protect the supply ship while it unloads pearls and health.'), f: T('Forja provisiones', 'Forges supplies'), u: T('Nivel 1-4', 'Level 1-4') },
  { img: 'modo-travesia', name: T('Travesía', 'Voyage'), d: T('Navega hasta el faro y de vuelta entre piratas, minas y remolinos.', 'Sail to the lighthouse and back past pirates, mines and whirlpools.'), f: T('Forja reliquias', 'Forges relics'), u: T('Nivel 1-6', 'Level 1-6') },
  { img: 'modo-costa', name: T('Costa', 'Coast'), d: T('Defiende la muralla del pueblo con armas que evolucionan.', 'Defend the village wall with weapons that evolve.'), f: T('Forja planos', 'Forges blueprints'), u: T('Nivel 1-3', 'Level 1-3') },
  { img: 'modo-asedio', name: T('Asedio pirata', 'Pirate siege'), d: T('Barcos que rodean el faro a cañonazos y un capitán que no se rinde.', 'Ships circling the lighthouse with cannon fire and a captain who never yields.'), f: T('Forja herramientas', 'Forges tools'), u: T('Nivel 1-8', 'Level 1-8') },
  { img: 'menu-pruebas', name: T('Pruebas del faro', 'Lighthouse trials'), d: T('Retos con meta propia y un mini jefe. El premio: faros nuevos.', 'Challenges with their own goal and a mini boss. The prize: new lighthouses.'), f: T('Gana faros', 'Wins lighthouses'), u: T('Nivel 3 de cada mundo', 'Level 3 of each world') },
];
const WN: [Tx, string][] = [[T('Bahía', 'Bay'), '#4fd6c4'], [T('Arrecife', 'Reef'), '#ff7a5c'], [T('Helado', 'Frozen'), '#8fd8ff'], [T('Volcán', 'Volcano'), '#ffab3d'], [T('Abismo', 'Abyss'), '#b69bff'], [T('Piratas', 'Pirates'), '#ff5d47']];
const BEASTS: [string, number, Tx, Tx][] = [
  ['cangrejo', 0, T('Cangrejo', 'Crab'), T('El más común de la bahía. Su fuerza es la multitud.', 'The most common in the bay. Its strength is the crowd.')],
  ['medusa', 0, T('Medusa', 'Jellyfish'), T('Pequeña y rápida: llega antes que nadie a la luz.', 'Small and fast: first to reach the light.')],
  ['sardina', 0, T('Sardina', 'Sardine'), T('Bancos de pececillos, los más veloces del mar.', 'Schools of tiny fish, the fastest in the sea.')],
  ['anguila', 0, T('Anguila', 'Eel'), T('Se carga y lanza una descarga en zigzag desde lejos.', 'It charges up and fires a zigzag bolt from afar.')],
  ['pez-globo', 0, T('Pez globo', 'Pufferfish'), T('Se infla y estalla contra el faro. Húndelo antes.', 'It swells and bursts against the lighthouse. Sink it first.')],
  ['tortuga', 0, T('Tortuga', 'Turtle'), T('Grande, tranquila y con muchísima vida.', 'Big, calm and with lots of health.')],
  ['ermitano', 0, T('Ermitaño', 'Hermit crab'), T('Una concha de hierro viejo que aguanta los golpes.', 'A shell of old iron that soaks up hits.')],
  ['caballito', 0, T('Caballito de mar', 'Seahorse'), T('Nunca pelea de cerca: cura a los demás.', 'Never fights up close: it heals the others.')],
  ['estrella', 0, T('Estrella de mar', 'Starfish'), T('Al hundirse se parte en estrellas pequeñas.', 'When it sinks it splits into little stars.')],
  ['langosta', 1, T('Langosta', 'Lobster'), T('Armadura de placas: la luz apenas la raya, los toques la parten.', 'Plated armour: light barely scratches it, taps crack it.')],
  ['pez-leon', 1, T('Pez león', 'Lionfish'), T('Sus aletas envenenan al faro poco a poco.', 'Its fins slowly poison the lighthouse.')],
  ['narval', 2, T('Narval', 'Narwhal'), T('Apunta un segundo y embiste. Tócalo mientras apunta.', 'Aims for a second, then charges. Tap it while it aims.')],
  ['foca', 2, T('Foca', 'Seal'), T('Bucea entre los témpanos y no se le puede apuntar.', 'Dives between floes and can’t be targeted.')],
  ['pez-igneo', 3, T('Pez ígneo', 'Firefish'), T('Escupe bolas de fuego en arco. Apágalas tocándolas.', 'Spits arcing fireballs. Tap them to put them out.')],
  ['tortuga-volcanica', 3, T('Tortuga volcánica', 'Volcanic turtle'), T('La más resistente. Al hundirse suelta cangrejos de lava.', 'The toughest. When it sinks it releases lava crabs.')],
  ['rape', 4, T('Rape abisal', 'Anglerfish'), T('Su farolillo debilita tu luz: el faro dispara más lento.', 'Its lure dims your light: the lighthouse fires slower.')],
  ['medusa-fantasma', 4, T('Medusa fantasma', 'Ghost jelly'), T('Brilla en la oscuridad. Solo la dañan toques y áreas.', 'Glows in the dark. Only taps and blasts can hurt it.')],
  ['pirata', 5, T('Barco pirata', 'Pirate ship'), T('Rodea el faro y dispara cañonazos en arco.', 'Circles the lighthouse firing arcing cannonballs.')],
  ['abordador', 5, T('Abordador', 'Raider'), T('Bote ligero y rápido, con remeros listos para abordar.', 'A light, fast boat with rowers ready to board.')],
  ['capitan', 5, T('Capitán pirata', 'Pirate captain'), T('El jefe del Asedio, con cuatro cañones de costado.', 'Boss of the Siege, with four broadside cannons.')],
  ['megabarco', 5, T('Mega barco', 'Mega ship'), T('Diez armas que hay que romper una a una frente a la muralla.', 'Ten weapons to break one by one in front of the wall.')],
];
const FAROS = ['faro', 'faro-marino', 'faro-coral', 'faro-esmeralda', 'faro-granito', 'faro-aurora', 'faro-tormenta', 'faro-solar', 'faro-mercante', 'faro-arsenal', 'faro-nocturno', 'faro-abisal'];
const GALLERY: [string, Tx, string][] = [
  ['menu', T('Menú principal', 'Main menu'), 'pro'], ['mapa', T('Mapa de niveles', 'Level map'), 'ultra'], ['campana', T('Arrecife Rojo', 'Red Reef'), 'pixel'],
  ['kraken', T('El Kraken', 'The Kraken'), 'pro'], ['jefe', T('Serpiente de Hielo', 'Ice Serpent'), 'ultra'], ['helado', T('Mar Helado', 'Frozen Sea'), 'ultra'], ['volcan', T('Volcán Submarino', 'Undersea Volcano'), 'pixel'],
  ['abismo', T('El Abismo', 'The Abyss'), 'pro'], ['travesia', T('Travesía', 'Voyage'), 'ultra'], ['costa', T('Costa', 'Coast'), 'pixel'], ['asedio', T('Asedio pirata', 'Pirate siege'), 'pro'],
  ['escolta', T('Escolta', 'Escort'), 'ultra'], ['modos', T('Modos de juego', 'Game modes'), 'pixel'], ['investigar', T('Investigación', 'Research'), 'pro'], ['arsenal', T('Arsenal', 'Arsenal'), 'ultra'],
  ['coleccion', T('Colección', 'Collection'), 'pixel'], ['bestiario', T('Bestiario', 'Bestiary'), 'pro'], ['perfil', T('Perfil del farero', 'Keeper profile'), 'ultra'],
  ['mercado', T('Mercado del puerto', 'Harbour market'), 'pixel'], ['logros', T('Logros', 'Achievements'), 'pro'], ['astillero', T('Astillero', 'Shipyard'), 'ultra'],
];
const shot = (n: string) => `img/shots/${L}-${n}.webp`;

/* ---------- Pintar lo que depende del idioma ---------- */
let boss = 0, phaseTimer = 0, filter = -1;
function rWorlds() {
  $('rail').innerHTML = WORLDS.map((w, i) => `<article class="world" style="background-image:url(img/fondo-${w.id}.webp);--wc:${w.c}"><img class="boss" src="img/jefe-${w.boss}-entrada.webp" alt="" loading="lazy"><span class="n">${L === 'es' ? 'Mundo' : 'World'} ${i + 1} · 10 ${L === 'es' ? 'niveles' : 'levels'}</span><h3>${esc(tx(w.name))}</h3><p>${esc(tx(w.d))}</p><span class="bn">${esc(tx(w.b))}</span></article>`).join('');
}
function rBoss() {
  const b = BOSSES[boss];
  $('btabs').innerHTML = BOSSES.map((x, i) => `<button type="button" role="tab" aria-selected="${i === boss}" data-b="${i}"><img src="img/jefe-${x.id}-entrada.webp" alt="">${esc(tx(x.name))}</button>`).join('');
  $('bphases').innerHTML = PHASES.map(([p, l]) => `<figure><img src="img/jefe-${b.id}-${p}.webp" alt="${esc(tx(b.name))}: ${esc(tx(l))}"><figcaption>${esc(tx(l))}</figcaption></figure>`).join('');
  $('bname').textContent = tx(b.name);
  $('bmech').innerHTML = b.m.map(m => `<li>${esc(tx(m))}</li>`).join('');
}
function rModes() {
  $('modelist').innerHTML = MODES.map(m => `<article class="mode"><img src="img/${m.img}.webp" alt="" loading="lazy"><h3>${esc(tx(m.name))}</h3><p>${esc(tx(m.d))}</p><div class="tag"><span>${esc(tx(m.f))}</span><span class="u">${esc(tx(m.u))}</span></div></article>`).join('');
}
function rBeasts() {
  const all: [number, Tx][] = [[-1, T('Todas', 'All')], ...WN.map(([n], i) => [i, n] as [number, Tx])];
  $('filters').innerHTML = all.map(([i, n]) => `<button type="button" aria-pressed="${filter === i}" data-f="${i}">${esc(tx(n))}</button>`).join('');
  $('beasts').innerHTML = BEASTS.filter(b => filter < 0 || b[1] === filter).map(b => `<article class="beast" style="--wc:${WN[b[1]][1]}"><img src="img/enemigo-${b[0]}.webp" alt="" loading="lazy"><b>${esc(tx(b[2]))}</b><small>${esc(tx(WN[b[1]][0]))}</small><p>${esc(tx(b[3]))}</p></article>`).join('');
}
function rGallery() {
  $('grail').innerHTML = GALLERY.map(([n, c, d]) => `<figure><div class="dev ${d}"><div class="scr"><img src="${shot(n)}" alt="${esc(tx(c))}" loading="lazy"></div></div><figcaption>${esc(tx(c))}</figcaption></figure>`).join('');
}
function applyLang() {
  document.documentElement.lang = L;
  setLang(L); // los textos que dibuja el juego en la portada siguen el idioma de la página
  document.querySelectorAll<HTMLElement>('[data-en]').forEach(el => {
    if (el.dataset.es === undefined) el.dataset.es = el.textContent || '';
    el.textContent = L === 'en' ? el.dataset.en! : el.dataset.es;
  });
  document.querySelectorAll<HTMLImageElement>('img[data-shot]').forEach(i => { i.src = shot(i.dataset.shot!); });
  const logo = L === 'en' ? 'img/logo-en.webp' : 'img/logo.webp';
  for (const id of ['logo', 'logo2', 'menulogo']) $<HTMLImageElement>(id).src = logo;
  $<HTMLImageElement>('logo').alt = L === 'en' ? 'Lighthouse in the Storm' : 'Faro en la Tormenta';
  document.querySelectorAll<HTMLAnchorElement>('.privlink').forEach(a => { a.href = L === 'en' ? 'privacidad.html#en' : 'privacidad.html'; });
  document.title = L === 'en' ? 'Lighthouse in the Storm' : 'Faro en la Tormenta';
  $('lang').textContent = L === 'en' ? 'ES' : 'EN';
  $('lang').setAttribute('aria-label', L === 'en' ? 'Español' : 'English');
  $('burger').setAttribute('aria-label', L === 'en' ? 'Menu' : 'Menú');
  rWorlds(); rBoss(); rModes(); rBeasts(); rGallery();
  liveTag();
}

/* ---------- Interacción ---------- */
$('lang').addEventListener('click', () => { L = L === 'es' ? 'en' : 'es'; try { localStorage.setItem('faro_web_lang', L); } catch { /* nada */ } applyLang(); });
const nav = $('nav');
addEventListener('scroll', () => nav.classList.toggle('on', scrollY > 30), { passive: true });
$('burger').addEventListener('click', () => { const o = nav.classList.toggle('open'); $('burger').setAttribute('aria-expanded', String(o)); });
$('links').addEventListener('click', e => { if ((e.target as HTMLElement).closest('a')) { nav.classList.remove('open'); $('burger').setAttribute('aria-expanded', 'false'); } });
$('btabs').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!b) return; boss = +b.dataset.b!; rBoss(); clearInterval(phaseTimer); });
phaseTimer = window.setInterval(() => { if (document.hidden) return; boss = (boss + 1) % BOSSES.length; rBoss(); }, 7000);
$('filters').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!b) return; filter = +b.dataset.f!; rBeasts(); });
function railNav(rail: HTMLElement, prev: string, next: string) {
  const step = (d: number) => { const c = rail.firstElementChild as HTMLElement | null; rail.scrollBy({ left: d * ((c?.offsetWidth || 300) + 22), behavior: calm ? 'auto' : 'smooth' }); };
  $(prev).addEventListener('click', () => step(-1));
  $(next).addEventListener('click', () => step(1));
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } });
}
railNav($('rail'), 'wprev', 'wnext');
railNav($('grail'), 'gprev', 'gnext');
$('faros').innerHTML = FAROS.map(f => `<img src="img/${f}.webp" alt="" loading="lazy">`).join('');
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('seekergospel@gmail.com'); $('copied').textContent = L === 'en' ? 'Copied' : 'Copiado'; }
  catch { $('copied').textContent = L === 'en' ? 'Select it to copy' : 'Selecciónalo para copiar'; }
});

/* Galería: tocar una pantalla la abre en grande */
let lbi = 0;
const lb = $<HTMLDialogElement>('lb');
function lbShow(i: number) {
  lbi = (i + GALLERY.length) % GALLERY.length;
  const [n, c] = GALLERY[lbi];
  $<HTMLImageElement>('lbimg').src = shot(n); $<HTMLImageElement>('lbimg').alt = tx(c);
  $('lbcap').textContent = tx(c);
}
$('grail').addEventListener('click', e => {
  const f = (e.target as HTMLElement).closest('figure'); if (!f) return;
  lbShow([...$('grail').children].indexOf(f));
  if (!lb.open) lb.showModal();
});
$('lbx').addEventListener('click', () => lb.close());
$('lbp').addEventListener('click', () => lbShow(lbi - 1));
$('lbn').addEventListener('click', () => lbShow(lbi + 1));
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') lbShow(lbi + 1); if (e.key === 'ArrowLeft') lbShow(lbi - 1); });

/* Videos: se cargan y se reproducen solo cuando se ven */
const vio = new IntersectionObserver(es => {
  for (const e of es) {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (!calm) v.play().catch(() => { /* el navegador no deja reproducir: queda el póster */ });
    } else v.pause();
  }
}, { rootMargin: '200px 0px', threshold: 0.2 });
document.querySelectorAll('video[data-src]').forEach(v => vio.observe(v));

/* ---------- Portada: el juego de verdad, jugando solo ---------- */
const W8: Record<string, number> = { dmg: 3, spd: 3, cc: 1, cf: 1, rng: 1, chain: 1, tA: 1.6, tR: 1.2, tN: 1.3, hp: 1.5, rep: 1, arm: 1, bar: 1, thorn: 0.6, vamp: 0.6, pk: 1, pw: 1, int: 1, ck: 0.6, cw: 0.6, fcd: 0.5, tap: 0 };
const save = fresh();
for (const k of ['dmg', 'spd', 'hull', 'flash', 'pearl', 'coral', 'start', 'pcrit', 'prep', 'pbar', 'turret']) save.perm[k] = 3;
save.xp = 4000;
{ const gs = freshGear(); gs.own = { lente: 3, timon: 2, 'ojo-kraken': 2, buque: 3, andanada: 2 }; gs.relics = ['lente', 'ojo-kraken', 'timon']; gs.tools = ['buque', 'andanada']; save.gear = gs; }
const live = $<HTMLCanvasElement>('live');
const lctx = live.getContext('2d')!;
let camInit = false, zi = 0, g: Game | null = null, gT = 0, buyT = 0, last = 0, seen = true, fade = 0;
const half = () => { const sc = Math.min(live.clientWidth, live.clientHeight) / 400; return Math.hypot(live.clientWidth, live.clientHeight) / 2 / sc; };
function newGame() {
  g = new Game(save, ZONES[zi], () => { /* sin sonido */ }, () => Math.min(330, Math.max(240, half() * 0.85)));
  g.aim = 'peligro';
  // La escena nunca termina: si el faro cae, se levanta (solo en la página; el juego no cambia)
  const gm = g as unknown as { gameOver: () => void; hp: number; st: { hp: number } };
  gm.gameOver = () => { gm.hp = gm.st.hp * 0.6; };
  g.pearls = 1400;
  g.wave = 8;
  gT = 0; buyT = 0;
  // La escena abre en plena batalla: se adelantan unos segundos sin dibujar
  if (!calm) for (let i = 0; i < 60 * 9; i++) { g.update(1 / 60); bot(g); }
  liveTag();
}
function liveTag() {
  const w = WORLDS[zi];
  $('livezone').textContent = w ? `${tx(w.name)}${g ? ` · ${L === 'en' ? 'wave' : 'oleada'} ${g.wave}` : ''}` : '';
}
function bot(gm: Game) {
  if (gm.state === 'cards') gm.pickCard(gm.cardOpts[0].id);
  if (gm.state === 'pause') gm.skipPrep();
  if (gm.texts.some(x => x.big)) gm.texts = gm.texts.filter(x => !x.big); // sin carteles grandes: chocan con el logo
  if (gm.hp < gm.st.hp * 0.6) gm.hp = gm.st.hp * 0.6; // la escena nunca se pierde
  buyT -= 1;
  if (buyT > 0) return;
  buyT = 120;
  if (gm.enemies.length > 8) { gm.useFlash(); if (gm.enemies.length > 9) gm.callFleet(); }
  for (let k = 0; k < 3; k++) {
    const ids = Object.keys(gm.lv).filter(id => gm.isOpen(id) && gm.cost(id) <= gm.pearls && (W8[id] || 0) > 0);
    if (!ids.length) break;
    gm.buy(ids.sort((a, b) => gm.cost(a) / W8[a] - gm.cost(b) / W8[b])[0]);
  }
}
function sizeLive() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.round(live.clientWidth * dpr), h = Math.round(live.clientHeight * dpr);
  if (live.width !== w || live.height !== h) { live.width = w; live.height = h; }
  return dpr;
}
function frame(ms: number) {
  requestAnimationFrame(frame);
  const now = ms / 1000;
  const dt = Math.min(0.05, now - last || 0);
  last = now;
  if (!seen || document.hidden) return;
  const dpr = sizeLive();
  const vw = live.clientWidth, vh = live.clientHeight;
  const wide = vw > 820;
  const sc = Math.min(vw, vh) / 400;
  view.offY = 0; view.dim = 0; view.death = 0; view.win = 0;
  if (!g) newGame();
  const gm = g!;
  // Cámara: el faro a la derecha (escritorio) o arriba (celular); si sale un jefe, se aleja para que se vean los dos
  const bs = gm.boss;
  const tz = bs ? (wide ? 0.95 : 1) : 1.22;
  const tx = wide ? -(vw * 0.17) / (sc * tz) : 0;
  const ty = wide ? (bs ? bs.y * 0.42 : 0) - (vh * 0.03) / (sc * tz) : (bs ? bs.y * 0.5 + (vh * 0.06) / (sc * tz) : (vh * 0.12) / (sc * tz));
  const k = camInit ? Math.min(1, dt * 1.2) : 1;
  camInit = true;
  camFocus.z += (tz - camFocus.z) * k; camFocus.x += (tx - camFocus.x) * k; camFocus.y += (ty - camFocus.y) * k;
  if (!calm) {
    let acc = dt;
    while (acc > 0) { const h = Math.min(acc, 1 / 60); gm.update(h); acc -= h; bot(gm); if (gm.state === 'cards') break; }
    gT += dt;
  }
  if ((gT > 70 && !gm.boss) || gT > 140 || gm.over) fade = Math.min(1, fade + dt * 1.6);
  else fade = Math.max(0, fade - dt * 1.6);
  if (fade >= 1) { zi = (zi + 1) % WORLDS.length; newGame(); }
  draw(lctx, gm, ZONES[zi], vw, vh, dpr, now);
  if (fade > 0) { lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.fillStyle = `rgba(4,11,17,${fade})`; lctx.fillRect(0, 0, live.width, live.height); }
  if (Math.floor(now * 2) !== Math.floor((now - dt) * 2)) liveTag();
}
new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe($('top'));
startArtLoading();
requestAnimationFrame(frame);
if (/dev/.test(location.hash)) (window as unknown as { __web: unknown }).__web = { get g() { return g; } };

/* ---------- El menú del juego, en vivo dentro del teléfono de la beta ---------- */
let menuSeen = false;
new IntersectionObserver(es => { menuSeen = es[0].isIntersecting; }, { rootMargin: '100px' }).observe($('beta'));
startMenuFx($<HTMLCanvasElement>('menufx'), menuArt, menuFaroArt, () => menuSeen && !document.hidden, () => { /* relámpago */ });

applyLang();
