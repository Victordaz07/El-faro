import { AVATARS, FRAMES, profItem } from '../src/profile';
import { EMBLEMS, STICKERS } from '../src/guild';
import { readFileSync } from 'fs';
import { strict as assert } from 'assert';

const base = [
  ...[...AVATARS, ...FRAMES].map(it => 'perfil/' + it.kind + '-' + it.id),
  ...EMBLEMS.map(it => 'comunidad/gremio-' + it.id),
  ...STICKERS.map(it => 'comunidad/sticker-' + it.id),
];
assert.equal(new Set(base).size, base.length);
for (const path of [...base, 'perfil/av-alba', 'perfil/fr-alba']) {
  const image = readFileSync('assets/art/' + path + '.webp');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP', path);
}
// Un identificador de vista previa en un guardado importado no da propiedad.
for (const kind of ['av', 'fr'] as const) assert.equal(profItem(kind, 'alba'), undefined);
console.log('OK: ' + base.length + ' piezas del juego y dos de vista previa separadas');

import { SEA_SETS, profOpen, profNew, freshProf, ProfCtx } from '../src/profile';
import { ZONES } from '../src/data';
const ctx:ProfCtx = {lv:1,stars:0,mis:0,days:0,runs:0,achs:0,bosses:[],midSea:[],modes:[],kills:0,rank:{pirata:1,mercader:1}};
assert.equal(SEA_SETS.length, ZONES.length+1);
for (let mask=0;mask<128;mask++) {
  ctx.bosses = ZONES.map((_,i)=>i).filter(i=>mask & (1<<i));
  assert.equal(profOpen(profItem('fr','tormenta')!,ctx),(mask & 31)===31);
  for (const [i,s] of SEA_SETS.entries()) {
    const cleared = i===7 ? mask===127 : ctx.bosses.includes(i);
    assert.equal(profOpen(s.fr,ctx),cleared);
    assert.equal(profOpen(s.av,ctx),cleared);
    assert.ok(s.id.length<=16);
  }
}
ctx.bosses=[];
for (let i=0;i<7;i++) {
  ctx.midSea=[i];
  assert.deepEqual(profNew(freshProf(),ctx).filter(it=>it.id.startsWith('mar') && /^mar\d$/.test(it.id)),[SEA_SETS[i].av]);
}
console.log('OK: 128 combinaciones de jefes y siete premios intermedios');

// Metas de Siete mares en la galería (dic 2026): qué falta y barra de progreso.
import { seaGoals, seaProgress, SEA_PHOTO_LV } from '../src/profile';
const boss = (zi:number) => 'Jefe ' + zi;
const g0:ProfCtx = {...ctx, bosses:[], midSea:[], cleared:[3,0,0,0,0,0,0]};
let goals = seaGoals(0, g0, boss);
assert.deepEqual(goals.map(g=>[g.kind,g.done,g.have,g.need]), [['av',false,3,SEA_PHOTO_LV],['fr',false,3,10]]);
assert.ok(goals[1].text.includes('Jefe 0'));
g0.cleared=[7,0,0,0,0,0,0]; g0.midSea=[0];
goals = seaGoals(0, g0, boss);
assert.deepEqual(goals.map(g=>[g.done,g.have]), [[true,SEA_PHOTO_LV],[false,7]]);
// Sin `cleared` (guardados o contextos viejos) la meta sigue funcionando desde cero.
assert.deepEqual(seaGoals(2, {...ctx, bosses:[], midSea:[]}, boss).map(g=>g.have), [0,0]);
// Vencer al jefe completa las dos metas aunque falten niveles contados.
assert.ok(seaGoals(3, {...ctx, bosses:[3], midSea:[], cleared:[]}, boss).every(g=>g.done && g.have===g.need));
// El conjunto 8 cuenta los siete jefes.
assert.deepEqual(seaGoals(7, {...ctx, bosses:[0,2,5], midSea:[]}, boss).map(g=>[g.kind,g.have,g.need,g.done]), [['set',3,7,false]]);
assert.equal(seaProgress(7, {...ctx, bosses:[0,1,2,3,4,5,6], midSea:[]}, boss), 1);
assert.equal(seaProgress(1, {...ctx, bosses:[], midSea:[], cleared:[0,0]}, boss), 0);
assert.deepEqual(seaGoals(8, ctx, boss), []);
console.log('OK: metas y progreso de los ocho conjuntos de Siete mares');
