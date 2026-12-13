// Xueban "real notebook" capture: owner's own notes & workbook from a COPY of his Edge IndexedDB (github.io origin).
// Usage: node xueban-cuaderno.mjs [stills|mobile|videos]. Copy lives in portfolio-raw/xueban/_work/edgecopy(_pristine).
import path from 'node:path';
import fs from 'node:fs';
import { sleep, pause, hclick, smoothScroll, MOBILE } from './_lib.mjs';
import { B, open, forceLight, resetProfile } from './_xbreal_lib.mjs';
const OUT = 'C:/Projects/portfolio-raw/xueban';
const IMG = path.join(OUT, 'img'), VID = path.join(OUT, 'video');
const SET3 = 'deb45163-cc9e-416c-a80e-d81bea159044';
const ERRNOTE = '1c28477d-62f8-435e-aa81-749a41d9374e';
const mode = process.argv[2] || 'stills';
const go = async (p, r, w = 2500) => { await p.goto(B + r, { waitUntil: 'networkidle' }); await sleep(w); };
const snap = (p, n) => p.screenshot({ path: path.join(IMG, n + '.png') });

async function correctItem(p, idx, text, human = false) {
  const c = p.locator('main li').nth(idx);
  const inp = c.locator('input').first();
  if (human) { await hclick(p, inp); await inp.fill(''); await sleep(500); await inp.pressSequentially(text, { delay: 260 }); await pause(900, 1200); await hclick(p, c.getByRole('button', { name: /Corregir/ })); }
  else { await c.scrollIntoViewIfNeeded(); await inp.fill(''); await inp.pressSequentially(text, { delay: 30 }); await sleep(500); await c.getByRole('button', { name: /Corregir/ }).click(); }
  await sleep(3500);
  return c;
}

if (mode === 'stills') {
  resetProfile();
  const ctx = await open(); const p = ctx.pages()[0]; p.setDefaultTimeout(20000);
  await forceLight(p);
  // 1. workbook set with the owner's own sentences and answers
  await go(p, 'zh/apuntes/cuaderno/?set=' + SET3); await snap(p, 'cuaderno-set');
  // 2. live answer corrected against the teacher's solution
  const c = await correctItem(p, 4, '我女朋友父亲不喜欢我');
  await c.evaluate(el => { const r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 70); }); await sleep(800);
  await snap(p, 'cuaderno-correction');
  // 3. error book filled automatically from the workbook
  await go(p, 'zh/apuntes/errores/'); await snap(p, 'cuaderno-errores');
  // 4. one error note linked to cards / words
  await go(p, 'zh/apuntes/' + ERRNOTE + '/'); await snap(p, 'cuaderno-error-note');
  // 5. course grammar note in read mode
  await go(p, 'zh/apuntes/zh-contrast-bu-mei/');
  await p.getByRole('button', { name: /^Leer/ }).click().catch(() => {}); await sleep(1500); await snap(p, 'apunte-bu-mei');
  // 6. review the errors as cards
  await go(p, 'zh/apuntes/repasar/?kind=error', 3000); await snap(p, 'repasar-errores');
  await p.getByRole('button', { name: /Mostrar|respuesta|Ver/ }).first().click().catch(() => {}); await sleep(1200); await snap(p, 'repasar-errores-back');
  await ctx.close();
}
if (mode === 'mobile') {
  resetProfile();
  const ctx = await open({ viewport: MOBILE, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const p = ctx.pages()[0]; p.setDefaultTimeout(20000);
  await forceLight(p);
  await go(p, 'zh/apuntes/errores/'); await snap(p, 'mobile-cuaderno-errores');
  await go(p, 'zh/apuntes/cuaderno/?set=' + SET3);
  const c = await correctItem(p, 4, '我女朋友父亲不喜欢我');
  await c.evaluate(el => { const r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 60); }); await sleep(800);
  await snap(p, 'mobile-cuaderno-correction');
  await smoothScroll(p, await p.evaluate(() => scrollY + 500), 300); await sleep(600); await snap(p, 'mobile-cuaderno-correction-2');
  await ctx.close();
}

const CURSOR = `(()=>{const mk=()=>{if(document.getElementById('__cur'))return;const d=document.createElement('div');d.id='__cur';d.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(40,60,200,.28);border:2px solid rgba(40,60,200,.85);left:-50px;top:-50px;transition:transform .12s';(document.body||document.documentElement).appendChild(d);addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true);addEventListener('mousedown',()=>d.style.transform='scale(.7)',true);addEventListener('mouseup',()=>d.style.transform='scale(1)',true);};if(document.readyState!=='loading')mk();else addEventListener('DOMContentLoaded',mk);setInterval(mk,500);})()`;
async function rec(name, fn) {
  resetProfile();
  { const c0 = await open({ deviceScaleFactor: 1 }); await forceLight(c0.pages()[0]); await c0.close(); }
  const tmp = path.join(VID, '_tmp_' + name); fs.rmSync(tmp, { recursive: true, force: true });
  const ctx = await open({ deviceScaleFactor: 1, recordVideo: { dir: tmp, size: { width: 1440, height: 900 } } });
  await ctx.addInitScript(CURSOR);
  const p = ctx.pages()[0]; p.setDefaultTimeout(20000);
  const t0 = Date.now(); let lead = 0;
  await fn(p, () => { lead = (Date.now() - t0) / 1000; });
  const total = (Date.now() - t0) / 1000;
  await ctx.close();
  const f = fs.readdirSync(tmp).filter(x => x.endsWith('.webm')).map(x => path.join(tmp, x)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
  fs.copyFileSync(f, path.join(VID, name + '.webm')); fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(VID, name + '.json'), JSON.stringify({ name, lead_s: lead, total_s: total }, null, 2));
  console.log(name, 'lead', lead, 'total', total);
}
if (mode === 'videos' || mode === 'videoA' || mode === 'videoB') {
  if (mode !== 'videoB') await rec('xueban-note-to-review', async (p, start) => {
    await go(p, 'zh/apuntes/' + ERRNOTE + '/', 2500); await p.mouse.move(900, 300);
    start(); await sleep(1500);
    const ed = p.locator('[contenteditable="true"]').first();
    await ed.evaluate(el => { const y = el.getBoundingClientRect().top + scrollY - 260; window.scrollTo({ top: y, behavior: 'smooth' }); }); await sleep(1300);
    await hclick(p, ed);
    await p.keyboard.type('公诉 (gōngsù) = acusación;  公司 (gōngsī) = empresa.', { delay: 85 }); await p.keyboard.press('Enter');
    await p.keyboard.type('我哥哥在公司工作。', { delay: 110 }); await sleep(1300);
    await smoothScroll(p, 0, 1200); await sleep(500);
    await hclick(p, p.getByRole('button', { name: /Crear tarjetas y ejercicios/ })); await sleep(2200);
    await go(p, 'zh/apuntes/repasar/', 1500);
    await hclick(p, p.getByRole('button', { name: /Modo Cornell/ })); await sleep(2200);
    await hclick(p, p.getByLabel('Mostrar respuesta')); await sleep(2800);
    const g = p.getByRole('button', { name: /^Bien/ }).first();
    await hclick(p, g).catch(() => {}); await sleep(2200);
  });
  if (mode !== 'videoA') await rec('xueban-notebook-correction', async (p, start) => {
    await go(p, 'zh/apuntes/cuaderno/?set=' + SET3, 2500); await p.mouse.move(900, 300);
    start(); await sleep(1500);
    const c = p.locator('main li').nth(4);
    await c.evaluate(el => new Promise(r => { const y = el.getBoundingClientRect().top + scrollY - 80, s = scrollY, t0 = performance.now(); const f = n => { const t = Math.min(1, (n - t0) / 1500); scrollTo(0, s + (y - s) * (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }));
    await sleep(900);
    await correctItem(p, 4, '我女朋友父亲不喜欢我', true);
    await sleep(1500);
    await smoothScroll(p, await p.evaluate(() => scrollY + 380), 1800); await sleep(3000);
    await hclick(p, p.getByRole('link', { name: /Cuaderno de ejercicios/ })).catch(() => {});
    await go(p, 'zh/apuntes/errores/', 1500); await sleep(2500);
  });
}
if (mode === 'mobilenote') {
  resetProfile();
  const ctx = await open({ viewport: MOBILE, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const p = ctx.pages()[0];
  await forceLight(p);
  await go(p, 'zh/apuntes/zh-contrast-bu-mei/'); await p.getByRole('button', { name: /^Leer/ }).click().catch(() => {}); await sleep(1500);
  await snap(p, 'mobile-apunte-bu-mei');
  await p.evaluate(() => scrollTo(0, 700)); await sleep(800); await snap(p, 'mobile-apunte-bu-mei-2');
  await ctx.close();
}

console.log('done');
