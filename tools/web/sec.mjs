// Mira secciones sueltas de la página: se desplaza hasta cada una, espera y saca la vista.
const { chromium } = await import(process.env.PW);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const [w, h] = (process.env.SIZE || '1440x900').split('x').map(Number);
const p = await b.newPage({ viewport: { width: w, height: h }, locale: process.env.LANG2 === 'en' ? 'en-US' : 'es-ES' });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:4400/index.html');
await p.waitForTimeout(1500);
for (const id of (process.env.IDS || 'beta').split(',')) {
  await p.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'start' }), id);
  await p.waitForTimeout(+(process.env.WAIT || 2500));
  await p.screenshot({ path: `/tmp/sec-${w}-${id}.png` });
}
console.log('errors:', errs.join(' | ') || 'none');
await b.close();
