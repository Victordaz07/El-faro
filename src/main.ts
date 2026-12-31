import { JEST, SHOP_SIM } from './jestFlag';
import { jestMenu } from './jest';
import { initShop, openShop, offerContinue, isClub } from './shop';
import { CLUB, noteStars, rankStars, shopOf } from './store';
import { albaControls, checkAlba, removeAlba, startAlba, wearingAlba } from './alba';
// Controlador de interfaz: pantallas, panel de mejoras, HUD, tutorial y bucle principal.
import { BEASTS, BeastInfo } from './bestiary';
import { SEALS, activeSeal, sealDone, sealBlocking, sealById, type Seal } from './story';
import { MODES, MODE_RULES, LEVELS_PER_WORLD, LEVEL_WAVES, levelClearCoral, starsFor, levelOf, runXp, levelCoral, SKINS, BEAMS, STREAK, CHEST_HOURS, CREATURES, DEFS, tabName, branchName, BLESSINGS, PERM, BRANCHES, TABS, ZONES, MPOOL, DAILY_BONUS, UNLOCK_WAVE, HINTS, ACHIEVEMENTS, permCost, Zone, FLEET, COSTA, WEAPONS, WeaponId, WBRANCHES, WBRANCH_COL, WBRANCH_CHIPS, KIND_INFO, CostaKind } from './data';
import {
  load, persist, ensureDaily, track, zoneUnlocked, readyMissions, checkAchievements, claimAchievement,
  researchTotal, zonesOpen, achCtx, challengeZone, challengeSeed, today, chestState,
  starsOf, levelUnlocked, nextLevel, endlessUnlocked, totalStars, UNLOCK_ALL, setUnlockAll, msToNewDay,
  loadStatus, exportSave, importSave, type Save,
} from './save';
import { showBossCard, hideBossCard, tickBossCard } from './bosscard';
import { beginSetup, launch, showSetup, campaignSettings } from './campaign';
import { researchDescription, Game, GEvent, AIMS, TAP_MAX, Mode, P, EPIC_KINDS, ROUTE, BOAT, TV_FORK, forkName } from './game';
/** Qué trae cada tramo de las bifurcaciones de la Travesía. */
const FORK_INFO = {
  calma: () => L('Sin obstáculos ni grupos de criaturas · más barriles', 'No obstacles or packs · more barrels'),
  arrecife: () => L('Muchas rocas, pero flotan cofres', 'Lots of rocks, but chests float by'),
  fuerte: () => L('Más barcos piratas · ×2 madera por cada uno', 'More pirate ships · ×2 wood each'),
  niebla: () => L('No ves lejos, pero hay un pecio escondido', 'You can’t see far, but a wreck is hidden here'),
  noche: () => L('Solo ves lo que alumbra tu farol · flotan más cofres', 'You only see what your lantern lights · more chests float by'),
};
import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import { draw, getQuality, camFocus, view, lastCam, setBeam, setSkin, skinnedFaro, drawPlayerShipSprite, foamRing } from './render';
import { ICONS, TAB_ICONS, PERM_ICONS, BRANCH_ICONS } from './icons';
import {
  EMBLEMS, STICKERS, PHRASES, MOTTOS, GUILD_MAX, GUILD_COST, WEEK_TIERS, guildLevel, guildPerks, runPoints, freshGuild, cleanGuildName,
  guildOnline, myUid, getGuild, topGuilds, members, myMember, chat, post, createGuild, joinGuild, leaveGuild, report, sendGift, takeGifts,
  editGuild, kickMember, amKicked, dropMe, OATH, CODES, codeOf,
  weekPoints, tiersReady, rollWeek, addRun, type Guild, type Member, type Msg, type Me as GMe,
} from './guild';
import {
  SIDES, SIDE_IDS, SIDE_LV, CAP_DAY, CAP_WEEK, CAP_RUN, CONTRACT_PTS, CONTRACT_SHIPS, WAR_GOAL, MIN_PAY, MIN_SIDE, CHANGE_COST, PRIZE, VICTOR_DAYS, RIVAL_SHIPS,
  freshSide, rollSide, addWar, rankOf, warZone, warScore, weekPrize, warRows, warSend, warOnline, other, type SideId, type SideSave, type WarRow,
} from './faction';
import { SEA_SETS, seaGoals, seaProgress, AVATARS, FRAMES, ProfItem, ProfCtx, freshProf, profItem, profOpen, profHow, profNew, randomName, cleanName } from './profile';
import { OIL_ON, OIL_MAX, OIL_EVERY, OIL_FREE_RUNS, OIL_PACK, OIL_REWARD, OIL_REAL_SHOP, freshOil, oilTick, oilNext, oilSpend, oilGive, oilBuyPrice, oilBuy } from './oil';
import { cloudAvailable, cloudState, cloudLink, cloudUnlink, cloudPush, cloudPull, saveInfo, type SaveInfo } from './cloud';
import { isApp, appVersion, onAndroidBack, shareSave, onAppActive } from './platform';
import { ev, setAnalyticsContext, sendFeedback, sendReport, versionTag } from './analytics';
import { TV_RARITY_COL, tvLvText, tvNeed, TvCard } from './tvcards';
import { PROF_ART, COMM_ART, FACTION_ART, tvUrl, emo, iconize, weaponArt as weaponArtOf, hasEvoArt, hasMaxArt, weaponIcon, hasWeaponIcon, menuArt, menuFaroArt, bossArt, BUTTON_ART, GEAR_ART, gearIcon, BLESS_ART, RES_ART, ACH_ART, BULB_ART, ELEM_ART, UI_ART, BEST_ART, UP_ART, sheetFor, krakenSheet, jefeSheet, boatSheet, startArtLoading } from './art';
import { TRIAL_NAMES, FAROS, BULBS, ELEMENTS, FaroDef, ElemId, MAX_LV, elemDef, faroDef, bulbDef, faroFx, bulbFx, fxLines, collBonus, canPay, recipeFor, craftBulb, trialSpec, nextTier, addElems, winTrial } from './collection';
import { GEAR, gearDef, RARITY, relicSlots, cardSlots, cardStart, TOOL_SLOTS, loadoutOf, gearRewards, fragReward, forgeCost, forge, Drop, ToolId, GearKind, newCount, clearNew, delivLeft, freshGear } from './gear';
import { PARTS, PartId, partDef, partName, partLv, partCost, upgradePart, emptyYard, YARD_MAX, YARD_BRANCH, BRANCH_CORAL, partNow } from './shipyard';
import { initAudio, setMuted, setAudioAway, sfx } from './audio';
import { startMenuFx } from './menufx';
import { HELP, SCREEN_HELP, type HelpTopic, type Tx } from './help';
import { dailyOffers, buyOffer, sellElem, sellPrice, trade, TRADE, type Offer } from './market';
import { startMusic, setMusicEnabled, playMusic, playJingle, musicSilence, setMusicPaused, setMood, MOODS, type Mood } from './music';
import { getBoard, Row, RankKind, weekId, msToNewWeek, rowVal } from './leaderboard';
import { deleteOnline, forgetIdentity, privacyOnline } from './privacy';
import { HUNT_TIME, HUNT_TRIES, HUNT_TIERS, HUNT_NAMES, huntBoss, huntScore, freshHunt, rollHunt, triesLeft, useTry, tiersReady as huntReady, huntOnline, huntRows, huntSend, guildHunt, type HuntRow } from './hunt';
import { setLang, detectLang, lang, t, L, num } from './i18n';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const save = load();
// Modo beta (testers): #beta en la dirección lo enciende y queda guardado; #beta=off lo apaga.
if (JEST || /beta=off/.test(location.hash)) save.beta = false; // jest.com prohíbe funciones ocultas
else if (/beta/.test(location.hash)) save.beta = true;
setUnlockAll(!!save.beta);
// Analítica (Fase 3): día desde la primera vez que abrió el juego, para medir si vuelve al día siguiente
if (!save.born) { save.born = Date.now(); persist(save); }
setAnalyticsContext({ day: Math.floor((Date.now() - save.born) / 86400000), beta: !!save.beta, lang });
ev('app_open', { runs: save.runs, stars: totalStars(save) });
persist(save);
// Pedir al navegador que no borre el guardado por falta de espacio o por días sin visitar (Safari)
try { navigator.storage?.persist?.(); } catch { /* sin soporte */ }
// #lang=en en la dirección sirve aunque no haya almacenamiento local
setLang(detectLang(/lang=(es|en)/.exec(location.hash)?.[1] || save.lang));
// Todo farero tiene nombre desde el principio (se cambia en el Perfil con ✎ o el dado)
if (!cleanName(save.name || '')) { save.name = randomName(lang === 'en'); persist(save); }
document.documentElement.lang = lang;
translateDom();
decorateUi();
applyCosmetics();
setMuted(save.muted);
setMusicEnabled(save.music);
/* Por ahora solo hay un estilo (la banda sonora 8 bits); el selector de Ajustes está quitado hasta tener los demás. */
save.mood = 'clasica';
setMood('clasica');
let g: Game | null = null;
let runZone: Zone = ZONES[0];
let introT = 0, introWave = -1, apuroWave = -1, lastCardZone: string | null = null;
/** Récord de la zona al empezar la partida (para avisar cuando se supera). */
let recordFrom = 0;
let comboShown = 0;
let tab = 0, rtab = 0, speed = 1, paused = false, last = 0, hudT = 0, bannerT = 0;
const cv = $<HTMLCanvasElement>('c'), ctx = cv.getContext('2d')!, stage = $('stage');
let vw = 360, vh = 400, dpr = 1;
/** Tope de resolución del lienzo: 3 para que el mar y los barcos se vean tan nítidos como los botones; si el equipo va justo, baja a 2. */
let dprCap = 3;

const zone = () => ZONES.find(z => z.id === save.zone) || ZONES[0];
const best = () => Math.max(g?.daily ? 0 : save.zoneBest[runZone.id] || 0, g ? g.wave : 0);

/** Pantallas grandes: agranda menús y pantallas (no el juego) en proporción a la columna; en celular queda en 1. */
function fitUi() {
  const r = $('app').getBoundingClientRect();
  const z = Math.max(1, Math.min(1.4, r.width / 440, r.height / 900));
  document.documentElement.style.setProperty('--uiz', z.toFixed(3));
}
// La altura real del HUD (puede crecer) la usan el aviso del jefe y los modificadores para no encimarse
try { new ResizeObserver(() => { const h = document.getElementById('hud')?.getBoundingClientRect().height; if (h) $('app').style.setProperty('--hudh', Math.round(h) + 'px'); }).observe($('hud')); } catch { /* sin ResizeObserver */ }
function resize() {
  fitUi();
  const r = stage.getBoundingClientRect();
  dpr = Math.min(dprCap, window.devicePixelRatio || 1);
  vw = Math.max(1, r.width); vh = Math.max(1, r.height);
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
}
// Modo Costa: las criaturas nacen justo arriba de la pantalla (la muralla está abajo)
/** Altura de la muralla antes del rediseño (el spawn se calcula con ella para no cambiar el balance). */
const costaOldY = () => vh - $('dock').getBoundingClientRect().height - 128;
/** Mitad del ancho y del alto visibles, en unidades del juego (el faro puede no estar justo al centro: `view.offY`). */
const viewHalf = (): [number, number] => { const k = Math.min(vw, vh) / 400; return [vw / 2 / k, (vh / 2 + Math.abs(view.offY)) / k]; };
const spawnR = () => runMode === 'costa' ? Math.max(260, (costaOldY() || vh * 0.7) / (Math.min(vw, vh) / 400) + 40) : Math.hypot(vw, vh) / 2 / (Math.min(vw, vh) / 400) + 16;

/** Traduce los textos fijos de index.html (escritos en español). */
/** Íconos del menú (pintados si existen; si no, dibujo simple) y cinta de los títulos. */
function decorateUi() {
  const MENU_SVG: Record<string, string> = {
    niveles: '<path d="M4 20l4-12 4 6 3-4 5 10z"/><circle cx="17" cy="6" r="2"/>',
    modos: '<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M8 11v4M6 13h4M15 12h.01M17 14h.01"/>',
    pruebas: '<path d="M9 21V10l3-6 3 6v11zM7 21h10M12 4V2M10 13h4"/>',
    arsenal: '<path d="M5 19 19 5M15 5h4v4M19 19 5 5M5 9V5h4"/>',
    investigar: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2l-5-10V3"/><path d="M7.5 15h9"/>',
    coleccion: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    logros: '<circle cx="12" cy="14" r="6"/><path d="M8.5 3h7l-1.5 5.5h-4zM12 11.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
    inicio: '<path d="M12 3v15M8 7h8M5 13a7 7 0 0 0 14 0M5 13H3M19 13h2"/>',
    misiones: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  };
  document.querySelectorAll<HTMLElement>('.mi[data-ic]').forEach(el => {
    const k = el.dataset.ic!;
    const art = UI_ART['menu-' + k] || (k === 'coleccion' ? BULB_ART.calida : k === 'inicio' ? UI_ART['ic-ancla'] : '');
    el.innerHTML = art ? `<img src="${art}" alt="">` : `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${MENU_SVG[k] || ''}</svg>`;
  });
  // Logo: la pintura (`logo.webp` en español, `logo-en.webp` en inglés) si existe; si no, el texto con relieve
  // (el relleno degradado sale de data-t). El logo pintado en español nunca se muestra con el juego en inglés.
  const h1 = document.querySelector<HTMLElement>('#menu h1');
  if (h1) {
    const en = lang === 'en', art = en ? UI_ART['logo-en'] : UI_ART.logo;
    h1.classList.toggle('en', en);
    if (art) h1.innerHTML = `<img class="logoimg" src="${art}" alt="${en ? 'Lighthouse in the Storm' : 'Faro en la Tormenta'}" draggable="false">`;
    else {
      if (en) { h1.querySelector('.t1')!.textContent = 'LIGHTHOUSE IN THE'; h1.querySelector('em')!.textContent = 'STORM'; }
      h1.querySelectorAll<HTMLElement>('.t1,em').forEach(el => { el.dataset.t = el.textContent || ''; });
    }
  }
  const chestArt = UI_ART['cofre-faro'] || UI_ART['cofre-dia'];
  if (chestArt) $('chest').querySelector('em')!.innerHTML = `<img src="${chestArt}" alt="">`;
  if (UI_ART.perla) document.documentElement.style.setProperty('--pearl', `url("${UI_ART.perla}")`);
  // Cintas de los títulos: 3 piezas × 6 colores (rib-<color>-l/c/r.webp); el color sale de data-rc de cada <h2>
  if (UI_ART['rib-teal-c']) {
    const root = document.documentElement.style;
    for (const c of ['teal', 'red', 'purple', 'green', 'blue', 'slate'])
      for (const p of ['l', 'c', 'r']) root.setProperty(`--rib-${c}-${p}`, `url("${UI_ART[`rib-${c}-${p}`]}")`);
    document.querySelectorAll('.ov h2').forEach(h => h.classList.add('rib'));
    // El título de la pantalla final cambia de color según el resultado
    const ot = $('overtitle');
    new MutationObserver(() => {
      const x = (ot.textContent || '').toUpperCase();
      ot.dataset.rc = /SUPERAD|CUMPLIDA|CLEARED|ACCOMPLISHED|PASSED/.test(x) ? 'green' : /TERMINADO|OVER/.test(x) ? 'blue' : 'red';
    }).observe(ot, { childList: true, characterData: true, subtree: true });
  }
}
function fitTiles() { document.querySelectorAll<HTMLElement>('.mtile > span:first-of-type').forEach(sp => sp.classList.toggle('long', (sp.textContent || '').length > 10)); }
function translateDom() {
  if (lang === 'es') { fitTiles(); return; }
  document.title = t('Faro en la Tormenta');
  const walk = (n: Node) => {
    if (n.nodeType === 3) { const v = n.nodeValue!.trim(); if (v) { const tr = t(v); if (tr !== v) n.nodeValue = n.nodeValue!.replace(v, tr); } }
    else n.childNodes.forEach(walk);
  };
  walk(document.body);
  fitTiles();
  document.querySelectorAll<HTMLInputElement>('[placeholder]').forEach(el => { el.placeholder = t(el.placeholder); });
  // El título del menú lo arma decorateUi() (logo pintado o texto), también en inglés
}

/** Zona de la tarjeta de jefe en curso (el Capitán es la del Asedio); sin tarjeta para el mega barco. */
const cardZone = () => g?.boss?.type === 'captain' ? 'asedio' : g?.boss?.type === 'mega' ? 'mega' : g?.boss?.type === 'boss' ? runZone.id : null;
/** Retrato de respaldo mientras no haya escenas pintadas (hoy solo el mega barco). */
const cardFb = (z: string) => z === 'mega' ? BEST_ART.mega || null : null;
/** En la Costa el escenario de la tarjeta es la muralla; el jefe sigue siendo el de su mundo. */
const cardBg = () => runMode === 'costa' && (g?.boss?.type === 'boss' || g?.boss?.type === 'mega') ? 'costa' : undefined;
function vibrate(ms: number) { try { navigator.vibrate?.(ms); } catch { /* sin vibración */ } }
function audio() { initAudio(); startMusic(); }

function banner(text: string, dur = 1.5) {
  const [head, ...rest] = text.split('\n');
  const b = $('banner');
  b.innerHTML = emo(esc(head)) + (rest.length ? '<small>' + emo(esc(rest.join(' '))) + '</small>' : '');
  b.classList.add('on');
  bannerT = dur;
}

function toast(title: string, sub: string) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = emo(esc(title)) + '<small>' + esc(sub) + '</small>';
  const box = $('toasts');
  box.appendChild(t);
  while (box.children.length > 3) box.firstElementChild!.remove();
  setTimeout(() => t.remove(), 3200);
}

function achievements() {
  for (const a of checkAchievements(save)) { toast('🏆 ' + L('¡Logro completado!', 'Achievement unlocked!'), a.name + ' · ' + L('reclámalo en Logros', 'claim it in Achievements')); sfx.ach(); }
  persist(save); arsBadge();
}

function markSeen(id: string) {
  save.seen = save.seen || [];
  if (!save.seen.includes(id)) { save.seen.push(id); persist(save); }
}

function onEvent(e: GEvent, d?: number) {
  switch (e) {
    case 'shot': sfx.shot(); break;
    case 'crit': sfx.crit(); break;
    case 'kill': sfx.kill(); break;
    case 'hurt': sfx.hurt(); vibrate(15); break;
    case 'wave': if (g && !g.daily && !g.continued && d && recordFrom > 0 && d === recordFrom + 1) { setTimeout(() => { banner(t('¡NUEVO RÉCORD!')); sfx.ach(); vibrate(60); }, 1300); }
      banner(t('OLEADA') + ' ' + (g?.level ? g.shownWave + '/' + g.level.waves : d) + (g?.mod ? '\n' + g.mod.name : '')); sfx.wave(); tutorialFor(d || 0); if (guideStep >= 1 && (d || 0) >= 4) guideEnd(true); break;
    case 'win': startEnding(true); break;
    case 'boss': sfx.boss(); vibrate(150); if (g?.epicHere && runMode !== 'costa') banner('⚠ ' + runZone.boss, 2.2); if (g?.boss?.type === 'captain') markSeen('captain'); break;
    case 'bossdown': if (lastCardZone) showBossCard(lastCardZone, 'derrota', cardFb(lastCardZone), 2.8, cardBg()); banner(t('¡JEFE DERROTADO!')); sfx.bossdown(); vibrate(80); break;
    case 'flash': sfx.flash(); vibrate(40); flashLearned(); { if (guideStep === 1) guideGo(3); else guideNext(2); } break;
    case 'buy': sfx.buy(); break;
    case 'early': sfx.coin(); sfx.wave(); vibrate(40); break;
    case 'fleet': sfx.wave(); banner(t('¡Llega el buque de guerra!'), 1.6); break;
    case 'volley': sfx.boom(); vibrate(70); break;
    case 'zarpa': sfx.megahorn(); banner(t('¡Zarpamos! Lleva el barco al faro y vuelve'), 2); break;
    case 'rock': sfx.shiphit(); vibrate(60); break;
    case 'galeon': sfx.megahorn(); vibrate(200); markSeen('captain'); break;
    case 'galfire': sfx.megashot(1); vibrate(30); break;
    case 'turn': sfx.wave(); vibrate(40); break;
    case 'supply': sfx.coin(); sfx.ach(); vibrate(50); break;
    case 'arrive': sfx.ach(); vibrate(60); banner(t('¡Llegamos al muelle!'), 1.8); break;
    case 'blind': sfx.flash(); break;
    case 'thunder': sfx.thunder(); break;
    case 'boom': sfx.boom(); vibrate(90); break;
    case 'enrage': sfx.enrage(); banner(L('¡' + bossName() + ' FURIOSO!', bossName() + ' ENRAGED!')); vibrate(200); break;
    case 'delivery':
      if ((d || 0) < 0) { toast('⚓ ' + t('Se acerca un barco'), t('Protégelo hasta que descargue')); sfx.wave(); }
      else { toast('📦 ' + L(`Entrega ${d}/${MODE_RULES.escolta.total}`, `Delivery ${d}/${MODE_RULES.escolta.total}`), t('Comida y suministros para el faro')); sfx.coin(); vibrate(40); }
      break;
    case 'sunk': sfx.boom(); vibrate(250); break;
    case 'pickup': sfx.card(); vibrate(20); break;
    case 'cannon': sfx.slam(); break;
    case 'megahorn': markSeen('mega'); sfx.megahorn(); vibrate(200); break;
    case 'caphorn': sfx.megahorn(); vibrate(120); break;
    case 'escape': sfx.warn(); vibrate(60); break;
    case 'visit': sfx.warn(); vibrate(120); banner(L(d && d > 1 ? '¡TENTÁCULOS DEL ABISMO!' : '¡UN TENTÁCULO DEL ABISMO!', d && d > 1 ? 'TENTACLES FROM THE DEEP!' : 'A TENTACLE FROM THE DEEP!'), 2); break;
    case 'tide': toast((d && d > 0 ? '🌊 ' : '🌤 ') + L(d && d > 0 ? 'El mar se agita' : 'El mar se calma', d && d > 0 ? 'The sea churns' : 'The sea calms'), L(d && d > 0 ? 'Las criaturas vienen más fuertes' : 'Respiras: criaturas algo más débiles', d && d > 0 ? 'Creatures come back stronger' : 'A breather: creatures a bit weaker')); break;
    case 'shiphit': sfx.shiphit(); break;
    case 'wreck': sfx.wreck(d || 0); vibrate(d ? 220 : 60); break;
    case 'megaturn': sfx.megaturn(); vibrate(40); break;
    case 'megashot': sfx.megashot(d || 0); vibrate(18); break;
    case 'megabreak': sfx.megabreak(); vibrate(35); break;
    case 'megaflee': sfx.megaflee(); vibrate(80); break;
    case 'megasunk': sfx.megasunk(); vibrate(260); break;
    case 'epic': {
      const m = (d || 0) % 10;
      sfx.epic(d || 0); vibrate(m === 0 || m === 5 ? 260 : m === 3 ? 200 : m === 2 ? 150 : 30);
      if (m === 0) markSeen('epic-' + EPIC_KINDS[Math.floor((d || 0) / 10)]);
      break;
    }
    case 'elite': sfx.elite(); break;
    case 'harpoon': sfx.harpoon(); break;
    case 'net': sfx.net(); break;
    case 'slam': sfx.slam(); break;
    case 'zap': sfx.zap(); vibrate(25); break;
    case 'charge': sfx.charge(); break;
    case 'bite': sfx.bite(); break;
    case 'tap': sfx.tap(); vibrate(8); guideNext(1); break;
    case 'combo': sfx.coin(); vibrate(20); break;
    case 'reveal': {
      const ups = DEFS.filter(x => x.at === d && g && !g.lv[x.id]);
      ups.forEach(x => freshUps.add(x.id));
      const newTab = ups.some(x => DEFS.filter(y => y.tab === x.tab).every(y => y.at >= (d || 0)));
      setTimeout(() => {
        toast('🆕 ' + (ups.length > 1 ? t('NUEVAS MEJORAS') : t('NUEVA MEJORA')), ups.length === 1 && HINTS[ups[0].id] ? ups[0].name + ': ' + t(HINTS[ups[0].id]) : ups.map(x => x.name).join(' · '));
        sfx.card();
        if (newTab) $('dock').classList.remove('closed');
        showFreshUp(ups);
      }, 1500);
      break;
    }
    case 'tapmiss':
      sfx.tapmiss();
      if (guideStep === 1) $('coachtext').textContent = L('Casi. Toca directamente una criatura cuando se acerque.', 'Almost! Tap directly on a creature as it approaches.');
      break;
    case 'heal': sfx.heal(); break;
    case 'crack': sfx.crack(); vibrate(30); break;
    case 'fire': sfx.fire(); break;
    case 'poison': sfx.poison(); break;
    case 'newtype': newCreature(d || 0); break;
    case 'frostwarn': sfx.warn(); $('frostw').style.display = 'block'; break;
    case 'frost': sfx.frost(); $('frostw').style.display = 'none'; vibrate(60); break;
    case 'erupt': sfx.erupt(); vibrate(30); break;
    case 'revive': sfx.revive(); banner(t('¡SEGUNDA LLAMA!')); vibrate(200); break;
    case 'cards': showCards(); break;
    case 'tvcards': showTvCards(); break;
    case 'tvroute': showTvRoute(); break;
    case 'tvsplit': sfx.warn(); vibrate(30); break;
    case 'tvfork': { const k = TV_FORK.kinds[d || 0]; sfx.card(); toast(TV_FORK.icon[k] + ' ' + forkName(k), FORK_INFO[k]()); ev('tv_fork', { k }); break; }
    case 'tvstorm': sfx.warn(); vibrate(80); banner('⛈️ ' + t('¡Ruta de tormenta!') + '\n' + L('×2 madera · reliquia rara o mejor', '×2 wood · rare relic or better'), 2.2); break;
    case 'cratelost': sfx.crack(); vibrate(40); break;
    case 'crate': sfx.heal(); break;
    case 'shieldblock': sfx.frost(); vibrate(30); break;
    case 'over': {
      const run = g;
      if (!(run?.canContinue && offerContinue(go => { if (g !== run) return; if (go) run.secondChance(); else startEnding(false); }))) startEnding(false);
      break;
    }
  }
}

/* ---------- Partida ---------- */
/** Nivel de la campaña que se juega (null = infinito o desafío) y modo de juego. */
let runLevel: { zi: number; n: number } | null = null;
let runMode: Mode = 'campaign';
let runTrial: { id: string; tier: number } | null = null;
const bossName = () => (g?.boss?.type === 'captain' ? t('CAPITÁN PIRATA') + (g.boss.cap ? ' · ' + g.capLabel(g.boss) : '') : g?.boss?.type === 'mega' ? t('MEGA BARCO PIRATA') + ' · ' + g.megaLabel(g.boss) : g?.boss?.kr ? runZone.boss + ' · ' + g.krakenLabel(g.boss) : runZone.boss);
/** Un modo está abierto si se superó su nivel de campaña. */
const modeOpen = (id: keyof typeof MODE_RULES) => { if (UNLOCK_ALL) return true; const [zi, n] = MODE_RULES[id].unlock.split('-').map(Number); return starsOf(save, zi, n) > 0; };
/** Con todo desbloqueado, las ranuras del Arsenal están todas abiertas (farero como si fuera nivel 99). */
const farero = () => UNLOCK_ALL ? 99 : levelOf(save.xp || 0).lv;
const runGear = () => UNLOCK_ALL ? loadoutOf(save.gear, 99) : undefined;
const lvName = (zi: number, n: number) => `${zi + 1}-${n}`;

/** Mundo elegido para la Costa (cada mundo trae su jefe épico frente a la muralla). */
let costaZi = 0, tvZi = 0;
/** Travesía: una ruta por ciudad (el puerto de cada mundo). */
const TV_PORTS = [['Puerto Viejo', 'Old Harbor'], ['Cayo Coral', 'Coral Key'], ['Puerto Escarcha', 'Frost Harbor'], ['Puerto Ceniza', 'Ash Harbor'], ['Muelle Sombrío', 'Gloom Pier']];
const tvPort = (zi: number) => L(TV_PORTS[zi][0], TV_PORTS[zi][1]);
function tvOpen(zi: number) { return UNLOCK_ALL || zi === 0 ? modeOpen('travesia') : modeOpen('travesia') && levelUnlocked(save, zi, 1); }
/** Récord de la Costa por mundo: 'costa' (Bahía) y 'costa-1'…'costa-4'. */
const costaKey = (zi: number) => (zi ? 'costa-' + zi : 'costa');
/** Un mundo de la Costa se abre al ganar la Costa del mundo anterior y llegar a ese mundo en la campaña. */
function costaOpen(zi: number) { return UNLOCK_ALL || zi === 0 ? modeOpen('costa') : !!save.modes?.[costaKey(zi - 1)]?.stars && levelUnlocked(save, zi, 1); }
let runT0 = 0;
/** Cacería semanal: la partida que empieza es una caza (ver «Cacería semanal» al final). */
let runHunt = false, huntCache: { wk: string; rows: HuntRow[]; at: number } | null = null, huntTab = 0;
/* ---------- Aceite del faro ---------- */
const DEV = !JEST && location.hash.includes('dev');
let oilPaid = false;
const oilS = () => oilTick(save.oil ||= freshOil(Date.now()), Date.now());
/** Sin gasto: las primeras partidas (tutorial) y el modo #dev. */
const oilFree = () => !OIL_ON || DEV || isClub() || (save.runs || 0) < OIL_FREE_RUNS;
const mmss = (ms: number) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function oilChip() {
  const el = document.getElementById('oilchip'); if (!el) return;
  const o = oilS(), nx = oilNext(o, Date.now());
  el.querySelector('b')!.textContent = String(o.n);
  el.querySelector('small')!.textContent = nx ? mmss(nx) : '';
  el.classList.toggle('low', o.n < 1);
}
function buildOil(empty = false) {
  const o = oilS(), nx = oilNext(o, Date.now()), price = oilBuyPrice(o, today());
  $('oilbody').innerHTML = `<div class="oilbig">🪔 ${o.n}<small> / ${OIL_MAX}</small></div>
    <div class="oilbar"><i style="width:${Math.min(100, o.n / OIL_MAX * 100)}%"></i></div>
    <p>${empty ? '<b>' + t('Se acabó el aceite del faro.') + '</b> ' : ''}${nx ? L(`Próximo aceite en <b>${mmss(nx)}</b>`, `Next oil in <b>${mmss(nx)}</b>`) : t('El faro está lleno de aceite.')}</p>
    <p>${L(`Cada partida gasta 1. Se recarga 1 cada ${OIL_EVERY} min hasta ${OIL_MAX}.`, `Each run uses 1. It refills 1 every ${OIL_EVERY} min up to ${OIL_MAX}.`)}</p>
    <ul><li>✅ ${L(`Cada misión diaria: +${OIL_REWARD.mission}`, `Each daily mission: +${OIL_REWARD.mission}`)}</li><li>🎁 ${L(`Cofre del día: +${OIL_REWARD.dailyChest} · Premio diario: +${OIL_REWARD.streak}`, `Daily chest: +${OIL_REWARD.dailyChest} · Daily reward: +${OIL_REWARD.streak}`)}</li><li>🗓 ${t('Desafío diario y Cacería: no gastan aceite')}</li></ul>`;
  const b = $('oilbuy') as HTMLButtonElement;
  b.innerHTML = L(`+${OIL_PACK} ACEITE`, `+${OIL_PACK} OIL`) + `<small>${price} ${t('coral')}</small>`;
  b.disabled = save.coral < price;
  const real = $('oilreal') as HTMLButtonElement;
  real.hidden = !OIL_REAL_SHOP && !JEST;
  if (JEST) real.textContent = L('TIENDA · ACEITE A TOPE', 'STORE · REFILL OIL');
}
function openOil(empty = false) { open('oil'); buildOil(empty); }
$('oilreal').addEventListener('click', () => { if (JEST) openShop(); });
$('oilbuy').addEventListener('click', () => {
  const o = oilS(), price = oilBuyPrice(o, today());
  if (save.coral < price) return;
  save.coral -= price; oilBuy(o, today()); persist(save); sfx.buy(); vibrate(20);
  ev('oil_buy', { price, n: o.n });
  buildOil();
});
window.setInterval(() => { if ($('oil').classList.contains('on')) buildOil(); if ($('menu').classList.contains('on')) oilChip(); }, 1000);

function start(daily = false, level: { zi: number; n: number } | null = null, mode: Mode = level ? 'campaign' : 'endless') {
  stopHold();
  // Aceite del faro: cada partida gasta 1 (libres el desafío diario, la Cacería y las primeras partidas)
  oilPaid = false;
  if (!daily && !(runHunt && level?.n === LEVELS_PER_WORLD) && !oilFree()) {
    if (!oilSpend(oilS(), Date.now())) { runHunt = false; runTrial = mode === 'prueba' ? runTrial : null; openOil(true); return; }
    oilPaid = true; persist(save);
  }
  endT = -1; view.dim = view.death = view.win = 0; $('app').classList.remove('ending');
  runLevel = daily ? null : level;
  runMode = daily ? 'endless' : mode;
  runT0 = Date.now();
  ev('run_start', { mode: runMode, level: level ? lvName(level.zi, level.n) : '', daily, runs: save.runs });
  audio();
  hideAll();
  paused = false; $('pause').textContent = 'II';
  resize();
  comboShown = 0; $('combo').classList.remove('on'); $('tvxp').classList.remove('on');
  freshUps.clear(); tab = 0;
  if (daily) {
    if (save.challenge?.date === today()) return showMenu();
    runZone = challengeZone();
    save.challenge = { date: today(), score: 0, wave: 0, zone: runZone.id };
    persist(save);
    g = new Game(save, runZone, onEvent, spawnR, { daily: true, seed: challengeSeed() });
    recordFrom = 0;
  } else if (level) {
    recordFrom = 0;
    // Cacería semanal: gasta un intento del día (si no quedan, vuelve a su pantalla)
    const hunting = runHunt && level.n === LEVELS_PER_WORLD;
    if (hunting) {
      const h = huntS();
      if (!triesLeft(h, today())) { runHunt = false; return openHunt(); }
      useTry(h, today()); persist(save);
      ev('hunt_start', { boss: level.zi, wk: h.wk, tries: triesLeft(h, today()) });
    }
    runZone = ZONES[level.zi];
    g = new Game(save, runZone, onEvent, spawnR, { level, gear: runGear(), hunt: hunting });
    if (hunting) { setTimeout(() => banner('🎯 ' + t('CACERÍA') + ' · ' + huntName(level.zi).toUpperCase() + '\n' + L('Compra mejoras: tienes 4 minutos desde que aparece', 'Buy upgrades: you get 4 minutes once it appears'), 2.6), 300); }
    else {
    // Mejoras nuevas que trae este nivel
    const run = g;
    const ups = DEFS.filter(x => x.at === g!.level!.g && g!.level!.g > 1);
    ups.forEach(x => freshUps.add(x.id));
    setTimeout(() => {
      if (g !== run || g.over) return;
      banner(t('NIVEL') + ' ' + lvName(level.zi, level.n) + '\n' + (level.n === LEVELS_PER_WORLD ? t('¡JEFE!') : L(`${g?.level?.waves} oleadas`, `${g?.level?.waves} waves`)));
      if (ups.length) { toast('🆕 ' + (ups.length > 1 ? t('NUEVAS MEJORAS') : t('NUEVA MEJORA')), ups.map(x => x.name).join(' · ')); sfx.card(); setTimeout(() => { if (g === run && !g.over && !g.buys) showFreshUp(ups); }, 700); }
    }, 300);
    }
  } else if (mode === 'prueba' && runTrial) {
    recordFrom = 0;
    const f = faroDef(runTrial.id)!, sp = trialSpec(f, runTrial.tier);
    runZone = ZONES[sp.zi];
    g = new Game(save, runZone, onEvent, spawnR, { trial: runTrial, gear: runGear() });
    const nm = SKINS.find(s => s.id === runTrial!.id)!.name;
    setTimeout(() => banner('🗼 ' + L('PRUEBA', 'TRIAL') + ' · ' + nm.toUpperCase() + '\n' + L(`Hunde ${sp.n} ${tName(sp.type)}`, `Sink ${sp.n} ${tName(sp.type)}`), 2.6), 300);
  } else if (mode !== 'endless' && mode !== 'campaign') {
    recordFrom = 0;
    runZone = ZONES[mode === 'costa' ? costaZi : mode === 'travesia' ? tvZi : 0];
    g = new Game(save, runZone, onEvent, spawnR, { mode, gear: runGear() });
    g.viewHalf = viewHalf;
    const info = MODES.find(m => m.id === mode)!;
    setTimeout(() => banner(info.icon + ' ' + info.name.toUpperCase() + (mode === 'costa' && costaZi ? ' · ' + runZone.name.toUpperCase() : mode === 'travesia' ? ' · ' + tvPort(tvZi).toUpperCase() : '') + '\n' + (mode === 'aguante' ? t('Sin tienda: aguanta todo lo que puedas') : mode === 'travesia' ? t('Mueve el barco con el dedo abajo · esquiva y recoge lo que flota') : mode === 'escolta' ? t('Protege los barcos de suministros') : mode === 'costa' ? t('Arma tu muralla y resiste 15 oleadas') : t('Resiste 12 oleadas')), 2.4), 300);
  } else {
    recordFrom = save.zoneBest[zone().id] || 0;
    runZone = zone();
    g = new Game(save, runZone, onEvent, spawnR, { gear: runGear() });
  }
  beginSetup(g);
  // Arsenal: la provisión puesta se gasta al empezar
  if (g.gear.prov && save.gear && !g.daily) {
    const pv = g.gear.prov;
    save.gear.prov[pv] = Math.max(0, (save.gear.prov[pv] || 0) - 1);
    if (!save.gear.prov[pv]) save.gear.use = null;
    persist(save);
    const d = gearDef(pv)!;
    setTimeout(() => toast(d.icon + ' ' + d.name, d.desc), 900);
  }
  // En Aguante y Travesía no hay tienda
  $('bar').style.display = g.mode === 'aguante' || g.mode === 'travesia' ? 'none' : '';
  for (const id of ['flash', 'aim', 'taps']) $(id).style.display = '';
  $('volley').classList.toggle('on', g.mode === 'costa' || g.mode === 'travesia');
  $('floaters').classList.toggle('tv', g.mode === 'travesia'); // las herramientas suben a una segunda fila: la Andanada del barco ocupa su sitio
  joyId = -1; $('joy').classList.remove('on');
  if (g.tv) { g.tvHalf = () => { const k = Math.min(vw, vh) / 400; return [vw / 2 / k, vh / 2 / k]; }; }
  setupTools(); volleyArm = false; $('volley').classList.remove('arm');
  $('frostw').style.display = 'none';
  $('aim').querySelector('span')!.textContent = AIMS[0].name;
  tab = g.mode === 'costa' ? 3 : 0;
  $('dock').classList.remove('closed');
  setMusicPaused(false); playMusic(gameMusic(null), 1);
  introT = 0; introWave = -1; apuroWave = -1; camFocus.x = camFocus.y = 0; camFocus.z = 1; stage.classList.remove('cine');
  updatePanel(); updateHud();
  guideBegin();
}

/* ---------- Final de la partida: animación antes de la pantalla de resultados ---------- */
/** Segundos desde que terminó la partida (-1 = sin animación en curso), si se ganó y cuántas explosiones van. */
let endT = -1, endWin = false, endBlasts = 0;
const END_LOSE = 2.6, END_WIN = 1.1, BLASTS = [0, 0.28, 0.55, 0.85, 1.15];
function startEnding(win: boolean) {
  stopHold();
  if (!g || g.quit || reduceMotion()) { endRun(); return; }
  endT = 0; endWin = win; endBlasts = 0;
  if (!win) $('app').classList.add('ending');
  hideTools(); $('volley').classList.remove('on'); $('flash').style.display = 'none'; $('aim').style.display = 'none';
  if (!win) { sfx.lightout(); musicSilence(); }
}
/** Avanza la animación final; al terminar muestra los resultados. */
function tickEnding(dt: number) {
  if (!g || endT < 0) return;
  endT += dt;
  g.tickFx(dt);
  if (endWin) {
    view.win = endT / END_WIN;
    if (endT >= END_WIN) { endT = -1; view.win = 0; endRun(); }
    return;
  }
  while (endBlasts < BLASTS.length && endT >= BLASTS[endBlasts]) { g.deathBlast(endBlasts); sfx.boom(); vibrate(endBlasts ? 70 : 180); endBlasts++; }
  view.dim = Math.min(1, endT / 1.3);
  view.death = Math.max(0, Math.min(1, (endT - 0.9) / 1.5));
  if (endT >= END_LOSE) { endT = -1; endRun(); }
}
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Casi lo logras (Travesía): la ruta de ida y vuelta con hasta dónde llegaste y tu récord. */
function tvRoute(val: number, best: number) {
  const b = best > val ? `<span class="bt" style="left:${best}%">${L('récord', 'best')} ${best}%</span>` : '';
  return `<div class="tvroute"><span class="lb" style="left:0">⚓</span><span class="lb" style="left:50%;transform:translateX(-50%)">🗼</span><span class="lb" style="right:0">⚓</span>` +
    `<div class="ln"><i style="width:${val}%"></i></div><span class="pt" style="left:${val}%">⛵</span>${b}</div>`;
}
/** «¿Qué pasó?»: quién te hizo más daño (con su debilidad del Bestiario) y, si sobraron, las perlas sin gastar. */
function loseWhy(g: Game) {
  const tot = Object.values(g.dmgBy).reduce((a, b) => a + b, 0);
  const top = Object.entries(g.dmgBy).sort((a, b) => b[1] - a[1])[0];
  const lines: string[] = [];
  const b = top && BEASTS.find(x => x.id === top[0] && x.name);
  if (b && tot > 0 && top[1] / tot >= 0.3) {
    lines.push(L(`Te hizo más daño: <b>${esc(L(...b.name!))}</b> (${Math.round(top[1] / tot * 100)} %)`, `Most damage came from: <b>${esc(L(...b.name!))}</b> (${Math.round(top[1] / tot * 100)}%)`));
    lines.push(`<i>${esc(L(...b.weak))}</i>`);
  }
  if (g.mode !== 'aguante' && g.mode !== 'travesia' && g.pearls >= 40) lines.push(L(`Terminaste con <b>${Math.round(g.pearls)}</b> perlas sin gastar: compra mejoras antes de que llegue la oleada.`, `You ended with <b>${Math.round(g.pearls)}</b> unspent pearls: buy upgrades before the wave arrives.`));
  if (!lines.length) return '';
  return `<div class="whylost"><b>${L('¿Qué pasó?', 'What happened?')}</b>${lines.map(x => `<div>${x}</div>`).join('')}</div>`;
}
function endRun() {
  cloudSoon();
  guideStep = -1; $('coach').classList.remove('on'); document.querySelectorAll('.coachhi').forEach(e => e.classList.remove('coachhi')); guideLocks();
  stopHold();
  if (!g) return;
  // Partida continuada en la tienda: récords, ranking, gremio y bandos cuentan solo lo logrado antes de continuar
  const fair = { wave: g.clean?.wave ?? g.wave, shown: g.clean?.shown ?? g.shownWave, kills: g.clean?.kills ?? g.killsBy, won: g.won && !g.continued };
  const z = runZone, zi = ZONES.indexOf(z);
  const nextWasOpen = zi + 1 < ZONES.length && zoneUnlocked(save, zi + 1);
  const endless = !g.daily && !g.level;
  const prevBest = endless ? save.zoneBest[z.id] || 0 : 0;
  const S = save.stats;
  save.coral += g.earned;
  const clubCoral = isClub() ? Math.round(g.earned * CLUB.coralK) : 0;
  save.coral += clubCoral;
  // Gremio: coral extra según su nivel y puntos para el cofre semanal (las oleadas que aguantaste)
  const gRun = guildRun(g.level ? fair.shown : fair.wave, fair.won, g.earned);
  // Astillero: la madera del viaje (y el extra del Comerciante) queda para mejorar el barco
  let yardWood = 0;
  if (g.mode === 'travesia' && !g.daily) {
    save.yard = save.yard || emptyYard();
    yardWood = Math.round(g.wood * g.yb.loot);
    save.yard.wood += yardWood;
    if (g.yb.loot > 1) save.coral += Math.round(g.earned * (g.yb.loot - 1));
  }
  if (endless) save.zoneBest[z.id] = Math.max(prevBest, fair.wave);
  // Ranking semanal: la mejor oleada del Infinito de esta semana (cambia el lunes 00:00 UTC)
  if (endless) { const wk = weekId(); if (save.week?.id !== wk) save.week = { id: wk, best: 0 }; save.week.best = Math.max(save.week.best, fair.wave); }
  // Campaña: estrellas y coral por superar el nivel
  let lvBonus = 0, stars = 0, prevStars = 0, firstClear = false;
  // Cacería semanal: puntaje, mejor de la semana y envío al ranking
  let huntPts = -1, huntNew = false;
  if (g.hunt) {
    const h = huntS();
    huntPts = huntScore(g.hunt, g.won); huntNew = huntPts > h.best; h.best = Math.max(h.best, huntPts);
    ev('hunt_end', { boss: g.zoneIndex, pts: huntPts, won: g.won, t: Math.round(g.hunt.t), timeout: g.hunt.timeout, quit: !!g.quit });
  }
  if (g.level && !g.trial && !g.hunt) {
    const key = g.level.zi + '-' + g.level.n;
    prevStars = save.camp![key] || 0;
    if (g.won) {
      stars = starsFor(Math.max(0, g.hp) / g.st.hp);
      firstClear = !prevStars;
      if (firstClear) lvBonus += Math.round(levelClearCoral(g.level.g) * z.reward);
      noteStars(save, key, stars, g.continued);
      if (stars > prevStars) { lvBonus += 5 * (stars - prevStars); save.camp![key] = stars; }
      save.coral += lvBonus;
    }
  }
  if (g.mode === 'campaign' && !g.hunt && !g.won && g.level) {
    ev('coral_compare', { level: lvName(g.level.zi, g.level.n), paid: g.earned, visible: g.visibleWaveCoral, quit: !!g.quit });
  }
  ev('run_end', { mode: g.mode, level: g.level ? lvName(g.level.zi, g.level.n) : '', won: g.won, wave: g.wave, stars, dur: Math.round((Date.now() - runT0) / 1000), quit: !!g.quit, runs: save.runs + 1 });
  if (firstClear && g.level) ev('level_clear', { level: lvName(g.level.zi, g.level.n), runs: save.runs + 1 });
  save.runs++;
  S.runs++; S.kills += g.kills; S.bosses += g.bosses; S.elites += g.elites; S.puffers += g.puffers;
  S.crits += g.crits; S.cards += g.cards; S.flashes += g.flashes; S.time += g.t;
  S.bestWave = Math.max(S.bestWave, endless ? fair.wave : 0);
  if (endless && g.wave > 10 && g.hpLost10 === 0) S.noScratch10 = true;
  if (g.allTurrets) S.allTurrets = true;
  track(save, 'kills', g.kills); track(save, 'boss', g.bosses); track(save, 'buys', g.buys);
  track(save, 'crits', g.crits); track(save, 'flash', g.flashes); track(save, 'runs', 1);
  track(save, 'wave', g.wave, true);
  if (g.daily && save.challenge) {
    save.challenge.score = g.score; save.challenge.wave = g.wave;
    S.dailyDone++;
  }
  // Colección: bajas por tipo, elementos encontrados y la prueba del faro
  S.by = S.by || {};
  for (const [k, v] of Object.entries(g.killsBy)) S.by[k] = (S.by[k] || 0) + v;
  if (g.drops.length) addElems(save.coll!, g.drops);
  let trialWon = false, trialNew = false;
  if (g.trial && g.won) { trialWon = true; trialNew = winTrial(save.coll!, g.trial.id, g.trial.tier); }
  // Arsenal: cada modo fabrica su tipo de equipo; el jefe de cada mundo suelta su reliquia legendaria
  let drops: Drop[] = [];
  if (!g.daily && save.gear) drops = gearRewards(save.gear, {
    mode: g.mode, won: g.won, wave: g.wave, progress: g.missionProgress, deliveries: g.deliveries, chests: g.chests, delivK: g.yb.delivK, storm: g.tvStorm,
    boss: g.level && g.level.boss && !g.hunt ? g.level.zi : undefined, firstBoss: firstClear,
  });
  let frag = 0;
  if (!g.daily && g.mode === 'endless' && save.gear) { frag = fragReward(g.wave); save.gear.frag = (save.gear.frag || 0) + frag; }
  persist(save);
  if (g.won) { sfx.bossdown(); vibrate(80); } else sfx.over();
  setMusicPaused(false);
  playJingle(g.won ? 'victoria' : 'derrota');
  $('flash').style.display = 'none';
  $('aim').style.display = 'none';
  $('taps').style.display = 'none';
  $('volley').classList.remove('on'); hideTools(); $('cnext').classList.remove('on'); $('trialhud').classList.remove('on'); $('tvxp').classList.remove('on');
  $('frostw').style.display = 'none';
  let html: string;
  $('next').style.display = 'none';
  $('again').textContent = t('OTRA VEZ');
  if (g.trial) {
    const T = g.trial, nm = SKINS.find(s => s.id === T.id)!.name, cr = tName(T.type);
    if (g.won) {
      $('overtitle').textContent = t('¡PRUEBA SUPERADA!');
      html = `🗼 ${esc(nm)} · ${L('nivel', 'level')} ${T.tier}` + (trialNew ? L(`<br><b style="color:#ffe27a">${T.tier === 1 ? '¡Conseguiste este faro!' : '¡Tu faro subió al nivel ' + T.tier + '!'}</b>`, `<br><b style="color:#ffe27a">${T.tier === 1 ? 'You earned this lighthouse!' : 'Your lighthouse reached level ' + T.tier + '!'}</b>`) : '') +
        L('<br><small>Equípalo en COLECCIÓN</small>', '<br><small>Equip it in COLLECTION</small>');
      $('again').textContent = T.tier < 3 ? t('SIGUIENTE PRUEBA') : t('REPETIR');
      if (T.tier < 3) runTrial = { id: T.id, tier: T.tier + 1 };
    } else {
      $('overtitle').textContent = T.failed ? t('NO CUMPLISTE LA META') : t('EL FARO SE APAGÓ');
      html = `🗼 ${esc(nm)} · ${L('nivel', 'level')} ${T.tier}<br>` + L(`${esc(cr)}: <b>${T.kills}/${T.n}</b>`, `${esc(cr)}: <b>${T.kills}/${T.n}</b>`) +
        (T.hpMin ? L(` · vida mínima ${Math.round(T.hpMin * 100)}%`, ` · min health ${Math.round(T.hpMin * 100)}%`) : '');
      $('again').textContent = t('REINTENTAR');
    }
  } else if (g.mode !== 'campaign' && g.mode !== 'endless') {
    const m = g.mode, info = MODES.find(x => x.id === m)!;
    save.modes = save.modes || {};
    const mk = m === 'costa' ? costaKey(g.zoneIndex) : m;
    const rec = save.modes[mk] || { best: 0, stars: 0 };
    const val = m === 'aguante' ? g.wave : m === 'escolta' ? g.deliveries : m === 'travesia' ? Math.floor(g.missionProgress * 100) : g.wave;
    let stars2 = 0;
    if (g.won) stars2 = starsFor(Math.max(0, g.hp) / g.st.hp);
    const better = val > rec.best || stars2 > rec.stars;
    save.modes[mk] = { best: Math.max(rec.best, val), stars: Math.max(rec.stars, stars2) };
    if (g.won && !rec.stars) { lvBonus = 40; save.coral += lvBonus; }
    $('overtitle').textContent = g.won ? t('¡MISIÓN CUMPLIDA!') : m === 'escolta' && g.ship && g.ship.hp <= 0 ? t('¡HUNDIERON EL BARCO!') : m === 'travesia' ? (val >= 85 || (rec.best - val <= 10 && val > 30) ? t('¡CASI LO LOGRAS!') : t('¡HUNDIERON TU BARCO!')) : m === 'costa' ? t('¡LA MURALLA CAYÓ!') : t('EL FARO SE APAGÓ');
    html = (g.won ? `<div class="stars">${'★'.repeat(stars2)}<i>${'★'.repeat(3 - stars2)}</i></div>` : '') + info.icon + ' ' + info.name + ' · ' + (
      m === 'aguante' ? L(`aguantaste <b>${g.wave} oleadas</b>`, `you held <b>${g.wave} waves</b>`)
      : m === 'escolta' ? L(`entregas <b>${g.deliveries}/${MODE_RULES.escolta.total}</b>`, `deliveries <b>${g.deliveries}/${MODE_RULES.escolta.total}</b>`)
      : m === 'travesia' ? (g.won
        ? L(`¡entrega <b>${save.gear?.deliv || 1}</b> completada! · próxima reliquia en ${delivLeft(save.gear?.deliv || 1)}`, `delivery <b>${save.gear?.deliv || 1}</b> done! · next relic in ${delivLeft(save.gear?.deliv || 1)}`)
        : tvRoute(val, rec.best) + L(`recorriste <b>${val}%</b> de la ruta`, `you sailed <b>${val}%</b> of the route`) + (100 - val <= 25 ? L(` · <b style="color:#ffcf5a">¡te faltó ${100 - val}%!</b>`, ` · <b style="color:#ffcf5a">only ${100 - val}% to go!</b>`) : '')) +
        L(`<br>Nivel del viaje <b>${g.tvLv}</b> · ${Object.values(g.tvCards).reduce((a, b) => a + b, 0)} cartas` + (g.cargoOut >= 0 ? ` · cajas al faro <b>${g.cargoOut}/${g.cargoMax}</b>` : '') + (g.cargoBack >= 0 ? ` · al muelle <b>${g.cargoBack}/${g.cargoMax}</b>` : ''),
          `<br>Voyage level <b>${g.tvLv}</b> · ${Object.values(g.tvCards).reduce((a, b) => a + b, 0)} cards` + (g.cargoOut >= 0 ? ` · crates to the lighthouse <b>${g.cargoOut}/${g.cargoMax}</b>` : '') + (g.cargoBack >= 0 ? ` · to the pier <b>${g.cargoBack}/${g.cargoMax}</b>` : '')) +
        (yardWood ? L(` · <b style="color:#e8c48a">+${yardWood} madera</b> para el Astillero`, ` · <b style="color:#e8c48a">+${yardWood} wood</b> for the Shipyard`) : '')
        + (g.tvForks.length ? `<br>${L('Tramos', 'Stretches')}: ${g.tvForks.map(k => TV_FORK.icon[k] + ' ' + esc(forkName(k))).join(' → ')}` : '')
        + (g.tvStorm ? L(`<br>⛈️ <b style="color:#ffcf5a">Volviste por la ruta de tormenta</b>${g.won ? ' · ×2 madera · +1 ✦' : ''}`, `<br>⛈️ <b style="color:#ffcf5a">You took the storm route</b>${g.won ? ' · ×2 wood · +1 ✦' : ''}`) : '')
      : m === 'costa' ? L(`oleada <b>${g.wave}/${MODE_RULES.costa.waves}</b>`, `wave <b>${g.wave}/${MODE_RULES.costa.waves}</b>`)
      : L(`oleada <b>${g.wave}/${MODE_RULES.asedio.waves}</b>`, `wave <b>${g.wave}/${MODE_RULES.asedio.waves}</b>`)) +
      (better && !g.won && rec.best ? L(' <b style="color:#35e0b0">¡nuevo récord!</b>', ' <b style="color:#35e0b0">new best!</b>') : '') +
      (lvBonus ? L(`<br>Premio de la misión: <b style="color:#ffb35c">+${lvBonus} ◆</b>`, `<br>Mission reward: <b style="color:#ffb35c">+${lvBonus} ◆</b>`) : '');
    $('again').textContent = g.won ? t('REPETIR') : t('REINTENTAR');
  } else if (g.hunt && g.level) {
    const H = g.hunt, h = huntS(), left = triesLeft(h, today()), zi2 = g.level.zi;
    $('overtitle').textContent = g.won ? t('¡PRESA CAZADA!') : H.timeout ? t('¡SE ACABÓ EL TIEMPO!') : t('LA PRESA ESCAPÓ');
    html = `🎯 ${esc(huntName(zi2))} · ` + L(`<b style="color:#ffe9a8;font-size:20px">${num(huntPts)}</b> puntos`, `<b style="color:#ffe9a8;font-size:20px">${num(huntPts)}</b> points`) +
      (huntNew ? L(' <b style="color:#35e0b0">¡tu mejor caza de la semana!</b>', ' <b style="color:#35e0b0">your best hunt this week!</b>') : L(`<br>Tu mejor de la semana: ${num(h.best)}`, `<br>Your best this week: ${num(h.best)}`)) +
      (g.won ? L(`<br>Lo hundiste en ${Math.round(H.t)} s`, `<br>You sank it in ${Math.round(H.t)} s`) : '') +
      (huntReady(h).length ? L('<br><b style="color:#ffcf5a">🎁 Tienes premios de la Cacería por cobrar</b>', '<br><b style="color:#ffcf5a">🎁 You have Hunt rewards to claim</b>') : '') +
      L(`<br><small>Intentos que quedan hoy: ${left}/${HUNT_TRIES}</small>`, `<br><small>Tries left today: ${left}/${HUNT_TRIES}</small>`);
    $('again').textContent = left ? L(`CAZAR OTRA VEZ (${left})`, `HUNT AGAIN (${left})`) : t('VER CACERÍA');
    huntSync();
  } else if (g.level && !g.trial) {
    const nm = t('NIVEL') + ' ' + lvName(g.level.zi, g.level.n);
    if (g.won) {
      $('overtitle').textContent = t('¡NIVEL SUPERADO!');
      html = `<div class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>${z.name} · ${nm}` +
        (lvBonus ? L(`<br>Premio del nivel: <b style="color:#ffb35c">+${lvBonus} ◆</b>`, `<br>Level reward: <b style="color:#ffb35c">+${lvBonus} ◆</b>`) : '') +
        (stars < 3 ? L('<br><small>Termina con más vida para ganar más estrellas</small>', '<br><small>Finish with more health to earn more stars</small>') : '');
      const nx = nextLevel(save);
      if (levelUnlocked(save, nx.zi, nx.n) && !(nx.zi === g.level.zi && nx.n === g.level.n)) { $('next').style.display = ''; }
      $('again').textContent = t('REPETIR');
    } else {
      $('overtitle').textContent = t('EL FARO SE APAGÓ');
      html = `${z.name} · ${nm} · ` + L(`oleada <b>${g.shownWave}/${g.level.waves}</b>`, `wave <b>${g.shownWave}/${g.level.waves}</b>`) +
        L('<br><b style="color:#7ff0e0">Usa tu coral en INVESTIGAR para volver más fuerte</b>', '<br><b style="color:#7ff0e0">Spend your coral in RESEARCH to come back stronger</b>');
      $('again').textContent = t('REINTENTAR');
    }
    for (const mi of MODES) { const [mz, mn] = MODE_RULES[mi.id].unlock.split('-').map(Number); if (mz === g.level.zi && mn === g.level.n && firstClear) html += L(`<br><b style="color:#ffe27a">${mi.icon} ¡Nuevo modo: ${esc(mi.name)}!</b>`, `<br><b style="color:#ffe27a">${mi.icon} New mode: ${esc(mi.name)}!</b>`); }
  } else if (g.daily) {
    $('overtitle').textContent = t('DESAFÍO TERMINADO');
    html = L(`${z.name} · oleada <b>${g.wave}</b> · ${g.kills} criaturas<br>Puntuación: <b style="color:#ffd166">${num(g.score)}</b><br>Mañana hay un desafío nuevo.`,
      `${z.name} · wave <b>${g.wave}</b> · ${g.kills} creatures<br>Score: <b style="color:#ffd166">${num(g.score)}</b><br>A new challenge comes tomorrow.`);
  } else {
    $('overtitle').textContent = t('EL FARO SE APAGÓ');
    html = L(`${z.name} · llegaste a la <b>oleada ${g.wave}</b>`, `${z.name} · you reached <b>wave ${g.wave}</b>`) +
      (fair.wave > prevBest ? L(' <b style="color:#35e0b0">¡nuevo récord!</b>', ' <b style="color:#35e0b0">new best!</b>') : L(`<br>Récord: ${prevBest}`, `<br>Best: ${prevBest}`));
  }
  if (endless && !g.continued && g.wave <= prevBest && prevBest - g.wave <= 3)
    html += L(`<br><b style="color:#7ff0e0">¡Te faltaron ${prevBest - g.wave + 1} oleada${prevBest - g.wave ? 's' : ''} para tu récord!</b>`, `<br><b style="color:#7ff0e0">Just ${prevBest - g.wave + 1} more wave${prevBest - g.wave ? 's' : ''} to beat your best!</b>`);
  if (!g.won && g.hp <= 0 && !g.hunt) html += loseWhy(g);
  html += L(`<br>${g.kills} criaturas · ${g.bosses} jefes · ${g.elites} élites · combo máximo ×${g.bestCombo}` +
    `<br>Coral ganado: <b style="color:#ffb35c">+<span id="overcoral">0</span> ◆</b>`,
    `<br>${g.kills} creatures · ${g.bosses} bosses · ${g.elites} elites · best combo ×${g.bestCombo}` +
    `<br>Coral earned: <b style="color:#ffb35c">+<span id="overcoral">0</span> ◆</b>`);
  if (clubCoral) html += `<br>⭐ ${L('Club del Farero', "Keeper's Club")}: +${clubCoral} ◆`;
  // Experiencia del farero y desbloqueos
  // Cacería: la experiencia crece con el puntaje (una caza floja no vale como un nivel 10 completo)
  const xpWave = g.hunt ? Math.ceil(g.wave * Math.max(0.15, Math.min(1, huntPts / 1000))) : g.wave;
  const before = levelOf(save.xp || 0), gained = Math.round(runXp(xpWave, g.kills, g.bosses) * (1 + gRun.xpK));
  save.xp = (save.xp || 0) + gained;
  const after = levelOf(save.xp);
  let lvCoral = 0;
  const unlocked: string[] = [];
  for (let lv = before.lv + 1; lv <= after.lv; lv++) {
    lvCoral += levelCoral(lv);
  }
  save.coral += lvCoral;
  persist(save);
  // Bandos: puntos de guerra, contrato semanal y rango
  const sideId = side().id;
  const wr = g.daily ? null : warRun(g.mode, g.level ? fair.shown : fair.wave, fair.won, Math.max(0, g.hp) / g.st.hp, RIVAL_SHIPS.reduce((n, k) => n + (fair.kills[k] || 0), 0));
  if (wr && sideId) {
    persist(save); warSync();
    html += `<div style="margin-top:8px;font-size:12.5px;color:${SIDES[sideId].col}">${SIDES[sideId].icon} ${esc(sideName(sideId))}: +${wr.pts} ${L('puntos de guerra', 'war points')}` +
      (wr.contract ? ` · 📜 ${L('¡contrato cumplido!', 'contract done!')}` : '') +
      (wr.rank >= 0 ? `<br>⬆ ${L('¡Ascendiste a', 'You rose to')} <b>${esc(rankName(sideId, wr.rank))}</b>${L('!', '!')}` : '') + `</div>`;
  }
  if (save.guild) {
    if (after.lv > before.lv) guildEvent('lv:' + after.lv);
    if (firstClear && g.level && g.level.n === LEVELS_PER_WORLD) guildEvent('boss:' + g.level.zi);
    guildSync();
    html += `<div style="margin-top:8px;font-size:12.5px;color:#e9d5ff">🛡 ${esc(save.guild.name)}: ${gRun.coral ? `+${gRun.coral} ◆ · ` : ''}+${gRun.pts} ${L('puntos para el cofre semanal', 'pts for the weekly chest')}</div>`;
  }
  html += `<div class="xpbox" style="margin:10px auto 0">${L('Farero', 'Keeper')} · <b>${L('Nivel', 'Level')} ${after.lv}</b> · +${gained} XP` +
    `<div class="prog"><div id="overxp" style="width:${after.lv > before.lv ? 0 : (before.rest / before.need) * 100}%"></div></div>` +
    (after.lv > before.lv ? `<div class="unl">⬆ ${L('¡Subiste al nivel', 'Level up!')} ${after.lv}${L('!', '')} +${lvCoral} ◆` +
      (unlocked.length ? `<br>🔓 ${L('Desbloqueaste', 'Unlocked')}: ${unlocked.map(esc).join(', ')}` : '') + '</div>'
    : `<div style="margin-top:6px">${L('Siguiente nivel en', 'Next level in')} ${after.need - after.rest} XP</div>`) + '</div>';
  if (!g.daily && !nextWasOpen && zi + 1 < ZONES.length && zoneUnlocked(save, zi + 1))
    html += L(`<br><br><b style="color:#ffe27a">🗺️ ¡Desbloqueaste ${ZONES[zi + 1].name}!</b>`, `<br><br><b style="color:#ffe27a">🗺️ You unlocked ${ZONES[zi + 1].name}!</b>`);
  const ready = readyMissions(save);
  if (ready) html += L(`<br><br>🎯 ${ready} misión${ready > 1 ? 'es' : ''} lista${ready > 1 ? 's' : ''} para reclamar`, `<br><br>🎯 ${ready} mission${ready > 1 ? 's' : ''} ready to claim`);
  if (drops.length) {
    html += `<div style="margin-top:10px"><b style="color:#7ff0e0">${L('⚔️ Equipo conseguido', '⚔️ Gear earned')}</b></div><div class="drops">` + drops.map(d => {
      const D = gearDef(d.id)!, rc = D.rarity ? RARITY[D.rarity].col : '#7ff0e0';
      return `<span style="--rc:${rc}">${gearIcon(D.id, D.icon, 22)} ${esc(D.name)}${D.kind === 'prov' ? ' ×' + (d.n || 1) : d.isNew ? `<i>${t('¡NUEVO!')}</i>` : ` <i>${L('Nv ', 'Lv ')}${d.lv}</i>`}</span>`;
    }).join('') + `</div><small>${L('Equípalo en ARSENAL', 'Equip it in ARSENAL')}</small>`;
  } else if (!g.daily && !g.hunt && g.mode === 'campaign' && !g.won) html += L('<br><small>¿Atascado? Los modos de juego te dan equipo para el ARSENAL</small>', '<br><small>Stuck? Game modes give you gear for the ARSENAL</small>');
  if (frag > 0) html += `<div style="margin-top:10px"><b style="color:#c084fc">✦ +${frag} ${L('fragmentos', 'shards')}</b> <small>${L('· mejora tu equipo en ARSENAL', '· upgrade your gear in ARSENAL')}</small></div>`;
  if (g.drops.length) {
    const cnt: Record<string, number> = {};
    for (const d of g.drops) cnt[d] = (cnt[d] || 0) + 1;
    html += `<div style="margin-top:10px"><b style="color:#ffe9a8">${L('✦ Elementos encontrados', '✦ Elements found')}</b></div><div class="drops">` +
      Object.entries(cnt).map(([id, n]) => { const d = elemDef(id)!; return `<span style="--rc:${d.col}">${elIcon(id, 20)} ${esc(d.name)} ×${n}</span>`; }).join('') + `</div><small>${L('Fabrica bombillas en COLECCIÓN', 'Craft bulbs in COLLECTION')}</small>`;
  }
  $('overinfo').innerHTML = emo(html);
  setTimeout(() => {
    const oc = document.getElementById('overcoral'); if (oc) countUp(oc, g ? g.earned : 0);
    const ox = document.getElementById('overxp'); if (ox) ox.style.width = (after.rest / after.need) * 100 + '%';
    if (after.lv > before.lv) { sfx.ach(); vibrate(60); }
  }, 800);
  updateBadges();
  achievements();
  submitScore();
  setTimeout(() => $('over').classList.add('on'), view.death > 0 ? 150 : 600);
}

/* ---------- Progresión: nivel de farero, colección, premio diario y cofre ---------- */
function applyCosmetics() {
  const c = save.coll;
  setSkin(SKINS.find(k => k.id === save.skin && c?.faros[k.id]) || SKINS[0]);
  setBeam((BEAMS.find(b => b.id === save.beam && c?.bulbs[b.id]) || BEAMS[0]).rgb);
}
/* ---------- Perfil: foto, marco y estadísticas (src/profile.ts) ---------- */
const prof = () => (save.prof = save.prof || freshProf());
/** Foto de perfil dentro de su marco: la pintura si existe (perfil/av-<id>.webp, fr-<id>.webp), si no círculo de color + emoji. */
function avatarHtml(av: string, fr: string, size = 56, alba = false) {
  const a = profItem('av', av) || AVATARS[0], f = profItem('fr', fr) || FRAMES[0];
  const ai = PROF_ART[alba ? 'av-alba' : 'av-' + a.id], fi = PROF_ART[alba ? 'fr-alba' : 'fr-' + f.id];
  return `<span class="pav${!alba && f.id.startsWith('mar') ? ' seaRim' : ''}${ai ? ' pimg' : ''}" style="--s:${size}px;--ac:${a.col};--fc:${f.col}"><span class="ph">${ai ? `<img src="${ai}" alt="">` : emo(a.icon)}</span><i class="fr${fi ? ' img' : ''}"${fi ? ` style="background-image:url(${fi})"` : ''}></i></span>`;
}
function profileCtx(): ProfCtx {
  const p = prof();
  return {
    lv: levelOf(save.xp || 0).lv, stars: totalStars(save), mis: p.mis, days: p.days, runs: save.runs,
    achs: save.ach.length - (save.achClaim?.length || 0), kills: save.stats.kills,
    midSea: ZONES.map((_, zi) => zi).filter(zi => starsOf(save, zi, 5) > 0),
    cleared: ZONES.map((_, zi) => Array.from({ length: LEVELS_PER_WORLD }, (_, n) => n + 1).filter(n => starsOf(save, zi, n) > 0).length),
    bosses: ZONES.map((_, zi) => zi).filter(zi => starsOf(save, zi, LEVELS_PER_WORLD) > 0),
    modes: Object.entries(save.modes || {}).filter(([, r]) => r.stars > 0).map(([k]) => k.replace(/-\d$/, '')),
    rank: { mercader: rankOf(side().rep.mercader).r + 1, pirata: rankOf(side().rep.pirata).r + 1 },
  };
}
let selectedSea = 0;
function drawSeas(c: ProfCtx) {
  const box = $('seaBook'), p = prof();
  const {id, av, fr, col} = SEA_SETS[selectedSea];
  const photo = profOpen(av,c), rim = profOpen(fr,c);
  const full = photo && rim;
  const worn = !wearingAlba() && (full ? p.av === id && p.fr === id : photo && p.av === id);
  const done = SEA_SETS.filter(s => profOpen(s.fr,c)).length;
  const zone = ZONES[selectedSea];
  const bossName = (zi: number) => ZONES[zi]?.boss || '';
  // Metas del conjunto elegido: qué falta para la foto y el marco, con su barra (seaGoals en profile.ts).
  const goals = seaGoals(selectedSea, c, bossName).map(g => {
    const pct = Math.round(100 * g.have / g.need);
    return `<div class="seaMeta${g.done ? ' done' : ''}"><div><b>${esc(g.label)}</b><span>${esc(g.text)}</span><em>${g.done ? '✓' : g.have + '/' + g.need}</em></div>
      <i role="progressbar" aria-label="${esc(g.label + ': ' + g.text)}" aria-valuemin="0" aria-valuemax="${g.need}" aria-valuenow="${g.have}"><s style="width:${pct}%"></s></i></div>`;
  }).join('');
  box.style.setProperty('--tide', col);
  box.innerHTML = `<div class="seaTitle">${L('Siete mares','Seven Seas')}<span>${done}/8 ${L('conjuntos','sets')}</span></div>
    <div class="seaHero">${avatarHtml(id,id,112)}
      <div><small>${zone ? esc(zone.name) : L('Gran recompensa','Grand reward')}</small>
      <b>${esc(av.name)}</b><span>${esc(fr.name)}</span></div></div>
    <div class="seaGrid">${SEA_SETS.map((s,i) => {
      const complete = profOpen(s.fr,c), partial = profOpen(s.av,c);
      const status = complete ? L('Completo','Complete') : partial ? L('Foto obtenida','Portrait earned') : L('Por ganar','Locked');
      const pr = Math.round(100 * seaProgress(i, c, bossName));
      return `<button aria-label="${esc(s.av.name + ' · ' + status + ' · ' + pr + '%')}" aria-pressed="${i === selectedSea}" data-sea="${i}">
        ${avatarHtml(s.id,s.id,54)}${complete ? '' : `<i class="seaBar"><s style="width:${pr}%"></s></i>`}<span class="${complete?'won':partial?'half':''}">${complete?'✓':partial?'½':i===7?'★':i+1}</span></button>`;
    }).join('')}</div>
    <div class="seaGoal" aria-live="polite">${full ? L('Foto y marco conseguidos','Portrait and frame earned') : `<small>${L('QUÉ TE FALTA','WHAT YOU STILL NEED')}</small>` + goals}</div>
    ${photo ? `<button id="wearSea" ${worn?'disabled':''}>${worn ? L('En uso','Equipped') : full ? L('Equipar conjunto','Equip set') : L('Equipar solo foto','Equip portrait only')}</button>` : ''}`;
  box.querySelectorAll<HTMLButtonElement>('[data-sea]').forEach(btn => btn.onclick = () => {
    selectedSea = Number(btn.dataset.sea); sfx.click(); drawSeas(profileCtx());
    box.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({preventScroll:true});
  });
  const wear = box.querySelector<HTMLButtonElement>('#wearSea');
  if (wear) wear.onclick = () => {
    const now = profileCtx();
    if (!profOpen(av,now) || (full && !profOpen(fr,now))) return;
    removeAlba();
    p.av = id;
    if (full) p.fr = id;
    for (const key of full ? ['av-'+id,'fr-'+id] : ['av-'+id]) if (!p.seen.includes(key)) p.seen.push(key);
    persist(save); levelUI(); sfx.click(); buildProfile(); void pushRank();
  };
}

let ptab: 'av' | 'fr' | 'seas' | 'shop' = 'av', psel = '';
// El probador solo recibe identificadores visuales. Nunca equipa ni escribe en el perfil.
function dawnPreview(av: string, fr: string) {
  const panel = $('dawn');
  const options = [L('Conjunto', 'Both'), L('Solo foto', 'Photo only'), L('Solo marco', 'Frame only'), L('Actual', 'Current')];
  panel.innerHTML = `<small>${L('VISTA PREVIA · FOTO Y MARCO', 'PREVIEW · PHOTO AND FRAME')}</small>
    <h3>${L('Guardián del Alba', 'Dawn Keeper')}</h3>
    <div id="dawnArt"></div>
    <div class="dchoices">${options.map(label => `<button>${label}</button>`).join('')}</div>
    <small>${L('Solo cambia tu aspecto. Conservas tus estadísticas y recompensas.', 'Only your look changes. Stats and rewards stay the same.')}</small>
    <strong>${L('Precio propuesto · US$2,99', 'Proposed price · US$2.99')}</strong>
    <small>${L('Compra única · Aún no está a la venta', 'One-time purchase · Not yet for sale')}</small>`;
  const buttons = panel.querySelectorAll('button');
  function pick(i: number) {
    const photo = i === 0 || i === 1, frame = i === 0 || i === 2;
    const art = $('dawnArt');
    art.innerHTML = avatarHtml(av, fr, 130, i === 3 && wearingAlba());
    if (photo) art.querySelector('img')!.src = PROF_ART['av-alba'];
    if (frame) art.querySelector<HTMLElement>('.fr')!.style.backgroundImage = 'url(' + PROF_ART['fr-alba'] + ')';
    buttons.forEach((btn, j) => btn.setAttribute('aria-pressed', String(i === j)));
  }
  buttons.forEach((btn, i) => btn.onclick = () => { sfx.click(); pick(i); });
  pick(0);
  albaControls(panel);
}
function buildProfile() {
  const p = prof(), c = profileCtx(), S = save.stats;
  const ti = save.coll?.title ? ACHIEVEMENTS.find(a => a.id === save.coll!.title)?.title : '';
  $('profhead').innerHTML = avatarHtml(p.av, p.fr, 84, wearingAlba()) + `<div class="pinfo"><div class="pname"><span id="pnm">${esc(save.name || L('Farero', 'Keeper'))}</span><button id="pren">✎</button></div>` +
    `<small>${ti ? '🎖 ' + esc(ti) + ' · ' : ''}${L('Farero nivel', 'Keeper level')} ${c.lv}</small>` +
    `<div class="pst"><span><b>${c.stars}</b>${L('estrellas', 'stars')}</span><span><b>${num(S.kills)}</b>${L('criaturas', 'creatures')}</span><span><b>${S.bestWave}</b>${L('mejor oleada', 'best wave')}</span>` +
    `<span><b>${save.runs}</b>${L('partidas', 'runs')}</span><span><b>${c.bosses.length}/${ZONES.length}</b>${L('jefes', 'bosses')}</span><span><b>${c.achs}</b>${L('logros', 'achievements')}</span></div>` +
    (side().id ? `<div class="psd">${sdBadge(sdCode(), 18)} ${esc(rankName(side().id!, rankOf(side().rep[side().id!]).r))} · ${esc(sideName(side().id!))}</div>` : '') +
    `<button class="gcodechip" id="poath" style="--cc:#ffe9a8;margin-top:8px">📜 ${save.oath ? L('Juraste el Código del Farero', "You swore the Keeper's Code") : L('Leer el Código del Farero', "Read the Keeper's Code")}</button></div>`;
  // Cambiar el nombre aquí mismo (window.prompt no funciona dentro del artifact ni en la app): campo, dado y guardar
  $('poath').addEventListener('click', () => showOath(() => buildProfile()));
  $('pren').addEventListener('click', () => {
    sfx.click();
    const box = document.querySelector('#profhead .pname')!;
    box.innerHTML = `<input id="pnin" maxlength="16" autocomplete="off" spellcheck="false"><button id="pndice" title="${L('Nombre al azar', 'Random name')}">🎲</button><button id="pnok" class="ok">✓</button>`;
    const inp = $<HTMLInputElement>('pnin');
    inp.value = save.name || ''; inp.placeholder = L('Tu nombre de farero', 'Your keeper name');
    inp.focus(); inp.select();
    const done = () => {
      const v = cleanName(inp.value);
      if (v && v !== save.name) { save.name = v; persist(save); sfx.buy(); toast(L('Nombre guardado', 'Name saved'), v); }
      buildProfile();
    };
    $('pndice').addEventListener('click', () => { sfx.click(); inp.value = randomName(lang === 'en'); inp.focus(); });
    $('pnok').addEventListener('click', done);
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') done(); else if (ev.key === 'Escape') buildProfile(); });
  });
  document.querySelectorAll<HTMLButtonElement>('#ptabs button').forEach(b => b.classList.toggle('on', b.dataset.p === ptab));
  $('seasTab').textContent = L('MARES','SEAS');
  $('dawnTab').textContent = L('TIENDA', 'SHOP');
  const preview = ptab === 'shop';
  $('pgrid').hidden = $('pdet').hidden = preview || ptab === 'seas';
  $('seaBook').hidden = ptab !== 'seas';
  $('dawn').hidden = !preview;
  if (ptab === 'seas') { drawSeas(c); iconize($('profile')); return; }
  if (preview) { dawnPreview(p.av, p.fr); iconize($('profile')); return; }
  const list = ptab === 'av' ? AVATARS : FRAMES, grid = $('pgrid');
  grid.innerHTML = '';
  let hid = 0;
  for (const it of list) {
    const open = profOpen(it, c), key = it.kind + '-' + it.id, cur = !wearingAlba() && (it.kind === 'av' ? p.av : p.fr) === it.id;
    if (!open && !UNLOCK_ALL) { hid++; continue; } // lo que no tienes no se ve
    const el = document.createElement('button');
    el.className = 'pit' + (cur ? ' on' : '') + (open ? '' : ' lock') + (psel === key ? ' sel' : '');
    el.innerHTML = avatarHtml(it.kind === 'av' ? it.id : p.av, it.kind === 'fr' ? it.id : p.fr, 58) + (open && !p.seen.includes(key) ? `<span class="nw">${t('NUEVO')}</span>` : '');
    el.addEventListener('click', () => {
      psel = key; sfx.click();
      if (open) {
        removeAlba();
        if (!p.seen.includes(key)) p.seen.push(key);
        if (it.kind === 'av') p.av = it.id; else p.fr = it.id;
        persist(save); levelUI(); void pushRank();
      }
      buildProfile();
    });
    grid.appendChild(el);
  }
  if (hid) { const m = document.createElement('div'); m.className = 'pit pmore'; m.innerHTML = `<b>+${hid}</b><small>${L('por descubrir', 'to discover')}</small>`; grid.appendChild(m); }
  const sel = [...AVATARS, ...FRAMES].find(x => x.kind + '-' + x.id === psel);
  $('pdet').innerHTML = sel ? `<b>${esc(sel.name)}</b><br>${profOpen(sel, c) ? L('¡Tuya! Ya la llevas puesta.', 'Yours! You are wearing it.') : '🔒 ' + esc(profHow(sel, c, zi => L('el jefe de ', 'the boss of ') + ZONES[zi].name, id => MODES.find(m => m.id === id)?.name || id))}`
    : L('Toca una foto o un marco para ponértelo o ver cómo se consigue.', 'Tap a picture or frame to wear it or see how to get it.');
  iconize($('profile'));
}
/** Manda la foto y el marco nuevos al ranking (si hay ranking en línea). */
async function pushRank() { try { const b = await getBoard(); if (save.stats.bestWave > 0 || save.challenge) await b.submit(entry()); } catch { /* sin conexión */ } }
document.querySelectorAll<HTMLButtonElement>('#ptabs button').forEach(b => b.addEventListener('click', () => { ptab = b.dataset.p as typeof ptab; psel = ''; sfx.click(); buildProfile(); }));
$('lvl').addEventListener('click', () => { if (ptab === 'shop') ptab = 'av'; psel = ''; buildProfile(); open('profile'); });
/** Al volver al menú: avisa de fotos o marcos recién ganados. */
function profNotice() {
  const p = prof(), told = (p.told = p.told || []), n = profNew(p, profileCtx()).filter(it => !told.includes(it.kind + '-' + it.id));
  if (!n.length) return;
  n.forEach(it => told.push(it.kind + '-' + it.id)); persist(save);
  setTimeout(() => toast('🖼 ' + L('¡Nuevo para tu perfil!', 'New for your profile!'), n.length > 3 ? L(n.length + ' piezas disponibles', n.length + ' items available') : n.map(x => x.name).join(' · ')), 1300);
}

function levelUI() {
  const L0 = levelOf(save.xp || 0);
  $('lvlnum').textContent = String(L0.lv);
  const box = document.querySelector('#lvl .lvav')!;
  box.querySelector('.pav')?.remove();
  box.insertAdjacentHTML('afterbegin', avatarHtml(prof().av, prof().fr, 66, wearingAlba()));
  $('lvl').classList.toggle('pnew', profNew(prof(), profileCtx()).length > 0);
  const ti = save.coll?.title ? ACHIEVEMENTS.find(a => a.id === save.coll!.title)?.title : '';
  // Arriba el nombre del jugador; abajo el título (o FARERO) y la barra de experiencia con lo que falta
  $('lvltxt').textContent = save.name || L('Farero', 'Keeper');
  $('lvlsub').textContent = ti ? ti.toUpperCase() : L('NIVEL ', 'LEVEL ') + L0.lv;
  $('lvlbar').style.width = Math.round((L0.rest / L0.need) * 100) + '%';
  $('lvlxp').textContent = `${num(L0.rest)} / ${num(L0.need)} XP`;
  $('lvl').title = L('Nivel ', 'Level ') + L0.lv;
  fitText($('lvltxt'), 10); fitText($('lvlsub'), 7.5);
  arsBadge();
  const b = $('collbadge'), n = craftable();
  b.textContent = n > 0 ? String(n) : ''; b.classList.toggle('on', n > 0);
}
function chestUI() {
  const c = chestState(save), btn = $('chest');
  btn.classList.toggle('ready', c.coral >= 5);
  $('chesttxt').textContent = c.coral + '/' + c.max;
  btn.title = t('Cofre del faro');
  const h = Math.floor(c.left), m = Math.floor((c.left - h) * 60);
  $('chestsub').textContent = c.full ? L('¡Lleno! Tócalo para abrirlo', 'Full! Tap to open it')
    : c.coral >= 5 ? L(`Tócalo para abrirlo · se llena en ${h}h ${m}m`, `Tap to open it · full in ${h}h ${m}m`)
    : L(`Junta coral mientras no juegas · se llena en ${h}h ${m}m`, `Fills up while you're away · full in ${h}h ${m}m`);
  $('chestbar').style.width = Math.min(100, (c.coral / Math.max(1, c.max)) * 100) + '%';
}
setInterval(() => { if ($('menu').classList.contains('on')) chestUI(); }, 5000);
$('chest').addEventListener('click', () => {
  audio();
  const c = chestState(save);
  if (c.coral < 5) { sfx.click(); toast('🎁 ' + t('Cofre del faro'), L('Todavía está casi vacío. Vuelve en un rato.', 'Still almost empty. Come back later.')); return; }
  save.coral += c.coral; save.chestFrom = Date.now(); persist(save);
  sfx.coin(); vibrate(30);
  toast('🎁 +' + c.coral + ' ◆', L('El faro juntó coral mientras no estabas', 'The lighthouse gathered coral while you were away'));
  showMenu();
});

/** Premio diario: 7 días que se repiten. Se muestra una vez al día al abrir el menú. */
function dailyPending() { return (save.streak?.last || '') !== today(); }
function showDaily() {
  const st = save.streak || { day: 0, last: '' };
  const box = $('days'); box.innerHTML = '';
  STREAK.forEach((v, i) => {
    const d = document.createElement('div');
    d.className = (i < st.day ? 'done' : i === st.day ? 'now' : '') + (i === 6 ? ' big7' : '');
    d.innerHTML = `${L('DÍA', 'DAY')} ${i + 1}<b>${i === 6 ? '🎁 ' : ''}${v} ◆</b>`;
    box.appendChild(d);
  });
  $('dailyrwinfo').textContent = L('Vuelve cada día: el premio crece hasta el día 7. Si faltas un día no pierdes tu avance.', 'Come back every day: the reward grows until day 7. Missing a day does not reset your progress.');
  hideAll(); $('dailyrw').classList.add('on');
}
$('dailyclaim').addEventListener('click', () => {
  audio();
  const st = save.streak || { day: 0, last: '' };
  if (st.last !== today()) {
    const v = STREAK[st.day];
    save.coral += v; oilGive(oilS(), OIL_REWARD.streak);
    save.streak = { day: (st.day + 1) % STREAK.length, last: today() };
    prof().days++;
    persist(save);
    sfx.ach(); vibrate(40);
    toast('🎁 +' + v + ' ◆ · +' + OIL_REWARD.streak + ' 🪔', L(`Premio del día ${st.day + 1}`, `Day ${st.day + 1} reward`));
  }
  showMenu();
});

/* ---------- Colección: faros (Pruebas del faro) y bombillas (elementos) ---------- */
let ctab = 0, csel: string | null = null;
function C() { return save.coll!; }
/** Dibuja el faro con su color en un canvas pequeño. */
function faroCanvas(id: string, w = 104, h = 128) {
  const k = SKINS.find(s => s.id === id) || SKINS[0];
  const cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h;
  const draw2 = () => {
    const x = cv2.getContext('2d')!, img = skinnedFaro(k) as HTMLImageElement | HTMLCanvasElement;
    const iw = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width, ih = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
    if (!iw) return;
    const sc = Math.min((w - 4) / iw, (h - 4) / ih);
    x.clearRect(0, 0, w, h); x.drawImage(img, (w - iw * sc) / 2, h - ih * sc, iw * sc, ih * sc);
  };
  draw2(); setTimeout(draw2, 300);
  return cv2;
}
const bulbArt = (id: string) => {
  const k = BEAMS.find(b => b.id === id) || BEAMS[0];
  return BULB_ART[id] ? `<img class="bimg" src="${BULB_ART[id]}" alt="">` : `<i class="sw" style="background:radial-gradient(circle,rgb(${k.rgb}) 0%,rgba(${k.rgb},.55) 35%,rgba(${k.rgb},0) 70%)"></i>`;
};
const elIcon = (id: string, size = 22) => { const d = elemDef(id)!; return ELEM_ART[id] ? `<img src="${ELEM_ART[id]}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain">` : `<span style="font-size:${size * 0.8}px">${d.icon}</span>`; };
const pips = (lv: number) => `<span class="cpips">${[1, 2, 3].map(i => `<i class="${i <= lv ? 'f' : ''}"></i>`).join('')}</span>`;
const fxHtml = (fx: ReturnType<typeof faroFx>) => { const ls = fxLines(fx, lang === 'en'); return ls.length ? ls.map(l => `<span class="${l.good ? 'gd' : 'bd'}">${esc(l.txt)}</span>`).join('') : `<span class="nt">${L('Sin efectos: equilibrado', 'No effects: balanced')}</span>`; };
/** Una prueba se abre al llegar al nivel 3 de su mundo. */
const trialOpen = (zi: number) => zi === 0 ? UNLOCK_ALL || starsOf(save, 0, 9) > 0 : levelUnlocked(save, zi, 3);
function craftable() { return save.coll ? BULBS.filter(b => b.recipe && (C().bulbs[b.id] || 0) < MAX_LV && canPay(C(), recipeFor(b, (C().bulbs[b.id] || 0) + 1))).length : 0; }
function trialText(f: FaroDef, tier: number) {
  const sp = trialSpec(f, tier), cr = { name: tName(sp.type) };
  return L(`Hunde <b>${sp.n} ${esc(cr?.name || sp.type)}</b> en ${esc(ZONES[sp.zi].name)} · ${sp.waves} oleadas · ${sp.boss === 'boss' ? 'jefe del mundo' : 'mini jefe'} al final`,
    `Sink <b>${sp.n} ${esc(cr?.name || sp.type)}</b> in ${esc(ZONES[sp.zi].name)} · ${sp.waves} waves · ${sp.boss === 'boss' ? 'world boss' : 'mini boss'} at the end`) +
    (sp.hpMin ? L(` · termina con ${Math.round(sp.hpMin * 100)}% de vida`, ` · finish with ${Math.round(sp.hpMin * 100)}% health`) : '');
}
const tName = (ty: string) => (TRIAL_NAMES as Record<string, [string, string]>)[ty]?.[lang === 'en' ? 1 : 0] || ty;
function startTrial(id: string) {
  const f = faroDef(id)!; if (!f.trial || !trialOpen(f.trial.zi)) return;
  const tier = nextTier(C(), id);
  runTrial = { id, tier };
  start(false, null, 'prueba');
}
function buildColl() {
  const c = C();
  const tabs = $('ctabs'); tabs.innerHTML = '';
  [L('FAROS', 'LIGHTHOUSES'), L('BOMBILLAS', 'BULBS')].forEach((nm, i) => {
    const b = document.createElement('button');
    const have = i ? BULBS.filter(x => c.bulbs[x.id]).length : FAROS.filter(x => c.faros[x.id]).length, tot = i ? BULBS.length : FAROS.length;
    b.className = (i === ctab ? 'on' : '') + (i === 1 && craftable() ? ' can' : '');
    b.innerHTML = `<span>${nm}</span><small>${have}/${tot}</small>`;
    b.addEventListener('click', () => { if (ctab !== i) { ctab = i; csel = null; sfx.click(); buildColl(); } });
    tabs.appendChild(b);
  });
  // Lo que llevas puesto y su efecto total
  const fo = c.faros[save.skin || ''] ? save.skin! : 'clasico', bo = c.bulbs[save.beam || ''] ? save.beam! : 'calida';
  const tot = collBonus(c, fo, bo, []);
  $('cequip').innerHTML = `<div class="ceq"><span class="cv"></span><div><small>${L('Tu faro', 'Your lighthouse')}</small><b>${esc(SKINS.find(s => s.id === fo)!.name)}</b></div></div>
    <div class="ceq"><span class="bv">${bulbArt(bo)}</span><div><small>${L('Tu bombilla', 'Your bulb')}</small><b>${esc(BEAMS.find(s => s.id === bo)!.name)}</b></div></div>
    <div class="cfx">${fxHtml(tot)}</div>`;
  $('cequip').querySelector('.cv')!.appendChild(faroCanvas(fo, 40, 50));
  // Inventario de elementos (pestaña de bombillas)
  const inv = $('elinv');
  inv.style.display = ctab === 1 ? '' : 'none';
  if (ctab === 1) inv.innerHTML = `<b>${L('Elementos', 'Elements')}</b><div>` + ELEMENTS.map(e => `<span class="el${c.el[e.id] ? '' : ' z'}${e.rare ? ' r' : ''}" data-el="${e.id}" title="${esc(e.name)}">${elIcon(e.id, 30)}<em>${c.el[e.id] || 0}</em></span>`).join('') + `</div><small>${L('Caen al hundir criaturas en la campaña, el infinito y las pruebas. Los raros los sueltan criaturas concretas y los jefes.', 'They drop from creatures in the campaign, endless mode and trials. Rare ones come from specific creatures and bosses.')}</small>`;
  // Cuadrícula
  const list = ctab === 0 ? FAROS.map(f => f.id) : BULBS.map(b => b.id);
  if (!csel || !list.includes(csel)) csel = ctab === 0 ? fo : bo;
  const grid = $('cgrid'); grid.innerHTML = '';
  for (const id of list) {
    const lv = ctab === 0 ? c.faros[id] || 0 : c.bulbs[id] || 0, on = ctab === 0 ? fo === id : bo === id;
    const b = document.createElement('button');
    const ready = ctab === 1 && lv < MAX_LV && !!bulbDef(id)!.recipe && canPay(c, recipeFor(bulbDef(id)!, lv + 1));
    b.className = (on ? 'on' : '') + (lv ? '' : ' lock') + (id === csel ? ' sel' : '') + (ready ? ' ready' : '');
    if (ctab === 0) b.appendChild(faroCanvas(id, 80, 96)); else b.insertAdjacentHTML('beforeend', bulbArt(id));
    const nm = ctab === 0 ? SKINS.find(s => s.id === id)!.name : BEAMS.find(s => s.id === id)!.name;
    b.insertAdjacentHTML('beforeend', `<span class="nm">${esc(nm)}</span>${lv ? pips(lv) : `<small>${ready ? L('¡Fabrícala!', 'Craft it!') : '🔒'}</small>`}${on ? '<i class="eqd">✓</i>' : ''}`);
    b.addEventListener('click', () => { csel = id; sfx.click(); buildColl(); });
    grid.appendChild(b);
  }
  // Detalle
  const det = $('cdet'), id = csel!, lv = ctab === 0 ? c.faros[id] || 0 : c.bulbs[id] || 0;
  const nm = ctab === 0 ? SKINS.find(s => s.id === id)!.name : BEAMS.find(s => s.id === id)!.name;
  const fxNow = ctab === 0 ? faroFx(id, Math.max(1, lv)) : bulbFx(id, Math.max(1, lv));
  const fxNext = lv && lv < MAX_LV && id !== 'clasico' && id !== 'calida' ? (ctab === 0 ? faroFx(id, lv + 1) : bulbFx(id, lv + 1)) : null;
  let html = `<div class="dh"><span class="dpv"></span><div><b>${esc(nm)}</b><small>${lv ? L('Nivel ', 'Level ') + lv + ' / 3' : L('Sin conseguir', 'Not owned')}</small>${lv ? pips(lv) : ''}</div></div>
    <div class="dfx">${fxHtml(fxNow)}</div>`;
  if (fxNext) html += `<div class="dnx"><small>${L('En el nivel ', 'At level ')}${lv + 1}:</small>${fxHtml(fxNext)}</div>`;
  const acts: string[] = [];
  if (ctab === 0) {
    const f = faroDef(id)!;
    if (f.trial) {
      const tr = c.trials[id] || 0, op = trialOpen(f.trial.zi);
      if (tr < MAX_LV) html += `<div class="dtr"><small>${L('Prueba del faro', 'Lighthouse trial')} · ${L('nivel ', 'level ')}${tr + 1}</small><span>${op ? trialText(f, tr + 1) : L(`Se abre al llegar al nivel ${f.trial.zi + 1}-3`, `Opens when you reach level ${f.trial.zi + 1}-3`)}</span></div>`;
      if (tr < MAX_LV && op) acts.push(`<button class="cact go" data-a="trial">${lv ? L('MEJORAR EN PRUEBA', 'UPGRADE IN TRIAL') : L('JUGAR PRUEBA', 'PLAY TRIAL')} ${tr + 1}</button>`);
    }
  } else {
    const B = bulbDef(id)!;
    if (B.recipe && lv < MAX_LV) {
      const r = recipeFor(B, lv + 1), ok = canPay(c, r);
      html += `<div class="dtr"><small>${lv ? L('Receta para subir al nivel ', 'Recipe for level ') + (lv + 1) : L('Receta para fabricarla', 'Recipe to craft it')}</small><div class="rec">` +
        Object.entries(r).map(([e, n]) => `<span class="${(c.el[e as ElemId] || 0) >= (n || 0) ? 'ok' : ''}">${elIcon(e)}<em>${c.el[e as ElemId] || 0}/${n}</em></span>`).join('') + '</div></div>';
      acts.push(`<button class="cact go" data-a="craft"${ok ? '' : ' disabled'}>${lv ? L('MEJORAR', 'UPGRADE') : L('FABRICAR', 'CRAFT')}</button>`);
    }
  }
  const on = ctab === 0 ? fo === id : bo === id;
  if (lv) acts.unshift(`<button class="cact" data-a="equip"${on ? ' disabled' : ''}>${on ? L('EN USO', 'IN USE') : L('EQUIPAR', 'EQUIP')}</button>`);
  det.innerHTML = emo(html) + (acts.length ? `<div class="acts">${acts.join('')}</div>` : '');
  const pv = det.querySelector('.dpv')!;
  if (ctab === 0) pv.appendChild(faroCanvas(id, 56, 70)); else pv.innerHTML = bulbArt(id);
  det.querySelectorAll<HTMLButtonElement>('.cact').forEach(btn => btn.addEventListener('click', () => {
    const a = btn.dataset.a;
    if (a === 'equip') { if (ctab === 0) save.skin = id; else save.beam = id; persist(save); applyCosmetics(); sfx.card(); }
    else if (a === 'craft') { if (craftBulb(c, id)) { persist(save); sfx.buy(); vibrate(40); toast('💡 ' + nm, L('¡Bombilla lista! Nivel ', 'Bulb ready! Level ') + c.bulbs[id]); achievements(); } }
    else if (a === 'trial') { startTrial(id); return; }
    buildColl();
  }));
  persist(save);
  levelUI();
}
/** Pantalla de las Pruebas del faro: una por faro, agrupadas por mundo. */
function buildTrials() {
  const c = C(), list = $('trlist'); list.innerHTML = '';
  ZONES.forEach((z, zi) => {
    const fs = FAROS.filter(f => f.trial?.zi === zi);
    if (!fs.length) return;
    const op = trialOpen(zi);
    list.insertAdjacentHTML('beforeend', `<div class="trz">${esc(z.name)}${op ? '' : ` · 🔒 ${L('nivel', 'level')} ${zi + 1}-3`}</div>`);
    for (const f of fs) {
      const tr = c.trials[f.id] || 0, row = document.createElement('div');
      row.className = 'trc' + (op ? '' : ' lock') + (tr >= MAX_LV ? ' done' : '');
      row.innerHTML = `<span class="tv"></span><div class="tb"><b>${esc(SKINS.find(s => s.id === f.id)!.name)}</b>${pips(tr)}<span>${tr >= MAX_LV ? L('Las 3 pruebas superadas', 'All 3 trials cleared') : trialText(f, tr + 1)}</span><div class="dfx">${fxHtml(faroFx(f.id, Math.max(1, tr)))}</div></div>`;
      row.querySelector('.tv')!.appendChild(faroCanvas(f.id, 52, 66));
      if (op && tr < MAX_LV) {
        const b = document.createElement('button'); b.className = 'tgo'; b.innerHTML = `${L('JUGAR', 'PLAY')}<small>${L('Nv ', 'Lv ')}${tr + 1}</small>`;
        b.addEventListener('click', () => startTrial(f.id));
        row.appendChild(b);
      }
      list.appendChild(row);
    }
  });
}
$('trialbtn').addEventListener('click', () => { buildTrials(); open('trials'); });
$('collbtn').addEventListener('click', () => { buildColl(); open('coll'); });

/** Cuenta un número hacia arriba en un elemento (pantalla final). */
function countUp(el: HTMLElement, to: number, ms = 900) {
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Criaturas nuevas: ficha la primera vez que aparecen ---------- */

/* ---------- Tutorial guiado del nivel 1-1 (13 dic): un paso a la vez, el juego espera a que lo hagas ---------- */
type GuideStep = { title: string; text: string; target: () => HTMLElement | null; lock?: () => boolean };
let guideStep = -1, guideT = 0;
const upBtn = (id: string) => btns.find(b => b.id === id)?.el || null;
const GUIDE: GuideStep[] = [
  { title: L('Compra Daño', 'Buy Damage'), text: L('Tus perlas ● compran mejoras. Toca DAÑO para que tu faro pegue más fuerte.', 'Your pearls ● buy upgrades. Tap DAMAGE so your lighthouse hits harder.'), target: () => upBtn('dmg'), lock: () => true },
  { title: L('Toca una criatura', 'Tap a creature'), text: L('Tú también puedes golpear: toca una criatura. Los puntos sobre OBJETIVO son tus toques; se recargan solos.', 'You can strike too: tap a creature. The dots above TARGET are your taps; they recharge on their own.'), target: () => $('aim') },
  { title: L('El Destello ⚡', 'The Flash ⚡'), text: L('Aturde y daña a todo lo que esté cerca. Tócalo ahora.', 'It stuns and damages everything nearby. Tap it now.'), target: () => $('flash') },
  { title: L('Defiende el faro', 'Defend the lighthouse'), text: L('Compra INTEGRIDAD para aguantar más golpes. Con esto termina el tutorial.', 'Buy INTEGRITY to withstand more hits. That finishes the tutorial.'), target: () => (tab === 1 && !$('dock').classList.contains('closed') ? upBtn('hp') : ($('tabs').children[1] as HTMLElement)), lock: () => true },
];
function guideShow() {
  const co = $('coach');
  document.querySelectorAll('.coachhi').forEach(e => e.classList.remove('coachhi'));
  if (guideStep < 0 || guideStep >= GUIDE.length || !g) { co.classList.remove('on'); guideLocks(); return; }
  const st = GUIDE[guideStep];
  $('coachtitle').textContent = st.title; $('coachtext').textContent = st.text;
  $('coachskip').textContent = L('SALTAR', 'SKIP');
  co.classList.add('on'); co.classList.remove('up', 'down');
  const el = st.target();
  if (el) el.classList.add('coachhi');
  const app = $('app').getBoundingClientRect();
  const r = el && el.offsetParent !== null ? el.getBoundingClientRect() : null;
  if (r) {
    const th = co.offsetHeight || 90;
    const above = r.top - app.top > th + 20;
    co.style.top = (above ? r.top - app.top - th - 12 : r.bottom - app.top + 12) + 'px';
    co.classList.add(above ? 'down' : 'up');
    co.style.setProperty('--ax', Math.max(20, Math.min(app.width - 44, r.left - app.left + r.width / 2)) + 'px');
  } else co.style.top = '92px';
  guideLocks();
}
function guideLocks() {
  const lockOn = guideStep >= 0 && guideStep < GUIDE.length && !!GUIDE[guideStep].lock;
  const keep = lockOn ? GUIDE[guideStep].target() : null;
  for (const b of btns) b.el.classList.toggle('glock', lockOn && b.el !== keep);
  Array.from($('tabs').children).forEach((el, i) => el.classList.toggle('glock', lockOn && el !== keep && !(guideStep === 3 && i === 1)));
}
function guideGo(n: number) {
  guideStep = n; guideT = 0;
  if (n >= GUIDE.length) { guideEnd(true); return; }
  guideShow();
}
function guideNext(from: number) { if (guideStep === from) { sfx.coin(); guideGo(from + 1); } }
function guideEnd(done: boolean) {
  const was = guideStep; guideStep = -1;
  $('coach').classList.remove('on');
  document.querySelectorAll('.coachhi').forEach(e => e.classList.remove('coachhi'));
  guideLocks();
  if (was < 0 && !done) return;
  save.tut = 4; save.seen = save.seen || []; if (!save.seen.includes('_tap')) save.seen.push('_tap'); persist(save);
  ev(done ? 'guide_done' : 'guide_skip', { step: was });
}
$('coachskip').addEventListener('click', () => { sfx.click(); guideEnd(false); });
function guideBegin() {
  const ok = !!g && save.tut === 0 && !UNLOCK_ALL && !g.daily && !g.hunt && g.mode === 'campaign' && !!runLevel && runLevel.zi === 0 && runLevel.n === 1;
  guideStep = -1; $('coach').classList.remove('on');
  if (ok) setTimeout(() => { if (g && !g.over) guideGo(0); }, 600); else guideLocks();
}

let tipKind: 'tut' | 'creature' = 'tut';
function newCreature(i: number) {
  const c = CREATURES[i];
  if (!c || !g) return;
  save.seen = save.seen || [];
  if (save.seen.includes(c.id)) return;
  save.seen.push(c.id); persist(save);
  sfx.newtype();
  if (guideStep >= 0) { toast('🆕 ' + c.name, c.desc); return; }
  // Un aviso a la vez: si ya hay una ficha abierta, esta espera a que la cierres
  if ($('tip').classList.contains('on')) { tipQueue.push(i); return; }
  tipKind = 'creature';
  showTip(t('NUEVA CRIATURA') + ': ' + c.name, c.desc, '');
}
const tipQueue: number[] = [];
function tipNext() {
  const i = tipQueue.shift(), c = i === undefined ? undefined : CREATURES[i];
  if (!c || !g || g.over || guideStep >= 0) return;
  tipKind = 'creature'; paused = true;
  showTip(t('NUEVA CRIATURA') + ': ' + c.name, c.desc, '');
}

/* ---------- El dedito: enseña a tocar criaturas ----------
   Desde la segunda oleada, hasta que el jugador acierta un toque: la partida se congela un momento y un dedo señala
   una criatura. Si no la toca en HAND_MAX segundos, sigue sola y vuelve a probar en la próxima partida. */
const HAND_MAX = 12, HAND_INFO = 6;
/** Segundos que queda el letrero de los puntitos después del primer toque. */
let handInfo = 0;
let handFoe: Game['enemies'][number] | null = null, handT = 0, handRun: Game | null = null, handGaveUp = false;
const handLearned = () => !!save.seen?.includes('_hand');
function handOff() {
  handFoe = null;
  for (const id of ['taphand', 'tapcard']) document.getElementById(id)?.classList.remove('on');
  $('taps').classList.remove('glow');
}
/** El letrero: qué se puede hacer y los 5 puntitos (siguen a las cargas de verdad). */
function handCard(used: boolean) {
  const el = cardEl();
  el.querySelector('p')!.style.display = '';
  el.querySelector('b')!.textContent = used ? L('¡Bien hecho!', 'Nice one!') : L('¡Tú también puedes ayudar al faro!', 'You can help the lighthouse too!');
  el.querySelector('span')!.textContent = used
    ? L('Cada toque gasta un puntito. Se recargan solos: espera y vuelve a tocar.', 'Each tap uses one dot. They refill on their own: wait and tap again.')
    : L('Toca a los enemigos para eliminarlos.', 'Tap the enemies to take them down.');
  // Explicando, los puntitos hacen la demostración despacio (se vacían uno a uno y vuelven); antes, las cargas de verdad
  const k = Math.floor((HAND_INFO - handInfo) / 0.3) % (TAP_MAX * 2);
  const shown = used ? (k <= TAP_MAX ? TAP_MAX - k : k - TAP_MAX) : g!.taps;
  el.querySelectorAll('i').forEach((d, i) => d.classList.toggle('full', i < shown));
  el.style.top = $('hud').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top + 10 + 'px';
  el.classList.add('on');
  $('taps').classList.add('glow');
  return el;
}
/** Un toque acertado: ya sabe, no se vuelve a mostrar. */
function handDone() {
  if (handLearned()) return;
  (save.seen = save.seen || []).push('_hand'); persist(save); ev('hand_tap', { hand: !!handFoe });
  handOff();
  handInfo = HAND_INFO;
}
/** Mueve el dedo y dice si la partida debe quedarse quieta. */
function handStep(dt: number): boolean {
  if (handRun !== g) { handRun = g; handT = handInfo = 0; handGaveUp = false; handOff(); }
  // Después del toque: el letrero enseña cómo se gastan y vuelven los puntitos, con la partida en marcha
  if (g && handInfo > 0) { handInfo -= dt; if (handInfo > 0) handCard(true); else handOff(); return false; }
  if (!g || handLearned() || handGaveUp || g.tv || g.mode === 'costa' || g.preparing || g.shownWave < 2 || g.taps < 1 || guideStep >= 0 || introT > 0 || $('tip').classList.contains('on')) { handOff(); return false; }
  const r = cv.getBoundingClientRect(), app = $('app').getBoundingClientRect();
  const top = handCard(false).getBoundingClientRect().bottom + 40, bottom = $('dock').getBoundingClientRect().top - 110;
  const at = (e: { x: number; y: number }) => ({ x: r.left + lastCam.x + e.x * lastCam.s, y: r.top + lastCam.y + e.y * lastCam.s });
  const fits = (e: Game['enemies'][number]) => { const p = at(e); return !e.dead && !e.under && !e.camo && !e.kr && e.type !== 'boss' && e.type !== 'bpart' && e.type !== 'tentacle' && p.x > r.left + 80 && p.x < r.right - 80 && p.y > top && p.y < bottom; };
  if (!handFoe || !g.enemies.includes(handFoe) || !fits(handFoe)) handFoe = g.enemies.filter(fits).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0] || null;
  if (!handFoe) { handOff(); return false; }
  handCard(false);
  handT += dt;
  if (handT > HAND_MAX) { handGaveUp = true; handOff(); return false; }
  const el = handEl();
  el.classList.remove('atbtn');
  el.querySelector('b')!.textContent = L('¡TÓCALO!', 'TAP IT!');
  const p = at(handFoe);
  el.style.left = p.x - app.left + 'px'; el.style.top = p.y - app.top + 'px';
  el.classList.add('on');
  return true;
}

/* ---------- Lección del Destello: nivel 1-2, segunda oleada ----------
   Una manada rodea el faro, la partida se congela y el dedo señala el Destello. Se hace hasta que lo use una vez. */
let flRun: Game | null = null, flStage: 'wait' | 'swarm' | 'ask' | 'done' | 'off' = 'wait', flT = 0;
/** 'freeze' = partida quieta esperando el Destello; 'show' = letrero con la partida en marcha; null = nada que hacer. */
function flashStep(dt: number): 'freeze' | 'show' | null {
  if (!g) return null;
  if (flRun !== g) { flRun = g; flStage = 'wait'; flT = 0; }
  if (flStage === 'off' || g.mode !== 'campaign' || !runLevel || runLevel.zi !== 0 || runLevel.n !== 2 || g.autoFlash) return null;
  if (flStage !== 'done' && save.seen?.includes('_flash')) return null;
  if (g.shownWave < 2 || g.preparing || $('tip').classList.contains('on') || introT > 0) return null;
  flT += dt;
  if (flStage === 'wait') {
    if (flT < 1.5) return null;
    g.lessonSwarm(); flStage = 'swarm'; flT = 0; handOff();
    return 'show';
  }
  if (flStage === 'swarm') {
    if (flT < 2.2) return 'show';
    g.flashCd = 0; flStage = 'ask'; flT = 0;
  }
  if (flStage === 'ask') {
    if (flT > HAND_MAX) { flStage = 'off'; handOff(); return null; }
    lessonCard(L('¡Te están rodeando!', "You're surrounded!"), L('Toca el Destello ⚡: aturde y daña a todos los que estén cerca.', 'Tap the Flash ⚡: it stuns and damages everything nearby.'));
    const b = $('flash').getBoundingClientRect(), app = $('app').getBoundingClientRect();
    const el = handEl();
    el.querySelector('b')!.textContent = L('¡DESTELLO!', 'FLASH!');
    el.style.left = b.left + b.width / 2 - app.left + 'px'; el.style.top = b.top + b.height / 2 - app.top + 'px';
    el.classList.add('on', 'atbtn');
    return 'freeze';
  }
  if (flT > HAND_INFO) { flStage = 'off'; handOff(); return null; }
  lessonCard(L('¡Excelente!', 'Excellent!'), L('El Destello se recarga solo: cuando vuelva a brillar, úsalo otra vez.', 'The Flash recharges on its own: when it glows again, use it again.'));
  return 'show';
}
/** El Destello se usó durante la lección. */
function flashLearned() {
  if (flStage !== 'ask' && flStage !== 'swarm') return;
  flStage = 'done'; flT = 0; handOff();
  (save.seen = save.seen || []).push('_flash'); persist(save); ev('flash_lesson');
}
function lessonCard(title: string, text: string) {
  const el = cardEl();
  el.querySelector('b')!.textContent = title;
  el.querySelector('span')!.textContent = text;
  el.querySelector('p')!.style.display = 'none';
  el.style.top = $('hud').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top + 10 + 'px';
  el.classList.add('on');
}
function cardEl() {
  let el = document.getElementById('tapcard');
  if (!el) { el = document.createElement('div'); el.id = 'tapcard'; el.innerHTML = '<b></b><span></span><p>' + '<i></i>'.repeat(TAP_MAX) + '</p>'; $('app').appendChild(el); }
  return el;
}
function handEl() {
  let el = document.getElementById('taphand');
  if (!el) { el = document.createElement('div'); el.id = 'taphand'; el.innerHTML = '<i></i><span>👆</span><b></b>'; $('app').appendChild(el); }
  return el;
}

/* ---------- Tocar criaturas ---------- */
cv.addEventListener('pointerdown', ev => {
  if (!g || paused || g.over || introT > 0) return;
  // Travesía: la mitad de abajo es el joystick (aparece donde pones el dedo); arriba, o con una herramienta lista, se toca como siempre
  if (g.tv && ev.clientY > cv.getBoundingClientRect().top + vh * 0.42 && joyId < 0 && !toolArm) { joyStart(ev); return; }
  const r = cv.getBoundingClientRect();
  const x = (ev.clientX - r.left - lastCam.x) / lastCam.s, y = (ev.clientY - r.top - lastCam.y) / lastCam.s;
  audio();
  if (toolArm) {
    const id = toolArm; hideToolArm();
    if (g.useTool(id, x, y)) return;
  }
  if (volleyArm && g.mode === 'costa') {
    volleyArm = false; $('volley').classList.remove('arm');
    if (y < -6 && g.volley(x, y)) return;
  }
  if (g.tapAt(x, y) === 'hit' && JEST) handDone();
});
function hideToolArm() { toolArm = null; for (const j of [0, 1]) $('tool' + j).classList.remove('arm'); }
/* ---------- Travesía: joystick flotante ---------- */
{ const u = tvUrl('boton-joystick'); if (u) { $('joy').style.setProperty('--joyimg', `url(${u})`); $('joy').classList.add('img'); } }
let joyId = -1, joyX = 0, joyY = 0;
const JOY_R = 52;
function joyStart(ev: PointerEvent) {
  audio();
  joyId = ev.pointerId; joyX = ev.clientX; joyY = ev.clientY;
  const j = $('joy'); j.style.left = joyX + 'px'; j.style.top = joyY + 'px'; j.classList.add('on');
  $('joyk').style.transform = 'translate(-50%,-50%)';
  try { cv.setPointerCapture(ev.pointerId); } catch { /* sin captura */ }
  ev.preventDefault();
}
// Se escucha en toda la ventana: el dedo puede salir del timón (y del mar) sin soltar el joystick
window.addEventListener('pointermove', ev => {
  if (ev.pointerId !== joyId || !g?.tv) return;
  let dx = ev.clientX - joyX, dy = ev.clientY - joyY; const d = Math.hypot(dx, dy);
  if (d > JOY_R) { dx *= JOY_R / d; dy *= JOY_R / d; }
  $('joyk').style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  // Zona muerta pequeña para que no derive; el timón sigue al dedo si se aleja mucho
  const k = d < 5 ? 0 : 1;
  g.steer(dx / JOY_R * k, dy / JOY_R * k);
  const far = Math.hypot(ev.clientX - joyX, ev.clientY - joyY);
  if (far > JOY_R * 1.6) { const f = (far - JOY_R * 1.6) / far; joyX += (ev.clientX - joyX) * f; joyY += (ev.clientY - joyY) * f; const j = $('joy'); j.style.left = joyX + 'px'; j.style.top = joyY + 'px'; }
});
function joyEnd(ev: PointerEvent) {
  if (ev.pointerId !== joyId) return;
  joyId = -1; $('joy').classList.remove('on'); g?.steer(0, 0);
}
window.addEventListener('pointerup', joyEnd); window.addEventListener('pointercancel', joyEnd);
// Modo Costa: Andanada (el siguiente toque en el mar elige dónde caen todos los disparos)
let volleyArm = false;
$('volley').addEventListener('click', () => {
  audio();
  if (g?.tv && !paused) { g.tvVolley(); return; }
  if (!g || g.mode !== 'costa' || paused || g.volleyCd > 0) return;
  volleyArm = !volleyArm; sfx.click();
  $('volley').classList.toggle('arm', volleyArm);
  if (volleyArm) banner(t('Toca dónde disparar'), 1.1);
});
$('early').addEventListener('click', () => { audio(); if (g && !paused) g.callEarly(); });
const tapDots: HTMLElement[] = [];
for (let i = 0; i < TAP_MAX; i++) { const d = document.createElement('i'); $('taps').appendChild(d); tapDots.push(d); }

/* ---------- Tutorial ---------- */
const TUT: { title: string; text: string; target: string; at: number }[] = [
  { at: 0, title: 'Las perlas ● compran mejoras', text: 'Tu faro dispara solo. Toca una mejora para comprarla; mantén presionado para comprar varias.', target: '#sheet' },
  { at: 1, title: '¡Toca a las criaturas!', text: 'Tú también puedes golpear: toca una criatura. Los puntos sobre OBJETIVO son tus toques; se recargan solos.', target: '#aim' },
  { at: 2, title: 'El Destello ⚡', text: 'Aturde y daña a todo lo que esté cerca. Guárdalo para cuando te rodeen o para el jefe.', target: '#flash' },
  { at: 3, title: 'Elige a quién disparar', text: 'Toca OBJETIVO para cambiar. PELIGRO prioriza peces globo, anguilas, élites y jefes.', target: '#aim' },
  { at: 5, title: 'Bendiciones', text: 'Cada 5 oleadas eliges una carta que dura toda la partida. Combínalas con tus mejoras.', target: '' },
  { at: 6, title: 'Torretas en la isla', text: 'En la pestaña ISLA construyes un Arponero, un Lanzarredes y un Ancla que disparan solos.', target: '#tabs' },
];
function tutorialFor(wave: number) {
  // La Travesía y la Costa no usan perlas ni el faro: el tutorial de la campaña ahí confunde
  if (!g || g.daily || g.hunt || g.mode === 'travesia' || g.mode === 'costa' || guideStep >= 0) return;
  if (save.tut >= TUT.length) {
    // Jugadores que ya hicieron el tutorial: aviso único del toque
    save.seen = save.seen || [];
    if (wave >= 1 && !save.seen.includes('_tap')) {
      save.seen.push('_tap'); persist(save);
      tipKind = 'creature';
      showTip(TUT[1].title, TUT[1].text, TUT[1].target);
    }
    return;
  }
  const step = TUT[save.tut];
  tipKind = 'tut';
  if (step.at > wave || step.at === 5) return;
  showTip(step.title, step.text, step.target);
}
function showTip(title: string, text: string, target: string) {
  paused = true;
  const tip = $('tip');
  $('tiptitle').textContent = t(title);
  $('tiptext').textContent = t(text);
  tip.classList.add('on');
  tip.classList.remove('up', 'down');
  const app = $('app').getBoundingClientRect();
  const el = target ? document.querySelector(target) : null;
  if (el) {
    const r = el.getBoundingClientRect();
    const th = tip.offsetHeight || 130;
    const above = r.top - app.top > th + 20;
    tip.style.top = (above ? r.top - app.top - th - 12 : r.bottom - app.top + 12) + 'px';
    tip.classList.add(above ? 'down' : 'up');
    tip.style.setProperty('--ax', Math.max(20, Math.min(app.width - 44, r.left - app.left + r.width / 2 - 12)) + 'px');
  } else tip.style.top = '92px'; /* sin objetivo (criatura nueva): arriba, debajo del HUD, sin tapar el faro del centro */
}
$('tipok').addEventListener('click', () => {
  $('tip').classList.remove('on');
  if (tipKind === 'tut') save.tut++;
  tipKind = 'tut';
  persist(save);
  paused = false;
  sfx.click();
  if (tipQueue.length) setTimeout(tipNext, 350);
});

/* ---------- Cartas ---------- */
/** Color del aura de cada bendición: ataque cálido, defensa turquesa, economía perla, control frío. */
const BLESS_COL: Record<string, string> = { fuego: '#ff7a3c', prisma: '#7fb8ff', doble: '#ffe9a8', voraz: '#ffd24a', gigante: '#8fd8ff', coral: '#ff8a7a', marea: '#3fd7c4', escudo: '#5fe0ff', avaricia: '#f3e2b8', verdugo: '#c084fc', torretas: '#ffb35c', hielo: '#a8e6ff', tormenta: '#9aa8ff', cofre: '#e8c98a', vampiro: '#ff4f6d', furia: '#ff5a3c' };
function showCards() {
  if (!g) return;
  sfx.card();
  const list = $('cardlist'); list.innerHTML = '';
  for (const b of g.cardOpts) {
    const el = document.createElement('button');
    el.className = 'bcard';
    const lv = g.bl[b.id], art = BLESS_ART[b.id];
    el.style.setProperty('--bc', BLESS_COL[b.id] || '#b496ff');
    el.innerHTML = `<div class="ic${art ? ' img' : ''}">${art ? `<img src="${art}" alt="">` : `<i>${b.icon}</i>`}</div><div><b>${esc(b.name)}</b><span>${esc(b.desc)}</span>${lv ? `<br><em>${L(`YA TIENES ${lv} · SE ACUMULA`, `YOU HAVE ${lv} · STACKS`)}</em>` : ''}</div>`;
    el.addEventListener('click', () => {
      if (!g) return;
      g.pickCard(b.id); sfx.buy();
      $('cards').classList.remove('on');
      toast(b.icon + ' ' + b.name, t('Bendición activa'));
      if (TUT[save.tut]?.at === 5) { save.tut++; persist(save); }
      updatePanel(); updateHud();
    });
    list.appendChild(el);
  }
  const rr = $('reroll');
  rr.style.display = g.rerolls > 0 ? '' : 'none';
  rr.textContent = `${t('RE-TIRAR')} (${g.rerolls})`;
  $('cards').classList.add('on');
}
$('reroll').addEventListener('click', () => { if (g?.reroll()) showCards(); });

/* ---------- Travesía: cartas del viaje (src/tvcards.ts) ---------- */
const TV_RNAME: Record<string, [string, string]> = { comun: ['COMÚN', 'COMMON'], rara: ['RARA', 'RARE'], epica: ['ÉPICA', 'EPIC'], evo: ['EVOLUCIÓN', 'EVOLUTION'] };
function tvCardEl(c: TvCard, have: number) {
  const el = document.createElement('button'), art = tvUrl('carta-' + c.id), next = have + 1;
  el.className = 'bcard' + (c.rarity === 'evo' ? ' evo' : '');
  el.style.setProperty('--bc', TV_RARITY_COL[c.rarity]);
  const pips = c.max > 1 ? `<div class="tvlv">${Array.from({ length: c.max }, (_, k) => `<i class="${k < next ? 'on' : ''}"></i>`).join('')}</div>` : '';
  const R = TV_RNAME[c.rarity];
  el.innerHTML = `<div class="ic${art ? ' img' : ''}">${art ? `<img src="${art}" alt="">` : `<i>${c.icon}</i>`}</div><div><b>${esc(c.name)}</b><span class="tvr">${L(R[0], R[1])}</span><br><span>${esc(tvLvText(c, next))}</span>` +
    (c.max > 1 ? `<br><em>${have ? L(`NIVEL ${have} → ${next}`, `LEVEL ${have} → ${next}`) : L('NUEVA', 'NEW')}</em>` : '') + pips + `</div>`;
  return el;
}
function showTvCards() {
  if (!g?.tvOffer) return;
  sfx.card(); vibrate(25);
  stopHold();
  const list = $('tvlist'); list.innerHTML = '';
  for (const c of g.tvOffer) {
    const el = tvCardEl(c, g.tvCards[c.id] || 0);
    el.addEventListener('click', () => {
      if (!g || !g.pickTv(c.id)) return;
      ev('tv_card', { id: c.id, lv: g.tvCards[c.id] || 1 });
      sfx.buy();
      $('tvcards').classList.remove('on');
      toast(c.icon + ' ' + c.name, tvLvText(c, g.tvCards[c.id] || 1));
      if (g.tvOffer) showTvCards();
      updateHud();
    });
    list.appendChild(el);
  }
  const rr = $('tvreroll');
  rr.style.display = g.tvRerolls > 0 ? '' : 'none';
  rr.textContent = `${t('CAMBIAR CARTAS')} (${g.tvRerolls})`;
  iconize($('tvcards'));
  $('tvcards').classList.add('on');
}
$('tvreroll').addEventListener('click', () => { if (g?.rerollTv()) showTvCards(); });
/** Travesía §4.2b: tras entregar en el faro, ¿volver tranquilo o por la ruta de tormenta? */
function showTvRoute() {
  if (!g?.tvAsk) return;
  stopHold(); sfx.card(); vibrate(25);
  $('trstormtxt').innerHTML = L('Más criaturas y más fuertes.<br><b>×2 madera · reliquia rara o mejor · +1 ✦</b>', 'More and tougher creatures.<br><b>×2 wood · rare relic or better · +1 ✦</b>');
  iconize($('tvroute'));
  $('tvroute').classList.add('on');
}
function pickTvRoute(storm: boolean) {
  if (!g?.chooseRoute(storm)) return;
  $('tvroute').classList.remove('on');
  ev('tv_route', { storm, hp: Math.round((Math.max(0, g.hp) / g.st.hp) * 100), cargo: g.cargoOut, zone: g.zoneIndex });
  sfx.click();
}
$('trcalm').addEventListener('click', () => pickTvRoute(false));
$('trstorm').addEventListener('click', () => pickTvRoute(true));

/* ---------- Panel de mejoras ---------- */
interface Btn { id: string; tab: number; el: HTMLElement; n: HTMLElement; lv: HTMLElement; v: HTMLElement; k: HTMLElement; }
const btns: Btn[] = [];

/*
 * Mantener presionado para comprar varias veces.
 * Solo existe UNA repetición activa en todo el juego: un toque nuevo (otro dedo,
 * doble toque) detiene la anterior. La repetición también se detiene sola si una
 * compra falla, si la tarjeta deja de verse, al soltar en cualquier parte, al
 * perder el foco o tras unos segundos. Así nunca puede quedar comprando sola.
 */
let holdStop: (() => void) | null = null;
const stopHold = () => holdStop?.();

function holdToBuy(el: HTMLElement, onPress: () => void, buyOnce: () => boolean) {
  // Toque = una compra · deslizar = mover la fila · dedo quieto 0.38 s = compra repetida
  el.addEventListener('pointerdown', ev => {
    stopHold();
    audio();
    const x0 = ev.clientX, y0 = ev.clientY;
    let to = 0, iv = 0, n = 0, repeating = false, moved = false;
    const stop = () => {
      clearTimeout(to);
      clearInterval(iv);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      if (holdStop === stop) holdStop = null;
    };
    const move = (e: PointerEvent) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) { moved = true; if (!repeating) stop(); } };
    const up = () => { if (!repeating && !moved) { onPress(); buyOnce(); } stop(); };
    holdStop = stop;
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    to = window.setTimeout(() => {
      if (moved) return;
      repeating = true;
      onPress();
      if (!buyOnce()) return stop();
      iv = window.setInterval(() => {
        if (++n > 60 || el.offsetParent === null || !buyOnce()) stop();
      }, 90);
    }, 380);
  });
  for (const t of ['pointercancel', 'lostpointercapture', 'pointerleave']) el.addEventListener(t, stopHold);
}
for (const t of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(t, stopHold);
// En PC: la fila de mejoras se mueve con la rueda del mouse o arrastrando con el mouse
{
  const sh = $('sheet');
  sh.addEventListener('wheel', ev => {
    if (sh.scrollWidth <= sh.clientWidth) return;
    const d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
    if (!d) return;
    ev.preventDefault();
    sh.scrollLeft += d;
  }, { passive: false });
  let dragX = -1, start = 0;
  sh.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) { dragX = ev.clientX; start = sh.scrollLeft; } });
  window.addEventListener('pointermove', ev => {
    if (dragX < 0 || ev.pointerType !== 'mouse') return;
    if (!(ev.buttons & 1)) { dragX = -1; return; }
    const dx = ev.clientX - dragX;
    if (Math.abs(dx) > 8) { stopHold(); sh.style.scrollSnapType = 'none'; sh.scrollLeft = start - dx; }
  });
  window.addEventListener('pointerup', () => { if (dragX >= 0) { dragX = -1; sh.style.scrollSnapType = ''; } });
}
document.addEventListener('visibilitychange', stopHold);

let hintTo = 0;
function showHint(html: string) {
  const h = $('hint');
  h.innerHTML = html;
  h.classList.add('show');
  clearTimeout(hintTo);
  hintTo = window.setTimeout(() => h.classList.remove('show'), 2200);
}

/** Modo Costa: una tarjeta por hueco de la muralla (pestaña FUERTE). */
const slotBtns: { el: HTMLElement; n: HTMLElement; lv: HTMLElement; v: HTMLElement; k: HTMLElement; cv: HTMLCanvasElement; pips: HTMLElement; key: string }[] = [];
let pickSlot = -1;
function openPicker(i: number) {
  if (!g || g.over) return;
  pickSlot = i; paused = true; stopHold();
  $('wpick').querySelector('h2')!.textContent = t('ELIGE UN ARMA');
  $('wpick').querySelector('p')!.textContent = t('Para este hueco de la muralla.');
  const list = $('wlist'); list.innerHTML = '';
  for (const w of WEAPONS) {
    const c = g.openCost(i, w.id), el = document.createElement('div');
    el.className = 'card';
    const good = (Object.keys(KIND_INFO) as CostaKind[]).filter(k => KIND_INFO[k].best === w.id || (w.id === 'luz' && k === 'swarm')).map(k => KIND_INFO[k].icon + ' ' + KIND_INFO[k].name).join(', ');
    el.innerHTML = `<div><b>${w.icon} ${esc(w.name)}</b><span>${esc(w.desc)}${good ? '<br><i style="color:#ffe27a;font-style:normal">' + L('Fuerte contra: ', 'Strong vs: ') + esc(good) + '</i>' : ''}</span></div><button${g.pearls < c ? ' disabled' : ''}>${c}</button>`;
    el.querySelector('button')!.addEventListener('click', () => {
      if (g && g.openSlot(i, w.id)) { sfx.buy(); closePicker(); updatePanel(); updateHud(); }
    });
    list.appendChild(el);
  }
  $('wpick').classList.add('on');
}
/** Forma final (nivel 6) de cada rama: nombre y efecto extra [es, en]. */
const WMAX: Record<string, { n: [string, string]; d: [string, string] }> = {
  'canon-1': { n: ['Coloso', 'Colossus'], d: ['Más área y la bala deja a todos ardiendo.', 'Wider area; the shell leaves everything burning.'] },
  'canon-2': { n: ['Tormenta de plomo', 'Lead Storm'], d: ['Dispara cinco balas a la vez.', 'Fires five shots at once.'] },
  'ballesta-1': { n: ['Gran Escorpión', 'Great Scorpion'], d: ['El virote atraviesa y alcanza a otra criatura.', 'The bolt pierces and hits another creature.'] },
  'ballesta-2': { n: ['Ráfaga', 'Burst'], d: ['Un virote más por disparo.', 'One more bolt per shot.'] },
  'mortero-1': { n: ['Volcán', 'Volcano'], d: ['Más área y las criaturas arden el doble de tiempo.', 'Wider area; creatures burn twice as long.'] },
  'mortero-2': { n: ['Colmena', 'Hive'], d: ['La bomba se parte en seis explosiones.', 'The bomb splits into six blasts.'] },
  'luz-1': { n: ['Faro solar', 'Solar Beacon'], d: ['Destella más seguido y ciega más tiempo.', 'Flashes more often and blinds for longer.'] },
  'luz-2': { n: ['Rayo del sol', 'Sunray'], d: ['Alcanza a una criatura extra con su haz.', 'Its beam hits one extra creature.'] },
};
/** Dibuja en un canvas la imagen del arma (base + cabeza mirando al mar) para el árbol de ramas. */
function weaponPreview(cv: HTMLCanvasElement, w: WeaponId, br: number, col: string, fin = false): boolean {
  const c = cv.getContext('2d')!, S = cv.width;
  c.clearRect(0, 0, S, S);
  const wid = br ? `${w}-${br}` + (fin && hasWeaponIcon(`${w}-${br}-max`) ? '-max' : '') : w;
  if (hasWeaponIcon(wid)) { const ic = weaponIcon(wid); if (!ic) return false; c.drawImage(ic, 0, 0, S, S); return true; }
  const gl = c.createRadialGradient(S / 2, S * 0.62, 2, S / 2, S * 0.62, S * 0.5); gl.addColorStop(0, col + '55'); gl.addColorStop(1, col + '00');
  c.fillStyle = gl; c.fillRect(0, 0, S, S);
  const art = weaponArtOf(w, br, fin && hasMaxArt(w, br));
  if (!art) return false;
  const own = br === 0 || hasEvoArt(w, br), sc = (S / art.px) * (own ? 1.55 : 1.75), ox = S / 2 - art.ox * sc, oy = S * 0.78 - art.oy * sc;
  c.drawImage(art.base, 0, 0, art.px, art.px, ox, oy, art.px * sc, art.px * sc);
  c.drawImage(art.head, 0, 12 * art.px, art.px, art.px, ox, oy, art.px * sc, art.px * sc);
  // Mientras la forma evolucionada no tiene modelo propio, se distingue por su emblema
  if (!own) { const wb = WBRANCHES.find(q => q.w === w && q.br === br); if (wb) { c.font = `${S * 0.28}px system-ui`; c.textAlign = 'right'; c.fillText(wb.icon, S - 4, S * 0.3); } }
  return true;
}
/** Especialización del nivel 4: árbol gráfico. Arriba la forma actual y su camino (niveles 1-3), abajo dos formas nuevas unidas por ramas. */
function openBranch(i: number) {
  if (!g || g.over) return;
  const s = g.slots[i]; if (!s.w) return;
  pickSlot = i; paused = true; stopHold();
  $('wpick').querySelector('h2')!.textContent = t('ELIGE SU ESPECIALIZACIÓN');
  $('wpick').querySelector('p')!.textContent = L('Nivel 4: esta elección es para toda la partida.', 'Level 4: this choice lasts the whole run.');
  const list = $('wlist'); list.innerHTML = '';
  const c = g.upCost(i), WI = WEAPONS.find(x => x.id === s.w)!, bs = WBRANCHES.filter(x => x.w === s.w);
  const tree = document.createElement('div'); tree.className = 'btree';
  tree.innerHTML = `<div class="broot" style="--bc:${WI.col}"><canvas width="96" height="96"></canvas><b>${esc(t(WI.name))}</b><span class="bsteps">${[1, 2, 3].map(n => `<i class="on">${n}</i>`).join('')}<i class="next">4</i></span></div>
    <svg class="blines" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M50 0 V10 M50 10 H22 V30 M50 10 H78 V30" fill="none"/></svg>
    <div class="bkids"></div>`;
  weaponPreview(tree.querySelector('canvas')!, s.w!, 0, WI.col);
  const kids = tree.querySelector('.bkids')!;
  for (const b of bs) {
    const col = WBRANCH_COL[b.w + '-' + b.br] || WI.col, chips = (WBRANCH_CHIPS[b.w + '-' + b.br] || []).map(([es, en]) => `<em>${esc(L(es, en))}</em>`).join('');
    const el = document.createElement('div'); el.className = 'bkid'; el.style.setProperty('--bc', col);
    el.innerHTML = `<canvas width="96" height="96"></canvas><b>${b.icon} ${esc(b.name)}</b><span>${esc(b.desc)}</span><div class="bchips">${chips}</div><button${g.pearls < c ? ' disabled' : ''}>${c}</button>`;
    weaponPreview(el.querySelector('canvas')!, s.w!, b.br, col);
    el.querySelector('button')!.addEventListener('click', () => {
      if (g && g.upSlot(i, b.br)) { sfx.card(); closePicker(); updatePanel(); updateHud(); }
    });
    kids.appendChild(el);
  }
  list.appendChild(tree);
  $('wpick').classList.add('on');
}
function closePicker() { pickSlot = -1; $('wpick').classList.remove('on'); paused = false; }
$('wcancel').addEventListener('click', () => { sfx.click(); closePicker(); });

/** Ícono de un hueco: el arma 3D (con la forma de su rama) sobre un fondo de su color, el «+» si hay un hueco por abrir o el candado si no. */
function slotIcon(b: (typeof slotBtns)[number], state: 'weapon' | 'free' | 'locked', w?: WeaponId, br = 0, fin = false) {
  const key = state + (w || '') + br + (fin ? 'M' : '');
  if (b.key === key) return;
  if (state !== 'weapon') b.key = key;
  const c = b.cv.getContext('2d')!, S = b.cv.width;
  c.clearRect(0, 0, S, S);
  if (state === 'weapon' && w) {
    if (weaponPreview(b.cv, w, br, br ? (WBRANCH_COL[w + '-' + br] || '#fff') : (WEAPONS.find(x => x.id === w)?.col || '#fff'), fin)) b.key = key; // si el arte aún no cargó, se reintenta en la próxima actualización
    return;
  }
  const sid = state === 'free' ? 'libre' : 'bloq';
  if (hasWeaponIcon(sid)) { const ic = weaponIcon(sid); if (ic) { c.drawImage(ic, 0, 0, S, S); b.key = key; } else b.key = ''; return; }
  const col = state === 'free' ? '#7af3e1' : '#8497b0', g1 = c.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S * 0.5);
  g1.addColorStop(0, col + '55'); g1.addColorStop(1, col + '00'); c.fillStyle = g1; c.fillRect(0, 0, S, S);
  c.lineCap = 'round'; c.strokeStyle = col; c.fillStyle = col;
  if (state === 'free') {
    c.lineWidth = 6; c.beginPath(); c.ellipse(S / 2, S * 0.56, S * 0.34, S * 0.17, 0, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 9; c.beginPath(); c.moveTo(S / 2, S * 0.28); c.lineTo(S / 2, S * 0.7); c.moveTo(S * 0.3, S * 0.49); c.lineTo(S * 0.7, S * 0.49); c.stroke();
  } else {
    c.lineWidth = 7; c.beginPath(); c.arc(S / 2, S * 0.4, S * 0.15, Math.PI, 0); c.stroke();
    c.beginPath(); c.roundRect(S * 0.3, S * 0.4, S * 0.4, S * 0.3, 6); c.fill();
    c.fillStyle = '#0c1626'; c.beginPath(); c.arc(S / 2, S * 0.53, 5, 0, Math.PI * 2); c.fill(); c.fillRect(S / 2 - 2.2, S * 0.53, 4.4, 10);
  }
}
function buildSlotCards() {
  const grid = $('grid');
  for (let i = 0; i < COSTA.slotX.length; i++) {
    const el = document.createElement('button');
    el.className = 'up t3 slot';
    el.innerHTML = '<div class="wic"><canvas width="112" height="112"></canvas><em class="lv"></em></div><div class="wtx"><div class="n"></div><div class="v"></div><div class="pips"></div><div class="k"></div></div>';
    holdToBuy(el, () => {
      if (!g || g.mode !== 'costa') return;
      const s = g.slots[i];
      if (!s.open && !g.slotAvail(i)) showHint(L(`Este hueco se abre en la oleada ${COSTA.slotWave[i]}`, `This slot opens on wave ${COSTA.slotWave[i]}`));
    }, () => {
      if (!g || paused || g.over) return false;
      const s = g.slots[i];
      if (!s.open) { if (g.slotAvail(i)) openPicker(i); return false; }
      if (g.needsBranch(i)) { if (g.pearls >= g.upCost(i)) openBranch(i); else showHint(L('Junta perlas para elegir su especialización', 'Save pearls to pick its specialization')); return false; }
      const ok = g.upSlot(i);
      if (ok) {
        sfx.buy(); updatePanel(); updateHud();
        const sl = g.slots[i], fm = sl.br && sl.lv >= COSTA.maxLv ? WMAX[sl.w + '-' + sl.br] : undefined;
        if (fm) { toast('★ ' + L(fm.n[0], fm.n[1]), L(fm.d[0], fm.d[1])); sfx.ach(); }
      }
      return ok;
    });
    el.style.display = 'none';
    grid.appendChild(el);
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    slotBtns.push({ el, n: q('.n'), lv: q('.lv'), v: q('.v'), k: q('.k'), cv: q('canvas') as HTMLCanvasElement, pips: q('.pips'), key: '' });
  }
}

function buildPanel() {
  const grid = $('grid');
  buildSlotCards();
  for (const d of DEFS) {
    const el = document.createElement('button');
    el.className = 'up t' + d.tab;
    el.innerHTML = '<div class="top"><div class="ic' + (UP_ART['up-' + d.id] ? ' img' : '') + '">' + (UP_ART['up-' + d.id] ? `<img src="${UP_ART['up-' + d.id]}" alt="" draggable="false">` : (ICONS[d.id] || '')) + '<em class="lv"></em></div><div class="n"></div></div><div class="v"></div><div class="k"></div>';
    holdToBuy(el, () => {
      showHint('<b>' + d.name + ':</b> ' + (HINTS[d.id] || L('mejora de ', 'upgrade: ') + tabName(d.tab).toLowerCase()));
    }, () => {
      if (!g || paused || g.over) return false;
      const ok = g.buy(d.id);
      if (ok) { freshUps.delete(d.id); updatePanel(); updateHud(); if (d.id === 'dmg') guideNext(0); else if (d.id === 'hp') guideNext(3); }
      return ok;
    });
    el.style.display = d.tab === 0 ? '' : 'none';
    grid.appendChild(el);
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    btns.push({ id: d.id, tab: d.tab, el, n: q('.n'), lv: q('.lv'), v: q('.v'), k: q('.k') });
  }
  TABS.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'tab'; b.innerHTML = (UP_ART['tab-' + i] ? `<img src="${UP_ART['tab-' + i]}" alt="" draggable="false">` : TAB_ICONS[i]) + '<span>' + tabName(i) + '</span><span class="dot"></span>';
    b.addEventListener('click', () => {
      stopHold();
      sfx.click();
      const dock = $('dock');
      if (!tabOpen(i)) return;
      for (const d of DEFS) if (d.tab === tab && tab !== i) freshUps.delete(d.id);
      if (tab === i && !dock.classList.contains('closed')) dock.classList.add('closed');
      else { tab = i; dock.classList.remove('closed'); }
      updatePanel();
      if (guideStep === 3) guideShow();
    });
    $('tabs').appendChild(b);
  });
}

/** Mejoras que acaban de aparecer (llevan la etiqueta NUEVO hasta que se compran o se mira su pestaña). */
const freshUps = new Set<string>();
/** Lleva la vista a la mejora nueva: abre su pestaña y centra su botón en la fila para que se vea. */
function showFreshUp(ups: { id: string; tab: number }[]) {
  const f = ups.find(x => g && g.isOpen(x.id));
  if (f && tabOpen(f.tab) && !(g && g.mode === 'costa' && f.tab === 3)) { tab = f.tab; $('dock').classList.remove('closed'); }
  updatePanel();
  const o = f && btns.find(b => b.id === f.id);
  if (o) { const sh = $('sheet'), r = o.el.getBoundingClientRect(), sr = sh.getBoundingClientRect(); sh.scrollTo({ left: sh.scrollLeft + r.left - sr.left - (sr.width - r.width) / 2, behavior: 'smooth' }); }
}
const tabOpen = (i: number) => !!g && (g.mode === 'costa' && i === 3 || DEFS.some(d => d.tab === i && g!.isOpen(d.id)));

function updatePanel() {
  if (!g) return;
  if (!tabOpen(tab)) tab = 0;
  const costa = g.mode === 'costa';
  slotBtns.forEach((b, i) => {
    const show = costa && tab === 3, s = g!.slots[i];
    b.el.style.display = show ? '' : 'none';
    if (!show) return;
    const avail = g!.slotAvail(i);
    if (s.open && s.w) {
      const W = WEAPONS.find(w => w.id === s.w)!, c = g!.upCost(i), max = !isFinite(c);
      const B = WBRANCHES.find(x => x.w === s.w && x.br === s.br);
      const fin = !!B && s.lv >= COSTA.maxLv, FM = fin ? WMAX[s.w + '-' + s.br] : undefined;
      b.n.textContent = FM ? L(FM.n[0], FM.n[1]) : (B ? B.name : W.name); b.lv.textContent = String(s.lv);
      slotIcon(b, 'weapon', s.w!, s.br, fin);
      b.pips.innerHTML = Array.from({ length: COSTA.maxLv }, (_, n) => `<i${n < s.lv ? ' class="on"' : ''}></i>`).join('');
      b.el.style.setProperty('--wc', (B ? WBRANCH_COL[s.w + '-' + s.br] : W.col) || W.col);
      b.v.innerHTML = max ? L('NIVEL MÁX', 'MAX LEVEL') : g!.needsBranch(i) ? '<span style="color:#ffe27a">' + L('¡Elige rama!', 'Pick a branch!') + '</span>' : L('Nivel ', 'Level ') + s.lv + ' <i>→ ' + (s.lv + 1) + '</i>';
      b.k.textContent = max ? '★' : String(c);
      b.el.classList.toggle('off', max || g!.pearls < c); b.el.classList.toggle('ready', !max && g!.pearls >= c);
    } else if (avail) {
      const c = Math.min(...WEAPONS.map(w => g!.openCost(i, w.id)));
      b.n.textContent = L('Hueco ', 'Slot ') + (i + 1); b.lv.textContent = ''; slotIcon(b, 'free'); b.pips.innerHTML = ''; b.el.style.setProperty('--wc', '#7af3e1');
      b.v.textContent = L('Elige un arma', 'Pick a weapon'); b.k.textContent = String(c);
      b.el.classList.toggle('off', g!.pearls < c); b.el.classList.toggle('ready', g!.pearls >= c);
    } else {
      b.n.textContent = L('Hueco ', 'Slot ') + (i + 1); b.lv.textContent = ''; slotIcon(b, 'locked'); b.pips.innerHTML = ''; b.el.style.setProperty('--wc', '#8497b0');
      b.v.textContent = L('Ola ', 'Wave ') + COSTA.slotWave[i]; b.k.textContent = '';
      b.el.classList.add('off'); b.el.classList.remove('ready');
    }
  });
  for (const o of btns) {
    const show = o.tab === tab && g.isOpen(o.id) && !(costa && o.tab === 3);
    o.el.classList.toggle('new', freshUps.has(o.id));
    o.el.style.display = show ? '' : 'none';
    if (!show) continue;
    const d = DEFS.find(x => x.id === o.id)!;
    const key = d.id as keyof typeof g.st;
    const c = g.cost(d.id);
    o.n.textContent = d.name;
    o.lv.textContent = g.lv[d.id] ? String(g.lv[d.id]) : '';
    const mx = g.atMax(d.id);
    o.v.innerHTML = d.fmt(g.st[key]) + (mx ? '' : ' <i>→ ' + d.fmt(g.preview(d.id)[key]) + '</i>');
    o.k.textContent = mx ? t('MÁX') : String(c);
    o.el.classList.toggle('max', mx);
    o.el.classList.toggle('off', g.pearls < c);
    o.el.classList.toggle('ready', g.pearls >= c);
  }
  [...$('tabs').children].forEach((el, i) => {
    el.classList.toggle('on', i === tab);
    const open = tabOpen(i);
    el.classList.toggle('hid', !open);
    const lab = el.querySelector('span');
    if (lab && i === 3) lab.textContent = costa ? t('ARMAS') : tabName(3);
    const can = open && (costa && i === 3 ? g!.slots.some((s, k) => s.open ? isFinite(g!.upCost(k)) && g!.pearls >= g!.upCost(k) : g!.slotAvail(k) && g!.pearls >= Math.min(...WEAPONS.map(w => g!.openCost(k, w.id)))) : false) || open && DEFS.some(d => d.tab === i && g!.isOpen(d.id) && g!.pearls >= g!.cost(d.id));
    const isNew = DEFS.some(d => d.tab === i && freshUps.has(d.id));
    el.querySelector('.dot')!.classList.toggle('on', (can || isNew) && i !== tab);
  });
}

function updateHud() {
  if (!g) return;
  // La Travesía no usa perlas (se juega con cartas y madera)
  ($('pearls').parentElement as HTMLElement).style.display = g.mode === 'travesia' ? 'none' : '';
  if (g.mode === 'escolta' || g.mode === 'travesia' || g.mode === 'aguante' || g.mode === 'asedio' || g.mode === 'costa') {
    const tw = g.totalWaves;
    $('wave').firstChild!.nodeValue = t('OLEADA') + ' ' + Math.max(1, g.wave) + (tw ? '/' + tw : '');
    const info = MODES.find(m => m.id === g!.mode)!;
    const rec = save.modes?.[g.mode]?.best || 0;
    setIco($('best'), info.icon + ' ' + info.name + (
      g.mode === 'escolta' ? L(`\u00a0· Entregas ${g.deliveries}/${MODE_RULES.escolta.total}`, `\u00a0· Deliveries ${g.deliveries}/${MODE_RULES.escolta.total}`) + (g.ship && g.ship.phase !== 'gap' ? L(' · Barco ', ' · Ship ') + Math.ceil(g.ship.hp) : '')
      : g.mode === 'travesia' ? L(`\u00a0· ${Math.floor(g.missionProgress * 100)}% del viaje`, `\u00a0· ${Math.floor(g.missionProgress * 100)}% sailed`)
      : g.mode === 'aguante' ? L('\u00a0· Récord ', '\u00a0· Best ') + rec
      : ''));
    if (g.mode === 'travesia' || g.mode === 'escolta') $('wprog').style.width = g.missionProgress * 100 + '%';
    if (g.mode === 'travesia') {
      // Nivel del viaje (espuma dorada) y cajas en la cubierta
      $('tvxp').classList.add('on');
      $('tvlv').textContent = L('NV ', 'LV ') + g.tvLv;
      $('tvxpf').style.width = Math.min(100, (g.tvXp / tvNeed(g.tvLv)) * 100) + '%';
      const cg = $('tvcargo'); setIco(cg, `📦 ${g.cargo}/${g.cargoMax}`); cg.classList.toggle('low', g.cargo <= g.cargoMax / 2);
    }
  } else if (g.trial) {
    const T = g.trial, cr = tName(T.type);
    $('wave').firstChild!.nodeValue = t('OLEADA') + ' ' + g.shownWave + '/' + g.level!.waves;
    setIco($('best'), '🗼 ' + L('Prueba', 'Trial') + ' · ' + SKINS.find(s => s.id === T.id)!.name + ' ' + T.tier);
    const th = $('trialhud'), met = T.kills >= T.n;
    th.classList.add('on'); th.classList.toggle('ok', met);
    setIco(th, (met ? '✓ ' : '🎯 ') + `${cr} ${Math.min(T.kills, T.n)}/${T.n}` + (T.hpMin ? L(` · vida ≥ ${Math.round(T.hpMin * 100)}%`, ` · health ≥ ${Math.round(T.hpMin * 100)}%`) : ''));
  } else if (g.hunt && g.level) {
    const H = g.hunt, prep = g.wave < g.level.start, left = Math.max(0, HUNT_TIME - H.t);
    $('wave').firstChild!.nodeValue = t('CACERÍA');
    setIco($('best'), '🎯 ' + huntName(g.level.zi));
    const th = $('trialhud'); th.classList.add('on'); th.classList.toggle('ok', g.won);
    const txt = prep ? L('🛒 Prepárate: compra mejoras', '🛒 Get ready: buy upgrades') : `⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} · ${num(huntScore(H, g.won))} pts`;
    setIco(th, txt);
  } else if (g.level) {
    $('wave').firstChild!.nodeValue = t('OLEADA') + ' ' + g.shownWave + '/' + g.level.waves;
    setIco($('best'), runZone.name + '\u00a0· ' + t('NIVEL') + '\u00a0' + lvName(g.level.zi, g.level.n));
  } else {
    $('wave').firstChild!.nodeValue = t('OLEADA') + ' ' + Math.max(1, g.wave);
    setIco($('best'), (g.daily ? L('⭐ Desafío · ', '⭐ Challenge · ') : '') + runZone.name + (g.daily ? ' · ' + num(g.score) + ' pts' : L(' · Récord ', ' · Best ') + best()));
  }
  // Preparación antes de la primera oleada de un nivel: comprar con calma y tocar LISTO
  showSetup(g, () => { updatePanel(); updateHud(); });
  $('ready').classList.toggle('on', !!g.level && g.state === 'pause' && g.wave < g.level.start && g.pauseT > 0.4);
  if (g.tv) {
    const vb = $('volley');
    vb.style.setProperty('--p', String(1 - g.tv.bcd / ROUTE.volleyCd));
    vb.classList.toggle('cd', g.tv.bcd > 0);
    vb.querySelector('em')!.textContent = g.tv.bcd > 0 ? String(Math.ceil(g.tv.bcd)) : '';
  }
  if (g.mode === 'costa') {
    const vb = $('volley'), vm = 24;
    vb.style.setProperty('--p', String(1 - g.volleyCd / vm));
    vb.classList.toggle('cd', g.volleyCd > 0);
    vb.querySelector('em')!.textContent = g.volleyCd > 0 ? String(Math.ceil(g.volleyCd)) : '';
    const pv = g.costaPreview;
    $('cnext').classList.toggle('on', !!pv && g.wave >= 1);
    if (pv) {
      const order: CostaKind[] = ['armor', 'fast', 'swarm'];
      const cards = order.filter(k => pv.c[k] > 0).map(k => {
        const ki = KIND_INFO[k], w = WEAPONS.find(x => x.id === ki.best)!;
        const ic = weaponIcon(w.id);
        const tw = ic ? `<img src="${ic.src}" alt="">` : w.icon;
        // retratos de los enemigos de esa clase (los más numerosos primero)
        const faces = Object.entries(pv.types[k]).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([ty]) => BEST_ART[ty] ? `<img src="${BEST_ART[ty]}" alt="">` : ty === 'mega' ? '<span class="mg">☠️</span>' : '').join('');
        return `<div class="ck${pv.theme === k ? ' th' : ''}" style="--kc:${ki.col}"><div class="kn">${ki.icon} ${esc(ki.name)}</div><div class="kf">${faces}</div><div class="kc">×${pv.c[k]}</div><div class="kb">${L('Vence: ', 'Beat: ')}<span class="kt">${tw}</span></div></div>`;
      }).join('');
      const mega = Object.values(pv.types).some(o => o && o['mega']);
      const info = mega
        ? '<div class="crow"><div class="ck th" style="--kc:#ffb35c"><div class="kn">☠️ ' + t('MEGA BARCO PIRATA') + '</div><div class="kf">' + (BEST_ART.mega ? `<img src="${BEST_ART.mega}" alt="">` : '') + '</div><div class="kb">' + L('Rompe sus armas (mira naranja) y luego hunde el casco', 'Break its weapons (orange reticle), then sink the hull') + '</div></div></div>'
        : '<div class="crow">' + cards + '</div><div class="cft">' + L('«Vence» = tu arma más eficaz contra ellos', '«Beat» = your most effective weapon against them') + '</div>';
      $('cnexttxt').innerHTML = emo('<div class="chd">' + L('PRÓXIMA OLEADA ', 'NEXT WAVE ') + '<b>' + pv.w + '</b>' + (pv.boss ? ' ☠️' : '') + '</div>' + info);
      $('earlyb').textContent = g.earlyBonus > 0 ? '+' + g.earlyBonus + ' ●' : '';
    }
  }
  $('pearls').textContent = String(g.pearls);
  tapDots.forEach((d, i) => d.classList.toggle('off', i >= Math.floor(g!.taps)));
  const cb = $('combo');
  if (g.combo >= 3) {
    if (g.combo !== comboShown) { cb.textContent = 'COMBO ×' + g.combo; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); comboShown = g.combo; }
    cb.classList.add('on');
  } else { cb.classList.remove('on'); comboShown = 0; }
  $('coral').textContent = String(Math.floor(g.coral));
  const st = g.st, p = Math.max(0, g.hp) / st.hp;
  $('hpfill').style.width = p * 100 + '%';
  $('hpfill').className = p > 0.6 ? 'ok' : p > 0.3 ? 'mid' : '';
  $('hpt').textContent = (g.mode === 'costa' ? L('Muralla ', 'Wall ') : g.mode === 'travesia' ? L('Barco ', 'Ship ') : L('Faro ', 'Lighthouse ')) + Math.ceil(Math.max(0, g.hp)) + ' / ' + Math.round(st.hp);
  $('sht').textContent = st.bar > 0 ? t('Barrera') + ' ' + Math.ceil(g.shield) + ' / ' + Math.round(st.bar) : '';
  $('shfill').style.width = st.bar > 0 ? (g.shield / st.bar) * 100 + '%' : '0';
  if (g.mode !== 'travesia' && g.mode !== 'escolta') $('wprog').style.width = g.waveProgress * 100 + '%';
  const md = $('mod');
  if (g.mod) { md.style.display = 'block'; md.className = g.mod.good ? 'good' : ''; md.innerHTML = g.mod.name + ' <i>· ' + g.mod.desc + '</i>'; } else md.style.display = 'none';
  const boss = g.boss;
  $('boss').style.display = boss ? 'block' : 'none';
  $('boss').classList.toggle('on', !!boss);
  if (boss) lastCardZone = cardZone();
  if (boss && boss.hp > 0 && apuroWave !== g.wave && g.bossFrac(boss) <= 0.25 && introT <= 0) { apuroWave = g.wave; const z = cardZone(); if (z) showBossCard(z, 'apuro', cardFb(z), 2, cardBg()); }
  if (boss) { $('bossname').textContent = bossName() + (boss.enraged ? L(' · FURIOSO', ' · ENRAGED') : ''); $('bossfill').style.width = g.bossFrac(boss) * 100 + '%'; }
  if (!g.over) playMusic(gameMusic(boss), boss ? 2 : 1);
  g.toolList.slice(0, TOOL_SLOTS).forEach((id, i) => {
    const sb = $('tool' + i), busy = id === 'buque' && !!g!.fleet, cd = g!.toolCds[id] || 0;
    sb.style.setProperty('--p', busy ? '0' : String(1 - cd / g!.toolMax(id)));
    sb.classList.toggle('cd', busy || cd > 0);
    sb.querySelector('em')!.textContent = busy ? '⚓' : cd > 0 ? String(Math.ceil(cd)) : '';
  });
  const fb = $('flash');
  fb.style.setProperty('--p', String(1 - g.flashCd / g.flashMax));
  fb.classList.toggle('cd', g.flashCd > 0);
  fb.querySelector('em')!.textContent = g.flashCd > 0 ? String(Math.ceil(g.flashCd)) : '';
}

/** Achica la letra de un texto hasta que quepa en su caja (mínimo `min` px). Sin tamaño en pantalla no hace nada. */
function fitText(el: HTMLElement, min: number) {
  el.style.fontSize = '';
  if (!el.clientWidth) return;
  let px = parseFloat(getComputedStyle(el).fontSize);
  while (px > min && (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)) { px = Math.max(min, px - 0.5); el.style.fontSize = px + 'px'; }
}
const fitAll = () => { fitText($('best'), 7.5); fitText($('lvltxt'), 10); fitText($('lvlsub'), 7.5); };
window.addEventListener('resize', () => requestAnimationFrame(fitAll));
// Al volver a verse (menú escondido → visible) o al cambiar de ancho se mide otra vez
try { const ro = new ResizeObserver(fitAll); ro.observe($('wave')); ro.observe(document.querySelector('#lvl .lvinfo')!); } catch { /* sin ResizeObserver */ }
document.fonts?.ready.then(fitAll).catch(() => { /* sin API de fuentes */ });

/** Texto del HUD que puede llevar íconos: solo se rehace cuando cambia. */
function setIco(el: HTMLElement, text: string) {
  if (el.dataset.t === text) return;
  el.dataset.t = text;
  el.innerHTML = emo(esc(text));
  // La línea bajo OLEADA se ajusta al espacio; con el mismo largo no se vuelve a medir (el puntaje cambia seguido)
  if (el.id === 'best' && el.dataset.len !== String(text.length)) { el.dataset.len = String(text.length); fitText(el, 7.5); }
}

/* ---------- Pantallas ---------- */
const OVS = ['jshop', 'oil', 'hunt', 'war', 'guild', 'profile', 'settings', 'stars', 'market', 'trials', 'arsenal', 'menu', 'over', 'shop', 'map', 'missions', 'pauseov', 'cards', 'achs', 'rank', 'coll', 'dailyrw', 'endless', 'modes', 'bestiary', 'yard'];
let backTo = 'menu';
function hideAll() { OVS.forEach(i => $(i).classList.remove('on')); }
function open(id: string, from = 'menu') {
  audio(); sfx.click(); hideAll(); backTo = from; $(id).classList.add('on');
  if (from === 'menu') ev('screen', { id });
  iconize($(id)); window.setTimeout(() => iconize($(id)), 400);
  if (TALLER.has(id)) playMusic(['taller', 'menu'], 0);
}
/** Pantallas del «taller» (mapa, arsenal, colección...): tienen su propia música; si no hay, la del menú. */
const TALLER = new Set(['hunt', 'war', 'guild', 'profile', 'yard', 'map', 'arsenal', 'coll', 'shop', 'market', 'achs', 'bestiary', 'trials', 'stars', 'modes', 'endless', 'missions', 'rank']);
/** Qué música pide la partida: la del modo o la del mundo; con un jefe, la suya (o seguir con la que suena). */
const WORLD_MUSIC = ['bahia', 'arrecife', 'helado', 'volcan', 'abismo', 'naufragios', 'tormenta'];
const MODE_MUSIC: Record<string, string> = { costa: 'costa', asedio: 'asedio', travesia: 'travesia', escolta: 'escolta' };
/** Pistas que aún no existen: suena otra parecida (Titán y Megabarco ya están hechas en Suno, faltan descargar; mares 6-7 sin pista propia). */
const BOSS_MUSIC_ALT: Record<string, string> = { titan: 'kraken', megabarco: 'capitan', hidra: 'serpiente', tormenta: 'leviatan' };
const WORLD_MUSIC_ALT: Record<string, string> = { naufragios: 'abismo', tormenta: 'volcan' };
function gameMusic(boss: Game['enemies'][number] | null): string[] {
  if (!g) return ['menu'];
  const w = MODE_MUSIC[g.mode] || g.zone.id;
  const base = WORLD_MUSIC_ALT[w] ? [w, WORLD_MUSIC_ALT[w]] : [w];
  if (!boss) return base;
  const zi = Math.max(0, WORLD_MUSIC.indexOf(g.zone.id));
  const bt = boss.type === 'mega' ? 'megabarco' : boss.type === 'captain' ? 'capitan' : boss.kr ? boss.kr.kind : EPIC_KINDS[zi];
  return [bt, ...(BOSS_MUSIC_ALT[bt] ? [BOSS_MUSIC_ALT[bt]] : []), '*', ...base];
}

/* ---------- Menú que se abre poco a poco (Fase 3) ----------
   Un jugador nuevo ve solo JUGAR; cada ficha aparece cuando sirve para algo, con la etiqueta NUEVO
   hasta que la toca. En modo beta (#beta) se ve todo. */
const cleared = (n: number) => UNLOCK_ALL || starsOf(save, 0, n) > 0;
/** Qué es cada opción nueva del menú, para llevar al jugador directo a ella cuando se abre. */
const MENU_INFO: Record<string, [string, string]> = {
  mapbtn: ['Elige tu siguiente nivel y mira las estrellas que llevas.', 'Pick your next level and see your stars.'],
  misbtn: ['Misiones del día: dan coral y un cofre.', 'Daily missions: they give coral and a chest.'],
  shopbtn: ['Gasta coral en mejoras permanentes para tu faro.', 'Spend coral on permanent upgrades for your lighthouse.'],
  endbtn: ['Otros modos de juego, cada uno con sus recompensas.', 'Other game modes, each with its own rewards.'],
  achbtn: ['Metas con premio: reclámalas cuando las cumplas.', 'Goals with rewards: claim them when you reach them.'],
  trialbtn: ['Retos para ganar faros nuevos.', 'Challenges to win new lighthouses.'],
  arsbtn: ['El equipo que fabricas jugando cada modo.', 'The gear you craft by playing each mode.'],
  collbtn: ['Faros y bombillas con ventajas para tus partidas.', 'Lighthouses and bulbs with perks for your runs.'],
  guildbtn: ['Únete a un gremio con otros fareros.', 'Join a guild with other keepers.'],
};
let gotoId = '', gotoAct: (() => void) | null = null;
function offerGoto(id: string, name: string) {
  const info = MENU_INFO[id]; if (!info) return;
  gotoId = id; gotoAct = null; $('gotoov').classList.remove('seal');
  $('gototitle').textContent = name;
  (document.querySelector('#gotoov .gotonew') as HTMLElement).textContent = '✨ ' + L('NUEVO EN EL MENÚ', 'NEW IN THE MENU');
  $('gototext').textContent = L(info[0], info[1]);
  $('gotogo').textContent = L('¡IR AHORA!', 'GO NOW!'); $('gotolater').textContent = L('DESPUÉS', 'LATER');
  $('gotoov').classList.add('on'); sfx.card();
}
$('gotogo').addEventListener('click', () => {
  $('gotoov').classList.remove('on'); sfx.click();
  if (gotoAct) { const a = gotoAct; gotoAct = null; a(); return; }
  markMenuSeen(gotoId); ev('menu_goto', { id: gotoId }); $(gotoId).click();
});
/* ---------- Historia por sellos: páginas de la Bitácora del Capitán ---------- */
function sealGo(go: string) {
  if (go === 'play') { start(false, nextLevel(save)); return; }
  markMenuSeen(go); $(go).click();
}
/** Página de la Bitácora: un sello nuevo (te manda al modo) o uno cumplido (sigue la historia). */
function showSeal(x: Seal, done: boolean) {
  const [c, need] = x.prog(save);
  $('gotoov').classList.add('seal');
  (document.querySelector('#gotoov .gotonew') as HTMLElement).textContent = '📜 ' + (done ? L('SELLO CUMPLIDO', 'SEAL BROKEN') : L('BITÁCORA DEL CAPITÁN', "CAPTAIN'S LOG"));
  $('gototitle').textContent = L(x.title[0], x.title[1]);
  $('gototext').innerHTML = done ? esc(L(x.done[0], x.done[1]))
    : `<i>${esc(L(x.story[0], x.story[1]))}</i><span class="sealtask"><b>${L('Para seguir la historia:', 'To continue the story:')}</b> ${esc(L(x.task[0], x.task[1]))}${need > 1 ? ` · ${c}/${need}` : ''}</span>`;
  const go = done ? x.doneGo : x.go;
  $('gotogo').textContent = done ? (go === 'play' ? L('¡SEGUIR LA HISTORIA!', 'CONTINUE THE STORY!') : L('¡IR AHORA!', 'GO NOW!')) : L('¡IR AHORA!', 'GO NOW!');
  $('gotolater').textContent = done ? L('CERRAR', 'CLOSE') : L('DESPUÉS', 'LATER');
  gotoAct = () => { ev(done ? 'seal_go_done' : 'seal_go', { id: x.id }); sealGo(go); };
  $('gotoov').classList.add('on'); sfx.card();
}
/** Al volver al menú: primero los sellos (cumplido o nuevo), una página a la vez. Devuelve si va a mostrar una. */
let sealPending = false;
function storyCheck(): boolean {
  if (UNLOCK_ALL) return false;
  if (sealPending) return true;
  const st = save.story = save.story || { done: [], shown: [] };
  let page: [Seal, boolean] | null = null;
  for (const x of SEALS) {
    const trig = starsOf(save, x.at[0], x.at[1]) > 0;
    if (!trig) continue;
    const d = sealDone(save, x);
    if (d && !st.shown.includes(x.id)) { st.shown.push(x.id, x.id + ':ok'); continue; } // ya lo había cumplido: sin página
    if (!d && !st.shown.includes(x.id)) { page = [x, false]; break; }
    if (d && !st.shown.includes(x.id + ':ok')) { page = [x, true]; break; }
  }
  if (!page) { persist(save); return false; }
  const [x, done] = page;
  // lo que abre este sello ya no se ofrece aparte
  const told = save.menuTold = save.menuTold || [];
  for (const id of [x.go, x.doneGo]) if (id !== 'play' && !told.includes(id)) told.push(id);
  let tries = 0; sealPending = true;
  const tryShow = () => {
    if (!$('menu').classList.contains('on') || ++tries > 15) { sealPending = false; return; }
    if (document.querySelector('.ov.on:not(#menu)') || $('gotoov').classList.contains('on')) { setTimeout(tryShow, 1200); return; }
    sealPending = false; st.shown.push(done ? x.id + ':ok' : x.id); persist(save); ev('seal_page', { id: x.id, done }); showSeal(x, done);
  };
  setTimeout(tryShow, 700);
  return true;
}
$('gotolater').addEventListener('click', () => { $('gotoov').classList.remove('on'); sfx.click(); });

const MENU_OPEN: [string, () => boolean, string, string][] = [
  ['mapbtn', () => cleared(1), 'Niveles', 'Levels'],
  ['misbtn', () => cleared(3), 'Misiones diarias', 'Daily missions'],
  ['shopbtn', () => cleared(2), 'Investigación', 'Research'],
  ['endbtn', () => modeOpen('aguante'), 'Modos de juego', 'Game modes'],
  ['achbtn', () => cleared(5), 'Logros', 'Achievements'],
  ['trialbtn', () => cleared(9), 'Pruebas del faro', 'Lighthouse trials'],
  ['arsbtn', () => cleared(5) && !!sealById('aguante') && sealDone(save, sealById('aguante')!) || !!save.gear && (Object.keys(save.gear.own).length > 0 || Object.values(save.gear.prov).some(n => n > 0)), 'Arsenal', 'Arsenal'],
  ['collbtn', () => cleared(9), 'Colección', 'Collection'],
  ['guildbtn', () => !JEST && (levelUnlocked(save, 1, 1) || !!save.guild), 'Gremios', 'Guilds'],
];
function menuReveal() {
  const seen = save.menuSeen = save.menuSeen || [];
  const fresh: string[] = [];
  let shown = 0;
  for (const [id, ok, es, en] of MENU_OPEN) {
    const el = $(id), on = UNLOCK_ALL || ok();
    el.dataset.new = t('NUEVO');
    el.style.display = on ? '' : 'none';
    if (!on) continue;
    shown++;
    const isNew = !UNLOCK_ALL && !seen.includes(id);
    el.classList.toggle('fresh', isNew);
    if (isNew && !el.dataset.told) { el.dataset.told = '1'; fresh.push(L(es, en)); ev('menu_new', { id, runs: save.runs }); }
  }
  (document.querySelector('#menu .mgrid') as HTMLElement).style.display = shown ? '' : 'none';
  // El desafío diario y el cofre aparecen cuando ya jugaste un poco
  $('drow').style.display = UNLOCK_ALL || endlessUnlocked(save) ? '' : 'none';
  $('chest').style.display = UNLOCK_ALL || save.runs >= 1 ? '' : 'none';
  $('play').classList.toggle('first', !UNLOCK_ALL && save.runs === 0);
  // Lo primero que se abrió se ofrece con «¡IR AHORA!» (una sola vez); lo demás queda con su etiqueta NUEVO
  const storyPage = storyCheck();
  if (!save.menuTold) { save.menuTold = MENU_OPEN.filter(([, ok]) => ok()).map(([id]) => id); persist(save); } // jugadores que ya tenían cosas abiertas: no se les ofrece de golpe
  const told = save.menuTold;
  const offer = MENU_OPEN.find(([id, ok]) => !UNLOCK_ALL && ok() && !seen.includes(id) && !told.includes(id));
  if (storyPage) { /* la página de la Bitácora va primero; lo demás queda con su NUEVO */ }
  else if (offer && save.runs > 0 && MENU_INFO[offer[0]]) {
    // Espera a que el menú esté libre (p. ej. después del premio diario) y entonces lo ofrece, una sola vez
    let tries = 0;
    const tryOffer = () => {
      if (!$('menu').classList.contains('on') || ++tries > 12) return;
      if (document.querySelector('.ov.on:not(#menu)')) { setTimeout(tryOffer, 1200); return; }
      told.push(offer[0]); persist(save); offerGoto(offer[0], L(offer[2], offer[3]));
    };
    setTimeout(tryOffer, 900);
  } else if (fresh.length && save.runs > 0) setTimeout(() => { if ($('menu').classList.contains('on')) toast('✨ ' + L('Nuevo en el menú', 'New in the menu'), fresh.join(' · ')); }, 900);
}
function markMenuSeen(id: string) {
  const seen = save.menuSeen = save.menuSeen || [];
  if (!seen.includes(id)) { seen.push(id); $(id).classList.remove('fresh'); persist(save); }
}
for (const [id] of MENU_OPEN) $(id).addEventListener('pointerdown', () => markMenuSeen(id));

function showMenu() {
  requestAnimationFrame(() => requestAnimationFrame(placeFloat));
  g = null;
  if (arsSeen && save.gear) { clearNew(save.gear, arsSeen); arsSeen = null; persist(save); }
  endT = -1; view.dim = view.death = view.win = 0; $('app').classList.remove('ending');
  introT = 0; camFocus.x = camFocus.y = 0; camFocus.z = 1; stage.classList.remove('cine');
  setMusicPaused(false); playMusic(['menu'], 0);
  for (const id of ['flash', 'aim', 'taps', 'frostw', 'mod', 'boss']) $(id).style.display = 'none';
  hideTools(); $('volley').classList.remove('on');
  $('tvroute').classList.remove('on'); $('tvcards').classList.remove('on');
  guildBtnUI(); warBtnUI(); warCheck(); warSync();
  if (JEST) jestMenu(save.runs);
  runHunt = false; huntBtnUI(); huntSync();
  // Al llegar a farero nivel 8 se ofrece elegir bando (una vez)
  if (!JEST && !side().id && !side().asked && levelOf(save.xp || 0).lv >= SIDE_LV && save.runs > 0) setTimeout(() => { if ($('menu').classList.contains('on') && !side().asked) openWar(); }, 900);
  const z = zone();
  void z;
  const nl = nextLevel(save);
  $('menuinfo').innerHTML = `<button class="chip" id="starchip">${starIco(18)}<b>${totalStars(save)}</b></button><button class="chip" id="coralchip">${coralIco(18)}<b>${Math.floor(save.coral)}</b><i class="plus">+</i></button>` + (!OIL_ON || (oilFree() && !DEV) ? '' : `<button class="chip" id="oilchip">🪔<b></b><small></small></button>`) + (JEST || SHOP_SIM || save.runs > 0 ? `<button class="chip" id="goldchip">🪙<b>${SHOP_SIM ? L('TIENDA', 'STORE') : shopOf(save).gold}</b><i class="plus">+</i></button>` : '');
  document.getElementById('goldchip')?.addEventListener('click', () => openShop());
  document.getElementById('oilchip')?.addEventListener('click', () => openOil()); oilChip();
  $('starchip').addEventListener('click', () => { buildStars(); open('stars'); });
  $('coralchip').addEventListener('click', () => { mtab = 0; buildMarket(); open('market'); });
  $('playtxt').textContent = t('JUGAR');
  const seal = UNLOCK_ALL ? undefined : activeSeal(save);
  $('playsub').textContent = seal ? '📜 ' + L(seal.task[0], seal.task[1]) + (seal.prog(save)[1] > 1 ? ` · ${seal.prog(save)[0]}/${seal.prog(save)[1]}` : '')
    : t('NIVEL') + ' ' + lvName(nl.zi, nl.n) + ' · ' + ZONES[nl.zi].name;
  const anyMode = modeOpen('aguante');
  $('endbtn').classList.toggle('lock', !anyMode);
  $('endbtn').querySelector('span')!.textContent = t('MODOS');
  syncSettings();
  const cz = challengeZone(), done = save.challenge?.date === today();
  const dbtn = $<HTMLButtonElement>('daily');
  dbtn.disabled = done || !endlessUnlocked(save);
  $('dailyinfo').textContent = !endlessUnlocked(save) ? L('Se desbloquea al superar el nivel 1-10', 'Unlocks after beating level 1-10') : done
    ? L(`Hoy: oleada ${save.challenge!.wave} · ${num(save.challenge!.score)} pts · vuelve mañana`, `Today: wave ${save.challenge!.wave} · ${num(save.challenge!.score)} pts · come back tomorrow`)
    : L(`${cz.name}\u00a0· 1\u00a0intento`, `${cz.name}\u00a0· 1\u00a0try`);
  updateBadges();
  levelUI();
  chestUI();
  menuReveal();
  if (save.runs > 0) profNotice();
  hideAll();
  $('menu').classList.add('on');
  if (dailyPending() && save.runs > 0) setTimeout(() => { if ($('menu').classList.contains('on')) showDaily(); }, 500);
}

function updateBadges() {
  ensureDaily(save);
  const n = readyMissions(save);
  for (const id of ['misbadge', 'misbadge2']) { const b = $(id); b.textContent = String(n); b.classList.toggle('on', n > 0); }
}

/** Posición de cada nodo del árbol de investigación: [columna 0-2, fila]. */
const TREE_POS: Record<string, [number, number]> = {
  dmg: [0, 0], spd: [2, 0], pcrit: [0, 1], twin: [2, 1], turret: [1, 2],
  hull: [1, 0], prep: [0, 1], pbar: [2, 1], flash: [0, 2], revive: [2, 2],
  pearl: [0, 0], coral: [1, 0], start: [2, 0], interest: [0, 1], cards: [2, 1], reroll: [2, 2],
};
let rsel: string | null = null, rjust = '';
/** Color de cada rama: luz cálida, muralla de piedra azulada, mareas turquesa. */
const BRANCH_COL = ['#ffcf6a', '#8fd0ff', '#3fd7c4'];
const LOCK_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const permIc = (id: string) => RES_ART['perm-' + id] ? `<img src="${RES_ART['perm-' + id]}" alt="">` : PERM_ICONS[id] || '';
const coralIc = () => RES_ART.coral ? `<img src="${RES_ART.coral}" alt="">` : '◆';
/** Texto del efecto acumulado: multiplica el primer número de la descripción por el nivel. */
function buildShop() {
  $('shopcoral').innerHTML = `<span class="cchip"><i class="${RES_ART.coral ? 'img' : ''}">${coralIc()}</i>${Math.floor(save.coral)}</span><small>${L('coral para investigar', 'coral to research')}</small>`;
  const all = PERM.filter(x => x.branch === rtab);
  const tabs = $('rtabs'); tabs.innerHTML = '';
  BRANCHES.forEach((_, i) => {
    const ps = PERM.filter(x => x.branch === i);
    const have = ps.reduce((s, x) => s + (save.perm[x.id] || 0), 0), tot = ps.reduce((s, x) => s + x.max, 0);
    const can = ps.some(x => { const lv = save.perm[x.id] || 0; return lv < x.max && (!x.req || save.perm[x.req] > 0) && save.coral >= permCost(x, lv); });
    const el = document.createElement('button');
    el.className = (i === rtab ? 'on' : '') + (can ? ' can' : '');
    el.innerHTML = `${RES_ART['rama-' + i] ? `<img src="${RES_ART['rama-' + i]}" alt="">` : BRANCH_ICONS[i]}<span>${branchName(i)}</span><small>${have}/${tot}</small>`;
    el.addEventListener('click', () => { if (rtab !== i) { rtab = i; rsel = null; sfx.click(); buildShop(); } });
    tabs.appendChild(el);
  });
  const state = (p: typeof PERM[number]) => {
    const lv = save.perm[p.id] || 0, c = permCost(p, lv), maxed = lv >= p.max;
    const locked = !!p.req && !(save.perm[p.req] > 0);
    return { lv, c, maxed, locked, can: !maxed && !locked && save.coral >= c };
  };
  if (!rsel || !all.some(x => x.id === rsel)) rsel = (all.find(x => state(x).can) || all.find(x => !state(x).maxed && !state(x).locked) || all[0]).id;
  // Árbol: nodos en una cuadrícula de 3 columnas con líneas hacia su requisito
  const list = $('shoplist'); list.innerHTML = '';
  const rows = Math.max(...all.map(p => TREE_POS[p.id][1])) + 1;
  const W = 330, RH = 118, H = rows * RH, cx = (col: number) => W / 6 + col * W / 3, cy = (row: number) => 44 + row * RH;
  list.style.height = H + 'px';
  $('shop').style.setProperty('--bcol', BRANCH_COL[rtab]);
  let lines = '';
  for (const p of all) {
    if (!p.req) continue;
    const [c1, r1] = TREE_POS[p.req], [c2, r2] = TREE_POS[p.id], on = save.perm[p.req] > 0;
    const x1 = cx(c1), y1 = cy(r1), x2 = cx(c2), y2 = cy(r2), my = (y1 + y2) / 2;
    lines += `<path d="M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}" class="${on ? 'on' : ''}"/>`;
  }
  list.innerHTML = `<svg class="rlines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>`;
  for (const p of all) {
    const s = state(p), [col, row] = TREE_POS[p.id];
    const n = document.createElement('button');
    n.className = 'rnode' + (p.big ? ' key' : '') + (s.maxed ? ' max' : '') + (s.locked ? ' lock' : '') + (s.can ? ' can' : '') + (p.id === rsel ? ' sel' : '') + (p.id === rjust ? ' just' : '');
    n.style.left = (cx(col) / W * 100) + '%'; n.style.top = cy(row) + 'px';
    n.style.setProperty('--p', String(s.lv / p.max));
    n.innerHTML = `<span class="ring"><span class="core${RES_ART['perm-' + p.id] ? ' img' : ''}">${permIc(p.id)}${s.locked ? '<i class="lk">' + LOCK_SVG + '</i>' : ''}</span><em>${s.maxed ? L('MÁX', 'MAX') : s.lv + '/' + p.max}</em></span><b>${esc(p.name)}</b>`;
    n.addEventListener('click', () => { rsel = p.id; rjust = ''; sfx.click(); buildShop(); });
    list.appendChild(n);
  }
  rjust = '';
  // Detalle del nodo elegido
  const p = all.find(x => x.id === rsel)!, s = state(p), req = p.req ? PERM.find(x => x.id === p.req)! : null;
  const pips = p.max > 1 ? `<div class="pips">${Array.from({ length: p.max }, (_, i) => `<i class="${i < s.lv ? 'f' : ''}"></i>`).join('')}</div>` : '';
  const per = p.id === 'flash' ? '' : L(' por nivel', ' per level');
  let now = '';
  if (s.locked) now = `<span class="lk">${L('Requiere', 'Requires')} <b>${esc(req!.name)}</b></span>`;
  else if (p.max === 1) now = `<span>${esc(p.desc)}</span>`;
  else now = `<span>${L('Ahora', 'Now')}: <b>${s.lv ? esc(researchDescription(p, s.lv)) : '—'}</b>${s.maxed ? '' : ` <i>→</i> <b class="nx">${esc(researchDescription(p, s.lv + 1))}</b>`}</span><small>${p.id === 'flash' ? L('Reducción acumulada', 'Total reduction') : esc(researchDescription(p, 1)) + per}</small>`;
  const det = $('rdet');
  det.className = (p.big ? 'key' : '') + (s.maxed ? ' max' : '');
  det.innerHTML = `<div class="dh"><span class="dic${RES_ART['perm-' + p.id] ? ' img' : ''}">${permIc(p.id)}</span><div><b>${esc(p.name)}</b>${p.big ? `<small class="tag">${L('MEJORA CLAVE', 'KEY UPGRADE')}</small>` : `<small>${L('Nivel', 'Level')} ${s.lv} / ${p.max}</small>`}</div></div>${pips}<div class="fx">${now}</div>`;
  const b = document.createElement('button');
  b.className = 'rbuy';
  b.innerHTML = s.maxed ? L('COMPLETO', 'MAXED') : s.locked ? L('BLOQUEADO', 'LOCKED') : `${s.lv ? L('MEJORAR', 'UPGRADE') : L('INVESTIGAR', 'RESEARCH')} <span>${coralIc()} ${s.c}</span>`;
  b.disabled = !s.can;
  if (!s.maxed && !s.locked && !s.can) b.innerHTML += `<small>${L(`Te faltan ${s.c - Math.floor(save.coral)} ◆`, `${s.c - Math.floor(save.coral)} ◆ short`)}</small>`;
  b.addEventListener('click', () => {
    const t2 = state(p);
    if (!t2.can) return;
    save.coral -= t2.c; save.perm[p.id] = t2.lv + 1; persist(save); sfx.buy();
    rjust = p.id; achievements(); buildShop();
  });
  det.appendChild(b);
}

/** Mapa de la campaña: pestañas por mundo y 10 niveles con sus estrellas. */
let mapWorld = -1;
let mapSel = 0;
function buildMap() {
  if (mapWorld < 0) mapWorld = nextLevel(save).zi;
  const cur = nextLevel(save);
  const wStars = (zi: number) => { let s = 0; for (let n = 1; n <= LEVELS_PER_WORLD; n++) s += starsOf(save, zi, n); return s; };
  $('mapinfo').innerHTML = `<span class="mstar">★</span> ${totalStars(save)} <small>/ ${ZONES.length * LEVELS_PER_WORLD * 3}</small>`;
  // Mundos: medallones con el retrato del jefe
  const tabs = $('wtabs'); tabs.innerHTML = '';
  ZONES.forEach((z, i) => {
    const b = document.createElement('button');
    const open = levelUnlocked(save, i, 1), done = starsOf(save, i, LEVELS_PER_WORLD) > 0;
    b.className = 'wmed' + (i === mapWorld ? ' on' : '') + (open ? '' : ' lock') + (done ? ' done' : '');
    b.style.setProperty('--zr', z.ring);
    const art = bossArt[z.id];
    b.innerHTML = `<i>${art ? `<img src="${art}" alt="">` : ''}${open ? '' : `<em>${LOCK_SVG}</em>`}</i><span>${i + 1}</span>`;
    b.addEventListener('click', () => { sfx.click(); if (!open) { toast('🔒 ' + z.name, L('Vence al jefe del mundo anterior', 'Beat the previous world boss')); return; } mapWorld = i; mapSel = 0; buildMap(); });
    tabs.appendChild(b);
  });
  const z = ZONES[mapWorld], ws = wStars(mapWorld), wmax = LEVELS_PER_WORLD * 3;
  const head = $('worlddesc');
  head.style.setProperty('--zr', z.ring);
  head.innerHTML = `<div><b>${z.name}</b><span>${z.desc}</span></div><div class="wst"><span>★ ${ws}/${wmax}</span><div class="prog"><div style="width:${(ws / wmax) * 100}%"></div></div></div>`;
  // Camino de niveles: 1-5 de izquierda a derecha, 6-9 de vuelta y el jefe al final
  if (!mapSel || !levelUnlocked(save, mapWorld, mapSel)) {
    mapSel = cur.zi === mapWorld ? cur.n : 1;
    if (mapWorld < cur.zi) mapSel = LEVELS_PER_WORLD;
  }
  const grid = $('lvgrid'); grid.innerHTML = '';
  const pos = (n: number) => n <= 5 ? [n - 1, 0] : [10 - n, 1];
  const pts = Array.from({ length: LEVELS_PER_WORLD }, (_, i) => { const [c, r] = pos(i + 1); return [10 + c * 20, r ? 72 : 22]; });
  const seg = (i: number) => { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; return x1 === x2 ? `M${x1} ${y1} C${x1 + 9} ${y1 + 18} ${x2 + 9} ${y2 - 18} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`; };
  let svg = '<svg class="lvpath" viewBox="0 0 100 94" preserveAspectRatio="none">';
  for (let i = 0; i < LEVELS_PER_WORLD - 1; i++) svg += `<path d="${seg(i)}" class="${starsOf(save, mapWorld, i + 1) ? 'on' : ''}" vector-effect="non-scaling-stroke"/>`;
  grid.innerHTML = svg + '</svg>';
  for (let n = 1; n <= LEVELS_PER_WORLD; n++) {
    const open = levelUnlocked(save, mapWorld, n), st = starsOf(save, mapWorld, n), boss = n === LEVELS_PER_WORLD;
    const b = document.createElement('button');
    const [c, r] = pos(n);
    b.style.gridColumn = String(c + 1); b.style.gridRow = String(r + 1);
    b.className = 'lvn' + (open ? '' : ' lock') + (boss ? ' boss' : '') + (st ? ' won' : '') + (cur.zi === mapWorld && cur.n === n ? ' cur' : '') + (n === mapSel ? ' sel' : '');
    const face = boss && bossArt[z.id] ? `<img src="${bossArt[z.id]}" alt="">${open ? '' : `<em>${LOCK_SVG}</em>`}` : !open ? LOCK_SVG : `<b>${n}</b>`;
    b.innerHTML = `<i>${face}</i><small>${[0, 1, 2].map(k => `<u class="${k < st ? 'f' : ''}">★</u>`).join('')}</small>`;
    b.addEventListener('click', () => {
      if (!open) { sfx.click(); const sx = sealBlocking(save, mapWorld, n); if (sx && levelUnlocked(save, mapWorld, n, true)) { showSeal(sx, false); return; } toast('🔒 ' + L('Nivel ', 'Level ') + n, L('Supera el nivel anterior', 'Beat the previous level')); return; }
      sfx.click();
      if (mapSel === n) { start(false, { zi: mapWorld, n }); return; }
      mapSel = n; buildMap();
    });
    grid.appendChild(b);
  }
  // Ficha del nivel elegido
  const n = mapSel, st = starsOf(save, mapWorld, n), boss = n === LEVELS_PER_WORLD;
  const det = $('lvdet');
  det.className = boss ? 'boss' : '';
  det.innerHTML = `<div><b>${boss ? L('Jefe · ', 'Boss · ') + z.boss : L('Nivel ', 'Level ') + n}</b>` +
    `<span>${LEVEL_WAVES[n - 1]} ${L('oleadas', 'waves')}${st ? ' · ' + L('mejor', 'best') + ' <em>' + '★'.repeat(st) + '</em>' : ''}</span></div>`;
  const go = document.createElement('button'); go.className = 'big'; go.textContent = st ? t('REPETIR') : t('JUGAR');
  go.addEventListener('click', () => { sfx.click(); start(false, { zi: mapWorld, n }); });
  det.appendChild(go);
}



/* ---------- Ayuda: botón «?» y pergamino ---------- */
const tx = (p: Tx) => L(p[0], p[1]);
function helpIcon(k: string, size = 46) {
  const img = (u?: string) => u ? `<img src="${u}" alt="" style="width:${size}px;height:${size}px;object-fit:contain">` : '';
  if (k === 'coral') return coralIco(size);
  if (k === 'estrella') return starIco(size);
  if (k.startsWith('el-')) return elIcon(k.slice(3), size);
  if (k.startsWith('bulb-')) return img(BULB_ART[k.slice(5)]) || '💡';
  if (k.startsWith('gear-')) return gearIcon(k.slice(5), gearDef(k.slice(5))?.icon || '⚙️', size);
  if (k === 'flash') return img(BUTTON_ART.flash) || '✨';
  if (k === 'bless') return img(Object.values(BLESS_ART)[0]) || '🃏';
  if (k === 'perla') return img(GEAR_ART.perla) || '⚪';
  if (k === 'tap') return `<span style="font-size:${size * 0.7}px">👆</span>`;
  if (k === 'faro') return img(UI_ART['menu-pruebas']) || '🗼';
  if (k === 'cofre-faro') return img(UI_ART['cofre-faro'] || UI_ART['cofre-dia']) || '🎁';
  return img(UI_ART[k] || UI_ART['menu-' + k]) || '❔';
}
const CRE_NAME: Record<string, Tx> = { eel: ['la anguila eléctrica', 'the electric eel'], lionfish: ['el pez león', 'the lionfish'], narwhal: ['el narval', 'the narwhal'], volturtle: ['la tortuga volcánica', 'the volcanic turtle'], angler: ['el rape abisal', 'the anglerfish'] };
/** Ficha de un elemento concreto: qué es y quién lo suelta. */
function elemTopic(id: string): HelpTopic {
  const e = elemDef(id)!, wn = e.zi >= 0 ? ZONES[e.zi].name : '';
  const get: Tx = id === 'perlanegra' ? ['La sueltan a veces los jefes y algunos logros. También aparece en el Mercado.', 'Bosses sometimes drop it, and some achievements give it. It also shows up at the Market.']
    : e.rare ? [`Lo suelta ${CRE_NAME[e.from!]?.[0] || 'una criatura concreta'} (${wn}) y a veces el jefe de ese mundo.`, `Dropped by ${CRE_NAME[e.from!]?.[1] || 'one specific creature'} (${wn}) and sometimes by that world's boss.`]
    : [`Cae a veces de cualquier criatura de ${wn}, y los jefes de ${wn} sueltan varios.`, `Sometimes drops from any creature in ${wn}, and ${wn} bosses drop several.`];
  const uses = BULBS.filter(b => b.recipe && (b.recipe as Record<string, number>)[id]).map(b => BEAMS.find(x => x.id === b.id)?.name || b.id);
  return { id, ico: 'el-' + id, title: [e.name, e.name], what: e.rare ? ['Elemento raro.', 'Rare element.'] : ['Elemento común.', 'Common element.'],
    use: uses.length ? [`Sirve para fabricar: ${uses.join(', ')}.`, `Used to craft: ${uses.join(', ')}.`] : undefined, get };
}
/** Ficha de una provisión concreta: qué hace y cuándo se gasta. */
function provTopic(id: string): HelpTopic {
  const d = gearDef(id)!;
  return { id, ico: 'gear-' + id, title: [d.name, d.name], what: [d.desc, d.desc],
    use: ['Elígela en el Arsenal y se gasta al empezar la siguiente partida (un solo uso).', 'Pick it in the Arsenal and it is spent when your next run starts (single use).'],
    get: ['En el modo Escolta y en el Mercado (una oferta al día).', 'In Escort mode and at the Market (one offer a day).'] };
}
function showHelp(topics: HelpTopic[]) {
  const box = $('helpbody'); box.innerHTML = '';
  for (const h of topics) {
    const d = document.createElement('section');
    const row = (lab: Tx, p?: Tx) => p ? `<p><em>${tx(lab)}</em>${tx(p)}</p>` : '';
    d.innerHTML = `<header><i>${helpIcon(h.ico)}</i><b>${esc(tx(h.title))}</b></header>${row(['Qué es', 'What it is'], h.what)}${row(['Para qué sirve', 'What it does'], h.use)}${row(['Cómo se consigue', 'How to get it'], h.get)}`;
    box.appendChild(d);
  }
  box.scrollTop = 0;
  $('helpov').classList.add('on'); sfx.click();
}
$('helpov').addEventListener('click', ev => { if (ev.target === $('helpov') || (ev.target as HTMLElement).closest('#helpx')) { sfx.click(); $('helpov').classList.remove('on'); } });
// Tocar un elemento (colección, mercado) muestra su ficha
document.addEventListener('click', ev => {
  const t0 = ev.target as HTMLElement;
  if (t0.closest('button')) return;
  const el = t0.closest<HTMLElement>('[data-el]');
  if (el) showHelp([elemTopic(el.dataset.el!)]);
  const pv = t0.closest<HTMLElement>('[data-prov]');
  if (pv) showHelp([provTopic(pv.dataset.prov!)]);
});
if (UI_ART['pergamino-arriba'] && UI_ART['pergamino-centro'] && UI_ART['pergamino-abajo']) {
  const hv = $('helpov'); hv.classList.add('art');
  hv.style.setProperty('--ptop', `url(${UI_ART['pergamino-arriba']})`); hv.style.setProperty('--pmid', `url(${UI_ART['pergamino-centro']})`); hv.style.setProperty('--pbot', `url(${UI_ART['pergamino-abajo']})`);
}
for (const [ov, ids] of Object.entries(SCREEN_HELP)) {
  const b = document.createElement('button'); b.className = 'qbtn'; b.textContent = '?'; b.setAttribute('aria-label', L('Ayuda', 'Help'));
  if (UI_ART['boton-ayuda']) { b.classList.add('img'); b.style.backgroundImage = `url(${UI_ART['boton-ayuda']})`; }
  b.addEventListener('click', ev => { ev.stopPropagation(); showHelp(ids.map(i => HELP[i])); });
  if (ov === 'menu') document.querySelector('#menu .mbtns')!.prepend(b);
  else $(ov).appendChild(b);
}

/* ---------- Bestiario: qué es cada criatura, su poder, qué le afecta y su debilidad ---------- */
const BEAST_COL = ['127,240,200', '255,120,100', '160,215,255', '255,160,70', '190,150,255', '150,230,160', '190,200,255', '255,200,110'];
const beastCol = (b: BeastInfo) => BEAST_COL[b.zone === -2 ? b.epicZone || 0 : b.zone < 0 ? 7 : b.zone] || BEAST_COL[0];
const beastName = (b: BeastInfo) => b.name ? tx(b.name) : (CREATURES.find(c => c.id === b.id)?.name || b.id);
const beastZone = (b: BeastInfo) => b.zone === -2 ? L(`el nivel 10 de ${ZONES[b.epicZone || 0].name}`, `level 10 of ${ZONES[b.epicZone || 0].name}`)
  : b.zone < 0 ? L('Asedio y Costa', 'Siege and Coast') : ZONES[b.zone].name;
const beastSeen = (b: BeastInfo) => !b.discover || !!save.seen?.includes(b.seenKey || b.id)
  || (b.zone === -2 && (save.camp?.[(b.epicZone || 0) + '-' + LEVELS_PER_WORLD] || 0) > 0);
const beastHasArt = (b: BeastInfo) => !!(b.epic ? bossArt[ZONES[b.epicZone || 0].id] : BEST_ART[b.id]);
/** Recorta lo visible de un cuadro de una hoja y lo centra en un cuadro de 192 px. */
function cropFrame(src: HTMLImageElement, sx: number, sy: number, px: number): string {
  const t0 = document.createElement('canvas'); t0.width = t0.height = px;
  const x0 = t0.getContext('2d')!; x0.drawImage(src, sx, sy, px, px, 0, 0, px, px);
  const d = x0.getImageData(0, 0, px, px).data;
  let x1 = px, y1 = px, x2 = 0, y2 = 0;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) if (d[(y * px + x) * 4 + 3] > 40) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  if (x2 <= x1 || y2 <= y1) { x1 = 0; y1 = 0; x2 = y2 = px - 1; }
  const w = x2 - x1 + 1, h = y2 - y1 + 1, S = 192, k = Math.min(S / w, S / h) * 0.92;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const cx = c.getContext('2d')!; cx.imageSmoothingQuality = 'high';
  cx.drawImage(t0, x1, y1, w, h, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
  return c.toDataURL('image/png');
}
/** Pieza de un jefe: su cuadro de la hoja (espera a que cargue). */
function partPic(b: BeastInfo): HTMLElement {
  const im = document.createElement('img'); im.alt = ''; im.draggable = false;
  const p = b.part!;
  const draw = () => {
    const kr = p.sheet === 'kraken-tent' ? krakenSheet('tent') : null, jf = kr ? null : jefeSheet(p.sheet);
    const sh = kr || jf;
    if (!sh) return false;
    const row = jf ? (jf.rows[p.row] || [0, 1])[0] : 0;
    im.src = cropFrame(sh.img, (p.frame || 0) * sh.px, row * sh.px, sh.px);
    return true;
  };
  if (!draw()) setTimeout(draw, 600);
  return im;
}
/** Retrato: la ilustración del catálogo, o un cuadro de la hoja de sprites mientras no hay ilustración. */
function beastPic(b: BeastInfo): HTMLElement {
  if (b.part) return partPic(b);
  const url = b.epic ? bossArt[ZONES[b.epicZone || 0].id] : BEST_ART[b.id];
  if (url) { const im = document.createElement('img'); im.src = url; im.alt = ''; im.loading = 'lazy'; im.draggable = false; return im; }
  const sh = sheetFor(b.id);
  const im = document.createElement('img'); im.alt = ''; im.draggable = false;
  if (sh) { im.src = cropFrame(sh.img, 0, (b.id === 'mega' ? Math.round(sh.dirs / 4) : 0) * sh.px, sh.px); return im; }
  return im;
}
function buildBestiary() {
  const seen = BEASTS.filter(beastSeen).length;
  $('besthead').style.setProperty('--p', Math.round(seen / BEASTS.length * 100) + '%');
  $('besthead').innerHTML = `<b>${seen}/${BEASTS.length}</b><i></i><span>${t('DESCUBIERTAS')}</span>`;
  const list = $('bestlist'); list.innerHTML = '';
  const groups: number[] = [...ZONES.map((_, i) => i), -1, -2];
  for (const z of groups) {
    const items = BEASTS.filter(b => b.zone === z);
    if (!items.length) continue;
    const sec = document.createElement('div');
    const nSeen = items.filter(beastSeen).length;
    sec.innerHTML = `<div class="bzh" style="--zc:${z === -2 ? '255,154,213' : BEAST_COL[z < 0 ? 7 : z]}">${z === -2 ? L('Jefes épicos', 'Epic bosses') : z < 0 ? L('Asedio y Costa', 'Siege and Coast') : ZONES[z].name}<small>${nSeen}/${items.length}</small></div>`;
    const grid = document.createElement('div'); grid.className = 'bgrid';
    for (const b of items) {
      const ok = beastSeen(b);
      const btn = document.createElement('button'); btn.className = 'bc' + (ok ? '' : ' lock') + (beastHasArt(b) ? '' : ' sprite') + (b.epic ? ' epic' : '');
      btn.style.setProperty('--zc', beastCol(b));
      const pic = document.createElement('span'); pic.className = 'pic'; pic.appendChild(beastPic(b));
      const nm = document.createElement('span'); nm.textContent = ok ? beastName(b) : '???';
      btn.append(pic, nm);
      btn.addEventListener('click', () => { sfx.click(); showBeast(BEASTS.indexOf(b)); });
      grid.appendChild(btn);
    }
    sec.appendChild(grid); list.appendChild(sec);
  }
}
let beastIdx = 0;
function showBeast(i: number) {
  beastIdx = (i + BEASTS.length) % BEASTS.length;
  const b = BEASTS[beastIdx], ok = beastSeen(b), card = $('beastcard');
  card.style.setProperty('--zc', beastCol(b));
  card.innerHTML = '';
  const pic = document.createElement('div'); pic.className = 'bpic' + (beastHasArt(b) ? '' : ' sprite'); pic.appendChild(beastPic(b));
  if (!ok) (pic.firstElementChild as HTMLElement).style.filter = 'brightness(0) opacity(.5)';
  const head = document.createElement('div');
  const boss = b.zone === -2 ? BEASTS.find(x => x.epic && x.epicZone === b.epicZone) : undefined;
  const sub = b.zone !== -2 ? beastZone(b) : b.epic ? L(`Jefe de ${ZONES[b.epicZone || 0].name}`, `Boss of ${ZONES[b.epicZone || 0].name}`)
    : L(`Pieza: ${boss ? beastName(boss) : ''}`, `Part: ${boss ? beastName(boss) : ''}`);
  head.innerHTML = `<h3>${ok ? esc(beastName(b)) : '???'}</h3><div class="bz">${esc(sub.toUpperCase())}</div>`;
  card.append(pic, head);
  if (!ok) {
    const h = document.createElement('p'); h.className = 'bhint';
    h.textContent = b.zone === -2
      ? L(`Aún no lo has enfrentado. Aparece en ${beastZone(b)}, en la Costa de su mundo y en el Infinito.`, `You have not faced it yet. It appears in ${beastZone(b)}, on its world's Coast and in Endless.`)
      : L(`Aún no la has visto. Aparece en ${beastZone(b)}.`, `You have not seen it yet. It appears in ${beastZone(b)}.`);
    card.appendChild(h);
  } else {
    const pr = P[b.id as keyof typeof P];
    const bv = b.bars || [pr.hp / 90, pr.spd / 80, pr.dmg / 24];
    const bars: [string, number, string][] = [
      [L('VIDA', 'HEALTH'), bv[0], '#5fe39a'], [L('VELOCIDAD', 'SPEED'), bv[1], '#7fd0ff'], [L('DAÑO', 'DAMAGE'), bv[2], '#ff8f7a'],
    ];
    const st = document.createElement('div'); st.className = 'bstats';
    st.innerHTML = bars.map(([k, v, c]) => `<div>${k}<i style="--p:${Math.round(Math.min(1, Math.max(0.04, v)) * 100)}%;--c:${c}"></i></div>`).join('');
    card.appendChild(st);
    const rows: [string, string, string, string][] = [
      ['📖', L('QUÉ ES', 'WHAT IT IS'), tx(b.what), '127,200,255'],
      ['⚡', L('SU PODER', 'ITS POWER'), tx(b.power), '255,200,90'],
      ['🎯', L('QUÉ LE AFECTA', 'WHAT HURTS IT'), tx(b.hurts), '127,240,200'],
      ['💔', L('SU DEBILIDAD', 'ITS WEAKNESS'), tx(b.weak), '255,125,150'],
    ];
    for (const [ic, k, v, c] of rows) {
      const r = document.createElement('div'); r.className = 'brow'; r.style.setProperty('--c', c);
      r.innerHTML = `<em>${emo(ic)}</em><div><b>${k}</b><span>${esc(v)}</span></div>`;
      card.appendChild(r);
    }
  }
  const nav = document.createElement('div'); nav.className = 'bnav';
  const mk = (txt: string, cls: string, fn: () => void) => { const x = document.createElement('button'); x.className = 'big ' + cls; x.textContent = txt; x.addEventListener('click', ev => { ev.stopPropagation(); sfx.click(); fn(); }); return x; };
  nav.append(mk('‹', 'sec', () => showBeast(beastIdx - 1)), mk(t('CERRAR'), '', () => $('bmod').classList.remove('on')), mk('›', 'sec', () => showBeast(beastIdx + 1)));
  card.appendChild(nav);
  $('bmod').classList.add('on');
  iconize($('bmod'));
}
$('bmod').addEventListener('click', ev => { if (ev.target === $('bmod')) $('bmod').classList.remove('on'); });
$('bestbtn').addEventListener('click', () => { buildBestiary(); open('bestiary'); });

/* ---------- Estrellas: de dónde salen y cuáles faltan ---------- */
const starIco = (size = 18) => UI_ART.estrella ? `<img src="${UI_ART.estrella}" alt="" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:middle">` : `<span style="color:#ffd166">★</span>`;
const coralIco = (size = 18) => { const u = UI_ART.coral || RES_ART.coral; return u ? `<img src="${u}" alt="" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:middle">` : '<span style="color:#ffb35c">◆</span>'; };
function buildStars() {
  const tot = totalStars(save), max = ZONES.length * LEVELS_PER_WORLD * 3;
  let missOpen = 0;
  const list = $('starlist'); list.innerHTML = '';
  ZONES.forEach((z, zi) => {
    const wopen = levelUnlocked(save, zi, 1);
    let ws = 0; for (let n = 1; n <= LEVELS_PER_WORLD; n++) ws += starsOf(save, zi, n);
    const row = document.createElement('div');
    row.className = 'card swrow' + (wopen ? '' : ' lock');
    row.style.setProperty('--zr', z.ring);
    const art = bossArt[z.id];
    row.innerHTML = `<div class="swh"><i>${art ? `<img src="${art}" alt="">` : ''}</i><div><b>${wopen ? z.name : '🔒 ' + z.name}</b><div class="prog"><div style="width:${(ws / 30) * 100}%"></div></div></div><span>${starIco(16)} ${ws}/30</span></div><div class="slv"></div>`;
    const lv = row.querySelector('.slv')!;
    for (let n = 1; n <= LEVELS_PER_WORLD; n++) {
      const st = starsOf(save, zi, n), lo = levelUnlocked(save, zi, n);
      if (lo && st < 3) missOpen += 3 - st;
      const b = document.createElement('button');
      b.className = (lo ? '' : 'lk') + (lo && st < 3 ? ' miss' : '') + (st === 3 ? ' full' : '');
      b.innerHTML = `<b>${n === LEVELS_PER_WORLD ? '👑' : n}</b><small>${[0, 1, 2].map(k => `<u class="${k < st ? 'f' : ''}">★</u>`).join('')}</small>`;
      b.addEventListener('click', () => {
        sfx.click();
        if (!lo) { toast('🔒 ' + L('Nivel ', 'Level ') + (zi + 1) + '-' + n, L('Supera el nivel anterior', 'Beat the previous level')); return; }
        mapWorld = zi; mapSel = n; buildMap(); open('map', 'stars');
      });
      lv.appendChild(b);
    }
    list.appendChild(row);
  });
  $('starhead').innerHTML = `<div class="sbig">${starIco(46)}<b>${tot}</b><small>/ ${max}</small></div><div class="prog"><div style="width:${(tot / max) * 100}%"></div></div>` +
    `<p>${L('Cada nivel da hasta 3 estrellas según la vida que le quede al faro al ganar:', 'Each level gives up to 3 stars depending on the lighthouse health left when you win:')}</p>` +
    `<div class="srule"><span><em>★</em> ${L('ganar', 'win')}</span><span><em>★★</em> ${L('35% de vida', '35% health')}</span><span><em>★★★</em> ${L('70% de vida', '70% health')}</span></div>` +
    (missOpen ? `<p class="smiss">${L(`Te faltan <b>${missOpen}</b> estrellas en niveles que ya abriste. Toca uno marcado para repetirlo.`, `You're missing <b>${missOpen}</b> stars in levels you've opened. Tap a marked one to replay it.`)}</p>` : `<p class="smiss">${L('¡Tienes todas las estrellas de los niveles abiertos!', 'You have every star in the open levels!')}</p>`);
}

/* ---------- Mercado del puerto: usar el coral de otras formas ---------- */
let mtab = 0;
const worldsReached = () => ZONES.filter((_, zi) => levelUnlocked(save, zi, 1)).length;
function marketState() {
  if (!save.market || save.market.date !== today()) save.market = { date: today(), bought: [] };
  return save.market;
}
function offerName(o: Offer) { return o.kind === 'el' ? elemDef(o.item)!.name : gearDef(o.item)!.name; }
function offerIcon(o: Offer, size = 48) { return o.kind === 'el' ? elIcon(o.item, size) : gearIcon(o.item, gearDef(o.item)!.icon, size); }
function buildMarket() {
  const m = marketState(), c = save.coll!, gs = save.gear!;
  $('mkicon').innerHTML = UI_ART.mercado ? `<img src="${UI_ART.mercado}" alt="">` : '';
  $('mkcoral').innerHTML = `${coralIco(22)} <b>${Math.floor(save.coral)}</b>`;
  const tabs = $('mktabs'); tabs.innerHTML = '';
  [L('OFERTAS', 'OFFERS'), L('VENDER', 'SELL'), L('TRUEQUE', 'TRADE')].forEach((n, i) => {
    const b = document.createElement('button'); b.textContent = n; b.className = i === mtab ? 'on' : '';
    b.addEventListener('click', () => { sfx.click(); mtab = i; buildMarket(); });
    tabs.appendChild(b);
  });
  const body = $('mkbody'); body.innerHTML = '';
  const done = (coral: number, msg: string) => { save.coral += coral; persist(save); buildMarket(); toast(msg, ''); };
  if (mtab === 0) {
    const left = msToNewDay();
    const h = Math.floor(left / 3600000), mi = Math.floor((left % 3600000) / 60000);
    body.innerHTML = `<p class="tiny">${L(`Nuevas ofertas en ${h}h ${mi}m · cada una se compra una vez al día`, `New offers in ${h}h ${mi}m · each one can be bought once a day`)}</p>`;
    const grid = document.createElement('div'); grid.className = 'mkgrid';
    for (const o of dailyOffers(today(), worldsReached())) {
      const sold = m.bought.includes(o.id), rare = o.kind === 'el' && elemDef(o.item)!.rare;
      const card = document.createElement('div');
      if (o.kind === 'el') card.dataset.el = o.item; else card.dataset.prov = o.item;
      card.className = 'mkoff' + (sold ? ' sold' : '') + (rare ? ' rare' : '') + (o.kind === 'prov' ? ' prov' : '');
      const sub = o.kind === 'prov' ? gearDef(o.item)!.desc : rare ? L('Elemento raro', 'Rare element') : L('Elemento', 'Element');
      card.innerHTML = `<i>${offerIcon(o, 52)}${o.n > 1 ? `<em>×${o.n}</em>` : ''}</i><b>${esc(offerName(o))}</b><small>${sub}</small>`;
      const b = document.createElement('button');
      b.innerHTML = sold ? '✓ ' + L('Comprado', 'Bought') : `${coralIco(16)} ${o.price}`;
      b.disabled = sold || save.coral < o.price;
      b.addEventListener('click', () => {
        const paid = buyOffer(m, o, save.coral, c, gs);
        if (!paid) { sfx.click(); return; }
        sfx.coin(); vibrate(20);
        done(-paid, `+${o.n} ${offerName(o)}`);
      });
      card.appendChild(b); grid.appendChild(card);
    }
    body.appendChild(grid);
  } else if (mtab === 1) {
    body.innerHTML = `<p class="tiny">${L('Vende lo que te sobra. Ojo: fabricar bombillas siempre rinde más.', 'Sell what you don\'t need. Note: crafting bulbs is always worth more.')}</p>`;
    const grid = document.createElement('div'); grid.className = 'mksell';
    for (const e of ELEMENTS) {
      const n = c.el[e.id] || 0;
      const row = document.createElement('div'); row.className = 'mkrow' + (n ? '' : ' z'); row.dataset.el = e.id;
      row.innerHTML = `${elIcon(e.id, 34)}<div><b>${esc(e.name)}</b><small>${L('Tienes', 'You have')} ${n}</small></div>`;
      const b = document.createElement('button');
      b.innerHTML = `+${coralIco(14)} ${sellPrice(e.id)}`; b.disabled = !n;
      b.addEventListener('click', () => { const got = sellElem(c, e.id); if (!got) return; sfx.coin(); done(got, `+${got} coral`); });
      row.appendChild(b); grid.appendChild(row);
    }
    body.appendChild(grid);
  } else {
    body.innerHTML = `<p class="tiny">${L(`Cambia ${TRADE.give} comunes por ${TRADE.get} de otro mundo, o ${TRADE.toRare} comunes por el raro de su mismo mundo.`, `Swap ${TRADE.give} commons for ${TRADE.get} from another world, or ${TRADE.toRare} commons for the rare one of the same world.`)}</p>`;
    const w = worldsReached();
    const commons = ELEMENTS.filter(e => !e.rare && e.zi < w);
    for (const a of commons) {
      const have = c.el[a.id] || 0;
      const row = document.createElement('div'); row.className = 'card mktrade' + (have >= TRADE.give ? '' : ' z');
      row.innerHTML = `<div class="mkfrom">${elIcon(a.id, 34)}<em>${have}</em></div><span class="arr">➜</span><div class="mkto"></div>`;
      const to = row.querySelector('.mkto')!;
      const targets = [...commons.filter(x => x.id !== a.id), ...ELEMENTS.filter(x => x.rare && x.zi === a.zi)];
      for (const b of targets) {
        const need = b.rare ? TRADE.toRare : TRADE.give, get = b.rare ? 1 : TRADE.get;
        const btn = document.createElement('button');
        btn.className = b.rare ? 'r' : '';
        btn.innerHTML = `${elIcon(b.id, 26)}<small>${need}→${get}</small>`;
        btn.title = b.name; btn.disabled = have < need;
        btn.addEventListener('click', () => { if (!trade(c, a.id, b.id)) return; sfx.coin(); done(0, `+${get} ${b.name}`); });
        to.appendChild(btn);
      }
      body.appendChild(row);
    }
  }
}

/** Modo infinito: elegir mundo y jugar oleadas sin fin. */
function buildEndless() {
  const list = $('maplist'); list.innerHTML = '';
  ZONES.forEach((z, i) => {
    const op = zoneUnlocked(save, i);
    const row = document.createElement('div');
    row.className = 'card' + (op ? '' : ' lock');
    row.innerHTML = `<div><b>${op ? '' : '🔒 '}${z.name}</b><span>${op ? z.desc + L(' · Récord ', ' · Best ') + (save.zoneBest[z.id] || 0) : L('Llega a este mundo en la campaña', 'Reach this world in the campaign')}</span></div>`;
    const b = document.createElement('button'); b.className = 'g';
    b.textContent = t('JUGAR'); b.disabled = !op;
    b.addEventListener('click', () => { save.zone = z.id; persist(save); start(false); });
    row.appendChild(b); list.appendChild(row);
  });
}

function buildMissions() {
  ensureDaily(save);
  const left = msToNewDay();
  const h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000);
  $('misinfo').innerHTML = `${L('Nuevas misiones en', 'New missions in')} ${h}h ${m}m · Coral: <b style="color:#ffb35c">${Math.floor(save.coral)} ◆</b>`;
  const list = $('mislist'); list.innerHTML = '';
  for (const ms of save.daily.list) {
    const def = MPOOL.find(p => p.kind === ms.kind)!;
    const done = ms.prog >= ms.goal;
    const row = document.createElement('div'); row.className = 'card';
    row.innerHTML = `<div style="flex:1"><b>${def.text(ms.goal)}</b><span>${Math.min(ms.prog, ms.goal)} / ${ms.goal}</span><div class="prog"><div style="width:${Math.min(100, (ms.prog / ms.goal) * 100)}%"></div></div></div>`;
    const b = document.createElement('button');
    b.innerHTML = ms.claimed ? '✓' : `${RES_ART.coral ? `<img src="${RES_ART.coral}" alt="" style="width:18px;height:18px;vertical-align:-4px">` : '◆'} ${ms.reward}`; b.disabled = ms.claimed || !done;
    b.addEventListener('click', () => {
      if (ms.claimed || ms.prog < ms.goal) return;
      ms.claimed = true; save.coral += ms.reward; oilGive(oilS(), OIL_REWARD.mission); prof().mis++; persist(save); sfx.coin(); buildMissions(); updateBadges();
    });
    row.appendChild(b); list.appendChild(row);
  }
  const all = save.daily.list.every(x => x.claimed);
  const done = save.daily.list.filter(x => x.claimed).length;
  const row = document.createElement('div'); row.className = 'card dchest' + (all && !save.daily.bonus ? ' ready' : '') + (save.daily.bonus ? ' open' : '');
  const ico = UI_ART['cofre-dia'] ? `<img src="${UI_ART['cofre-dia']}" alt="">` : `<svg viewBox="0 0 64 64" width="62" height="62"><defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#4a2c18"/></linearGradient></defs><rect x="8" y="30" width="48" height="26" rx="4" fill="url(#cw)" stroke="#2a170b" stroke-width="2"/><path d="M8 32V24Q8 10 32 10T56 24V32Z" fill="#9a6538" stroke="#2a170b" stroke-width="2"/><rect x="8" y="28" width="48" height="5" fill="#3a3d44"/><rect x="14" y="10" width="6" height="46" fill="#3a3d44" opacity=".85"/><rect x="44" y="10" width="6" height="46" fill="#3a3d44" opacity=".85"/><rect x="27" y="27" width="10" height="12" rx="2" fill="#ffb35c" stroke="#2a170b" stroke-width="2"/><circle cx="32" cy="33" r="2" fill="#2a170b"/></svg>`;
  row.innerHTML = `<em>${ico}</em><div style="flex:1"><b>${t('Cofre del día')}</b><span>${t('Completa las 3 misiones')}</span>` +
    `<div class="dpips">${[0, 1, 2].map(i => `<i class="${i < done ? 'f' : ''}"></i>`).join('')}<small>${done}/3</small></div></div>`;
  const b = document.createElement('button'); b.className = 'g';
  b.innerHTML = save.daily.bonus ? '✓' : `${RES_ART.coral ? `<img src="${RES_ART.coral}" alt="" style="width:18px;height:18px;vertical-align:-4px">` : '◆'} ${DAILY_BONUS}`; b.disabled = save.daily.bonus || !all;
  b.addEventListener('click', () => {
    if (save.daily.bonus || !all) return;
    save.daily.bonus = true; save.coral += DAILY_BONUS; oilGive(oilS(), OIL_REWARD.dailyChest); persist(save); sfx.bossdown(); buildMissions(); updateBadges();
  });
  row.appendChild(b); list.appendChild(row);
}

/** Rango de cada logro según su premio: bronce, plata, turquesa o épico. */
const achTier = (r: number) => (r <= 15 ? 0 : r <= 25 ? 1 : r <= 50 ? 2 : 3);
const TIER_COL = ['#d6905e', '#c9d6e6', '#3fd7c4', '#c084fc'];
/** Símbolo de la medalla dibujada por código (mientras no haya arte pintado). */
const ACH_SYM: Record<string, string> = {
  w5: '<path d="M12 3v14M7 8l5-5 5 5"/>', w20: '<path d="M12 3v14M7 8l5-5 5 5M7 14l5-5 5 5"/>', w30: '<path d="M6 21V10l6-6 6 6v11zM10 21v-5h4v5"/>', w40: '<path d="M12 2l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 9l6-1z"/>',
  k500: '<path d="M4 20 20 4M14 4h6v6M4 14l6 6"/>', k5000: '<path d="M4 20 20 4M14 4h6v6M20 20 4 4M4 10V4h6"/>',
  b1: '<path d="M5 18c0-6 3-10 7-10s7 4 7 10M9 12h.01M15 12h.01M8 18v3M12 18v3M16 18v3"/>', b10: '<path d="M4 9l4 3 4-7 4 7 4-3-2 10H6z"/>',
  el10: '<path d="M12 3 20 9l-8 12L4 9z"/><path d="M4 9h16"/>', puf: '<circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  crit: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', cards: '<rect x="4" y="5" width="10" height="14" rx="2"/><rect x="10" y="3" width="10" height="14" rx="2"/>',
  tur: '<path d="M4 20h16M6 20v-5h12v5M9 15l7-9"/>', clean: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="M9 12l2 2 4-4"/>',
  runs: '<path d="M9 21V9l3-5 3 5v12zM6 21h12M12 4V2"/>', daily: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
  res: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2l-5-10V3"/>', z3: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/>', z5: '<path d="M3 6c3 2 6 2 9 0s6-2 9 0M3 12c3 2 6 2 9 0s6-2 9 0M12 15v6M9 18l3 3 3-3"/>',
};
function achMedal(id: string, tier: number) {
  if (ACH_ART[id]) return `<img src="${ACH_ART[id]}" alt="">`;
  return `<svg viewBox="0 0 48 48" width="46" height="46"><path d="M16 2h6l2 9-6 1zM32 2h-6l-2 9 6 1z" fill="color-mix(in srgb,${TIER_COL[tier]} 55%,#0b1626)"/>
    <circle cx="24" cy="28" r="17" fill="#0b1626" stroke="${TIER_COL[tier]}" stroke-width="3"/><circle cx="24" cy="28" r="12.5" fill="color-mix(in srgb,${TIER_COL[tier]} 22%,#0b1626)"/>
    <g transform="translate(14.5 18.5) scale(.8)" fill="none" stroke="${TIER_COL[tier]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ACH_SYM[id] || ''}</g></svg>`;
}
const coralChip = (n: number) => `<span class="rew">${RES_ART.coral ? `<img src="${RES_ART.coral}" alt="">` : '◆'}${n}</span>`;
let achShowDone = false;
/** Premios del logro además del coral: bono permanente, elementos, reliquia o título. */
function achExtra(a: typeof ACHIEVEMENTS[number]) {
  const p: string[] = [];
  if (a.fxText) p.push(`<i class="xf">⬆ ${esc(a.fxText)}</i>`);
  if (a.el) for (const [k, n] of Object.entries(a.el)) p.push(`<i class="xe">${elIcon(k, 14)} ${esc(elemDef(k)!.name)} ×${n}</i>`);
  if (a.gear) { const d = gearDef(a.gear); if (d) p.push(`<i class="xg">${gearIcon(d.id, d.icon, 14)} ${esc(d.name)}</i>`); }
  if (a.title) p.push(`<i class="xt">🎖 ${L('Título', 'Title')}: ${esc(a.title)}</i>`);
  return p.length ? `<div class="axtra">${p.join('')}</div>` : '';
}
function buildAchs() {
  const S = save.stats;
  const hrs = Math.floor(S.time / 3600), mins = Math.floor((S.time % 3600) / 60);
  const cells: [string, string][] = [
    [t('Mejor oleada'), String(S.bestWave)], [t('Partidas'), String(S.runs)],
    [t('Criaturas'), num(S.kills)], [t('Jefes'), String(S.bosses)],
    [t('Élites'), String(S.elites)], [t('Críticos'), num(S.crits)],
    [t('Bendiciones'), String(S.cards)], [t('Tiempo jugado'), hrs ? `${hrs}h ${mins}m` : `${mins}m`],
  ];
  $('statgrid').innerHTML = cells.map(([k, v]) => `<div><b>${v}</b><small>${k}</small></div>`).join('');
  const x = achCtx(save);
  const pend = save.achClaim || [];
  const rows = ACHIEVEMENTS.map(a => { const [v, goal] = a.prog(S, x); return { a, v, goal, done: save.ach.includes(a.id) && !pend.includes(a.id), claim: pend.includes(a.id), r: Math.min(1, v / goal) }; });
  const claim = rows.filter(r => r.claim), done = rows.filter(r => r.done), todo = rows.filter(r => !r.done && !r.claim).sort((p, q) => q.r - p.r);
  const earned = done.reduce((s, r) => s + r.a.reward, 0), total = rows.reduce((s, r) => s + r.a.reward, 0);
  $('achhead').innerHTML = `<div class="ahring" style="--p:${done.length / rows.length}"><span><b>${done.length}</b>/${rows.length}</span></div>
    <div><b>${L('Logros del farero', 'Keeper achievements')}</b><small>${L('Coral ganado', 'Coral earned')}: ${earned} / ${total}</small><div class="prog"><div style="width:${(earned / total) * 100}%"></div></div>
    ${save.coll!.titles.length ? `<button id="titlebtn">🎖 ${esc(save.coll!.title ? ACHIEVEMENTS.find(a => a.id === save.coll!.title)!.title! : L('Sin título', 'No title'))} <i>▾</i></button>` : ''}</div>`;
  const tb = document.getElementById('titlebtn');
  if (tb) tb.addEventListener('click', () => {
    const ts = save.coll!.titles, i = save.coll!.title ? ts.indexOf(save.coll!.title) : -1;
    save.coll!.title = i + 1 < ts.length ? ts[i + 1] : undefined;
    persist(save); sfx.click(); levelUI(); buildAchs();
  });
  const list = $('achlist'); list.innerHTML = '';
  const card = (o: typeof rows[number], i: number) => {
    const tier = achTier(o.a.reward), el = document.createElement('div');
    el.className = 'ach' + (o.done ? ' done' : '') + (o.claim ? ' claim' : '') + (!o.done && !o.claim && o.r >= 0.75 ? ' near' : '');
    el.style.setProperty('--tc', TIER_COL[tier]); el.style.animationDelay = Math.min(i, 10) * 0.03 + 's';
    const prog = o.goal > 1 && !o.done ? `<div class="abar"><div style="width:${o.r * 100}%"></div></div><em>${num(Math.min(o.v, o.goal))} / ${num(o.goal)}</em>` : '';
    el.innerHTML = `<div class="med${ACH_ART[o.a.id] ? ' img' : ''}">${achMedal(o.a.id, tier)}${o.done ? '<i class="ok">✓</i>' : ''}</div>
      <div class="abody"><b>${esc(o.a.name)}</b><span>${esc(o.a.desc)}</span>${prog}${achExtra(o.a)}</div>${o.done ? `<span class="got">${L('LOGRADO', 'DONE')}</span>` : o.claim ? `<button class="aclaim">${t('RECLAMAR')}${coralChip(o.a.reward)}</button>` : coralChip(o.a.reward)}`;
    if (o.claim) el.querySelector<HTMLButtonElement>('.aclaim')!.addEventListener('click', ev => claimAch(o.a.id, ev.currentTarget as HTMLElement));
    return el;
  };
  if (claim.length) { const h = document.createElement('div'); h.className = 'adiv claimh'; h.textContent = L(`¡Por reclamar! · ${claim.length}`, `Ready to claim! · ${claim.length}`); list.appendChild(h); }
  claim.forEach((o, i) => list.appendChild(card(o, i)));
  todo.forEach((o, i) => list.appendChild(card(o, claim.length + i)));
  if (done.length) {
    const h = document.createElement('button');
    h.className = 'adiv'; h.innerHTML = `${L('Conseguidos', 'Unlocked')} · ${done.length} <i>${achShowDone ? '▲' : '▼'}</i>`;
    h.addEventListener('click', () => { achShowDone = !achShowDone; sfx.click(); buildAchs(); });
    list.appendChild(h);
    if (achShowDone) done.forEach((o, i) => list.appendChild(card(o, i)));
  }
}

/** Reclama un logro: el coral sale volando del botón, suena y se rehace la lista. */
function claimAch(id: string, btn: HTMLElement) {
  const a = claimAchievement(save, id);
  if (!a) return;
  persist(save); sfx.ach(); vibrate(30);
  const r = btn.getBoundingClientRect(), n = Math.min(10, 3 + Math.round(a.reward / 5));
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'coralfly'; c.innerHTML = coralIco(22);
    c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + r.height / 2 + 'px';
    c.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px'); c.style.setProperty('--dy', -(120 + Math.random() * 220) + 'px');
    c.style.animationDelay = i * 0.04 + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 1300);
  }
  const p = document.createElement('div'); p.className = 'coralplus'; p.textContent = '+' + a.reward;
  p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + 'px'; document.body.appendChild(p); setTimeout(() => p.remove(), 1300);
  const card = btn.closest('.ach'); if (card) card.classList.add('claimed');
  toast('🏆 ' + a.name, '+' + a.reward + ' ◆' + (a.fxText ? ' · ' + a.fxText : '') + (a.title ? ' · 🎖 ' + a.title : '') + (a.gear ? ' · ' + (gearDef(a.gear)?.name || '') : ''));
  setTimeout(() => { buildAchs(); levelUI(); }, 650);
}

/* ---------- Ranking ---------- */
let rankKind: RankKind = 'week';
function entry() {
  let bz = 'bahia', bw = 0;
  for (const z of ZONES) if ((save.zoneBest[z.id] || 0) >= bw) { bw = save.zoneBest[z.id] || 0; bz = z.id; }
  const ch = save.challenge?.date === today() && save.challenge.score > 0 ? save.challenge : null;
  const wk = weekId();
  return { name: save.name, best: save.stats.bestWave, zone: bz, daily: ch ? { date: ch.date, score: ch.score, wave: ch.wave } : null, av: prof().av, fr: prof().fr,
    wk, wkBest: save.week?.id === wk ? save.week.best : 0, stars: rankStars(save), lv: levelOf(save.xp || 0).lv, sd: sdCode() };
}
async function submitScore() {
  try { const b = await getBoard(); if (save.stats.bestWave > 0 || save.challenge) await b.submit(entry()); } catch { /* sin conexión */ }
}
async function buildRank() {
  const status = $('rankstatus'), list = $('ranklist'), meBox = $('rankme');
  [...$('ranktabs').children].forEach(el => el.classList.toggle('on', (el as HTMLElement).dataset.k === rankKind));
  status.textContent = t('Cargando…');
  list.innerHTML = ''; meBox.innerHTML = '';
  const b = await getBoard();
  $('namebox').style.display = b.needsName ? '' : 'none';
  $<HTMLInputElement>('nameinput').value = save.name;
  let rows: Row[] = [];
  const d = today(), wk = weekId();
  try {
    await b.submit(entry());
    rows = await b.list(d, wk);
    status.textContent = t(b.label);
  } catch {
    status.textContent = t('No se pudo cargar el ranking ahora. Inténtalo más tarde.');
  }
  // Sin conexión o sin tu fila todavía: tu propia fila sale de este dispositivo
  if (!rows.some(r => r.me)) {
    const e = entry();
    rows.push({ id: 'me', name: e.name, best: e.best, zone: e.zone, dailyDate: e.daily?.date || '', daily: e.daily?.score || 0, dailyWave: e.daily?.wave || 0,
      me: true, av: e.av || '', fr: e.fr || '', wk: e.wk || '', wkBest: e.wkBest || 0, stars: e.stars || 0, lv: e.lv || 0, sd: e.sd || '' });
  }
  const K = rankKind;
  const ok = (r: Row) => K === 'week' ? r.wk === wk && r.wkBest > 0 : K === 'daily' ? r.dailyDate === d && r.daily > 0 : rowVal(r, K) > 0;
  const shown = rows.filter(ok).sort((a, c) => rowVal(c, K) - rowVal(a, K));
  const valTxt = (r: Row) => K === 'daily' ? num(r.daily) + ' pts' : K === 'stars' ? '★ ' + r.stars : L('Oleada ', 'Wave ') + rowVal(r, K);
  const rowEl = (r: Row, pos: number) => {
    const row = document.createElement('div');
    row.className = 'rrow' + (r.me ? ' me' : '');
    const ps = document.createElement('span'); ps.className = 'pos'; ps.innerHTML = emo(['🥇', '🥈', '🥉'][pos - 1] || String(pos));
    const nm = document.createElement('span'); nm.className = 'nm';
    const zn = ZONES.find(z => z.id === r.zone)?.name || '';
    nm.textContent = (r.me ? (b.needsName ? r.name || t('Tú') : r.name + L(' (tú)', ' (you)')) : r.name) + (K === 'best' && zn ? ' · ' + zn : '');
    if (r.lv > 0) { const lv = document.createElement('i'); lv.className = 'lv'; lv.textContent = L('Nv ', 'Lv ') + r.lv; nm.appendChild(lv); }
    const sdc = r.me ? sdCode() : r.sd;
    if (sdc) nm.insertAdjacentHTML('afterbegin', sdBadge(sdc, 16) + ' ');
    const sc = document.createElement('span'); sc.className = 'sc'; sc.textContent = valTxt(r);
    const avw = document.createElement('span'); avw.innerHTML = avatarHtml(r.me ? prof().av : r.av, r.me ? prof().fr : r.fr, 30);
    row.append(ps, avw.firstElementChild!, nm, sc);
    return row;
  };
  if (!shown.length) {
    const p = document.createElement('p');
    p.textContent = t(K === 'daily' ? 'Nadie ha jugado el desafío de hoy todavía.' : K === 'week' ? 'Nadie ha jugado el Infinito esta semana todavía.' : 'Aún no hay puntuaciones.');
    list.appendChild(p);
  }
  const top = shown.slice(0, 50);
  top.forEach((r, i) => list.appendChild(rowEl(r, i + 1)));
  // Tu puesto: arriba en una tarjeta y, si no estás entre los primeros, tu fila al final
  const me = rows.find(r => r.me);
  const left = K === 'week' ? msToNewWeek() : K === 'daily' ? msToNewDay() : 0;
  const ends = left ? L(` · termina en ${fmtLeft(left)}`, ` · ends in ${fmtLeft(left)}`) : '';
  if (me && ok(me)) {
    let pos = shown.findIndex(r => r.me) + 1;
    if (pos > 50 && b.rankOf) pos = (await b.rankOf(K, me)) || pos;
    const above = pos > 1 ? shown[Math.min(pos, shown.length) - 2] : null;
    const gap = above ? rowVal(above, K) - rowVal(me, K) + 1 : 0;
    meBox.innerHTML = `<div class="rp">${pos}<small>${L('PUESTO', 'RANK')}</small></div><div class="ri"><b>${esc(valTxt(me))}</b>${ends}<br>` +
      (pos === 1 ? L('¡Vas primero! Defiende tu lugar.', 'You are first! Hold your spot.') : gap > 0 ? L(`Te faltan <b>${gap}</b> para subir al puesto ${pos - 1}.`, `<b>${gap}</b> more to reach rank ${pos - 1}.`) : L('Empatado con el de arriba.', 'Tied with the one above.')) + '</div>';
    if (pos > 50) { const gp = document.createElement('div'); gp.className = 'rgap'; gp.textContent = '• • •'; list.append(gp, rowEl(me, pos)); }
  } else {
    meBox.innerHTML = `<div class="rp">—<small>${L('PUESTO', 'RANK')}</small></div><div class="ri">` +
      (K === 'week' ? L('Juega el Infinito esta semana para entrar', 'Play Endless this week to enter') : K === 'daily' ? L('Juega el desafío de hoy para entrar', "Play today's challenge to enter") : K === 'stars' ? L('Gana niveles de la campaña para entrar', 'Win campaign levels to enter') : L('Juega el Infinito para entrar', 'Play Endless to enter')) + ends + '</div>';
  }
  iconize($('rank'));
}
/** «2d 5h» o «3h 20m» para lo que falta. */
function fmtLeft(ms: number) {
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h ${m}m`;
}
$('ranktabs').addEventListener('click', ev => {
  const k = (ev.target as HTMLElement).dataset.k as RankKind | undefined;
  if (k) { rankKind = k; sfx.click(); buildRank(); }
});
$('namesave').addEventListener('click', () => {
  save.name = $<HTMLInputElement>('nameinput').value.trim().slice(0, 16);
  persist(save); sfx.buy(); buildRank();
});

/* ---------- Ajustes ---------- */
function toggleMute() {
  audio();
  save.muted = !save.muted; setMuted(save.muted); persist(save);
  syncSettings();
  $('pmute').textContent = L(save.muted ? 'SONIDO: NO' : 'SONIDO: SÍ', save.muted ? 'SOUND: OFF' : 'SOUND: ON');
}
function toggleMusic() {
  audio();
  save.music = !save.music; setMusicEnabled(save.music); persist(save);
  syncSettings();
  $('pmus').textContent = L(save.music ? 'MÚSICA: SÍ' : 'MÚSICA: NO', save.music ? 'MUSIC: ON' : 'MUSIC: OFF');
}

function setPaused(p: boolean) {
  stopHold();
  if (!g || g.over || g.state === 'cards') return;
  paused = p;
  $('pause').textContent = p ? '▶' : 'II';
  $('pmute').textContent = L(save.muted ? 'SONIDO: NO' : 'SONIDO: SÍ', save.muted ? 'SOUND: OFF' : 'SOUND: ON');
  $('pmus').textContent = L(save.music ? 'MÚSICA: SÍ' : 'MÚSICA: NO', save.music ? 'MUSIC: ON' : 'MUSIC: OFF');
  const bl = Object.entries(g.bl).filter(([, v]) => v > 0);
  const tile = (ic: string, v: string | number, k: string) => `<div><em>${ic}</em><b>${v}</b><span>${k}</span></div>`;
  const wv = g.level ? g.shownWave + '/' + g.level.waves : g.mode === 'costa' ? Math.max(1, g.wave) + '/' + MODE_RULES.costa.waves : Math.max(1, g.wave);
  $('pauseinfo').innerHTML = emo(`<div class="pstats">${tile('🌊', wv, t('OLEADA'))}${tile('⚔️', g.kills, L('Hundidas', 'Sunk'))}${tile('⚪', Math.floor(g.pearls), L('Perlas', 'Pearls'))}${tile('🪸', Math.floor(g.coral), L('Coral', 'Coral'))}</div>` +
    (bl.length ? '<div class="pbl">' + bl.map(([k, v]) => `<i>${esc(BLESSINGS.find(b => b.id === k)?.name || k)}${v > 1 ? ' ×' + v : ''}</i>`).join('') + '</div>' : ''));
  $('pauseov').classList.toggle('on', p);
  setMusicPaused(p);
}

/* ---------- Eventos ---------- */
$('play').addEventListener('click', () => { const x = UNLOCK_ALL ? undefined : activeSeal(save); if (x) { sfx.click(); showSeal(x, false); return; } start(false, nextLevel(save)); });
// Idioma: se guarda y se recarga para que todo el texto quede en el idioma nuevo
/** Interruptores y selector de idioma de la pantalla de ajustes. */
/* ---------- Cuenta de Google y partida en la nube (src/cloud.ts) ---------- */
const G_LOGO = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.4 0 20.1 0 24s1 7.6 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
let cloudBusy = false, cloudOffer: { save: Save; info: SaveInfo } | null = null, cloudTimer = 0;
const agoTxt = (at: number) => { if (!at) return t('sin guardar todavía'); const m = Math.round((Date.now() - at) / 60000); return m < 1 ? t('guardado hace un momento') : m < 60 ? L(`guardado hace ${m} min`, `saved ${m} min ago`) : L(`guardado hace ${Math.round(m / 60)} h`, `saved ${Math.round(m / 60)} h ago`); };
const infoTxt = (i: SaveInfo) => L(`Farero ${levelOf(i.xp).lv} · ${i.stars} ★ · ${i.runs} partidas`, `Keeper ${levelOf(i.xp).lv} · ${i.stars} ★ · ${i.runs} runs`);
function buildCloud() {
  const box = $('cloudbox'), st = cloudState();
  if (!cloudAvailable()) { box.innerHTML = `<small>${t('Guarda tu partida en tu cuenta de Google desde la app de Android.')}</small>`; return; }
  if (cloudOffer) {
    box.innerHTML = `<small>${t('Hay una partida en tu cuenta. ¿Cuál quieres usar?')}</small>
      <div class="cmp"><div><b>${t('EN LA NUBE')}</b>${infoTxt(cloudOffer.info)}</div><div><b>${t('EN ESTE TELÉFONO')}</b>${infoTxt(saveInfo(save))}</div></div>
      <div class="seg"><button id="cluse">${t('USAR LA DE LA NUBE')}</button><button id="clkeep">${t('QUEDARME CON ESTA')}</button></div>`;
    $('cluse').addEventListener('click', () => {
      if (!cloudOffer) return;
      importSave(JSON.stringify(cloudOffer.save)); cloudOffer = null;
      toast('☁ ' + t('Partida cargada'), t('Cargando…')); setTimeout(() => location.reload(), 900);
    });
    $('clkeep').addEventListener('click', async () => { cloudOffer = null; await cloudSave(true); });
    return;
  }
  if (!st) {
    box.innerHTML = `<button class="gbtn" id="cllink">${G_LOGO}<span>${cloudBusy ? t('Conectando…') : t('Conectar con Google')}</span></button><small>${t('Tu partida se guarda en la nube y la recuperas si cambias de teléfono.')}</small>`;
    $('cllink').addEventListener('click', cloudConnect);
    return;
  }
  box.innerHTML = `<small>☁ <b>${esc(st.email || t('Cuenta de Google'))}</b> · ${agoTxt(st.at)}</small>
    <div class="seg"><button id="clsave">${t('GUARDAR')}</button><button id="clload">${t('CARGAR')}</button><button id="clout">${t('SALIR')}</button></div>`;
  $('clsave').addEventListener('click', () => cloudSave(true));
  $('clload').addEventListener('click', async () => {
    if (cloudBusy) return; cloudBusy = true;
    const c = await cloudPull().catch(() => null); cloudBusy = false;
    if (!c) { toast('☁ ' + t('No hay partida en la nube'), ''); return; }
    cloudOffer = c; buildCloud();
  });
  $('clout').addEventListener('click', async () => { await cloudUnlink(); checkAlba(); toast('☁ ' + t('Cuenta desconectada'), t('Tu partida sigue en este teléfono')); buildCloud(); });
}
async function cloudConnect() {
  if (cloudBusy) return; cloudBusy = true; buildCloud();
  try {
    await cloudLink(); checkAlba();
    const c = await cloudPull().catch(() => null);
    cloudBusy = false;
    ev('cloud_link', { had: !!c });
    if (c && (c.info.xp > (save.xp || 0) || c.info.stars > saveInfo(save).stars)) { cloudOffer = c; buildCloud(); return; }
    await cloudSave(true);
  } catch (e) {
    cloudBusy = false;
    const m = String((e as Error)?.message || '');
    toast('☁ ' + t('No se pudo conectar'), /cancel/i.test(m) ? t('Cancelaste el inicio de sesión') : t('Revisa tu conexión e inténtalo otra vez'));
    buildCloud();
  }
}
/** Sube la partida (al terminar una partida, al minimizar la app o con el botón). */
async function cloudSave(loud = false) {
  if (!cloudState() || cloudBusy) return;
  cloudBusy = true;
  const ok = await cloudPush(save).catch(() => false);
  cloudBusy = false;
  if (loud) toast('☁ ' + (ok ? t('Partida guardada en la nube') : t('No se pudo guardar')), ok ? '' : t('Revisa tu conexión e inténtalo otra vez'));
  if ($('settings').classList.contains('on')) buildCloud();
}
/** Guardado automático en la nube, como mucho una vez cada 30 s. */
function cloudSoon() { if (!cloudState()) return; window.clearTimeout(cloudTimer); cloudTimer = window.setTimeout(() => cloudSave(), 30000); }

function syncSettings() {
  campaignSettings();
  buildCloud();
  $('vertag').textContent = L('Versión ', 'Version ') + versionTag();
  document.body.classList.toggle('beta', !!save.beta);
  $('mus').classList.toggle('on', !!save.music);
  document.querySelectorAll<HTMLElement>('#moodseg button').forEach(b => b.classList.toggle('on', b.dataset.m === (save.mood || 'clasica')));
  $('mute').classList.toggle('on', !save.muted);
  document.querySelectorAll<HTMLElement>('#langseg button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
}
/* ---------- Progreso: exportar, importar y modo beta ---------- */
$('exportbtn').addEventListener('click', async () => {
  audio(); sfx.click();
  persist(save);
  const txt = exportSave(save), name = `faro-guardado-${today()}.json`;
  let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch { /* sin portapapeles */ }
  // Dentro de Claude (artifact) se baja con su permiso de descargas; fuera, con un enlace normal
  const cl = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude;
  const dls = cl ? await Promise.race([cl.use('downloads'), new Promise(r => setTimeout(() => r(null), 3000))]).catch(() => null) as { save(r: { filename: string; data: string }): Promise<unknown> } | null : null;
  if (isApp) {
    // En el APK: el menú de compartir de Android (WhatsApp, Drive, correo…)
    ok = await shareSave(name, txt) || ok;
  } else if (dls) {
    try { await dls.save({ filename: name, data: txt }); ok = true; } catch { /* lo rechazó o no se puede: queda el texto copiado */ }
  } else {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      ok = true;
    } catch { /* sin descargas */ }
  }
  toast(ok ? t('Progreso guardado') : t('No se pudo exportar'), ok ? (isApp ? t('Guarda el archivo (por ejemplo en Drive) para pasar tu progreso a otro teléfono.') : t('Se descargó el archivo y se copió el texto. Guárdalo para pasar tu progreso a otro teléfono.')) : '');
});
let importArm = 0;
$('importbtn').addEventListener('click', () => {
  audio(); sfx.click();
  // Dos toques: la primera vez avisa, la segunda abre el archivo (reemplaza el progreso actual)
  if (Date.now() - importArm > 4000) { importArm = Date.now(); toast(t('¿Reemplazar tu progreso?'), t('Toca IMPORTAR otra vez para elegir el archivo. Tu progreso actual queda como respaldo.')); return; }
  importArm = 0;
  ($('importfile') as HTMLInputElement).click();
});
$('importfile').addEventListener('change', async e => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  const ok = importSave(await f.text());
  if (!ok) { toast(t('Ese archivo no es un guardado del juego'), ''); return; }
  toast(t('Progreso importado'), t('Cargando…'));
  setTimeout(() => location.reload(), 900);
});
let betaTaps = 0, betaT = 0;
document.querySelector('#settings h2')!.addEventListener('click', () => {
  if (JEST) return;
  const now = Date.now();
  betaTaps = now - betaT < 900 ? betaTaps + 1 : 1; betaT = now;
  if (betaTaps < 7) return;
  betaTaps = 0;
  save.beta = !save.beta; persist(save);
  toast(save.beta ? t('Modo beta: todo abierto') : t('Modo beta apagado'), t('Cargando…'));
  setTimeout(() => location.reload(), 900);
});
if (loadStatus !== 'ok') setTimeout(() => toast(
  loadStatus === 'restored' ? t('Recuperamos tu progreso') : t('Tu guardado estaba dañado'),
  loadStatus === 'restored' ? t('El guardado estaba dañado y cargamos la copia de respaldo.') : t('Si exportaste tu progreso, usa IMPORTAR en Ajustes.')), 1500);

/* Cámara/muesca: margen extra arriba elegido por el jugador (se suma al borde seguro que da el sistema) */
function applyNotch() {
  document.documentElement.style.setProperty('--notch', (save.notch || 0) + 'px');
  document.querySelectorAll<HTMLElement>('#notchseg button').forEach(b => b.classList.toggle('on', +b.dataset.n! === (save.notch || 0)));
  requestAnimationFrame(() => { resize(); placeFloat(); });
}
document.querySelectorAll<HTMLElement>('#notchseg button').forEach(b => b.addEventListener('click', () => { save.notch = +b.dataset.n!; persist(save); applyNotch(); sfx.click(); }));
applyNotch();
document.querySelectorAll<HTMLElement>('#moodseg button').forEach(b => b.addEventListener('click', () => {
  audio(); sfx.click();
  save.mood = b.dataset.m; persist(save);
  setMood(b.dataset.m as Mood);
  if (!save.music) { save.music = true; setMusicEnabled(true); persist(save); }
  syncSettings();
}));
document.querySelectorAll<HTMLElement>('#langseg button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.l === lang) { sfx.click(); return; }
  save.lang = b.dataset.l as typeof lang;
  persist(save);
  location.hash = 'lang=' + save.lang;
  location.reload();
}));
{
  const gb = $('gearbtn');
  if (UI_ART['boton-ajustes']) { gb.classList.add('img'); gb.style.backgroundImage = `url(${UI_ART['boton-ajustes']})`; }
  const bb = $('bestbtn');
  if (UI_ART['boton-bestiario']) { bb.classList.add('img'); bb.style.backgroundImage = `url(${UI_ART['boton-bestiario']})`; }
  gb.addEventListener('click', () => { gb.classList.remove('spin'); void gb.offsetWidth; gb.classList.add('spin'); syncSettings(); open('settings'); });
}
$('daily').addEventListener('click', () => start(true));
$('huntbtn').addEventListener('click', () => openHunt());
$('again').addEventListener('click', () => start(false, runLevel, runMode));
$('next').addEventListener('click', () => start(false, nextLevel(save)));
$('endbtn').addEventListener('click', () => {
  if (!modeOpen('aguante')) { sfx.click(); toast('🎮 ' + t('MODOS'), L('Se abren al superar el nivel 1-2', 'Unlock after beating level 1-2')); return; }
  buildModes(); open('modes');
});
/** Pantalla de modos: aventuras distintas que se abren con la campaña. */
/** Qué tipo de equipo fabrica cada modo (se muestra en la lista de modos y en el Arsenal). */
const MODE_GEAR: Record<string, string> = {
  get travesia() { return '🧭 ' + t('Reliquias'); }, get asedio() { return '🛠️ ' + t('Herramientas'); },
  get escolta() { return '🧰 ' + t('Provisiones'); }, get costa() { return '📜 ' + t('Planos'); },
  get aguante() { return '🃏 ' + t('Cartas'); }, get endless() { return '✦ ' + t('Fragmentos'); },
};
const KIND_SRC: Record<GearKind, string> = { relic: 'travesia', tool: 'asedio', prov: 'escolta', plan: 'costa', card: 'aguante' };
/* ---------- Astillero de la Travesía ----------
 * El barco atracado de noche, girando con las 16 vistas de su modelo; cada pieza brilla en su marcador del modelo 3D
 * y al tocarla se abre su plano (ahora → siguiente, mejora con madera; en el nivel 5 elige camino con madera + coral). */
const PART_ICON: Record<PartId, string> = { casco: '🛡️', vela: '⛵', canon: '💣', costados: '💥', farol: '🏮', bodega: '📦' };
let yardSel: PartId = 'canon', yardHd = -Math.PI / 2 + 0.75, yardRaf = 0;
function openYard(from = 'modes') {
  save.yard = save.yard || emptyYard();
  open('yard', from);
  buildYard();
  if (!yardRaf) yardRaf = requestAnimationFrame(yardLoop);
}
/** Punto del barco (modelo: 1 = largo del casco) visto con la cámara del juego a 32° y rumbo h. */
function yardPt(p: number[], h: number, S: number) {
  const th = Math.PI / 2 - h, c = Math.cos(th), sn = Math.sin(th), e = (32 * Math.PI) / 180;
  const X = p[0] * c + p[2] * sn, Z = -p[0] * sn + p[2] * c;
  return { x: X * S, y: (Z * Math.sin(e) - p[1] * Math.cos(e)) * S, z: Z };
}
function yardGeom() {
  const cv = $('ycv') as HTMLCanvasElement, W = cv.clientWidth, H = cv.clientHeight;
  return { cv, W, H, S: Math.min(W * 0.62, H * 0.9), cx: W / 2, cy: H * 0.66 };
}
function yardLoop(now: number) {
  yardRaf = 0;
  if (!$('yard').classList.contains('on')) return;
  const { cv, W, H, S, cx, cy } = yardGeom(), dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d')!, t = now / 1000;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  // Agua: franjas suaves y anillos de espuma que se abren alrededor del casco (como la orilla del faro)
  c.save(); c.translate(cx, cy); c.scale(1, 0.53);
  for (let i = 0; i < 3; i++) {
    const p = ((t * 0.35 + i / 3) % 1), r = S * (0.42 + p * 0.5);
    foamRing(c, 0, 0, r, 0.62, 5 * (1 - p * 0.6), 0.35 * (1 - p) * Math.min(1, p * 5), i * 2.3, t);
  }
  c.restore();
  // Brillo del farol del barco
  const lp = yardPt([0.114, 0.486, -0.462], yardHd, S), g2 = c.createRadialGradient(cx + lp.x, cy + lp.y, 0, cx + lp.x, cy + lp.y, S * 0.5);
  g2.addColorStop(0, 'rgba(255,215,130,.28)'); g2.addColorStop(1, 'rgba(255,215,130,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H);
  // El barco: la vista de su hoja que toca al rumbo (nunca se gira la imagen)
  const sp = boatSheet('jugador');
  if (sp) {
    // Las mismas 3 capas que en la partida (casco, aparejo y cañón giratorio), a la escala del Astillero
    const step = (Math.PI * 2) / 16, h = Math.round(yardHd / step) * step;
    c.save(); c.translate(cx, cy + Math.sin(t * 1.4) * 1.5); c.scale(S / BOAT.L, S / BOAT.L);
    drawPlayerShipSprite(c, sp, t, h, h);
    c.restore();
  }
  placeYardHot();
  yardRaf = requestAnimationFrame(yardLoop);
}
/** Separa los puntos que se enciman (cada uno mide HOT_W × HOT_H con su etiqueta) y los deja dentro del cuadro, sin tapar las flechas. */
const HOT_W = 38, HOT_H = 42;
function spreadHot(pts: { x: number; y: number }[], W: number, H: number) {
  for (let k = 0; k < 60; k++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], ox = HOT_W - Math.abs(a.x - b.x), oy = HOT_H - Math.abs(a.y - b.y);
      if (ox <= 0.5 || oy <= 0.5) continue;
      moved = true;
      if (ox <= oy) { const d = (a.x <= b.x ? -1 : 1) * ox / 2; a.x += d; b.x -= d; }
      else { const d = (a.y <= b.y ? -1 : 1) * oy / 2; a.y += d; b.y -= d; }
    }
    for (const q of pts) {
      q.x = Math.max(20, Math.min(W - 20, q.x)); q.y = Math.max(18, Math.min(H - 34, q.y));
      if (q.y > H - 80) q.x = Math.max(68, Math.min(W - 68, q.x)); // abajo, a los lados, están las flechas de girar
    }
    if (!moved) break;
  }
}
/** Los puntos que brillan sobre cada pieza (los de costado, del lado que mira a la cámara). */
function placeYardHot() {
  const { S, cx, cy } = yardGeom(), box = $('yhot');
  if (box.childElementCount !== PARTS.length) {
    box.innerHTML = '';
    for (const p of PARTS) {
      const b = document.createElement('button'); b.className = 'yh'; b.dataset.id = p.id;
      b.setAttribute('aria-label', partName(p));
      b.addEventListener('click', () => { yardSel = p.id; sfx.click(); buildYard(); });
      box.appendChild(b);
    }
  }
  const step = (Math.PI * 2) / 16, h = Math.round(yardHd / step) * step; // mismo rumbo que la vista dibujada
  const els = Array.from(box.children) as HTMLElement[], pts: { x: number; y: number }[] = [];
  for (const el of els) {
    const p = partDef(el.dataset.id as PartId);
    let at = p.at;
    if (p.id === 'costados' || p.id === 'casco') { const q = yardPt(at, h, S), m = yardPt([-at[0], at[1], at[2]], h, S); if (m.z > q.z) at = [-at[0], at[1], at[2]]; }
    const q = yardPt(at, h, S), lv = partLv(save.yard, p.id);
    pts.push({ x: cx + q.x, y: cy + q.y + (BOAT.dy * S) / BOAT.L });
    el.className = 'yh' + (p.id === yardSel ? ' on' : '') + (lv >= YARD_MAX ? ' max' : '');
    const lab = L(`${partName(p)} ${lv}`, `${partName(p)} ${lv}`);
    if (el.dataset.lab !== lab) { el.dataset.lab = lab; el.innerHTML = `<i>${PART_ICON[p.id]} ${lv}</i>`; }
  }
  spreadHot(pts, box.clientWidth, box.clientHeight);
  els.forEach((el, i) => { el.style.left = pts[i].x + 'px'; el.style.top = pts[i].y + 'px'; });
}
function buildYard() {
  const y = save.yard!;
  $('ywood').textContent = `🪵 ${y.wood}`;
  $('ycoral').textContent = `◆ ${save.coral}`;
  const p = partDef(yardSel), lv = partLv(y, p.id), cost = partCost(y, p.id), br = y.br[p.id];
  const pips = Array.from({ length: YARD_MAX }, (_, i) => `<b class="${i < lv ? 'f' : ''}"></b>`).join('');
  let html = `<div class="yplan"><h3>${PART_ICON[p.id]} ${esc(partName(p))} <small style="font:13px Nunito;color:#6b5236">${L('Nivel', 'Level')} ${lv}/${YARD_MAX}</small></h3><div class="yp">${pips}</div>`;
  html += `<p>${esc(L(p.what[0], p.what[1]))}</p>`;
  if (br) { const B = p.branches[br - 1]; html += `<span class="ybr">${esc(L(B.name[0], B.name[1]))}</span><p>${esc(L(B.desc[0], B.desc[1]))}</p>`; }
  html += `<p>${L('Ahora', 'Now')}: <b>${lv ? partNow(p.id, lv) : L('sin mejorar', 'not upgraded')}</b></p>`;
  if (!cost) html += `<p class="yn">${L('¡Al máximo!', 'Maxed out!')}</p></div>`;
  else if (cost.branch) {
    html += `<p class="yn">${L(`Nivel ${YARD_BRANCH}: elige un camino`, `Level ${YARD_BRANCH}: choose a path`)} · 🪵 ${cost.wood} + ◆ ${cost.coral}</p><div class="ybrs">`;
    p.branches.forEach((B, i) => {
      const ok = y.wood >= cost.wood && save.coral >= cost.coral;
      html += `<div><b>${esc(L(B.name[0], B.name[1]))}</b><span>${esc(L(B.desc[0], B.desc[1]))}</span><button class="big${ok ? '' : ' sec'}" data-br="${i + 1}">${L('ELEGIR', 'CHOOSE')}</button></div>`;
    });
    html += `</div></div>`;
  } else {
    const ok = y.wood >= cost.wood;
    html += `<p class="yn">${L('Siguiente', 'Next')}: ${partNow(p.id, lv + 1)}</p><button class="big${ok ? '' : ' sec'}" data-up="1">${L('MEJORAR', 'UPGRADE')} · 🪵 ${cost.wood}</button></div>`;
  }
  $('ydet').innerHTML = html;
  $('ydet').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const brv = (b as HTMLElement).dataset.br ? (+((b as HTMLElement).dataset.br!) as 1 | 2) : undefined;
    const spend = upgradePart(y, p.id, save.coral, brv);
    if (spend < 0) {
      const c2 = partCost(y, p.id);
      toast('🪵', c2 && y.wood < c2.wood ? L(`Te falta madera: la ganas en la Travesía (entregas, restos, cofres y piratas)`, `Not enough wood: earn it in the Voyage (deliveries, wreckage, chests and pirates)`) : L('Te falta coral', 'Not enough coral'));
      sfx.click(); return;
    }
    save.coral -= spend; persist(save); sfx.buy(); vibrate(20);
    toast(PART_ICON[p.id] + ' ' + partName(p), L(`Nivel ${partLv(y, p.id)}`, `Level ${partLv(y, p.id)}`));
    buildYard();
  }));
}
{
  // Girar el barco: flechas o arrastrar sobre el agua
  const turn = (d: number) => { yardHd += d; sfx.click(); };
  $('yrl').addEventListener('click', () => turn(-Math.PI / 8));
  $('yrr').addEventListener('click', () => turn(Math.PI / 8));
  let dragX: number | null = null;
  $('ycv').addEventListener('pointerdown', e => { dragX = e.clientX; });
  window.addEventListener('pointermove', e => { if (dragX !== null) { yardHd += (e.clientX - dragX) * 0.012; dragX = e.clientX; } });
  window.addEventListener('pointerup', () => { dragX = null; });
}
function buildModes() {
  const list = $('modelist'); list.innerHTML = '';
  let hiddenModes = 0;
  for (const m of MODES) {
    const open = modeOpen(m.id), rec = save.modes?.[m.id];
    if (!open) { hiddenModes++; continue; }
    const row = document.createElement('div');
    row.className = 'card mode' + (open ? '' : ' lock');
    const recTxt = m.id === 'endless' ? '' : rec ? (rec.stars ? ' · ' + '★'.repeat(rec.stars) : '') + (m.id === 'aguante' ? L(' · Récord ', ' · Best ') + rec.best : '') : '';
    const rw = MODE_GEAR[m.id];
    row.innerHTML = `<em>${UI_ART['modo-' + m.id] ? `<img src="${UI_ART['modo-' + m.id]}" alt="">` : m.icon}</em><div><b>${open ? '' : '🔒 '}${esc(m.name)}<small style="color:#ffd166">${recTxt}</small></b><span>${rw ? `<i style="font-style:normal;color:#7ff0e0;font-weight:800">${L('Fabrica: ', 'Makes: ')}${rw}</i><br>` : ''}${open ? esc(m.desc) : L('Supera el nivel ', 'Beat level ') + MODE_RULES[m.id].unlock.split('-').map((v, i) => (i ? v : String(+v + 1))).join('-') + L(' para abrirlo', ' to unlock it')}</span></div>`;
    const b = document.createElement('button'); b.className = 'g';
    b.textContent = t('JUGAR'); b.disabled = !open;
    b.addEventListener('click', () => { if (m.id === 'endless') { buildEndless(); open2('endless'); } else start(false, null, m.id); });
    row.appendChild(b); list.appendChild(row);
    if (m.id === 'travesia' && open) {
      // Una ruta por ciudad: sales de su puerto, rodeas su faro y vuelves; las reliquias salen por entregas
      const wr = document.createElement('div'); wr.className = 'cworlds tvports';
      ZONES.slice(0, TV_PORTS.length).forEach((z, zi) => {
        const ok = tvOpen(zi), u = tvUrl('muelle-' + z.id);
        const c = document.createElement('button');
        c.className = 'cw' + (zi === tvZi ? ' on' : '') + (ok ? '' : ' lock');
        c.innerHTML = (u ? `<img src="${u}" alt="">` : '') + (ok ? '' : `<em>${LOCK_SVG}</em>`);
        c.title = tvPort(zi);
        c.addEventListener('click', () => {
          if (!ok) { toast('🔒 ' + tvPort(zi), L(`Llega a ${z.name} en la campaña`, `Reach ${z.name} in the campaign`)); return; }
          tvZi = zi; sfx.click(); buildModes();
        });
        wr.appendChild(c);
      });
      const n = save.gear?.deliv || 0;
      const lbl = document.createElement('p'); lbl.className = 'tiny cwname';
      lbl.textContent = L(`Ruta: ${tvPort(tvZi)} · entregas ${n} · próxima reliquia en ${delivLeft(n)}`, `Route: ${tvPort(tvZi)} · deliveries ${n} · next relic in ${delivLeft(n)}`);
      list.appendChild(wr); list.appendChild(lbl);
      // Astillero: mejoras permanentes del barco
      const yb = document.createElement('button'); yb.className = 'big sec tvyard';
      yb.textContent = L(`ASTILLERO · ${save.yard?.wood || 0} madera`, `SHIPYARD · ${save.yard?.wood || 0} wood`);
      yb.addEventListener('click', () => openYard('modes'));
      list.appendChild(yb);
    }
    if (m.id === 'costa' && open) {
      // Un mundo por jefe: elige contra cuál defiendes la muralla
      const wr = document.createElement('div'); wr.className = 'cworlds';
      ZONES.forEach((z, zi) => {
        const ok = costaOpen(zi), st = save.modes?.[costaKey(zi)]?.stars || 0;
        const c = document.createElement('button');
        c.className = 'cw' + (zi === costaZi ? ' on' : '') + (ok ? '' : ' lock');
        c.innerHTML = (bossArt[z.id] ? `<img src="${bossArt[z.id]}" alt="">` : '') + (ok ? '' : `<em>${LOCK_SVG}</em>`) + (st ? `<small>${'★'.repeat(st)}</small>` : '');
        c.title = z.name;
        c.addEventListener('click', () => {
          if (!ok) { toast('🔒 ' + z.name, zi && !save.modes?.[costaKey(zi - 1)]?.stars ? L(`Gana la Costa de ${ZONES[zi - 1].name}`, `Win the Coast of ${ZONES[zi - 1].name}`) : L(`Llega a ${z.name} en la campaña`, `Reach ${z.name} in the campaign`)); return; }
          costaZi = zi; sfx.click(); buildModes();
        });
        wr.appendChild(c);
      });
      const lbl = document.createElement('p'); lbl.className = 'tiny cwname';
      lbl.textContent = L('Mundo: ', 'World: ') + ZONES[costaZi].name + ' · ' + L('jefe: ', 'boss: ') + ZONES[costaZi].boss;
      list.appendChild(wr); list.appendChild(lbl);
    }
  }
  if (hiddenModes) { const p = document.createElement('p'); p.className = 'tiny morehid'; p.textContent = L(`${hiddenModes} modos más por descubrir en la historia`, `${hiddenModes} more modes to discover in the story`); list.appendChild(p); }
}
/* ---------- Arsenal ---------- */
let atab: GearKind = 'relic', arsSeen: GearKind | null = null;
function buildArsenal() {
  const gs = save.gear!, far = farero(), slots = relicSlots(far);
  // Lo nuevo de la pestaña anterior ya se vio
  if (arsSeen && arsSeen !== atab) { clearNew(gs, arsSeen); persist(save); }
  arsSeen = atab;
  $('arsinfo').innerHTML = L('Equipo para la campaña y los modos. Cada modo fabrica un tipo de equipo.', 'Gear for the campaign and modes. Each mode makes one kind of gear.');
  const tabs = $('atabs'); tabs.innerHTML = '';
  const names: [GearKind, string][] = [['relic', t('RELIQUIAS')], ['tool', t('HERRAMIENTAS')], ['prov', t('PROVISIONES')], ['plan', t('PLANOS')], ['card', t('CARTAS')]];
  for (const [k, nm] of names) {
    const b = document.createElement('button'); b.textContent = nm; b.className = k === atab ? 'on' : '';
    if (k !== atab && newCount(gs, k) > 0) b.insertAdjacentHTML('beforeend', '<span class="dot"></span>');
    b.addEventListener('click', () => { atab = k; sfx.click(); buildArsenal(); });
    tabs.appendChild(b);
  }
  // Ranuras de lo que llevas puesto
  const sl = $('aslots'); sl.innerHTML = '';
  const slot = (id: string | null, label: string) => {
    const d = id ? gearDef(id) : null, el = document.createElement('div');
    el.className = 'aslot' + (d ? ' on' : '');
    if (d?.rarity) el.style.setProperty('--rc', RARITY[d.rarity].col);
    el.innerHTML = d ? `<em>${gearIcon(d.id, d.icon, 34)}</em>${esc(d.name)}` + (d.kind === 'prov' ? ` ×${gs.prov[d.id] || 0}` : ` · ${L('Nv ', 'Lv ')}${gs.own[d.id]}`) : `<em>＋</em>${label}`;
    sl.appendChild(el);
  };
  if (atab === 'relic') for (let i = 0; i < 3; i++) slot(i < slots ? gs.relics[i] || null : null, i < slots ? t('Libre') : L('Farero nivel 10', 'Keeper level 10'));
  else if (atab === 'tool') for (let i = 0; i < TOOL_SLOTS; i++) slot(gs.tools[i] || null, t('Libre'));
  else if (atab === 'prov') slot(gs.use && (gs.prov[gs.use] || 0) > 0 ? gs.use : null, L('Ninguna', 'None'));
  else if (atab === 'card') { const cs = cardSlots(far); for (let i = 0; i < 3; i++) slot(i < cs ? gs.cards[i] || null : null, i < cs ? t('Libre') : L(`Farero nivel ${i === 1 ? 5 : 15}`, `Keeper level ${i === 1 ? 5 : 15}`)); }
  sl.style.display = atab === 'plan' ? 'none' : '';
  // Lista: lo que tienes y lo que falta (con dónde se consigue)
  const list = $('arslist'); list.innerHTML = '';
  const src = MODES.find(m => m.id === KIND_SRC[atab])!;
  const note = document.createElement('p'); note.className = 'tiny';
  note.innerHTML = atab === 'plan' ? L('Los planos siempre están activos.', 'Plans are always active.') + ' ' : '';
  note.innerHTML += L(`Se consiguen en ${src.icon} <b>${esc(src.name)}</b>`, `Found in ${src.icon} <b>${esc(src.name)}</b>`) + (atab === 'relic' ? L(' · las legendarias las sueltan los jefes', ' · legendaries drop from bosses') : '') +
    (atab === 'card' ? L(' · empiezas cada partida con las cartas del mazo ya activas', ' · you start every run with your deck cards already active') : '');
  const endl = MODES.find(m => m.id === 'endless')!;
  note.innerHTML += `<br>✦ <b>${gs.frag || 0}</b> ${L('fragmentos', 'shards')} · ` + L(`se consiguen en ${endl.icon} <b>${esc(endl.name)}</b> y suben de nivel cualquier pieza`, `earned in ${endl.icon} <b>${esc(endl.name)}</b>, they level up any piece`);
  list.appendChild(note);
  for (const d of GEAR.filter(x => x.kind === atab)) {
    const lv = gs.own[d.id] || 0, cnt = gs.prov[d.id] || 0, has = d.kind === 'prov' ? cnt > 0 : lv > 0;
    const eq = d.kind === 'relic' ? gs.relics.includes(d.id) : d.kind === 'tool' ? gs.tools.includes(d.id) : d.kind === 'card' ? gs.cards.includes(d.id) : d.kind === 'prov' ? gs.use === d.id : has;
    const row = document.createElement('div');
    row.className = 'card gear' + (has ? '' : ' lock') + (eq && has ? ' eq' : '');
    const rc = d.rarity ? RARITY[d.rarity].col : '#7ff0e0';
    row.style.setProperty('--rc', rc);
    const lvTxt = d.kind === 'prov' ? `×${cnt}` : has ? `${L('Nv ', 'Lv ')}${lv}/3` : '';
    const isNew = (gs.nuevo || []).includes(d.id);
    if (isNew) row.classList.add('new');
    const tag = `<small>${[d.rarity ? esc(RARITY[d.rarity].name) : '', lvTxt].filter(Boolean).join(' · ')}</small>` + (isNew ? `<em class="newtag">${t('NUEVO')}</em>` : '');

    const how = !has ? (d.boss !== undefined ? L(`🔒 Lo suelta el jefe de ${ZONES[d.boss].name}`, `🔒 Dropped by the boss of ${ZONES[d.boss].name}`) : '🔒 ' + L('Aún no lo tienes', 'Not found yet')) : '';
    const cardTxt = d.kind === 'card' && has ? '<br>' + L(`Empiezas con ${cardStart(lv)} ${cardStart(lv) > 1 ? 'niveles' : 'nivel'} de esta bendición`, `You start with ${cardStart(lv)} level${cardStart(lv) > 1 ? 's' : ''} of this blessing`) : '';
    row.innerHTML = `<i class="gi">${gearIcon(d.id, d.icon, 40)}</i><div><b>${esc(d.name)}${tag}</b><span>${esc(d.desc)}${cardTxt}${how ? '<br>' + how : ''}</span></div>`;
    const fc = has ? forgeCost(d, lv) : null;
    const bx = document.createElement('div'); bx.className = 'gbtns'; // botones apilados a la derecha
    if (fc !== null) {
      const fb = document.createElement('button');
      fb.className = (gs.frag || 0) >= fc ? 'g' : ''; fb.disabled = (gs.frag || 0) < fc;
      fb.textContent = `✦ ${fc} ${t('MEJORAR')}`;
      fb.addEventListener('click', () => { if (forge(gs, d.id)) { persist(save); sfx.ach(); buildArsenal(); } });
      bx.appendChild(fb);
    }
    if (has && d.kind !== 'plan') {
      const b = document.createElement('button');
      b.textContent = eq ? t('QUITAR') : t('EQUIPAR');
      b.className = eq ? '' : 'g';
      b.addEventListener('click', () => {
        if (d.kind === 'prov') gs.use = eq ? null : d.id;
        else {
          const arr = d.kind === 'relic' ? gs.relics : d.kind === 'card' ? gs.cards : gs.tools, max = d.kind === 'relic' ? slots : d.kind === 'card' ? cardSlots(far) : TOOL_SLOTS;
          const i = arr.indexOf(d.id);
          if (i >= 0) arr.splice(i, 1);
          else { if (arr.length >= max) arr.shift(); arr.push(d.id); }
        }
        persist(save); sfx.buy(); buildArsenal();
      });
      bx.appendChild(b);
    }
    if (bx.children.length) row.appendChild(bx);
    list.appendChild(row);
  }
}
$('arsbtn').addEventListener('click', () => { arsOpenNew(); buildArsenal(); open('arsenal'); });
/** Al entrar al Arsenal, abre la pestaña que tiene piezas nuevas. */
function arsOpenNew() { const k = (['relic', 'tool', 'prov', 'plan', 'card'] as GearKind[]).find(x => newCount(save.gear!, x) > 0); if (k) atab = k; arsSeen = null; }
/** Bolita del Arsenal en el menú: piezas nuevas sin ver. */
function arsBadge() {
  const b = $('arsbadge'), n = newCount(save.gear!); b.textContent = n > 0 ? String(n) : ''; b.classList.toggle('on', n > 0);
  const c = $('achbadge'), k = (save.achClaim || []).length; c.textContent = k > 0 ? String(k) : ''; c.classList.toggle('on', k > 0);
}
$('overars').addEventListener('click', () => { arsOpenNew(); buildArsenal(); open('arsenal', 'over'); });

function open2(id: string) { hideAll(); $(id).classList.add('on'); }
$('tomenu').addEventListener('click', () => { sfx.click(); showMenu(); });
$('mapbtn').addEventListener('click', () => { mapWorld = -1; buildMap(); open('map'); });
$('ready').addEventListener('click', () => { if (g && !paused && !g.over) { stopHold(); launch(g); updateHud(); sfx.click(); } });
$('shopbtn').addEventListener('click', () => { buildShop(); open('shop'); });
$('misbtn').addEventListener('click', () => { buildMissions(); open('missions'); });
$('achbtn').addEventListener('click', () => { buildAchs(); open('achs'); });
$('rankbtn').addEventListener('click', () => { open('rank'); buildRank(); });
$('overshop').addEventListener('click', () => { buildShop(); open('shop', 'over'); });
$('overmis').addEventListener('click', () => { buildMissions(); open('missions', 'over'); });
document.querySelectorAll('.back').forEach(b => b.addEventListener('click', () => {
  sfx.click();
  if (backTo === 'over') { hideAll(); updateBadges(); $('over').classList.add('on'); }
  // Del Astillero se vuelve a la pantalla de modos, de donde se abrió
  else if (backTo === 'modes') { buildModes(); open('modes', 'menu'); }
  else showMenu();
}));
/* Botón «atrás» de Android (APK de Capacitor): cierra lo que esté abierto, pausa la partida o pregunta antes de salir. */
/* Comentarios de testers (Ajustes): van a Firestore `feedback` */
/* Privacidad (5 dic): leer la política (public/privacidad.html) y borrar los datos en línea con dos toques */
$('privview').addEventListener('click', () => {
  sfx.click();
  $<HTMLIFrameElement>('privframe').src = 'privacidad.html' + (lang === 'en' ? '#en' : '#es');
  $('privov').classList.add('on');
});
$('privclose').addEventListener('click', () => { $('privov').classList.remove('on'); sfx.click(); });
let privArm = 0, privBusy = false;
$('privdel').addEventListener('click', async () => {
  if (privBusy) return;
  if (!privacyOnline()) { toast(t('BORRAR MIS DATOS'), L('Este juego no tiene datos en línea guardados.', 'This game has no online data stored.')); return; }
  if (Date.now() - privArm > 4000) {
    privArm = Date.now(); $('privdel').classList.add('arm'); $('privdel').textContent = t('¿SEGURO? TOCA OTRA VEZ');
    setTimeout(() => { if (Date.now() - privArm >= 4000) { $('privdel').classList.remove('arm'); $('privdel').textContent = t('BORRAR MIS DATOS'); } }, 4100);
    return;
  }
  privBusy = true; privArm = 0; $('privdel').textContent = t('Borrando…');
  try {
    if (save.guild) { try { await leaveGuild(save.guild, gMe()); } catch { /* si falla, igual se borra la ficha */ } save.guild = null; }
    const n = await deleteOnline();
    forgetIdentity();
    if (save.hunt) save.hunt.sent = save.hunt.best;
    persist(save); guildBtnUI(); buildCloud();
    toast('🗑️ ' + t('Datos en línea borrados'), L(`${n} registros borrados. Si vuelves a usar el ranking o los gremios, se crea una cuenta anónima nueva.`, `${n} records deleted. If you use the leaderboard or guilds again, a new anonymous account is created.`));
  } catch {
    toast('⚠️ ' + t('BORRAR MIS DATOS'), L('No se pudo borrar todo. Revisa tu conexión e inténtalo otra vez.', 'Could not delete everything. Check your connection and try again.'));
  }
  privBusy = false; $('privdel').classList.remove('arm'); $('privdel').textContent = t('BORRAR MIS DATOS');
});
$('fbopen').addEventListener('click', () => { sfx.click(); $('fbbox').classList.toggle('on'); if ($('fbbox').classList.contains('on')) $<HTMLTextAreaElement>('fbtext').focus(); });
$('fbsend').addEventListener('click', () => {
  const ta = $<HTMLTextAreaElement>('fbtext'), txt = ta.value.trim();
  if (txt.length < 3) return;
  sendFeedback(txt, 'settings'); ta.value = ''; $('fbbox').classList.remove('on'); sfx.buy();
  toast(t('¡Gracias!'), t('Tu comentario llegó al equipo del juego.'));
});
let exitArm = 0;
/** Botón atrás de Android y tecla Esc en PC. */
function backAction() {
  const vis = (id: string) => document.getElementById(id)?.classList.contains('on');
  const pago = document.querySelector<HTMLElement>('.simpay [data-y=""]') || (vis('jcont') ? $('jcont').querySelector<HTMLElement>('[data-c="no"]') : null);
  if (pago) { pago.click(); return true; }
  if (vis('oath')) { $('oath').classList.remove('on'); oathThen = null; return true; }
  if (vis('helpov')) { ($('helpov').querySelector('button') as HTMLElement | null)?.click(); return true; }
  if (vis('bmod')) { $('bmod').classList.remove('on'); return true; }
  if (vis('gotoov')) { $('gotolater').click(); return true; }
  if (vis('intro')) { $('introskip').click(); return true; }
  if (vis('tvcards') || vis('cards')) return true; // hay que elegir una carta
  if (g && !g.over && endT < 0) { setPaused(!paused); return true; }
  if (vis('over')) { showMenu(); return true; }
  const scr = OVS.find(id => id !== 'menu' && vis(id));
  if (scr) { const b = $(scr).querySelector<HTMLElement>('.back'); if (b) b.click(); else showMenu(); return true; }
  return false;
}
onAndroidBack(backAction, () => {
  if (Date.now() - exitArm < 2200) return true;
  exitArm = Date.now(); toast(t('Toca ATRÁS otra vez para salir'), ''); return false;
});
$('mute').addEventListener('click', toggleMute);
$('pmute').addEventListener('click', toggleMute);
$('mus').addEventListener('click', toggleMusic);
$('pmus').addEventListener('click', toggleMusic);
$('spd').addEventListener('click', () => { speed = speed === 1 ? 2 : 1; $('spd').textContent = '×' + speed; sfx.click(); });
$('pause').addEventListener('click', () => setPaused(!paused));
$('resume').addEventListener('click', () => setPaused(false));
$('quit').addEventListener('click', () => { if (!g) return; $('pauseov').classList.remove('on'); paused = false;
  // Si te rindes en los primeros 20 s, el aceite vuelve
  if (oilPaid && Date.now() - runT0 < 20000) { oilGive(oilS(), 1); oilPaid = false; persist(save); toast('🪔 ' + t('Aceite devuelto'), t('Saliste antes de empezar')); }
  g.abandon(); });
// Botones de habilidad en 3D: imagen a color y en gris; si no carga, queda la silueta SVG
for (const [id, url] of Object.entries(BUTTON_ART).filter(([k]) => k === 'flash' || k === 'volley')) {
  const b = $(id), imgs = b.querySelectorAll('img'), sh = b.querySelector('.shine') as HTMLElement;
  imgs.forEach(im => { im.src = url; });
  (imgs[1] as HTMLImageElement).onload = () => b.classList.add('img');
  sh.style.setProperty('-webkit-mask-image', `url(${url})`); sh.style.setProperty('mask-image', `url(${url})`);
  b.addEventListener('pointerdown', () => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
}
$('flash').addEventListener('click', () => { audio(); if (g && !paused) g.useFlash(); });
/* ---------- Herramientas del Arsenal: hasta 2 botones junto al Destello ---------- */
const TOOL_SVG: Record<string, string> = {
  buque: 'M11.2 2.2h1.3v2.2l3.6 1.2-3.6 1.2V7.4l6.6 8.6h-6.6zM11.2 6.2v9.8H4.8zM1.4 17.2h21.2l-2.9 4.4c-.3.4-.7.6-1.2.6H5.5c-.5 0-.9-.2-1.2-.6z',
  andanada: 'M12 1.5l2.1 5.2 5.3-2.3-2.3 5.3 5.4 2.3-5.4 2.3 2.3 5.3-5.3-2.3L12 22.5l-2.1-5.2-5.3 2.3 2.3-5.3L1.5 12l5.4-2.3-2.3-5.3 5.3 2.3z',
  barril: 'M7 3h10c1.5 2.5 2.2 5.5 2.2 9S18.5 18.5 17 21H7c-1.5-2.5-2.2-5.5-2.2-9S5.5 5.5 7 3zm-1.6 5h13.2v1.6H5.4zm0 6.4h13.2V16H5.4zM12 0l1.2 2.4h-2.4z',
  red: 'M2 4l20 0-2 16H4zM6 4l2 16M10 4l.7 16M14 4l-.7 16M18 4l-2 16M3 8.5h18M3.5 12.5h17M4 16.5h16',
};
const TOOL_AC: Record<string, string> = { buque: '120,196,255', andanada: '255,154,82', barril: '255,120,90', red: '232,217,176' };
let toolArm: ToolId | null = null;
function hideTools() { for (const i of [0, 1]) $('tool' + i).classList.remove('on', 'arm'); toolArm = null; }
function setupTools() {
  hideTools();
  if (!g) return;
  g.toolList.slice(0, TOOL_SLOTS).forEach((id, i) => {
    const b = $('tool' + i), url = BUTTON_ART[id === 'buque' ? 'fleetbtn' : id === 'andanada' ? 'volley' : id] || '';
    b.dataset.tool = id;
    b.style.setProperty('--ac', TOOL_AC[id]); b.style.setProperty('--pc', TOOL_AC[id]);
    b.querySelectorAll('svg path').forEach(pth => pth.setAttribute('d', TOOL_SVG[id]));
    b.querySelector('small')!.textContent = ({ buque: t('BUQUE'), andanada: g!.tv ? t('BOMBAS') : t('ANDANADA'), barril: t('BARRIL'), red: t('RED') } as Record<string, string>)[id];
    const imgs = b.querySelectorAll('img'), sh = b.querySelector('.shine') as HTMLElement;
    b.classList.toggle('img', !!url);
    if (url) { imgs.forEach(im => { im.src = url; }); sh.style.setProperty('-webkit-mask-image', `url(${url})`); sh.style.setProperty('mask-image', `url(${url})`); }
    b.classList.add('on');
  });
}
for (const i of [0, 1]) {
  const b = $('tool' + i);
  b.addEventListener('pointerdown', () => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
  b.addEventListener('click', () => {
    audio();
    const id = b.dataset.tool as ToolId;
    if (!g || paused || !id) return;
    if (!Game.toolAims(id)) { if (!g.useTool(id)) sfx.click(); return; }
    if ((g.toolCds[id] || 0) > 0) { sfx.click(); return; }
    toolArm = toolArm === id ? null : id; sfx.click();
    for (const j of [0, 1]) $('tool' + j).classList.toggle('arm', toolArm !== null && $('tool' + j).dataset.tool === toolArm);
    if (toolArm) banner(t('Toca dónde usarla'), 1.1);
  });
}
$('aim').addEventListener('click', () => {
  if (!g) return;
  g.cycleAim(); sfx.click();
  $('aim').querySelector('span')!.textContent = AIMS.find(a => a.id === g!.aim)!.name;
  const tips: Record<string, string> = { cerca: 'dispara a lo más cercano', peligro: 'prioriza peces globo, anguilas, élites y jefes', fuerte: 'prioriza a quien tenga más vida', debil: 'remata a los más débiles' };
  showHint('<b>' + t('Objetivo:') + '</b> ' + t(tips[g.aim]));
});
window.addEventListener('resize', resize);
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
document.addEventListener('visibilitychange', () => { setAudioAway(document.hidden); if (document.hidden && g && !g.over) setPaused(true); });
window.addEventListener('pagehide', () => setAudioAway(true));
window.addEventListener('pageshow', () => setAudioAway(document.hidden));
onAppActive(a => { setAudioAway(!a); if (!a) cloudSave(); if (!a && g && !g.over) setPaused(true); });
document.addEventListener('pointerdown', () => audio(), { once: true });

/* ---------- Bucle ---------- */
function loop(nowMs: number) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, now - last || 0);
  last = now;
  tickBossCard(dt);
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').classList.remove('on'); }
  if (endT >= 0) tickEnding(dt);
  if (g && !paused && !g.over) {
    // Cinemática de entrada del jefe: cámara lenta, acercamiento y franjas
    const boss = g.boss;
    if (boss && introWave !== g.wave) {
      introWave = g.wave; introT = 2.6;
      stage.classList.add('cine');
      const captain = boss.type === 'captain';
      const shown = captain ? showBossCard('asedio', 'entrada', null) : boss.type === 'mega' ? showBossCard('mega', 'entrada', cardFb('mega'), 0, cardBg()) : bossArt[runZone.id] ? showBossCard(runZone.id, 'entrada', bossArt[runZone.id], 0, cardBg()) : false;
      stage.classList.toggle('art', shown);
      banner(bossName() + '\n' + (captain ? t('Terror de la bahía') : runZone.bossTitle), 2.6);
    }
    let slow = 1;
    if (introT > 0) {
      introT -= dt;
      const t = 2.6 - introT, k = Math.min(1, t / 0.6, Math.max(0, introT) / 0.7);
      const e = k * k * (3 - 2 * k);
      const bx = boss ? boss.x : camFocus.x / 0.75, by = boss ? boss.y : camFocus.y / 0.75;
      camFocus.x = bx * 0.75 * e; camFocus.y = by * 0.75 * e; camFocus.z = 1 + 0.75 * e;
      slow = 0.25 + 0.75 * (1 - e);
      if (introT <= 0.5) hideBossCard();
      if (introT <= 0) { stage.classList.remove('cine', 'art'); camFocus.x = camFocus.y = 0; camFocus.z = 1; }
    }
    const lesson = JEST ? flashStep(dt) : null; // las dos lecciones nacieron en la versión de Jest y por ahora solo salen ahí
    let acc = lesson === 'freeze' || (JEST && !lesson && handStep(dt)) ? 0 : dt * speed * slow;
    while (acc > 0) { const h = Math.min(acc, 1 / 60); g.update(h); acc -= h; if (g.over || g.state === 'cards') break; }
    hudT -= dt;
    if (hudT <= 0) { hudT = 0.1; updateHud(); updatePanel(); }
  }
  if (!g || g.over || paused) handOff();
  if (g && g.mode === 'costa') {
    const dockH = $('dock').getBoundingClientRect().height;
    // Muralla pintada: casi pegada al panel (el pueblo asoma apenas) para dejar todo el espacio al mar (las armas llegan a 300 unidades)
    const sc = Math.min(vw, vh) / 400;
    const tgt = Math.max(vh - dockH - 128 - 8, $('hud').getBoundingClientRect().height + 320 * sc);
    view.costaY += ((view.costaY || tgt) - view.costaY) + (tgt - (view.costaY || tgt)) * Math.min(1, dt * 8);
    view.offY = 0;
  } else if (g) {
    const hudH = $('hud').getBoundingClientRect().height, dockH = $('dock').getBoundingClientRect().height + 40;
    const target = Math.max(-140, Math.min(60, (hudH - dockH) / 2));
    view.offY += (target - view.offY) * Math.min(1, dt * 8);
  } else view.offY = 0;
  draw(ctx, g, g ? runZone : zone(), vw, vh, dpr, now);
  if (dprCap > 2 && getQuality() < 2) { dprCap = 2; resize(); }
  requestAnimationFrame(loop);
}

// acceso para pruebas automáticas
if (!JEST) (window as unknown as { __faro: () => Game | null }).__faro = () => g;
(window as unknown as { __cam: typeof camFocus }).__cam = camFocus;
(window as unknown as { __zone: (id: string) => void }).__zone = (id: string) => { runZone = ZONES.find(z => z.id === id)!; if (g) g.zone = runZone; };

$('menu').style.setProperty('--art', `url(${menuArt})`);
document.body.style.setProperty('--bgart', `url(${menuArt})`);
// El resto del arte se baja en fila cuando el menú ya se ve (art.ts)
setTimeout(startArtLoading, 350);
startMenuFx($<HTMLCanvasElement>('menufx'), menuArt, menuFaroArt, () => $('menu').classList.contains('on'), () => {
  const mn = $('menu'); mn.classList.add('flash'); setTimeout(() => mn.classList.remove('flash'), 180);
});
// Respuesta al toque en el menú: se hunde, onda de luz, el ícono rebota y vibra un poco
document.querySelectorAll<HTMLElement>('#menu .mtile').forEach((el, i) => el.style.setProperty('--i', String(i)));
$('menu').addEventListener('pointerdown', ev => {
  const b = (ev.target as HTMLElement).closest('button');
  if (!b || (b as HTMLButtonElement).disabled) return;
  b.classList.add('press');
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
  const rp = document.createElement('i'); rp.className = 'rip';
  rp.style.cssText = `left:${ev.clientX - r.left}px;top:${ev.clientY - r.top}px;width:${d}px;height:${d}px`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.appendChild(rp); setTimeout(() => rp.remove(), 520);
  vibrate(8);
  const up = () => {
    b.classList.remove('press'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    setTimeout(() => b.classList.remove('pop'), 400);
    removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
/* ---------- Gremios (5 dic): beneficios, cofre semanal, regalos y chat con frases y stickers ---------- */
function gMe(): GMe { return { name: save.name || L('Farero', 'Keeper'), av: prof().av, fr: prof().fr, lv: levelOf(save.xp || 0).lv, oath: !!save.oath, sd: sdCode() }; }
function gemHtml(emb: string, size: number) {
  const e = EMBLEMS.find(x => x.id === emb) || EMBLEMS[0], art = COMM_ART['gremio-' + e.id];
  return `<span class="gem2" style="--s:${size}px;${art ? `background-image:url(${art})` : `background:radial-gradient(circle,${e.col}55,#0b1a2a 70%)`}">${art ? '' : e.icon}</span>`;
}
function stickerHtml(id: string) {
  const s = STICKERS.find(x => x.id === id), art = COMM_ART['sticker-' + id];
  return `<span class="stk" ${art ? `style="background-image:url(${art})"` : ''}>${art ? '' : s?.icon || '❔'}</span>`;
}
const phraseTx = (id: string) => { const p = PHRASES.find(x => x.id === id); return p ? L(p.es, p.en) : '…'; };
const mottoTx = (id: string) => { const p = MOTTOS.find(x => x.id === id); return p ? L(p.es, p.en) : ''; };
/** Avisos automáticos del chat (se guardan como clave y cada quien los lee en su idioma). */
function eventTx(name: string, v: string) {
  const [k, a] = v.split(':'), n = esc(name);
  if (k === 'create') return L(`${n} fundó el gremio`, `${n} founded the guild`);
  if (k === 'join') return L(`${n} se unió al gremio`, `${n} joined the guild`);
  if (k === 'leave') return L(`${n} dejó el gremio`, `${n} left the guild`);
  if (k === 'lv') return L(`${n} subió a farero nivel ${esc(a || '')}`, `${n} reached keeper level ${esc(a || '')}`);
  if (k === 'boss') return L(`${n} venció al jefe de ${esc(ZONES[Number(a)]?.name || '?')}`, `${n} defeated the boss of ${esc(ZONES[Number(a)]?.name || '?')}`);
  if (k === 'gift') return L(`${n} le mandó un regalo a ${esc(a || '?')}`, `${n} sent a gift to ${esc(a || '?')}`);
  if (k === 'kick') return L(`${n} sacó a ${esc(a || '?')} del gremio`, `${n} removed ${esc(a || '?')} from the guild`);
  if (k === 'code') { const c = codeOf(a); return L(`${n} cambió el código del gremio a ${c.icon} ${c.name[0]}`, `${n} changed the guild code to ${c.icon} ${c.name[1]}`); }
  if (k === 'rank' && /^[mp][1-5]$/.test(a || '')) { const sd: SideId = a![0] === 'm' ? 'mercader' : 'pirata'; return L(`${n} ascendió a ${esc(rankName(sd, Number(a![1]) - 1))} (${esc(sideName(sd))})`, `${n} rose to ${esc(rankName(sd, Number(a![1]) - 1))} (${esc(sideName(sd))})`); }
  if (k === 'oath') return L(`${n} juró el Código del Farero 📜`, `${n} swore the Keeper's Code 📜`);
  if (k === 'edit') return L(`${n} cambió el emblema y el lema del gremio`, `${n} changed the guild emblem and motto`);
  if (k === 'tier') return L(`¡El gremio abrió la parte ${Number(a) + 1} del cofre semanal!`, `The guild opened part ${Number(a) + 1} of the weekly chest!`);
  return '';
}
function agoTx(ts: number) {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 2) return L('ahora', 'now');
  if (m < 60) return L(`hace ${m} min`, `${m} min ago`);
  const h = Math.round(m / 60);
  if (h < 24) return L(`hace ${h} h`, `${h} h ago`);
  return L(`hace ${Math.round(h / 24)} d`, `${Math.round(h / 24)} d ago`);
}
/** Sube lo pendiente (puntos de partidas) sin bloquear; si falla, queda para la próxima. */
async function guildSync() {
  const gs = save.guild;
  if (!gs || !guildOnline()) return;
  try { const p = await report(gs, gMe()); if (save.guild === gs) { gs.pend = Math.max(0, gs.pend - p); persist(save); } } catch { /* sin conexión */ }
}
/** Al terminar una partida: beneficios del gremio y puntos para el cofre semanal. */
function guildRun(waves: number, won: boolean, earned: number) {
  const gs = save.guild;
  if (!gs) return { coral: 0, pts: 0, xpK: 0 };
  const pk = guildPerks(gs.lv, gs.code), coral = Math.round(earned * pk.coral), pts = Math.round(runPoints(waves, won) * pk.pts);
  save.coral += coral;
  addRun(gs, pts);
  return { coral, pts, xpK: pk.xp };
}
function guildEvent(v: string) { const gs = save.guild; if (gs && guildOnline()) post(gs.gid, gMe(), 'e', v).catch(() => {}); }

let gTab: 'chat' | 'mem' | 'week' = 'chat', gPick: '' | 'f' | 's' = '', gData: { g: Guild | null; mem: Member[]; msgs: Msg[]; at: number } = { g: null, mem: [], msgs: [], at: 0 };
let gEdit = false, gKickAsk = { u: '', t: 0 };
/** Reporte abierto: a quién y cuál ficha (la tarjeta sale arriba del chat o de la lista de miembros). */
let gRep: { u: string; n: string } | null = null;
const REPORT_WHY: [string, string, string][] = [['name', 'Nombre ofensivo', 'Offensive name'], ['spam', 'Spam o molestar', 'Spam or harassment'], ['cheat', 'Trampas o puntajes falsos', 'Cheating or fake scores']];
function reportHtml() {
  if (!gRep) return '';
  return `<div class="grep"><div class="gtitle">⚑ ${L('Reportar a', 'Report')} ${esc(gRep.n)}</div><small>${L('Elige el motivo. Además dejarás de ver sus mensajes.', "Pick a reason. You will also stop seeing their messages.")}</small>` +
    `<div class="gwhy">${REPORT_WHY.map(r => `<button data-w="${r[0]}">${esc(L(r[1], r[2]))}</button>`).join('')}</div>` +
    `<button class="olater grepno" id="grepno">${L('Cancelar', 'Cancel')}</button></div>`;
}
function bindReport() {
  document.getElementById('grepno')?.addEventListener('click', () => { gRep = null; sfx.click(); buildGuild(); });
  document.querySelectorAll<HTMLButtonElement>('#gbody .gwhy button').forEach(b => b.addEventListener('click', () => {
    const gs = save.guild, r = gRep;
    if (!gs || !r) return;
    sendReport(gs.gid, r.u, r.n, b.dataset.w!);
    save.hidden = [...new Set([...(save.hidden || []), r.u])].slice(-60); persist(save);
    ev('report', { why: b.dataset.w! });
    gRep = null; sfx.buy();
    toast(L('Reporte enviado', 'Report sent'), L('Ya no verás sus mensajes.', "You won't see their messages anymore."));
    buildGuild();
  }));
}
const iLead = () => !!gMyUid && gData.g?.lead === gMyUid;
function codePickHtml() {
  return `<div class="gtitle" style="margin-top:10px;font-size:13px">${L('Código del gremio', 'Guild code')}</div><div class="gcodes">` + CODES.map(c =>
    `<button data-c="${c.id}" class="${gNew.code === c.id ? 'on' : ''}" style="--cc:${c.col}"><i>${c.icon}</i><b>${esc(L(...c.name))}</b><small>${esc(L(...c.perk))}</small></button>`).join('') + `</div>` +
    `<button class="gcodechip gread" id="gcoderead" style="--cc:#ffe9a8">📜 ${L('Leer el código elegido', 'Read the chosen code')}</button>`;
}
function bindCodePick() {
  document.getElementById('gcoderead')?.addEventListener('click', () => showCodeScroll(gNew.code));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gcodes button').forEach(b => b.addEventListener('click', () => {
    gNew.code = b.dataset.c!; sfx.click();
    b.parentElement!.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  }));
}
/** El Código del Farero: se lee y se jura (una vez) antes de entrar o fundar un gremio; también se lee desde el Perfil. */
let oathThen: (() => void) | null = null;
function showOath(then?: () => void) {
  oathThen = then || null;
  const sworn = !!save.oath, ov = $('oath');
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  oathArt();
  const date = sworn ? new Date(save.oath!).toLocaleDateString(lang === 'en' ? 'en-US' : 'es', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  $('oathbody').innerHTML = `<div class="oroll"><i class="otop"></i><div class="omid"><div class="otext">` +
    `<div class="otitle">${L('El Código del Farero', "The Keeper's Code")}</div>` +
    `<div class="orule"><i></i><b>✦</b><i></i></div>` +
    `<p class="ointro">${L('Quien cuida un faro cuida a los demás. Estas son las reglas de todos los fareros:', 'Whoever keeps a lighthouse looks after others. These are the rules of every keeper:')}</p>` +
    `<ol class="oarts">` + OATH.map((a, i) => `<li><em>${ROM[i]}</em><div><b>${esc(L(a.es[0], a.en[0]))}</b><span>${esc(L(a.es[1], a.en[1]))}</span></div></li>`).join('') + `</ol>` +
    `<div class="osign"><div class="oname"><span>${esc(save.name || L('Farero', 'Keeper'))}</span><small>${sworn ? L('Juró el ', 'Sworn on ') + esc(date) : L('Firma del farero', "Keeper's signature")}</small></div>` +
    `<div class="oseal${sworn ? ' on' : ''}" id="oseal"><i>⚓</i></div></div>` +
    `</div></div><i class="obot"></i></div>` +
    `<div class="obtns">` + (sworn ? `<button class="big" id="oathok">${L('CERRAR', 'CLOSE')}</button>`
      : `<button class="big" id="oathok">${L('JURO CUMPLIRLO', 'I SWEAR TO KEEP IT')}</button><button class="olater" id="oathno">${L('Ahora no', 'Not now')}</button>`) + `</div>`;
  ov.classList.add('on'); sfx.click();
  const close = () => { ov.classList.remove('on'); const f = oathThen; oathThen = null; f?.(); };
  $('oathok').addEventListener('click', () => {
    if (save.oath) { close(); return; }
    // El sello de cera cae sobre el pergamino y se cierra solo
    save.oath = Date.now(); persist(save); sfx.bossdown(); vibrate(60);
    $('oseal').classList.add('on', 'stamp');
    const nm = document.querySelector<HTMLElement>('#oath .oname small'); if (nm) nm.textContent = L('Juró hoy', 'Sworn today');
    ($('oathok') as HTMLButtonElement).disabled = true; document.getElementById('oathno')?.remove();
    guildEvent('oath'); guildSync(); achievements();
    setTimeout(() => { close(); toast(L('¡Juraste el Código del Farero!', "You swore the Keeper's Code!"), L('Ya puedes unirte a un gremio', 'You can now join a guild')); }, 1100);
  });
  document.getElementById('oathno')?.addEventListener('click', () => { ov.classList.remove('on'); oathThen = null; sfx.click(); });
}
/** Pone el pergamino pintado (si está) en el overlay del Código. */
function oathArt() {
  const ov = $('oath'), art = UI_ART['pergamino-arriba'] && UI_ART['pergamino-centro'] && UI_ART['pergamino-abajo'];
  ov.classList.toggle('art', !!art);
  if (art) { ov.style.setProperty('--ptop', `url(${UI_ART['pergamino-arriba']})`); ov.style.setProperty('--pmid', `url(${UI_ART['pergamino-centro']})`); ov.style.setProperty('--pbot', `url(${UI_ART['pergamino-abajo']})`); }
}
/** El código de un gremio en su pergamino: artículos, beneficio y sello del gremio. */
function showCodeScroll(id: string, guildName?: string, emb?: string) {
  const c = codeOf(id), ov = $('oath');
  const ROM = ['I', 'II', 'III'];
  const intro: Record<string, [string, string]> = {
    farero: ['Los fareros de este gremio cuidan la luz y a sus compañeros.', 'The keepers of this guild look after the light and each other.'],
    pirata: ['Por este código navegan los piratas de este gremio. Lo que se gana, se reparte.', 'The pirates of this guild sail by this code. What is won is shared.'],
    corsario: ['Con esta carta navegan los corsarios del gremio: honor, misión y el cofre completo.', "The guild's privateers sail under this charter: honor, mission and a full chest."],
    cazador: ['Los cazadores de este gremio juraron no dejar en pie a ninguna bestia.', "This guild's hunters swore to leave no beast standing."],
  };
  oathArt();
  $('oathbody').innerHTML = `<div class="oroll"><i class="otop"></i><div class="omid"><div class="otext" style="--cc:${c.col}">` +
    `<div class="okicker">${guildName ? esc(guildName) : L('Código de gremio', 'Guild code')}</div>` +
    `<div class="otitle">${esc(L(...c.name))}</div>` +
    `<div class="orule"><i></i><b>${c.icon}</b><i></i></div>` +
    `<p class="ointro">${esc(L(...(intro[c.id] || intro.farero)))}</p>` +
    `<ol class="oarts">` + c.rules.map((r, i) => `<li><em>${ROM[i]}</em><div><b>${esc(L(...r))}</b></div></li>`).join('') + `</ol>` +
    `<div class="operk"><small>${L('Beneficio del código', 'Code perk')}</small><b>${esc(L(...c.perk))}</b></div>` +
    `<div class="osign"><div class="oname"><span>${guildName ? esc(guildName) : esc(L(...c.name))}</span><small>${guildName ? L('Sello del gremio', 'Guild seal') : L('Elígelo al fundar tu gremio', 'Pick it when you found your guild')}</small></div>` +
    `<div class="oseal on gseal" style="--sc:${c.col}">${emb ? gemHtml(emb, 40) : `<i>${c.icon}</i>`}</div></div>` +
    `</div></div><i class="obot"></i></div>` +
    `<div class="obtns"><button class="big" id="oathok">${L('CERRAR', 'CLOSE')}</button></div>`;
  ov.classList.add('on'); sfx.click(); iconize($('oathbody'));
  $('oathok').addEventListener('click', () => { ov.classList.remove('on'); sfx.click(); });
}
/** Panel del líder: cambiar emblema y lema. */
function guildEditHtml() {
  return `<div class="gedpanel"><div class="gtitle">${L('Editar gremio', 'Edit guild')}</div>` +
    `<div class="gembs">${EMBLEMS.map(e => `<button data-e="${e.id}" class="${gNew.emb === e.id ? 'on' : ''}">${gemHtml(e.id, 40)}</button>`).join('')}</div>` +
    `<div class="gmottos">${MOTTOS.map(m => `<button data-m="${m.id}" class="${gNew.motto === m.id ? 'on' : ''}">${esc(L(m.es, m.en))}</button>`).join('')}</div>` +
    codePickHtml() +
    `<div class="grow" style="margin-top:10px"><button class="big sec" id="gedno" style="flex:1!important;width:auto!important">${L('CANCELAR', 'CANCEL')}</button><button class="big" id="gedok" style="flex:1!important;width:auto!important">${L('GUARDAR', 'SAVE')}</button></div></div>`;
}
function bindGuildEdit() {
  document.querySelectorAll<HTMLButtonElement>('#gbody .gedpanel .gembs button').forEach(b => b.addEventListener('click', () => {
    gNew.emb = b.dataset.e!; sfx.click();
    document.querySelectorAll('#gbody .gedpanel .gembs button').forEach(x => x.classList.toggle('on', x === b));
  }));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gedpanel .gmottos button').forEach(b => b.addEventListener('click', () => {
    gNew.motto = b.dataset.m!; sfx.click();
    document.querySelectorAll('#gbody .gedpanel .gmottos button').forEach(x => x.classList.toggle('on', x === b));
  }));
  bindCodePick();
  $('gedno').addEventListener('click', () => { gEdit = false; sfx.click(); buildGuild(); });
  $('gedok').addEventListener('click', async () => {
    const gs = save.guild, g = gData.g;
    if (!gs || !g || gBusy) return;
    const patch: { emb?: string; motto?: string; code?: string } = {};
    if (gNew.emb !== gs.emb) patch.emb = gNew.emb;
    if (gNew.motto !== g.motto) patch.motto = gNew.motto;
    if (gNew.code !== g.code) patch.code = gNew.code;
    if (!patch.emb && !patch.motto && !patch.code) { gEdit = false; buildGuild(); return; }
    gBusy = true;
    try {
      await editGuild(gs.gid, patch);
      post(gs.gid, gMe(), 'e', patch.code ? 'code:' + patch.code : 'edit').catch(() => {});
      gEdit = false; sfx.buy(); toast(L('Gremio actualizado', 'Guild updated'), '');
      guildBtnUI(); await guildRefresh();
    } catch (e) { gFail(e); }
    gBusy = false;
  });
}
let gPoll = 0, gNew = { emb: 'faro', motto: 'juntos', code: 'farero' }, gBrowse: Guild[] = [], gBusy = false, gLeaveAsk = 0;
const gBody = () => $('gbody');
function gFail(e?: unknown) { void e; toast(L('Sin conexión', 'No connection'), L('Los gremios necesitan internet. Inténtalo otra vez.', 'Guilds need internet. Try again.')); }

async function openGuild() {
  open('guild');
  if (!guildOnline()) { gBody().innerHTML = `<div class="gcard gempty">${L('Los gremios necesitan el ranking online.', 'Guilds need the online leaderboard.')}</div>`; return; }
  gBody().innerHTML = `<div class="gcard gempty">${t('Cargando…')}</div>`;
  try {
    // ¿Sigo en el gremio? (pudo cambiar desde otro dispositivo o se borró)
    let mm = await myMember();
    if (mm && await amKicked(mm.gid)) {
      await dropMe().catch(() => {}); mm = null;
      toast(L('Ya no estás en el gremio', 'You are no longer in the guild'), L('El líder te sacó. Puedes unirte a otro.', 'The leader removed you. You can join another one.'));
    }
    if (mm && (!save.guild || save.guild.gid !== mm.gid)) {
      const g = await getGuild(mm.gid);
      if (g) { save.guild = { ...freshGuild(g.id, g.name, g.emb), wk: mm.wk, pts: mm.pts, tot: mm.tot }; persist(save); }
    } else if (!mm && save.guild) { save.guild = null; persist(save); }
    if (save.guild) await guildRefresh(true); else await guildBrowse();
  } catch (e) { gFail(e); buildGuild(); }
}
async function guildRefresh(gifts = false) {
  const gs = save.guild;
  if (!gs) return;
  if (!gMyUid) gMyUid = await myUid().catch(() => '');
  await guildSync(); // primero sube mis puntos pendientes, para que la lista y el cofre ya los cuenten
  const [g, mem, msgs] = await Promise.all([getGuild(gs.gid), members(gs.gid), chat(gs.gid)]);
  if (!g) { save.guild = null; persist(save); toast(L('El gremio ya no existe', 'The guild no longer exists'), ''); await guildBrowse(); return; }
  gs.name = g.name; gs.emb = g.emb; gs.code = g.code; gs.lv = guildLevel(g.xp).lv;
  gData = { g, mem, msgs, at: Date.now() };
  if (msgs.length) gs.lastChat = Math.max(gs.lastChat, msgs[msgs.length - 1].ts);
  rollWeek(gs);
  if (gifts) {
    const got = await takeGifts(gs.gid).catch(() => [] as Awaited<ReturnType<typeof takeGifts>>);
    if (got.length) {
      const v = got.reduce((s, x) => s + x.v, 0);
      save.coral += v; sfx.coin();
      toast(L(`🎁 ${got.length} regalo${got.length > 1 ? 's' : ''} del gremio`, `🎁 ${got.length} guild gift${got.length > 1 ? 's' : ''}`), `+${v} ◆ · ${[...new Set(got.map(x => x.name))].slice(0, 3).join(', ')}`);
    }
  }
  persist(save);
  buildGuild();
}
async function guildBrowse() {
  gBrowse = await topGuilds(30).catch(() => []);
  buildGuild();
}

function buildGuild() {
  const gs = save.guild, box = gBody();
  clearInterval(gPoll);
  if (!gs) { box.innerHTML = guildNoneHtml(); bindGuildNone(); iconize(box); return; }
  const g = gData.g, xp = g?.xp || 0, gl = guildLevel(xp), code = g?.code || gs.code || 'farero', pk = guildPerks(gl.lv, code), nx = guildPerks(gl.lv + 1, code), cd = codeOf(code);
  const wpts = weekPoints(gData.mem), ready = tiersReady(gs, wpts);
  let h = `<div class="gcard"><div class="ghead">${gemHtml(gs.emb, 64)}<div style="flex:1;min-width:0"><div class="gn">${esc(gs.name)}</div>` +
    (g?.motto ? `<div class="gm">«${esc(mottoTx(g.motto))}»</div>` : '') +
    `<button class="gcodechip" id="gcodechip" style="--cc:${cd.col}">📜 ${cd.icon} ${esc(L(...cd.name))}</button>` +
    `<button class="gcode" id="gcopy" title="${L('Copiar código', 'Copy code')}">${L('CÓDIGO', 'CODE')} ${esc(gs.gid)} ⧉</button></div>` +
    (iLead() ? `<button class="gedit" id="gedit" title="${L('Editar gremio', 'Edit guild')}">✎</button>` : '') + `</div>` +
    (gEdit && iLead() ? guildEditHtml() : '') +
    `<div class="glv">${L('Nv', 'Lv')} ${gl.lv}<div class="bar"><i style="width:${gl.max ? 100 : Math.round(gl.rest / gl.need * 100)}%"></i></div>${gl.max ? 'MAX' : `${num(gl.rest)}/${num(gl.need)}`}</div>` +
    `<div class="gperks"><span>+${Math.round(pk.coral * 100)}% ${L('coral', 'coral')}</span>${pk.xp ? `<span>+${Math.round(pk.xp * 100)}% XP</span>` : ''}${pk.chest ? `<span>${L('Cofre', 'Chest')} +${Math.round(pk.chest * 100)}%</span>` : ''}${pk.pts > 1 ? `<span>${L('Puntos', 'Points')} +${Math.round((pk.pts - 1) * 100)}%</span>` : ''}<span>🎁 ${pk.gift} ◆</span>` +
    (gl.max ? '' : `<span class="next">${L('Nv', 'Lv')} ${gl.lv + 1}: ${nx.xp > pk.xp && !pk.xp ? `+${Math.round(nx.xp * 100)}% XP` : nx.chest > pk.chest && !pk.chest ? L('cofre +10%', 'chest +10%') : `+${Math.round(nx.coral * 100)}% ${L('coral', 'coral')}`}</span>`) + `</div></div>`;
  h += `<div class="seg gtabs" id="gtabs"><button data-t="chat" class="${gTab === 'chat' ? 'on' : ''}">${L('CHAT', 'CHAT')}</button><button data-t="mem" class="${gTab === 'mem' ? 'on' : ''}">${L('MIEMBROS', 'MEMBERS')} ${gData.mem.length}/${GUILD_MAX}</button><button data-t="week" class="${gTab === 'week' ? 'on' : ''}">${L('COFRE', 'CHEST')}${ready.length ? ' •' : ''}</button></div>`;
  if (gTab === 'chat') h += guildChatHtml();
  else if (gTab === 'mem') h += guildMemHtml();
  else h += guildWeekHtml(wpts, gl.lv);
  box.innerHTML = h;
  $('gcopy').addEventListener('click', () => {
    navigator.clipboard?.writeText(gs.gid).catch(() => {});
    toast(L('Código copiado', 'Code copied'), L(`Compártelo: ${gs.gid}`, `Share it: ${gs.gid}`));
  });
  $('gcodechip').addEventListener('click', () => showCodeScroll(code, gs.name, gs.emb));
  document.getElementById('gedit')?.addEventListener('click', () => { gEdit = !gEdit; if (gEdit) gNew = { emb: gs.emb, motto: gData.g?.motto || 'juntos', code: gData.g?.code || 'farero' }; sfx.click(); buildGuild(); });
  if (gEdit && iLead()) bindGuildEdit();
  box.querySelectorAll<HTMLButtonElement>('#gtabs button').forEach(b => b.addEventListener('click', () => { gTab = b.dataset.t as typeof gTab; gPick = ''; gRep = null; sfx.click(); buildGuild(); }));
  bindReport();
  if (gTab === 'chat') bindGuildChat();
  else if (gTab === 'mem') bindGuildMem();
  else bindGuildWeek(wpts, gl.lv);
  iconize(box);
  // Mientras el chat está abierto se actualiza solo
  if (gTab === 'chat') gPoll = window.setInterval(async () => {
    if (!$('guild').classList.contains('on') || !save.guild || gTab !== 'chat') { clearInterval(gPoll); return; }
    try {
      const msgs = await chat(save.guild.gid);
      if (msgs.length && msgs[msgs.length - 1].id !== gData.msgs[gData.msgs.length - 1]?.id) { gData.msgs = msgs; save.guild.lastChat = msgs[msgs.length - 1].ts; persist(save); paintChat(); }
    } catch { /* sigue */ }
  }, 12000);
}
function guildChatHtml() {
  let h = reportHtml() + `<div class="gchat" id="gchat"></div><div class="gsend"><button class="big sec" id="gpf">💬 ${L('FRASES', 'PHRASES')}</button><button class="big sec" id="gps">😀 STICKERS</button></div>`;
  if (gPick === 'f') h += `<div class="gpick" id="gpick">${PHRASES.map(p => `<button data-v="${p.id}">${esc(L(p.es, p.en))}</button>`).join('')}</div>`;
  if (gPick === 's') h += `<div class="gpick stk" id="gpick">${STICKERS.map(s => { const a = COMM_ART['sticker-' + s.id]; return `<button data-v="${s.id}" ${a ? `style="background-image:url(${a})"` : ''}>${a ? '' : s.icon}</button>`; }).join('')}</div>`;
  return h;
}
let gMyUid = '';
function paintChat() {
  const el = document.getElementById('gchat');
  if (!el) return;
  const hid = save.hidden || [], ms = gData.msgs.filter(m => m.k === 'e' || !hid.includes(m.uid));
  el.innerHTML = ms.length ? ms.map(m => {
    if (m.k === 'e') { const tx = eventTx(m.name, m.v); return tx ? `<div class="gev">${tx}</div>` : ''; }
    const mine = m.uid === gMyUid;
    const body = m.k === 's' ? stickerHtml(m.v) : `<div class="bub">${mine ? '' : `<small>${esc(m.name)}</small>`}${esc(phraseTx(m.v))}</div>`;
    return `<div class="gmsg${mine ? ' me' : ''}"${mine ? '' : ` data-u="${esc(m.uid)}" data-n="${esc(m.name)}"`}>${avatarHtml(m.av, m.fr, 30)}${m.k === 's' && !mine ? `<div><small style="font-size:10px;color:#b9a3e8;font-weight:900">${esc(m.name)}</small>${body}</div>` : body}</div>`;
  }).join('') : `<div class="gempty">${L('Aún no hay mensajes. ¡Saluda a tu gremio!', 'No messages yet. Say hi to your guild!')}</div>`;
  el.scrollTop = el.scrollHeight;
  el.querySelectorAll<HTMLElement>('.gmsg[data-u]').forEach(m => m.querySelector('.pav')?.addEventListener('click', () => { gRep = { u: m.dataset.u!, n: m.dataset.n || '?' }; sfx.click(); buildGuild(); }));
}
function bindGuildChat() {
  myUid().then(u => { gMyUid = u; paintChat(); }).catch(() => paintChat());
  paintChat();
  $('gpf').addEventListener('click', () => { gPick = gPick === 'f' ? '' : 'f'; sfx.click(); buildGuild(); });
  $('gps').addEventListener('click', () => { gPick = gPick === 's' ? '' : 's'; sfx.click(); buildGuild(); });
  document.querySelectorAll<HTMLButtonElement>('#gpick button').forEach(b => b.addEventListener('click', async () => {
    const gs = save.guild;
    if (!gs || gBusy) return;
    gBusy = true; sfx.click();
    const k = gPick === 's' ? 's' : 'f';
    try {
      await post(gs.gid, gMe(), k, b.dataset.v!);
      gData.msgs = await chat(gs.gid); gPick = ''; buildGuild();
    } catch (e) { gFail(e); }
    gBusy = false;
  }));
}
function guildMemHtml() {
  const gs = save.guild!, wk = weekId(), lead = gData.g?.lead || '', gaveToday = gs.giftDay === today();
  const list = [...gData.mem].sort((a, b) => (b.wk === wk ? b.pts : 0) - (a.wk === wk ? a.pts : 0) || b.tot - a.tot);
  let h = reportHtml() + `<div style="display:flex;flex-direction:column;gap:6px">` + list.map(m => {
    const me = m.id === gMyUid;
    return `<div class="gmem${me ? ' me' : ''}">${avatarHtml(m.av, m.fr, 40)}<div class="mi"><b>${m.id === lead ? '👑 ' : ''}${sdBadge(m.sd, 16)}${esc(m.name)}${me ? L(' (tú)', ' (you)') : ''}${m.oath ? ' <i class="goath" title="' + L('Juró el Código del Farero', "Swore the Keeper's Code") + '">📜</i>' : ''}</b><small>${L('Nv', 'Lv')} ${m.lv} · ${agoTx(m.seen)}</small></div>` +
      `<div class="mp">${m.wk === wk ? m.pts : 0}<small>${L('esta semana', 'this week')}</small></div>` +
      (me ? '' : `<button class="gift" data-u="${esc(m.id)}" data-n="${esc(m.name)}" ${gaveToday ? 'disabled' : ''} title="${L('Mandar regalo', 'Send gift')}">🎁</button>`) +
      (me ? '' : `<button class="grepbtn" data-u="${esc(m.id)}" data-n="${esc(m.name)}" title="${L('Reportar', 'Report')}">⚑</button>`) +
      (!me && iLead() ? `<button class="gkick${gKickAsk.u === m.id && gKickAsk.t > Date.now() ? ' ask' : ''}" data-u="${esc(m.id)}" data-n="${esc(m.name)}" title="${L('Sacar del gremio', 'Remove from guild')}">${gKickAsk.u === m.id && gKickAsk.t > Date.now() ? L('¿SACAR?', 'REMOVE?') : '✕'}</button>` : '') + `</div>`;
  }).join('') + `</div>`;
  h += `<small style="color:var(--txt2);text-align:center">${gaveToday ? L('Ya mandaste tu regalo de hoy. Mañana puedes otro.', 'You sent your gift today. Another one tomorrow.') : L('Puedes mandar 1 regalo de coral al día a un compañero.', 'You can send 1 coral gift a day to a guildmate.')}</small>`;
  h += `<button class="big sec gleave" id="gleave">${gLeaveAsk > Date.now() ? L('¿SEGURO? TOCA OTRA VEZ PARA SALIR', 'SURE? TAP AGAIN TO LEAVE') : L('SALIR DEL GREMIO', 'LEAVE GUILD')}</button>`;
  return h;
}
function bindGuildMem() {
  if (!gMyUid) myUid().then(u => { gMyUid = u; buildGuild(); }).catch(() => {});
  document.querySelectorAll<HTMLButtonElement>('#gbody .gift').forEach(b => b.addEventListener('click', async () => {
    const gs = save.guild;
    if (!gs || gBusy || gs.giftDay === today()) return;
    gBusy = true;
    try {
      await sendGift(gs.gid, b.dataset.u!, gMe(), guildPerks(gs.lv, gs.code).gift);
      gs.giftDay = today(); save.giftsSent = (save.giftsSent || 0) + 1; persist(save); sfx.buy(); achievements();
      post(gs.gid, gMe(), 'e', 'gift:' + (b.dataset.n || '').slice(0, 16)).catch(() => {});
      toast(L('🎁 Regalo enviado', '🎁 Gift sent'), b.dataset.n || '');
      buildGuild();
    } catch (e) { gFail(e); }
    gBusy = false;
  }));
  document.querySelectorAll<HTMLButtonElement>('#gbody .grepbtn').forEach(b => b.addEventListener('click', () => { gRep = { u: b.dataset.u!, n: b.dataset.n || '?' }; sfx.click(); buildGuild(); }));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gkick').forEach(b => b.addEventListener('click', async () => {
    const gs = save.guild, u = b.dataset.u!;
    if (!gs || gBusy || !iLead()) return;
    if (gKickAsk.u !== u || gKickAsk.t < Date.now()) { gKickAsk = { u, t: Date.now() + 3000 }; sfx.click(); buildGuild(); return; }
    gBusy = true;
    try {
      await kickMember(gs.gid, u, b.dataset.n || '', gMe());
      gKickAsk = { u: '', t: 0 }; toast(L('Miembro fuera del gremio', 'Member removed'), b.dataset.n || '');
      await guildRefresh();
    } catch (e) { gFail(e); }
    gBusy = false;
  }));
  $('gleave').addEventListener('click', async () => {
    if (gLeaveAsk < Date.now()) { gLeaveAsk = Date.now() + 3000; sfx.click(); buildGuild(); return; }
    const gs = save.guild;
    if (!gs || gBusy) return;
    gBusy = true;
    try { await leaveGuild(gs, gMe()); save.guild = null; persist(save); gLeaveAsk = 0; toast(L('Saliste del gremio', 'You left the guild'), ''); guildBtnUI(); await guildBrowse(); }
    catch (e) { gFail(e); }
    gBusy = false;
  });
}
function guildWeekHtml(wpts: number, lv: number) {
  const gs = save.guild!, got = gs.claimed.wk === weekId() ? gs.claimed.tiers : [], max = WEEK_TIERS[WEEK_TIERS.length - 1].pts, k = 1 + guildPerks(lv).chest;
  const myPts = gs.wk === weekId() ? gs.pts : 0;
  let h = `<div class="gcard gweek"><div class="gtitle">${L('Cofre semanal del gremio', 'Weekly guild chest')}</div>` +
    `<small style="color:var(--txt2);font-weight:800">${L(`Todos suman jugando · termina en ${fmtLeft(msToNewWeek())}`, `Everyone adds by playing · ends in ${fmtLeft(msToNewWeek())}`)}</small>` +
    `<div class="wbar"><i style="width:${Math.min(100, wpts / max * 100)}%"></i>` +
    WEEK_TIERS.map(t => `<em class="${wpts >= t.pts ? 'ok' : ''}" style="left:${t.pts / max * 100}%">🎁<small>${t.pts}</small></em>`).join('') + `</div>` +
    `<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;color:#e9d5ff"><span>${L('Gremio', 'Guild')}: ${num(wpts)} ${L('puntos', 'pts')}</span><span>${L('Tú', 'You')}: ${num(myPts)}</span></div>`;
  WEEK_TIERS.forEach((t, i) => {
    const done = got.includes(i), ok = wpts >= t.pts;
    h += `<div class="gtier${done ? ' done' : ''}"><span style="font-size:22px">🎁</span><div class="tx"><b>${L('Parte', 'Part')} ${i + 1}</b> · ${t.pts} ${L('puntos', 'pts')}<br>+${Math.round(t.coral * k)} ◆ · +${t.frag} ✦</div>` +
      (done ? `<span style="font-weight:900;color:#a7f3d0">✓</span>` : `<button class="${ok ? 'big' : 'big sec'}" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? L('RECLAMAR', 'CLAIM') : '🔒'}</button>`) + `</div>`;
  });
  h += `<small style="display:block;margin-top:8px;color:var(--txt2)">${L('Cada partida suma tus oleadas (+5 si ganas). Cada miembro reclama su propio cofre.', 'Each run adds your waves (+5 if you win). Each member claims their own chest.')}</small></div>`;
  return h;
}
function bindGuildWeek(wpts: number, lv: number) {
  document.querySelectorAll<HTMLButtonElement>('#gbody .gtier button[data-i]').forEach(b => b.addEventListener('click', () => {
    const gs = save.guild, i = Number(b.dataset.i);
    if (!gs || !tiersReady(gs, wpts).includes(i)) return;
    const t = WEEK_TIERS[i], k = 1 + guildPerks(lv).chest, coral = Math.round(t.coral * k);
    save.coral += coral;
    const gg = save.gear = save.gear || freshGear(); gg.frag = (gg.frag || 0) + t.frag;
    gs.claimed.tiers.push(i); persist(save); sfx.bossdown(); vibrate(40);
    toast(L('¡Cofre del gremio!', 'Guild chest!'), `+${coral} ◆ · +${t.frag} ✦`);
    buildGuild(); guildBtnUI();
  }));
}
function guildNoneHtml() {
  const canPay = save.coral >= GUILD_COST;
  let h = `<div class="gcard"><div class="gtitle">${L('Únete a un gremio', 'Join a guild')}</div><small style="color:var(--txt2);font-weight:700">${L('Juntos ganan más: coral y experiencia extra, un cofre cada semana, regalos entre compañeros y un chat con frases y stickers.', 'Together you earn more: extra coral and XP, a chest every week, gifts between guildmates and a chat with phrases and stickers.')}</small>` +
    `<button class="gcodechip" id="goathlink" style="--cc:#ffe9a8;margin-top:8px">📜 ${L('El Código del Farero', "The Keeper's Code")}${save.oath ? ' ✓' : ''}</button>` +
    `<div class="grow" style="margin-top:10px"><input id="gcodein" maxlength="6" placeholder="${L('CÓDIGO', 'CODE')}" autocomplete="off" autocapitalize="characters"><button class="big" id="gjoincode">${L('UNIRME', 'JOIN')}</button></div></div>`;
  h += `<div class="gcard"><div class="gtitle">${L('Fundar un gremio', 'Found a guild')}</div>` +
    `<div class="grow" style="margin-top:8px"><input id="gname" maxlength="18" placeholder="${L('Nombre del gremio', 'Guild name')}" style="letter-spacing:0"></div>` +
    `<div class="gembs">${EMBLEMS.map(e => `<button data-e="${e.id}" class="${gNew.emb === e.id ? 'on' : ''}">${gemHtml(e.id, 48)}</button>`).join('')}</div>` +
    `<div class="gmottos">${MOTTOS.map(m => `<button data-m="${m.id}" class="${gNew.motto === m.id ? 'on' : ''}">${esc(L(m.es, m.en))}</button>`).join('')}</div>` +
    codePickHtml() +
    `<button class="big" id="gcreate" style="margin-top:10px;width:100%" ${canPay ? '' : 'disabled'}>${L('FUNDAR', 'FOUND')} · ${GUILD_COST} ◆</button>` +
    (canPay ? '' : `<small style="display:block;text-align:center;color:var(--txt2);margin-top:4px">${L(`Necesitas ${GUILD_COST} de coral`, `You need ${GUILD_COST} coral`)}</small>`) + `</div>`;
  h += `<div class="gcard glist"><div class="gtitle">${L('Mejores gremios', 'Top guilds')}</div>` +
    (gBrowse.length ? gBrowse.map((g, i) => `<div class="gl"><b style="width:22px;flex:none;text-align:center;color:#e9d5ff">${i + 1}</b>${gemHtml(g.emb, 40)}<div class="mi"><b>${esc(g.name)}</b><small>${L('Nv', 'Lv')} ${guildLevel(g.xp).lv} · ${Math.max(1, g.n)}/${GUILD_MAX} · ${esc(mottoTx(g.motto))}</small></div>` +
      (g.n >= GUILD_MAX ? `<small>${L('LLENO', 'FULL')}</small>` : `<button class="big" data-g="${esc(g.id)}">${L('UNIRME', 'JOIN')}</button>`) + `</div>`).join('')
      : `<div class="gempty" style="padding:10px">${L('Todavía no hay gremios. ¡Funda el primero!', 'No guilds yet. Found the first one!')}</div>`) + `</div>`;
  return h;
}
async function gJoin(gid: string) {
  if (gBusy) return;
  if (!save.oath) { showOath(() => gJoin(gid)); return; }
  gid = gid.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (gid.length !== 6) { toast(L('Código inválido', 'Invalid code'), L('Son 6 letras y números', '6 letters and numbers')); return; }
  gBusy = true;
  try {
    const r = await joinGuild(gid, gMe());
    if (r === 'none') toast(L('No existe ese gremio', 'No guild with that code'), gid);
    else if (r === 'kicked') toast(L('No puedes volver a ese gremio', "You can't rejoin that guild"), L('El líder te sacó', 'The leader removed you'));
    else if (r === 'full') toast(L('Ese gremio está lleno', 'That guild is full'), `${GUILD_MAX}/${GUILD_MAX}`);
    else { save.guild = r; persist(save); sfx.bossdown(); toast(L('¡Bienvenido al gremio!', 'Welcome to the guild!'), r.name); gTab = 'chat'; guildBtnUI(); await guildRefresh(); }
  } catch (e) { gFail(e); }
  gBusy = false;
}
function bindGuildNone() {
  bindCodePick();
  $('goathlink').addEventListener('click', () => showOath());
  $('gjoincode').addEventListener('click', () => gJoin($<HTMLInputElement>('gcodein').value));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gl button[data-g]').forEach(b => b.addEventListener('click', () => gJoin(b.dataset.g!)));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gembs button').forEach(b => b.addEventListener('click', () => {
    gNew.emb = b.dataset.e!; sfx.click();
    document.querySelectorAll('#gbody .gembs button').forEach(x => x.classList.toggle('on', x === b));
  }));
  document.querySelectorAll<HTMLButtonElement>('#gbody .gmottos button').forEach(b => b.addEventListener('click', () => {
    gNew.motto = b.dataset.m!; sfx.click();
    document.querySelectorAll('#gbody .gmottos button').forEach(x => x.classList.toggle('on', x === b));
  }));
  $('gcreate').addEventListener('click', async () => {
    const name = cleanGuildName($<HTMLInputElement>('gname').value);
    if (name.length < 3) { toast(L('Ponle nombre al gremio', 'Name your guild'), L('Mínimo 3 letras', 'At least 3 letters')); return; }
    if (save.coral < GUILD_COST || gBusy) return;
    gBusy = true;
    try {
      if (!save.oath) { gBusy = false; showOath(() => $('gcreate').click()); return; }
      const gs = await createGuild(name, gNew.emb, gNew.motto, gNew.code, gMe());
      save.coral -= GUILD_COST; save.guild = gs; persist(save); sfx.bossdown(); vibrate(60);
      toast(L('¡Gremio fundado!', 'Guild founded!'), L(`Código ${gs.gid}: compártelo con tus amigos`, `Code ${gs.gid}: share it with friends`));
      gTab = 'chat'; guildBtnUI(); await guildRefresh();
    } catch (e) { gFail(e); }
    gBusy = false;
  });
}
/** Botón flotante del menú: emblema de mi gremio y un número rojo si hay algo para mí (cofre, chat nuevo). */
let gBtnAt = 0;
function guildBtnUI() {
  requestAnimationFrame(placeFloat);
  const b = $('guildbtn'), gem = b.querySelector<HTMLElement>('.gem')!, gs = save.guild;
  const e = EMBLEMS.find(x => x.id === (gs?.emb || 'faro'))!, art = COMM_ART['gremio-' + e.id];
  gem.style.backgroundImage = art ? `url(${art})` : '';
  gem.textContent = art ? '' : e.icon;
  gem.classList.toggle('none', !gs);
  b.querySelector('b')!.textContent = gs ? gs.name : t('GREMIO');
  let n = 0;
  if (gs && gData.g && gData.g.id === gs.gid) {
    n += tiersReady(gs, weekPoints(gData.mem)).length;
    if (gData.msgs.some(m => m.ts > gs.lastChat)) n++;
  }
  b.classList.toggle('dot', n > 0); b.dataset.n = n ? String(n) : '';
  // Cada tanto mira si hay novedades (cofre, chat) sin abrir la pantalla
  if (gs && guildOnline() && Date.now() - gBtnAt > 90000) {
    gBtnAt = Date.now();
    if (!gMyUid) myUid().then(u => { gMyUid = u; }).catch(() => {});
    Promise.all([getGuild(gs.gid), members(gs.gid), chat(gs.gid, 10)]).then(([g, mem, msgs]) => {
      if (!g || save.guild !== gs) return;
      // Si ya no salgo en la lista, quizá me expulsaron: lo confirmo y dejo el gremio en este dispositivo
      if (gMyUid && !mem.some(m => m.id === gMyUid)) amKicked(gs.gid).then(k => {
        if (!k || save.guild !== gs) return;
        dropMe().catch(() => {}); save.guild = null; persist(save); guildBtnUI();
        toast(L('Ya no estás en el gremio', 'You are no longer in the guild'), L('El líder te sacó. Puedes unirte a otro.', 'The leader removed you. You can join another one.'));
      }).catch(() => {});
      gs.lv = guildLevel(g.xp).lv; gs.code = g.code;
      gData = { g, mem, msgs: gData.g?.id === g.id && gData.msgs.length > msgs.length ? gData.msgs : msgs, at: Date.now() };
      persist(save); guildBtnUI();
    }).catch(() => {});
    guildSync();
  }
}
$('guildbtn').addEventListener('click', () => { gTab = save.guild && tiersReady(save.guild, weekPoints(gData.mem)).length ? 'week' : 'chat'; gPick = ''; openGuild(); });
/* ---------- Bandos (5 dic): Liga de Mercaderes y Hermandad Pirata; La Guerra de las Mareas (docs/bandos-diseno.md) ---------- */
function side(): SideSave { if (!save.side) save.side = freshSide(); return save.side; }
const sideName = (id: SideId) => L(...SIDES[id].name);
const rankName = (id: SideId, r: number) => L(...SIDES[id].ranks[Math.max(0, Math.min(4, r))]);
/** Código corto de bando y rango para mostrar junto al nombre: 'm3' = Liga, rango 3. */
function sdCode() { const s = side(); return s.id ? (s.id === 'mercader' ? 'm' : 'p') + (rankOf(s.rep[s.id]).r + 1) : ''; }
/** Insignia de rango (pintura `rango-<m|p><n>` si existe; si no, el emoji del bando en su color). */
function sdBadge(sd: string, size = 18) {
  if (!/^[mp][1-5]$/.test(sd || '')) return '';
  const id: SideId = sd[0] === 'm' ? 'mercader' : 'pirata', r = Number(sd[1]) - 1, D = SIDES[id], art = FACTION_ART['rango-' + sd];
  const tip = esc(sideName(id) + ' · ' + rankName(id, r));
  return art ? `<img class="sdb" src="${art}" alt="" title="${tip}" style="width:${size}px;height:${size}px">`
    : `<i class="sdb" title="${tip}" style="--sc:${D.col};font-size:${Math.round(size * 0.62)}px">${D.icon}<b>${r + 1}</b></i>`;
}
function sideEmblem(id: SideId | null, size: number) {
  if (!id) return `<span class="sdem" style="--s:${size}px">⚔️</span>`;
  const art = FACTION_ART['bando-' + id], D = SIDES[id];
  return `<span class="sdem" style="--s:${size}px;--sc:${D.col};${art ? `background-image:url(${art})` : `background:radial-gradient(circle,${D.col}44,${D.col2} 70%)`}">${art ? '' : D.icon}</span>`;
}
/** Al terminar una partida: puntos de guerra, contrato y rango. */
function warRun(mode: string, waves: number, won: boolean, hpFrac: number, ships: number) {
  const s = side();
  if (!s.id) return null;
  const r = addWar(s, today(), mode, waves, won, hpFrac, ships);
  if (r.pts > 0) ev('war_points', { side: s.id, pts: r.pts, mode });
  if (r.rank >= 0) {
    ev('rank_up', { side: s.id, rank: r.rank + 1 });
    guildEvent('rank:' + (s.id === 'mercader' ? 'm' : 'p') + (r.rank + 1));
  }
  return r;
}
let warCache: { wk: string; rows: WarRow[]; at: number } | null = null;
async function warLoad(force = false) {
  const wk = weekId();
  if (!force && warCache && warCache.wk === wk && Date.now() - warCache.at < 600000) return warCache.rows;
  const rows = await warRows(wk);
  warCache = { wk, rows, at: Date.now() };
  return rows;
}
/** Sube mis puntos pendientes (respeta 1 escritura por minuto). */
async function warSync() {
  const s = side();
  if (!s.id || !warOnline()) return;
  try {
    const up = await warSend(s, gMe());
    if (up) { persist(save); if (warCache) { const me = warCache.rows.find(r => r.me); if (me) me.pts = s.sent; else warCache.at = 0; } }
  } catch { /* sin conexión: queda pendiente */ }
}
/** Semana nueva: cobra el cierre de la anterior (si aportó lo mínimo) y aplica el cambio de bando pedido. */
async function warCheck() {
  const s = side();
  const prev = rollSide(s);
  if (prev) persist(save);
  const wk = prev?.prevWk || s.last?.wk;
  if (!prev || !prev.prevSide || prev.prevPts < MIN_PAY || s.paid.includes(prev.prevWk) || !warOnline()) return;
  try {
    const rows = await warRows(prev.prevWk);
    const res = warScore(rows), pz = weekPrize(res, prev.prevSide, prev.prevPts);
    save.coral += pz.coral;
    if (pz.frag) { const gg = save.gear = save.gear || freshGear(); gg.frag = (gg.frag || 0) + pz.frag; }
    if (pz.victor) s.victor = Date.now() + VICTOR_DAYS * 86400000;
    s.paid.push(prev.prevWk); s.paid = s.paid.slice(-12);
    s.last = { ...res, wk: prev.prevWk, mine: prev.prevPts, side: prev.prevSide, coral: pz.coral, frag: pz.frag };
    persist(save);
    ev('war_week_end', { side: prev.prevSide, mine: prev.prevPts, won: res.winner === prev.prevSide, coop: res.coop });
    toast(res.coop ? L('La Marea de la semana terminó', "The week's Tide is over") : res.winner ? L(`¡${sideName(res.winner)} ganó la Guerra de las Mareas!`, `${sideName(res.winner)} won the War of the Tides!`) : L('¡Empate en la Guerra de las Mareas!', 'The War of the Tides is a draw!'),
      L(`Aportaste ${prev.prevPts} · +${pz.coral} ◆`, `You added ${prev.prevPts} · +${pz.coral} ◆`) + (pz.frag ? ` · +${pz.frag} ✦` : ''));
    warBtnUI();
  } catch { /* lo intenta otra vez la próxima */ }
  void wk;
}

function openWar() { open('war'); buildWar(); if (side().id) warLoad(true).then(() => buildWar()).catch(() => {}); warSync(); }
function buildWar() {
  const s = side(), box = $('warbody');
  if (!s.id) { box.innerHTML = warChooseHtml(); bindWarChoose(); iconize(box); return; }
  const D = SIDES[s.id], rk = rankOf(s.rep[s.id]), wk = weekId(), zn = ZONES[warZone(wk)];
  const rows = warCache?.wk === wk ? warCache.rows.filter(r => !r.me) : [];
  const meRow: WarRow = { id: 'me', side: s.id, pts: s.pts, name: save.name, rep: s.rep[s.id], me: true };
  const res = warScore([...rows, meRow]);
  const tot = Math.max(1, res.score.mercader + res.score.pirata), pm = res.score.mercader + res.score.pirata ? res.score.mercader / tot * 100 : 50;
  const victor = s.victor && s.victor > Date.now() ? Math.ceil((s.victor - Date.now()) / 86400000) : 0;
  let h = `<div class="gcard wside" style="--sc:${D.col}">${sideEmblem(s.id, 64)}<div style="flex:1;min-width:0"><div class="gn">${esc(sideName(s.id))}</div>` +
    `<div class="wrank">${sdBadge(sdCode(), 20)} ${esc(rankName(s.id, rk.r))}${victor ? ` · 🏆 ${L('Vencedor de la Marea', 'Tide Victor')} (${victor}d)` : ''}</div>` +
    `<div class="glv"><div class="bar"><i style="width:${rk.max ? 100 : Math.round(rk.rest / rk.need * 100)}%;background:${D.col}"></i></div>${rk.max ? 'MAX' : `${num(rk.rest)}/${num(rk.need)}`}</div>` +
    (rk.max ? '' : `<small class="wnext">${L('Siguiente', 'Next')}: ${esc(rankName(s.id, rk.r + 1))}</small>`) + `</div></div>`;
  // La barra de la guerra
  h += `<div class="gcard wwar"><div class="gtitle">⚔️ ${L('La Guerra de las Mareas', 'War of the Tides')}</div>` +
    `<small class="wsub">${L(`Esta semana la tormenta azota ${zn.name} · termina en ${fmtLeft(msToNewWeek())}`, `This week the storm lashes ${zn.name} · ends in ${fmtLeft(msToNewWeek())}`)}</small>` +
    `<div class="wbar2"><i class="m" style="width:${pm}%"></i><i class="p" style="width:${100 - pm}%"></i><em style="left:${pm}%"></em></div>` +
    `<div class="wsides"><span style="color:${SIDES.mercader.col}"><i class="wsn">${SIDES.mercader.icon} ${esc(L(...SIDES.mercader.short))}</i><b>${num(res.score.mercader)}</b><small>${res.count.mercader} ${L('capitanes', 'captains')}${res.under === 'mercader' ? ' · +20%' : ''}</small></span>` +
    `<span style="color:${SIDES.pirata.col};text-align:right;align-items:flex-end"><i class="wsn">${esc(L(...SIDES.pirata.short))} ${SIDES.pirata.icon}</i><b>${num(res.score.pirata)}</b><small>${res.count.pirata} ${L('capitanes', 'captains')}${res.under === 'pirata' ? ' · +20%' : ''}</small></span></div>` +
    (res.coop ? `<small class="wnote">${L(`Con menos de ${MIN_SIDE} capitanes en un bando, esta semana es solo cooperativa: lleguen juntos a la Marea.`, `With fewer than ${MIN_SIDE} captains on one side, this week is cooperative only: reach the Tide together.`)}</small>`
      : `<small class="wnote">${L(`Cuentan los ${res.n} mejores aportes de cada bando; el bando con menos capitanes recibe +20 %.`, `The top ${res.n} contributions of each side count; the side with fewer captains gets +20%.`)}</small>`) +
    `<div class="wgoal"><span>🌊 ${L('La Marea (meta común)', 'The Tide (shared goal)')}</span><div class="bar"><i style="width:${Math.min(100, res.total / WAR_GOAL * 100)}%"></i></div><b>${num(res.total)}/${WAR_GOAL}</b></div></div>`;
  // Mi aporte y el contrato
  const dayPts = s.day === today() ? s.dayPts : 0, c = s.contract;
  h += `<div class="gcard"><div class="gtitle">${L('Tu aporte', 'Your share')}</div>` +
    `<div class="wmine"><span><b>${num(dayPts)}</b>/${CAP_DAY}<small>${L('hoy', 'today')}</small></span><span><b>${num(s.pts)}</b>/${CAP_WEEK}<small>${L('esta semana', 'this week')}</small></span><span><b>${s.pts >= MIN_PAY ? '✓' : MIN_PAY - s.pts}</b><small>${s.pts >= MIN_PAY ? L('premio asegurado', 'reward secured') : L('para el premio', 'to the reward')}</small></span></div>` +
    `<small class="wsub">${L(`Cada partida suma sus oleadas (+5 si ganas, máx. ${CAP_RUN}). En ${D.modes.map(m => MODES.find(x => x.id === m)?.name || m).join(' y ')} vale el doble.`, `Each run adds its waves (+5 if you win, max ${CAP_RUN}). ${D.modes.map(m => MODES.find(x => x.id === m)?.name || m).join(' and ')} count double.`)}</small>` +
    `<div class="wcontract${c.done ? ' done' : ''}"><span>📜</span><div><b>${L('Contrato de la semana', "This week's contract")} · +${CONTRACT_PTS}</b><small>${esc(L(...D.contract))}</small>` +
    (s.id === 'pirata' && !c.done ? `<small>${Math.min(c.prog, CONTRACT_SHIPS)}/${CONTRACT_SHIPS}</small>` : '') + `</div>${c.done ? '<i>✓</i>' : ''}</div>` +
    `<small class="wsub">${L(`Al cerrar la semana, con ${MIN_PAY}+ puntos: ganador ${PRIZE.win.coral} ◆ + ${PRIZE.win.frag} ✦ y el título «Vencedor de la Marea»; perdedor ${PRIZE.lose.coral} ◆ + ${PRIZE.lose.frag} ✦; +${PRIZE.goal.coral} ◆ si llegan a la Marea.`, `When the week closes, with ${MIN_PAY}+ points: winners ${PRIZE.win.coral} ◆ + ${PRIZE.win.frag} ✦ and the «Tide Victor» title; losers ${PRIZE.lose.coral} ◆ + ${PRIZE.lose.frag} ✦; +${PRIZE.goal.coral} ◆ if you reach the Tide.`)}</small></div>`;
  // Resumen de la semana pasada
  if (s.last) {
    const l = s.last;
    h += `<div class="gcard wlast"><div class="gtitle">${L('La semana pasada', 'Last week')}</div><small>` +
      (l.coop ? L('Semana cooperativa', 'Cooperative week') : l.winner ? L(`Ganó ${sideName(l.winner)} (${num(l.score[l.winner])} a ${num(l.score[other(l.winner)])})`, `${sideName(l.winner)} won (${num(l.score[l.winner])} to ${num(l.score[other(l.winner)])})`) : L('Empate', 'Draw')) +
      ` · ${L(`aportaste ${num(l.mine)}`, `you added ${num(l.mine)}`)} · +${l.coral} ◆${l.frag ? ` +${l.frag} ✦` : ''}${l.goal ? ' · 🌊 ' + L('¡llegaron a la Marea!', 'Tide reached!') : ''}</small></div>`;
  }
  // Capitanes de la semana (los mejores aportes)
  const top = [...rows, meRow].filter(r => r.pts > 0).sort((a, b) => b.pts - a.pts).slice(0, 10);
  if (top.length) h += `<div class="gcard"><div class="gtitle">${L('Capitanes de la semana', "This week's captains")}</div>` + top.map((r, i) =>
    `<div class="wrow${r.me ? ' me' : ''}"><b>${i + 1}</b>${sdBadge((r.side === 'mercader' ? 'm' : 'p') + (rankOf(r.rep).r + 1), 18)}<span>${esc(r.me ? save.name + L(' (tú)', ' (you)') : r.name)}</span><em>${num(r.pts)}</em></div>`).join('') + `</div>`;
  // Cambiar de bando
  const o = other(s.id);
  h += s.next ? `<small class="wsub" style="text-align:center">${L(`Te pasas a ${sideName(s.next)} el lunes. Tu rango en ${sideName(s.id)} queda guardado.`, `You switch to ${sideName(s.next)} on Monday. Your ${sideName(s.id)} rank is kept.`)}</small>`
    : `<button class="big sec gleave" id="wchange" style="color:${SIDES[o].col}!important;border-color:${SIDES[o].col}66!important">${gLeaveAsk > Date.now() ? L(`¿SEGURO? ${CHANGE_COST} ◆ · TOCA OTRA VEZ`, `SURE? ${CHANGE_COST} ◆ · TAP AGAIN`) : L(`Pasarme a ${sideName(o)} · ${CHANGE_COST} ◆`, `Switch to ${sideName(o)} · ${CHANGE_COST} ◆`)}</button>`;
  box.innerHTML = h;
  document.getElementById('wchange')?.addEventListener('click', () => {
    const s2 = side();
    if (!s2.id) return;
    if (gLeaveAsk < Date.now()) { gLeaveAsk = Date.now() + 3000; sfx.click(); buildWar(); return; }
    if (save.coral < CHANGE_COST) { toast(L('Te falta coral', 'Not enough coral'), `${CHANGE_COST} ◆`); return; }
    save.coral -= CHANGE_COST; s2.next = other(s2.id); gLeaveAsk = 0; persist(save); sfx.buy();
    ev('faction_change', { from: s2.id, to: s2.next });
    toast(L('Cambio de bando pedido', 'Side change requested'), L('Vale desde el lunes; tu rango actual queda guardado', 'Starts Monday; your current rank is kept'));
    buildWar();
  });
  iconize(box);
}
function warChooseHtml() {
  return `<div class="gcard"><div class="gtitle">${L('Elige tu bando', 'Choose your side')}</div><small class="wsub">${L('Cada semana la Liga y la Hermandad se disputan el mar. Todo lo que juegas suma para tu bando, y subes de rango. Los gremios pueden mezclar bandos: tus amigos siguen contigo.', 'Every week the League and the Brotherhood fight over the sea. Everything you play adds to your side, and you rank up. Guilds can mix sides: your friends stay with you.')}</small></div>` +
    `<div class="wpick">` + SIDE_IDS.map(id => {
      const D = SIDES[id], art = FACTION_ART['carta-' + id];
      return `<button class="wcard" data-s="${id}" style="--sc:${D.col};--sc2:${D.col2};${art ? `background-image:linear-gradient(180deg,transparent 45%,${D.col2} 88%),url(${art})` : ''}">` +
        `${art ? '' : `<span class="wbig">${D.icon}</span>`}<b>${esc(sideName(id))}</b><small>${esc(L(...D.motto))}</small>` +
        `<em>${L('Doble en', 'Double in')} ${D.modes.map(m => MODES.find(x => x.id === m)?.name || m).join(' · ')}</em></button>`;
    }).join('') + `</div>` +
    `<button class="big sec" id="wlater">${L('Elegir más adelante', 'Choose later')}</button>`;
}
let warPick: SideId | null = null;
function bindWarChoose() {
  document.querySelectorAll<HTMLButtonElement>('#warbody .wcard').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.s as SideId;
    if (warPick !== id) { warPick = id; sfx.click(); document.querySelectorAll('#warbody .wcard').forEach(x => x.classList.toggle('on', x === b)); b.querySelector('em')!.textContent = L('Toca otra vez para unirte', 'Tap again to join'); return; }
    const s = side(); s.id = id; s.asked = true; warPick = null; persist(save);
    ev('faction_pick', { side: id, lv: levelOf(save.xp || 0).lv });
    sfx.bossdown(); vibrate(60);
    toast(L(`¡Te uniste a ${sideName(id)}!`, `You joined the ${sideName(id)}!`), L(...SIDES[id].motto));
    warBtnUI(); warLoad(true).then(() => buildWar()).catch(() => {}); buildWar();
  }));
  $('wlater').addEventListener('click', () => { side().asked = true; persist(save); sfx.click(); showMenu(); });
}
/** Botón flotante del menú (debajo del gremio): emblema del bando y la barra de la semana. */
function warBtnUI() {
  requestAnimationFrame(placeFloat);
  const b = $('warbtn'), s = side(), lv = levelOf(save.xp || 0).lv;
  const show = UNLOCK_ALL || lv >= SIDE_LV || !!s.id;
  b.style.display = show ? '' : 'none';
  if (!show) return;
  b.querySelector('.wem')!.innerHTML = sideEmblem(s.id, 50);
  b.querySelector('b')!.textContent = s.id ? L(...SIDES[s.id].short) : L('BANDOS', 'SIDES');
  const rows = warCache?.wk === weekId() ? warCache.rows : null;
  const bar = b.querySelector<HTMLElement>('.wmini')!;
  if (rows && s.id) {
    const r = warScore([...rows.filter(x => !x.me), { id: 'me', side: s.id, pts: s.pts, name: '', rep: 0, me: true }]);
    const t = r.score.mercader + r.score.pirata;
    bar.style.setProperty('--m', (t ? r.score.mercader / t * 100 : 50) + '%'); bar.style.display = '';
  } else bar.style.display = s.id ? '' : 'none';
  b.classList.toggle('dot', !s.id && !s.asked);
}
$('warbtn').addEventListener('click', () => openWar());
buildPanel();
showMenu();
// Primera vez (Fase 3): una tarjeta corta y directo al nivel 1-1
if (!SHOP_SIM && save.runs === 0 && !UNLOCK_ALL && !save.introDone) { iconize($('intro')); $('intro').classList.add('on'); ev('intro'); }
$('introgo').addEventListener('click', () => { save.introDone = true; persist(save); ev('intro_go'); $('intro').classList.remove('on'); start(false, nextLevel(save)); });
$('introskip').addEventListener('click', () => { save.introDone = true; persist(save); ev('intro_skip'); $('intro').classList.remove('on'); sfx.click(); });
resize();
requestAnimationFrame(loop);
achievements();
// Solo para pruebas (capturas): con #dev en la dirección, expone la partida y start()
if (!JEST && /dev/.test(location.hash)) (window as unknown as { __faro: unknown }).__faro = { get g() { return g; }, get endT() { return endT; }, start, card: showBossCard, costa(zi: number) { costaZi = zi; }, yard: openYard, save };

/* ---------- Cacería semanal (5 dic, Fase 5; lógica y Firestore en src/hunt.ts) ---------- */
function huntS() { const h = save.hunt = save.hunt || freshHunt(); rollHunt(h); return h; }
function huntName(zi: number) { return L(HUNT_NAMES[zi][0], HUNT_NAMES[zi][1]); }
function huntMe() { return { name: save.name || L('Farero', 'Keeper'), av: prof().av, fr: prof().fr, sd: sdCode(), gid: save.guild?.gid || '', gname: save.guild?.name || '' }; }
/** Sube mi mejor caza si cambió (huntSend limita a una escritura cada 30 s). */
function huntSync() {
  const h = huntS();
  if (!huntOnline() || h.best <= h.sent) return;
  huntSend(h, huntMe()).then(ok => { if (ok) { persist(save); huntCache = null; } }).catch(() => {});
}
function huntBtnUI() {
  const h = huntS(), zi = huntBoss(), left = triesLeft(h, today()), rdy = huntReady(h).length;
  const art = bossArt[ZONES[zi].id];
  $('hface').style.backgroundImage = art ? `url(${art})` : '';
  $('huntinfo').textContent = huntName(zi) + '\u00a0· ' + (left ? L(`${left}/${HUNT_TRIES}\u00a0intentos`, `${left}/${HUNT_TRIES}\u00a0tries`) : L('vuelve mañana', 'come back tomorrow'));
  const b = $('huntbadge'); b.textContent = rdy ? String(rdy) : ''; b.classList.toggle('on', rdy > 0);
}
function startHunt() {
  const h = huntS();
  if (!triesLeft(h, today())) { toast('⏳ ' + t('CACERÍA'), L('Ya usaste tus 3 intentos de hoy', 'You used your 3 tries today')); return; }
  runHunt = true;
  start(false, { zi: huntBoss(), n: LEVELS_PER_WORLD }, 'campaign');
}
function openHunt() { open('hunt'); huntTab = 0; buildHunt(); huntLoad(); }
function huntLoad(force = false) {
  const wk = huntS().wk;
  if (!huntOnline() || (!force && huntCache && huntCache.wk === wk && Date.now() - huntCache.at < 60000)) return;
  huntRows(wk).then(rows => { huntCache = { wk, rows, at: Date.now() }; if ($('hunt').classList.contains('on')) buildHunt(); }).catch(() => {});
}
function buildHunt() {
  const h = huntS(), zi = huntBoss(), left = triesLeft(h, today()), art = bossArt[ZONES[zi].id];
  let html = `<div class="card hhead"><i class="hport" style="${art ? `background-image:url(${art})` : ''}"></i><div><b>${esc(huntName(zi))}</b>` +
    `<small>${esc(ZONES[zi].name)} · ${L('termina en', 'ends in')} ${fmtLeft(msToNewWeek())}</small></div></div>` +
    `<p class="hrules">${L('4 minutos para hacerle todo el daño que puedas. Rompe sus piezas (hasta 300) y hiere el cuerpo (hasta 700); si lo hundes, 1000 + rapidez. Cuenta tu mejor caza de la semana.',
      'You get 4 minutes to deal all the damage you can. Break its parts (up to 300) and hurt the body (up to 700); sink it for 1000 + speed. Your best hunt of the week counts.')}</p>` +
    `<div class="hstats"><div><b>${num(h.best)}</b><small>${L('tu mejor caza', 'your best hunt')}</small></div><div><b>${left}/${HUNT_TRIES}</b><small>${L('intentos hoy', 'tries today')}</small></div></div>`;
  html += HUNT_TIERS.map((T, i) => {
    const got = h.claimed.includes(i), can = h.best >= T.pts && !got, p = Math.min(100, (h.best / T.pts) * 100);
    return `<div class="htier${got ? ' done' : ''}"><span class="hn">${num(T.pts)}</span><div class="hb">+${T.coral} ◆ · +${T.frag} ✦<div class="prog"><i style="width:${p}%"></i></div></div>` +
      (got ? `<span class="ok">✓</span>` : can ? `<button class="big" data-claim="${i}">${t('RECLAMAR')}</button>` : '') + `</div>`;
  }).join('');
  html += `<button class="big" id="huntgo"${left ? '' : ' disabled'}>${left ? '🎯 ' + t('CAZAR') : L('Vuelve en', 'Back in') + ' ' + fmtLeft(msToNewDay())}</button>`;
  html += `<div class="htabs"><button class="big sec${huntTab ? '' : ' on'}" data-ht="0">${t('CAZADORES')}</button><button class="big sec${huntTab ? ' on' : ''}" data-ht="1">${t('GREMIOS')}</button></div><div id="hlist">`;
  const rows = huntCache?.wk === h.wk ? huntCache.rows : [];
  if (!huntOnline()) html += `<p class="hrules">${L('El ranking necesita conexión.', 'The leaderboard needs a connection.')}</p>`;
  else if (!huntCache) html += `<p class="hrules">${t('Cargando…')}</p>`;
  else if (!huntTab) {
    const list = rows.filter(r => r.best > 0).sort((a, b) => b.best - a.best);
    const top = list.slice(0, 20), meI = list.findIndex(r => r.me);
    html += top.map((r, i) => huntRowHtml(r, i)).join('') + (meI >= 20 ? huntRowHtml(list[meI], meI) : '') +
      (list.length ? '' : `<p class="hrules">${L('Nadie ha cazado esta semana todavía. ¡Sé el primero!', 'Nobody has hunted this week yet. Be the first!')}</p>`);
  } else {
    const gl = guildHunt(rows.filter(r => r.best > 0)), mine = save.guild?.gid;
    html += gl.slice(0, 15).map((x, i) => `<div class="hrow${x.gid === mine ? ' me' : ''}"><span class="hp">${i + 1}</span><span class="hnm">🛡 ${esc(x.name)}<small>${x.n} ${x.n === 1 ? L('cazador', 'hunter') : L('cazadores', 'hunters')}</small></span><span class="hv">${num(x.pts)}</span></div>`).join('') +
      (gl.length ? '' : `<p class="hrules">${L('Ningún gremio ha cazado todavía. Suma tu mejor caza al de tu gremio.', 'No guild has hunted yet. Your best hunt counts for your guild.')}</p>`);
  }
  html += '</div>';
  $('huntbody').innerHTML = emo(html);
  const go = document.getElementById('huntgo'); if (go) go.addEventListener('click', () => startHunt());
  $('huntbody').querySelectorAll<HTMLElement>('[data-claim]').forEach(b => b.addEventListener('click', () => huntClaim(+b.dataset.claim!)));
  $('huntbody').querySelectorAll<HTMLElement>('[data-ht]').forEach(b => b.addEventListener('click', () => { huntTab = +b.dataset.ht!; buildHunt(); }));
}
function huntRowHtml(r: HuntRow, i: number) {
  return `<div class="hrow${r.me ? ' me' : ''}"><span class="hp">${i + 1}</span>${avatarHtml(r.av, r.fr, 30)}<span class="hnm">${esc(r.name)} ${r.sd ? sdBadge(r.sd, 16) : ''}` +
    (r.gname ? `<small>🛡 ${esc(r.gname)}</small>` : '') + `</span><span class="hv">${num(r.best)}</span></div>`;
}
function huntClaim(i: number) {
  const h = huntS(), T = HUNT_TIERS[i];
  if (!T || h.claimed.includes(i) || h.best < T.pts) return;
  h.claimed.push(i); save.coral += T.coral;
  if (save.gear) save.gear.frag = (save.gear.frag || 0) + T.frag;
  persist(save); sfx.ach(); vibrate(40);
  toast('🎁 ' + t('CACERÍA'), `+${T.coral} ◆ · +${T.frag} ✦`);
  ev('hunt_claim', { tier: i, wk: h.wk });
  buildHunt(); huntBtnUI();
}

/* ---------- Teclado (PC, 5 dic): Esc atrás/pausa, Espacio pausa, F Destello, E/R herramientas, Q Andanada,
   S velocidad, Intro ¡LISTO!, flechas o WASD llevan el barco de la Travesía ---------- */
const keysDown = new Set<string>();
function keySteer() {
  if (!g?.tv || joyId >= 0) return;
  const x = (keysDown.has('right') ? 1 : 0) - (keysDown.has('left') ? 1 : 0), y = (keysDown.has('down') ? 1 : 0) - (keysDown.has('up') ? 1 : 0);
  g.steer(x, y);
}
const KEY_DIR: Record<string, string> = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
window.addEventListener('keydown', e => {
  const tg = e.target as HTMLElement;
  if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), playing = !!g && !g.over && endT < 0 && !$('menu').classList.contains('on');
  const click = (id: string) => { const b = document.getElementById(id); if (b && b.offsetParent !== null && !(b as HTMLButtonElement).disabled) { b.click(); return true; } return false; };
  if (playing && g!.tv && KEY_DIR[k]) { keysDown.add(KEY_DIR[k]); keySteer(); e.preventDefault(); return; }
  if (k === 'escape') { if (backAction()) e.preventDefault(); return; }
  if (!playing || e.repeat) return;
  if (k === ' ' || k === 'p') { setPaused(!paused); e.preventDefault(); }
  else if (paused) return;
  else if (k === 'f') click('flash');
  else if (k === 'q') click('volley');
  else if (k === 'e') click('tool0');
  else if (k === 'r') click('tool1');
  else if (k === 's' && !g!.tv) click('spd');
  else if (k === 'enter') click('ready');
});
window.addEventListener('keyup', e => { const d = KEY_DIR[e.key.toLowerCase()]; if (d && keysDown.delete(d)) keySteer(); });
window.addEventListener('blur', () => { if (keysDown.size) { keysDown.clear(); keySteer(); } });

/** Pantallas bajas (celulares 16:9): sube y achica los botones flotantes del gremio y los bandos para que no tapen la fila
 * de estrellas y coral ni el botón JUGAR; nunca los deja encima del logo. Se llama al abrir el menú y al cambiar el tamaño. */
function placeFloat() {
  const menu = $('menu'), gb = $('guildbtn'), wb = $('warbtn');
  for (const b of [gb, wb]) { b.style.top = ''; b.style.transform = ''; }
  if (!menu.classList.contains('on')) return;
  const mr = menu.getBoundingClientRect(), row = menu.querySelector('.mrow')?.getBoundingClientRect(), h1 = menu.querySelector('h1');
  if (!row || !h1) return;
  // Sitio final del logo: getBoundingClientRect daría uno de paso mientras corre su animación de entrada
  const logo = { bottom: mr.top + h1.offsetTop + h1.offsetHeight - menu.scrollTop };
  const vis = [gb, wb].filter(b => b.offsetParent !== null);
  if (!vis.length) return;
  const last = vis[vis.length - 1].getBoundingClientRect();
  if (last.bottom <= row.top - 6) return;
  const room = row.top - 6 - (logo.bottom + 4), need = vis.length * 84;
  if (room < need * 0.62) {
    // Ni achicados caben uno sobre otro: van uno al lado del otro, contra el borde derecho
    const k = Math.max(0.55, Math.min(0.85, room / 84));
    vis.forEach((b, i) => { b.style.transformOrigin = 'top right'; b.style.transform = `translateX(${-(vis.length - 1 - i) * 82 * k}px) scale(${k.toFixed(3)})`; b.style.top = row.top - 6 - mr.top - 84 * k + 'px'; });
    return;
  }
  const k = Math.min(1, room / need);
  let y = logo.bottom + 4 - mr.top;
  for (const b of vis) { b.style.transformOrigin = 'top right'; b.style.transform = `scale(${k.toFixed(3)})`; b.style.top = y + 'px'; y += 84 * k; }
}
window.addEventListener('resize', () => requestAnimationFrame(placeFloat));
// El logo cambia de alto cuando termina de cargar su imagen
try { new ResizeObserver(() => placeFloat()).observe(document.querySelector('#menu h1')!); } catch { /* sin ResizeObserver */ }

// Solo representación local. Las clasificaciones y gremios mantienen la identidad ganada.
startAlba(() => {
  levelUI();
  if ($('profile').classList.contains('on') && !$('pnin')) buildProfile();
});

initShop({
  save, persist: () => persist(save), toast,
  open: () => open('jshop'),
  changed: () => { if ($('menu').classList.contains('on')) showMenu(); else if ($('oil').classList.contains('on')) buildOil(); },
});
if (SHOP_SIM) openShop(); // la prueba de la tienda abre directo en la tienda (después de initShop)
