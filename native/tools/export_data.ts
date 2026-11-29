// Exporta textos del juego web a JSON para la app nativa (diccionario EN, ayuda, bestiario, logros).
// Uso: npx esbuild native/tools/export_data.ts --bundle --platform=node --outfile=/tmp/exp.cjs && node /tmp/exp.cjs
import * as fs from 'fs';
import { HELP, SCREEN_HELP } from '../../src/help';
import { BEASTS } from '../../src/bestiary';
import { ACHIEVEMENTS } from '../../src/data';
import { setLang } from '../../src/i18n';
const out = 'native/android/src/main/assets/data';
fs.mkdirSync(out, { recursive: true });
// Diccionario EN: se lee del código fuente (es un objeto literal)
const src = fs.readFileSync('src/i18n.ts', 'utf8');
const i = src.indexOf('const EN: Record<string, string> = {');
let depth = 0, j = src.indexOf('{', i), k = j;
for (; k < src.length; k++) { const c = src[k]; if (c === '{') depth++; else if (c === '}') { depth--; if (!depth) break; } }
const EN = eval('(' + src.slice(j, k + 1) + ')');
fs.writeFileSync(out + '/en.json', JSON.stringify(EN));
fs.writeFileSync(out + '/help.json', JSON.stringify({ topics: HELP, screens: SCREEN_HELP }));
fs.writeFileSync(out + '/bestiary.json', JSON.stringify(BEASTS));
const ach = (l: 'es' | 'en') => { setLang(l); return ACHIEVEMENTS.map(a => ({ id: a.id, name: a.name, desc: a.desc, reward: a.reward, el: a.el || null, fx: a.fx || null, fxText: a.fxText || null, gear: a.gear || null, title: a.title || null })); };
fs.writeFileSync(out + '/achievements.json', JSON.stringify({ es: ach('es'), en: ach('en') }));
console.log('EN', Object.keys(EN).length, 'help', Object.keys(HELP).length, 'beasts', BEASTS.length, 'ach', ACHIEVEMENTS.length);
