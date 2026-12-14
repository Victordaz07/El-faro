// Sonidos sintetizados con Web Audio: no hay archivos de audio que licenciar.
let ac: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let noiseBuf: AudioBuffer | null = null;
const lastT: Record<string, number> = {};
const VOL = 0.5;

export function initAudio() {
  if (!ac) {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : VOL;
      master.connect(ac.destination);
      ambient();
    } catch { ac = null; }
  }
  if (ac && ac.state === 'suspended' && !away) ac.resume().catch(() => {});
}

export function audioContext() { return ac; }

/** Al minimizar la app todo el audio se detiene (música, mar, lluvia y efectos); al volver sigue donde iba. */
let away = false;
export function setAudioAway(on: boolean) {
  away = on;
  if (!ac) return;
  if (on) ac.suspend().catch(() => {});
  else ac.resume().catch(() => {});
}
export const audioAway = () => away;

export function setMuted(m: boolean) {
  muted = m;
  if (ac && master) master.gain.setTargetAtTime(m ? 0 : VOL, ac.currentTime, 0.05);
}

function gate(k: string, ms: number) {
  const n = performance.now();
  if (n - (lastT[k] || 0) < ms) return false;
  lastT[k] = n;
  return true;
}

function tone(f: number, dur: number, type: OscillatorType, vol: number, f2?: number, delay = 0) {
  if (!ac || !master || muted) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function buf() {
  if (!noiseBuf && ac) {
    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf!;
}

function noise(dur: number, vol: number, freq: number, type: BiquadFilterType = 'lowpass', delay = 0) {
  if (!ac || !master || muted) return;
  const t = ac.currentTime + delay;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf();
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

/** Lluvia de fondo muy suave y apagada (filtro grave: sin siseo). Con música grabada sonando baja casi del todo
 *  (Victor, 11 dic: «la lluvia no deja escuchar la música»). */
let rainG: GainNode | null = null;
const RAIN = { solo: 0.016, music: 0.004 };
let rainLv = RAIN.solo;
function ambient() {
  if (!ac || !master) return;
  const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf();
  s.loop = true;
  hp.type = 'highpass'; hp.frequency.value = 300;
  lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.3;
  g.gain.value = rainLv;
  s.connect(hp).connect(lp).connect(g).connect(master);
  s.start();
  rainG = g;
}
/** La música avisa si hay una pista grabada sonando: la lluvia se aparta. */
export function rainUnderMusic(on: boolean) {
  rainLv = on ? RAIN.music : RAIN.solo;
  if (ac && rainG) rainG.gain.setTargetAtTime(rainLv, ac.currentTime, 0.8);
}


/** Burbujas: chirridos cortos que suben. */
function bubbles(n: number, base: number, delay = 0) {
  for (let i = 0; i < n; i++) tone(base + Math.random() * base, 0.06, 'sine', 0.05, base * 2.4, delay + i * (0.05 + Math.random() * 0.07));
}
/** Chasquidos de pinza o placa. */
function clicks(n: number, freq: number, delay = 0, gap = 0.07) {
  for (let i = 0; i < n; i++) { noise(0.04, 0.2, freq, 'highpass', delay + i * gap); tone(freq / 3, 0.04, 'square', 0.04, freq / 6, delay + i * gap); }
}
/** Voz de cada jefe épico (0 Kraken, 1 Rey Cangrejo, 2 Serpiente, 3 Titán, 4 Leviatán): un rugido con su timbre. */
function epicVoice(k: number, len: number, vol: number, delay = 0) {
  switch (k) {
    case 0: // Kraken: rugido grave y húmedo
      tone(62, len, 'sawtooth', vol, 40, delay); tone(93, len * 0.9, 'sawtooth', vol * 0.5, 55, delay + 0.08);
      noise(len, vol, 260, 'lowpass', delay); bubbles(6, 180, delay + len * 0.3); break;
    case 1: // Rey Cangrejo: chirrido metálico y chasquidos
      tone(180, len * 0.7, 'square', vol * 0.35, 95, delay); tone(240, len * 0.6, 'sawtooth', vol * 0.3, 120, delay + 0.05);
      noise(len * 0.6, vol * 0.7, 1300, 'bandpass', delay); clicks(4, 2600, delay + len * 0.4); break;
    case 2: // Serpiente de Hielo: siseo largo y campanitas de hielo
      noise(len, vol * 0.9, 4200, 'highpass', delay); tone(140, len, 'sawtooth', vol * 0.4, 70, delay);
      [1760, 2349, 2794].forEach((f, i) => tone(f, 0.35, 'sine', 0.05, f * 0.9, delay + len * 0.5 + i * 0.07)); break;
    case 3: // Titán de Magma: retumbo de roca y crepitar
      tone(42, len * 1.2, 'sine', vol * 1.4, 30, delay); tone(70, len, 'sawtooth', vol * 0.6, 38, delay);
      noise(len * 1.2, vol * 1.1, 160, 'lowpass', delay); clicks(5, 1500, delay + 0.1, 0.11); break;
    case 5: // Hidra del Kelp: tres siseos que se pisan y madera que cruje
      for (let i = 0; i < 3; i++) { noise(len * 0.7, vol * 0.6, 2400 + i * 900, 'bandpass', delay + i * 0.12); tone(160 - i * 30, len * 0.6, 'sawtooth', vol * 0.3, 90, delay + i * 0.12); }
      clicks(4, 700, delay + len * 0.4, 0.09); break;
    case 6: // Señor de la Tormenta: trueno que rueda y viento que aúlla
      noise(len * 1.3, vol * 1.2, 120, 'lowpass', delay); tone(48, len * 1.2, 'sine', vol * 1.2, 32, delay);
      tone(330, len, 'sine', vol * 0.35, 520, delay + 0.1); noise(len * 0.5, vol * 0.8, 3000, 'highpass', delay + 0.02); break;
    default: // Leviatán: lamento de ballena que sube y baja
      tone(110, len, 'sine', vol, 220, delay); tone(220, len * 0.8, 'sine', vol * 0.6, 95, delay + len * 0.45);
      tone(55, len * 1.1, 'triangle', vol * 0.6, 40, delay); noise(len, vol * 0.5, 220, 'lowpass', delay);
  }
}

export const sfx = {
  shot() { if (gate('shot', 70)) tone(1100 + Math.random() * 200, 0.06, 'square', 0.025, 500); },
  crit() { if (gate('crit', 60)) tone(1500, 0.1, 'sawtooth', 0.05, 2600); },
  kill() { if (gate('kill', 45)) tone(320 + Math.random() * 80, 0.14, 'triangle', 0.12, 120); },
  hurt() { if (gate('hurt', 140)) { noise(0.18, 0.22, 700); tone(120, 0.18, 'sawtooth', 0.07, 60); } },
  buy() { if (gate('buy', 50)) tone(700, 0.07, 'sine', 0.12, 1100); },
  wave() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, undefined, i * 0.09)); },
  boss() { tone(90, 1.3, 'sawtooth', 0.16, 45); noise(1.1, 0.18, 200); },
  bossdown() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, undefined, i * 0.08)); },
  flash() { tone(300, 0.5, 'sine', 0.2, 1800); noise(0.4, 0.15, 3000, 'highpass'); },
  thunder() { if (gate('thunder', 900)) noise(1.5, 0.16, 220, 'lowpass', 0.15); },
  over() { [440, 349, 262].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, undefined, i * 0.22)); },
  coin() { [880, 1320].forEach((f, i) => tone(f, 0.12, 'sine', 0.12, undefined, i * 0.07)); },
  click() { tone(900, 0.04, 'sine', 0.07); },
  zap() { if (gate('zap', 90)) { noise(0.22, 0.22, 3500, 'bandpass'); tone(180, 0.2, 'square', 0.06, 90); tone(1400, 0.08, 'sawtooth', 0.04, 600, 0.02); } },
  charge() { if (gate('charge', 200)) tone(300, 0.45, 'sine', 0.035, 1200); },
  tap() { if (gate('tap', 40)) { tone(880, 0.05, 'triangle', 0.05, 520); noise(0.03, 0.08, 3000, 'highpass'); } },
  tapmiss() { if (gate('tapm', 60)) tone(420, 0.04, 'sine', 0.025, 360); },
  heal() { if (gate('heal', 250)) { tone(660, 0.18, 'sine', 0.03, 990); tone(990, 0.2, 'sine', 0.02, 1320, 0.06); } },
  crack() { if (gate('crack', 120)) { noise(0.18, 0.2, 1800, 'bandpass'); tone(220, 0.12, 'square', 0.05, 110); } },
  fire() { if (gate('fire', 150)) { noise(0.3, 0.12, 900, 'lowpass'); tone(160, 0.3, 'sawtooth', 0.03, 80); } },
  poison() { if (gate('poison', 300)) tone(300, 0.25, 'sine', 0.03, 180); },
  newtype() { tone(520, 0.12, 'triangle', 0.06, 780); tone(780, 0.2, 'triangle', 0.05, 1040, 0.1); },
  bite() { if (gate('bite', 70)) { noise(0.05, 0.12, 2500, 'highpass'); tone(500, 0.05, 'square', 0.03, 300); } },
  harpoon() { if (gate('harp', 120)) { noise(0.12, 0.12, 1800, 'bandpass'); tone(260, 0.1, 'triangle', 0.06, 140); } },
  net() { noise(0.25, 0.1, 900, 'bandpass'); },
  slam() { if (gate('slam', 200)) { tone(80, 0.3, 'sine', 0.25, 40); noise(0.2, 0.15, 300); } },
  frost() { [1568, 2093, 2637].forEach((f, i) => tone(f, 0.3, 'sine', 0.05, undefined, i * 0.05)); noise(0.6, 0.1, 5000, 'highpass'); },
  warn() { [880, 880].forEach((f, i) => tone(f, 0.08, 'square', 0.05, undefined, i * 0.15)); },
  erupt() { if (gate('erupt', 150)) { noise(0.7, 0.3, 250); tone(60, 0.5, 'sawtooth', 0.12, 30); } },
  revive() { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, undefined, i * 0.07)); },
  card() { [523, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, undefined, i * 0.08)); },
  ach() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, undefined, i * 0.08)); },
  boom() { if (gate('boom', 80)) { noise(0.5, 0.35, 500); tone(160, 0.4, 'sawtooth', 0.12, 40); } },
  enrage() { tone(70, 1.0, 'sawtooth', 0.2, 140); noise(0.8, 0.2, 400); },
  /** Mega barco: cuerno grave de llegada (dos notas bajas con trueno de casco). */
  megahorn() { tone(55, 1.6, 'sawtooth', 0.2, 48); tone(82, 1.5, 'sawtooth', 0.14, 70, 0.35); tone(110, 1.2, 'square', 0.05, 96, 0.35); noise(1.3, 0.2, 180); },
  /** Giro del casco: madera que cruje y agua que se mueve. */
  megaturn() { if (gate('mturn', 600)) { noise(1.2, 0.14, 500, 'lowpass'); tone(95, 1.1, 'sawtooth', 0.05, 62); tone(160, 0.5, 'square', 0.025, 120, 0.2); } },
  /** Disparo de sus armas: 0 cañón de costado, 1 proa/mortero (más grave), 2 ballesta. */
  megashot(k = 0) {
    if (!gate('mshot' + k, k === 2 ? 90 : 160)) return;
    if (k === 2) { noise(0.12, 0.14, 2200, 'bandpass'); tone(300, 0.12, 'triangle', 0.07, 130); return; }
    const big = k === 1;
    noise(big ? 0.7 : 0.45, big ? 0.34 : 0.26, big ? 260 : 420);
    tone(big ? 70 : 105, big ? 0.55 : 0.35, 'sine', big ? 0.3 : 0.22, big ? 32 : 45);
    tone(big ? 150 : 210, 0.15, 'sawtooth', 0.05, 70);
  },
  /** Arma destruida: estallido seco con astillas. */
  megabreak() { if (gate('mbreak', 100)) { noise(0.5, 0.3, 700); tone(140, 0.4, 'sawtooth', 0.12, 38); noise(0.2, 0.12, 4000, 'highpass', 0.05); } },
  /** Huye: cuerno que se aleja y baja de tono. */
  megaflee() { tone(150, 1.3, 'sawtooth', 0.12, 60); tone(112, 1.4, 'sawtooth', 0.09, 50, 0.25); noise(1.0, 0.1, 300); },
  /** Hundimiento: explosiones encadenadas, crujido y fanfarria. */
  megasunk() {
    [0, 0.22, 0.5, 0.85].forEach((d, i) => { noise(0.7, 0.34 - i * 0.04, 380 - i * 50, 'lowpass', d); tone(120 - i * 18, 0.6, 'sawtooth', 0.14, 30, d); });
    noise(1.8, 0.16, 160, 'lowpass', 0.2);
    [392, 523, 659, 784, 1046, 1319].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, undefined, 1.0 + i * 0.09));
  },
  /** Jefe épico: d = jefe × 10 + momento (0 sube, 1 ruge, 2 expuesto, 3 golpe, 4 pieza rota, 5 muere, 6 ataque especial). */
  epic(d: number) {
    const k = Math.floor(d / 10), m = d % 10;
    if (!gate('epic' + d, m === 4 || m === 6 ? 350 : 120)) return;
    switch (m) {
      case 0: noise(2.6, 0.18, 140, 'lowpass'); tone(38, 2.8, 'sine', 0.22, 52); bubbles(10, 120, 0.4); epicVoice(k, 1.4, 0.12, 1.6); break;
      case 1: epicVoice(k, 1.3, 0.2); break;
      case 2: epicVoice(k, 1.6, 0.22); [262, 311, 392].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, undefined, 0.4 + i * 0.1)); break;
      case 3: noise(0.6, 0.35, 320); tone(70, 0.5, 'sine', 0.3, 34); epicVoice(k, 0.6, 0.1, 0.05); break;
      case 4: epicVoice(k, 0.5, 0.12); noise(0.3, 0.2, 900); break;
      case 5: epicVoice(k, 2.2, 0.22); noise(3.2, 0.2, 180, 'lowpass', 0.6); bubbles(14, 140, 1.2);
        [392, 523, 659, 784, 1046, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, undefined, 2.4 + i * 0.09)); break;
      default:
        if (k === 0) { noise(0.25, 0.18, 600); tone(90, 0.25, 'sine', 0.14, 45); }
        else if (k === 1) clicks(6, 3000, 0, 0.05);
        else if (k === 2) { noise(0.9, 0.18, 5000, 'highpass'); tone(2637, 0.5, 'sine', 0.05, 1760); }
        else if (k === 3) { tone(48, 0.8, 'sine', 0.28, 30); noise(0.9, 0.3, 200); }
        else { tone(180, 1.2, 'sine', 0.12, 60); bubbles(8, 90, 0.3); }
    }
  },
  /** Golpe a un barco: madera que cruje y astillas. */
  shiphit() { if (gate('shit', 110)) { noise(0.09, 0.14, 1400, 'bandpass'); tone(150, 0.08, 'triangle', 0.06, 90); } },
  /** Barco hundido: explosión, crujido largo del casco y agua que lo traga (más largo si es grande). */
  wreck(big = 0) {
    const n = big ? 4 : 2;
    for (let i = 0; i < n; i++) { const d = i * (big ? 0.42 : 0.3); noise(0.6, 0.3 - i * 0.03, 420 - i * 40, 'lowpass', d); tone(130 - i * 15, 0.45, 'sawtooth', 0.1, 38, d); }
    tone(220, big ? 1.6 : 1, 'sawtooth', 0.035, 70, 0.4); noise(big ? 1.8 : 1.1, 0.12, 900, 'bandpass', 0.5);
    noise(big ? 2.2 : 1.3, 0.16, 220, 'lowpass', big ? 1.2 : 0.7); bubbles(big ? 12 : 6, 160, big ? 1.6 : 0.9);
  },
  /** Derrota: la llama se apaga (siseo y un tono que cae) y un retumbo grave. */
  lightout() {
    noise(1.4, 0.16, 3500, 'highpass', 0.2);
    tone(520, 1.6, 'sine', 0.09, 70, 0.3); tone(260, 1.8, 'triangle', 0.07, 45, 0.45);
    tone(48, 2.2, 'sine', 0.24, 32, 0.9); noise(2, 0.18, 140, 'lowpass', 0.9);
  },
  elite() { if (gate('elite', 400)) [880, 660].forEach((f, i) => tone(f, 0.15, 'square', 0.05, undefined, i * 0.1)); },
};
