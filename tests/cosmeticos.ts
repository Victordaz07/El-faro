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
