// Re-runnable capture for Xueban (public URL). Usage: node xueban.mjs [stills|mobile|videos|all]
// Creates its own demo notes through the real UI (generic grammar content). Never touches local repos or class files.
import fs from 'node:fs';
import path from 'node:path';
import { launch, DESK, MOBILE, sleep, pause, hclick, shot, smoothScroll, recordVideo, convert } from './_lib.mjs';

const BASE = 'https://hugolacaci.github.io/xueban/';
const OUT = 'C:/Projects/portfolio-raw/xueban';
const IMG = path.join(OUT, 'img'), VID = path.join(OUT, 'video'), WORK = path.join(OUT, '_work');
const STATE = path.join(WORK, 'state.json');
const mode = process.argv[2] || 'all';
for (const d of [IMG, VID, WORK]) fs.mkdirSync(d, { recursive: true });

const go = async (p, r, w = 2200) => { await p.goto(BASE + r, { waitUntil: 'networkidle' }); await sleep(w); };
const btn = (p, re) => p.getByRole('button', { name: re }).last();

/* ---------------- shared flows ---------------- */
async function startChinese(p, { human = false, shots } = {}) {
  await p.goto(BASE, { waitUntil: 'networkidle' }); await sleep(human ? 2500 : 1800);
  if (shots) await shots('language-chooser', false);
  const start = p.getByRole('button', { name: /Empezar/ }).first();
  if (human) await hclick(p, start); else { await start.click(); await sleep(900); }
  if (shots) await shots('onboarding-level', false);
  const lvl = p.getByRole('dialog').getByRole('button', { name: /Principiante/ });
  if (human) await hclick(p, lvl); else { await lvl.click(); await sleep(400); }
  const go2 = p.getByRole('dialog').getByRole('button', { name: /Empezar/ });
  if (human) await hclick(p, go2); else { await go2.click(); }
  await p.waitForURL(/\/zh\/?$/, { timeout: 20000 }); await sleep(2500);
}
async function setName(p, name = 'Demo', human = false) {
  await go(p, 'zh/ajustes/', 2000);
  const f = p.getByLabel('Tu nombre');
  if (human) { await hclick(p, f); await f.fill(''); await f.pressSequentially(name, { delay: 90 }); await pause(); } else { await f.fill(name); await sleep(700); }
}
async function quickCapture(p, text, { open = false, human = false } = {}) {
  const trigger = p.getByText('+ apunte').first();
  if (human) await hclick(p, trigger); else { await trigger.click(); await sleep(700); }
  const ta = p.locator('textarea').first();
  if (human) { await hclick(p, ta); await ta.pressSequentially(text, { delay: 45 }); await pause(900, 1300); } else { await ta.fill(text); await sleep(300); }
  const b = btn(p, open ? /Guardar y abrir bandeja/ : /Guardar en la bandeja/);
  if (human) await hclick(p, b); else { await b.click(); await sleep(800); }
}
async function chooseTemplate(p, re) {
  const sel = p.locator('select').first();
  const opts = await sel.locator('option').allInnerTexts();
  await sel.selectOption({ label: opts.find(o => re.test(o)) }); await sleep(600);
}
async function fill(p, loc, text, human) {
  const el = typeof loc === 'string' ? p.locator(loc).first() : loc;
  if (human) { await hclick(p, el); await el.pressSequentially(text, { delay: 40 }); await pause(500, 800); }
  else { await el.click(); await el.pressSequentially(text, { delay: 12 }); await sleep(1100); }
}
async function addExample(p, i, zh, es, human) {
  await btn(p, /Añadir ejemplo/).click(); await sleep(400);
  await fill(p, p.getByLabel(`Ejemplo ${i} (chino)`), zh, human);
  await fill(p, p.getByLabel(`Ejemplo ${i} (español)`), es, human);
}

// Process the first capture in the inbox as a "Partícula" note, then fill the sheet.
async function processParticle(p, { human = false, shots } = {}) {
  await go(p, 'zh/apuntes/bandeja/');
  if (shots) await shots('notes-inbox', true);
  await btn(p, /Procesar bandeja/).click(); await sleep(1200);
  await chooseTemplate(p, /Part/);
  if (shots) await shots('notes-process-inbox', false);
  await fill(p, p.getByLabel('Título', { exact: true }), '了 · acción completada', human);
  await btn(p, /Guardar y abrir/).click(); await sleep(2500);
  await fill(p, p.getByLabel('Partícula', { exact: true }), '了', human);
  await fill(p, '#f-position', 'tras el verbo (o al final de la frase)', human);
  await fill(p, '#f-nuance', 'acción completada o cambio de situación', human);
  await fill(p, '#f-without', 'la frase suena sin cerrar: 我吃饭 = como / suelo comer', human);
  await fill(p, p.getByLabel('Lista').first(), 'acción completada (V + 了)\ncambio de estado (…了 al final)', human);
  await addExample(p, 1, '我吃了饭。', 'He comido (ya comí).', human);
  await addExample(p, 2, '昨天我买了一本书。', 'Ayer compré un libro.', human);
  await addExample(p, 3, '下雨了。', 'Ha empezado a llover.', human);
  await fill(p, p.getByLabel('Resumen'), '了 marca que una acción se completó o que algo cambió.', human);
  await sleep(1500);
  if (shots) await shots('note-particle-le', true);
}
// Process the remaining capture as "Contraste A vs B" (个 vs 本).
async function processContrast(p, { human = false, shots } = {}) {
  await go(p, 'zh/apuntes/bandeja/');
  await btn(p, /Procesar bandeja/).click(); await sleep(1200);
  await chooseTemplate(p, /Contraste/);
  await fill(p, p.getByLabel('Título', { exact: true }), '个 vs 本 (clasificadores)', human);
  await btn(p, /Guardar y abrir/).click(); await sleep(2500);
  await fill(p, p.getByLabel('A', { exact: true }), '个', human);
  await fill(p, p.getByLabel('B', { exact: true }), '本', human);
  await fill(p, '#f-rule', '个 = clasificador general; 本 = libros, cuadernos, revistas', human);
  await addExample(p, 1, '一本书', 'un libro', human).catch(() => {});
  await fill(p, p.getByLabel('Resumen'), 'Con libros usa 本; con casi todo lo demás, 个.', human);
  await sleep(1500);
  if (shots) await shots('note-contrast-ge-ben', true);
}

/* ---------------- exercises ---------------- */
async function exerciseRun(p, n, { human = false, onFeedback } = {}) {
  for (let i = 0; i < n; i++) {
    await sleep(human ? 1100 : 500);
    const opts = p.locator('main button').filter({ hasText: /^\s*\d/ });
    const c = await opts.count();
    if (c > 1) {
      const pick = (i % 2 === 1) ? c - 1 : 0;
      const t = opts.nth(pick);
      if (human) { await sleep(900); await hclick(p, t); } else { await t.click(); await sleep(700); }
    } else {
      const inp = p.locator('main input[type=text], main input:not([type])').first();
      if (await inp.count()) { await inp.fill('我'); await p.keyboard.press('Enter'); await sleep(700); }
      else { const sk = btn(p, /Saltar/); if (await sk.count()) await sk.click(); await sleep(500); continue; }
    }
    const ok = (await p.locator('main').innerText()).includes('¡Correcto');
    if (onFeedback) await onFeedback(i, ok);
    await sleep(human ? 2200 : 500);
    const cont = p.getByRole('button', { name: /Continuar|Terminar|Ver resultados/ }).last();
    if (await cont.count()) { if (human) await hclick(p, cont); else { await cont.click(); await sleep(500); } }
  }
}

/* ------------------------------ DESKTOP STILLS ------------------------------ */
async function stills(browser) {
  const ctx = await browser.newContext({ viewport: DESK, deviceScaleFactor: 2 });
  ctx.setDefaultTimeout(20000);
  const p = await ctx.newPage();
  const D = (name, full = true) => shot(p, IMG, 'desktop-' + name, { full, vp: true });

  await startChinese(p, { shots: D });
  await setName(p, 'Demo'); await D('settings-profile', false);
  await go(p, 'zh/'); await D('home');
  await go(p, 'zh/aprender/'); await D('course-map');
  await go(p, 'zh/aprender/gramatica/'); await D('grammar-index');
  await go(p, 'zh/aprender/gramatica/measure-words/'); await D('grammar-measure-words');
  await go(p, 'zh/aprender/leccion/a1-u03-l1/'); await D('lesson');
  for (let i = 0; i < 3; i++) { await btn(p, /Siguiente/).click().catch(() => {}); await sleep(800); }
  await D('lesson-step', false);

  // exercises: right and wrong answers with explained feedback
  await go(p, 'zh/practicar/'); await D('practice-hub');
  await go(p, 'zh/practicar/?grammar=measure-words&n=8', 4500);
  await D('exercise-question', false);
  let gotWrong = false, gotRight = false;
  await exerciseRun(p, 6, { onFeedback: async (i, ok) => {
    if (ok && !gotRight) { gotRight = true; await D('exercise-feedback-correct', false); }
    if (!ok && !gotWrong) { gotWrong = true; await D('exercise-feedback-wrong', false); }
  } });
  await go(p, 'zh/practicar/?mode=random&n=8', 4500); await D('exercise-handwriting', false);

  // flashcards (FSRS)
  await go(p, 'zh/flashcards/'); await D('flashcards-hub');
  await go(p, 'zh/flashcards/repasar/?new=1', 3500); await D('flashcard-front', false);
  await btn(p, /Mostrar respuesta/).click(); await sleep(900); await D('flashcard-back', false);
  for (const k of ['3', '3', '2', '4', '3']) { await p.keyboard.press(k); await sleep(700); await p.keyboard.press('Enter').catch(() => {}); await sleep(500); }

  // dictionary and characters
  await go(p, 'zh/diccionario/?q=%E6%9C%AC', 4500); await D('dictionary');
  await go(p, 'zh/caracteres/', 3000); await D('characters');
  await p.locator('main button').filter({ hasText: '本' }).first().click(); await sleep(1500);
  await D('character-modal', false);
  await p.getByText('Animar').first().click().catch(() => {}); await sleep(1300); await D('character-strokes-animating', false);
  await p.keyboard.press('Escape');
  // readings (a text without personal content)
  await go(p, 'zh/lectura/r04/', 3000); await D('reading');

  // language selector + Japanese / Korean
  await go(p, 'zh/'); await p.getByText('中文').first().click(); await sleep(900); await D('language-selector', false);
  await p.keyboard.press('Escape');

  // NOTES: quick capture -> inbox -> process -> structured notes
  await go(p, 'zh/apuntes/'); await D('notes-hub-empty', false);
  await p.getByText('+ apunte').first().click(); await sleep(700);
  await p.locator('textarea').first().fill('个 es el clasificador general; 本 va con libros y cuadernos: 一本书'); await sleep(300);
  await D('notes-quick-capture', false);
  await btn(p, /Guardar en la bandeja/).click(); await sleep(900);
  await quickCapture(p, '了 tras el verbo = acción completada: 我吃了饭', { open: true });
  await sleep(1500);
  await processParticle(p, { shots: D });
  await processContrast(p, { shots: D });
  // third note: a word card created from the "Nuevo apunte" dialog
  await go(p, 'zh/apuntes/');
  await p.getByText('Nuevo apunte').first().click(); await sleep(900); await D('notes-new-dialog', false);
  await p.getByRole('radio', { name: /^Palabra/ }).click(); await btn(p, /Crear/).click(); await sleep(2500);
  await fill(p, p.getByLabel('Título del apunte'), '本 (běn)');
  await fill(p, p.getByLabel('Palabra (hanzi)', { exact: true }), '本').catch(() => {});
  await fill(p, '#f-meaning', 'clasificador de libros; raíz, origen', false).catch(() => {});
  await fill(p, '#f-classifier', '本', false).catch(() => {});
  await addExample(p, 1, '我有三本书。', 'Tengo tres libros.', false).catch(() => {});
  await sleep(1500); await D('note-word-ben', true);
  // read mode
  await p.getByRole('button', { name: /^Leer/ }).click().catch(() => {}); await sleep(1200); await D('note-read-mode', true);
  await go(p, 'zh/apuntes/'); await D('notes-hub');
  await go(p, 'zh/apuntes/errores/'); await D('notes-error-book');
  await go(p, 'zh/apuntes/repasar/'); await D('notes-review');
  await go(p, 'zh/progreso/'); await D('progress');
  await ctx.storageState({ path: STATE, indexedDB: true });
  await ctx.close();
}

/* ------------------------------ MOBILE STILLS ------------------------------ */
async function mobileStills(browser) {
  const mopts = { viewport: MOBILE, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
  const fresh = await browser.newContext(mopts); const f = await fresh.newPage(); f.setDefaultTimeout(20000);
  await go(f, '', 2500); await shot(f, IMG, 'mobile-language-chooser', { full: true });
  await f.getByRole('button', { name: /Empezar/ }).first().tap(); await sleep(1000); await shot(f, IMG, 'mobile-onboarding-level', { full: false });
  await fresh.close();

  const ctx = await browser.newContext({ ...mopts, storageState: STATE }); const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  const M = (name, full = true) => shot(p, IMG, 'mobile-' + name, { full });
  await go(p, 'zh/'); await M('home');
  await go(p, 'zh/aprender/'); await M('course-map');
  await go(p, 'zh/aprender/leccion/a1-u03-l1/'); await M('lesson', false);
  await go(p, 'zh/practicar/?grammar=measure-words&n=8', 4500); await M('exercise-question', false);
  await p.locator('main button').filter({ hasText: /^\s*\d/ }).first().tap({ timeout: 6000 }).catch(() => {}); await sleep(900); await M('exercise-feedback', false);
  await go(p, 'zh/flashcards/repasar/?new=1', 3500); await M('flashcard-front', false);
  await go(p, 'zh/diccionario/?q=%E6%9C%AC', 4500); await M('dictionary');
  await go(p, 'zh/apuntes/'); await M('notes-hub');
  await go(p, 'zh/apuntes/bandeja/'); await M('notes-inbox', false);
  await go(p, 'zh/apuntes/'); const link = p.locator('main a[href*="/apuntes/"]').filter({ hasText: /了|个/ }).first();
  if (await link.count()) { await link.tap(); await sleep(2500); await M('note-page'); }
  await go(p, 'zh/apuntes/errores/'); await M('notes-error-book');
  await go(p, 'zh/progreso/'); await M('progress');
  await ctx.close();
}

/* ------------------------------ VIDEOS ------------------------------ */
async function videos(browser) {
  const withState = { storageState: STATE };

  // HERO LOOP (~10 s)
  const hero = 'xueban-hero-loop';
  await recordVideo({ browser, name: hero, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    await go(p, 'zh/', 2500); await p.mouse.move(700, 250);
    mark('Today', 'Daily plan, streak and word of the day on an ink-wash home');
    await smoothScroll(p, 380, 1600); await sleep(500); await smoothScroll(p, 0, 1300); await sleep(300);
    mark('Notes', 'Class notes organised as typed cards');
    await hclick(p, p.locator('a[href$="/zh/apuntes/"]').first()); await sleep(1500);
    await smoothScroll(p, 300, 1200); await sleep(500); await smoothScroll(p, 0, 900);
    await hclick(p, p.locator('a[href$="/zh/"]').first()); await sleep(1200);
  } });
  convert(VID, hero, 3);

  // DEMO 1: learn and practice
  const d1 = 'xueban-demo-learn-practice';
  await recordVideo({ browser, name: d1, outDir: VID, fn: async (p, mark) => {
    mark('Choose a language', 'Chinese, Japanese or Korean with the same method');
    await startChinese(p, { human: true });
    mark('Today', 'Plan of the day, streak and character of the day'); await sleep(1500);
    await smoothScroll(p, 400, 1600); await sleep(1200); await smoothScroll(p, 0, 1200);
    mark('Course map', 'HSK 1-3 in units; each lesson 10-15 minutes');
    await hclick(p, p.locator('a[href$="/zh/aprender/"]').first()); await sleep(1800);
    await smoothScroll(p, 500, 1800); await sleep(900); await smoothScroll(p, 0, 1200);
    mark('A lesson', 'Objective, vocabulary, pronunciation, grammar skeleton, dialogue');
    await go(p, 'zh/aprender/leccion/a1-u03-l1/', 1800);
    for (let i = 0; i < 3; i++) { await sleep(1300); await hclick(p, btn(p, /Siguiente/)); }
    mark('Exercises with explained feedback', 'Right and wrong answers, each with the reason');
    await go(p, 'zh/practicar/?grammar=measure-words&n=8', 4500);
    await exerciseRun(p, 4, { human: true });
    await sleep(1200);
  } });
  convert(VID, d1, 3);

  // DEMO 2: class notes
  const d2 = 'xueban-demo-class-notes';
  await recordVideo({ browser, name: d2, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    mark('Notes hub', 'Capture in class, process later, review with spacing');
    await go(p, 'zh/apuntes/', 2000); await smoothScroll(p, 350, 1500); await sleep(900); await smoothScroll(p, 0, 1000);
    mark('Quick capture', 'Jot down what the teacher says without organising it');
    await quickCapture(p, '在 va antes del verbo: 我在学校学中文', { open: true, human: true });
    await sleep(1500);
    mark('Process the inbox', 'Turn the capture into a typed note with a template');
    await hclick(p, btn(p, /Procesar bandeja|Procesar/));
    await sleep(1000);
    await p.locator('select').first().scrollIntoViewIfNeeded().catch(() => {});
    await chooseTemplate(p, /Estructura gramatical/); await sleep(1500);
    await fill(p, p.getByLabel('Título', { exact: true }), '在 + lugar + verbo', true);
    await hclick(p, btn(p, /Guardar y abrir/)); await sleep(2200);
    mark('Structured note', 'Template fields, examples with pinyin, key questions');
    await smoothScroll(p, 450, 1600); await sleep(1500); await smoothScroll(p, 0, 1200);
    await hclick(p, p.getByLabel('Resumen')).catch(() => {});
    mark('Existing notes', 'Particle 了 and contrast 个 vs 本 filled with examples');
    await go(p, 'zh/apuntes/', 1800);
    const a = p.locator('main a[href*="/apuntes/"]').filter({ hasText: /了/ }).first();
    if (await a.count()) { await hclick(p, a); await sleep(2500); await smoothScroll(p, 500, 1800); await sleep(1500); await smoothScroll(p, 0, 1200); }
    mark('Error notebook', 'Wrong exercise answers land here automatically');
    await go(p, 'zh/apuntes/errores/', 2000); await smoothScroll(p, 300, 1200); await sleep(1500);
  } });
  convert(VID, d2, 3);

  // DEMO 3: flashcards, dictionary, characters
  const d3 = 'xueban-demo-review-dictionary';
  await recordVideo({ browser, name: d3, outDir: VID, ctxOpts: withState, fn: async (p, mark) => {
    mark('FSRS flashcards', 'Reveal the answer and grade it 1-4; intervals adapt');
    await go(p, 'zh/flashcards/repasar/?new=1', 3500);
    for (const k of ['3', '2', '4', '3']) {
      await sleep(1000); await hclick(p, btn(p, /Mostrar respuesta/)); await sleep(1300);
      await p.mouse.move(700, 520, { steps: 15 }); await p.keyboard.press(k); await sleep(800);
    }
    mark('Dictionary', 'Search by hanzi, pinyin or Spanish; entries with examples');
    await go(p, 'zh/diccionario/', 2500);
    await hclick(p, p.getByRole('textbox').first()); await p.keyboard.type('本', { delay: 150 }); await sleep(2500);
    await smoothScroll(p, 250, 1200); await sleep(800); await smoothScroll(p, 0, 900);
    mark('Characters and stroke order', 'Components, radical, animated strokes');
    await go(p, 'zh/caracteres/', 2500);
    await hclick(p, p.locator('main button').filter({ hasText: '本' }).first()); await sleep(1800);
    await hclick(p, p.getByText('Animar').first()); await sleep(3500);
    await p.keyboard.press('Escape'); await sleep(600);
    mark('Graded reading', 'Short texts with pinyin and word lookup');
    await go(p, 'zh/lectura/r04/', 3000); await smoothScroll(p, 400, 1600); await sleep(1500);
    mark('Language switcher', 'Japanese and Korean with the same structure');
    await go(p, 'zh/', 2000);
    await hclick(p, p.getByText('中文').first()); await sleep(1500);
  } });
  convert(VID, d3, 3);
}

const browser = await launch();
try {
  if (mode === 'stills' || mode === 'all') await stills(browser);
  if (mode === 'mobile' || mode === 'stills' || mode === 'all') await mobileStills(browser);
  if (mode === 'videos' || mode === 'all') await videos(browser);
} finally { await browser.close(); }
console.log('done');
