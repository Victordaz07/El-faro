import type { Game, Enemy } from '../game';
import { t, trEncounter } from '../i18n';

export type Factory = (canvas: HTMLCanvasElement, bridge: {
  hp: number; power: number; damage: (fraction: number) => number; sound: (cue: number) => void; tr: (s: string | number) => string;
}) => Promise<{advance(dt: number): boolean; touch(x: number,y: number): void}>;
const modules = {
  cangrejo: () => import('./cangrejo.js'),
  serpiente: () => import('./serpiente.js'),
  titan: () => import('./titan.js')
};
export function eligible(game: Game, enemy: Enemy) {
  const k = enemy.kr?.kind;
  return game.mode === 'campaign' && game.level?.boss && !game.hunt && !game.daily &&
    !game.over && !enemy.dead && enemy.type === 'boss' && k && Object.hasOwnProperty.call(modules, k) &&
    ['','cangrejo','serpiente','titan'][game.level.zi] === k;
}
const skipped = new WeakSet<Enemy>();
type Session = {game: Game; enemy: Enemy; host: HTMLElement; battle?: Awaited<ReturnType<Factory>>; age: number};
let current: Session | undefined;
function remove() { current?.host.remove(); current = undefined; }
function fallback(s: Session, error: unknown) {
  if (current !== s) return;
  console.warn('Jefes QA · regreso al motor anterior',error);
  skipped.add(s.enemy); remove();
}
function start(game: Game, enemy: Enemy, pause: () => void) {
  const host = document.createElement('div'), canvas = document.createElement('canvas');
  canvas.width=720; canvas.height=1280;
  host.style.cssText='position:fixed;inset:0;z-index:10000;background:#061125;display:grid;place-items:center;touch-action:none';
  canvas.style.cssText='width:min(100vw,56.25vh);height:auto;touch-action:none';
  const btn=document.createElement('button');
  btn.textContent='Ⅱ'; btn.setAttribute('aria-label',t('Pausa'));host.setAttribute('role','group');host.setAttribute('aria-label',t('Combate contra el jefe'));
  btn.style.cssText='position:absolute;top:max(5px,var(--sat,0px));left:max(6px,var(--sal,0px));background:#08182e;color:white;border:1px solid #ffd786;border-radius:12px;width:40px;height:40px';
  btn.onclick=pause;
  host.append(canvas,btn);document.body.append(host);
  const s: Session={game,enemy,host,age:0}; current=s;
  const kind=enemy.kr!.kind as keyof typeof modules;
  const bridge={
    hp:game.hp/game.st.hp,
    power:Math.max(.9,Math.min(1.35,Math.pow(game.st.dmg*game.st.spd/55,.18))),
    damage:(fraction:number)=>game.encounterDamage(enemy,fraction),
    sound:(cue:number)=>game.encounterSound(enemy,cue),
    tr:trEncounter
  };
  canvas.onpointerdown=e=>{
    if(current!==s || !s.battle || host.hidden || document.hidden || game.over)return;
    e.preventDefault();e.stopPropagation();
    const r=canvas.getBoundingClientRect();
    try{s.battle.touch((e.clientX-r.left)*450/r.width,(e.clientY-r.top)*800/r.height)}
    catch(error){fallback(s,error)}
  };
  modules[kind]().then(m=>current===s?m.create(canvas,bridge):undefined)
    .then(b=>{if(current===s)s.battle=b}).catch(error=>fallback(s,error));
}
export function runEncounter(game:Game|null,dt:number,speed:number,paused:boolean,intro:boolean,pause:()=>void){
  if(current && (game!==current.game || game.over || current.enemy.dead || !game.enemies.includes(current.enemy))) remove();
  if(!game || game.over)return false;
  if(!current && !paused && !intro && game.mode==='campaign' && game.level?.boss && !game.hunt){
    const enemy=game.boss;
    if(enemy && eligible(game,enemy) && !skipped.has(enemy) && enemy.kr?.st==='enter')start(game,enemy,pause);
  }
  const s=current;
  if(!s)return false;
  s.host.hidden=paused; s.host.style.display=paused?'none':'grid';
  if(paused || document.hidden)return false;
  if(!s.battle){
    s.age+=dt;
    if(s.age>10)fallback(s,'Tiempo de carga agotado');
    return true;
  }
  try{
    const step=dt*speed;
    game.t+=step;
    if(s.battle.advance(step)){
      remove();
      game.encounterVictory(s.enemy);
    }else if(game.over)remove();
  }catch(error){fallback(s,error)}
  return true;
}
