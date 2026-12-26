// Los rótulos de los encuentros de jefe (src/jefesQA) deben tener traducción al inglés.
import { readdirSync, readFileSync } from 'fs';
import { setLang, trEncounter } from '../src/i18n';
setLang('en');
const falta = new Set<string>();
for (const f of readdirSync('src/jefesQA').filter(x => x.endsWith('.js'))) {
  const s = readFileSync('src/jefesQA/' + f, 'utf8');
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) {
    const v = m[1] ?? m[2];
    const raro = /[¡¿áéíóúñÁÉÍÓÚ]/.test(v) || (/[A-Za-z]{3,}/.test(v) && v.trim().includes(' ')) || (v === v.toUpperCase() && /[A-Z]{4,}/.test(v));
    if (!raro || /prefers-|^(system-ui|Georgia)|^[a-z0-9 :;,.\-#()/]+$/.test(v)) continue;
    if (trEncounter(v) === v && v !== 'VULNERABLE') falta.add(v); // VULNERABLE se escribe igual
  }
}
if (falta.size) { console.log('Sin traducir en los encuentros:\n' + [...falta].map(x => '  ' + JSON.stringify(x)).join('\n')); process.exit(1); }
console.log('OK: rótulos de los tres jefes traducidos');
