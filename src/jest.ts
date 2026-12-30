// Todo lo propio de jest.com: partida guardada en la cuenta del jugador, registro y notificaciones.
// El SDK (window.JestSDK) lo carga index.html solo en este build. Fuera de él, estas funciones no hacen nada.
/// <reference types="@jest-com/types" />
import { JEST } from './jestFlag';
import { L } from './i18n';

const sdk = () => (JEST && typeof window !== 'undefined' ? window.JestSDK : undefined);
let ready = false;

const PID = 'faro_jest_pid';
/** Claves que no son progreso: copias de respaldo y cosas de Firebase. */
const SKIP = /(_respaldo|_danado)$|^faro_(fb_auth|local_board|cloud|jest_pid)$/;
const gameKeys = () => Object.keys(localStorage).filter(k => k.startsWith('faro') && !SKIP.test(k));
const sent: Record<string, string> = {};

/** Antes de arrancar el juego: inicia el SDK y trae la partida del jugador al navegador. */
export async function jestStart() {
  const j = sdk();
  if (!j) return;
  await j.init();
  ready = true;
  try {
    const { playerId } = j.getPlayer();
    const last = localStorage.getItem(PID);
    // Otro jugador en el mismo teléfono: no hereda la partida del anterior
    if (last && last !== playerId) Object.keys(localStorage).filter(k => k.startsWith('faro')).forEach(k => localStorage.removeItem(k));
    localStorage.setItem(PID, playerId);
    for (const [k, v] of Object.entries(j.data.getAll())) {
      if (k.startsWith('faro') && typeof v === 'string') { localStorage.setItem(k, v); sent[k] = v; }
    }
  } catch { /* sin datos: se juega con lo local */ }
}

/** Sube lo que cambió desde la última vez (límite de Jest: 1 MB por jugador). */
export function jestSync() {
  const j = sdk();
  if (!j || !ready) return;
  const changed: Record<string, string> = {};
  for (const k of gameKeys()) {
    const v = localStorage.getItem(k);
    if (v !== null && sent[k] !== v) changed[k] = v;
  }
  if (!Object.keys(changed).length) return;
  try { j.data.set(changed); Object.assign(sent, changed); } catch { /* se reintenta en el próximo guardado */ }
}

/** Un aviso al día durante 7 días (más uno el mismo día). Solo llegan a jugadores registrados. */
export function jestNotify() {
  const j = sdk();
  if (!j || !ready || !j.getPlayer().registered) return;
  const cta = L('Jugar', 'Play');
  const texts = [
    L('El cofre del faro ya junta coral. Pasa a recogerlo.', 'Your lighthouse chest is filling with coral. Come collect it.'),
    L('Hay misiones nuevas en el faro. Enciende la luz.', 'New missions at the lighthouse. Light the lamp.'),
    L('Tu premio diario te espera en el puerto.', 'Your daily reward is waiting at the harbor.'),
    L('Hoy hay un desafío nuevo. ¿Cuántas olas aguantas?', 'A new challenge is up today. How many waves can you hold?'),
    L('El mercado del puerto cambió sus ofertas.', 'The harbor market has new offers.'),
    L('Las criaturas vuelven con la marea. Defiende tu faro.', 'The creatures return with the tide. Defend your lighthouse.'),
    L('El cofre del faro está lleno de coral otra vez.', 'Your lighthouse chest is full of coral again.'),
    L('Una semana de guardia. Tu faro te necesita, farero.', 'A week on watch. Your lighthouse needs you, keeper.'),
  ];
  texts.forEach((body, day) => {
    try { j.notifications.scheduleNotification({ identifier: 'faro_d' + day, scheduledInDays: day, body, ctaText: cta }); } catch { /* aviso omitido */ }
  });
}

let asked = false, loaded = false;
function register() {
  const j = sdk();
  if (!j || !ready) return;
  void j.login().then(() => jestNotify()).catch(() => { /* cerrado */ });
}

/** Al volver al menú: si es invitado y ya jugó unas partidas, se le ofrece registrarse (una vez por sesión). */
export function jestMenu(runs: number) {
  const j = sdk();
  if (!j || !ready) return;
  jestSync();
  if (!loaded || asked || runs < 3 || j.getPlayer().registered) return;
  asked = true;
  register();
}

/** Después de cargar el juego: avisa que está listo y engancha guardado, avisos y botón de registro. */
export function jestLoaded(onSaved: (cb: () => void) => void) {
  const j = sdk();
  if (!j || !ready) return;
  document.body.classList.add('jest');
  onSaved(jestSync);
  setInterval(jestSync, 3000); // ajustes que no pasan por persist()
  j.lifecycle.onHide(() => { jestSync(); void j.data.flush().catch(() => {}); jestNotify(); });
  window.addEventListener('pagehide', jestSync);
  if (!j.getPlayer().registered) {
    const b = document.createElement('button');
    b.className = 'big';
    b.textContent = L('GUARDAR MI PROGRESO', 'SAVE MY PROGRESS');
    b.addEventListener('click', register);
    document.querySelector('#settings .saverow')?.before(b);
  }
  j.markGameLoaded();
  loaded = true;
  jestNotify();
}
