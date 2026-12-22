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
