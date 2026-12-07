// Mira la página web: portada y página completa en escritorio, tableta y celular.
const { chromium } = await import(process.env.PW);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sizes = (process.env.SIZES || '1440x900,820x1180,390x844').split(',').map(s => s.split('x').map(Number));
const LANG = process.env.LANG2 || 'es';
for (const [w, h] of sizes) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: LANG === 'en' ? 'en-US' : 'es-ES' });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:4400/index.html');
  await p.waitForTimeout(+(process.env.WAIT || 7000));
  await p.screenshot({ path: `/tmp/site-${w}-hero.png` });
  if (process.env.FULL !== '0') {
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `/tmp/site-${w}-full.png`, fullPage: true });
  }
  console.log(w, 'errors:', errs.slice(0, 5).join(' | '), 'scrollW', await p.evaluate(() => document.documentElement.scrollWidth), 'H', await p.evaluate(() => document.body.scrollHeight));
  await p.close();
}
await b.close();
