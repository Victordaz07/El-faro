// Sirve el build de Jest con el SDK simulado, en la PC y en el celular (misma red wifi).
import { cpSync, rmSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { preview } from 'vite';

const out = 'dist-jest-sim';
rmSync(out, { recursive: true, force: true });
cpSync('dist-jest', out, { recursive: true });
copyFileSync('tools/jest/sdk-falso.js', out + '/sdk-falso.js');
const html = readFileSync(out + '/index.html', 'utf8');
const real = 'https://cdn.jest.com/sdk/latest/jestsdk.js';
if (!html.includes(real)) throw new Error('No encuentro el SDK en index.html');
writeFileSync(out + '/index.html', html.replace(real, './sdk-falso.js'));
const server = await preview({ build: { outDir: out }, preview: { host: true, port: 4174 } });
server.printUrls();
console.log('\nPara empezar de cero, agrega #reiniciar a la dirección y recarga.');
