// Ejecutar desde la raíz con node tests/jefesQA.cjs
const {buildSync}=require('esbuild'), assert=require('node:assert/strict'),fs=require('node:fs')
const out=buildSync({stdin:{contents:`export {Game} from './src/game';export {ZONES} from './src/data';export {fresh} from './src/save';export {eligible,runEncounter} from './src/jefesQA'`,resolveDir:process.cwd()},platform:'node',bundle:true,write:false,format:'cjs',loader:{'.webp':'empty'}})
const api={}
new Function('exports','module','require',out.outputFiles[0].text)(api,api,require)
const {Game,ZONES,fresh,eligible,runEncounter}=api.exports
const noop=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:[]}),createImageData:()=>({data:[]})},{get:(o,k)=>o[k]||noop})
let visible=0
global.Image=class{async decode(){}}
global.document={createElement:()=>({style:{},getContext:()=>ctx,append:noop,setAttribute:noop,remove(){visible--}}),body:{append(){visible++}}}
global.window={}
async function check(){
 for(const zi of [0,1,2,3,4,5,6]){
  let count=0
  const create=()=>new Game(fresh(),ZONES[zi],e=>{if(e==='bossdown')count++},()=>260,{level:{zi,n:10}})
  const game=create(),enemy=game.make('boss',0,0)
  assert.equal(!!eligible(game,enemy),zi>=1&&zi<=3)
  if(!eligible(game,enemy))continue
  for(const mode of ['costa','endless','prueba','aguante'])assert(!eligible({...game,mode},enemy))
  assert(!eligible({...game,hunt:{}},enemy))
  assert(!eligible({...game,level:{...game.level,boss:false}},enemy))
  assert(!runEncounter(game,.03,false,true,noop))
  assert(runEncounter(game,.03,false,false,noop))
  await new Promise(r=>setImmediate(r))
  const t=game.t;runEncounter(game,.03,true,false,noop);assert.equal(t,game.t)
  for(let i=0;i<3300&&!game.over;i++)runEncounter(game,.05,false,false,noop)
  assert(game.over,'Sin defensa debe perder '+zi);assert.equal(visible,0);assert.equal(count,0)
  const next=create(),e=next.make('boss',0,0)
  next.shield=100;const hp=next.hp;next.encounterDamage(e,.02);assert.equal(next.hp,hp)
  next.encounterVictory(e);next.encounterVictory(e);assert.equal(count,1);assert.equal(next.bosses,1)
  console.log(e.kr.kind,'OK: aislamiento, pausa, derrota, escudo, cierre único')
 }
 // Simulación de los patrones completos con los controles de referencia.
 for(const name of ['cangrejo','serpiente','titan']){
 let code=fs.readFileSync('src/jefesQA/'+name+'.js','utf8').replace(/^import (a\d+) from .+$/gm,"const $1=''").replace('export async','async').replace('advance(dt){step(dt);scene();','advance(dt){step(dt);demo(1);if(Math.floor(t*30)%90===0)scene();')
 const create=new Function(code+';return create')()
 let hp=1,won=false
 const demo=await create(document.createElement('canvas'),{hp,power:1,sound:noop,damage:d=>(hp=Math.max(0,hp-d))})
 for(let i=0;i<9600&&!won;i++)won=demo.advance(1/30)
 assert(won&&hp>0,'Victoria '+name);console.log(name,'OK: victoria simulada')
 }
}
check().catch(e=>{console.error(e);process.exitCode=1})
